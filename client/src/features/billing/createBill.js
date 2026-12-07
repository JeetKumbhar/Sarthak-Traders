// Pure helpers for the Create bill page: parsing, totals, validation, and building the saved bill.
// Money is whole paise. Tax, discount and extra charges are NOT included: the client has not confirmed them yet.
import { calcLineAmount, getBalance, getPaymentStatus } from '../../lib/billing.js';
import { formatINR } from '../../lib/money.js';
import { toPaise } from '../../lib/money.js';

const MAX_AMOUNT_PAISE = 1_000_000_000; // ₹1 crore: a sanity limit
const MAX_QTY = 1_000_000;

/** Parses typed rupees. Returns { paise } or { error: 'empty' | 'negative' | 'invalid' | 'too-large' }. */
export function parseAmount(input) {
  const raw = String(input ?? '').trim().replace(/,/g, '');
  if (raw === '') return { error: 'empty' };
  if (raw.startsWith('-')) return { error: 'negative' };
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return { error: 'invalid' };
  const paise = toPaise(raw);
  if (paise > MAX_AMOUNT_PAISE) return { error: 'too-large' };
  return { paise };
}

/** Quantity may have up to 3 decimals (e.g. 2.5 tons). Returns { qty } or { error }. */
export function parseQuantity(input) {
  const raw = String(input ?? '').trim();
  if (raw === '') return { error: 'empty' };
  if (raw.startsWith('-')) return { error: 'zero' };
  if (!/^\d+(\.\d{1,3})?$/.test(raw)) return { error: 'invalid' };
  const qty = Number(raw);
  if (qty <= 0) return { error: 'zero' };
  if (qty > MAX_QTY) return { error: 'too-large' };
  return { qty };
}

export function paiseToInputText(paise) {
  return paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);
}

/** Line amount in paise, or null while the quantity or rate is not valid yet. */
export function lineAmount(line) {
  const q = parseQuantity(line.qtyText);
  const r = parseAmount(line.rateText);
  if (q.error || r.error) return null;
  return calcLineAmount(q.qty, r.paise);
}

/** Totals for display. Invalid lines count as zero; an invalid or too-large payment is ignored until fixed. */
export function calculateTotals(lines, paidText) {
  const subtotal = lines.reduce((sum, l) => sum + (lineAmount(l) ?? 0), 0);
  const grandTotal = subtotal;
  const parsed = parseAmount(paidText);
  const paid = !parsed.error && parsed.paise <= grandTotal ? parsed.paise : 0;
  return { subtotal, grandTotal, paid, balance: getBalance(grandTotal, paid), status: getPaymentStatus(grandTotal, paid) };
}

const QTY_MESSAGES = {
  empty: 'Enter a quantity.',
  invalid: 'Use a number like 5 or 2.5.',
  zero: 'Quantity must be more than zero.',
  'too-large': 'Quantity is too large.',
};
const RATE_MESSAGES = {
  empty: 'Enter a rate.',
  invalid: 'Enter a valid amount, like 380 or 380.50.',
  negative: 'Rate cannot be negative.',
  'too-large': 'Rate is too large.',
};
const PAID_MESSAGES = {
  invalid: 'Enter a valid amount, like 5000 or 5000.50.',
  negative: 'Amount paid cannot be negative.',
  'too-large': 'Amount paid is too large.',
};

/** form: { customerId, lines, paidText, payDate }. Returns { customer?, items?, lines: { [key]: { qty?, rate? } }, paid?, payDate? }. */
export function validateBillForm(form, { customers, billDate, today }) {
  const errors = { lines: {} };
  if (!form.customerId) errors.customer = 'Choose a customer.';
  else if (!customers.some((c) => c.id === form.customerId)) errors.customer = 'This customer no longer exists. Choose another.';

  if (form.lines.length === 0) errors.items = 'Add at least one product to the bill.';

  form.lines.forEach((l) => {
    const q = parseQuantity(l.qtyText);
    const r = parseAmount(l.rateText);
    const entry = {};
    if (q.error) entry.qty = QTY_MESSAGES[q.error];
    if (r.error) entry.rate = RATE_MESSAGES[r.error];
    if (entry.qty || entry.rate) errors.lines[l.key] = entry;
  });

  const paid = parseAmount(form.paidText);
  if (paid.error && paid.error !== 'empty') {
    errors.paid = PAID_MESSAGES[paid.error];
  } else if (!paid.error && Object.keys(errors.lines).length === 0) {
    const { grandTotal } = calculateTotals(form.lines, '');
    if (paid.paise > grandTotal) errors.paid = `Amount paid cannot be more than the grand total (${formatINR(grandTotal)}).`;
  }

  if (!paid.error && paid.paise > 0 && !errors.paid) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.payDate ?? '')) errors.payDate = 'Choose the payment date.';
    else if (form.payDate < billDate) errors.payDate = 'Payment date cannot be before the bill date.';
    else if (form.payDate > today) errors.payDate = 'Payment date cannot be in the future.';
  }
  return errors;
}

export function hasErrors(errors) {
  return Boolean(errors.customer || errors.items || errors.paid || errors.payDate || Object.keys(errors.lines).length > 0);
}

/** Adds a product, or raises the quantity if it is already on the bill. action: 'added' | 'increased'. */
export function addProductToLines(lines, product, key) {
  const existing = lines.find((l) => l.productId === product.id);
  if (existing) {
    const q = parseQuantity(existing.qtyText);
    const next = q.error ? 1 : Number((q.qty + 1).toFixed(3));
    return {
      action: 'increased',
      key: existing.key,
      qtyText: String(next),
      lines: lines.map((l) => (l === existing ? { ...l, qtyText: String(next) } : l)),
    };
  }
  const line = { key, productId: product.id, name: product.name, unit: product.unit, qtyText: '1', rateText: paiseToInputText(product.ratePaise) };
  return { action: 'added', key, qtyText: '1', lines: [...lines, line] };
}

const nextNumber = (ids, prefix) => ids.reduce((max, id) => Math.max(max, Number(String(id).replace(prefix, '')) || 0), 0) + 1;
/** Continues the number sequence whatever the prefix, so old bills keep their numbers and new ones never clash. */
export function nextBillNumber(bills, prefix = 'ST-') {
  const last = bills.reduce((max, b) => Math.max(max, Number(/(\d+)$/.exec(String(b.id))?.[1]) || 0), 0);
  return `${prefix}${String(last + 1).padStart(4, '0')}`;
}
export const nextPaymentId = (bills) => `PAY-${String(nextNumber(bills.flatMap((b) => b.payments.map((p) => p.id)), 'PAY-')).padStart(4, '0')}`;

/** Turns a validated form into a stored bill. Items snapshot name, unit and rate so later catalogue edits never change it. */
export function buildBill({ id, date, customerId, lines, paidText, payDate, note, paymentId, method = '' }) {
  const items = lines.map((l) => ({
    productId: l.productId,
    name: l.name,
    unit: l.unit,
    qty: parseQuantity(l.qtyText).qty,
    ratePaise: parseAmount(l.rateText).paise,
  }));
  const paid = parseAmount(paidText);
  const payments = !paid.error && paid.paise > 0
    ? [{ id: paymentId, billId: id, date: payDate, amountPaise: paid.paise, ...(method ? { method } : {}), ...(note.trim() ? { note: note.trim() } : {}) }]
    : [];
  return { id, date, customerId, items, payments };
}
