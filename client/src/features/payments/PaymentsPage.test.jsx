import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PaymentsPage from './PaymentsPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { getBills, resetBills } from '../billing/billService.js';
import { resetCustomers } from '../customers/customerService.js';
import { summarizeBill } from '../../lib/billing.js';

function setup() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <PaymentsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}
const table = () => within(screen.getByRole('table'));
const card = (label) => screen.getByText(label).parentElement;
const summary = () => screen.getByText(/bills? · Balance due/);

describe('PaymentsPage', () => {
  beforeEach(() => { resetBills(); resetCustomers(); });

  it('shows the four summary cards', () => {
    setup();
    expect(card('Total outstanding')).toHaveTextContent('₹1,00,700');
    expect(card('Payments received today')).toHaveTextContent('₹33,540');
    expect(card('Partially paid bills')).toHaveTextContent('7');
    expect(card('Unpaid bills')).toHaveTextContent('2');
  });

  it('lists only bills with a balance due, with the planned columns', () => {
    setup();
    ['Customer', 'Bill number', 'Bill date', 'Grand total', 'Total paid', 'Balance due', 'Status', 'Action'].forEach((h) =>
      expect(table().getByRole('columnheader', { name: h })).toBeInTheDocument(),
    );
    expect(table().getAllByRole('row')).toHaveLength(10); // header + 9 bills with a balance
    expect(table().queryByText('ST-0001')).not.toBeInTheDocument();
    expect(summary()).toHaveTextContent('9 bills · Balance due ₹1,00,700');
  });

  it('shows the figures for a partly paid bill', () => {
    setup();
    const row = table().getByRole('link', { name: 'ST-0018' }).closest('tr');
    expect(row.querySelector('[data-label="Grand total"]')).toHaveTextContent('₹27,500');
    expect(row.querySelector('[data-label="Total paid"]')).toHaveTextContent('₹15,000');
    expect(row.querySelector('[data-label="Balance due"]')).toHaveTextContent('₹12,500');
    expect(row.querySelector('[data-label="Status"]')).toHaveTextContent('Partially Paid');
  });

  it('filters by customer, status and bill date', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Customer'), 'Rahul Patil');
    expect(summary()).toHaveTextContent('1 bill · Balance due ₹12,500');
    await userEvent.selectOptions(screen.getByLabelText('Customer'), 'All customers');
    await userEvent.selectOptions(screen.getByLabelText('Show'), 'Unpaid');
    expect(summary()).toHaveTextContent('2 bills');
    await userEvent.selectOptions(screen.getByLabelText('Show'), 'Paid');
    expect(summary()).toHaveTextContent('16 bills · Balance due ₹0');
    expect(within(screen.getByRole('table')).getAllByRole('link', { name: /^ST-/ })[0]).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Show'), 'Balance due');
    await userEvent.selectOptions(screen.getByLabelText('Bill date'), 'Today');
    expect(summary()).toHaveTextContent('2 bills');
  });

  it('explains when nothing matches and offers to reset', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Customer'), 'Pooja Deshmukh');
    expect(screen.getByText('No bills match')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show all outstanding bills' }));
    expect(summary()).toHaveTextContent('9 bills');
  });

  it('records a payment from the list and updates every figure', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Record payment for ST-0018' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Record payment' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Pay full balance' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Confirm payment' }));

    expect(screen.getByText('Payment recorded')).toBeInTheDocument();
    expect(summarizeBill(getBills().find((b) => b.id === 'ST-0018')).status).toBe('paid');
    expect(table().queryByText('ST-0018')).not.toBeInTheDocument();
    expect(card('Total outstanding')).toHaveTextContent('₹88,200');
    expect(card('Partially paid bills')).toHaveTextContent('6');
    expect(summary()).toHaveTextContent('8 bills');
  });

  it('a part payment keeps the bill in the list with a smaller balance', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Record payment for ST-0010' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Record payment' }));
    await userEvent.type(dialog.getByLabelText(/Payment amount/), '10000');
    await userEvent.click(dialog.getByRole('button', { name: 'Confirm payment' }));
    const row = table().getByRole('link', { name: 'ST-0010' }).closest('tr');
    expect(row.querySelector('[data-label="Balance due"]')).toHaveTextContent('₹24,000');
    expect(row.querySelector('[data-label="Status"]')).toHaveTextContent('Partially Paid');
    expect(card('Unpaid bills')).toHaveTextContent('1');
    expect(card('Partially paid bills')).toHaveTextContent('8');
  });

  it('offers View instead of Record payment on a paid bill', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Show'), 'Paid');
    expect(screen.queryByRole('button', { name: /Record payment for/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^View bill ST-/ }).length).toBeGreaterThan(0);
  });
});
