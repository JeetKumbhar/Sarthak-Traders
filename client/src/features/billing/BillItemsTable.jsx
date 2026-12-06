import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Table from '../../components/tables/Table.jsx';
import { lineAmount } from './createBill.js';
import { formatINR } from '../../lib/money.js';

function CellInput({ id, label, value, error, onChange, onBlur, onEnter, prefix }) {
  const errorId = `${id}-error`;
  return (
    <div className="cell">
      <div className={`input-wrap input-wrap--cell${error ? ' input-wrap--error' : ''}`}>
        {prefix && <span className="input-prefix" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          className="input input--cell"
          inputMode="decimal"
          autoComplete="off"
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); } }}
        />
      </div>
      {error && <p id={errorId} className="field__error" role="alert">{error}</p>}
    </div>
  );
}

/** Editable items. Enter in a quantity box returns to product search for fast counter entry. */
export default function BillItemsTable({ lines, errors, shown, onChange, onTouch, onRemove, onEnterQty }) {
  const err = (key, field) => (shown(`${key}.${field}`) ? errors[key]?.[field] : undefined);
  const columns = [
    { key: 'name', header: 'Product', render: (l) => <strong>{l.name}</strong> },
    {
      key: 'qty', header: 'Qty', align: 'right',
      render: (l) => (
        <CellInput id={`qty-${l.key}`} label={`Quantity for ${l.name}`} value={l.qtyText} error={err(l.key, 'qty')}
          onChange={(v) => onChange(l.key, 'qtyText', v)} onBlur={() => onTouch(`${l.key}.qty`)} onEnter={onEnterQty} />
      ),
    },
    { key: 'unit', header: 'Unit' },
    {
      key: 'rate', header: 'Rate', align: 'right',
      render: (l) => (
        <CellInput id={`rate-${l.key}`} label={`Rate for ${l.name}`} prefix="₹" value={l.rateText} error={err(l.key, 'rate')}
          onChange={(v) => onChange(l.key, 'rateText', v)} onBlur={() => onTouch(`${l.key}.rate`)} onEnter={onEnterQty} />
      ),
    },
    { key: 'amount', header: 'Amount', align: 'right', render: (l) => { const a = lineAmount(l); return a === null ? '—' : formatINR(a); } },
    {
      key: 'actions', header: 'Actions', actions: true,
      render: (l) => <Button size="sm" variant="tertiary" aria-label={`Remove ${l.name}`} onClick={() => onRemove(l.key)}>Remove</Button>,
    },
  ];
  return (
    <Table
      columns={columns}
      rows={lines.map((l) => ({ ...l, id: l.key }))}
      caption="Items on this bill"
      empty={<EmptyState icon="products" title="No items yet" description="Search for a product above and add it to this bill." />}
    />
  );
}
