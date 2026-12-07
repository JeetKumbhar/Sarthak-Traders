import { Link } from 'react-router-dom';
import Table from '../../components/tables/Table.jsx';
import { formatMobile } from '../customers/customerValidation.js';
import { useSettings } from '../settings/useSettings.js';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

const formatQty = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 }).format(n);

const itemColumns = [
  { key: 'name', header: 'Item' },
  { key: 'qty', header: 'Qty', align: 'right', render: (i) => formatQty(i.qty) },
  { key: 'unit', header: 'Unit' },
  { key: 'rate', header: 'Rate', align: 'right', render: (i) => formatINR(i.ratePaise) },
  { key: 'amount', header: 'Amount', align: 'right', render: (i) => formatINR(i.amountPaise) },
];

/**
 * The bill as the customer sees it. Used by the bill page and the Create bill preview.
 * detail: { id, date, customer, items: [{ name, qty, unit, ratePaise, amountPaise }], subtotal, grandTotal, paid, balance }
 */
export default function InvoiceView({ detail: d, linkCustomer = true }) {
  const BUSINESS = useSettings().business;
  const customer = d.customer;
  const businessLine = [BUSINESS.address, BUSINESS.phone].filter(Boolean).join(' · ');
  return (
    <article className="panel invoice" aria-label={`Invoice ${d.id}`}>
      <div className="invoice__top">
        <div>
          <p className="invoice__biz">{BUSINESS.name}</p>
          <p className="invoice__tagline">{BUSINESS.tagline}</p>
          {businessLine ? (
            <p className="invoice__tagline">{businessLine}</p>
          ) : (
            <p className="invoice__tagline muted">Shop address and phone will appear here once added in Settings.</p>
          )}
        </div>
        <dl className="invoice__meta">
          <div><dt>Bill number</dt><dd>{d.id}</dd></div>
          <div><dt>Date</dt><dd>{formatLong(d.date)}</dd></div>
        </dl>
      </div>

      <section className="invoice__party" aria-labelledby={`bill-to-${d.id}`}>
        <h2 className="invoice__label" id={`bill-to-${d.id}`}>Bill to</h2>
        {customer ? (
          <>
            <p>{linkCustomer ? <Link className="link-strong" to={`/customers/${customer.id}`}>{customer.name}</Link> : <strong>{customer.name}</strong>}</p>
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
  );
}
