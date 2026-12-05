import { useId } from 'react';

export default function Checkbox({ label, hint, id, className = '', ...rest }) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <div className={`check ${className}`.trim()}>
      <input id={fieldId} type="checkbox" className="check__box" aria-describedby={hint ? `${fieldId}-hint` : undefined} {...rest} />
      <label htmlFor={fieldId} className="check__label">
        <span>{label}</span>
        {hint && <span id={`${fieldId}-hint`} className="field__hint">{hint}</span>}
      </label>
    </div>
  );
}
