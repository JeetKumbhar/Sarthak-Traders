import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchInput from '../../components/forms/SearchInput.jsx';
import Select from '../../components/forms/Select.jsx';
import Table from '../../components/tables/Table.jsx';
import DraftsPanel from './DraftsPanel.jsx';
import { useBills } from './useBills.js';
import { useCustomers } from '../customers/useCustomers.js';
import { DATE_OPTIONS, STATUS_FILTER_OPTIONS, filterBillRows, getBillRows, totalsOf } from './billList.js';
import { DEMO_TODAY } from '../../data/mock/demo.js';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

const PAGE_SIZE = 10;

export default function BillingPage() {
  const navigate = useNavigate();
  const bills = useBills();
  const customers = useCustomers();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [datePreset, setDatePreset] = useState('all');
  const [page, setPage] = useState(1);

  const allRows = useMemo(() => getBillRows(bills, customers), [bills, customers]);
  const filtered = useMemo(() => filterBillRows(allRows, { query, status, datePreset, today: DEMO_TODAY }), [allRows, query, status, datePreset]);
  const totals = totalsOf(filtered);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const filtersActive = query.trim() !== '' || status !== 'all' || datePreset !== 'all';

  const change = (setter) => (value) => { setter(value); setPage(1); };
  const clearFilters = () => { setQuery(''); setStatus('all'); setDatePreset('all'); setPage(1); };

  const columns = [
    { key: 'id', header: 'Bill number', render: (r) => <Link className="link-strong" to={`/billing/${r.id}`}>{r.id}</Link> },
    { key: 'date', header: 'Date', render: (r) => formatLong(r.date) },
    { key: 'customerName', header: 'Customer' },
    { key: 'total', header: 'Grand total', align: 'right', render: (r) => formatINR(r.total) },
    { key: 'paid', header: 'Amount paid', align: 'right', render: (r) => formatINR(r.paid) },
    { key: 'balance', header: 'Balance due', align: 'right', render: (r) => <span className={r.balance > 0 ? 'amount-due' : undefined}>{formatINR(r.balance)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (r) => <ButtonLink to={`/billing/${r.id}`} size="sm" variant="secondary" aria-label={`View bill ${r.id}`}>View</ButtonLink>,
    },
  ];

  const empty = filtersActive ? (
    <EmptyState icon="search" title="No bills match" description="Try a different bill number, customer, date or status." action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>} />
  ) : (
    <EmptyState icon="billing" title="No bills yet" description="Bills you create will be listed here." action={<ButtonLink to="/billing/new" variant="accent" icon="plus">Create new bill</ButtonLink>} />
  );

  return (
    <>
      <PageHeader
        title="Billing"
        description="Every bill you have made, with what was paid and what is still due."
        actions={<ButtonLink to="/billing/new" variant="accent" icon="plus">Create new bill</ButtonLink>}
      />

      <DraftsPanel />

      <div className="toolbar toolbar--three">
        <div className="toolbar__search">
          <SearchInput label="Search bills" placeholder="Search bill number, customer or mobile…" value={query} onChange={change(setQuery)} />
        </div>
        <Select label="Date" options={DATE_OPTIONS} value={datePreset} onChange={(e) => change(setDatePreset)(e.target.value)} />
        <Select label="Payment status" options={STATUS_FILTER_OPTIONS} value={status} onChange={(e) => change(setStatus)(e.target.value)} />
      </div>

      <p className="list-summary" role="status">
        {totals.count} {totals.count === 1 ? 'bill' : 'bills'} · Billed {formatINR(totals.total)} · Balance due {formatINR(totals.balance)}
      </p>

      <Table
        columns={columns}
        rows={visible}
        caption="Bills"
        empty={empty}
        onRowClick={(row) => navigate(`/billing/${row.id}`)}
      />
      {filtered.length > 0 && <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} total={filtered.length} pageSize={PAGE_SIZE} />}
    </>
  );
}
