import { createContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast container at top-right */}
      <div
        aria-live="polite"
        className="fixed top-20 right-4 z-[70] flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4 sm:px-0"
      >
        {toasts.map((t) => {
          const isSuccess = t.type === 'success';
          const isError = t.type === 'error';
          const Icon = isSuccess ? CheckCircle2 : isError ? AlertTriangle : Info;
          return (
            <div
              key={t.id}
              role={isError ? 'alert' : 'status'}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-[10px] border-[1.5px] shadow-hard-sm text-body-sm font-medium ${
                isSuccess
                  ? 'bg-mint text-plum border-plum'
                  : isError
                  ? 'bg-plum text-cream border-ink'
                  : 'bg-bg text-ink border-ink'
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{t.message}</span>
              </span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToasts((prev) => prev.filter((toast) => toast.id !== t.id))}
                className="opacity-80 hover:opacity-100 shrink-0 p-0.5 rounded"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
