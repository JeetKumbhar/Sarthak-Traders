import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Table from '../../components/tables/Table.jsx';
import InvoiceView from './InvoiceView.jsx';
import RecordPaymentModal from './RecordPaymentModal.jsx';
import { useBills } from './useBills.js';
import { useCustomers } from '../customers/useCustomers.js';
import { getBillDetail } from './billDetail.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

export default function BillDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const bills = useBills();
  const customers = useCustomers();
  const [paying, setPaying] = useState(false);
  const bill = bills.find((b) => b.id === id);

  if (!bill) {
    return (
      <>
        <PageHeader title="Bill not found" />
        <div className="panel">
          <EmptyState icon="billing" title="We could not find this bill" description="Check the bill number, or open it from the bill list." action={<ButtonLink to="/billing">Back to bills</ButtonLink>} />
        </div>
      </>
    );
  }

  const d = getBillDetail(bill, customers.find((c) => c.id === bill.customerId));

  const paymentColumns = [
    {
      key: 'date',
      header: 'Date',
      render: (p) => (
        <span>
          {formatLong(p.date)}
          {(p.method || p.note) && <span className="table-meta">{[p.method, p.note].filter(Boolean).join(' · ')}</span>}
        </span>
      ),
    },
    { key: 'amount', header: 'Amount paid', align: 'right', render: (p) => formatINR(p.amountPaise) },
    { key: 'after', header: 'Balance after', align: 'right', render: (p) => formatINR(p.balanceAfterPaise) },
  ];

  return (
    <>
      <Link to="/billing" className="back-link no-print">← All bills</Link>
      <PageHeader
        title={`Bill ${d.id}`}
        description={`${formatLong(d.date)} · ${d.customer?.name ?? 'Unknown customer'}`}
        actions={<ButtonLink to={`/billing/${d.id}/invoice`} variant="accent">Invoice / PDF</ButtonLink>}
      />

      <div className="dash-grid">
        <div className="dash-grid__main stack">
          <InvoiceView detail={d} />
        </div>

        <aside className="dash-grid__side">
          <section className="panel" aria-labelledby="status-title">
            <h2 className="panel__title" id="status-title">Payment status</h2>
            <div className="status-block">
              <StatusBadge status={d.status} />
              <p>{d.status === 'paid' ? 'This bill is fully paid.' : `${formatINR(d.balance)} is still due.`}</p>
            </div>
            {d.balance > 0 && (
              <Button variant="accent" className="no-print status-block__action" onClick={() => setPaying(true)}>
                Record payment
              </Button>
            )}
          </section>

          <section className="panel" aria-labelledby="history-title">
            <h2 className="panel__title" id="history-title">Payment history</h2>
            <Table
              columns={paymentColumns}
              rows={d.payments}
              caption={`Payments for bill ${d.id}`}
              empty={<EmptyState icon="payments" title="No payments yet" description="Payments received for this bill will be listed here." />}
            />
          </section>
        </aside>
      </div>

      {paying && (
        <RecordPaymentModal
          bill={bill}
          customer={d.customer}
          onClose={() => setPaying(false)}
          onRecorded={(p) => toast.show({ title: 'Payment recorded', message: `${formatINR(p.amountPaise)} for bill ${p.billId}`, variant: 'success' })}
        />
      )}
    </>
  );
}
