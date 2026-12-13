import { useCallback, useRef } from 'react';
import { clamp } from '../lib/math.js';

export const W = 440;
export const H = 330;
const PAD = { l: 34, r: 14, t: 32, b: 30 };

// Scales from a data box to SVG pixels. Default box is 0..10 × 0..10.
export function makeScale(xMax = 10, yMax = 10, w = W, h = H, pad = PAD, xMin = 0, yMin = 0) {
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const sx = (x) => pad.l + ((x - xMin) / (xMax - xMin)) * iw;
  const sy = (y) => h - pad.b - ((y - yMin) / (yMax - yMin)) * ih;
  const ix = (px) => xMin + ((px - pad.l) / iw) * (xMax - xMin);
  const iy = (py) => yMin + ((h - pad.b - py) / ih) * (yMax - yMin);
  return { sx, sy, ix, iy, w, h, pad, xMin, xMax, yMin, yMax };
}

// Scale for a dataset's axes ({ x: { min, max }, y: { min, max } }), with a wider left pad for labels.
export function datasetScale(ds, xAxis = ds.x, yAxis = ds.y) {
  return makeScale(xAxis.max, yAxis.max, W, H, { l: 42, r: 14, t: 32, b: 30 }, xAxis.min, yAxis.min);
}

// About `count` round tick values between lo and hi (1, 2, 2.5 or 5 × 10ⁿ apart).
export function niceTicks(lo, hi, count = 5) {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const stepSize = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((st) => st >= raw) ?? 10 * mag;
  const out = [];
  for (let v = Math.ceil(lo / stepSize) * stepSize; v <= hi + 1e-9; v += stepSize) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

export function Grid({ s, ticks = 5, xLabel, yLabel }) {
  const xs = niceTicks(s.xMin, s.xMax, ticks);
  const ys = niceTicks(s.yMin, s.yMax, ticks);
  return (
    <g>
      {xs.map((x) => (
        <line key={'gx' + x} className="grid" x1={s.sx(x)} x2={s.sx(x)} y1={s.sy(s.yMin)} y2={s.sy(s.yMax)} strokeDasharray="2 4" />
      ))}
      {ys.map((y) => (
        <line key={'gy' + y} className="grid" x1={s.sx(s.xMin)} x2={s.sx(s.xMax)} y1={s.sy(y)} y2={s.sy(y)} strokeDasharray="2 4" />
      ))}
      <line className="axis" x1={s.sx(s.xMin)} x2={s.sx(s.xMax)} y1={s.sy(s.yMin)} y2={s.sy(s.yMin)} strokeWidth="1.5" />
      <line className="axis" x1={s.sx(s.xMin)} x2={s.sx(s.xMin)} y1={s.sy(s.yMin)} y2={s.sy(s.yMax)} strokeWidth="1.5" />
      {xs.map((x) => (
        <text key={'tx' + x} className="lbl" x={s.sx(x)} y={s.sy(s.yMin) + 16} textAnchor="middle">
          {x}
        </text>
      ))}
      {ys.map((y) => (
        <text key={'ty' + y} className="lbl" x={s.sx(s.xMin) - 8} y={s.sy(y) + 4} textAnchor="end">
          {y}
        </text>
      ))}
      {xLabel && (
        <text className="lbl" x={s.sx(s.xMax)} y={s.sy(s.yMin) - 6} textAnchor="end">
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text className="lbl" x={s.sx(s.xMin) + 6} y={s.sy(s.yMax) + 10}>
          {yLabel}
        </text>
      )}
    </g>
  );
}

// Turn a pointer event into data coordinates and keep it inside the box.
export function useDrag(svgRef, s, onMove) {
  const dragging = useRef(null);
  const toData = useCallback(
    (e) => {
      const svg = svgRef.current;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const ex = (s.xMax - s.xMin) * 0.02;
      const ey = (s.yMax - s.yMin) * 0.02;
      return { x: clamp(s.ix(p.x), s.xMin + ex, s.xMax - ex), y: clamp(s.iy(p.y), s.yMin + ey, s.yMax - ey) };
    },
    [svgRef, s]
  );
  const start = (id) => (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragging.current = id;
  };
  const move = (e) => {
    if (dragging.current == null) return;
    onMove(dragging.current, toData(e));
  };
  const end = () => {
    dragging.current = null;
  };
  return { start, move, end, isDragging: () => dragging.current != null };
}

// A small tooltip drawn inside an SVG. lines: array of strings.
export function SvgTip({ x, y, lines, w: vw = 440 }) {
  if (!lines?.length) return null;
  const w = Math.max(...lines.map((l) => String(l).length)) * 7.2 + 22;
  const h = lines.length * 16 + 12;
  const left = x + 14 + w > vw ? x - 14 - w : x + 14;
  const top = Math.max(4, y - h - 8);
  return (
    <g pointerEvents="none" style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.18))' }}>
      <rect x={left} y={top} width={w} height={h} rx="9" fill="var(--ink)" />
      {lines.map((l, i) => (
        <text key={i} x={left + 10} y={top + 19 + i * 16} fontSize="11.5" className="mono" style={{ fill: 'var(--bg)', fontWeight: i === 0 ? 700 : 400 }}>
          {l}
        </text>
      ))}
    </g>
  );
}

// Convert a pointer event to SVG viewBox coordinates.
export function svgPoint(svg, e) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
