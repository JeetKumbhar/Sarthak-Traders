import Icon from './Icon.jsx';

/** variant: primary | accent | secondary | tertiary | danger; size: sm | md | lg */
export default function Button({
  variant = 'primary', size = 'md', icon, loading = false, disabled = false,
  type = 'button', className = '', children, ...rest
}) {
  const cls = ['btn', `btn--${variant}`, size !== 'md' && `btn--${size}`, className].filter(Boolean).join(' ');
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : icon ? <Icon name={icon} size={18} /> : null}
      <span>{children}</span>
    </button>
  );
}
