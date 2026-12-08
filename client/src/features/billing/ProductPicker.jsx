import { useState } from 'react';
import SearchInput from '../../components/forms/SearchInput.jsx';
import { formatINR } from '../../lib/money.js';

const LIMIT = 6;

/** products: active products only. Press Enter in the search box to add the first match. */
export default function ProductPicker({ products, onAdd, hasItems = false }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const all = products.filter((p) => !q || p.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
  const matches = all.slice(0, LIMIT);
  // With items already on the bill, keep the list out of the way until the user searches.
  const showList = Boolean(q) || !hasItems;

  function add(product) {
    onAdd(product);
    setQuery('');
  }

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target.type === 'search') {
          e.preventDefault();
          if (matches[0]) add(matches[0]);
        }
      }}
    >
      <SearchInput label="Search products" placeholder="Search products to add…" value={query} onChange={setQuery} />
      <p className="field__hint pick-hint">
        {q ? 'Press Enter to add the first match.' : hasItems ? 'Search for another product to add it.' : 'Type a name, or tap a product to add it.'}
        {showList && all.length > LIMIT && ` Showing ${LIMIT} of ${all.length}.`}
      </p>
      {showList && (
      <ul className="pick-list" aria-label="Products">
        {matches.map((p) => (
          <li key={p.id}>
            <button type="button" className="pick" aria-label={`Add ${p.name}`} onClick={() => add(p)}>
              <span className="pick__main"><strong>{p.name}</strong><span className="pick__sub">{p.category} · per {p.unit}</span></span>
              <span className="pick__rate">{formatINR(p.ratePaise)}</span>
            </button>
          </li>
        ))}
      </ul>
      )}
      {showList && matches.length === 0 && <p className="muted">No active product matches “{query.trim()}”.</p>}
    </div>
  );
}
