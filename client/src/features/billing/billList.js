import { summarizeBill } from '../../lib/billing.js';
import { addDays, startOfMonth } from '../../lib/dates.js';

export const DATE_OPTIONS = [
  { value: 'all', label: 'All dates' },
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 days' },
  { value: 'last30', label: 'Last 30 days' },
  { value: 'month', label: 'This month' },
];

export const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'paid', label: 'Paid' },
  { value: 'partial', label: 'Partially Paid' },
  { value: 'unpaid', label: 'Unpaid' },
];

/** One display row per bill, newest first. */
export function getBillRows(bills, customers) {
  return bills
    .map((b) => {
      const s = summarizeBill(b);
      const c = customers.find((x) => x.id === b.customerId);
      return {
        id: b.id,
        date: b.date,
        customerId: b.customerId,
        customerName: c?.name ?? 'Unknown customer',
        mobile: c?.mobile ?? '',
        total: s.grandTotal,
        paid: s.paid,
        balance: s.balance,
        status: s.status,
      };
    })
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
}

/** [start, end] ISO dates, or null for "all dates". */
export function getDateWindow(preset, today) {
  if (preset === 'today') return [today, today];
  if (preset === 'last7') return [addDays(today, -6), today];
  if (preset === 'last30') return [addDays(today, -29), today];
  if (preset === 'month') return [startOfMonth(today), today];
  return null;
}

/** Search matches bill number, customer name, or — when the text looks like a phone number — the mobile. */
export function filterBillRows(rows, { query = '', status = 'all', datePreset = 'all', today } = {}) {
  const q = query.trim().toLowerCase();
  const looksLikePhone = /^[\d\s+\-()]+$/.test(q);
  const digits = q.replace(/\D/g, '');
  const window = getDateWindow(datePreset, today);
  return rows.filter((r) => {
    if (q) {
      const hit = r.id.toLowerCase().includes(q) || r.customerName.toLowerCase().includes(q) || (looksLikePhone && digits && r.mobile.includes(digits));
      if (!hit) return false;
    }
    if (status !== 'all' && r.status !== status) return false;
    if (window && (r.date < window[0] || r.date > window[1])) return false;
    return true;
  });
}

export function totalsOf(rows) {
  return rows.reduce(
    (t, r) => ({ count: t.count + 1, total: t.total + r.total, paid: t.paid + r.paid, balance: t.balance + r.balance }),
    { count: 0, total: 0, paid: 0, balance: 0 },
  );
}
