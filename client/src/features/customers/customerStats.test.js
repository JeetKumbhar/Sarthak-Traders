import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { summarizeBill } from '../../lib/billing.js';
import { toPaise } from '../../lib/money.js';
import { filterAndSortCustomers, getCustomerBillRows, getCustomerPayments, getCustomerRows, summarizeCustomer } from './customerStats.js';

const sum = (list) => list.reduce((a, b) => a + b, 0);

describe('customer totals reconcile with the mock bills', () => {
  it('Rahul Patil (c1): three bills, ₹57,800 bought, ₹45,300 paid, ₹12,500 due', () => {
    expect(summarizeCustomer('c1', BILLS)).toEqual({
      billCount: 3,
      totalPurchases: toPaise(57800),
      amountPaid: toPaise(45300),
      outstanding: toPaise(12500),
      lastPurchase: '2026-12-01',
    });
  });
  it('Vijay Kale (c3) owes ₹15,700 across two bills', () => {
    expect(summarizeCustomer('c3', BILLS).outstanding).toBe(toPaise(15700));
  });
  it('a customer with no bills has zero totals and no last purchase', () => {
    expect(summarizeCustomer('c99', BILLS)).toEqual({ billCount: 0, totalPurchases: 0, amountPaid: 0, outstanding: 0, lastPurchase: null });
  });
  it('across all customers the totals equal the sums over every bill', () => {
    const rows = getCustomerRows(CUSTOMERS, BILLS);
    const all = BILLS.map(summarizeBill);
    expect(sum(rows.map((r) => r.totalPurchases))).toBe(sum(all.map((s) => s.grandTotal)));
    expect(sum(rows.map((r) => r.amountPaid))).toBe(sum(all.map((s) => s.paid)));
    expect(sum(rows.map((r) => r.outstanding))).toBe(sum(all.map((s) => s.balance)));
  });
  it('for every customer, payment history adds up to amount paid and bill balances add up to outstanding', () => {
    CUSTOMERS.forEach((c) => {
      const s = summarizeCustomer(c.id, BILLS);
      expect(sum(getCustomerPayments(c.id, BILLS).map((p) => p.amountPaise))).toBe(s.amountPaid);
      expect(sum(getCustomerBillRows(c.id, BILLS).map((b) => b.balance))).toBe(s.outstanding);
    });
  });
});

describe('customer bill and payment history', () => {
  it('lists bills and payments newest first', () => {
    expect(getCustomerBillRows('c1', BILLS).map((b) => b.id)).toEqual(['ST-0018', 'ST-0011', 'ST-0003']);
    const dates = getCustomerPayments('c1', BILLS).map((p) => p.date);
    expect(dates).toHaveLength(5);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe('filterAndSortCustomers', () => {
  const rows = getCustomerRows(CUSTOMERS, BILLS);
  const names = (list) => list.map((c) => c.name);
  it('searches by name or by mobile digits in any format', () => {
    expect(names(filterAndSortCustomers(rows, { query: 'sneha' }))).toEqual(['Sneha More']);
    expect(names(filterAndSortCustomers(rows, { query: '90000 00003' }))).toEqual(['Vijay Kale']);
    expect(names(filterAndSortCustomers(rows, { query: '9000000' }))).toHaveLength(8);
  });
  it('filters by balance', () => {
    expect(names(filterAndSortCustomers(rows, { balance: 'clear' }))).toEqual(['Nilesh Jadhav', 'Pooja Deshmukh']);
    expect(filterAndSortCustomers(rows, { balance: 'due' })).toHaveLength(6);
  });
  it('sorts by highest balance and by most recent purchase', () => {
    const byDue = filterAndSortCustomers(rows, { sort: 'outstanding-desc' });
    expect(byDue[0].outstanding).toBeGreaterThanOrEqual(byDue[1].outstanding);
    const recent = filterAndSortCustomers(rows, { sort: 'recent' });
    expect(recent[0].lastPurchase >= recent[1].lastPurchase).toBe(true);
  });
  it('puts customers with no purchases last when sorting by recent', () => {
    const withNew = [...rows, { id: 'cx', name: 'Aaa New', mobile: '', outstanding: 0, lastPurchase: null }];
    expect(filterAndSortCustomers(withNew, { sort: 'recent' }).at(-1).id).toBe('cx');
  });
});
