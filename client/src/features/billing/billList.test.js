import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { summarizeBill } from '../../lib/billing.js';
import { filterBillRows, getBillRows, getDateWindow, totalsOf } from './billList.js';

const rows = getBillRows(BILLS, CUSTOMERS);
const TODAY = '2026-12-05';
const ids = (list) => list.map((r) => r.id);
const run = (options) => ids(filterBillRows(rows, { today: TODAY, ...options }));

describe('getBillRows', () => {
  it('has one row per bill, newest first, with the customer name', () => {
    expect(rows).toHaveLength(25);
    expect(rows[0].id).toBe('ST-0025');
    expect(rows.find((r) => r.id === 'ST-0018')).toMatchObject({ customerName: 'Rahul Patil', total: 2750000, paid: 1500000, balance: 1250000, status: 'partial' });
  });
  it('shows "Unknown customer" instead of crashing when a customer is missing', () => {
    expect(getBillRows([BILLS[0]], [])[0].customerName).toBe('Unknown customer');
  });
});

describe('filterBillRows', () => {
  it('searches by bill number without false matches on phone numbers', () => {
    expect(run({ query: 'st-0001' })).toEqual(['ST-0001']);
  });
  it('searches by customer name and by mobile number', () => {
    expect(run({ query: 'vijay' })).toEqual(['ST-0022', 'ST-0013', 'ST-0005']);
    expect(run({ query: '90000 00003' })).toEqual(['ST-0022', 'ST-0013', 'ST-0005']);
  });
  it('filters by payment status', () => {
    expect(run({ status: 'unpaid' })).toEqual(['ST-0025', 'ST-0010']);
    expect(run({ status: 'partial' })).toHaveLength(7);
    expect(run({ status: 'paid' })).toHaveLength(16);
  });
  it('filters by date window', () => {
    expect(run({ datePreset: 'today' })).toEqual(['ST-0025', 'ST-0024', 'ST-0023']);
    expect(run({ datePreset: 'last7' })).toHaveLength(9);
    expect(run({ datePreset: 'month' })).toHaveLength(8);
    expect(run({ datePreset: 'last30' })).toHaveLength(25);
    expect(getDateWindow('all', TODAY)).toBe(null);
  });
  it('combines filters', () => {
    expect(run({ status: 'partial', datePreset: 'last7' })).toEqual(['ST-0024', 'ST-0021', 'ST-0018', 'ST-0017']);
  });
});

describe('totalsOf', () => {
  it('adds up to the sums over the underlying bills', () => {
    const t = totalsOf(rows);
    const all = BILLS.map(summarizeBill);
    expect(t.count).toBe(25);
    expect(t.total).toBe(all.reduce((s, x) => s + x.grandTotal, 0));
    expect(t.paid).toBe(all.reduce((s, x) => s + x.paid, 0));
    expect(t.balance).toBe(t.total - t.paid);
  });
  it('every row balance equals total minus paid and status agrees with it', () => {
    rows.forEach((r) => {
      expect(r.balance).toBe(r.total - r.paid);
      expect(r.status === 'paid').toBe(r.balance === 0);
      expect(r.status === 'unpaid').toBe(r.paid === 0 && r.balance > 0);
    });
  });
});
