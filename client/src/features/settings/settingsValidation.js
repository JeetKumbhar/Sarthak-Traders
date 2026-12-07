import { normalizeSpaces } from '../../lib/text.js';

export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const LOGO_MAX_BYTES = 500 * 1024;

export function normalizePrefix(input) {
  return String(input ?? '').trim().toUpperCase();
}

/** values: { name, tagline, address, phone }. Returns field -> message. */
export function validateBusiness(values) {
  const errors = {};
  const name = normalizeSpaces(values.name);
  if (!name) errors.name = 'Enter the business name.';
  else if (name.length > 80) errors.name = 'Business name is too long (80 characters at most).';
  if (normalizeSpaces(values.tagline).length > 80) errors.tagline = 'Tagline is too long (80 characters at most).';
  if (String(values.address ?? '').length > 200) errors.address = 'Address is too long (200 characters at most).';
  const phone = String(values.phone ?? '').trim();
  if (phone && (!/^[0-9+\-()\s]+$/.test(phone) || phone.replace(/\D/g, '').length < 8 || phone.replace(/\D/g, '').length > 13)) {
    errors.phone = 'Enter a phone number with 8 to 13 digits, or leave it blank.';
  }
  return errors;
}

/** values: { prefix, terms }. */
export function validateInvoiceSettings(values) {
  const errors = {};
  const prefix = normalizePrefix(values.prefix);
  if (!prefix) errors.prefix = 'Enter a prefix, like ST-.';
  else if (!/^[A-Z0-9][A-Z0-9-]{0,5}$/.test(prefix)) errors.prefix = 'Use 1 to 6 letters, numbers or hyphens, like ST- or INV-.';
  if (String(values.terms ?? '').length > 500) errors.terms = 'Terms are too long (500 characters at most).';
  return errors;
}

/** For adding a category or unit. Returns a message or ''. */
export function validateListItem(value, existing, label) {
  const name = normalizeSpaces(value);
  if (!name) return `Enter a ${label} name.`;
  if (name.length > 30) return `${label[0].toUpperCase()}${label.slice(1)} name is too long (30 characters at most).`;
  if (existing.some((e) => e.toLowerCase() === name.toLowerCase())) return `“${name}” is already in the list.`;
  if (label === 'unit' && name.toLowerCase() === 'other') return '“Other” is always available, so it does not need to be added.';
  return '';
}

/** file: { type, size }. Returns a message or ''. */
export function validateLogoFile(file) {
  if (!LOGO_TYPES.includes(file.type)) return 'Choose a PNG, JPG or WebP image.';
  if (file.size > LOGO_MAX_BYTES) return 'The logo is too large. Choose an image under 500 KB.';
  return '';
}

export const countUsing = (products, field, value) => products.filter((p) => p[field] === value).length;
