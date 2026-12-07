import { useRef, useState } from 'react';
import Modal from '../../components/common/Modal.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import TextInput from '../../components/forms/TextInput.jsx';
import DateInput from '../../components/forms/DateInput.jsx';
import Select from '../../components/forms/Select.jsx';
import { useSettings } from '../settings/useSettings.js';
import { previewPayment, validatePayment } from './payments.js';
import { recordPayment } from './billService.js';
import { parseAmount, paiseToInputText } from './createBill.js';
import { summarizeBill } from '../../lib/billing.js';
import { formatINR } from '../../lib/money.js';
import { DEMO_TODAY } from '../../data/mock/demo.js';

/** Mount only while open (conditionally render it). onRecorded(payment) runs after a successful save. */
export default function RecordPaymentModal({ bill, customer, onClose, onRecorded }) {
  const s = summarizeBill(bill);
  const { paymentMethods } = useSettings();
  const [method, setMethod] = useState('');
  const [amountText, setAmountText] = useState('');
  const [dateText, setDateText] = useState(DEMO_TODAY);
  const [note, setNote] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [touched, setTouched] = useState(false);
  const [serviceError, setServiceError] = useState('');
  const saving = useRef(false);

  const errors = validatePayment({ amountText, dateText, balance: s.balance, billDate: bill.date, today: DEMO_TODAY, note });
  const preview = previewPayment({ grandTotal: s.grandTotal, paid: s.paid, amountText });
  const showAmountError = (showErrors || touched) && errors.amount;

  function submit(e) {
    e.preventDefault();
    if (saving.current) return;
    if (Object.keys(errors).length > 0) {
      setShowErrors(true);
      setTimeout(() => document.querySelector('#record-payment-form [aria-invalid="true"]')?.focus(), 0);
      return;
    }
    saving.current = true;
    const result = recordPayment(bill.id, { date: dateText, amountPaise: parseAmount(amountText).paise, note, method });
    if (!result.ok) {
      saving.current = false;
      setServiceError(result.error);
      return;
    }
    onRecorded(result.payment);
    onClose();
  }

  return (
    <Modal
      open
      title="Record payment"
      description={`Bill ${bill.id}${customer ? ` · ${customer.name}` : ''}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="record-payment-form">Confirm payment</Button>
        </>
      }
    >
      <dl className="pay-facts" aria-label="Bill amounts">
        <div><dt>Grand total</dt><dd>{formatINR(s.grandTotal)}</dd></div>
        <div><dt>Paid so far</dt><dd>{formatINR(s.paid)}</dd></div>
        <div className="pay-facts__due"><dt>Balance due</dt><dd>{formatINR(s.balance)}</dd></div>
      </dl>

      <form id="record-payment-form" onSubmit={submit} noValidate>
        <div className="stack">
          <TextInput
            label="Payment amount"
            required
            prefix="₹"
            inputMode="decimal"
            autoComplete="off"
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
            onBlur={() => setTouched(true)}
            error={showAmountError ? errors.amount : undefined}
          />
          <div className="row-wrap">
            <Button variant="secondary" size="sm" onClick={() => setAmountText(paiseToInputText(s.balance))}>Pay full balance</Button>
          </div>
          <DateInput label="Payment date" required value={dateText} min={bill.date} max={DEMO_TODAY} onChange={(e) => setDateText(e.target.value)} error={(showErrors || touched) ? errors.date : undefined} />
          {paymentMethods.length > 0 && (
            <Select label="Payment method (optional)" placeholder="Not specified" options={paymentMethods.map((m) => ({ value: m, label: m }))} value={method} onChange={(e) => setMethod(e.target.value)} />
          )}
          <TextInput label="Reference or note (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} autoComplete="off" placeholder="e.g. UPI reference" error={showErrors ? errors.note : undefined} />

          <div className="pay-result" aria-label="Result of this payment" aria-live="polite">
            <p className="pay-result__label">Balance after this payment</p>
            <p className="pay-result__value">{formatINR(preview.balance)}</p>
            <StatusBadge status={preview.status} />
            {!preview.valid && <p className="field__hint">Enter an amount to see the new balance.</p>}
          </div>
          {serviceError && <p className="field__error" role="alert">{serviceError}</p>}
        </div>
      </form>
    </Modal>
  );
}
