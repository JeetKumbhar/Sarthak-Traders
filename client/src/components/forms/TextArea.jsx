import { useId } from 'react';

export default function TextArea({ label, error, hint, id, className = '', rows = 3, ...rest }) {
  const auto = useId();
  const fieldId = id ?? auto;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  return (
    <div className={`field ${className}`.trim()}>
      <label htmlFor={fieldId} className="field__label">{label}</label>
      <div className={`input-wrap${error ? ' input-wrap--error' : ''}`}>
        <textarea id={fieldId} rows={rows} className="input textarea" aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
      </div>
      {error ? <p id={`${fieldId}-error`} className="field__error" role="alert">{error}</p> : hint ? <p id={`${fieldId}-hint`} className="field__hint">{hint}</p> : null}
    </div>
  );
}
