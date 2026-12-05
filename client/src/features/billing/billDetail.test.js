import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { getBillDetail } from './billDetail.js';

const detail = (id) => getBillDetail(BILLS.find((b) => b.id === id), CUSTOMERS.find((c) => c.id === BILLS.find((b) => b.id === id).customerId));

describe('getBillDetail (ST-0018, the plan example)', () => {
  const d = detail('ST-0018');
  it('has the right items and line amounts', () => {
    expect(d.items.map((i) => [i.name, i.qty, i.amountPaise])).toEqual([
      ['UltraTech Cement PPC', 50, 1900000],
      ['Roofing Sheets', 10, 850000],
    ]);
  });
  it('reconciles: ₹27,500 total, ₹15,000 paid, ₹12,500 due, Partially Paid', () => {
    expect([d.subtotal, d.grandTotal, d.paid, d.balance, d.status]).toEqual([2750000, 2750000, 1500000, 1250000, 'partial']);
  });
  it('shows the running balance after each payment, oldest first', () => {
    expect(d.payments.map((p) => [p.date, p.amountPaise, p.balanceAfterPaise])).toEqual([
      ['2026-12-01', 1000000, 1750000],
      ['2026-12-03', 500000, 1250000],
    ]);
  });
});

describe('getBillDetail (other bills)', () => {
  it('a fully paid bill ends at zero balance', () => {
    const d = detail('ST-0003');
    expect(d.status).toBe('paid');
    expect(d.payments.at(-1).balanceAfterPaise).toBe(0);
  });
  it('an unpaid bill has no payments and owes the full total', () => {
    const d = detail('ST-0010');
    expect(d.payments).toEqual([]);
    expect([d.status, d.balance]).toEqual(['unpaid', d.grandTotal]);
  });
  it('keeps working when the customer record is missing', () => {
    expect(getBillDetail(BILLS[0], null).customer).toBe(null);
  });
  it('never changes the stored bill', () => {
    const before = JSON.stringify(BILLS[2]);
    getBillDetail(BILLS[2], null);
    expect(JSON.stringify(BILLS[2])).toBe(before);
  });
});
