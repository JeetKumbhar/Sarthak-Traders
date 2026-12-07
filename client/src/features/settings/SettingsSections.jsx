import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import TextInput from '../../components/forms/TextInput.jsx';
import TextArea from '../../components/forms/TextArea.jsx';
import Checkbox from '../../components/forms/Checkbox.jsx';
import { useSettings } from './useSettings.js';
import { PAYMENT_METHOD_CHOICES, updateSettings } from './settingsService.js';
import { countUsing, normalizePrefix, validateBusiness, validateInvoiceSettings, validateListItem, validateLogoFile } from './settingsValidation.js';
import { useBills } from '../billing/useBills.js';
import { useProducts } from '../products/useProducts.js';
import { nextBillNumber } from '../billing/createBill.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { normalizeSpaces } from '../../lib/text.js';

function Section({ id, title, description, children }) {
  return (
    <section className="panel settings-section" aria-labelledby={id}>
      <h2 className="panel__title" id={id}>{title}</h2>
      {description && <p className="muted settings-section__desc">{description}</p>}
      {children}
    </section>
  );
}

export function BusinessSection() {
  const { business } = useSettings();
  const toast = useToast();
  const [v, setV] = useState({ name: business.name, tagline: business.tagline, address: business.address, phone: business.phone, logoDataUrl: business.logoDataUrl });
  const [errors, setErrors] = useState({});
  const [logoError, setLogoError] = useState('');
  const set = (k) => (e) => { setV((x) => ({ ...x, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  function onLogo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const problem = validateLogoFile(file);
    setLogoError(problem);
    if (problem) return;
    const reader = new FileReader();
    reader.onload = () => setV((x) => ({ ...x, logoDataUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  }

  function save(e) {
    e.preventDefault();
    const found = validateBusiness(v);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    updateSettings({ business: { name: normalizeSpaces(v.name), tagline: normalizeSpaces(v.tagline), address: v.address.trim(), phone: v.phone.trim(), logoDataUrl: v.logoDataUrl } });
    toast.show({ title: 'Business profile saved', message: 'Invoices now use these details.', variant: 'success' });
  }

  return (
    <Section id="business-title" title="Business profile" description="Shown at the top of every invoice.">
      <form onSubmit={save} noValidate>
        <div className="form-grid">
          <TextInput className="form-grid__full" label="Business name" required value={v.name} onChange={set('name')} error={errors.name} autoComplete="off" />
          <TextInput className="form-grid__full" label="Tagline (optional)" value={v.tagline} onChange={set('tagline')} error={errors.tagline} autoComplete="off" />
          <TextArea className="form-grid__full" label="Address" rows={2} value={v.address} onChange={set('address')} error={errors.address} />
          <TextInput className="form-grid__full" label="Contact number" type="tel" inputMode="tel" value={v.phone} onChange={set('phone')} error={errors.phone} autoComplete="off" />
          <div className="form-grid__full logo-field">
            <label htmlFor="logo-file" className="field__label">Logo (PNG, JPG or WebP, under 500 KB)</label>
            <div className="logo-field__row">
              {v.logoDataUrl ? <img className="logo-preview" src={v.logoDataUrl} alt="Logo preview" /> : <div className="logo-preview logo-preview--empty" aria-hidden="true">LOGO</div>}
              <div className="stack">
                <input id="logo-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={onLogo} aria-describedby={logoError ? 'logo-error' : undefined} />
                {v.logoDataUrl && <Button variant="tertiary" size="sm" onClick={() => setV((x) => ({ ...x, logoDataUrl: '' }))}>Remove logo</Button>}
              </div>
            </div>
            {logoError && <p id="logo-error" className="field__error" role="alert">{logoError}</p>}
          </div>
        </div>
        <div className="settings-actions"><Button type="submit">Save business profile</Button></div>
      </form>
    </Section>
  );
}

export function InvoiceSection() {
  const { invoice } = useSettings();
  const bills = useBills();
  const toast = useToast();
  const [v, setV] = useState({ prefix: invoice.prefix, terms: invoice.terms });
  const [errors, setErrors] = useState({});
  const prefix = normalizePrefix(v.prefix);
  const prefixOk = !validateInvoiceSettings({ prefix }).prefix;
  const set = (k) => (e) => { setV((x) => ({ ...x, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  function save(e) {
    e.preventDefault();
    const found = validateInvoiceSettings(v);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    updateSettings({ invoice: { prefix, terms: v.terms.trim() } });
    toast.show({ title: 'Invoice preferences saved', message: `Next bill: ${nextBillNumber(bills, prefix)}`, variant: 'success' });
  }

  return (
    <Section id="invoice-title" title="Invoice preferences" description="How new bills are numbered, and the terms printed on them. Paper size is A4.">
      <form onSubmit={save} noValidate>
        <div className="form-grid">
          <TextInput
            label="Bill number prefix"
            required
            value={v.prefix}
            onChange={set('prefix')}
            error={errors.prefix}
            maxLength={8}
            autoComplete="off"
            hint={prefixOk ? `Next bill number: ${nextBillNumber(bills, prefix)}. Existing bills keep their numbers.` : undefined}
          />
          <TextArea className="form-grid__full" label="Terms and notes on invoices" rows={3} value={v.terms} onChange={set('terms')} error={errors.terms} hint="Printed at the bottom of every invoice. Leave blank to show a placeholder." />
        </div>
        <div className="settings-actions"><Button type="submit">Save invoice preferences</Button></div>
      </form>
    </Section>
  );
}

function ListEditor({ singular, items, onChange, usageOf, minimum }) {
  const toast = useToast();
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  function add(e) {
    e.preventDefault();
    const problem = validateListItem(text, items, singular);
    setError(problem);
    if (problem) return;
    onChange([...items, normalizeSpaces(text)]);
    toast.show({ title: `${singular[0].toUpperCase()}${singular.slice(1)} added`, message: normalizeSpaces(text), variant: 'success' });
    setText('');
  }

  return (
    <div>
      <ul className="chip-list" aria-label={`${singular[0].toUpperCase()}${singular.slice(1)} list`}>
        {items.map((item) => {
          const used = usageOf(item);
          const locked = used > 0 || items.length <= minimum;
          return (
            <li className="chip" key={item}>
              <span>{item}</span>
              {used > 0 && <span className="chip__meta">used by {used}</span>}
              <button
                type="button"
                className="chip__remove"
                disabled={locked}
                aria-label={`Remove ${item}`}
                title={used > 0 ? `Used by ${used} product${used === 1 ? '' : 's'}` : items.length <= minimum ? `Keep at least ${minimum}` : `Remove ${item}`}
                onClick={() => onChange(items.filter((i) => i !== item))}
              >
                ×
              </button>
            </li>
          );
        })}
      </ul>
      <form className="list-add" onSubmit={add} noValidate>
        <TextInput label={`New ${singular}`} value={text} onChange={(e) => { setText(e.target.value); setError(''); }} error={error} autoComplete="off" />
        <Button type="submit" variant="secondary">{`Add ${singular}`}</Button>
      </form>
    </div>
  );
}

export function ProductSection() {
  const { categories, units } = useSettings();
  const products = useProducts();
  return (
    <Section id="product-title" title="Product preferences" description="The categories and units offered when adding or filtering products. Changes apply straight away.">
      <h3 className="settings-sub">Categories</h3>
      <ListEditor singular="category" items={categories} minimum={1} usageOf={(c) => countUsing(products, 'category', c)} onChange={(next) => updateSettings({ categories: next })} />
      <h3 className="settings-sub">Units</h3>
      <ListEditor singular="unit" items={units} minimum={1} usageOf={(u) => countUsing(products, 'unit', u)} onChange={(next) => updateSettings({ units: next })} />
      <p className="field__hint">“Other” is always offered as a unit for one-off cases. A category or unit that products use cannot be removed.</p>
    </Section>
  );
}

export function PaymentSection() {
  const { paymentMethods } = useSettings();
  const toast = useToast();
  const [selected, setSelected] = useState(paymentMethods);
  const toggle = (m) => (e) => setSelected((cur) => (e.target.checked ? PAYMENT_METHOD_CHOICES.filter((x) => x === m || cur.includes(x)) : cur.filter((x) => x !== m)));

  function save(e) {
    e.preventDefault();
    updateSettings({ paymentMethods: selected });
    toast.show({ title: 'Payment preferences saved', message: selected.length ? `${selected.length} method${selected.length === 1 ? '' : 's'} enabled` : 'Payment screens will not ask for a method.', variant: 'success' });
  }

  return (
    <Section id="payment-title" title="Payment preferences" description="Tick the ways customers pay. When any are ticked, the Create bill and Record payment screens offer a payment method.">
      <form onSubmit={save}>
        <fieldset className="method-list">
          <legend className="visually-hidden">Accepted payment methods</legend>
          {PAYMENT_METHOD_CHOICES.map((m) => (
            <Checkbox key={m} label={m} checked={selected.includes(m)} onChange={toggle(m)} />
          ))}
        </fieldset>
        <div className="settings-actions"><Button type="submit">Save payment preferences</Button></div>
      </form>
    </Section>
  );
}

export function TaxNote() {
  return (
    <Section id="tax-title" title="Tax preferences">
      <p>Tax settings (GST registration, GSTIN and tax rates) are not available yet. They will be added once the shop confirms how it handles tax, so bills never show tax details that have not been checked.</p>
    </Section>
  );
}
