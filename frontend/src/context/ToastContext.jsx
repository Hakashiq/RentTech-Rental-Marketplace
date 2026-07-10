import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    
    setToasts((prev) => [...prev, { id, message, type, isExiting: false }]);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      // Mark as exiting first to trigger fade-out animation
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
      );
      
      // Remove completely after animation finishes
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 300);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-emerald-600" />;
      case 'error':
        return <AlertOctagon className="h-5 w-5 text-rose-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-600" />;
      case 'info':
      default:
        return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  const getBgColor = (type) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-50 border-emerald-200 text-emerald-950';
      case 'error':
        return 'bg-rose-50 border-rose-200 text-rose-950';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-950';
      case 'info':
      default:
        return 'bg-blue-50 border-blue-200 text-blue-950';
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Container at bottom-left */}
      <div className="fixed bottom-6 left-6 z-[99999] flex flex-col gap-3 max-w-md w-full sm:w-[380px]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start space-x-3 p-4 rounded-xl border shadow-stitch-lg transition-all duration-300 ${getBgColor(
              toast.type
            )} ${
              toast.isExiting
                ? 'animate-fade-out scale-95 opacity-0'
                : 'animate-slide-in-left'
            }`}
          >
            <div className="shrink-0 mt-0.5">{getIcon(toast.type)}</div>
            <div className="flex-1 text-sm font-semibold leading-5">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 text-slate-400 hover:text-slate-600 p-0.5 rounded-lg hover:bg-slate-900/5 transition-colors"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
