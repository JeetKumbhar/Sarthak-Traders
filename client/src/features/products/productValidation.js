import { toPaise } from '../../lib/money.js';

const MAX_RATE_PAISE = 1_000_000_000; // ₹1 crore per unit — a sanity limit, not a business rule

export function normalizeName(name) {
  return String(name ?? '').trim().replace(/\s+/g, ' ');
}

/** Parses what the user typed in the rate box. Returns { paise } or { error }. */
export function parseRate(input) {
  const raw = String(input ?? '').trim().replace(/,/g, '');
  if (raw === '') return { error: 'Enter the selling rate.' };
  if (raw.startsWith('-')) return { error: 'Rate cannot be negative.' };
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return { error: 'Enter a valid amount, like 380 or 380.50.' };
  const paise = toPaise(raw);
  if (paise > MAX_RATE_PAISE) return { error: 'Rate is too large.' };
  return { paise };
}

/** values: { name, category, unit, customUnit, rate }. Returns an object of field -> message (empty when valid). */
export function validateProduct(values) {
  const errors = {};
  const name = normalizeName(values.name);
  if (!name) errors.name = 'Enter the product name.';
  else if (name.length > 120) errors.name = 'Product name is too long (120 characters at most).';

  if (!values.category) errors.category = 'Choose a category.';

  if (!values.unit) errors.unit = 'Choose a unit.';
  else if (values.unit === 'Other') {
    const custom = String(values.customUnit ?? '').trim();
    if (!custom) errors.customUnit = 'Enter the unit name.';
    else if (custom.length > 20) errors.customUnit = 'Unit name is too long (20 characters at most).';
  }

  const rate = parseRate(values.rate);
  if (rate.error) errors.rate = rate.error;
  return errors;
}

/** Same name (ignoring case and extra spaces) as another product? Used for a warning, not a block. */
export function findDuplicate(products, name, ignoreId) {
  const target = normalizeName(name).toLowerCase();
  if (!target) return null;
  return products.find((p) => p.id !== ignoreId && normalizeName(p.name).toLowerCase() === target) ?? null;
}
