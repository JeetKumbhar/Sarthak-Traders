import Icon from './Icon.jsx';

/** tone: info | success | warning | danger */
export default function StatCard({ icon, label, value, trend, tone = 'info' }) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      {icon && <span className="stat-card__icon"><Icon name={icon} size={22} /></span>}
      <div>
        <div className="stat-card__value">{value}</div>
        <div className="stat-card__label">{label}</div>
        {trend && <div className="stat-card__trend">{trend}</div>}
      </div>
    </div>
  );
}
