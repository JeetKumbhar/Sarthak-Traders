import { PRODUCTS } from './products.js';
import { calcLineAmount } from '../../lib/billing.js';
import { toPaise } from '../../lib/money.js';

const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

// [bill no, date, customer, [[product, qty]], [[payment date, rupees | 'rest']]]
// Bills snapshot name, unit and rate so later catalogue edits never change old bills.
const RAW = [
  ['ST-0001', '2026-11-06', 'c2', [['p1', 40], ['p4', 300]], [['2026-11-06', 'rest']]],
  ['ST-0002', '2026-11-07', 'c4', [['p3', 12]], [['2026-11-07', 'rest']]],
  ['ST-0003', '2026-11-09', 'c1', [['p1', 60], ['p5', 1]], [['2026-11-09', 50000], ['2026-11-20', 'rest']]],
  ['ST-0004', '2026-11-10', 'c6', [['p2', 30]], [['2026-11-10', 'rest']]],
  ['ST-0005', '2026-11-12', 'c3', [['p4', 500], ['p10', 20]], [['2026-11-12', 20000]]],
  ['ST-0006', '2026-11-13', 'c5', [['p6', 2000], ['p5', 1]], [['2026-11-13', 'rest']]],
  ['ST-0007', '2026-11-15', 'c7', [['p3', 25], ['p9', 10]], [['2026-11-15', 10000], ['2026-11-28', 5000]]],
  ['ST-0008', '2026-11-16', 'c2', [['p1', 25]], [['2026-11-16', 'rest']]],
  ['ST-0009', '2026-11-18', 'c8', [['p8', 15], ['p1', 20]], [['2026-11-18', 'rest']]],
  ['ST-0010', '2026-11-19', 'c4', [['p2', 50], ['p4', 200]], []],
  ['ST-0011', '2026-11-21', 'c1', [['p5', 2]], [['2026-11-21', 'rest']]],
  ['ST-0012', '2026-11-22', 'c6', [['p3', 8]], [['2026-11-22', 'rest']]],
  ['ST-0013', '2026-11-24', 'c3', [['p1', 30], ['p3', 6]], [['2026-11-24', 10000], ['2026-12-02', 5000]]],
  ['ST-0014', '2026-11-25', 'c5', [['p6', 3000]], [['2026-11-25', 'rest']]],
  ['ST-0015', '2026-11-26', 'c7', [['p7', 400]], [['2026-11-26', 'rest']]],
  ['ST-0016', '2026-11-28', 'c8', [['p2', 20], ['p8', 5]], [['2026-11-28', 'rest']]],
  ['ST-0017', '2026-11-29', 'c2', [['p3', 15], ['p4', 250]], [['2026-11-29', 20000]]],
  ['ST-0018', '2026-12-01', 'c1', [['p1', 50], ['p3', 10]], [['2026-12-01', 10000], ['2026-12-03', 5000]]],
  ['ST-0019', '2026-12-02', 'c4', [['p5', 1], ['p6', 1500]], [['2026-12-02', 'rest']]],
  ['ST-0020', '2026-12-03', 'c6', [['p1', 35]], [['2026-12-03', 'rest']]],
  ['ST-0021', '2026-12-04', 'c5', [['p2', 40], ['p10', 30]], [['2026-12-04', 10000]]],
  ['ST-0022', '2026-12-04', 'c3', [['p3', 5]], [['2026-12-04', 'rest']]],
  ['ST-0023', '2026-12-05', 'c8', [['p1', 45], ['p9', 8]], [['2026-12-05', 'rest']]],
  ['ST-0024', '2026-12-05', 'c2', [['p3', 14], ['p7', 150]], [['2026-12-05', 15000]]],
  ['ST-0025', '2026-12-05', 'c7', [['p5', 2]], []],
];

function build() {
  let payNo = 1;
  return RAW.map(([id, date, customerId, lines, pays]) => {
    const items = lines.map(([productId, qty]) => ({
      productId,
      name: byId[productId].name,
      unit: byId[productId].unit,
      qty,
      ratePaise: byId[productId].ratePaise,
    }));
    const total = items.reduce((s, i) => s + calcLineAmount(i.qty, i.ratePaise), 0);
    let paid = 0;
    const payments = pays.map(([payDate, amount]) => {
      const amountPaise = amount === 'rest' ? total - paid : toPaise(amount);
      paid += amountPaise;
      return { id: `PAY-${String(payNo++).padStart(4, '0')}`, billId: id, date: payDate, amountPaise };
    });
    return { id, date, customerId, items, payments };
  });
}

export const BILLS = build();
