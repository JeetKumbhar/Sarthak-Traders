import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecordPaymentModal from './RecordPaymentModal.jsx';
import { getBills, resetBills } from './billService.js';
import { CUSTOMERS } from '../../data/mock/customers.js';

const bill = (id) => getBills().find((b) => b.id === id);
function setup(id = 'ST-0018', props = {}) {
  const onClose = vi.fn();
  const onRecorded = vi.fn();
  const b = bill(id);
  render(<RecordPaymentModal bill={b} customer={CUSTOMERS.find((c) => c.id === b.customerId)} onClose={onClose} onRecorded={onRecorded} {...props} />);
  return { onClose, onRecorded };
}
const dialog = () => within(screen.getByRole('dialog', { name: 'Record payment' }));
const result = () => within(screen.getByLabelText('Result of this payment'));
const confirm = () => userEvent.click(dialog().getByRole('button', { name: 'Confirm payment' }));

describe('RecordPaymentModal', () => {
  beforeEach(() => resetBills());

  it('shows the bill, the customer and the current balance', () => {
    setup();
    expect(screen.getByText('Bill ST-0018 · Rahul Patil')).toBeInTheDocument();
    const facts = within(screen.getByLabelText('Bill amounts'));
    expect(facts.getByText('Grand total').parentElement).toHaveTextContent('₹27,500');
    expect(facts.getByText('Paid so far').parentElement).toHaveTextContent('₹15,000');
    expect(facts.getByText('Balance due').parentElement).toHaveTextContent('₹12,500');
  });

  it('shows the resulting balance and status before confirming', async () => {
    setup();
    await userEvent.type(dialog().getByLabelText(/Payment amount/), '5000');
    expect(result().getByText('Balance after this payment').parentElement).toHaveTextContent('₹7,500');
    expect(result().getByText('Partially Paid')).toBeInTheDocument();
    expect(bill('ST-0018').payments).toHaveLength(2);
  });

  it('Pay full balance fills the balance and shows the bill as Paid', async () => {
    setup();
    await userEvent.click(dialog().getByRole('button', { name: 'Pay full balance' }));
    expect(dialog().getByLabelText(/Payment amount/)).toHaveValue('12500');
    expect(result().getByText('Balance after this payment').parentElement).toHaveTextContent('₹0');
    expect(result().getByText('Paid')).toBeInTheDocument();
  });

  it('records the payment, tells the page, and closes', async () => {
    const { onClose, onRecorded } = setup();
    await userEvent.type(dialog().getByLabelText(/Payment amount/), '5000');
    await userEvent.type(dialog().getByLabelText('Reference or note (optional)'), 'UPI 42');
    await confirm();
    expect(bill('ST-0018').payments).toHaveLength(3);
    expect(bill('ST-0018').payments.at(-1)).toMatchObject({ amountPaise: 500000, date: '2026-12-05', note: 'UPI 42' });
    expect(onRecorded).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('asks for an amount', async () => {
    setup();
    await confirm();
    expect(dialog().getByText('Enter the payment amount.')).toBeInTheDocument();
    expect(bill('ST-0018').payments).toHaveLength(2);
  });

  it.each([
    ['12501', 'Payment cannot be more than the balance due (₹12,500).'],
    ['0', 'Payment must be more than ₹0.'],
    ['-5', 'Payment amount cannot be negative.'],
    ['abc', 'Enter a valid amount, like 5000 or 5000.50.'],
  ])('blocks %s', async (value, message) => {
    const { onRecorded } = setup();
    await userEvent.type(dialog().getByLabelText(/Payment amount/), value);
    await confirm();
    expect(dialog().getByText(message)).toBeInTheDocument();
    expect(bill('ST-0018').payments).toHaveLength(2);
    expect(onRecorded).not.toHaveBeenCalled();
  });

  it('blocks a payment dated before the bill', async () => {
    setup();
    await userEvent.type(dialog().getByLabelText(/Payment amount/), '100');
    fireEvent.change(dialog().getByLabelText(/Payment date/), { target: { value: '2026-11-30' } });
    await confirm();
    expect(dialog().getByText('Payment date cannot be before the bill date.')).toBeInTheDocument();
    expect(bill('ST-0018').payments).toHaveLength(2);
  });

  it('records only once if Confirm is clicked twice quickly', async () => {
    setup();
    await userEvent.type(dialog().getByLabelText(/Payment amount/), '1000');
    await userEvent.dblClick(dialog().getByRole('button', { name: 'Confirm payment' }));
    expect(bill('ST-0018').payments).toHaveLength(3);
  });
});
