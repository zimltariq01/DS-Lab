import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid, makeScale, SvgTip, svgPoint, useDrag, W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import {
  classifyAccuracy,
  clamp,
  knnNeighbours,
  knnPredict,
  linearFit,
  logistic,
  logisticStep,
  logLoss,
  predict,
  round,
  sig,
  standardize,
  trainLogistic,
  trainTestSplit,
} from '../lib/math.js';
import { useFrame } from '../lib/useInterval.js';
import { useLang } from '../i18n/LangContext.jsx';
import { study } from '../data/datasets/index.js';

const PAD = { l: 42, r: 14, t: 32, b: 30 };
export const CLASS_COL = ['var(--accent)', 'var(--c2)']; // 0 = fail, 1 = pass
const spring = { type: 'spring', stiffness: 150, damping: 20 };

// 2D feature box: study hours (x) against attendance (y).
const s2 = makeScale(8, 100, W, H, PAD, 0, 40);
// Put both features on a 0..1 scale before measuring distance (see Common Mistakes).
export const norm = (h, a) => [h / 8, (a - 40) / 60];

function ClassDot({ s, x, y, t, r = 6.5, hollow, dim, onDown, onEnter, onLeave }) {
  return (
    <g onPointerDown={onDown} onPointerEnter={onEnter} onPointerLeave={onLeave} className={onDown ? 'drag' : undefined}>
      {onEnter && <circle cx={s.sx(x)} cy={s.sy(y)} r="12" fill="transparent" />}
      <circle
        cx={s.sx(x)}
        cy={s.sy(y)}
        r={r}
        fill={hollow ? 'var(--card)' : CLASS_COL[t]}
        stroke={hollow ? CLASS_COL[t] : 'var(--card)'}
        strokeWidth={hollow ? 2.5 : 2}
        opacity={dim ? 0.3 : 1}
      />
    </g>
  );
}

// Coloured background: each cell shows the predicted class (and confidence).
function MapCells({ s, f, nx = 32, ny = 22 }) {
  const cells = [];
  const cw = (s.sx(s.xMax) - s.sx(s.xMin)) / nx;
  const ch = (s.sy(s.yMin) - s.sy(s.yMax)) / ny;
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const x = s.xMin + ((i + 0.5) / nx) * (s.xMax - s.xMin);
      const y = s.yMin + ((j + 0.5) / ny) * (s.yMax - s.yMin);
      const p = f(x, y); // probability of class 1
      cells.push(
        <rect
          key={i + '-' + j}
          x={s.sx(s.xMin) + i * cw}
          y={s.sy(s.yMax) + (ny - 1 - j) * ch}
          width={cw + 0.4}
          height={ch + 0.4}
          fill={p >= 0.5 ? CLASS_COL[1] : CLASS_COL[0]}
          opacity={0.06 + Math.abs(p - 0.5) * 0.36}
        />
      );
    }
  }
  return <g pointerEvents="none">{cells}</g>;
}

function Legend({ tx, x = W - 150 }) {
  return (
    <g transform={`translate(${x}, 14)`} pointerEvents="none">
      <rect width="138" height="22" rx="11" fill="var(--card)" stroke="var(--line)" />
      <circle cx="14" cy="11" r="5" fill={CLASS_COL[1]} />
      <text x="24" y="15" fontSize="10.5" className="lbl">
        pass
      </text>
      <circle cx="68" cy="11" r="5" fill={CLASS_COL[0]} />
      <text x="78" y="15" fontSize="10.5" className="lbl">
        fail
      </text>
      <title>{tx('teal = pass (50+ marks), orange = fail', 'teal = pass (50+ marks), orange = fail')}</title>
    </g>
  );
}

/* ---------- 1. From a line to a probability (1 feature) ---------- */
const s1 = makeScale(8, 1.2, W, H, PAD, 0, -0.2);
const ONE_D = study.rows.map((r, i) => ({ id: i, x: [r.hours], t: r.pass }));
const BEST_1D = trainLogistic(ONE_D, { lr: 0.5, epochs: 4000 });

function SigmoidView({ step }) {
  const { tx, L } = useLang();
  const [w, setW] = useState(0.6);
  const [b, setB] = useState(-1.2);
  const [q, setQ] = useState(4.5);
  const line = linearFit(ONE_D.map((d) => ({ x: d.x[0], y: d.t })));
  const showFit = step >= 2;
  const pAt = (h) => logistic([w], b, [h]);
  const boundary = w !== 0 ? -b / w : null;
  const acc = classifyAccuracy((x) => (pAt(x[0]) >= 0.5 ? 1 : 0), ONE_D);
  const curve = Array.from({ length: 81 }, (_, i) => {
    const h = (i / 80) * 8;
    return `${i ? 'L' : 'M'}${s1.sx(h)},${s1.sy(pAt(h))}`;
  }).join(' ');
  const z = w * q + b;

  const readouts = [
    { label: tx('students', 'students'), value: ONE_D.length },
    { label: tx('passed', 'pass hue'), value: ONE_D.filter((d) => d.t).length },
  ];
  if (step === 1) readouts.push({ label: tx('line at 8 hours', '8 ghanton par line'), value: sig(predict(line, 8)), hl: true });
  if (step >= 3) readouts.push({ label: `p(pass | ${q}h)`, value: round(pAt(q), 2), hl: step === 3 });
  if (step >= 4)
    readouts.push(
      { label: tx('boundary', 'boundary'), value: boundary != null ? `${sig(boundary)} h` : '–' },
      { label: 'accuracy', value: Math.round(acc * 100) + '%', hl: true }
    );

  return (
    <>
      <Stage dataset={study} label={tx('0 = fail, 1 = pass', '0 = fail, 1 = pass')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Pass or fail against study hours, with a sigmoid curve', 'Parhai ke ghanton ke muqablay mein pass ya fail, sigmoid curve ke saath')}
        >
          <Grid s={s1} xLabel={L(study.x.label)} yLabel="p(pass)" />
          <line x1={s1.sx(0)} x2={s1.sx(8)} y1={s1.sy(1)} y2={s1.sy(1)} stroke="var(--line-2)" strokeDasharray="3 3" />
          {step >= 4 && boundary != null && boundary > 0 && boundary < 8 && (
            <g pointerEvents="none">
              <rect
                x={s1.sx(boundary)}
                y={s1.sy(1.2)}
                width={s1.sx(8) - s1.sx(boundary)}
                height={s1.sy(-0.2) - s1.sy(1.2)}
                fill={CLASS_COL[1]}
                opacity="0.08"
              />
              <rect x={s1.sx(0)} y={s1.sy(1.2)} width={s1.sx(boundary) - s1.sx(0)} height={s1.sy(-0.2) - s1.sy(1.2)} fill={CLASS_COL[0]} opacity="0.06" />
              <line x1={s1.sx(boundary)} x2={s1.sx(boundary)} y1={s1.sy(1.2)} y2={s1.sy(-0.2)} stroke="var(--ink)" strokeWidth="2" strokeDasharray="6 4" />
              <text x={s1.sx(boundary) + 6} y={s1.sy(1.12)} fontSize="11.5" className="mono" style={{ fill: 'var(--ink)' }}>
                {tx('boundary', 'boundary')} {sig(boundary)} h
              </text>
            </g>
          )}
          {step === 1 && (
            <motion.line
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              x1={s1.sx(0)}
              y1={s1.sy(clamp(predict(line, 0), -0.2, 1.2))}
              x2={s1.sx(8)}
              y2={s1.sy(clamp(predict(line, 8), -0.2, 1.2))}
              stroke="var(--ink-3)"
              strokeWidth="3"
              strokeDasharray="7 5"
            />
          )}
          {showFit && <motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} d={curve} fill="none" stroke="var(--accent)" strokeWidth="3.5" />}
          {ONE_D.map((d, i) => (
            <ClassDot key={i} s={s1} x={d.x[0]} y={d.t + (((i * 37) % 7) - 3) * 0.012} t={d.t} />
          ))}
          {step >= 3 && (
            <g pointerEvents="none">
              <line x1={s1.sx(q)} x2={s1.sx(q)} y1={s1.sy(-0.2)} y2={s1.sy(pAt(q))} stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1={s1.sx(0)} x2={s1.sx(q)} y1={s1.sy(pAt(q))} y2={s1.sy(pAt(q))} stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={s1.sx(q)} cy={s1.sy(pAt(q))} r="7" fill="var(--ink)" stroke="var(--card)" strokeWidth="2" />
              <text x={s1.sx(q) + 10} y={s1.sy(pAt(q)) - 10} fontSize="12" className="mono" fontWeight="700" style={{ fill: 'var(--ink)' }}>
                p = {round(pAt(q), 2)}
              </text>
            </g>
          )}
          <Legend tx={tx} />
        </svg>
        <Readouts items={readouts} />
      </Stage>
      <Maths
        rows={[
          { label: tx('a score from a line', 'line se score'), f: `z = w·hours + b = ${round(w, 2)}·${q} + (${round(b, 2)})`, v: round(z, 3) },
          { label: tx('squash it into a probability', 'isay probability mein dabaa dein'), f: `p = 1 / (1 + e^(−${round(z, 3)}))`, v: round(pAt(q), 3) },
          {
            label: tx('decision boundary (p = 0.5 when z = 0)', 'decision boundary (z = 0 par p = 0.5)'),
            f: `hours* = −b / w = ${round(-b, 2)} / ${round(w, 2)}`,
            v: boundary != null ? sig(boundary) : '–',
          },
          { label: 'log loss', f: '−(1/n) Σ [t·ln p + (1−t)·ln(1−p)]', v: round(logLoss([w], b, ONE_D), 3) },
        ]}
      />
      <TryIt
        title={tx('Shape the S-curve', 'S-curve ko shakal dein')}
        hint={tx(
          'w sets how steep the S is, b slides it left and right. Move the hours slider to read a probability. Then press the button to let gradient descent find the best curve.',
          'w batata hai S kitna tez hai, b isay daayen baayen khiskata hai. Hours slider se probability parhein. Phir button dabayein taake gradient descent behtareen curve dhoonde.'
        )}
      >
        <Slider label="w" min={0} max={3} step={0.01} value={w} onChange={setW} format={(v) => v.toFixed(2)} />
        <Slider label="b" min={-10} max={2} step={0.05} value={b} onChange={setB} format={(v) => v.toFixed(2)} />
        <Slider label={tx('hours', 'ghantay')} min={0} max={8} step={0.1} value={q} onChange={setQ} format={(v) => v.toFixed(1)} />
        <div className="btn-row">
          <button
            className="btn sm primary"
            onClick={() => {
              setW(round(BEST_1D.w[0], 2));
              setB(round(BEST_1D.b, 2));
            }}
          >
            {tx('Fit with gradient descent', 'Gradient descent se fit')}
          </button>
          <button
            className="btn sm ghost"
            onClick={() => {
              setW(0.6);
              setB(-1.2);
            }}
          >
            Reset
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 2. Decision boundary (2 features) ---------- */
function useStudy2D(extra) {
  return useMemo(() => {
    const rows = [...study.rows.map((r) => ({ h: r.hours, a: r.attendance, t: r.pass })), ...extra];
    const st = standardize(rows.map((r) => [r.h, r.a]));
    return { rows, st, data: st.data.map((x, i) => ({ x, t: rows[i].t })) };
  }, [extra]);
}

const START = { w: [-0.8, 0.3], b: 0.4 };

function BoundaryView({ step }) {
  const { tx, L } = useLang();
  const [extra, setExtra] = useState([]);
  const [addClass, setAddClass] = useState(1);
  const { rows, st, data } = useStudy2D(extra);
  const [model, setModel] = useState(START);
  const [epoch, setEpoch] = useState(0);
  const [lr, setLr] = useState(0.5);
  const [running, setRunning] = useState(false);
  const target = useRef(0);
  const svgRef = useRef(null);

  // Steps drive training: 0-1 random start, 2 animate a little, 3-4 train fully.
  useEffect(() => {
    if (step <= 1) {
      setModel(START);
      setEpoch(0);
      setRunning(false);
    } else {
      target.current = step === 2 ? 40 : 400;
      setRunning(true);
    }
  }, [step]);

  useFrame(() => {
    let m = model;
    let e = epoch;
    for (let i = 0; i < 4 && e < target.current; i++, e++) m = logisticStep(m.w, m.b, data, lr);
    setModel(m);
    setEpoch(e);
    if (e >= target.current) setRunning(false);
  }, running);

  const prob = (h, a) => logistic(model.w, model.b, st.apply([h, a]));
  const acc = classifyAccuracy((x) => (logistic(model.w, model.b, x) >= 0.5 ? 1 : 0), data);
  const loss = logLoss(model.w, model.b, data);
  // Boundary line in original units: w1·(h−μ1)/σ1 + w2·(a−μ2)/σ2 + b = 0, solved for a.
  const aAt = (h) => st.mu[1] - (st.sd[1] / model.w[1]) * (model.b + (model.w[0] * (h - st.mu[0])) / st.sd[0]);
  const showLine = step >= 1 && Math.abs(model.w[1]) > 1e-6;

  const add = (e) => {
    const v = svgPoint(svgRef.current, e);
    const h = s2.ix(v.x);
    const a = s2.iy(v.y);
    if (h < 0 || h > 8 || a < 40 || a > 100 || extra.length >= 20) return;
    setExtra((x) => [...x, { h: round(h, 1), a: Math.round(a), t: addClass }]);
  };

  const ex = rows[0];
  const z0 = model.w[0] * st.apply([ex.h, ex.a])[0] + model.w[1] * st.apply([ex.h, ex.a])[1] + model.b;

  return (
    <>
      <Stage dataset={study} label={tx(`epoch ${epoch} · click to add a student`, `epoch ${epoch} · click kar ke student daalein`)}>
        <svg
          ref={svgRef}
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx(
            'Students by study hours and attendance with a decision boundary',
            'Parhai ke ghanton aur haazri ke hisaab se students, decision boundary ke saath'
          )}
        >
          {step >= 3 && <MapCells s={s2} f={prob} />}
          <Grid s={s2} xLabel={L(study.x.label)} yLabel={L(study.x2.label)} />
          <rect
            x={s2.sx(0)}
            y={s2.sy(100)}
            width={s2.sx(8) - s2.sx(0)}
            height={s2.sy(40) - s2.sy(100)}
            fill="transparent"
            onClick={add}
            style={{ cursor: 'crosshair' }}
          />
          <defs>
            <clipPath id="cls-clip">
              <rect x={s2.sx(0)} y={s2.sy(100)} width={s2.sx(8) - s2.sx(0)} height={s2.sy(40) - s2.sy(100)} />
            </clipPath>
          </defs>
          {showLine && (
            <g clipPath="url(#cls-clip)" pointerEvents="none">
              <motion.line
                initial={false}
                animate={{ x1: s2.sx(0), y1: s2.sy(aAt(0)), x2: s2.sx(8), y2: s2.sy(aAt(8)) }}
                transition={{ duration: 0.05 }}
                stroke="var(--ink)"
                strokeWidth="3"
                strokeDasharray="8 5"
              />
            </g>
          )}
          {rows.map((r, i) => {
            const wrong = step >= 4 && (prob(r.h, r.a) >= 0.5 ? 1 : 0) !== r.t;
            return (
              <g key={i} pointerEvents="none">
                {wrong && <circle cx={s2.sx(r.h)} cy={s2.sy(r.a)} r="11" fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="2 2" />}
                <ClassDot s={s2} x={r.h} y={r.a} t={r.t} />
              </g>
            );
          })}
          <Legend tx={tx} />
        </svg>
        <Readouts
          items={[
            { label: 'epoch', value: epoch },
            { label: 'log loss', value: step >= 1 ? round(loss, 3) : '–' },
            { label: 'accuracy', value: step >= 1 ? Math.round(acc * 100) + '%' : '–', hl: true },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('features are standardised first', 'features pehle standardise hote hain'),
            f: `x′ = (x − μ) / σ,  μ = (${sig(st.mu[0])} h, ${sig(st.mu[1])}%)`,
          },
          {
            label: tx('score for the first student', 'pehle student ka score'),
            f: `z = ${round(model.w[0], 2)}·x1′ + ${round(model.w[1], 2)}·x2′ + ${round(model.b, 2)}`,
            v: round(z0, 3),
          },
          { label: tx('boundary: the line where z = 0', 'boundary: woh line jahan z = 0'), f: 'w1·x1′ + w2·x2′ + b = 0' },
          { label: tx('one training step', 'training ka ek qadam'), f: `w ← w − ${lr} · (1/n) Σ (p − t)·x′` },
          { f: 'log loss', v: round(loss, 4) },
        ]}
      />
      <TryIt
        title={tx('Train the boundary', 'Boundary ko train karein')}
        hint={tx(
          'Press Train to run gradient descent. Pick a class and click the chart to add students, then train again and watch the line move. Circled dots are still misclassified.',
          'Gradient descent chalane ke liye Train dabayein. Class chunein aur chart par click kar ke students daalein, phir dobara train karein aur line ko hilta dekhein. Daire wale dots abhi bhi ghalat classify hain.'
        )}
      >
        <Slider label="learning rate" min={0.05} max={3} step={0.05} value={lr} onChange={setLr} format={(v) => v.toFixed(2)} />
        <div className="seg" role="group" aria-label={tx('class to add', 'daalne wali class')}>
          {[1, 0].map((c) => (
            <button key={c} className={'btn sm' + (addClass === c ? ' primary' : '')} aria-pressed={addClass === c} onClick={() => setAddClass(c)}>
              {tx('add', 'daalein')} {c ? 'pass' : 'fail'}
            </button>
          ))}
        </div>
        <div className="btn-row">
          <button
            className="btn sm primary"
            onClick={() => {
              target.current = epoch + 200;
              setRunning((r) => !r);
            }}
          >
            {running ? tx('Pause', 'Rokein') : 'Train +200'}
          </button>
          <button
            className="btn sm ghost"
            onClick={() => {
              setExtra([]);
              setModel(START);
              setEpoch(0);
              setRunning(false);
            }}
          >
            Reset
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3 & 4. k-nearest neighbours ---------- */
const SPLIT = trainTestSplit(study.rows.length, 0.3, 7);

function KnnView({ step, variant }) {
  const { tx, L } = useLang();
  const all = useMemo(() => study.rows.map((r, i) => ({ i, h: r.hours, a: r.attendance, t: r.pass, x: norm(r.hours, r.attendance) })), []);
  const isChoose = variant === 'choosek';
  const train = isChoose ? SPLIT.train.map((i) => all[i]) : all;
  const val = isChoose ? SPLIT.test.map((i) => all[i]) : [];
  const [query, setQuery] = useState({ x: 3.4, y: 76 });
  const [userK, setUserK] = useState(null);
  const [hover, setHover] = useState(null);
  const svgRef = useRef(null);
  const drag = useDrag(svgRef, s2, (_, pos) => setQuery(pos));

  const accFor = (k) => (val.length ? val.filter((v) => knnPredict(train, v.x, k).label === v.t).length / val.length : 0);
  const ks = [1, 3, 5, 7, 9, 11, 13, 15, train.length];
  const accs = useMemo(() => (isChoose ? ks.map((k) => ({ k, acc: accFor(k) })) : []), [isChoose]); // eslint-disable-line react-hooks/exhaustive-deps
  const bestK = accs.length ? accs.reduce((a, b) => (b.acc > a.acc ? b : a)).k : 5;
  const stepK = isChoose ? [1, 1, 7, train.length, bestK][step] : 5;
  const k = Math.min(userK ?? stepK, train.length);

  const q = norm(query.x, query.y);
  const res = knnPredict(train, q, k);
  const nbIdx = new Set(res.neighbours.map((n) => train[n.i].i));
  const radius = res.neighbours[res.neighbours.length - 1]?.d ?? 0;
  const showMap = isChoose || step >= 4;
  const mapF = (h, a) => {
    const r = knnPredict(train, norm(h, a), k);
    const p = (r.votes[1] || 0) / r.neighbours.length;
    return p === 0.5 ? (r.label ? 0.51 : 0.49) : p;
  };
  const valAcc = isChoose ? accFor(k) : null;
  const noisy = all.find((r) => r.h === 2 && r.a === 93);

  const readouts = [{ label: 'k', value: k, hl: true }];
  if (!isChoose) {
    if (step >= 3)
      readouts.push(
        { label: tx('votes pass : fail', 'votes pass : fail'), value: `${res.votes[1] || 0} : ${res.votes[0] || 0}` },
        { label: tx('prediction', 'prediction'), value: res.label ? 'pass' : 'fail', hl: true }
      );
    else if (step >= 1) readouts.push({ label: tx('nearest distance', 'qareebi faasla'), value: round(res.neighbours[0].d, 3) });
  } else {
    readouts.push(
      { label: tx('validation accuracy', 'validation accuracy'), value: Math.round(valAcc * 100) + '%', hl: true },
      { label: tx('training points', 'training points'), value: train.length }
    );
  }

  const nearest = res.neighbours[0] ? train[res.neighbours[0].i] : null;
  return (
    <>
      <Stage
        dataset={study}
        label={
          isChoose
            ? tx('filled = training, hollow = validation', 'bhare = training, khaali = validation')
            : tx('drag the grey student', 'grey student ko drag karein')
        }
      >
        <svg
          ref={svgRef}
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('k-nearest neighbours on study hours and attendance', 'Parhai ke ghanton aur haazri par k-nearest neighbours')}
          onPointerMove={drag.move}
          onPointerUp={drag.end}
          onPointerLeave={drag.end}
        >
          {showMap && <MapCells s={s2} f={mapF} nx={28} ny={18} />}
          <Grid s={s2} xLabel={L(study.x.label)} yLabel={L(study.x2.label)} />
          {!isChoose && step >= 1 && (
            <g pointerEvents="none">
              {train.map((p) => (
                <line
                  key={'l' + p.i}
                  x1={s2.sx(query.x)}
                  y1={s2.sy(query.y)}
                  x2={s2.sx(p.h)}
                  y2={s2.sy(p.a)}
                  stroke={step >= 2 && nbIdx.has(p.i) ? CLASS_COL[p.t] : 'var(--ink-3)'}
                  strokeWidth={step >= 2 && nbIdx.has(p.i) ? 2.5 : 1}
                  opacity={step >= 2 && !nbIdx.has(p.i) ? 0.15 : 0.55}
                />
              ))}
            </g>
          )}
          {!isChoose && step >= 2 && (
            <motion.ellipse
              initial={false}
              animate={{ rx: radius * (s2.sx(8) - s2.sx(0)), ry: radius * (s2.sy(40) - s2.sy(100)) }}
              transition={spring}
              cx={s2.sx(query.x)}
              cy={s2.sy(query.y)}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              pointerEvents="none"
            />
          )}
          {train.map((p) => (
            <ClassDot
              key={p.i}
              s={s2}
              x={p.h}
              y={p.a}
              t={p.t}
              dim={!isChoose && step >= 2 && !nbIdx.has(p.i)}
              onEnter={() => setHover(p)}
              onLeave={() => setHover(null)}
            />
          ))}
          {val.map((p) => (
            <ClassDot key={'v' + p.i} s={s2} x={p.h} y={p.a} t={p.t} hollow onEnter={() => setHover(p)} onLeave={() => setHover(null)} />
          ))}
          {isChoose && step === 1 && noisy && (
            <g pointerEvents="none">
              <circle cx={s2.sx(noisy.h)} cy={s2.sy(noisy.a)} r="16" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 3" />
              <text x={s2.sx(noisy.h) + 20} y={s2.sy(noisy.a) + 4} fontSize="11.5" fontWeight="700" style={{ fill: 'var(--ink)' }}>
                {tx('one unusual student', 'ek anokha student')}
              </text>
            </g>
          )}
          {!isChoose && (
            <g className="drag" onPointerDown={drag.start('q')}>
              <circle cx={s2.sx(query.x)} cy={s2.sy(query.y)} r="18" fill="transparent" />
              <motion.circle
                cx={s2.sx(query.x)}
                cy={s2.sy(query.y)}
                r="9"
                animate={{ fill: step >= 3 ? CLASS_COL[res.label] : 'var(--ink-3)' }}
                stroke="var(--ink)"
                strokeWidth="2.5"
              />
              <text x={s2.sx(query.x)} y={s2.sy(query.y) - 14} textAnchor="middle" fontSize="11" fontWeight="700" style={{ fill: 'var(--ink)' }}>
                ?
              </text>
            </g>
          )}
          {isChoose && step >= 4 && (
            <g transform={`translate(${W - 168}, 40)`} pointerEvents="none">
              <rect width="156" height="92" rx="10" fill="var(--card)" stroke="var(--line)" />
              <text x="10" y="16" fontSize="10.5" fontWeight="700">
                {tx('validation accuracy by k', 'k ke hisaab se accuracy')}
              </text>
              {accs.map((a, i) => (
                <g key={a.k}>
                  <rect x={10 + i * 15.5} y={78 - a.acc * 52} width="11" height={a.acc * 52} rx="2" fill={a.k === k ? 'var(--accent)' : 'var(--line-2)'} />
                  <text x={15.5 + i * 15.5} y="88" fontSize="7.5" textAnchor="middle">
                    {a.k === train.length ? 'N' : a.k}
                  </text>
                </g>
              ))}
            </g>
          )}
          {hover && <SvgTip x={s2.sx(hover.h)} y={s2.sy(hover.a)} w={W} lines={[`${hover.h} h, ${hover.a}%`, hover.t ? 'pass' : 'fail']} />}
          <Legend tx={tx} x={isChoose && step >= 4 ? 52 : W - 150} />
        </svg>
        <Readouts items={readouts} />
      </Stage>
      <Maths
        rows={[
          { label: tx('both features scaled to 0..1 first', 'dono features pehle 0..1 par'), f: 'x′ = hours / 8,  y′ = (attendance − 40) / 60' },
          nearest
            ? {
                label: tx('distance to the nearest student', 'qareebi student tak faasla'),
                f: `√((${round(q[0], 2)} − ${round(nearest.x[0], 2)})² + (${round(q[1], 2)} − ${round(nearest.x[1], 2)})²)`,
                v: round(res.neighbours[0].d, 3),
              }
            : null,
          {
            label: tx(`vote among the k = ${k} nearest`, `k = ${k} qareebi mein vote`),
            f: `pass ${res.votes[1] || 0}, fail ${res.votes[0] || 0}`,
            v: res.label ? 'pass' : 'fail',
          },
          ...(isChoose
            ? [
                {
                  label: tx('validation accuracy', 'validation accuracy'),
                  f: `${Math.round(valAcc * val.length)} / ${val.length}`,
                  v: Math.round(valAcc * 100) + '%',
                },
              ]
            : []),
        ].filter(Boolean)}
      />
      <TryIt
        title={isChoose ? tx('Find the best k', 'Behtareen k dhoondein') : tx('Move the new student', 'Naye student ko hilayein')}
        hint={
          isChoose
            ? tx(
                'Slide k. With k = 1 the map has islands around single students; with k = N everyone gets the majority class. Watch the validation accuracy.',
                'k slide karein. k = 1 par map mein akelay students ke gird jazeeray bante hain; k = N par sab ko majority class milti hai. Validation accuracy dekhein.'
              )
            : tx(
                'Drag the grey dot to any study pattern and change k. The prediction is a vote among the k closest students.',
                'Grey dot ko kisi bhi parhai ke pattern par le jayen aur k badlein. Prediction k sab se qareebi students ka vote hai.'
              )
        }
      >
        <Slider label="k" min={1} max={train.length} step={1} value={k} onChange={setUserK} />
        <div className="btn-row">
          <button className="btn sm ghost" onClick={() => setUserK(null)}>
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

export default function Classification({ variant = 'sigmoid', step = 0 }) {
  if (variant === 'sigmoid') return <SigmoidView step={step} />;
  if (variant === 'boundary') return <BoundaryView step={step} />;
  return <KnnView step={step} variant={variant} />;
}

export { knnNeighbours };
