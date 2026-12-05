import Icon from '../common/Icon.jsx';

/** Controlled: value + onChange(newValueString). `label` is the accessible name. */
export default function SearchInput({ label = 'Search', value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <div className={`input-wrap ${className}`.trim()} role="search">
      <span className="input-prefix" aria-hidden="true"><Icon name="search" size={18} /></span>
      <input
        type="search"
        className="input"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="icon-btn search-clear" aria-label="Clear search" onClick={() => onChange('')}>
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
}
