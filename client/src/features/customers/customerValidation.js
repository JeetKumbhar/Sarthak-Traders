import { normalizeSpaces } from '../../lib/text.js';

const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Returns the 10-digit mobile number, '' when blank, or null when it is not a valid Indian mobile number. */
export function normalizeMobile(input) {
  let digits = String(input ?? '').replace(/[\s\-().]/g, '');
  if (digits === '') return '';
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function formatMobile(mobile) {
  return mobile && mobile.length === 10 ? `${mobile.slice(0, 5)} ${mobile.slice(5)}` : mobile || '';
}

/** Only the name is required. Every other field is optional but must look right when filled in. */
export function validateCustomer(values) {
  const errors = {};
  const name = normalizeSpaces(values.name);
  if (!name) errors.name = 'Enter the customer name.';
  else if (name.length > 100) errors.name = 'Customer name is too long (100 characters at most).';

  if (normalizeMobile(values.mobile) === null) errors.mobile = 'Enter a 10-digit mobile number, like 98765 43210, or leave it blank.';

  const pin = String(values.pin ?? '').trim();
  if (pin && !/^\d{6}$/.test(pin)) errors.pin = 'PIN code must be 6 digits.';

  const gstin = String(values.gstin ?? '').trim().toUpperCase();
  if (gstin && !GSTIN.test(gstin)) errors.gstin = 'GSTIN should be 15 characters, like 27ABCDE1234F1Z5.';

  if (String(values.address ?? '').length > 200) errors.address = 'Address is too long (200 characters at most).';
  if (normalizeSpaces(values.city).length > 60) errors.city = 'City is too long (60 characters at most).';
  if (normalizeSpaces(values.state).length > 60) errors.state = 'State is too long (60 characters at most).';
  if (String(values.notes ?? '').length > 500) errors.notes = 'Notes are too long (500 characters at most).';
  return errors;
}

/** Another customer with the same mobile number? Used for a warning, not a block. */
export function findDuplicateMobile(customers, mobile, ignoreId) {
  const target = normalizeMobile(mobile);
  if (!target) return null;
  return customers.find((c) => c.id !== ignoreId && c.mobile === target) ?? null;
}
