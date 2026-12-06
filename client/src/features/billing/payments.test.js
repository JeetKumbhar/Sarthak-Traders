import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { summarizeBill } from '../../lib/billing.js';
import { getBillRows } from './billList.js';
import { filterPaymentRows, getPaymentsSummary, previewPayment, validatePayment } from './payments.js';

const ok = { amountText: '5000', dateText: '2026-12-05', balance: 1250000, billDate: '2026-12-01', today: '2026-12-05' };
const rows = getBillRows(BILLS, CUSTOMERS);
const TODAY = '2026-12-05';
const ids = (list) => list.map((r) => r.id);

describe('validatePayment', () => {
  it('accepts a normal payment, the exact balance, and a payment on the bill date', () => {
    expect(validatePayment(ok)).toEqual({});
    expect(validatePayment({ ...ok, amountText: '12500' })).toEqual({});
    expect(validatePayment({ ...ok, dateText: '2026-12-01' })).toEqual({});
  });
  it('blocks an overpayment, even by one paisa', () => {
    expect(validatePayment({ ...ok, amountText: '12500.01' }).amount).toBe('Payment cannot be more than the balance due (₹12,500).');
    expect(validatePayment({ ...ok, amountText: '99999' }).amount).toMatch(/more than the balance due/);
  });
  it('blocks empty, zero, negative, junk, NaN and Infinity amounts', () => {
    expect(validatePayment({ ...ok, amountText: '' }).amount).toBe('Enter the payment amount.');
    expect(validatePayment({ ...ok, amountText: '0' }).amount).toBe('Payment must be more than ₹0.');
    expect(validatePayment({ ...ok, amountText: '-5' }).amount).toBe('Payment amount cannot be negative.');
    ['abc', 'NaN', 'Infinity', '1e3', '1.234'].forEach((v) => expect(validatePayment({ ...ok, amountText: v }).amount).toMatch(/valid amount/));
  });
  it('checks the payment date', () => {
    expect(validatePayment({ ...ok, dateText: '' }).date).toBe('Choose the payment date.');
    expect(validatePayment({ ...ok, dateText: '2026-11-30' }).date).toBe('Payment date cannot be before the bill date.');
    expect(validatePayment({ ...ok, dateText: '2026-12-06' }).date).toBe('Payment date cannot be in the future.');
  });
  it('limits the note length', () => {
    expect(validatePayment({ ...ok, note: 'x'.repeat(101) }).note).toMatch(/too long/);
  });
});

describe('previewPayment (plan example: ₹27,500 bill, ₹15,000 already paid)', () => {
  const base = { grandTotal: 2750000, paid: 1500000 };
  it('shows the balance and status after a part payment', () => {
    expect(previewPayment({ ...base, amountText: '5000' })).toEqual({ valid: true, balance: 750000, status: 'partial' });
  });
  it('settling the balance makes the bill Paid', () => {
    expect(previewPayment({ ...base, amountText: '12500' })).toEqual({ valid: true, balance: 0, status: 'paid' });
  });
  it('keeps the current figures while the amount is invalid or too large', () => {
    expect(previewPayment({ ...base, amountText: '' })).toEqual({ valid: false, balance: 1250000, status: 'partial' });
    expect(previewPayment({ ...base, amountText: '13000' })).toEqual({ valid: false, balance: 1250000, status: 'partial' });
  });
  it('an unpaid bill becomes Partially Paid after the first payment', () => {
    expect(previewPayment({ grandTotal: 3400000, paid: 0, amountText: '10000' }).status).toBe('partial');
  });
});

describe('filterPaymentRows and getPaymentsSummary', () => {
  it('default view is every bill with a balance due, oldest first', () => {
    const due = filterPaymentRows(rows, { today: TODAY });
    expect(due).toHaveLength(9);
    expect(due.every((r) => r.balance > 0)).toBe(true);
    expect(due[0].id).toBe('ST-0005');
    expect(ids(due)).toEqual([...ids(due)].sort((a, b) => due.find((r) => r.id === a).date.localeCompare(due.find((r) => r.id === b).date) || a.localeCompare(b)));
  });
  it('filters by customer, status and bill date', () => {
    expect(ids(filterPaymentRows(rows, { customerId: 'c1', today: TODAY }))).toEqual(['ST-0018']);
    expect(ids(filterPaymentRows(rows, { status: 'unpaid', today: TODAY }))).toEqual(['ST-0010', 'ST-0025']);
    expect(filterPaymentRows(rows, { status: 'paid', today: TODAY })).toHaveLength(16);
    expect(filterPaymentRows(rows, { status: 'all', today: TODAY })).toHaveLength(25);
    expect(ids(filterPaymentRows(rows, { datePreset: 'today', today: TODAY }))).toEqual(['ST-0024', 'ST-0025']);
  });
  it('summary matches the bills: ₹1,00,700 outstanding, ₹33,540 received today, 7 partial, 2 unpaid', () => {
    const s = getPaymentsSummary(BILLS, rows, TODAY);
    expect(s).toEqual({ totalOutstanding: 10070000, receivedToday: 3354000, partialCount: 7, unpaidCount: 2 });
    expect(s.totalOutstanding).toBe(BILLS.reduce((sum, b) => sum + summarizeBill(b).balance, 0));
  });
});
