import { BILLS } from '../../data/mock/bills.js';

// Shared bill store. Phase 6 adds createBill/recordPayment here; pages already subscribe through useBills.
let bills = BILLS;
const listeners = new Set();

export const getBills = () => bills;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function resetBills() {
  bills = BILLS;
  listeners.forEach((l) => l());
}
