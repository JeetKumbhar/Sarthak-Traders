import { useRef, useState } from 'react';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Button from '../../components/common/Button.jsx';
import TextInput from '../../components/forms/TextInput.jsx';
import TextArea from '../../components/forms/TextArea.jsx';
import { findDuplicateMobile, formatMobile, validateCustomer } from './customerValidation.js';

const EMPTY = { name: '', mobile: '', address: '', city: '', state: '', pin: '', gstin: '', notes: '' };

function toFormValues(customer) {
  if (!customer) return EMPTY;
  return { ...EMPTY, ...customer, mobile: formatMobile(customer.mobile) };
}

/** Mount with a fresh `key` each time it opens. Only the customer name is required. */
export default function CustomerFormModal({ customer, customers, onSave, onClose }) {
  const editing = Boolean(customer);
  const [values, setValues] = useState(() => toFormValues(customer));
  const [errors, setErrors] = useState({});
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);
  const formRef = useRef(null);
  const duplicate = findDuplicateMobile(customers, values.mobile, customer?.id);

  const set = (key) => (e) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  function submit(e) {
    e.preventDefault();
    const found = validateCustomer(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    if (duplicate) {
      setConfirmDuplicate(true);
      return;
    }
    onSave(values, customer?.id);
  }

  return (
    <>
      <Modal
        open
        size="lg"
        title={editing ? 'Edit customer' : 'Add customer'}
        description="Only the name is required. Add the rest if you have it."
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" form="customer-form">{editing ? 'Save changes' : 'Save customer'}</Button>
          </>
        }
      >
        <form id="customer-form" ref={formRef} onSubmit={submit} noValidate>
          <div className="form-grid">
            <TextInput className="form-grid__full" label="Customer name" required value={values.name} onChange={set('name')} error={errors.name} maxLength={120} autoComplete="off" />
            <TextInput className="form-grid__full" label="Mobile number" type="tel" inputMode="tel" value={values.mobile} onChange={set('mobile')} error={errors.mobile} hint="10-digit number. Needed later to share bills on WhatsApp." autoComplete="off" />
            {duplicate && <p className="form-note form-grid__full" role="status">“{duplicate.name}” already uses this mobile number. You can still save, but check you are not adding the same customer twice.</p>}
            <TextArea className="form-grid__full" label="Billing address" value={values.address} onChange={set('address')} error={errors.address} rows={2} maxLength={220} />
            <TextInput label="City" value={values.city} onChange={set('city')} error={errors.city} autoComplete="off" />
            <TextInput label="State" value={values.state} onChange={set('state')} error={errors.state} autoComplete="off" />
            <TextInput label="PIN code" inputMode="numeric" value={values.pin} onChange={set('pin')} error={errors.pin} maxLength={6} autoComplete="off" />
            <TextInput label="GSTIN (optional)" value={values.gstin} onChange={set('gstin')} error={errors.gstin} hint="Only if the customer has one." maxLength={15} autoComplete="off" />
            <TextArea className="form-grid__full" label="Notes" value={values.notes} onChange={set('notes')} error={errors.notes} rows={2} maxLength={520} />
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={confirmDuplicate}
        title="Save with a duplicate mobile number?"
        message={`“${duplicate?.name ?? ''}” already uses this number. Save this customer as well?`}
        confirmLabel="Save anyway"
        cancelLabel="Go back"
        onCancel={() => setConfirmDuplicate(false)}
        onConfirm={() => { setConfirmDuplicate(false); onSave(values, customer?.id); }}
      />
    </>
  );
}
