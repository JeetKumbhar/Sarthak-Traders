import { useId } from 'react';

export default function TextInput({ label, error, hint, id, className = '', prefix, required, ...rest }) {
  const auto = useId();
  const inputId = id ?? auto;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  return (
    <div className={`field ${className}`.trim()}>
      <label htmlFor={inputId} className="field__label">
        {label}
        {required && <span className="field__req" aria-hidden="true"> *</span>}
      </label>
      <div className={`input-wrap${error ? ' input-wrap--error' : ''}`}>
        {prefix && <span className="input-prefix" aria-hidden="true">{prefix}</span>}
        <input id={inputId} className="input" required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
      </div>
      {error ? <p id={errorId} className="field__error" role="alert">{error}</p> : hint ? <p id={hintId} className="field__hint">{hint}</p> : null}
    </div>
  );
}
