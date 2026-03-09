// Componente modal para configurar servicios de IA
import { useState } from 'react';
import Modal from '../../../components/ui/Modal';
import {
    isDataBeautifyingEnabled,
    setDataBeautifyingEnabled,
} from '../../../utils/beautifySettings';

export default function AIConfig({ onClose, onConfigSaved }) {
    const [config, setConfig] = useState(() => {
        const serverHost = import.meta.env.VITE_SERVER_HOST || 'localhost';
        const agentUtilsUrl = import.meta.env.VITE_AGENT_UTILS_URL || 
            `http://${serverHost}:${import.meta.env.VITE_AGENT_UTILS_PORT || '8005'}`;
        const routerUrl = import.meta.env.VITE_ROUTER_URL || 
            `http://${serverHost}:${import.meta.env.VITE_ROUTER_PORT || '8010'}`;
        const chatbotUrl = import.meta.env.VITE_CHATBOT_URL || 
            `http://${serverHost}:${import.meta.env.VITE_AGENT_CHAT_PORT || '8001'}`;
        return {
            embeddingUrl: agentUtilsUrl,
            chatbotUrl: chatbotUrl,
            routeUrl: routerUrl,
            similarityThreshold: 0.7,
            maxResults: 10,
            dataBeautifyingEnabled: isDataBeautifyingEnabled(),
        };
    });

    const handleSave = () => {
        // Persist global "Data Beautifying" flag
        setDataBeautifyingEnabled(config.dataBeautifyingEnabled);

        // TODO: Guardar el resto de la configuración en una API o almacenamiento persistente
        console.log('Saving AI config:', config);
        if (typeof onConfigSaved === 'function') {
            onConfigSaved(config);
        }
        onClose();
    };

    return (
        <Modal isOpen={true} handleClose={onClose}>
            <div className="modal-header mb-3">
                <h4><i className="bi bi-gear me-2"></i>Configuración de IA</h4>
            </div>

            <div>
                <div className="form-group mb-3">
                    <label className="form-label">Embedding Service URL</label>
                    <input
                        type="url"
                        value={config.embeddingUrl}
                        onChange={(e) => setConfig({ ...config, embeddingUrl: e.target.value })}
                        className="form-control"
                    />
                </div>

                <div className="form-group mb-3">
                    <label className="form-label">Chatbot Service URL</label>
                    <input
                        type="url"
                        value={config.chatbotUrl}
                        onChange={(e) => setConfig({ ...config, chatbotUrl: e.target.value })}
                        className="form-control"
                    />
                </div>

                <div className="form-group mb-3">
                    <label className="form-label">Route Optimization URL</label>
                    <input
                        type="url"
                        value={config.routeUrl}
                        onChange={(e) => setConfig({ ...config, routeUrl: e.target.value })}
                        className="form-control"
                    />
                </div>

                <div className="row">
                    <div className="col-md-6">
                        <div className="form-group mb-3">
                            <label className="form-label">Similarity Threshold</label>
                            <input
                                type="number"
                                step="0.1"
                                min="0"
                                max="1"
                                value={config.similarityThreshold}
                                onChange={(e) => setConfig({ ...config, similarityThreshold: parseFloat(e.target.value) })}
                                className="form-control"
                            />
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="form-group mb-3">
                            <label className="form-label">Max Results</label>
                            <input
                                type="number"
                                min="1"
                                max="100"
                                value={config.maxResults}
                                onChange={(e) => setConfig({ ...config, maxResults: parseInt(e.target.value) })}
                                className="form-control"
                            />
                        </div>
                    </div>
                </div>

                <div className="form-group mb-4">
                    <label className="form-label d-flex align-items-center justify-content-between">
                        <span>
                            Data Beautifying
                            <span className="text-muted d-block small">
                                Activar el servicio de embellecimiento y normalización de datos
                            </span>
                        </span>
                        <div className="form-check form-switch m-0">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                checked={config.dataBeautifyingEnabled}
                                onChange={(e) =>
                                    setConfig({
                                        ...config,
                                        dataBeautifyingEnabled: e.target.checked,
                                    })
                                }
                            />
                        </div>
                    </label>
                </div>

                <div className="d-flex gap-2 justify-content-end">
                    <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
                    <button className="btn btn-primary" onClick={handleSave}>
                        <i className="bi bi-save me-1"></i>
                        Guardar Configuración
                    </button>
                </div>
            </div>
        </Modal>
    );
}

