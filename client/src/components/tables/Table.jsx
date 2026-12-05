import Skeleton from '../common/Skeleton.jsx';
import EmptyState from '../common/EmptyState.jsx';

/**
 * columns: [{ key, header, render?(row), align?: 'right', actions?: true }]
 * On phones each row becomes a labelled card; from 720px it is a normal table.
 * onRowClick(row) makes the whole row clickable (keep a real link/button inside for keyboard users).
 */
export default function Table({ columns, rows, rowKey = 'id', caption, loading = false, empty, onRowClick }) {
  if (!loading && rows.length === 0) {
    return (
      <div className="table-wrap">
        {empty ?? <EmptyState title="Nothing to show" description="There are no records yet." />}
      </div>
    );
  }
  const cellClass = (c) => [c.align === 'right' && 'table__cell--right', c.actions && 'table__cell--actions'].filter(Boolean).join(' ') || undefined;

  return (
    <div className="table-wrap">
      <table className="table" role="table" aria-busy={loading || undefined}>
        {caption && <caption className="visually-hidden">{caption}</caption>}
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((c) => (
              <th key={c.key} role="columnheader" scope="col" className={cellClass(c)}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {loading
            ? Array.from({ length: 4 }, (_, i) => (
                <tr key={`sk-${i}`} role="row">
                  {columns.map((c) => (
                    <td key={c.key} role="cell" data-label={c.header} className={cellClass(c)}><Skeleton width="70%" /></td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <tr
                  key={row[rowKey]}
                  role="row"
                  className={onRowClick ? 'table__row--clickable' : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((c) => (
                    <td key={c.key} role="cell" data-label={c.header} className={cellClass(c)}>
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
