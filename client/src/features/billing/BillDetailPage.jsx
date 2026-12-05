import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Table from '../../components/tables/Table.jsx';
import { useBills } from './useBills.js';
import { useCustomers } from '../customers/useCustomers.js';
import { getBillDetail } from './billDetail.js';
import { formatMobile } from '../customers/customerValidation.js';
import { BUSINESS } from '../../data/mock/business.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

const formatQty = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 }).format(n);

export default function BillDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const bills = useBills();
  const customers = useCustomers();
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
  const customer = d.customer;

  const itemColumns = [
    { key: 'name', header: 'Item' },
    { key: 'qty', header: 'Qty', align: 'right', render: (i) => formatQty(i.qty) },
    { key: 'unit', header: 'Unit' },
    { key: 'rate', header: 'Rate', align: 'right', render: (i) => formatINR(i.ratePaise) },
    { key: 'amount', header: 'Amount', align: 'right', render: (i) => formatINR(i.amountPaise) },
  ];
  const paymentColumns = [
    { key: 'date', header: 'Date', render: (p) => formatLong(p.date) },
    { key: 'amount', header: 'Amount paid', align: 'right', render: (p) => formatINR(p.amountPaise) },
    { key: 'after', header: 'Balance after', align: 'right', render: (p) => formatINR(p.balanceAfterPaise) },
  ];

  return (
    <>
      <Link to="/billing" className="back-link no-print">← All bills</Link>
      <PageHeader
        title={`Bill ${d.id}`}
        description={`${formatLong(d.date)} · ${customer?.name ?? 'Unknown customer'}`}
        actions={
          <>
            <Button variant="secondary" onClick={() => window.print()}>Print</Button>
            <Button variant="secondary" onClick={() => toast.show({ title: 'Prototype', message: 'PDF download is built in Phase 7.', variant: 'info' })}>Download PDF</Button>
          </>
        }
      />

      <div className="dash-grid">
        <div className="dash-grid__main stack">
          <article className="panel invoice" aria-label={`Invoice ${d.id}`}>
            <div className="invoice__top">
              <div>
                <p className="invoice__biz">{BUSINESS.name}</p>
                <p className="invoice__tagline">{BUSINESS.tagline}</p>
                {BUSINESS.address || BUSINESS.phone || BUSINESS.gstin ? (
                  <p className="invoice__tagline">{[BUSINESS.address, BUSINESS.phone, BUSINESS.gstin && `GSTIN ${BUSINESS.gstin}`].filter(Boolean).join(' · ')}</p>
                ) : (
                  <p className="invoice__tagline muted">Shop address and phone will appear here once added in Settings.</p>
                )}
              </div>
              <dl className="invoice__meta">
                <div><dt>Bill number</dt><dd>{d.id}</dd></div>
                <div><dt>Date</dt><dd>{formatLong(d.date)}</dd></div>
              </dl>
            </div>

            <section className="invoice__party" aria-labelledby="bill-to">
              <h2 className="invoice__label" id="bill-to">Bill to</h2>
              {customer ? (
                <>
                  <p><Link className="link-strong" to={`/customers/${customer.id}`}>{customer.name}</Link></p>
                  {customer.mobile && <p>{formatMobile(customer.mobile)}</p>}
                  {customer.address && <p>{customer.address}</p>}
                  {[customer.city, customer.state, customer.pin].some(Boolean) && <p>{[customer.city, customer.state, customer.pin].filter(Boolean).join(', ')}</p>}
                  {customer.gstin && <p>GSTIN {customer.gstin}</p>}
                </>
              ) : (
                <p className="muted">Customer record not found.</p>
              )}
            </section>

            <Table columns={itemColumns} rows={d.items.map((i, n) => ({ ...i, id: `${d.id}-${n}` }))} caption={`Items on bill ${d.id}`} />

            <dl className="totals" aria-label="Bill totals">
              <div className="totals__row"><dt>Subtotal</dt><dd>{formatINR(d.subtotal)}</dd></div>
              <div className="totals__row totals__row--grand"><dt>Grand total</dt><dd>{formatINR(d.grandTotal)}</dd></div>
              <div className="totals__row totals__row--paid"><dt>Amount paid</dt><dd>{formatINR(d.paid)}</dd></div>
              <div className={`totals__row ${d.balance > 0 ? 'totals__row--due' : 'totals__row--paid'}`}><dt>Balance due</dt><dd>{formatINR(d.balance)}</dd></div>
            </dl>
          </article>
        </div>

        <aside className="dash-grid__side">
          <section className="panel" aria-labelledby="status-title">
            <h2 className="panel__title" id="status-title">Payment status</h2>
            <div className="status-block">
              <StatusBadge status={d.status} />
              <p>{d.status === 'paid' ? 'This bill is fully paid.' : `${formatINR(d.balance)} is still due.`}</p>
            </div>
            {d.balance > 0 && (
              <Button
                variant="accent"
                className="no-print status-block__action"
                onClick={() => toast.show({ title: 'Prototype', message: 'Recording payments is built in Phase 8.', variant: 'info' })}
              >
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
    </>
  );
}
