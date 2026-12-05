import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { DEMO_TODAY } from '../../data/mock/demo.js';
import { summarizeBill } from '../../lib/billing.js';
import { toPaise } from '../../lib/money.js';
import { getOutstandingCustomers, getRecentBills, getRecentPayments, getSalesSeries, getSummary } from './dashboardStats.js';

describe('dashboard stats', () => {
  const summary = getSummary(BILLS, DEMO_TODAY);

  it("today's figures match the three bills dated today", () => {
    expect(summary.billsToday).toBe(3);
    expect(summary.todaySales).toBe(toPaise(45640)); // 18,540 + 22,100 + 5,000
    expect(summary.receivedToday).toBe(toPaise(33540)); // 18,540 + 15,000 + 0
    expect(summary.salesChangePct).toBe(93); // vs yesterday's 23,600
  });

  it('outstanding equals the sum of every bill balance and of the customer list', () => {
    const total = BILLS.reduce((s, b) => s + summarizeBill(b).balance, 0);
    expect(summary.outstanding).toBe(total);
    const perCustomer = getOutstandingCustomers(BILLS, CUSTOMERS, 99).reduce((s, c) => s + c.balance, 0);
    expect(perCustomer).toBe(total);
  });

  it('series has one point per day and its total equals the bills in the window', () => {
    const week = getSalesSeries(BILLS, 'last7', DEMO_TODAY);
    expect(week.points).toHaveLength(7);
    expect(week.points[0].date).toBe('2026-11-29');
    const expected = BILLS.filter((b) => b.date >= '2026-11-29').reduce((s, b) => s + summarizeBill(b).grandTotal, 0);
    expect(week.total).toBe(expected);
    expect(getSalesSeries(BILLS, 'last30', DEMO_TODAY).points).toHaveLength(30);
    expect(getSalesSeries(BILLS, 'month', DEMO_TODAY).points).toHaveLength(5);
  });

  it('longer ranges never show less than shorter ones', () => {
    const w = getSalesSeries(BILLS, 'last7', DEMO_TODAY).total;
    const m = getSalesSeries(BILLS, 'last30', DEMO_TODAY).total;
    expect(m).toBeGreaterThanOrEqual(w);
  });

  it('recent bills are newest first with customer names and the plan example bill', () => {
    const recent = getRecentBills(BILLS, CUSTOMERS, 5);
    expect(recent.map((b) => b.id)).toEqual(['ST-0025', 'ST-0024', 'ST-0023', 'ST-0022', 'ST-0021']);
    const st18 = getRecentBills(BILLS, CUSTOMERS, 99).find((b) => b.id === 'ST-0018');
    expect(st18).toMatchObject({ customerName: 'Rahul Patil', total: toPaise(27500), status: 'partial' });
  });

  it('recent payments are newest first', () => {
    const dates = getRecentPayments(BILLS, CUSTOMERS, 5).map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});
