import { getPageItems } from '../../lib/pagination.js';
import Icon from './Icon.jsx';

export default function Pagination({ page, pageCount, onPageChange, total, pageSize }) {
  if (pageCount < 1) return null;
  const summary =
    total != null && pageSize
      ? `Showing ${Math.min((page - 1) * pageSize + 1, total)}–${Math.min(page * pageSize, total)} of ${total}`
      : `Page ${page} of ${pageCount}`;

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination__summary">{summary}</p>
      <div className="pagination__controls">
        <button type="button" className="page-btn" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <Icon name="chevron-left" size={18} />
        </button>
        <span className="pagination__compact">Page {page} of {pageCount}</span>
        <div className="pagination__pages">
          {getPageItems(page, pageCount).map((item, i) =>
            item === 'gap' ? (
              <span key={`gap-${i}`} className="pagination__gap" aria-hidden="true">…</span>
            ) : (
              <button
                key={item}
                type="button"
                className="page-btn"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            ),
          )}
        </div>
        <button type="button" className="page-btn" aria-label="Next page" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          <Icon name="chevron-right" size={18} />
        </button>
      </div>
    </nav>
  );
}
