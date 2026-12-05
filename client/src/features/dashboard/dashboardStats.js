import { summarizeBill } from '../../lib/billing.js';
import { addDays, formatShort, startOfMonth } from '../../lib/dates.js';

export const RANGES = [
  { value: 'last7', label: 'Last 7 days' },
  { value: 'last30', label: 'Last 30 days' },
  { value: 'month', label: 'This month' },
];

const sum = (list) => list.reduce((a, b) => a + b, 0);
const nameOf = (customers, id) => customers.find((c) => c.id === id)?.name ?? 'Unknown customer';

export function getSummary(bills, today) {
  const yesterday = addDays(today, -1);
  const salesOn = (date) => sum(bills.filter((b) => b.date === date).map((b) => summarizeBill(b).grandTotal));
  const todaySales = salesOn(today);
  const yesterdaySales = salesOn(yesterday);
  return {
    todaySales,
    billsToday: bills.filter((b) => b.date === today).length,
    receivedToday: sum(bills.flatMap((b) => b.payments).filter((p) => p.date === today).map((p) => p.amountPaise)),
    outstanding: sum(bills.map((b) => summarizeBill(b).balance)),
    salesChangePct: yesterdaySales > 0 ? Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100) : null,
  };
}

export function getRangeDates(range, today) {
  const start = range === 'last30' ? addDays(today, -29) : range === 'month' ? startOfMonth(today) : addDays(today, -6);
  return { start, end: today };
}

/** One point per day in the range, including days with no sales. */
export function getSalesSeries(bills, range, today) {
  const { start, end } = getRangeDates(range, today);
  const points = [];
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const value = sum(bills.filter((b) => b.date === d).map((b) => summarizeBill(b).grandTotal));
    points.push({ date: d, label: formatShort(d), value });
  }
  return { points, total: sum(points.map((p) => p.value)), start, end, rangeLabel: `${formatShort(start)} – ${formatShort(end)}` };
}

export function getRecentBills(bills, customers, limit = 5) {
  return [...bills]
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
    .slice(0, limit)
    .map((b) => {
      const s = summarizeBill(b);
      return { id: b.id, date: b.date, customerName: nameOf(customers, b.customerId), total: s.grandTotal, status: s.status };
    });
}

export function getRecentPayments(bills, customers, limit = 5) {
  return bills
    .flatMap((b) => b.payments.map((p) => ({ ...p, customerName: nameOf(customers, b.customerId) })))
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
    .slice(0, limit);
}

export function getOutstandingCustomers(bills, customers, limit = 4) {
  const byCustomer = new Map();
  bills.forEach((b) => {
    const { balance } = summarizeBill(b);
    if (balance <= 0) return;
    const entry = byCustomer.get(b.customerId) ?? { id: b.customerId, name: nameOf(customers, b.customerId), billCount: 0, balance: 0 };
    entry.billCount += 1;
    entry.balance += balance;
    byCustomer.set(b.customerId, entry);
  });
  return [...byCustomer.values()].sort((a, b) => b.balance - a.balance).slice(0, limit);
}
