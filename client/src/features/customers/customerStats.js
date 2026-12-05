import { summarizeBill } from '../../lib/billing.js';

export const BALANCE_OPTIONS = [
  { value: 'all', label: 'All customers' },
  { value: 'due', label: 'With balance due' },
  { value: 'clear', label: 'No balance due' },
];
export const CUSTOMER_SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'outstanding-desc', label: 'Highest balance due' },
  { value: 'recent', label: 'Most recent purchase' },
];

const newestFirst = (a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date));

export function summarizeCustomer(customerId, bills) {
  let totalPurchases = 0;
  let amountPaid = 0;
  let outstanding = 0;
  let lastPurchase = null;
  let billCount = 0;
  bills.forEach((b) => {
    if (b.customerId !== customerId) return;
    const s = summarizeBill(b);
    billCount += 1;
    totalPurchases += s.grandTotal;
    amountPaid += s.paid;
    outstanding += s.balance;
    if (!lastPurchase || b.date > lastPurchase) lastPurchase = b.date;
  });
  return { billCount, totalPurchases, amountPaid, outstanding, lastPurchase };
}

export function getCustomerRows(customers, bills) {
  return customers.map((c) => ({ ...c, ...summarizeCustomer(c.id, bills) }));
}

export function getCustomerBillRows(customerId, bills) {
  return bills
    .filter((b) => b.customerId === customerId)
    .map((b) => {
      const s = summarizeBill(b);
      return { id: b.id, date: b.date, total: s.grandTotal, paid: s.paid, balance: s.balance, status: s.status };
    })
    .sort(newestFirst);
}

export function getCustomerPayments(customerId, bills) {
  return bills
    .filter((b) => b.customerId === customerId)
    .flatMap((b) => b.payments)
    .sort(newestFirst);
}

/** rows come from getCustomerRows. balance: all | due | clear. */
export function filterAndSortCustomers(rows, { query = '', balance = 'all', sort = 'name-asc' } = {}) {
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const list = rows.filter((c) => {
    if (q && !(c.name.toLowerCase().includes(q) || (digits && c.mobile.includes(digits)))) return false;
    if (balance === 'due' && c.outstanding <= 0) return false;
    if (balance === 'clear' && c.outstanding > 0) return false;
    return true;
  });
  const byName = (a, b) => a.name.localeCompare(b.name);
  const sorters = {
    'name-asc': byName,
    'outstanding-desc': (a, b) => b.outstanding - a.outstanding || byName(a, b),
    recent: (a, b) => (b.lastPurchase ?? '').localeCompare(a.lastPurchase ?? '') || byName(a, b),
  };
  return list.sort(sorters[sort] ?? byName);
}
