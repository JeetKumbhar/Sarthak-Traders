import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { summarizeBill } from '../../lib/billing.js';
import { toPaise } from '../../lib/money.js';
import {
  getCollectionReport, getCustomerReport, getOutstandingReport, getProductReport, getSalesReport, resolveRange,
} from './reportStats.js';

const TODAY = '2026-12-05'; // a Saturday
const sum = (list) => list.reduce((a, b) => a + b, 0);
const range = (preset, custom) => resolveRange(preset, TODAY, custom);

describe('resolveRange', () => {
  it('today, this week (Monday start) and this month', () => {
    expect(range('today')).toEqual({ start: TODAY, end: TODAY, label: '5 Dec 2026' });
    expect(range('week')).toMatchObject({ start: '2026-11-30', end: TODAY, label: '30 Nov – 5 Dec 2026' });
    expect(range('month')).toMatchObject({ start: '2026-12-01', end: TODAY, label: '1 Dec – 5 Dec 2026' });
  });
  it('the week starts on the Monday even when today is a Monday or a Sunday', () => {
    expect(resolveRange('week', '2026-11-30').start).toBe('2026-11-30');
    expect(resolveRange('week', '2026-12-06').start).toBe('2026-11-30');
  });
  it('validates a custom range', () => {
    expect(range('custom', { from: '', to: '2026-12-01' }).error).toBe('Choose both a From date and a To date.');
    expect(range('custom', { from: '2026-12-05', to: '2026-12-01' }).error).toBe('The From date must be on or before the To date.');
    expect(range('custom', { from: '2025-01-01', to: '2026-12-01' }).error).toBe('Choose a range of one year or less.');
    expect(range('custom', { from: '2026-11-06', to: '2026-11-10' })).toMatchObject({ start: '2026-11-06', end: '2026-11-10', label: '6 Nov – 10 Nov 2026' });
  });
});

describe('Sales summary', () => {
  it('this month: 8 bills, ₹1,19,290 sales, average ₹14,911.25 (checked by hand)', () => {
    const r = getSalesReport(BILLS, range('month'));
    expect(r.billCount).toBe(8);
    expect(r.total).toBe(toPaise(119290));
    expect(r.average).toBe(toPaise(14911.25));
  });
  it('today matches the dashboard: ₹45,640 over 3 bills', () => {
    const r = getSalesReport(BILLS, range('today'));
    expect([r.billCount, r.total]).toEqual([3, toPaise(45640)]);
  });
  it('daily figures add up to the total and there is one row per day', () => {
    const r = getSalesReport(BILLS, range('custom', { from: '2026-11-06', to: TODAY }));
    expect(r.daily).toHaveLength(30);
    expect(sum(r.daily.map((d) => d.value))).toBe(r.total);
    expect(sum(r.daily.map((d) => d.bills))).toBe(r.billCount);
    expect(r.total).toBe(sum(BILLS.map((b) => summarizeBill(b).grandTotal)));
  });
  it('paid plus balance equals sales, and an empty range gives zeros, not NaN', () => {
    const r = getSalesReport(BILLS, range('month'));
    expect(r.paid + r.balance).toBe(r.total);
    expect(getSalesReport([], range('today'))).toMatchObject({ total: 0, billCount: 0, average: 0 });
  });
});

describe('Product-wise sales', () => {
  it('product sales add up to total sales, sorted highest first, shares add to about 100%', () => {
    const r = getProductReport(BILLS, range('month'));
    expect(r.total).toBe(getSalesReport(BILLS, range('month')).total);
    expect(sum(r.rows.map((x) => x.sales))).toBe(r.total);
    expect(r.rows.map((x) => x.sales)).toEqual([...r.rows.map((x) => x.sales)].sort((a, b) => b - a));
    expect(Math.abs(sum(r.rows.map((x) => x.share)) - 100)).toBeLessThan(0.6);
  });
  it('UltraTech Cement PPC this month: 130 bags over 3 bills, ₹49,400', () => {
    const row = getProductReport(BILLS, range('month')).rows.find((x) => x.productId === 'p1');
    expect(row).toMatchObject({ name: 'UltraTech Cement PPC', unit: 'Bag', qty: 130, sales: toPaise(49400), billCount: 3 });
  });
});

describe('Customer-wise sales', () => {
  it('customer totals add up to total sales, paid + balance = purchases', () => {
    const r = getCustomerReport(BILLS, CUSTOMERS, range('custom', { from: '2026-11-06', to: TODAY }));
    expect(r.total).toBe(sum(BILLS.map((b) => summarizeBill(b).grandTotal)));
    r.rows.forEach((c) => expect(c.paid + c.balance).toBe(c.purchases));
    expect(r.rows.map((c) => c.purchases)).toEqual([...r.rows.map((c) => c.purchases)].sort((a, b) => b - a));
  });
});

describe('Payment collection', () => {
  it('today: ₹33,540 collected, matching the Payments page', () => {
    const r = getCollectionReport(BILLS, CUSTOMERS, range('today'));
    expect(r.total).toBe(toPaise(33540));
    expect(r.payments).toHaveLength(2);
  });
  it('daily collections add up to the total, newest payment first', () => {
    const r = getCollectionReport(BILLS, CUSTOMERS, range('custom', { from: '2026-11-06', to: TODAY }));
    expect(sum(r.daily.map((d) => d.value))).toBe(r.total);
    expect(r.total).toBe(sum(BILLS.flatMap((b) => b.payments).map((p) => p.amountPaise)));
    const dates = r.payments.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe('Outstanding balances', () => {
  it('lists only bills with a balance, and the total equals the sum of their balances', () => {
    const r = getOutstandingReport(BILLS, CUSTOMERS, range('custom', { from: '2026-11-06', to: TODAY }));
    expect(r.rows).toHaveLength(9);
    expect(r.rows.every((x) => x.balance > 0)).toBe(true);
    expect(r.total).toBe(toPaise(100700));
    expect(r.rows[0].billId).toBe('ST-0005');
  });
  it('this month only counts bills issued this month', () => {
    const r = getOutstandingReport(BILLS, CUSTOMERS, range('month'));
    expect(r.rows.map((x) => x.billId)).toEqual(['ST-0018', 'ST-0021', 'ST-0024', 'ST-0025']);
  });
});
