import PageHeader from './PageHeader.jsx';
import EmptyState from '../common/EmptyState.jsx';

/** Temporary page body used until the owning phase is built. */
export default function PlaceholderPage({ title, icon, phase, description }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="panel">
        <EmptyState icon={icon} title={`${title} is coming in Phase ${phase}`} description={description} />
      </div>
    </>
  );
}
