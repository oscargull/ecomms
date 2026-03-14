// Vista de gestión de servicios de IA
import { useState, useEffect } from 'react';
import AIServiceCard from './ai/AIServiceCard';
import { isDataBeautifyingEnabled, setDataBeautifyingEnabled } from '../../../utils/beautifySettings';
import { adminService } from '../../../services/api/adminService';

export default function AdminIA() {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [dataBeautifyingEnabled, setDataBeautifyingEnabledState] = useState(isDataBeautifyingEnabled());
    const [aiUtilsExpanded, setAiUtilsExpanded] = useState(false);
    const [aiUtilsStatus, setAiUtilsStatus] = useState('offline');
    const [aiUtilsLastCheck, setAiUtilsLastCheck] = useState(null);
    const [chatbotExpanded, setChatbotExpanded] = useState(false);
    const [routeExpanded, setRouteExpanded] = useState(false);

    useEffect(() => {
        // Comentario en español: cargamos configuración desde backend al montar la vista.
        loadConfig();
    }, []);

    const loadConfig = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await adminService.getAIConfig();
            setConfig(data);
        } catch (e) {
            console.error('Error cargando configuración de IA', e);
            setError('No se pudo cargar la configuración de IA.');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleBeautifying = async () => {
        const next = !dataBeautifyingEnabled;
        setDataBeautifyingEnabledState(next);
        setDataBeautifyingEnabled(next); // sincroniza localStorage + backend (best-effort)
        try {
            await adminService.updateDataBeautifyingFlag(next);
        } catch (e) {
            // Comentario en español: si falla la llamada explícita, el helper ya habrá intentado sincronizarla.
            console.warn('Fallo al actualizar flag de beautifying desde AdminIA', e);
        }
    };

    const handleConfigChange = (patch) => {
        setConfig((prev) => ({
            ...prev,
            ...patch
        }));
    };

    // Comentario en español: helper para obtener la URL actual de AI Utils (servicio de embeddings/embellecimiento).
    const getAiUtilsUrl = () => {
        const defaultUrl = import.meta.env.VITE_AGENT_UTILS_URL || 
            `http://${import.meta.env.VITE_SERVER_HOST || 'localhost'}:${import.meta.env.VITE_AGENT_UTILS_PORT || '8005'}`;
        return (config?.embeddingUrl || defaultUrl).replace(/\/+$/, '');
    };

    const handleCheckAiUtilsHealth = async () => {
        const baseUrl = getAiUtilsUrl();
        try {
            const res = await fetch(`${baseUrl}/health`, {
                method: 'GET'
            });
            const ok = res.ok;
            setAiUtilsStatus(ok ? 'online' : 'offline');
        } catch (e) {
            console.warn('Error comprobando salud de AI Utils', e);
            setAiUtilsStatus('offline');
        } finally {
            setAiUtilsLastCheck(new Date().toLocaleTimeString());
        }
    };

    const handleSaveConfig = async () => {
        if (!config) return;
        setSaving(true);
        setError(null);
        try {
            const updated = await adminService.updateAIConfig(config);
            setConfig(updated);
        } catch (e) {
            console.error('Error guardando configuración de IA', e);
            setError('No se pudo guardar la configuración de IA.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-view">
            <div className="view-header d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h1>IA & Machine Learning</h1>
                    <p className="text-muted mb-0">Estado y configuración de servicios AI</p>
                </div>
                <div className="d-flex align-items-center gap-3">
                    <span className="badge bg-light text-dark border">
                        Data Beautifying:{' '}
                        <span className={dataBeautifyingEnabled ? 'text-success fw-semibold' : 'text-danger fw-semibold'}>
                            {dataBeautifyingEnabled ? 'ACTIVADO' : 'DESACTIVADO'}
                        </span>
                    </span>
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={handleToggleBeautifying}
                    >
                        <i className="bi bi-magic me-1"></i>
                        Alternar
                    </button>
                </div>
            </div>

            {error && (
                <div className="alert alert-danger my-3" role="alert">
                    {error}
                </div>
            )}

            <div className="row g-4 mt-3">
                {/* AI Utils - servicio que agrupa embeddings y embellecimiento de datos */}
                <div className="col-md-4">
                    <AIServiceCard
                        service={{
                            name: 'AI Utils',
                            url: getAiUtilsUrl(),
                            status: aiUtilsStatus,
                            uptime: 'N/A',
                            description: 'Servicio utilitario que expone embeddings y embellecimiento de datos.',
                            lastCheck: aiUtilsLastCheck || '—',
                            label: 'Principal'
                        }}
                        onRestart={handleCheckAiUtilsHealth}
                        onConfigure={() => setAiUtilsExpanded((prev) => !prev)}
                        isExpanded={aiUtilsExpanded}
                    >
                        {/* Configuración general de AI Utils */}
                        <div className="mb-3">
                            <label className="form-label">URL de AI Utils</label>
                            <input
                                type="url"
                                className="form-control"
                                value={config?.embeddingUrl || ''}
                                onChange={(e) => handleConfigChange({ embeddingUrl: e.target.value })}
                            />
                            <small className="text-muted">
                                Se usará para llamadas a /generate-embedding, /beautify-product y /health.
                            </small>
                        </div>

                        {/* Bloque de configuración de embeddings (Servicio de embeddings) */}
                        <div className="border rounded p-3 mb-3">
                            <h6 className="mb-3">Servicio de embeddings</h6>
                            <div className="row">
                                <div className="col-6 mb-3">
                                    <label className="form-label">Umbral similitud</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="1"
                                        step="0.01"
                                        className="form-control"
                                        value={config?.embeddingThreshold ?? 0.7}
                                        onChange={(e) =>
                                            handleConfigChange({
                                                embeddingThreshold: parseFloat(e.target.value)
                                            })
                                        }
                                    />
                                </div>
                                <div className="col-6 mb-3">
                                    <label className="form-label">Máx. resultados</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="100"
                                        className="form-control"
                                        value={config?.embeddingMaxResults ?? 10}
                                        onChange={(e) =>
                                            handleConfigChange({
                                                embeddingMaxResults: parseInt(e.target.value, 10) || 10
                                            })
                                        }
                                    />
                                </div>
                            </div>
                            <div className="form-check form-switch">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="embeddingEnabled"
                                    checked={config?.embeddingEnabled ?? true}
                                    onChange={(e) =>
                                        handleConfigChange({ embeddingEnabled: e.target.checked })
                                    }
                                />
                                <label className="form-check-label" htmlFor="embeddingEnabled">
                                    Servicio activado
                                </label>
                            </div>
                        </div>

                        {/* Bloque de configuración de embellecimiento de datos */}
                        <div className="border rounded p-3">
                            <h6 className="mb-3">Embellecimiento de datos</h6>
                            <div className="form-check form-switch mb-2">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="dataBeautifyingEnabledInline"
                                    checked={dataBeautifyingEnabled}
                                    onChange={handleToggleBeautifying}
                                />
                                <label
                                    className="form-check-label"
                                    htmlFor="dataBeautifyingEnabledInline"
                                >
                                    Embellecimiento activado
                                </label>
                            </div>
                            <p className="text-muted small mb-0">
                                Controla si se usa el endpoint de embellecimiento de datos de AI Utils para
                                limpiar y normalizar productos.
                            </p>
                        </div>

                        <div className="d-flex justify-content-end mt-3">
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                onClick={handleCheckAiUtilsHealth}
                            >
                                <i className="bi bi-heart-pulse me-1"></i>
                                Comprobar salud
                            </button>
                        </div>
                    </AIServiceCard>
                </div>
                {/* Chatbot - configuración inline */}
                <div className="col-md-4">
                    <AIServiceCard
                        service={{
                            name: 'Chatbot',
                            url: config?.chatbotProvider === 'QWEN_LOCAL' ? 'Qwen Local' : 'OpenAI',
                            status: config?.chatbotEnabled === false ? 'offline' : 'online',
                            uptime: 'N/A',
                            description: 'Servicio de chat conversacional para soporte y asistentes.',
                            label: 'Chatbot'
                        }}
                        onConfigure={() => setChatbotExpanded((prev) => !prev)}
                        isExpanded={chatbotExpanded}
                    >
                        {loading && !config ? (
                            <p className="text-muted mb-0">Cargando configuración…</p>
                        ) : (
                            <>
                                <div className="mb-3">
                                    <label className="form-label">Proveedor</label>
                                    <select
                                        className="form-select"
                                        value={config?.chatbotProvider || 'OPENAI'}
                                        onChange={(e) =>
                                            handleConfigChange({ chatbotProvider: e.target.value })
                                        }
                                    >
                                        <option value="OPENAI">OpenAI (clave propia)</option>
                                        <option value="QWEN_LOCAL">Qwen Local</option>
                                    </select>
                                </div>

                                {config?.chatbotProvider === 'QWEN_LOCAL' ? (
                                    <div className="mb-3">
                                        <label className="form-label">Modelo local</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={config?.chatbotLocalModel || ''}
                                            onChange={(e) =>
                                                handleConfigChange({ chatbotLocalModel: e.target.value })
                                            }
                                        />
                                    </div>
                                ) : (
                                    <div className="mb-3">
                                        <label className="form-label">Modelo OpenAI</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={config?.chatbotModel || ''}
                                            onChange={(e) =>
                                                handleConfigChange({ chatbotModel: e.target.value })
                                            }
                                        />
                                    </div>
                                )}

                                <div className="row">
                                    <div className="col-6 mb-3">
                                        <label className="form-label">Temperature</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="2"
                                            step="0.05"
                                            className="form-control"
                                            value={config?.chatbotTemperature ?? 0.7}
                                            onChange={(e) =>
                                                handleConfigChange({
                                                    chatbotTemperature: parseFloat(e.target.value)
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="col-6 mb-3">
                                        <label className="form-label">Máx. tokens</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="8192"
                                            className="form-control"
                                            value={config?.chatbotMaxTokens ?? 1024}
                                            onChange={(e) =>
                                                handleConfigChange({
                                                    chatbotMaxTokens: parseInt(e.target.value, 10) || 1024
                                                })
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="form-check form-switch">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id="chatbotEnabled"
                                        checked={config?.chatbotEnabled ?? true}
                                        onChange={(e) =>
                                            handleConfigChange({ chatbotEnabled: e.target.checked })
                                        }
                                    />
                                    <label className="form-check-label" htmlFor="chatbotEnabled">
                                        Chatbot activado
                                    </label>
                                </div>
                            </>
                        )}
                    </AIServiceCard>
                </div>

                {/* Route Optimizer - configuración inline */}
                <div className="col-md-4">
                    <AIServiceCard
                        service={{
                            name: 'Route Optimizer',
                            url: config?.routeUrl || (import.meta.env.VITE_ROUTER_URL || 
                                `http://${import.meta.env.VITE_SERVER_HOST || 'localhost'}:${import.meta.env.VITE_ROUTER_PORT || '8010'}`),
                            status: config?.routeEnabled ? 'online' : 'offline',
                            uptime: 'N/A',
                            description:
                                'Optimización de rutas de entrega apoyada en un modelo externo (Keras/TensorFlow).',
                            label: 'Rutas'
                        }}
                        onConfigure={() => setRouteExpanded((prev) => !prev)}
                        isExpanded={routeExpanded}
                    >
                        {loading && !config ? (
                            <p className="text-muted mb-0">Cargando configuración…</p>
                        ) : (
                            <>
                                <div className="mb-3">
                                    <label className="form-label">URL del optimizador</label>
                                    <input
                                        type="url"
                                        className="form-control"
                                        value={config?.routeUrl || ''}
                                        onChange={(e) => handleConfigChange({ routeUrl: e.target.value })}
                                    />
                                </div>
                                <div className="form-check form-switch mb-2">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id="routeEnabled"
                                        checked={config?.routeEnabled ?? false}
                                        onChange={(e) =>
                                            handleConfigChange({ routeEnabled: e.target.checked })
                                        }
                                    />
                                    <label className="form-check-label" htmlFor="routeEnabled">
                                        Optimización de rutas activada
                                    </label>
                                </div>
                                <p className="text-muted small mb-0">
                                    Este servicio se basa en un modelo Keras/TensorFlow externo; aquí solo se gestiona
                                    la URL y si está habilitado en el runtime.
                                </p>
                            </>
                        )}
                    </AIServiceCard>
                </div>
            </div>

            <div className="d-flex justify-content-end mt-4">
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSaveConfig}
                    disabled={saving || !config}
                >
                    {saving ? 'Guardando…' : (
                        <>
                            <i className="bi bi-save me-2"></i>
                            Guardar configuración IA
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
    