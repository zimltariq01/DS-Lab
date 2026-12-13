import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Grid, datasetScale, niceTicks, useDrag, SvgTip, svgPoint } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { lerpLine, linearFit, mean, mse, predict, rSquared, round, sig, sse } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';
import { aqi, cricket, houses, petrol, study, toPoints } from '../data/datasets/index.js';

const spring = { type: 'spring', stiffness: 170, damping: 22 };
const OUTLIER_ID = 99;

// Which illustrative dataset each lesson uses, plus lines written in a 0..10 "box"
// (so the same teaching shape works whatever the units).
const CONFIG = {
  line: { ds: houses, manualBox: { m: 0.2, b: 4.5 } },
  error: { ds: study, manualBox: { m: 0.25, b: 5.5 } },
  least: { ds: petrol, badBox: { m: -0.15, b: 6.2 } },
  outlier: { ds: cricket, outlier: { x: 54, y: 10 } },
  r2: { ds: aqi },
};

// Convert a line from box units (0..10 on both axes) into the dataset's units.
export function fromBox(lb, s) {
  const xr = s.xMax - s.xMin;
  const yr = s.yMax - s.yMin;
  const m = lb.m * (yr / xr);
  return { m, b: s.yMin + (yr / 10) * lb.b - m * s.xMin };
}

function Line({ s, line, stroke = 'var(--accent)', width = 3.5, dash, opacity = 1 }) {
  return (
    <motion.line
      initial={false}
      animate={{ x1: s.sx(s.xMin), y1: s.sy(predict(line, s.xMin)), x2: s.sx(s.xMax), y2: s.sy(predict(line, s.xMax)), opacity }}
      transition={spring}
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeDasharray={dash}
    />
  );
}

function Residual({ s, p, line, squares, highlight, color = 'var(--accent)' }) {
  const yh = predict(line, p.x);
  const top = Math.max(p.y, yh);
  const side = Math.abs(s.sy(p.y) - s.sy(yh)); // a true square in pixels
  return (
    <g>
      {squares && (
        <motion.rect
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, x: s.sx(p.x), y: s.sy(top), width: side, height: side }}
          transition={spring}
          fill={color}
          fillOpacity={highlight ? 0.28 : 0.13}
          stroke={color}
          strokeOpacity={0.5}
        />
      )}
      <motion.line
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, x1: s.sx(p.x), x2: s.sx(p.x), y1: s.sy(p.y), y2: s.sy(yh) }}
        transition={spring}
        stroke={color}
        strokeWidth={highlight ? 3 : 2}
        strokeDasharray={highlight ? undefined : '4 3'}
      />
    </g>
  );
}

function Point({ s, p, drag, big, color = 'var(--ink)', ring, onHover, onRemove, hot }) {
  return (
    <g
      className="drag"
      onPointerDown={drag.start(p.id)}
      onPointerEnter={() => onHover?.(p.id)}
      onPointerLeave={() => onHover?.(null)}
      onDoubleClick={() => onRemove?.(p.id)}
    >
      {hot && <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={14} fill={color} opacity="0.15" />}
      <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={18} fill="transparent" />
      {ring && <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={13} fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="3 3" />}
      <circle cx={s.sx(p.x)} cy={s.sy(p.y) + 2} r={big ? 8 : 7} fill="black" opacity="0.12" />
      <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={big ? 8 : 7} fill={color} stroke="var(--card)" strokeWidth="2.5" />
    </g>
  );
}

/*
  variant:
   line     what a line fit is (slope and intercept sliders)   · house prices
   error    residuals and squared error                       · study hours vs marks
   least    least squares finds the best line                 · petrol vs bus fare
   outlier  one far-away point drags the line                 · T20 innings
   r2       how good is the fit (R²)                          · air quality vs temperature
*/
export default function Regression({ variant = 'line', step = 0 }) {
  const { tx, L } = useLang();
  const cfg = CONFIG[variant];
  const ds = cfg.ds;
  const s = useMemo(() => datasetScale(ds), [ds]);
  const initial = useMemo(() => toPoints(ds), [ds]);
  const initialManual = useMemo(() => fromBox(cfg.manualBox ?? { m: 0.2, b: 4.5 }, s), [cfg, s]);
  const initialOutlier = { id: OUTLIER_ID, ...(cfg.outlier ?? { x: s.xMin + (s.xMax - s.xMin) * 0.84, y: s.yMin + (s.yMax - s.yMin) * 0.09 }) };
  const [points, setPoints] = useState(initial);
  const [manual, setManual] = useState(initialManual);
  const [outlier, setOutlier] = useState(initialOutlier);
  const [hover, setHover] = useState(null);
  const nextId = useRef(100);
  const svgRef = useRef(null);
  const xr = s.xMax - s.xMin;
  const yr = s.yMax - s.yMin;
  const xName = L(ds.x.label);
  const yName = L(ds.y.label);

  const drag = useDrag(svgRef, s, (id, pos) => {
    if (id === OUTLIER_ID) setOutlier((o) => ({ ...o, ...pos }));
    else setPoints((ps) => ps.map((p) => (p.id === id ? { ...p, ...pos } : p)));
  });
  const addPoint = (e) => {
    if (drag.isDragging() || points.length >= 24) return;
    const v = svgPoint(svgRef.current, e);
    const x = s.ix(v.x);
    const y = s.iy(v.y);
    if (x < s.xMin || x > s.xMax || y < s.yMin || y > s.yMax) return;
    setPoints((ps) => [...ps, { id: nextId.current++, x: sig(x), y: sig(y) }]);
  };
  const removePoint = (id) => {
    if (id === OUTLIER_ID) return;
    setPoints((ps) => (ps.length > 3 ? ps.filter((p) => p.id !== id) : ps));
    setHover(null);
  };

  const withOutlier = variant === 'outlier' && step >= 1;
  const data = withOutlier ? [...points, outlier] : points;
  const best = linearFit(data);
  const clean = linearFit(points);
  const bad = cfg.badBox ? fromBox(cfg.badBox, s) : null;

  // Which line the learner sees, per lesson + step.
  let shown = best;
  if (variant === 'line') shown = step >= 1 ? manual : null;
  if (variant === 'error') shown = manual;
  if (variant === 'least') shown = step === 0 ? bad : step >= 4 ? best : lerpLine(bad, best, [0, 0.35, 0.7, 0.92][step]);
  if (variant === 'outlier') shown = step >= 2 ? best : clean;
  const meanY = mean(data.map((p) => p.y));
  const meanLine = { m: 0, b: meanY };
  if (variant === 'r2') shown = step === 0 || step === 1 ? meanLine : best;

  const showRes = (variant === 'error' && step >= 1) || (variant === 'least' && step >= 1) || (variant === 'outlier' && step >= 3) || variant === 'r2';
  const oneRes = variant === 'error' && step === 1;
  const showSquares =
    (variant === 'error' && step >= 3) ||
    (variant === 'least' && step >= 2) ||
    (variant === 'outlier' && step >= 3) ||
    (variant === 'r2' && step !== 0 && step !== 2);
  const focusId = initial[Math.floor(initial.length / 2) + 1]?.id;
  const focus = data.find((p) => p.id === focusId);
  const lineStr = (l) => `y = ${sig(l.m)}x ${l.b < 0 ? '−' : '+'} ${sig(Math.abs(l.b))}`;

  const readouts = [];
  if (variant === 'line') {
    readouts.push({ label: 'slope m', value: sig(manual.m) }, { label: 'intercept b', value: sig(manual.b) });
    if (step >= 4)
      readouts.push(
        { label: tx('your error (MSE)', 'aap ka error (MSE)'), value: sig(mse(data, manual)), hl: true },
        { label: tx('best MSE', 'behtareen MSE'), value: sig(mse(data, best)) }
      );
  }
  if (variant === 'error') {
    readouts.push({ label: 'line', value: lineStr(manual) });
    if (step >= 2) readouts.push({ label: tx('sum of errors²', 'errors² ka jama'), value: sig(sse(data, manual)) });
    if (step >= 4) readouts.push({ label: 'MSE', value: sig(mse(data, manual)), hl: true });
  }
  if (variant === 'least') {
    readouts.push({ label: 'line', value: lineStr(shown) }, { label: 'MSE', value: sig(mse(data, shown)), hl: true });
  }
  if (variant === 'outlier') {
    readouts.push({ label: tx('slope (clean data)', 'slope (saaf data)'), value: sig(clean.m) });
    if (step >= 2) readouts.push({ label: tx('slope (with outlier)', 'slope (outlier ke saath)'), value: sig(best.m), hl: true });
    if (step >= 3) {
      const r = outlier.y - predict(best, outlier.x);
      readouts.push({ label: tx("outlier's share of error", 'error mein outlier ka hissa'), value: Math.round(((r * r) / sse(data, best)) * 100) + '%' });
    }
  }
  if (variant === 'r2') {
    readouts.push({ label: tx('total error (mean line)', 'kul error (mean line)'), value: sig(sse(data, meanLine)) });
    if (step >= 2) readouts.push({ label: tx('error left (best line)', 'bacha error (behtareen line)'), value: sig(sse(data, best)) });
    if (step >= 3) readouts.push({ label: 'R²', value: round(rSquared(data, best), 3), hl: true });
  }

  // "Show the maths" rows with the current numbers plugged in.
  const mathsRows = [];
  if (variant === 'line') {
    const x0 = data[Math.floor(data.length / 2)].x;
    mathsRows.push(
      { label: tx('the line', 'line'), f: 'ŷ = m·x + b' },
      {
        label: tx(`prediction at ${xName} = ${x0}`, `${xName} = ${x0} par prediction`),
        f: `${sig(manual.m)} × ${x0} + ${sig(manual.b)}`,
        v: sig(predict(manual, x0)),
      },
      { label: tx('best-fit slope (least squares)', 'behtareen slope (least squares)'), f: 'm* = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²', v: sig(best.m) }
    );
  }
  if (variant === 'error') {
    if (focus) {
      const yh = predict(manual, focus.x);
      mathsRows.push({ label: tx('one residual', 'ek residual'), f: `r = y − ŷ = ${sig(focus.y)} − ${sig(yh)}`, v: sig(focus.y - yh) });
      mathsRows.push({ label: tx('its square', 'us ka square'), f: `r² = (${sig(focus.y - yh)})²`, v: sig((focus.y - yh) ** 2) });
    }
    mathsRows.push({ label: 'MSE', f: `(1/n) Σ rᵢ² = ${sig(sse(data, manual))} / ${data.length}`, v: sig(mse(data, manual)) });
  }
  if (variant === 'least' || variant === 'outlier') {
    const mx = mean(data.map((p) => p.x));
    const my = mean(data.map((p) => p.y));
    const num = data.reduce((acc, p) => acc + (p.x - mx) * (p.y - my), 0);
    const den = data.reduce((acc, p) => acc + (p.x - mx) ** 2, 0);
    mathsRows.push(
      { label: tx('means', 'means'), f: `x̄ = ${sig(mx)},  ȳ = ${sig(my)}` },
      { label: 'slope', f: `m = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)² = ${sig(num)} / ${sig(den)}`, v: sig(best.m) },
      { label: 'intercept', f: `b = ȳ − m·x̄ = ${sig(my)} − ${sig(best.m)}·${sig(mx)}`, v: sig(best.b) },
      { label: 'MSE', f: '(1/n) Σ (y − ŷ)²', v: sig(mse(data, shown)) }
    );
  }
  if (variant === 'r2') {
    const sst = sse(data, meanLine);
    const e = sse(data, best);
    mathsRows.push(
      { label: tx('total variation', 'kul variation'), f: `SST = Σ (y − ȳ)², ȳ = ${sig(meanY)}`, v: sig(sst) },
      { label: tx('error left', 'bacha error'), f: 'SSE = Σ (y − ŷ)²', v: sig(e) },
      { label: 'R²', f: `1 − SSE / SST = 1 − ${sig(e)} / ${sig(sst)}`, v: round(1 - e / sst, 3) }
    );
  }

  const reset = () => {
    setPoints(initial);
    setOutlier(initialOutlier);
    setManual(initialManual);
  };

  // Slope triangle: a "nice" run in data units, starting a quarter of the way in.
  const tk = niceTicks(s.xMin, s.xMax, 6);
  const run = tk[1] - tk[0];
  const tx0 = s.xMin + xr * 0.25;
  const k = yr / xr;

  return (
    <>
      <Stage
        dataset={ds}
        label={
          variant === 'r2' && step <= 1
            ? tx('baseline: predict the mean', 'baseline: mean predict karein')
            : tx('drag a point · click to add · double-click to remove', 'point drag karein · click se daalein · double-click se hatayein')
        }
      >
        <svg
          ref={svgRef}
          className="diagram"
          viewBox={`0 0 ${s.w} ${s.h}`}
          onPointerMove={drag.move}
          onPointerUp={drag.end}
          onPointerLeave={drag.end}
          role="img"
          aria-label={tx(
            `Scatter plot of ${yName} against ${xName} with a fitted line`,
            `${xName} ke muqablay mein ${yName} ka scatter plot, fit ki gayi line ke saath`
          )}
        >
          <Grid s={s} xLabel={xName} yLabel={yName} />
          <rect
            x={s.sx(s.xMin)}
            y={s.sy(s.yMax)}
            width={s.sx(s.xMax) - s.sx(s.xMin)}
            height={s.sy(s.yMin) - s.sy(s.yMax)}
            fill="transparent"
            onClick={addPoint}
            style={{ cursor: 'crosshair' }}
          />
          <defs>
            <clipPath id={`reg-clip-${variant}`}>
              <rect x={s.sx(s.xMin)} y={s.sy(s.yMax)} width={s.sx(s.xMax) - s.sx(s.xMin)} height={s.sy(s.yMin) - s.sy(s.yMax)} />
            </clipPath>
          </defs>

          <g clipPath={`url(#reg-clip-${variant})`} pointerEvents="none">
            {variant === 'outlier' && step >= 2 && <Line s={s} line={clean} stroke="var(--ink-3)" width={2} dash="6 5" />}
            {variant === 'line' && step >= 4 && <Line s={s} line={best} stroke="var(--ink-3)" width={2} dash="6 5" />}

            {showRes &&
              data.map((p) =>
                oneRes && p.id !== focusId ? null : (
                  <Residual
                    key={'r' + p.id}
                    s={s}
                    p={p}
                    line={shown}
                    squares={showSquares}
                    highlight={oneRes || (variant === 'outlier' && p.id === OUTLIER_ID)}
                    color={variant === 'r2' && step <= 1 ? 'var(--c2)' : 'var(--accent)'}
                  />
                )
              )}

            {shown && <Line s={s} line={shown} stroke={variant === 'r2' && step <= 1 ? 'var(--c2)' : 'var(--accent)'} />}
          </g>

          {/* slope triangle and intercept marker */}
          <AnimatePresence>
            {variant === 'line' && step === 2 && (
              <motion.g key="tri" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} pointerEvents="none">
                <path
                  d={`M${s.sx(tx0)},${s.sy(predict(manual, tx0))} H${s.sx(tx0 + run)} V${s.sy(predict(manual, tx0 + run))}`}
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text x={s.sx(tx0 + run / 2)} y={s.sy(predict(manual, tx0)) + (manual.m >= 0 ? 16 : -8)} textAnchor="middle" className="mono" fontSize="12">
                  run = {run}
                </text>
                <text x={s.sx(tx0 + run) + 6} y={(s.sy(predict(manual, tx0)) + s.sy(predict(manual, tx0 + run))) / 2} className="mono" fontSize="12">
                  rise = {sig(manual.m * run)}
                </text>
              </motion.g>
            )}
            {variant === 'line' && step === 3 && s.xMin <= 0 && (
              <motion.g key="int" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} pointerEvents="none">
                <circle cx={s.sx(0)} cy={s.sy(manual.b)} r="9" fill="var(--accent)" opacity="0.25" />
                <circle cx={s.sx(0)} cy={s.sy(manual.b)} r="5" fill="var(--accent)" />
                <text x={s.sx(0) + 14} y={s.sy(manual.b) - 10} className="mono" fontSize="12">
                  b = {sig(manual.b)}
                </text>
              </motion.g>
            )}
          </AnimatePresence>

          {points.map((p) => (
            <Point key={p.id} s={s} p={p} drag={drag} ring={oneRes && p.id === focusId} onHover={setHover} onRemove={removePoint} hot={hover === p.id} />
          ))}
          <AnimatePresence>
            {withOutlier && (
              <motion.g
                key="out"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                style={{ originX: '50%', originY: '50%' }}
              >
                <Point s={s} p={outlier} drag={drag} big color="var(--accent)" ring onHover={setHover} />
                <text x={s.sx(outlier.x)} y={s.sy(outlier.y) - 18} textAnchor="middle" fontSize="12" fontWeight="700" style={{ fill: 'var(--accent-text)' }}>
                  outlier
                </text>
              </motion.g>
            )}
          </AnimatePresence>

          {variant === 'least' && step >= 4 && (
            <motion.text
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              x={s.sx(s.xMax) - 8}
              y={s.sy(s.yMax) + 16}
              textAnchor="end"
              fontSize="13"
              fontWeight="700"
              style={{ fill: 'var(--accent-text)' }}
            >
              {tx('best fit ✓', 'behtareen fit ✓')}
            </motion.text>
          )}
          {(() => {
            const hp = hover == null ? null : data.find((p) => p.id === hover);
            if (!hp || !shown) return null;
            const yh = predict(shown, hp.x);
            return (
              <SvgTip
                x={s.sx(hp.x)}
                y={s.sy(hp.y)}
                w={s.w}
                lines={[
                  `${xName} ${sig(hp.x)}, ${yName} ${sig(hp.y)}`,
                  tx(`predicted ŷ = ${sig(yh)}`, `prediction ŷ = ${sig(yh)}`),
                  `error ${sig(hp.y - yh)}, ${tx('squared', 'square')} ${sig((hp.y - yh) ** 2)}`,
                ]}
              />
            );
          })()}
        </svg>
        <Readouts items={readouts} />
      </Stage>
      <Maths rows={mathsRows} />

      <TryIt
        title={
          {
            line: tx('Fit the line by hand', 'Line haath se fit karein'),
            error: tx('Drag the points, watch the error', 'Points drag karein, error dekhein'),
            least: tx('Break the best fit (you can’t)', 'Behtareen fit torein (nahi tootega)'),
            outlier: tx('Drag the outlier around', 'Outlier ko idhar udhar le jayen'),
            r2: tx('Make R² go up and down', 'R² ko upar neeche karein'),
          }[variant]
        }
        hint={
          {
            line: tx(
              'Move the sliders until the line runs through the middle of the dots. On the last step, compare your error with the best possible line.',
              'Sliders hilayein jab tak line dots ke beech se na guzre. Aakhri step par apna error behtareen line se milayein.'
            ),
            error: tx(
              'Pull a point far from the line. Its square grows fast, because the error is squared.',
              'Ek point ko line se door kheenchein. Us ka square tezi se barhta hai, kyunke error square hota hai.'
            ),
            least: tx(
              'Drag any point. On the last step, the line re-solves itself instantly using the least-squares formula.',
              'Koi bhi point drag karein. Aakhri step par line least-squares formula se foran khud dobara hal hoti hai.'
            ),
            outlier: tx(
              'This innings (many balls, very few runs) is the outlier. Move it close to the others and watch the line straighten. Then pull it far away again.',
              'Yeh innings (bohat balls, bohat kam runs) outlier hai. Isay baqi ke qareeb le jayen aur line seedhi hoti dekhein. Phir door kheench dein.'
            ),
            r2: tx(
              'Line the points up for R² near 1. Scatter them randomly and R² falls towards 0.',
              'Points ko line mein lagayein to R² 1 ke qareeb. Bikher dein to R² 0 ki taraf girta hai.'
            ),
          }[variant]
        }
      >
        {(variant === 'line' || variant === 'error') && (
          <>
            <Slider
              label="slope m"
              min={round(-k, 3)}
              max={round(1.5 * k, 3)}
              step={k / 200}
              value={manual.m}
              onChange={(m) => setManual((v) => ({ ...v, m }))}
              format={(v) => sig(v)}
            />
            <Slider
              label="intercept b"
              min={round(s.yMin - 0.5 * yr, 2)}
              max={s.yMax}
              step={yr / 400}
              value={manual.b}
              onChange={(b) => setManual((v) => ({ ...v, b }))}
              format={(v) => sig(v)}
            />
          </>
        )}
        <div className="btn-row">
          {(variant === 'line' || variant === 'error') && (
            <button className="btn sm" onClick={() => setManual({ m: best.m, b: best.b })}>
              {tx('Snap to best fit', 'Behtareen fit par le jayen')}
            </button>
          )}
          <button className="btn sm ghost" onClick={reset}>
            {tx('Reset points', 'Points reset karein')}
          </button>
        </div>
      </TryIt>
    </>
  );
}
