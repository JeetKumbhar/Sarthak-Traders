/** Trim and collapse runs of spaces. */
export function normalizeSpaces(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}
