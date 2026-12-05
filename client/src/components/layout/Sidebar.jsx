import { NavLink } from 'react-router-dom';
import Icon from '../common/Icon.jsx';
import IconButton from '../common/IconButton.jsx';
import Logo from './Logo.jsx';
import { NAV_ITEMS } from '../../app/routes/navItems.js';

export default function Sidebar({ open, onNavigate, onClose, innerRef }) {
  return (
    <aside id="app-sidebar" ref={innerRef} className={`sidebar${open ? ' sidebar--open' : ''}`} aria-label="Main navigation">
      <div className="sidebar__head">
        <Logo />
        <IconButton className="sidebar__close" icon="x" label="Close navigation menu" onClick={onClose} />
      </div>
      <nav className="sidebar__nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="nav-link" onClick={onNavigate}>
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <p className="sidebar__foot">Prototype · demo data only</p>
    </aside>
  );
}
