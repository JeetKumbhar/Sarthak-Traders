import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import IconButton from '../../components/common/IconButton.jsx';

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

/** show({ title, message?, variant?: 'info' | 'success' | 'error' }) */
export function ToastProvider({ children, duration = 4000 }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback(
    ({ title, message, variant = 'info' }) => {
      const id = nextId.current++;
      setToasts((t) => [...t, { id, title, message, variant }]);
      setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss, duration],
  );
  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.variant}`}>
            <div className="toast__text">
              <div className="toast__title">{t.title}</div>
              {t.message && <div className="toast__msg">{t.message}</div>}
            </div>
            <IconButton icon="x" label="Dismiss notification" onClick={() => dismiss(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
