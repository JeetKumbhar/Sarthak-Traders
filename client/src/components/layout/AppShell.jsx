import { useRef, useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Logo from './Logo.jsx';
import IconButton from '../common/IconButton.jsx';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import { useScrollLock } from '../../hooks/useScrollLock.js';

export default function AppShell({ children }) {
  const [navOpen, setNavOpen] = useState(false);
  const sidebarRef = useRef(null);
  const close = () => setNavOpen(false);

  useFocusTrap(sidebarRef, navOpen, close);
  useScrollLock(navOpen);

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to main content</a>
      <div className="topbar">
        <IconButton
          icon="menu"
          label="Open navigation menu"
          aria-expanded={navOpen}
          aria-controls="app-sidebar"
          onClick={() => setNavOpen(true)}
        />
        <Logo />
      </div>
      <Sidebar open={navOpen} onNavigate={close} onClose={close} innerRef={sidebarRef} />
      {navOpen && <div className="shell__scrim" aria-hidden="true" onClick={close} />}
      <div className="shell__body">
        <main id="main" className="main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
