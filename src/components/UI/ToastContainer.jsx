import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import './Toast.css';

const ToastContainer = () => {
  const context = useAppContext() || {};
  const toasts = Array.isArray(context.toasts) ? context.toasts : [];
  const removeToast = typeof context.removeToast === 'function' ? context.removeToast : () => {};

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast?.id ?? `${toast?.type || 'info'}-${toast?.message || 'toast'}`} className={`toast toast-${toast?.type || 'info'}`} role="alert">
          <div className="toast-icon">
            {(toast?.type || 'info') === 'success' && <CheckCircle size={20} />}
            {(toast?.type || 'info') === 'error' && <AlertCircle size={20} />}
            {(toast?.type || 'info') === 'info' && <Info size={20} />}
          </div>
          <div className="toast-content">
            <p className="toast-message">{String(toast?.message ?? '')}</p>
          </div>
          <button type="button" className="toast-close" onClick={() => removeToast(toast?.id)} aria-label="Cerrar notificación">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
