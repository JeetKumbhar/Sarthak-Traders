import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Table from '../../components/tables/Table.jsx';
import SalesChart from '../dashboard/SalesChart.jsx';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

const none = (title, text) => <EmptyState icon="reports" title={title} description={text} />;
const hasValue = (points) => points.some((p) => p.value > 0);

export function SalesPanel({ report, rangeLabel }) {
  const columns = [
    { key: 'label', header: 'Date' },
    { key: 'bills', header: 'Bills', align: 'right' },
    { key: 'value', header: 'Sales', align: 'right', render: (d) => formatINR(d.value) },
  ];
  return (
    <div className="stack">
      <div className="grid-stats">
        <StatCard icon="trending" label="Total sales" value={formatINR(report.total)} />
        <StatCard icon="billing" label="Bills issued" value={String(report.billCount)} tone="warning" />
        <StatCard icon="payments" label="Average bill" value={formatINR(report.average)} tone="success" />
        <StatCard icon="alert" label="Still to collect on these bills" value={formatINR(report.balance)} tone="danger" />
      </div>
      {hasValue(report.daily) ? (
        <section className="panel" aria-label="Sales chart">
          <SalesChart points={report.daily} summary={`Daily sales, ${rangeLabel}. Total ${formatINR(report.total)}.`} />
        </section>
      ) : (
        <div className="panel">{none('No sales in this period', 'Pick a longer period to see sales.')}</div>
      )}
      <Table columns={columns} rows={report.daily.map((d) => ({ ...d, id: d.date }))} caption="Sales by day" />
    </div>
  );
}

export function ProductPanel({ report }) {
  const columns = [
    { key: 'name', header: 'Product' },
    { key: 'qty', header: 'Quantity sold', align: 'right', render: (r) => `${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 }).format(r.qty)} ${r.unit}` },
    { key: 'billCount', header: 'Bills', align: 'right' },
    { key: 'sales', header: 'Sales', align: 'right', render: (r) => formatINR(r.sales) },
    {
      key: 'share',
      header: 'Share of sales',
      render: (r) => (
        <span className="share">
          <span className="share__bar" aria-hidden="true"><span className="share__fill" style={{ width: `${r.share}%` }} /></span>
          <span>{r.share}%</span>
        </span>
      ),
    },
  ];
  if (report.rows.length === 0) return <div className="panel">{none('No product sales in this period', 'Pick a longer period.')}</div>;
  return <Table columns={columns} rows={report.rows.map((r) => ({ ...r, id: r.productId }))} caption="Product-wise sales" />;
}

export function CustomerPanel({ report }) {
  const columns = [
    { key: 'name', header: 'Customer' },
    { key: 'billCount', header: 'Bills', align: 'right' },
    { key: 'purchases', header: 'Purchases', align: 'right', render: (r) => formatINR(r.purchases) },
    { key: 'paid', header: 'Paid', align: 'right', render: (r) => formatINR(r.paid) },
    { key: 'balance', header: 'Balance due', align: 'right', render: (r) => <span className={r.balance > 0 ? 'amount-due' : undefined}>{formatINR(r.balance)}</span> },
  ];
  if (report.rows.length === 0) return <div className="panel">{none('No customer sales in this period', 'Pick a longer period.')}</div>;
  return <Table columns={columns} rows={report.rows.map((r) => ({ ...r, id: r.customerId }))} caption="Customer-wise sales" />;
}

export function CollectionPanel({ report, rangeLabel }) {
  const columns = [
    { key: 'date', header: 'Date', render: (p) => formatLong(p.date) },
    { key: 'customerName', header: 'Customer' },
    { key: 'billId', header: 'Bill' },
    { key: 'amountPaise', header: 'Amount', align: 'right', render: (p) => formatINR(p.amountPaise) },
    { key: 'note', header: 'Method and note', render: (p) => [p.method, p.note].filter(Boolean).join(' · ') || '—' },
  ];
  return (
    <div className="stack">
      <div className="grid-stats">
        <StatCard icon="payments" label="Payments received" value={formatINR(report.total)} tone="success" />
        <StatCard icon="billing" label="Number of payments" value={String(report.payments.length)} tone="warning" />
      </div>
      {hasValue(report.daily) && (
        <section className="panel" aria-label="Collections chart">
          <SalesChart points={report.daily} summary={`Daily payments received, ${rangeLabel}. Total ${formatINR(report.total)}.`} />
        </section>
      )}
      <Table
        columns={columns}
        rows={report.payments}
        caption="Payment list"
        empty={none('No payments in this period', 'Payments you record appear here.')}
      />
    </div>
  );
}

export function OutstandingPanel({ report }) {
  const columns = [
    { key: 'customerName', header: 'Customer' },
    { key: 'billId', header: 'Bill' },
    { key: 'date', header: 'Bill date', render: (r) => formatLong(r.date) },
    { key: 'total', header: 'Grand total', align: 'right', render: (r) => formatINR(r.total) },
    { key: 'paid', header: 'Paid', align: 'right', render: (r) => formatINR(r.paid) },
    { key: 'balance', header: 'Balance due', align: 'right', render: (r) => <span className="amount-due">{formatINR(r.balance)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];
  return (
    <div className="stack">
      <div className="grid-stats">
        <StatCard icon="alert" label="Outstanding on these bills" value={formatINR(report.total)} tone="danger" />
        <StatCard icon="billing" label="Bills with a balance" value={String(report.rows.length)} tone="warning" />
      </div>
      <p className="muted">Bills issued in the chosen period that still have a balance, oldest first.</p>
      <Table
        columns={columns}
        rows={report.rows.map((r) => ({ ...r, id: r.billId }))}
        caption="Outstanding balances"
        empty={none('Nothing outstanding', 'Every bill issued in this period has been paid in full.')}
      />
    </div>
  );
}
