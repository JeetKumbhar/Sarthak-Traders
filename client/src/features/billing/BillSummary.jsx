import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import TextInput from '../../components/forms/TextInput.jsx';
import DateInput from '../../components/forms/DateInput.jsx';
import Select from '../../components/forms/Select.jsx';
import { formatINR } from '../../lib/money.js';

export default function BillSummary({
  totals, paidText, payDate, note, minDate, maxDate, errors, showError, methods = [], method = '', onMethodChange,
  onPaidChange, onPaidBlur, onPayDateChange, onNoteChange, onMarkPaid, onGenerate, onPreview, onSaveDraft, onDiscard,
}) {
  return (
    <section className="panel summary" aria-labelledby="summary-title">
      <h2 className="panel__title" id="summary-title">3. Payment and totals</h2>
      <dl className="totals totals--full" aria-label="Bill totals">
        <div className="totals__row"><dt>Subtotal</dt><dd>{formatINR(totals.subtotal)}</dd></div>
        <div className="totals__row totals__row--grand"><dt>Grand total</dt><dd>{formatINR(totals.grandTotal)}</dd></div>
      </dl>

      <div className="stack summary__fields">
        <TextInput
          label="Amount paid now"
          prefix="₹"
          inputMode="decimal"
          autoComplete="off"
          value={paidText}
          onChange={(e) => onPaidChange(e.target.value)}
          onBlur={onPaidBlur}
          error={showError('paid') ? errors.paid : undefined}
          hint="Leave blank if nothing is paid yet."
        />
        <div className="row-wrap">
          <Button variant="secondary" size="sm" disabled={totals.grandTotal <= 0} onClick={onMarkPaid}>Mark fully paid</Button>
        </div>
        <DateInput label="Payment date" value={payDate} min={minDate} max={maxDate} onChange={(e) => onPayDateChange(e.target.value)} error={errors.payDate} />
        {methods.length > 0 && (
          <Select label="Payment method (optional)" placeholder="Not specified" options={methods.map((m) => ({ value: m, label: m }))} value={method} onChange={(e) => onMethodChange(e.target.value)} />
        )}
        <TextInput label="Payment note or reference (optional)" value={note} onChange={(e) => onNoteChange(e.target.value)} maxLength={100} autoComplete="off" placeholder="e.g. UPI reference" />
      </div>

      <dl className="totals totals--full" aria-label="Payment result">
        <div className={`totals__row ${totals.grandTotal === 0 ? '' : totals.balance > 0 ? 'totals__row--due' : 'totals__row--paid'}`}><dt>Balance due</dt><dd>{formatINR(totals.balance)}</dd></div>
      </dl>
      <div className="summary__status">
        {totals.grandTotal > 0 ? <StatusBadge status={totals.status} /> : <p className="field__hint">Add items to see the payment status.</p>}
      </div>

      <div className="summary__actions">
        <Button variant="accent" size="lg" onClick={onGenerate}>Generate bill</Button>
        <div className="summary__secondary">
          <Button variant="secondary" onClick={onPreview}>Preview bill</Button>
          <Button variant="secondary" onClick={onSaveDraft}>Save draft</Button>
        </div>
        <Button variant="tertiary" onClick={onDiscard}>Discard</Button>
        <p className="field__hint">After creating the bill, print it or save it as a PDF from its invoice page.</p>
      </div>
    </section>
  );
}
