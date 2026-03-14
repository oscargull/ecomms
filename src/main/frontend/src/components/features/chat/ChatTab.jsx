import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatService } from '../../../services/api/chatService';
import { useAuth } from '../../../context/AuthContext';
import './ChatTab.css';

// Función para extraer URLs de productos del mensaje
const extractProductUrls = (text) => {
    if (!text) return { cleanedText: '', productUrls: [] };
    
    // Patrón para detectar URLs de productos en formato @http://... o @https://...
    const productUrlPattern = /@(https?:\/\/[^\s]+)/g;
    const productUrls = [];
    let match;
    
    // Encontrar todas las URLs de productos
    while ((match = productUrlPattern.exec(text)) !== null) {
        productUrls.push(match[1]); // Guardar la URL sin el @
    }
    
    // remover las URLs de productos del texto
    let cleaned = text.replace(/@https?:\/\/[^\s]+/g, '');
    
    return { cleanedText: cleaned, productUrls };
};

// Función para limpiar el mensaje de estructuras JSON y formatear markdown básico
const formatMessage = (text) => {
    if (!text) return '';
    
    // limpiar estructuras JSON como SUGERENCIA_NAVEGACION (puede estar en múltiples líneas)
    let cleaned = text.replace(/SUGERENCIA_NAVEGACION:\s*\{[^}]*\}/gi, '');
    cleaned = cleaned.replace(/navigation_suggestion:\s*\{[^}]*\}/gi, '');
    
    // Limpiar JSON que puede estar en múltiples líneas (más robusto)
    cleaned = cleaned.replace(/\{[^{}]*"type"[^{}]*"id"[^{}]*"label"[^{}]*"url"[^{}]*\}/gis, '');
    
    // Limpiar líneas que contengan solo JSON
    cleaned = cleaned.split('\n')
        .filter(line => {
            const trimmed = line.trim();
            // Eliminar líneas que son solo JSON
            if (trimmed.startsWith('{') && trimmed.includes('"type"') && trimmed.includes('"url"')) {
                return false;
            }
            return true;
        })
        .join('\n');
    
    // Limpiar espacios múltiples y saltos de línea innecesarios
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();
    
    return cleaned;
};

// Función para renderizar markdown básico (bold, headings, URLs y listas)
const renderMarkdown = (text) => {
    if (!text) return null;
    
    // Procesar headings (## texto o ### texto) - deben estar al inicio de línea
    const lines = text.split('\n');
    const parts = [];
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const headingMatch = line.match(/^(#{2,3})\s+(.+)$/);
        const numberedListMatch = line.match(/^(\d+)\.\s+(.+)$/);
        
        if (headingMatch) {
            // Es un heading
            const headingText = headingMatch[2];
            parts.push(
                <h6 key={`heading-${i}`} className="chat-heading">
                    {processInlineFormatting(headingText)}
                </h6>
            );
        } else if (numberedListMatch) {
            // Es un elemento de lista numerada
            const listText = numberedListMatch[2];
            parts.push(
                <div key={`list-${i}`} className="chat-list-item">
                    <span className="chat-list-number">{numberedListMatch[1]}.</span>
                    <span className="chat-list-content">{processInlineFormatting(listText)}</span>
                </div>
            );
        } else {
            // Es texto normal, procesar bold y URLs
            const processed = processInlineFormatting(line);
            if (processed) {
                parts.push(
                    <span key={`line-${i}`}>
                        {processed}
                        {i < lines.length - 1 && <br />}
                    </span>
                );
            }
        }
    }
    
    return parts.length > 0 ? <>{parts}</> : text;
};

// Función para procesar formato inline (bold solamente, sin URLs)
const processInlineFormatting = (text) => {
    if (!text) return null;
    
    const parts = [];
    const boldPattern = /\*\*([^*]+)\*\*/g;
    let lastIndex = 0;
    let key = 0;
    let hasFormatting = false;
    
    let match;
    while ((match = boldPattern.exec(text)) !== null) {
        hasFormatting = true;
        // agregar texto antes del bold
        if (match.index > lastIndex) {
            const beforeText = text.substring(lastIndex, match.index);
            if (beforeText) {
                parts.push(beforeText);
            }
        }
        // agregar texto en bold
        parts.push(<strong key={`bold-${key++}`}>{match[1]}</strong>);
        lastIndex = match.index + match[0].length;
    }
    
    // agregar texto restante
    if (lastIndex < text.length) {
        const remainingText = text.substring(lastIndex);
        if (remainingText) {
            parts.push(remainingText);
        }
    }
    
    // Si no hay formato, retornar el texto original
    if (!hasFormatting) {
        return text;
    }
    
    return parts.length > 0 ? <>{parts}</> : text;
};

function ChatTab() {
    const { userRole } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const chatWindowRef = useRef(null);
    
    // mapea rol de usuario a formato de servicio de chat (CLIENTE -> buyer, VENDEDOR -> seller, Welcome -> welcome)
    const getChatUserRole = () => {
        if (userRole === 'VENDEDOR') {
            return 'seller';
        } else if (userRole === 'CLIENTE') {
            return 'buyer';
        } else if (userRole === 'ADMIN') {
            return 'admin';
        } else if (!userRole) {
            // Si no hay usuario autenticado y estamos en la pantalla de bienvenida,
            // usamos un rol lógico "welcome" para que el bot solo hable en generalidades.
            const path =
                typeof window !== 'undefined' ? window.location.pathname : '';
            if (path && path.startsWith('/public/welcome')) {
                return 'welcome';
            }
        }

        return 'buyer'; // default fallback
    };

    // Construye un contexto mínimo de UI para el agente
    const buildUiContext = () => {
        // Comentario: aquí podríamos enriquecer con entidades seleccionadas,
        // pero por ahora enviamos solo rol lógico y ruta actual.
        let roleForUi = 'welcome';
        if (userRole === 'CLIENTE') roleForUi = 'cliente';
        else if (userRole === 'VENDEDOR') roleForUi = 'vendedor';
        else if (userRole === 'ADMIN') roleForUi = 'admin';

        const route =
            typeof window !== 'undefined' ? window.location.pathname : undefined;

        return {
            role: roleForUi,
            route,
            selectedEntities: [],
            visibleActions: [],
        };
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            fetchMessages();
        }
    }, [isOpen]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    async function fetchMessages() {
        try {
            setLoading(true);
            const fetchedMessages = await chatService.getMessages();
            setMessages(fetchedMessages || []);
            setError('');
        } catch (err) {
            setError('Error al cargar los mensajes');
            console.error('Error al cargar los mensajes:', err);
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!message.trim()) {
            setError('El mensaje no puede estar vacío');
            return;
        }
        
        const tempMessageId = Date.now();
        const messageText = message.trim();
        
        try {
            setError('');
            setMessage('');
            
            // Optimistically add message to UI
            const tempMessage = {
                id: tempMessageId,
                message: messageText,
                timestamp: new Date().toISOString(),
                sender: 'user'
            };
            setMessages(prev => [...prev, tempMessage]);

            const uiContext = buildUiContext();
            const response = await chatService.sendMessage(
                messageText,
                getChatUserRole(),
                uiContext
            );
            
            // agregar respuesta del bot a mensajes
            if (response && response.message) {
                // Extraer URLs de productos del mensaje
                const { cleanedText, productUrls } = extractProductUrls(response.message);
                
                // Limpiar el mensaje de estructuras JSON
                const cleanedMessage = formatMessage(cleanedText);
                
                // Crear mapeo de URLs a nombres de productos desde el mensaje original
                const productUrlMap = new Map();
                if (productUrls.length > 0 && response.message) {
                    const originalLines = response.message.split('\n');
                    productUrls.forEach((productUrl) => {
                        try {
                            const urlObj = new URL(productUrl);
                            const pathParts = urlObj.pathname.split('/');
                            const productId = pathParts[pathParts.length - 1];
                            
                            // Buscar el producto en las líneas del mensaje original
                            for (const line of originalLines) {
                                // Buscar líneas numeradas que puedan contener el producto
                                const listMatch = line.match(/^(\d+)\.\s*([^-\(]+)/);
                                if (listMatch) {
                                    const lineProductId = line.match(/\b(\d{8,13})\b/);
                                    if (lineProductId && lineProductId[1] === productId) {
                                        productUrlMap.set(productUrl, listMatch[2].trim());
                                        break;
                                    }
                                }
                            }
                        } catch (e) {
                            // Ignorar errores de parsing
                        }
                    });
                }
                
                const botMessage = {
                    id: Date.now() + 1,
                    message: cleanedMessage,
                    timestamp: new Date().toISOString(),
                    sender: 'bot',
                    navigationSuggestion:
                        response.structuredData &&
                        response.structuredData.navigation_suggestion
                            ? response.structuredData.navigation_suggestion
                            : null,
                    productUrls: productUrls.length > 0 ? productUrls : null,
                    productUrlMap: productUrlMap.size > 0 ? Object.fromEntries(productUrlMap) : null,
                };
                setMessages(prev => [...prev, botMessage]);
            }
        } catch (err) {
            setError('Error al enviar el mensaje');
            console.error('Error al enviar el mensaje:', err);
            // remover mensaje fallido
            setMessages(prev => prev.filter(m => m.id !== tempMessageId));
        }
    }

    const toggleChat = () => {
        setIsOpen(prev => !prev);
    };

    const unreadCount = 0; // You can implement unread count logic later

    return (
        <div className="chat-widget">
            {isOpen ? (
                <div className="chat-window" ref={chatWindowRef}>
                    <div className="chat-header">
                        <div className="chat-header-info">
                            <span className="chat-icon">💬</span>
                            <span className="chat-title">Chat de Soporte</span>
                        </div>
                        <button 
                            className="chat-minimize-btn" 
                            onClick={toggleChat}
                            aria-label="Minimizar chat"
                        >
                            ➖
                        </button>
                    </div>
                    <div className="chat-messages">
                        {loading && messages.length === 0 ? (
                            <div className="chat-loading">Cargando mensajes...</div>
                        ) : messages.length === 0 ? (
                            <div className="chat-empty">No hay mensajes. ¡Envía el primero!</div>
                        ) : (
                            messages.map((msg) => (
                                <div 
                                    key={msg.id || msg.timestamp} 
                                    className={`chat-message ${msg.sender === 'user' ? 'chat-message-user' : 'chat-message-bot'}`}
                                >
                                    <div className="chat-message-content">
                                        {msg.sender === 'bot' ? renderMarkdown(msg.message) : msg.message}
                                        {msg.sender === 'bot' && msg.productUrls && msg.productUrls.length > 0 && (
                                            <div className="chat-product-buttons">
                                                {msg.productUrls.map((productUrl, index) => {
                                                    // Obtener el nombre del producto del mapa si existe
                                                    let productLabel = 'Ver Producto';
                                                    try {
                                                        const urlObj = new URL(productUrl);
                                                        const pathParts = urlObj.pathname.split('/');
                                                        const productId = pathParts[pathParts.length - 1];
                                                        
                                                        // Intentar obtener el nombre del mapa de productos
                                                        if (msg.productUrlMap && msg.productUrlMap[productUrl]) {
                                                            productLabel = `Ver ${msg.productUrlMap[productUrl]}`;
                                                        } else {
                                                            // Fallback: usar el ID del producto
                                                            productLabel = `Ver Producto ${productId}`;
                                                        }
                                                    } catch (e) {
                                                        // Si hay error parseando la URL, usar label genérico
                                                        productLabel = `Ver Producto ${index + 1}`;
                                                    }
                                                    
                                                    return (
                                                        <button
                                                            key={`product-${index}`}
                                                            type="button"
                                                            className="chat-product-button"
                                                            onClick={() => {
                                                                try {
                                                                    let targetPath = '';
                                                                    
                                                                    // usar la URI completa para navegación
                                                                    if (productUrl.startsWith('http://') || productUrl.startsWith('https://')) {
                                                                        // URL completa - extraer pathname
                                                                        const fullUrl = new URL(productUrl);
                                                                        targetPath = fullUrl.pathname + fullUrl.search;
                                                                    } else if (productUrl.startsWith('/')) {
                                                                        // Ruta relativa
                                                                        targetPath = productUrl;
                                                                    } else if (productUrl.startsWith('#')) {
                                                                        // Hash navigation - usar navigate con hash
                                                                        navigate(productUrl);
                                                                        return;
                                                                    } else {
                                                                        console.error('URL de producto no válida:', productUrl);
                                                                        return;
                                                                    }
                                                                    
                                                                    // usar React Router navigate para navegación SPA
                                                                    if (targetPath) {
                                                                        navigate(targetPath);
                                                                    }
                                                                } catch (e) {
                                                                    console.error(
                                                                        'Error al navegar a producto desde chat:',
                                                                        e
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            {productLabel}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                        {msg.sender === 'bot' &&
                                            msg.navigationSuggestion &&
                                            msg.navigationSuggestion.url && (
                                                <div className="chat-nav-suggestion">
                                                    <button
                                                        type="button"
                                                        className="chat-nav-button"
                                                        onClick={() => {
                                                            try {
                                                                const rawUrl = msg.navigationSuggestion.url;
                                                                if (!rawUrl) return;

                                                                const url = String(rawUrl);
                                                                // Si es navegación interna con hash (#seccion)
                                                                if (url.startsWith('#')) {
                                                                    // Para navegación por hash, usar window.location.hash
                                                                    window.location.hash = url;
                                                                } else {
                                                                    // Para rutas normales, usar React Router navigate
                                                                    navigate(url);
                                                                }
                                                            } catch (e) {
                                                                console.error(
                                                                    'Error al navegar desde sugerencia del chat:',
                                                                    e
                                                                );
                                                            }
                                                        }}
                                                    >
                                                        {msg.navigationSuggestion.label ||
                                                            'Ir'}
                                                    </button>
                                                </div>
                                            )}
                                    </div>
                                    {msg.timestamp && (
                                        <div className="chat-message-time">
                                            {new Date(msg.timestamp).toLocaleTimeString('es-ES', { 
                                                hour: '2-digit', 
                                                minute: '2-digit' 
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    {error && (
                        <div className="chat-error">{error}</div>
                    )}
                    <form onSubmit={handleSubmit} className="chat-input-form">
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Escribe tu mensaje..."
                            className="chat-input"
                            autoFocus
                        />
                        <button 
                            type="submit" 
                            className="chat-send-btn"
                            disabled={!message.trim()}
                        >
                            ➤
                        </button>
                    </form>
                </div>
            ) : (
                <button 
                    className="chat-toggle-btn" 
                    onClick={toggleChat}
                    aria-label="Abrir chat"
                >
                    <span className="chat-toggle-icon">💬</span>
                    {unreadCount > 0 && (
                        <span className="chat-unread-badge">{unreadCount}</span>
                    )}
                </button>
            )}
        </div>
    );
}

export default ChatTab;