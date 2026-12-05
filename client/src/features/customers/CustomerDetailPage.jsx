import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Table from '../../components/tables/Table.jsx';
import CustomerFormModal from './CustomerFormModal.jsx';
import { useCustomers } from './useCustomers.js';
import { useBills } from '../billing/useBills.js';
import { updateCustomer } from './customerService.js';
import { getCustomerBillRows, getCustomerPayments, summarizeCustomer } from './customerStats.js';
import { formatMobile } from './customerValidation.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

function Field({ label, children }) {
  return (
    <div className="dl__row">
      <dt>{label}</dt>
      <dd>{children || <span className="muted">Not added</span>}</dd>
    </div>
  );
}

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const customers = useCustomers();
  const bills = useBills();
  const [editing, setEditing] = useState(false);

  const customer = customers.find((c) => c.id === id) ?? null;
  const summary = useMemo(() => summarizeCustomer(id, bills), [id, bills]);
  const billRows = useMemo(() => getCustomerBillRows(id, bills), [id, bills]);
  const payments = useMemo(() => getCustomerPayments(id, bills), [id, bills]);

  if (!customer) {
    return (
      <>
        <PageHeader title="Customer not found" />
        <div className="panel">
          <EmptyState icon="customers" title="We could not find this customer" description="They may have been typed wrongly in the address, or the link is old." action={<ButtonLink to="/customers">Back to customers</ButtonLink>} />
        </div>
      </>
    );
  }

  const location = [customer.city, customer.state, customer.pin].filter(Boolean).join(', ');

  const billColumns = [
    { key: 'id', header: 'Bill', render: (b) => <Link className="link-strong" to={`/billing/${b.id}`}>{b.id}</Link> },
    { key: 'date', header: 'Date', render: (b) => formatLong(b.date) },
    { key: 'total', header: 'Total', align: 'right', render: (b) => formatINR(b.total) },
    { key: 'paid', header: 'Paid', align: 'right', render: (b) => formatINR(b.paid) },
    { key: 'balance', header: 'Balance', align: 'right', render: (b) => formatINR(b.balance) },
    { key: 'status', header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
  ];
  const paymentColumns = [
    { key: 'date', header: 'Date', render: (p) => formatLong(p.date) },
    { key: 'billId', header: 'Bill', render: (p) => <Link className="link-strong" to={`/billing/${p.billId}`}>{p.billId}</Link> },
    { key: 'amountPaise', header: 'Amount', align: 'right', render: (p) => formatINR(p.amountPaise) },
  ];

  return (
    <>
      <Link to="/customers" className="back-link">← All customers</Link>
      <PageHeader
        title={customer.name}
        description={customer.mobile ? formatMobile(customer.mobile) : 'No mobile number added'}
        actions={
          <>
            <Button variant="secondary" onClick={() => setEditing(true)}>Edit customer</Button>
            <ButtonLink to={`/billing/new?customerId=${customer.id}`} variant="accent" icon="plus">Create bill</ButtonLink>
          </>
        }
      />

      <div className="stack">
        <div className="grid-stats">
          <StatCard icon="trending" label="Total purchases" value={formatINR(summary.totalPurchases)} />
          <StatCard icon="payments" label="Amount paid" value={formatINR(summary.amountPaid)} tone="success" />
          <StatCard icon="alert" label="Outstanding balance" value={formatINR(summary.outstanding)} tone={summary.outstanding > 0 ? 'danger' : 'success'} />
          <StatCard icon="billing" label={summary.lastPurchase ? `Bills (last: ${formatLong(summary.lastPurchase)})` : 'Bills'} value={String(summary.billCount)} tone="warning" />
        </div>

        <div className="dash-grid">
          <div className="dash-grid__main stack">
            <section aria-labelledby="bills-title">
              <h2 className="panel__title" id="bills-title">Bills</h2>
              <Table
                columns={billColumns}
                rows={billRows}
                caption={`Bills for ${customer.name}`}
                onRowClick={(row) => navigate(`/billing/${row.id}`)}
                empty={<EmptyState icon="billing" title="No bills yet" description="Bills made for this customer will be listed here." action={<ButtonLink to={`/billing/new?customerId=${customer.id}`} variant="accent" icon="plus">Create bill</ButtonLink>} />}
              />
            </section>
            <section aria-labelledby="payments-title">
              <h2 className="panel__title" id="payments-title">Payments</h2>
              <Table
                columns={paymentColumns}
                rows={payments}
                caption={`Payments from ${customer.name}`}
                empty={<EmptyState icon="payments" title="No payments yet" description="Payments received from this customer will be listed here." />}
              />
            </section>
          </div>

          <aside className="dash-grid__side">
            <section className="panel" aria-labelledby="contact-title">
              <h2 className="panel__title" id="contact-title">Contact information</h2>
              <dl className="dl">
                <Field label="Mobile number">{customer.mobile ? formatMobile(customer.mobile) : ''}</Field>
                <Field label="Billing address">{customer.address}</Field>
                <Field label="City, state, PIN">{location}</Field>
                <Field label="GSTIN">{customer.gstin}</Field>
                <Field label="Notes">{customer.notes}</Field>
              </dl>
            </section>
          </aside>
        </div>
      </div>

      {editing && (
        <CustomerFormModal
          key={customer.id}
          customer={customer}
          customers={customers}
          onSave={(values) => {
            updateCustomer(customer.id, values);
            toast.show({ title: 'Customer updated', message: values.name.trim(), variant: 'success' });
            setEditing(false);
          }}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  );
}
