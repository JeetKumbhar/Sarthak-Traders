import { toPaise } from './money.js';

/** Line amount in paise. Quantity may be fractional (e.g. 2.5 tons). */
export function calcLineAmount(qty, ratePaise) {
  return Math.round(qty * ratePaise);
}

export function getBalance(grandTotalPaise, paidPaise) {
  return grandTotalPaise - paidPaise;
}

/** Unpaid: nothing paid. Paid: balance zero. Otherwise Partially Paid. */
export function getPaymentStatus(grandTotalPaise, paidPaise) {
  const balance = getBalance(grandTotalPaise, paidPaise);
  if (balance <= 0) return 'paid';
  return paidPaise > 0 ? 'partial' : 'unpaid';
}

/** Totals for a stored bill. Phase 2 uses a no-tax, no-discount demo total; tax rules are pending client confirmation. */
export function summarizeBill(bill) {
  const subtotal = bill.items.reduce((sum, i) => sum + calcLineAmount(i.qty, i.ratePaise), 0);
  const grandTotal = subtotal;
  const paid = bill.payments.reduce((sum, p) => sum + p.amountPaise, 0);
  return {
    subtotal,
    grandTotal,
    paid,
    balance: getBalance(grandTotal, paid),
    status: getPaymentStatus(grandTotal, paid),
  };
}

export { toPaise };
