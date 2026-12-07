// Pure report calculations over the bill store. Amounts are whole paise.
import { summarizeBill, calcLineAmount } from '../../lib/billing.js';
import { addDays, daysBetween, formatLong, formatShort, startOfMonth } from '../../lib/dates.js';

export const REPORT_RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'custom', label: 'Custom range' },
];

export const MAX_RANGE_DAYS = 366;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const nameOf = (customers, id) => customers.find((c) => c.id === id)?.name ?? 'Unknown customer';

function weekStart(today) {
  const [y, m, d] = today.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(today, -((dow + 6) % 7)); // weeks start on Monday
}

/** Returns { start, end, label } or { error }. `custom` is { from, to } as ISO dates. */
export function resolveRange(preset, today, custom = { from: '', to: '' }) {
  let start;
  let end = today;
  if (preset === 'today') start = today;
  else if (preset === 'week') start = weekStart(today);
  else if (preset === 'month') start = startOfMonth(today);
  else {
    if (!ISO.test(custom.from) || !ISO.test(custom.to)) return { error: 'Choose both a From date and a To date.' };
    if (custom.from > custom.to) return { error: 'The From date must be on or before the To date.' };
    if (daysBetween(custom.from, custom.to) + 1 > MAX_RANGE_DAYS) return { error: 'Choose a range of one year or less.' };
    start = custom.from;
    end = custom.to;
  }
  const label = start === end ? formatLong(end) : `${formatShort(start)} – ${formatLong(end)}`;
  return { start, end, label };
}

const inRange = (date, r) => date >= r.start && date <= r.end;
const billsIn = (bills, r) => bills.filter((b) => inRange(b.date, r));
const eachDay = (r) => {
  const days = [];
  for (let d = r.start; d <= r.end; d = addDays(d, 1)) days.push(d);
  return days;
};

export function getSalesReport(bills, range) {
  const mine = billsIn(bills, range);
  const summaries = mine.map(summarizeBill);
  const total = sum(summaries.map((s) => s.grandTotal));
  return {
    total,
    billCount: mine.length,
    average: mine.length ? Math.round(total / mine.length) : 0,
    paid: sum(summaries.map((s) => s.paid)),
    balance: sum(summaries.map((s) => s.balance)),
    daily: eachDay(range).map((date) => {
      const day = mine.filter((b) => b.date === date);
      return { date, label: formatShort(date), bills: day.length, value: sum(day.map((b) => summarizeBill(b).grandTotal)) };
    }),
  };
}

export function getProductReport(bills, range) {
  const byProduct = new Map();
  billsIn(bills, range).forEach((b) => {
    b.items.forEach((i) => {
      const row = byProduct.get(i.productId) ?? { productId: i.productId, name: i.name, unit: i.unit, qty: 0, sales: 0, billIds: new Set() };
      row.qty = Number((row.qty + i.qty).toFixed(3));
      row.sales += calcLineAmount(i.qty, i.ratePaise);
      row.billIds.add(b.id);
      byProduct.set(i.productId, row);
    });
  });
  const total = sum([...byProduct.values()].map((r) => r.sales));
  const rows = [...byProduct.values()]
    .map(({ billIds, ...r }) => ({ ...r, billCount: billIds.size, share: total ? Math.round((r.sales / total) * 1000) / 10 : 0 }))
    .sort((a, b) => b.sales - a.sales || a.name.localeCompare(b.name));
  return { rows, total };
}

export function getCustomerReport(bills, customers, range) {
  const byCustomer = new Map();
  billsIn(bills, range).forEach((b) => {
    const s = summarizeBill(b);
    const row = byCustomer.get(b.customerId) ?? { customerId: b.customerId, name: nameOf(customers, b.customerId), billCount: 0, purchases: 0, paid: 0, balance: 0 };
    row.billCount += 1;
    row.purchases += s.grandTotal;
    row.paid += s.paid;
    row.balance += s.balance;
    byCustomer.set(b.customerId, row);
  });
  const rows = [...byCustomer.values()].sort((a, b) => b.purchases - a.purchases || a.name.localeCompare(b.name));
  return { rows, total: sum(rows.map((r) => r.purchases)) };
}

/** Payments received (by payment date) in the range. */
export function getCollectionReport(bills, customers, range) {
  const payments = bills
    .flatMap((b) => b.payments.map((p) => ({ ...p, customerName: nameOf(customers, b.customerId) })))
    .filter((p) => inRange(p.date, range))
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
  return {
    payments,
    total: sum(payments.map((p) => p.amountPaise)),
    daily: eachDay(range).map((date) => ({ date, label: formatShort(date), value: sum(payments.filter((p) => p.date === date).map((p) => p.amountPaise)) })),
  };
}

/** Bills issued in the range that still have a balance, oldest first. */
export function getOutstandingReport(bills, customers, range) {
  const rows = billsIn(bills, range)
    .map((b) => ({ b, s: summarizeBill(b) }))
    .filter(({ s }) => s.balance > 0)
    .map(({ b, s }) => ({ billId: b.id, date: b.date, customerName: nameOf(customers, b.customerId), total: s.grandTotal, paid: s.paid, balance: s.balance, status: s.status }))
    .sort((a, b) => (a.date === b.date ? a.billId.localeCompare(b.billId) : a.date.localeCompare(b.date)));
  return { rows, total: sum(rows.map((r) => r.balance)) };
}
