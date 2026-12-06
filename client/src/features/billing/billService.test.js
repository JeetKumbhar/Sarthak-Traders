import { BILLS } from '../../data/mock/bills.js';
import { addBill, deleteDraft, getBills, getDrafts, recordPayment, resetBills, saveDraft } from './billService.js';
import { summarizeBill } from '../../lib/billing.js';

describe('billService', () => {
  beforeEach(() => resetBills());

  it('adds a bill without touching the originals and gives a new array', () => {
    const before = getBills();
    addBill({ id: 'ST-0026', date: '2026-12-05', customerId: 'c1', items: [], payments: [] });
    expect(getBills()).toHaveLength(26);
    expect(getBills()).not.toBe(before);
    expect(BILLS).toHaveLength(25);
  });
  it('creates, updates and deletes drafts', () => {
    const d = saveDraft({ customerId: 'c1', lines: [] });
    expect(d.id).toBe('D1');
    saveDraft({ ...d, customerId: 'c2' });
    expect(getDrafts()).toHaveLength(1);
    expect(getDrafts()[0].customerId).toBe('c2');
    expect(saveDraft({ customerId: 'c3', lines: [] }).id).toBe('D2');
    deleteDraft('D1');
    expect(getDrafts().map((x) => x.id)).toEqual(['D2']);
  });
  it('reset clears new bills and drafts', () => {
    addBill({ id: 'ST-0026', date: '2026-12-05', customerId: 'c1', items: [], payments: [] });
    saveDraft({ lines: [] });
    resetBills();
    expect(getBills()).toHaveLength(25);
    expect(getDrafts()).toEqual([]);
  });

  describe('recordPayment', () => {
    const bill = (id) => getBills().find((b) => b.id === id);

    it('records several payments against one bill and recalculates the balance (ST-0010, ₹34,000 unpaid)', () => {
      expect(summarizeBill(bill('ST-0010')).status).toBe('unpaid');
      expect(recordPayment('ST-0010', { date: '2026-12-02', amountPaise: 1000000 }).ok).toBe(true);
      expect(summarizeBill(bill('ST-0010'))).toMatchObject({ paid: 1000000, balance: 2400000, status: 'partial' });
      expect(recordPayment('ST-0010', { date: '2026-12-04', amountPaise: 500000 }).ok).toBe(true);
      expect(summarizeBill(bill('ST-0010'))).toMatchObject({ paid: 1500000, balance: 1900000, status: 'partial' });
      expect(bill('ST-0010').payments).toHaveLength(2);
    });
    it('the last payment that clears the balance makes the bill Paid (ST-0018: ₹12,500 left)', () => {
      expect(recordPayment('ST-0018', { date: '2026-12-05', amountPaise: 1250000 }).ok).toBe(true);
      expect(summarizeBill(bill('ST-0018'))).toMatchObject({ paid: 2750000, balance: 0, status: 'paid' });
    });
    it('never changes the invoice items or total', () => {
      const before = JSON.stringify(bill('ST-0018').items);
      const totalBefore = summarizeBill(bill('ST-0018')).grandTotal;
      recordPayment('ST-0018', { date: '2026-12-05', amountPaise: 500000, note: 'UPI' });
      expect(JSON.stringify(bill('ST-0018').items)).toBe(before);
      expect(summarizeBill(bill('ST-0018')).grandTotal).toBe(totalBefore);
    });
    it('refuses overpayment, zero, negative, fractional-paise and missing bills, changing nothing', () => {
      const before = getBills();
      expect(recordPayment('ST-0018', { date: '2026-12-05', amountPaise: 1250001 }).ok).toBe(false);
      expect(recordPayment('ST-0018', { date: '2026-12-05', amountPaise: 0 }).ok).toBe(false);
      expect(recordPayment('ST-0018', { date: '2026-12-05', amountPaise: -100 }).ok).toBe(false);
      expect(recordPayment('ST-0018', { date: '2026-12-05', amountPaise: 10.5 }).ok).toBe(false);
      expect(recordPayment('ST-0018', { date: '2026-12-05', amountPaise: Number.NaN }).ok).toBe(false);
      expect(recordPayment('ST-9999', { date: '2026-12-05', amountPaise: 100 }).ok).toBe(false);
      expect(getBills()).toBe(before);
    });
    it('refuses any payment on a bill that is already fully paid', () => {
      expect(recordPayment('ST-0003', { date: '2026-12-05', amountPaise: 100 }).ok).toBe(false);
    });
    it('gives every payment a unique id, stores a trimmed note, and does not touch the original data', () => {
      const a = recordPayment('ST-0010', { date: '2026-12-05', amountPaise: 100, note: '  ref 1  ' }).payment;
      const b = recordPayment('ST-0010', { date: '2026-12-05', amountPaise: 100 }).payment;
      expect(a.id).not.toBe(b.id);
      expect(a.note).toBe('ref 1');
      expect(b).not.toHaveProperty('note');
      resetBills();
      expect(bill('ST-0010').payments).toHaveLength(0);
    });
  });
});
