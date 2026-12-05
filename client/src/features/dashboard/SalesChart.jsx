import { formatCompactINR, formatINR } from '../../lib/money.js';

const W = 640;
const H = 260;
const M = { top: 14, right: 14, bottom: 30, left: 52 };

function niceMax(paise) {
  const rupees = Math.max(paise / 100, 1);
  const exp = 10 ** Math.floor(Math.log10(rupees));
  const f = rupees / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nice * exp * 100;
}

/** Responsive SVG area chart. A hidden table below gives screen readers the same numbers. */
export default function SalesChart({ points, summary }) {
  const max = niceMax(Math.max(...points.map((p) => p.value), 0));
  const innerW = W - M.left - M.right;
  const innerH = H - M.top - M.bottom;
  const x = (i) => M.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v) => M.top + innerH - (v / max) * innerH;
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${M.top + innerH} L${x(0).toFixed(1)},${M.top + innerH} Z`;
  const ticks = [0, 1, 2, 3, 4].map((t) => (max / 4) * t);
  const labelEvery = Math.max(1, Math.ceil(points.length / 5));
  const showDots = points.length <= 14;

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="chart__svg">
        {ticks.map((t) => (
          <g key={t}>
            <line className="chart__grid" x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} />
            <text className="chart__axis" x={M.left - 8} y={y(t) + 4} textAnchor="end">{formatCompactINR(t)}</text>
          </g>
        ))}
        <path className="chart__area" d={area} />
        <path className="chart__line" d={line} />
        {points.map((p, i) => (
          <g key={p.date}>
            {(showDots || i === points.length - 1) && (
              <circle className="chart__dot" cx={x(i)} cy={y(p.value)} r={i === points.length - 1 ? 5 : 3.5}>
                <title>{`${p.label}: ${formatINR(p.value)}`}</title>
              </circle>
            )}
            {(i % labelEvery === 0 || i === points.length - 1) && (i === points.length - 1 || points.length - 1 - i >= labelEvery) && (
              <text className="chart__axis" x={x(i)} y={H - 8} textAnchor="middle">{p.label}</text>
            )}
          </g>
        ))}
      </svg>
      <table className="visually-hidden">
        <caption>Daily sales</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Sales</th></tr></thead>
        <tbody>
          {points.map((p) => (<tr key={p.date}><td>{p.label}</td><td>{formatINR(p.value)}</td></tr>))}
        </tbody>
      </table>
    </div>
  );
}
