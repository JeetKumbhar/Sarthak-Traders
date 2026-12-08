import { useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Modal from '../../components/common/Modal.jsx';
import Button from '../../components/common/Button.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import CustomerFormModal from '../customers/CustomerFormModal.jsx';
import CustomerPicker from './CustomerPicker.jsx';
import ProductPicker from './ProductPicker.jsx';
import BillItemsTable from './BillItemsTable.jsx';
import BillSummary from './BillSummary.jsx';
import InvoiceDocument from './InvoiceDocument.jsx';
import FitToWidth from '../../components/common/FitToWidth.jsx';
import { useSettings } from '../settings/useSettings.js';
import { useBills } from './useBills.js';
import { useDrafts } from './useDrafts.js';
import { addBill, deleteDraft, saveDraft } from './billService.js';
import { useCustomers } from '../customers/useCustomers.js';
import { createCustomer } from '../customers/customerService.js';
import { useProducts } from '../products/useProducts.js';
import {
  addProductToLines, buildBill, calculateTotals, hasErrors, lineAmount, nextBillNumber, nextPaymentId,
  parseAmount, parseQuantity, validateBillForm,
} from './createBill.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { DEMO_TODAY } from '../../data/mock/demo.js';
import { formatINR } from '../../lib/money.js';
import { formatLong } from '../../lib/dates.js';

function initialState(params, drafts, customers) {
  const draft = drafts.find((d) => d.id === params.get('draft'));
  if (draft) return { ...draft, draftId: draft.id };
  const wanted = params.get('customerId');
  return {
    customerId: customers.some((c) => c.id === wanted) ? wanted : null,
    lines: [], paidText: '', payDate: DEMO_TODAY, note: '', method: '', draftId: null,
  };
}

export default function NewBillPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const bills = useBills();
  const drafts = useDrafts();
  const customers = useCustomers();
  const settings = useSettings();
  const allProducts = useProducts();
  const products = allProducts.filter((p) => p.active);

  const [init] = useState(() => initialState(params, drafts, customers));
  const [customerId, setCustomerId] = useState(init.customerId);
  const [lines, setLines] = useState(init.lines);
  const [paidText, setPaidText] = useState(init.paidText);
  const [payDate, setPayDate] = useState(init.payDate);
  const [note, setNote] = useState(init.note);
  const [method, setMethod] = useState(init.method ?? '');
  const [draftId, setDraftId] = useState(init.draftId);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify({ customerId: init.customerId, lines: init.lines, paidText: init.paidText, payDate: init.payDate, note: init.note, method: init.method ?? '' }));
  const [showErrors, setShowErrors] = useState(false);
  const [touched, setTouched] = useState(() => new Set());
  const [notice, setNotice] = useState('');
  const [focusKey, setFocusKey] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [quickAdd, setQuickAdd] = useState(false);
  const keyCounter = useRef(1);
  const leaving = useRef(false);
  const submitted = useRef(false);

  const snapshot = JSON.stringify({ customerId, lines, paidText, payDate, note, method });
  const dirty = snapshot !== savedSnapshot;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  const errors = validateBillForm({ customerId, lines, paidText, payDate }, { customers, billDate: DEMO_TODAY, today: DEMO_TODAY });
  const totals = calculateTotals(lines, paidText);
  const customer = customers.find((c) => c.id === customerId) ?? null;
  const billNumber = nextBillNumber(bills, settings.invoice.prefix);
  const shown = (key) => showErrors || touched.has(key);
  const touch = (key) => setTouched((t) => new Set(t).add(key));

  // Warn before leaving with unsaved changes: in-app navigation and closing the tab.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirtyRef.current && !leaving.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  useEffect(() => {
    if (!focusKey) return;
    const input = document.getElementById(`qty-${focusKey}`);
    if (input) { input.focus(); input.select?.(); }
    setFocusKey(null);
  }, [focusKey]);

  function addProduct(product) {
    const result = addProductToLines(lines, product, `l${keyCounter.current++}`);
    setLines(result.lines);
    setNotice(result.action === 'added' ? `${product.name} added.` : `${product.name} is already on the bill. Quantity increased to ${result.qtyText}.`);
    setFocusKey(result.key);
  }
  const changeLine = (key, field, value) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, [field]: value } : l)));
  function removeLine(key) {
    const removed = lines.find((l) => l.key === key);
    setLines((ls) => ls.filter((l) => l.key !== key));
    setNotice(`${removed.name} removed.`);
  }
  const focusProductSearch = () => document.querySelector('input[aria-label="Search products"]')?.focus();

  function reveal() {
    setShowErrors(true);
    setTimeout(() => {
      const target = document.querySelector('[aria-invalid="true"]') ?? document.querySelector('.form-error');
      if (target) { target.scrollIntoView?.({ block: 'center' }); if (target.focus) target.focus(); }
    }, 0);
  }

  function leave(to) {
    leaving.current = true;
    navigate(to);
  }

  function generate() {
    if (submitted.current) return;
    if (hasErrors(errors)) return reveal();
    submitted.current = true;
    const bill = buildBill({ id: billNumber, date: DEMO_TODAY, customerId, lines, paidText, payDate, note, method, paymentId: nextPaymentId(bills) });
    addBill(bill);
    if (draftId) deleteDraft(draftId);
    toast.show({ title: `Bill ${bill.id} created`, message: customer?.name, variant: 'success' });
    leave(`/billing/${bill.id}`);
  }

  function preview() {
    if (hasErrors(errors)) return reveal();
    setPreviewOpen(true);
  }

  function saveAsDraft() {
    if (!customerId && lines.length === 0 && !paidText.trim() && !note.trim()) {
      toast.show({ title: 'Nothing to save yet', message: 'Choose a customer or add a product first.', variant: 'info' });
      return;
    }
    const saved = saveDraft({ id: draftId ?? undefined, customerId, lines, paidText, payDate, note, method });
    setDraftId(saved.id);
    setSavedSnapshot(snapshot);
    toast.show({ title: 'Draft saved', message: 'Find it on the Billing page to continue later.', variant: 'success' });
  }

  function discard() {
    if (dirty) setConfirmDiscard(true);
    else leave('/billing');
  }

  const previewDetail = previewOpen
    ? {
        id: billNumber,
        date: DEMO_TODAY,
        customer,
        items: lines.map((l) => ({ name: l.name, unit: l.unit, qty: parseQuantity(l.qtyText).qty, ratePaise: parseAmount(l.rateText).paise, amountPaise: lineAmount(l) })),
        subtotal: totals.subtotal,
        grandTotal: totals.grandTotal,
        paid: totals.paid,
        balance: totals.balance,
        status: totals.status,
      }
    : null;

  return (
    <div className="create-page">
      <Link to="/billing" className="back-link">← All bills</Link>
      <PageHeader title="Create new bill" description={`Bill date ${formatLong(DEMO_TODAY)} · Next bill number ${billNumber}`} />

      {showErrors && hasErrors(errors) && <p className="form-note form-note--error" role="alert">Some details need fixing. They are marked below.</p>}

      <div className="create-grid">
        <div className="stack">
          <section className="panel" aria-labelledby="customer-title">
            <h2 className="panel__title" id="customer-title">1. Customer</h2>
            <CustomerPicker
              customers={customers}
              bills={bills}
              selectedId={customerId}
              onSelect={setCustomerId}
              onClear={() => setCustomerId(null)}
              onQuickAdd={() => setQuickAdd(true)}
              error={showErrors ? errors.customer : undefined}
            />
          </section>

          <section className="panel" aria-labelledby="items-title">
            <h2 className="panel__title" id="items-title">2. Products</h2>
            <ProductPicker products={products} onAdd={addProduct} hasItems={lines.length > 0} />
            <p className="pick-notice" aria-live="polite">{notice}</p>
            <BillItemsTable lines={lines} errors={errors.lines} shown={shown} onChange={changeLine} onTouch={touch} onRemove={removeLine} onEnterQty={focusProductSearch} />
            {showErrors && errors.items && <p className="field__error form-error" role="alert">{errors.items}</p>}
          </section>
        </div>

        <aside id="bill-summary" className="create-side">
          <BillSummary
            totals={totals}
            paidText={paidText}
            payDate={payDate}
            note={note}
            minDate={DEMO_TODAY}
            maxDate={DEMO_TODAY}
            errors={errors}
            showError={shown}
            onPaidChange={setPaidText}
            onPaidBlur={() => touch('paid')}
            onPayDateChange={setPayDate}
            onNoteChange={setNote}
            methods={settings.paymentMethods}
            method={method}
            onMethodChange={setMethod}
            onMarkPaid={() => setPaidText(String(totals.grandTotal % 100 === 0 ? totals.grandTotal / 100 : (totals.grandTotal / 100).toFixed(2)))}
            onGenerate={generate}
            onPreview={preview}
            onSaveDraft={saveAsDraft}
            onDiscard={discard}
          />
        </aside>
      </div>

      <div className="summary-bar" aria-label="Bill totals summary">
        <div><span className="summary-bar__label">Grand total</span><strong>{formatINR(totals.grandTotal)}</strong></div>
        <div><span className="summary-bar__label">Balance due</span><strong>{formatINR(totals.balance)}</strong></div>
        <Button variant="accent" size="sm" onClick={() => document.getElementById('bill-summary')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })}>Payment ↓</Button>
      </div>

      <Modal
        open={previewOpen}
        size="lg"
        title="Preview bill"
        description="This is how the bill will look. Nothing is saved yet."
        onClose={() => setPreviewOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreviewOpen(false)}>Back to editing</Button>
            <Button variant="accent" onClick={() => { setPreviewOpen(false); generate(); }}>Generate bill</Button>
          </>
        }
      >
        {previewDetail && <FitToWidth><InvoiceDocument detail={previewDetail} business={settings.business} terms={settings.invoice.terms} /></FitToWidth>}
      </Modal>

      {quickAdd && (
        <CustomerFormModal
          key="quick-add"
          customer={null}
          customers={customers}
          onClose={() => setQuickAdd(false)}
          onSave={(values) => {
            const created = createCustomer(values);
            setCustomerId(created.id);
            setQuickAdd(false);
            toast.show({ title: 'Customer added', message: created.name, variant: 'success' });
          }}
        />
      )}

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard this bill?"
        message="Everything you entered on this bill will be lost. A draft you saved earlier is kept."
        confirmLabel="Discard bill"
        cancelLabel="Keep editing"
        tone="danger"
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => { setConfirmDiscard(false); leave('/billing'); }}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Leave without saving?"
        message="You have unsaved changes on this bill. If you leave now they will be lost."
        confirmLabel="Leave page"
        cancelLabel="Stay on this page"
        tone="danger"
        onCancel={() => blocker.reset()}
        onConfirm={() => blocker.proceed()}
      />
    </div>
  );
}
