// Common UI Components

export const Spinner = ({ size = 18, dark = false, className = '' }) => (
  <div
    className={`spinner ${dark ? 'spinner-dark' : ''} ${className}`}
    style={{ width: size, height: size, borderWidth: size > 20 ? 3 : 2 }}
    role="status"
    aria-label="Loading"
  />
);

export const ErrorMessage = ({ message }) =>
  message ? (
    <p className="error-message" role="alert">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
        <circle cx="6" cy="6" r="6" opacity="0.15" />
        <path d="M6 3v3.5M6 8.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {message}
    </p>
  ) : null;

export const FormGroup = ({ label, htmlFor, error, children, required, hint }) => (
  <div className="form-group">
    {label && (
      <label className="label" htmlFor={htmlFor}>
        {label}{required && <span style={{ color: 'var(--color-danger)', marginLeft: 2 }}>*</span>}
      </label>
    )}
    {children}
    {hint && !error && <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>{hint}</p>}
    <ErrorMessage message={error} />
  </div>
);

export const Badge = ({ children, variant = 'primary', className = '' }) => (
  <span className={`badge badge-${variant} ${className}`}>{children}</span>
);

export const ProgressBar = ({ value, max, color }) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div className="progress-bar">
      <div
        className="progress-bar-fill"
        style={{ width: `${pct}%`, background: color || undefined }}
      />
    </div>
  );
};

export const EmptyState = ({ icon, title, description, action }) => (
  <div className="empty-state">
    <div style={{ fontSize: 48 }}>{icon || '🗺️'}</div>
    <h3>{title}</h3>
    {description && <p style={{ fontSize: 14 }}>{description}</p>}
    {action && <div style={{ marginTop: 16 }}>{action}</div>}
  </div>
);

export const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmLabel = 'Delete', danger = true }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
        <h3 style={{ fontWeight: 600, marginBottom: 10 }}>{title}</h3>
        <p style={{ color: 'var(--color-muted)', marginBottom: 24, fontSize: 14 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
