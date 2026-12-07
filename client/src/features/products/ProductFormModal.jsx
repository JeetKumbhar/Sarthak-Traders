import { useRef, useState } from 'react';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Button from '../../components/common/Button.jsx';
import TextInput from '../../components/forms/TextInput.jsx';
import TextArea from '../../components/forms/TextArea.jsx';
import Select from '../../components/forms/Select.jsx';
import Checkbox from '../../components/forms/Checkbox.jsx';
import { useSettings } from '../settings/useSettings.js';
import { findDuplicate, normalizeName, parseRate, validateProduct } from './productValidation.js';

const toOptions = (list) => list.map((v) => ({ value: v, label: v }));

function rateToText(paise) {
  return paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);
}

function toFormValues(product, units) {
  if (!product) return { name: '', category: '', unit: '', customUnit: '', rate: '', description: '', active: true };
  const known = units.includes(product.unit);
  return {
    name: product.name,
    category: product.category,
    unit: known ? product.unit : 'Other',
    customUnit: known ? '' : product.unit,
    rate: rateToText(product.ratePaise),
    description: product.description ?? '',
    active: product.active,
  };
}

/** Mount with a fresh `key` each time it opens so the form always starts from the right values. */
export default function ProductFormModal({ product, products, onSave, onClose }) {
  const editing = Boolean(product);
  const { categories, units } = useSettings();
  const [values, setValues] = useState(() => toFormValues(product, units));
  const categoryList = product && !categories.includes(product.category) ? [...categories, product.category] : categories;
  const [errors, setErrors] = useState({});
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);
  const formRef = useRef(null);
  const duplicate = findDuplicate(products, values.name, product?.id);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  function commit() {
    onSave(
      {
        name: normalizeName(values.name),
        category: values.category,
        unit: values.unit === 'Other' ? values.customUnit.trim() : values.unit,
        ratePaise: parseRate(values.rate).paise,
        description: values.description.trim(),
        active: values.active,
      },
      product?.id,
    );
  }

  function submit(e) {
    e.preventDefault();
    const found = validateProduct(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    if (duplicate) {
      setConfirmDuplicate(true);
      return;
    }
    commit();
  }

  return (
    <>
      <Modal
        open
        size="lg"
        title={editing ? 'Edit product' : 'Add product'}
        description="The brand is part of the product name, for example UltraTech Cement PPC."
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="primary" type="submit" form="product-form">{editing ? 'Save changes' : 'Save product'}</Button>
          </>
        }
      >
        <form id="product-form" ref={formRef} onSubmit={submit} noValidate>
          <div className="form-grid">
            <TextInput className="form-grid__full" label="Product name" required value={values.name} onChange={set('name')} error={errors.name} maxLength={140} autoComplete="off" />
            {duplicate && <p className="form-note form-grid__full" role="status">A product named “{duplicate.name}” already exists. You can still save, but check you are not adding it twice.</p>}
            <Select label="Category" required placeholder="Choose a category" options={toOptions(categoryList)} value={values.category} onChange={set('category')} error={errors.category} />
            <Select label="Unit" required placeholder="Choose a unit" options={toOptions([...units, 'Other'])} value={values.unit} onChange={set('unit')} error={errors.unit} />
            {values.unit === 'Other' && (
              <TextInput className="form-grid__full" label="Custom unit" required value={values.customUnit} onChange={set('customUnit')} error={errors.customUnit} placeholder="e.g. Roll" maxLength={30} />
            )}
            <TextInput
              className="form-grid__full"
              label="Selling rate"
              required
              prefix="₹"
              inputMode="decimal"
              value={values.rate}
              onChange={set('rate')}
              error={errors.rate}
              hint={editing ? 'Rate per unit. Changing it does not change bills already created.' : 'Rate per unit.'}
              autoComplete="off"
            />
            <TextArea className="form-grid__full" label="Description (optional)" value={values.description} onChange={set('description')} maxLength={300} />
            <Checkbox className="form-grid__full" label="Active" hint="Inactive products stay in old bills but cannot be picked for new ones." checked={values.active} onChange={set('active')} />
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={confirmDuplicate}
        title="Save a duplicate product?"
        message={`“${duplicate?.name ?? ''}” already exists. Save this one as well?`}
        confirmLabel="Save anyway"
        cancelLabel="Go back"
        onCancel={() => setConfirmDuplicate(false)}
        onConfirm={() => { setConfirmDuplicate(false); commit(); }}
      />
    </>
  );
}
