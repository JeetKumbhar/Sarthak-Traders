import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import SearchInput from '../../components/forms/SearchInput.jsx';
import { summarizeCustomer } from '../customers/customerStats.js';
import { formatMobile } from '../customers/customerValidation.js';
import { formatINR } from '../../lib/money.js';

export default function CustomerPicker({ customers, bills, selectedId, onSelect, onClear, onQuickAdd, error }) {
  const [query, setQuery] = useState('');
  const selected = customers.find((c) => c.id === selectedId);

  if (selected) {
    const { outstanding } = summarizeCustomer(selected.id, bills);
    return (
      <div className="customer-card">
        <div>
          <p className="customer-card__name">{selected.name}</p>
          {selected.mobile && <p>{formatMobile(selected.mobile)}</p>}
          {selected.address && <p className="muted">{selected.address}</p>}
          <p className={outstanding > 0 ? 'amount-due' : 'muted'}>
            {outstanding > 0 ? `Already owes ${formatINR(outstanding)}` : 'No balance due'}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onClear}>Change customer</Button>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const phoneLike = /^[\d\s+\-()]+$/.test(q);
  const digits = q.replace(/\D/g, '');
  const all = customers
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (phoneLike && digits && c.mobile.includes(digits)))
    .sort((a, b) => a.name.localeCompare(b.name));
  const matches = all.slice(0, 5);

  return (
    <div>
      <SearchInput label="Search customers" placeholder="Search customer by name or mobile…" value={query} onChange={setQuery} />
      {all.length > 5 && <p className="field__hint pick-hint">Showing 5 of {all.length}. Type a name or mobile number to find others.</p>}
      <ul className="pick-list" aria-label="Customers">
        {matches.map((c) => (
          <li key={c.id}>
            <button type="button" className="pick" aria-label={`Select ${c.name}`} onClick={() => onSelect(c.id)}>
              <span className="pick__main"><strong>{c.name}</strong><span className="pick__sub">{c.mobile ? formatMobile(c.mobile) : 'No mobile number'}</span></span>
            </button>
          </li>
        ))}
      </ul>
      {matches.length === 0 && <p className="muted">No customer found. Try another name, or add a new customer.</p>}
      <Button variant="secondary" size="sm" icon="plus" onClick={onQuickAdd}>Add new customer</Button>
      {error && <p className="field__error form-error" role="alert">{error}</p>}
    </div>
  );
}
