import Icon from './Icon.jsx';

export default function EmptyState({ icon = 'inbox', title, description, action }) {
  return (
    <div className="empty">
      <span className="empty__icon"><Icon name={icon} size={26} /></span>
      <h2 className="empty__title">{title}</h2>
      {description && <p className="empty__desc">{description}</p>}
      {action && <div className="empty__action">{action}</div>}
    </div>
  );
}
