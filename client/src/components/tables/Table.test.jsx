import { render, screen } from '@testing-library/react';
import Table from './Table.jsx';

const columns = [
  { key: 'name', header: 'Product name' },
  { key: 'rate', header: 'Rate', align: 'right' },
];

describe('Table', () => {
  it('renders rows with data-labels for the mobile card layout', () => {
    render(<Table columns={columns} rows={[{ id: 1, name: 'Sand', rate: '₹2,500' }]} />);
    expect(screen.getByText('Sand')).toHaveAttribute('data-label', 'Product name');
  });
  it('shows the empty state when there are no rows', () => {
    render(<Table columns={columns} rows={[]} />);
    expect(screen.getByText('Nothing to show')).toBeInTheDocument();
  });
  it('marks the table busy while loading', () => {
    render(<Table columns={columns} rows={[]} loading />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  });
});
