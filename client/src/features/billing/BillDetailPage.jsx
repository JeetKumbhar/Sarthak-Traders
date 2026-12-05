import { useParams } from 'react-router-dom';
import PlaceholderPage from '../../components/layout/PlaceholderPage.jsx';

export default function BillDetailPage() {
  const { id } = useParams();
  return (
    <PlaceholderPage
      title={`Bill ${id}`}
      icon="billing"
      phase={5}
      description="Items, totals, payment history and the Record payment action will appear here."
    />
  );
}
