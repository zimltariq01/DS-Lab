// Beat the Machine: do it by hand, then compare with the optimal answer.
import { useMemo, useRef, useState } from 'react';
import { Grid, datasetScale, makeScale, useDrag } from '../components/Plot.jsx';
import { Readouts, Slider, Stage } from '../components/Controls.jsx';
import { houses, study, toPoints } from '../data/datasets/index.js';
import { useLang } from '../i18n/LangContext.jsx';
import { assign, inertia, kmeans, linearFit, logLoss, logistic, makeBlobs, mse, sig, trainLogistic } from '../lib/math.js';
import { Arena, ProbMap, VIEW } from './shared.jsx';

const KCOL = ['var(--c1)', 'var(--c2)', 'var(--c3)'];

/*
  Each game renders the stage and passes its live error and the machine's error
  to renderSide(you, machine). When `locked` is true it also draws the machine's answer.
*/

/* ---------- Line: drag two handles ---------- */
const HOUSES = toPoints(houses);
const BEST_LINE = linearFit(HOUSES);
const X1 = 3;
const X2 = 19;
function LineGame({ locked, renderSide }) {
  const { tx, L } = useLang();
  const s = datasetScale(houses);
  const ref = useRef(null);
  const [h, setH] = useState({ a: 4, b: 2 });
  const drag = useDrag(ref, s, (id, p) => !locked && setH((v) => ({ ...v, [id]: p.y })));
  const line = { m: (h.b - h.a) / (X2 - X1), b: h.a - ((h.b - h.a) / (X2 - X1)) * X1 };
  const you = mse(HOUSES, line);
  const machine = mse(HOUSES, BEST_LINE);
  const y = (l, x) => l.m * x + l.b;
  return (
    <Arena
      stage={
        <Stage dataset={houses} label={tx('drag the two round handles', 'do gol handles drag karein')}>
          <Readouts items={[{ label: 'MSE', value: sig(you), hl: true }]} />
          <svg
            ref={ref}
            className="diagram"
            viewBox={VIEW}
            onPointerMove={drag.move}
            onPointerUp={drag.end}
            onPointerLeave={drag.end}
            role="img"
            aria-label={tx('Fit a line by hand', 'Haath se line fit karein')}
          >
            <Grid s={s} xLabel={L(houses.x.label)} yLabel={L(houses.y.label)} />
            {HOUSES.map((p) => (
              <line
                key={'r' + p.id}
                x1={s.sx(p.x)}
                x2={s.sx(p.x)}
                y1={s.sy(p.y)}
                y2={s.sy(y(line, p.x))}
                stroke="var(--accent)"
                strokeOpacity="0.5"
                strokeDasharray="3 3"
              />
            ))}
            {locked && (
              <line
                x1={s.sx(0)}
                x2={s.sx(22)}
                y1={s.sy(y(BEST_LINE, 0))}
                y2={s.sy(y(BEST_LINE, 22))}
                stroke="var(--c2)"
                strokeWidth="3"
                strokeDasharray="8 5"
              />
            )}
            <line x1={s.sx(0)} x2={s.sx(22)} y1={s.sy(y(line, 0))} y2={s.sy(y(line, 22))} stroke="var(--accent)" strokeWidth="3" />
            {HOUSES.map((p) => (
              <circle key={p.id} cx={s.sx(p.x)} cy={s.sy(p.y)} r="6" fill="var(--ink)" />
            ))}
            {[
              ['a', X1],
              ['b', X2],
            ].map(([id, x]) => (
              <circle
                key={id}
                className="drag"
                cx={s.sx(x)}
                cy={s.sy(h[id])}
                r="11"
                fill="var(--card)"
                stroke="var(--accent)"
                strokeWidth="4"
                onPointerDown={drag.start(id)}
                tabIndex={0}
                aria-label={tx('line handle', 'line ka handle')}
                onKeyDown={(e) => {
                  if (locked) return;
                  const d = e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowDown' ? -0.1 : 0;
                  if (d) {
                    e.preventDefault();
                    e.stopPropagation();
                    setH((v) => ({ ...v, [id]: Math.max(0, Math.min(8, v[id] + d)) }));
                  }
                }}
              />
            ))}
          </svg>
        </Stage>
      }
      side={renderSide(you, machine)}
    />
  );
}

/* ---------- Centroids ---------- */
const BLOBS = makeBlobs(7).points;
const BEST_K = (() => {
  let best = null;
  for (let sd = 1; sd <= 15; sd++) {
    const h = kmeans(BLOBS, 3, sd);
    const v = inertia(BLOBS, h.labels, h.centroids);
    if (!best || v < best.v) best = { ...h, v };
  }
  return best;
})();
const s10 = makeScale(10, 10);
function CentroidGame({ locked, renderSide }) {
  const { tx } = useLang();
  const ref = useRef(null);
  const [cs, setCs] = useState([
    { x: 1.5, y: 9 },
    { x: 5, y: 9 },
    { x: 8.5, y: 9 },
  ]);
  const drag = useDrag(ref, s10, (i, p) => !locked && setCs((v) => v.map((c, j) => (j === i ? p : c))));
  const labels = assign(BLOBS, cs);
  const you = inertia(BLOBS, labels, cs);
  const machine = BEST_K.v;
  return (
    <Arena
      stage={
        <Stage label={tx('drag the diamonds', 'diamonds drag karein')}>
          <Readouts items={[{ label: 'inertia', value: sig(you), hl: true }]} />
          <svg
            ref={ref}
            className="diagram"
            viewBox={VIEW}
            onPointerMove={drag.move}
            onPointerUp={drag.end}
            onPointerLeave={drag.end}
            role="img"
            aria-label={tx('Place three centroids', 'Teen centroids rakhein')}
          >
            <Grid s={s10} />
            {BLOBS.map((p, i) => (
              <line
                key={'l' + i}
                x1={s10.sx(p.x)}
                y1={s10.sy(p.y)}
                x2={s10.sx(cs[labels[i]].x)}
                y2={s10.sy(cs[labels[i]].y)}
                stroke={KCOL[labels[i]]}
                strokeOpacity="0.25"
              />
            ))}
            {BLOBS.map((p, i) => (
              <circle key={i} cx={s10.sx(p.x)} cy={s10.sy(p.y)} r="5.5" fill={KCOL[labels[i]]} />
            ))}
            {locked &&
              BEST_K.centroids.map((c, i) => (
                <circle key={'m' + i} cx={s10.sx(c.x)} cy={s10.sy(c.y)} r="13" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 3" />
              ))}
            {cs.map((c, i) => (
              <rect
                key={'c' + i}
                className="drag"
                x={s10.sx(c.x) - 10}
                y={s10.sy(c.y) - 10}
                width="20"
                height="20"
                transform={`rotate(45 ${s10.sx(c.x)} ${s10.sy(c.y)})`}
                fill={KCOL[i]}
                stroke="var(--ink)"
                strokeWidth="2.5"
                onPointerDown={drag.start(i)}
              />
            ))}
          </svg>
        </Stage>
      }
      side={renderSide(you, machine)}
    />
  );
}

/* ---------- Weights of one neuron ---------- */
const norm = (h, a) => [h / 8, (a - 40) / 60];
const STUDY = study.rows.map((r) => ({ x: norm(r.hours, r.attendance), t: r.pass, raw: r }));
const BEST_W = trainLogistic(STUDY, { lr: 2, epochs: 20000 });
const sS = makeScale(8, 100, 440, 330, { l: 42, r: 14, t: 32, b: 30 }, 0, 40);
function boundaryPath(w, b) {
  // w1·(h/8) + w2·((a-40)/60) + b = 0  ->  a = 40 + 60·(-(b + w1·h/8) / w2)
  if (Math.abs(w[1]) < 1e-6) {
    const h = (-b / (w[0] || 1e-6)) * 8;
    return `M${sS.sx(h)},${sS.sy(40)} L${sS.sx(h)},${sS.sy(100)}`;
  }
  const a = (h) => 40 + 60 * (-(b + (w[0] * h) / 8) / w[1]);
  return `M${sS.sx(0)},${sS.sy(a(0))} L${sS.sx(8)},${sS.sy(a(8))}`;
}
function WeightsGame({ locked, renderSide }) {
  const { tx, L } = useLang();
  const [w1, setW1] = useState(2);
  const [w2, setW2] = useState(2);
  const [b, setB] = useState(-1);
  const you = logLoss([w1, w2], b, STUDY);
  const machine = logLoss(BEST_W.w, BEST_W.b, STUDY);
  const f = useMemo(() => (h, a) => logistic([w1, w2], b, norm(h, a)), [w1, w2, b]);
  return (
    <Arena
      stage={
        <Stage dataset={study} label={tx('teal = pass, orange = fail', 'teal = pass, orange = fail')}>
          <Readouts items={[{ label: 'log loss', value: sig(you), hl: true }]} />
          <svg className="diagram" viewBox={VIEW} role="img" aria-label={tx('Set a decision boundary by hand', 'Haath se decision boundary set karein')}>
            <defs>
              <clipPath id="beat-w">
                <rect x={sS.sx(0)} y={sS.sy(100)} width={sS.sx(8) - sS.sx(0)} height={sS.sy(40) - sS.sy(100)} />
              </clipPath>
            </defs>
            <ProbMap s={sS} f={f} nx={32} ny={22} />
            <Grid s={sS} xLabel={L(study.x.label)} yLabel={L(study.x2.label)} />
            <g clipPath="url(#beat-w)">
              {locked && <path d={boundaryPath(BEST_W.w, BEST_W.b)} stroke="var(--ink)" strokeWidth="2.5" strokeDasharray="8 5" />}
              <path d={boundaryPath([w1, w2], b)} stroke="var(--accent)" strokeWidth="3" />
            </g>
            {STUDY.map((d, i) => (
              <circle
                key={i}
                cx={sS.sx(d.raw.hours)}
                cy={sS.sy(d.raw.attendance)}
                r="6"
                fill={d.t ? 'var(--c2)' : 'var(--accent)'}
                stroke="var(--card)"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </Stage>
      }
      side={
        <>
          <Slider label={tx('w1 (hours)', 'w1 (ghantay)')} value={w1} min={-20} max={20} step={0.5} onChange={(v) => !locked && setW1(v)} />
          <Slider label={tx('w2 (attendance)', 'w2 (haazri)')} value={w2} min={-20} max={20} step={0.5} onChange={(v) => !locked && setW2(v)} />
          <Slider label="b" value={b} min={-20} max={20} step={0.5} onChange={(v) => !locked && setB(v)} />
          {renderSide(you, machine)}
        </>
      }
    />
  );
}

export const BEAT_COMPONENTS = { line: LineGame, centroids: CentroidGame, weights: WeightsGame };
