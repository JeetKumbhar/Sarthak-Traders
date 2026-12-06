import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BillDetailPage from './BillDetailPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { resetCustomers } from '../customers/customerService.js';
import { resetBills } from './billService.js';

function setup(id) {
  return render(
    <MemoryRouter initialEntries={[`/billing/${id}`]}>
      <ToastProvider>
        <Routes>
          <Route path="/billing/:id" element={<BillDetailPage />} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}
const totalsRow = (label) => within(screen.getByLabelText('Bill totals')).getByText(label).parentElement;

describe('BillDetailPage', () => {
  beforeEach(() => { resetBills(); resetCustomers(); });

  it('shows the business header, bill number, date and customer', () => {
    setup('ST-0018');
    expect(screen.getByRole('heading', { level: 1, name: 'Bill ST-0018' })).toBeInTheDocument();
    const invoice = within(screen.getByRole('article', { name: 'Invoice ST-0018' }));
    expect(invoice.getByText('Sarthak Traders')).toBeInTheDocument();
    expect(invoice.getByText('1 Dec 2026')).toBeInTheDocument();
    expect(invoice.getByRole('link', { name: 'Rahul Patil' })).toHaveAttribute('href', '/customers/c1');
  });

  it('lists items with quantity, unit, rate and amount', () => {
    setup('ST-0018');
    const items = within(screen.getByRole('table', { name: 'Items on bill ST-0018' }));
    expect(items.getAllByRole('row')).toHaveLength(3);
    const row = items.getByText('UltraTech Cement PPC').closest('tr');
    expect(row.querySelector('[data-label="Qty"]')).toHaveTextContent('50');
    expect(row.querySelector('[data-label="Unit"]')).toHaveTextContent('Bag');
    expect(row.querySelector('[data-label="Rate"]')).toHaveTextContent('₹380');
    expect(row.querySelector('[data-label="Amount"]')).toHaveTextContent('₹19,000');
  });

  it('reconciles the totals', () => {
    setup('ST-0018');
    expect(totalsRow('Subtotal')).toHaveTextContent('₹27,500');
    expect(totalsRow('Grand total')).toHaveTextContent('₹27,500');
    expect(totalsRow('Amount paid')).toHaveTextContent('₹15,000');
    expect(totalsRow('Balance due')).toHaveTextContent('₹12,500');
  });

  it('shows exactly one, consistent payment status', () => {
    setup('ST-0018');
    expect(screen.getAllByText('Partially Paid')).toHaveLength(1);
    expect(screen.queryByText('Paid')).not.toBeInTheDocument();
    expect(screen.queryByText('Unpaid')).not.toBeInTheDocument();
    expect(screen.getByText('₹12,500 is still due.')).toBeInTheDocument();
  });

  it('shows the payment history with the balance after each payment', () => {
    setup('ST-0018');
    const history = within(screen.getByRole('table', { name: 'Payments for bill ST-0018' }));
    expect(history.getAllByRole('row')).toHaveLength(3);
    expect(history.getByText('₹17,500')).toBeInTheDocument();
    expect(history.getByText('1 Dec 2026')).toBeInTheDocument();
    expect(history.getByText('3 Dec 2026')).toBeInTheDocument();
  });

  it('records the final payment: history grows, status becomes Paid, invoice items stay the same', async () => {
    setup('ST-0018');
    expect(within(screen.getByRole('table', { name: 'Payments for bill ST-0018' })).getAllByRole('row')).toHaveLength(3);
    await userEvent.click(screen.getByRole('button', { name: 'Record payment' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Record payment' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Pay full balance' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Confirm payment' }));

    expect(screen.getByText('Payment recorded')).toBeInTheDocument();
    expect(screen.getByText('This bill is fully paid.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Record payment' })).not.toBeInTheDocument();
    expect(totalsRow('Amount paid')).toHaveTextContent('₹27,500');
    expect(totalsRow('Balance due')).toHaveTextContent('₹0');
    expect(totalsRow('Grand total')).toHaveTextContent('₹27,500');
    const history = within(screen.getByRole('table', { name: 'Payments for bill ST-0018' }));
    expect(history.getAllByRole('row')).toHaveLength(4);
    expect(within(screen.getByRole('table', { name: 'Items on bill ST-0018' })).getAllByRole('row')).toHaveLength(3);
  });

  it('hides Record payment on a fully paid bill', () => {
    setup('ST-0003');
    expect(screen.getByText('This bill is fully paid.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Record payment' })).not.toBeInTheDocument();
    expect(screen.getAllByText('Paid')).toHaveLength(1);
  });

  it('shows an unpaid bill with an empty payment history', () => {
    setup('ST-0010');
    expect(screen.getAllByText('Unpaid')).toHaveLength(1);
    expect(screen.getByText('No payments yet')).toBeInTheDocument();
  });

  it('links to the printable invoice', () => {
    setup('ST-0018');
    expect(screen.getByRole('link', { name: 'Invoice / PDF' })).toHaveAttribute('href', '/billing/ST-0018/invoice');
  });

  it('explains when the bill does not exist', () => {
    setup('ST-9999');
    expect(screen.getByText('We could not find this bill')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to bills' })).toHaveAttribute('href', '/billing');
  });
});
