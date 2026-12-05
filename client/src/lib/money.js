// All money is stored as integer paise. Never use floating point for stored amounts.
export function toPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

export function formatINR(paise) {
  const safe = Number.isFinite(paise) ? paise : 0;
  const hasPaise = Math.abs(safe) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safe / 100);
}

/** Short axis labels: ₹500, ₹25k, ₹1.5L */
export function formatCompactINR(paise) {
  const rupees = Math.round((Number.isFinite(paise) ? paise : 0) / 100);
  const trim = (n) => String(Number(n.toFixed(1)));
  if (rupees >= 100000) return `₹${trim(rupees / 100000)}L`;
  if (rupees >= 1000) return `₹${trim(rupees / 1000)}k`;
  return `₹${rupees}`;
}
