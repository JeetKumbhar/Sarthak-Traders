import { CUSTOMERS } from '../../data/mock/customers.js';
import { normalizeSpaces } from '../../lib/text.js';
import { normalizeMobile } from './customerValidation.js';

// In-memory customer store shared by Customers, Dashboard and (Phase 6) Create bill. Resets on reload.
const seed = () => CUSTOMERS.map((c) => ({ city: '', state: '', pin: '', gstin: '', notes: '', ...c }));
let customers = seed();
let nextId = CUSTOMERS.length + 1;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const getCustomers = () => customers;
export const getCustomerById = (id) => customers.find((c) => c.id === id) ?? null;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Cleans raw form values into the stored shape. */
function clean(values) {
  return {
    name: normalizeSpaces(values.name),
    mobile: normalizeMobile(values.mobile) || '',
    address: String(values.address ?? '').trim(),
    city: normalizeSpaces(values.city),
    state: normalizeSpaces(values.state),
    pin: String(values.pin ?? '').trim(),
    gstin: String(values.gstin ?? '').trim().toUpperCase(),
    notes: String(values.notes ?? '').trim(),
  };
}

export function createCustomer(values) {
  const customer = { ...clean(values), id: `c${nextId++}` };
  customers = [...customers, customer];
  emit();
  return customer;
}

export function updateCustomer(id, values) {
  customers = customers.map((c) => (c.id === id ? { ...c, ...clean(values), id } : c));
  emit();
  return getCustomerById(id);
}

export function resetCustomers() {
  customers = seed();
  nextId = CUSTOMERS.length + 1;
  emit();
}
