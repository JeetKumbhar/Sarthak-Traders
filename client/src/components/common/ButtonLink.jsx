import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

/** A link that looks like a Button. Use for navigation; use Button for actions. */
export default function ButtonLink({ to, variant = 'primary', size = 'md', icon, className = '', children, ...rest }) {
  const cls = ['btn', `btn--${variant}`, size !== 'md' && `btn--${size}`, className].filter(Boolean).join(' ');
  return (
    <Link to={to} className={cls} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
    </Link>
  );
}
