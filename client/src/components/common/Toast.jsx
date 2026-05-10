import { createPortal } from 'react-dom';
import { useToast } from '../../hooks/useToast';

// Toast display component
export const ToastContainer = ({ toasts }) => {
  if (!toasts.length) return null;
  return createPortal(
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`} role="alert">
          <span style={{ fontSize: 16 }}>
            {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'}
          </span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>,
    document.body
  );
};

export default ToastContainer;
