import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
    return id;
  }, []);

  const toast = {
    success: (msg, duration) => showToast(msg, 'success', duration),
    error: (msg, duration = 5000) => showToast(msg, 'error', duration),
    warning: (msg, duration = 4500) => showToast(msg, 'warning', duration),
    info: (msg, duration) => showToast(msg, 'info', duration),
  };

  const getIcon = (type) => {
    if (type === 'success') return <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: 1 }} />;
    if (type === 'error') return <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />;
    if (type === 'warning') return <AlertTriangle size={18} color="#ea580c" style={{ flexShrink: 0, marginTop: 1 }} />;
    return <Info size={18} color="#7c3aed" style={{ flexShrink: 0, marginTop: 1 }} />;
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {getIcon(t.type)}
            <div style={{ lineHeight: 1.4, color: '#1f1235' }}>{t.message}</div>
            <button type="button" className="toast-close" onClick={() => dismiss(t.id)} aria-label="Close">
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
