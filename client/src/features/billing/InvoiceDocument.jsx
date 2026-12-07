import { formatMobile } from '../customers/customerValidation.js';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

const STATUS_LABEL = { paid: 'PAID', partial: 'PARTIALLY PAID', unpaid: 'UNPAID' };
const formatQty = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 }).format(n);
const Placeholder = ({ children }) => <span className="placeholder">[{children}]</span>;

/**
 * The printable A4 invoice. Prototype layout: no tax, discount or charges (not confirmed with the client).
 * detail: { id, date, customer, items, subtotal, grandTotal, paid, balance, status, payments? }
 */
export default function InvoiceDocument({ detail: d, business, terms = '' }) {
  const c = d.customer;
  const place = [c?.city, c?.state, c?.pin].filter(Boolean).join(', ');
  const payments = d.payments ?? [];

  return (
    <article className="sheet" aria-label={`Invoice ${d.id}`}>
      <header className="sheet__header">
        <div className="sheet__brand">
          {business.logoDataUrl ? (
            <img className="sheet__logo-img" src={business.logoDataUrl} alt={`${business.name} logo`} />
          ) : (
            <div className="sheet__logo" aria-hidden="true">LOGO</div>
          )}
          <div>
            <p className="sheet__biz">{business.name}</p>
            <p className="sheet__tag">{business.tagline}</p>
            <p className="sheet__contact">{business.address || <Placeholder>Shop address — to be added</Placeholder>}</p>
            <p className="sheet__contact">{business.phone || <Placeholder>Phone — to be added</Placeholder>}</p>
            {business.gstin && <p className="sheet__contact">GSTIN: {business.gstin}</p>}
          </div>
        </div>
        <div className="sheet__doc">
          <p className="sheet__doc-title">SALES INVOICE</p>
          <dl className="sheet__meta">
            <div><dt>Invoice no.</dt><dd>{d.id}</dd></div>
            <div><dt>Date</dt><dd>{formatLong(d.date)}</dd></div>
          </dl>
        </div>
      </header>

      <section className="sheet__party" aria-label="Customer details">
        <p className="sheet__label">Bill to</p>
        {c ? (
          <>
            <p className="sheet__party-name">{c.name}</p>
            {c.mobile && <p>Mobile: {formatMobile(c.mobile)}</p>}
            {c.address && <p>{c.address}</p>}
            {place && <p>{place}</p>}
            {c.gstin && <p>GSTIN: {c.gstin}</p>}
          </>
        ) : (
          <p className="placeholder">Customer details not available</p>
        )}
      </section>

      <table className="sheet__table" aria-label={`Items on invoice ${d.id}`}>
        <thead>
          <tr>
            <th className="col-sr" scope="col">Sr. No.</th>
            <th scope="col">Product</th>
            <th className="col-qty num" scope="col">Qty</th>
            <th className="col-unit" scope="col">Unit</th>
            <th className="col-rate num" scope="col">Rate</th>
            <th className="col-amt num" scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {d.items.map((i, n) => (
            <tr key={`${i.name}-${n}`}>
              <td className="col-sr">{n + 1}</td>
              <td className="sheet__product">{i.name}</td>
              <td className="num">{formatQty(i.qty)}</td>
              <td>{i.unit}</td>
              <td className="num">{formatINR(i.ratePaise)}</td>
              <td className="num">{formatINR(i.amountPaise)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="sheet__totals" aria-label="Invoice totals">
        <div><dt>Subtotal</dt><dd>{formatINR(d.subtotal)}</dd></div>
        <div className="sheet__grand"><dt>Grand Total</dt><dd>{formatINR(d.grandTotal)}</dd></div>
      </dl>

      <section className="sheet__payment" aria-label="Payment summary">
        <div className="sheet__pay sheet__pay--paid"><p className="sheet__label">Amount Paid</p><p className="sheet__pay-value">{formatINR(d.paid)}</p></div>
        <div className={`sheet__pay ${d.balance > 0 ? 'sheet__pay--due' : 'sheet__pay--paid'}`}><p className="sheet__label">Balance Due</p><p className="sheet__pay-value sheet__pay-value--big">{formatINR(d.balance)}</p></div>
        <div className="sheet__pay"><p className="sheet__label">Payment Status</p><p className={`sheet__status sheet__status--${d.status}`}>{STATUS_LABEL[d.status]}</p></div>
      </section>

      {payments.length > 0 && (
        <table className="sheet__pay-list" aria-label="Payments received">
          <thead><tr><th scope="col">Payment date</th><th scope="col">Reference</th><th className="num" scope="col">Amount</th></tr></thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}><td>{formatLong(p.date)}</td><td>{[p.method, p.note].filter(Boolean).join(' · ') || '—'}</td><td className="num">{formatINR(p.amountPaise)}</td></tr>
            ))}
          </tbody>
        </table>
      )}

      <footer className="sheet__footer">
        <div>
          <p className="sheet__label">Terms &amp; notes</p>
          {terms.trim() ? <p className="sheet__terms">{terms}</p> : <p className="placeholder">[Terms and conditions — to be confirmed with the shop]</p>}
        </div>
        <div className="sheet__sign">
          <p className="sheet__sign-for">For {business.name}</p>
          <div className="sheet__sign-line" />
          <p>Authorized signatory</p>
        </div>
        <p className="sheet__thanks">Thank you for your business!</p>
      </footer>
    </article>
  );
}
