import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchInput from '../../components/forms/SearchInput.jsx';
import Select from '../../components/forms/Select.jsx';
import Table from '../../components/tables/Table.jsx';
import CustomerFormModal from './CustomerFormModal.jsx';
import { useCustomers } from './useCustomers.js';
import { useBills } from '../billing/useBills.js';
import { createCustomer, updateCustomer } from './customerService.js';
import { BALANCE_OPTIONS, CUSTOMER_SORT_OPTIONS, filterAndSortCustomers, getCustomerRows } from './customerStats.js';
import { formatMobile } from './customerValidation.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

const PAGE_SIZE = 8;

export default function CustomersPage() {
  const customers = useCustomers();
  const bills = useBills();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [balance, setBalance] = useState('all');
  const [sort, setSort] = useState('name-asc');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null); // null | { customer: object | null }

  const rows = useMemo(() => getCustomerRows(customers, bills), [customers, bills]);
  const filtered = useMemo(() => filterAndSortCustomers(rows, { query, balance, sort }), [rows, query, balance, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const filtersActive = query.trim() !== '' || balance !== 'all';

  const change = (setter) => (value) => { setter(value); setPage(1); };
  const clearFilters = () => { setQuery(''); setBalance('all'); setPage(1); };

  function handleSave(values, id) {
    if (id) {
      updateCustomer(id, values);
      toast.show({ title: 'Customer updated', message: values.name.trim(), variant: 'success' });
    } else {
      createCustomer(values);
      toast.show({ title: 'Customer added', message: values.name.trim(), variant: 'success' });
    }
    setForm(null);
  }

  const columns = [
    { key: 'name', header: 'Customer name', render: (c) => <Link className="link-strong" to={`/customers/${c.id}`}>{c.name}</Link> },
    { key: 'mobile', header: 'Mobile number', render: (c) => (c.mobile ? formatMobile(c.mobile) : <span className="muted">Not added</span>) },
    { key: 'totalPurchases', header: 'Total purchases', align: 'right', render: (c) => formatINR(c.totalPurchases) },
    { key: 'amountPaid', header: 'Amount paid', align: 'right', render: (c) => formatINR(c.amountPaid) },
    {
      key: 'outstanding',
      header: 'Outstanding',
      align: 'right',
      render: (c) => <span className={c.outstanding > 0 ? 'amount-due' : 'amount-clear'}>{formatINR(c.outstanding)}</span>,
    },
    { key: 'lastPurchase', header: 'Last purchase', render: (c) => (c.lastPurchase ? formatLong(c.lastPurchase) : <span className="muted">No purchases yet</span>) },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (c) => (
        <div className="row-actions">
          <ButtonLink to={`/customers/${c.id}`} size="sm" variant="secondary" aria-label={`View ${c.name}`}>View</ButtonLink>
          <Button size="sm" variant="tertiary" aria-label={`Edit ${c.name}`} onClick={() => setForm({ customer: c })}>Edit</Button>
        </div>
      ),
    },
  ];

  const empty = filtersActive ? (
    <EmptyState icon="search" title="No customers match" description="Try a different name or mobile number." action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>} />
  ) : (
    <EmptyState icon="customers" title="No customers yet" description="Add a customer to start tracking what they buy and owe." action={<Button variant="accent" icon="plus" onClick={() => setForm({ customer: null })}>Add customer</Button>} />
  );

  return (
    <>
      <PageHeader
        title="Customers"
        description="Who you sell to, what they have bought and what they still owe."
        actions={<Button variant="accent" icon="plus" onClick={() => setForm({ customer: null })}>Add customer</Button>}
      />

      <div className="toolbar toolbar--three">
        <div className="toolbar__search">
          <SearchInput label="Search customers" placeholder="Search by name or mobile…" value={query} onChange={change(setQuery)} />
        </div>
        <Select label="Show" options={BALANCE_OPTIONS} value={balance} onChange={(e) => change(setBalance)(e.target.value)} />
        <Select label="Sort by" options={CUSTOMER_SORT_OPTIONS} value={sort} onChange={(e) => change(setSort)(e.target.value)} />
      </div>

      <Table columns={columns} rows={visible} caption="Customers" empty={empty} />
      {filtered.length > 0 && <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} total={filtered.length} pageSize={PAGE_SIZE} />}

      {form && (
        <CustomerFormModal key={form.customer?.id ?? 'new'} customer={form.customer} customers={customers} onSave={handleSave} onClose={() => setForm(null)} />
      )}
    </>
  );
}
