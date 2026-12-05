import Icon from './Icon.jsx';

/** `label` is required: it is the accessible name. */
export default function IconButton({ icon, label, outline = false, className = '', type = 'button', ...rest }) {
  const cls = ['icon-btn', outline && 'icon-btn--outline', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={cls} aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
