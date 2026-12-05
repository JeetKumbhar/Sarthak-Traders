import { useEffect } from 'react';

export default function PageHeader({ title, description, actions }) {
  useEffect(() => {
    document.title = `${title} · Sarthak Traders`;
  }, [title]);
  return (
    <header className="page-header">
      <div>
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__desc">{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}
