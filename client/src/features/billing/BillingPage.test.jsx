import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import BillingPage from './BillingPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { resetCustomers } from '../customers/customerService.js';
import { resetBills, saveDraft } from './billService.js';

function setup() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <BillingPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}
const table = () => within(screen.getByRole('table'));
// The summary line is a live region, but the toast area is too, so find it by its text.
const summary = () => screen.getByText(/bills? · Billed/);

describe('BillingPage', () => {
  beforeEach(() => { resetBills(); resetCustomers(); });

  it('lists bills with the planned columns, newest first, 10 per page', () => {
    setup();
    ['Bill number', 'Date', 'Customer', 'Grand total', 'Amount paid', 'Balance due', 'Status', 'Actions'].forEach((h) =>
      expect(table().getByRole('columnheader', { name: h })).toBeInTheDocument(),
    );
    expect(screen.getByText('Showing 1–10 of 25')).toBeInTheDocument();
    expect(table().getAllByRole('row')[1]).toHaveTextContent('ST-0025');
  });

  it('shows totals that match the list', () => {
    setup();
    expect(summary()).toHaveTextContent('25 bills · Billed ₹4,40,740 · Balance due ₹1,00,700');
  });

  it('shows the figures for a partly paid bill', async () => {
    setup();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search bills' }), 'ST-0018');
    const row = table().getByRole('link', { name: 'ST-0018' }).closest('tr');
    expect(row.querySelector('[data-label="Grand total"]')).toHaveTextContent('₹27,500');
    expect(row.querySelector('[data-label="Amount paid"]')).toHaveTextContent('₹15,000');
    expect(row.querySelector('[data-label="Balance due"]')).toHaveTextContent('₹12,500');
    expect(row.querySelector('[data-label="Status"]')).toHaveTextContent('Partially Paid');
    expect(table().getByRole('link', { name: 'ST-0018' })).toHaveAttribute('href', '/billing/ST-0018');
  });

  it('searches by customer name and by mobile number', async () => {
    setup();
    const search = screen.getByRole('searchbox', { name: 'Search bills' });
    await userEvent.type(search, 'vijay');
    expect(summary()).toHaveTextContent('3 bills');
    await userEvent.clear(search);
    await userEvent.type(search, '9000000003');
    expect(summary()).toHaveTextContent('3 bills');
  });

  it('filters by payment status and by date', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Payment status'), 'unpaid');
    expect(summary()).toHaveTextContent('2 bills');
    expect(table().getByText('ST-0010')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Payment status'), 'all');
    await userEvent.selectOptions(screen.getByLabelText('Date'), 'today');
    expect(summary()).toHaveTextContent('3 bills');
    expect(table().queryByText('ST-0010')).not.toBeInTheDocument();
  });

  it('explains when nothing matches and lets you clear filters', async () => {
    setup();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search bills' }), 'zzzz');
    expect(screen.getByText('No bills match')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(summary()).toHaveTextContent('25 bills');
  });

  it('has a Create new bill action', () => {
    setup();
    expect(screen.getByRole('link', { name: 'Create new bill' })).toHaveAttribute('href', '/billing/new');
  });

  describe('saved drafts', () => {
    const draft = { customerId: 'c2', lines: [{ key: 'l1', productId: 'p5', name: 'Sand', unit: 'Truck', qtyText: '2', rateText: '2500' }], paidText: '', payDate: '2026-12-05', note: '' };

    it('is hidden when there are no drafts', () => {
      setup();
      expect(screen.queryByText('Saved drafts')).not.toBeInTheDocument();
    });

    it('lists a draft with a link to continue it', () => {
      saveDraft(draft);
      setup();
      expect(screen.getByText('Saved drafts')).toBeInTheDocument();
      expect(screen.getByText('1 item · ₹5,000')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Continue draft for Amit Sharma' })).toHaveAttribute('href', '/billing/new?draft=D1');
    });

    it('deletes a draft after confirmation', async () => {
      saveDraft(draft);
      setup();
      await userEvent.click(screen.getByRole('button', { name: 'Delete draft for Amit Sharma' }));
      await userEvent.click(screen.getByRole('button', { name: 'Delete draft' }));
      expect(screen.queryByText('Saved drafts')).not.toBeInTheDocument();
    });
  });
});
