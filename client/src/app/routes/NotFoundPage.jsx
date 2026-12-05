import { Link } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <div className="panel">
        <EmptyState
          icon="alert"
          title="This page does not exist"
          description="Check the address, or go back to the dashboard."
          action={<Link className="btn btn--primary" to="/">Go to dashboard</Link>}
        />
      </div>
    </>
  );
}
