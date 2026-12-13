// Small pieces shared by Break It, Beat the Machine and Common Mistakes.
import { H, W } from '../components/Plot.jsx';

// A probability map: f(x, y) -> p in [0, 1], drawn as faint coloured cells.
export function ProbMap({ s, f, nx = 30, ny = 22, cols = ['var(--accent)', 'var(--c2)'] }) {
  const cw = (s.sx(s.xMax) - s.sx(s.xMin)) / nx;
  const ch = (s.sy(s.yMin) - s.sy(s.yMax)) / ny;
  const cells = [];
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const x = s.xMin + ((i + 0.5) / nx) * (s.xMax - s.xMin);
      const y = s.yMin + ((j + 0.5) / ny) * (s.yMax - s.yMin);
      const p = f(x, y);
      cells.push(
        <rect
          key={i + '-' + j}
          x={s.sx(s.xMin) + i * cw}
          y={s.sy(s.yMin) - (j + 1) * ch}
          width={cw + 0.5}
          height={ch + 0.5}
          fill={p >= 0.5 ? cols[1] : cols[0]}
          opacity={0.06 + Math.abs(p - 0.5) * 0.36}
        />
      );
    }
  }
  return <g pointerEvents="none">{cells}</g>;
}

// A tiny line chart in SVG (no Chart.js), for loss histories.
export function Sparkline({ ys, w = 220, h = 60, label }) {
  if (!ys?.length) return null;
  const finite = ys.map((v) => (Number.isFinite(v) ? v : 10));
  const hi = Math.max(...finite, 1e-9);
  const pts = finite.map((v, i) => `${(i / Math.max(1, finite.length - 1)) * (w - 8) + 4},${h - 6 - (Math.min(v, hi) / hi) * (h - 14)}`).join(' ');
  return (
    <svg className="sparkline" viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label={label}>
      <line x1="4" x2={w - 4} y1={h - 6} y2={h - 6} stroke="var(--line-2)" />
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

// A pair of bars to compare two numbers (e.g. train vs test error).
export function Bars({ items, max, format = (v) => v }) {
  const top = max ?? Math.max(...items.map((i) => i.value), 1e-9);
  return (
    <div className="bars">
      {items.map((it) => (
        <div className="bar-row" key={it.label}>
          <span className="bar-label">{it.label}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `${Math.min(100, (it.value / top) * 100)}%`, background: it.color ?? 'var(--accent)' }} />
          </span>
          <span className="bar-val mono">{format(it.value)}</span>
        </div>
      ))}
    </div>
  );
}

export const VIEW = `0 0 ${W} ${H}`;

// Small, friendly status pill.
export function Status({ ok, children }) {
  return <div className={'arena-status' + (ok ? ' ok' : '')}>{children}</div>;
}

// Two-column layout: the interactive stage on the left, controls on the right.
export function Arena({ stage, side }) {
  return (
    <div className="arena">
      <div className="arena-main">{stage}</div>
      <div className="arena-side card">{side}</div>
    </div>
  );
}
