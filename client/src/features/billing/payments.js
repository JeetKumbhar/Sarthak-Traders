// Pure helpers for recording and listing payments. Money is whole paise.
// No payment method: the client has not confirmed whether it is needed. Overpayment is blocked: it has not been approved.
import { parseAmount } from './createBill.js';
import { getPaymentStatus } from '../../lib/billing.js';
import { formatINR } from '../../lib/money.js';
import { getDateWindow } from './billList.js';

export const PAYMENT_STATUS_OPTIONS = [
  { value: 'due', label: 'Balance due' },
  { value: 'partial', label: 'Partially Paid' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'paid', label: 'Paid' },
  { value: 'all', label: 'All bills' },
];

/** Returns { amount?, date?, note? } messages; an empty object means the payment can be recorded. */
export function validatePayment({ amountText, dateText, balance, billDate, today, note = '' }) {
  const errors = {};
  const a = parseAmount(amountText);
  if (a.error === 'empty') errors.amount = 'Enter the payment amount.';
  else if (a.error === 'negative') errors.amount = 'Payment amount cannot be negative.';
  else if (a.error === 'invalid') errors.amount = 'Enter a valid amount, like 5000 or 5000.50.';
  else if (a.error === 'too-large') errors.amount = 'Payment amount is too large.';
  else if (a.paise === 0) errors.amount = 'Payment must be more than ₹0.';
  else if (a.paise > balance) errors.amount = `Payment cannot be more than the balance due (${formatINR(balance)}).`;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText ?? '')) errors.date = 'Choose the payment date.';
  else if (dateText < billDate) errors.date = 'Payment date cannot be before the bill date.';
  else if (dateText > today) errors.date = 'Payment date cannot be in the future.';

  if (note.trim().length > 100) errors.note = 'Note is too long (100 characters at most).';
  return errors;
}

/** What the bill would look like after this payment. `valid` is false while the amount cannot be applied. */
export function previewPayment({ grandTotal, paid, amountText }) {
  const a = parseAmount(amountText);
  const balance = grandTotal - paid;
  if (a.error || a.paise <= 0 || a.paise > balance) return { valid: false, balance, status: getPaymentStatus(grandTotal, paid) };
  const newPaid = paid + a.paise;
  return { valid: true, balance: grandTotal - newPaid, status: getPaymentStatus(grandTotal, newPaid) };
}

/** rows come from getBillRows. status: due | partial | unpaid | paid | all. Oldest bill first, so old debts are chased first. */
export function filterPaymentRows(rows, { customerId = 'all', status = 'due', datePreset = 'all', today } = {}) {
  const window = getDateWindow(datePreset, today);
  return rows
    .filter((r) => {
      if (customerId !== 'all' && r.customerId !== customerId) return false;
      if (status === 'due' && r.balance <= 0) return false;
      if (['partial', 'unpaid', 'paid'].includes(status) && r.status !== status) return false;
      if (window && (r.date < window[0] || r.date > window[1])) return false;
      return true;
    })
    .sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)));
}

export function getPaymentsSummary(bills, rows, today) {
  return {
    totalOutstanding: rows.reduce((s, r) => s + r.balance, 0),
    receivedToday: bills.flatMap((b) => b.payments).filter((p) => p.date === today).reduce((s, p) => s + p.amountPaise, 0),
    partialCount: rows.filter((r) => r.status === 'partial').length,
    unpaidCount: rows.filter((r) => r.status === 'unpaid').length,
  };
}
