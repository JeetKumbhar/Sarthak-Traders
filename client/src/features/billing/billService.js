import { BILLS } from '../../data/mock/bills.js';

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
