// Componente individual de toast
import { useEffect } from 'react';

export default function Toast({ toast, onClose }) {
    useEffect(() => {
        // auto-cerrar después de la duración
        const timer = setTimeout(() => {
            onClose();
        }, toast.duration || 3000);

        return () => clearTimeout(timer);
    }, [toast.duration, onClose]);

    const getIcon = () => {
        switch (toast.type) {
            case 'success':
                return 'bi-check-circle-fill';
            case 'error':
                return 'bi-exclamation-triangle-fill';
            case 'warning':
                return 'bi-exclamation-circle-fill';
            case 'info':
            default:
                return 'bi-info-circle-fill';
        }
    };

    return (
        <div className={`toast-item toast-${toast.type}`} role="alert">
            <div className="toast-icon">
                <i className={`bi ${getIcon()}`}></i>
            </div>
            <div className="toast-message">
                {toast.message}
            </div>
            <button 
                className="toast-close" 
                onClick={onClose}
                aria-label="Cerrar"
            >
                <i className="bi bi-x-lg"></i>
            </button>
        </div>
    );
}

