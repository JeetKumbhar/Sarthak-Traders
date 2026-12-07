import { BUSINESS } from '../../data/mock/business.js';
import { CATEGORIES, UNITS } from '../products/productOptions.js';

// In-memory settings shared by invoices, the product form and the payment dialog. Lost on reload (prototype only).
export const PAYMENT_METHOD_CHOICES = ['Cash', 'UPI', 'Bank transfer', 'Cheque', 'Card'];

const defaults = () => ({
  business: { name: BUSINESS.name, tagline: BUSINESS.tagline, address: BUSINESS.address, phone: BUSINESS.phone, logoDataUrl: '' },
  invoice: { prefix: 'ST-', terms: '' },
  categories: [...CATEGORIES],
  units: UNITS.filter((u) => u !== 'Other'), // "Other" is always offered as the custom-unit choice
  paymentMethods: [], // none enabled until the client confirms how they take payments
});

let settings = defaults();
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const getSettings = () => settings;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** patch: any of { business, invoice, categories, units, paymentMethods }. */
export function updateSettings(patch) {
  settings = { ...settings, ...patch };
  emit();
}

export function resetSettings() {
  settings = defaults();
  emit();
}
