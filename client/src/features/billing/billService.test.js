import { BILLS } from '../../data/mock/bills.js';
import { addBill, deleteDraft, getBills, getDrafts, resetBills, saveDraft } from './billService.js';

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
});
