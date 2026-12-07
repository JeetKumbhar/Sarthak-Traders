import { BILLS } from '../../data/mock/bills.js';
import { summarizeBill } from '../../lib/billing.js';
import { nextPaymentId } from './createBill.js';

// Shared bill and draft store. Edits last until the page is reloaded; swap for API calls after backend approval.
let bills = BILLS;
let drafts = [];
let nextDraft = 1;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const getBills = () => bills;
export const getDrafts = () => drafts;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addBill(bill) {
  bills = [...bills, bill];
  emit();
  return bill;
}

/**
 * Adds a payment to a bill. Items and totals are never touched: only the payment history grows.
 * Returns { ok: true, payment } or { ok: false, error }. Overpayment and non-positive amounts are refused.
 */
export function recordPayment(billId, { date, amountPaise, note = '', method = '' }) {
  const bill = bills.find((b) => b.id === billId);
  if (!bill) return { ok: false, error: 'Bill not found.' };
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) return { ok: false, error: 'Payment must be more than ₹0.' };
  const { balance } = summarizeBill(bill);
  if (amountPaise > balance) return { ok: false, error: 'Payment is more than the balance due.' };
  const payment = { id: nextPaymentId(bills), billId, date, amountPaise, ...(method ? { method } : {}), ...(note.trim() ? { note: note.trim() } : {}) };
  bills = bills.map((b) => (b.id === billId ? { ...b, payments: [...b.payments, payment] } : b));
  emit();
  return { ok: true, payment };
}

/** Creates the draft, or replaces it when draft.id is already stored. */
export function saveDraft(draft) {
  const id = draft.id ?? `D${nextDraft++}`;
  const saved = { ...draft, id };
  drafts = drafts.some((d) => d.id === id) ? drafts.map((d) => (d.id === id ? saved : d)) : [...drafts, saved];
  emit();
  return saved;
}

export function deleteDraft(id) {
  drafts = drafts.filter((d) => d.id !== id);
  emit();
}

export function resetBills() {
  bills = BILLS;
  drafts = [];
  nextDraft = 1;
  emit();
}
