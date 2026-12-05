import { useId } from 'react';

/** options: [{ value, label }] */
export default function Select({ label, options, placeholder, error, hint, id, className = '', required, ...rest }) {
  const auto = useId();
  const selectId = id ?? auto;
  const errorId = `${selectId}-error`;
  const hintId = `${selectId}-hint`;
  return (
    <div className={`field ${className}`.trim()}>
      <label htmlFor={selectId} className="field__label">
        {label}
        {required && <span className="field__req" aria-hidden="true"> *</span>}
      </label>
      <div className={`input-wrap${error ? ' input-wrap--error' : ''}`}>
        <select
          id={selectId}
          className="input select"
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      {error ? <p id={errorId} className="field__error" role="alert">{error}</p> : hint ? <p id={hintId} className="field__hint">{hint}</p> : null}
    </div>
  );
}
