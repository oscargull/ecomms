// Contenedor que muestra todos los toasts activos
import Toast from './Toast';
import { useToast } from '../../context/ToastContext';

export default function ToastContainer() {
    const { toasts, removeToast } = useToast();

    if (toasts.length === 0) {
        return null;
    }

    return (
        <div className="toast-container" aria-live="polite" aria-atomic="true">
            {toasts.map(toast => (
                <Toast 
                    key={toast.id} 
                    toast={toast} 
                    onClose={() => removeToast(toast.id)}
                />
            ))}
        </div>
    );
}

