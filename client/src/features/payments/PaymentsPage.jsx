import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Select from '../../components/forms/Select.jsx';
import Table from '../../components/tables/Table.jsx';
import RecordPaymentModal from '../billing/RecordPaymentModal.jsx';
import { useBills } from '../billing/useBills.js';
import { useCustomers } from '../customers/useCustomers.js';
import { DATE_OPTIONS, getBillRows } from '../billing/billList.js';
import { PAYMENT_STATUS_OPTIONS, filterPaymentRows, getPaymentsSummary } from '../billing/payments.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { DEMO_TODAY } from '../../data/mock/demo.js';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

const PAGE_SIZE = 10;

export default function PaymentsPage() {
  const bills = useBills();
  const customers = useCustomers();
  const toast = useToast();
  const [customerId, setCustomerId] = useState('all');
  const [datePreset, setDatePreset] = useState('all');
  const [status, setStatus] = useState('due');
  const [page, setPage] = useState(1);
  const [payingId, setPayingId] = useState(null);

  const allRows = useMemo(() => getBillRows(bills, customers), [bills, customers]);
  const summary = useMemo(() => getPaymentsSummary(bills, allRows, DEMO_TODAY), [bills, allRows]);
  const rows = useMemo(() => filterPaymentRows(allRows, { customerId, status, datePreset, today: DEMO_TODAY }), [allRows, customerId, status, datePreset]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const filtersActive = customerId !== 'all' || datePreset !== 'all' || status !== 'due';
  const filteredDue = rows.reduce((s, r) => s + r.balance, 0);

  const payingBill = payingId ? bills.find((b) => b.id === payingId) : null;
  const customerOptions = [{ value: 'all', label: 'All customers' }, ...[...customers].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ value: c.id, label: c.name }))];
  const change = (setter) => (value) => { setter(value); setPage(1); };
  const reset = () => { setCustomerId('all'); setDatePreset('all'); setStatus('due'); setPage(1); };

  const columns = [
    { key: 'customerName', header: 'Customer', render: (r) => <Link className="link-strong" to={`/customers/${r.customerId}`}>{r.customerName}</Link> },
    { key: 'id', header: 'Bill number', render: (r) => <Link className="link-strong" to={`/billing/${r.id}`}>{r.id}</Link> },
    { key: 'date', header: 'Bill date', render: (r) => formatLong(r.date) },
    { key: 'total', header: 'Grand total', align: 'right', render: (r) => formatINR(r.total) },
    { key: 'paid', header: 'Total paid', align: 'right', render: (r) => formatINR(r.paid) },
    { key: 'balance', header: 'Balance due', align: 'right', render: (r) => <span className={r.balance > 0 ? 'amount-due' : undefined}>{formatINR(r.balance)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Action',
      actions: true,
      render: (r) =>
        r.balance > 0 ? (
          <Button size="sm" variant="accent" aria-label={`Record payment for ${r.id}`} onClick={() => setPayingId(r.id)}>Record payment</Button>
        ) : (
          <ButtonLink to={`/billing/${r.id}`} size="sm" variant="secondary" aria-label={`View bill ${r.id}`}>View</ButtonLink>
        ),
    },
  ];

  const empty = filtersActive ? (
    <EmptyState icon="search" title="No bills match" description="Try a different customer, date or status." action={<Button variant="secondary" onClick={reset}>Show all outstanding bills</Button>} />
  ) : (
    <EmptyState icon="check" title="Nothing is outstanding" description="Every bill has been paid in full." />
  );

  return (
    <>
      <PageHeader title="Payments" description="Money still to collect, and a place to record each payment you receive." />

      <div className="stack">
        <div className="grid-stats">
          <StatCard icon="alert" label="Total outstanding" value={formatINR(summary.totalOutstanding)} tone="danger" />
          <StatCard icon="payments" label="Payments received today" value={formatINR(summary.receivedToday)} tone="success" />
          <StatCard icon="billing" label="Partially paid bills" value={String(summary.partialCount)} tone="warning" />
          <StatCard icon="billing" label="Unpaid bills" value={String(summary.unpaidCount)} tone="danger" />
        </div>

        <div>
          <div className="toolbar toolbar--selects">
            <Select label="Customer" options={customerOptions} value={customerId} onChange={(e) => change(setCustomerId)(e.target.value)} />
            <Select label="Bill date" options={DATE_OPTIONS} value={datePreset} onChange={(e) => change(setDatePreset)(e.target.value)} />
            <Select label="Show" options={PAYMENT_STATUS_OPTIONS} value={status} onChange={(e) => change(setStatus)(e.target.value)} />
          </div>
          <p className="list-summary" aria-live="polite">
            {rows.length} {rows.length === 1 ? 'bill' : 'bills'} · Balance due {formatINR(filteredDue)} · Oldest bills first
          </p>
          <Table columns={columns} rows={visible} caption="Outstanding bills" empty={empty} />
          {rows.length > 0 && <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} total={rows.length} pageSize={PAGE_SIZE} />}
        </div>
      </div>

      {payingBill && (
        <RecordPaymentModal
          key={payingBill.id}
          bill={payingBill}
          customer={customers.find((c) => c.id === payingBill.customerId)}
          onClose={() => setPayingId(null)}
          onRecorded={(p) => toast.show({ title: 'Payment recorded', message: `${formatINR(p.amountPaise)} for bill ${p.billId}`, variant: 'success' })}
        />
      )}
    </>
  );
}
