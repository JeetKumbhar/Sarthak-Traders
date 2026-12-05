import { render, screen } from '@testing-library/react';
import StatusBadge from './StatusBadge.jsx';

describe('StatusBadge', () => {
  it.each([
    ['paid', 'Paid'],
    ['partial', 'Partially Paid'],
    ['unpaid', 'Unpaid'],
  ])('shows the text label for %s', (status, label) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
  it('supports custom neutral badges', () => {
    render(<StatusBadge tone="neutral">Inactive</StatusBadge>);
    expect(screen.getByText('Inactive')).toHaveClass('badge--neutral');
  });
});
