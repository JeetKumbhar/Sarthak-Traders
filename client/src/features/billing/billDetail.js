import { calcLineAmount, summarizeBill } from '../../lib/billing.js';

/**
 * Everything the bill page shows, derived from the stored bill.
 * The items and total never change after issue; payments only add to the history.
 */
export function getBillDetail(bill, customer) {
  const s = summarizeBill(bill);
  const items = bill.items.map((i) => ({ ...i, amountPaise: calcLineAmount(i.qty, i.ratePaise) }));
  let remaining = s.grandTotal;
  const payments = [...bill.payments]
    .sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)))
    .map((p) => {
      remaining -= p.amountPaise;
      return { ...p, balanceAfterPaise: remaining };
    });
  return {
    id: bill.id,
    date: bill.date,
    customer: customer ?? null,
    items,
    subtotal: s.subtotal,
    grandTotal: s.grandTotal,
    paid: s.paid,
    balance: s.balance,
    status: s.status,
    payments,
  };
}
