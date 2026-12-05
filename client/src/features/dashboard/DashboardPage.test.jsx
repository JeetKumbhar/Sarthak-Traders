import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from './DashboardPage.jsx';

function setup() {
  return render(<MemoryRouter><DashboardPage /></MemoryRouter>);
}

describe('DashboardPage', () => {
  it('shows loading placeholders, then the summary figures', async () => {
    setup();
    expect(screen.getByRole('status', { name: 'Loading summary' })).toBeInTheDocument();
    const label = await screen.findByText("Today's sales");
    expect(label.parentElement).toHaveTextContent('₹45,640');
    expect(screen.getByText('↑ 93% vs yesterday')).toBeInTheDocument();
  });

  it('links recent bills to their detail page', async () => {
    setup();
    await screen.findByText("Today's sales");
    expect(screen.getByRole('link', { name: 'ST-0025' })).toHaveAttribute('href', '/billing/ST-0025');
  });

  it('offers working quick actions and View all links', async () => {
    setup();
    await screen.findByText("Today's sales");
    const quick = screen.getByRole('group', { name: 'Quick actions' });
    expect(within(quick).getByRole('link', { name: 'Create new bill' })).toHaveAttribute('href', '/billing/new');
    expect(within(quick).getByRole('link', { name: 'Add product' })).toHaveAttribute('href', '/products');
    expect(within(quick).getByRole('link', { name: 'Add customer' })).toHaveAttribute('href', '/customers');
    screen.getAllByRole('link', { name: 'View all' }).forEach((l) => expect(l).toHaveAttribute('href'));
  });

  it('changes the chart range and labels the period', async () => {
    setup();
    await screen.findByText("Today's sales");
    expect(screen.getByText(/Last 7 days \(29 Nov – 5 Dec\)/)).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Date range'), 'last30');
    expect(screen.getByText(/Last 30 days \(6 Nov – 5 Dec\)/)).toBeInTheDocument();
  });
});
