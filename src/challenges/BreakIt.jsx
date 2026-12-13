// The interactive part of every Break It challenge. Each one calls onWin()
// once its goal is reached; the page shows the explanation and awards a badge.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Grid, H, W, datasetScale, makeScale, useDrag } from '../components/Plot.jsx';
import { Readouts, Slider, Stage } from '../components/Controls.jsx';
import { cricket, houses, study, aqi, toPoints } from '../data/datasets/index.js';
import { useLang } from '../i18n/LangContext.jsx';
import {
  accuracy,
  assign,
  classifyAccuracy,
  confusion,
  accuracyOf,
  gauss,
  inertia,
  kmeans,
  knnPredict,
  linearFit,
  logistic,
  makeBlobs,
  makeNet,
  mseOf,
  netLoss,
  forward,
  polyFit,
  recall,
  rng,
  rSquared,
  sig,
  trainLogistic,
  trainStep,
  trainTestSplit,
  updateCentroids,
  xorData,
} from '../lib/math.js';
import { Arena, Bars, ProbMap, Sparkline, Status, VIEW } from './shared.jsx';
import { BREAK_COMPONENTS_V5 } from './BreakItV5.jsx';

const useGoal = (ok, won, onWin) => {
  useEffect(() => {
    if (ok && !won) onWin();
  }, [ok, won, onWin]);
};

const CLUSTER_COL = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
const kcol = (i) => CLUSTER_COL[i % CLUSTER_COL.length];

/* ---------- Regression: flip the slope ---------- */
function FlipSlope({ won, onWin }) {
  const { tx, L } = useLang();
  const s = datasetScale(houses);
  const [pts, setPts] = useState(() => toPoints(houses));
  const ref = useRef(null);
  const drag = useDrag(ref, s, (id, p) => setPts((ps) => ps.map((q) => (q.id === id ? { ...q, ...p } : q))));
  const line = linearFit(pts);
  useGoal(line.m < 0, won, onWin);
  return (
    <Arena
      stage={
        <Stage dataset={houses} label={tx('drag any house', 'kisi bhi ghar ko drag karein')}>
          <Readouts
            items={[
              { label: 'slope', value: sig(line.m), hl: true },
              { label: 'R²', value: sig(rSquared(pts, line)) },
            ]}
          />
          <svg
            ref={ref}
            className="diagram"
            viewBox={VIEW}
            onPointerMove={drag.move}
            onPointerUp={drag.end}
            onPointerLeave={drag.end}
            role="img"
            aria-label={tx('House prices with a fitted line', 'Ghar ki qeematein aur fit line')}
          >
            <Grid s={s} xLabel={L(houses.x.label)} yLabel={L(houses.y.label)} />
            <line
              x1={s.sx(s.xMin)}
              x2={s.sx(s.xMax)}
              y1={s.sy(line.m * s.xMin + line.b)}
              y2={s.sy(line.m * s.xMax + line.b)}
              stroke={line.m < 0 ? 'var(--good)' : 'var(--accent)'}
              strokeWidth="3"
            />
            {pts.map((p) => (
              <circle
                key={p.id}
                className="drag"
                cx={s.sx(p.x)}
                cy={s.sy(p.y)}
                r="8"
                fill="var(--ink)"
                stroke="var(--card)"
                strokeWidth="2"
                onPointerDown={drag.start(p.id)}
              />
            ))}
          </svg>
        </Stage>
      }
      side={
        <>
          <p className="muted">{tx('The line re-fits itself after every drag.', 'Har drag ke baad line khud dobara fit hoti hai.')}</p>
          <button className="btn sm" onClick={() => setPts(toPoints(houses))}>
            {tx('Reset points', 'Points reset karein')}
          </button>
          <Status ok={line.m < 0}>slope = {sig(line.m)}</Status>
        </>
      }
    />
  );
}

/* ---------- Regression: one point ruins R² ---------- */
const CRICKET = toPoints(cricket);
function OnePoint({ won, onWin }) {
  const { tx, L } = useLang();
  const s = datasetScale(cricket);
  const ref = useRef(null);
  const [extra, setExtra] = useState(null);
  const pts = extra ? [...CRICKET, extra] : CRICKET;
  const line = linearFit(pts);
  const r2 = rSquared(pts, line);
  useGoal(r2 < 0.5, won, onWin);
  const place = (e) => {
    const svg = ref.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const x = Math.min(s.xMax, Math.max(s.xMin, s.ix(p.x)));
    const y = Math.min(s.yMax, Math.max(s.yMin, s.iy(p.y)));
    setExtra({ id: 'extra', x, y });
  };
  return (
    <Arena
      stage={
        <Stage dataset={cricket} label={tx('click to place the extra innings', 'extra innings rakhne ke liye click karein')}>
          <Readouts
            items={[
              { label: 'R²', value: sig(r2), hl: true },
              { label: tx('innings', 'innings'), value: pts.length },
            ]}
          />
          <svg
            ref={ref}
            className="diagram"
            viewBox={VIEW}
            onPointerDown={place}
            style={{ cursor: 'crosshair' }}
            role="img"
            aria-label={tx('Runs against balls faced', 'Balls ke muqablay mein runs')}
          >
            <Grid s={s} xLabel={L(cricket.x.label)} yLabel={L(cricket.y.label)} />
            <line
              x1={s.sx(s.xMin)}
              x2={s.sx(s.xMax)}
              y1={s.sy(line.m * s.xMin + line.b)}
              y2={s.sy(line.m * s.xMax + line.b)}
              stroke="var(--accent)"
              strokeWidth="3"
            />
            {CRICKET.map((p) => (
              <circle key={p.id} cx={s.sx(p.x)} cy={s.sy(p.y)} r="6" fill="var(--ink)" />
            ))}
            {extra && <circle cx={s.sx(extra.x)} cy={s.sy(extra.y)} r="9" fill="var(--bad)" stroke="var(--card)" strokeWidth="2" />}
          </svg>
        </Stage>
      }
      side={
        <>
          <p className="muted">{tx('Clicking again moves the same extra point.', 'Dobara click karne se wahi extra point khiskta hai.')}</p>
          <button className="btn sm" onClick={() => setExtra(null)}>
            {tx('Remove it', 'Hatayein')}
          </button>
          <Status ok={r2 < 0.5}>R² = {sig(r2)}</Status>
        </>
      }
    />
  );
}

/* ---------- Clustering: a terrible start ---------- */
const BLOBS = makeBlobs(7).points;
const BEST3 = Math.min(...Array.from({ length: 15 }, (_, i) => kmeans(BLOBS, 3, i + 1)).map((h) => inertia(BLOBS, h.labels, h.centroids)));
const s10 = makeScale(10, 10);
function runFrom(start) {
  let c = start;
  let labels = assign(BLOBS, c);
  const hist = [{ c, labels }];
  for (let i = 0; i < 20; i++) {
    c = updateCentroids(BLOBS, labels, c);
    const next = assign(BLOBS, c);
    hist.push({ c, labels: next });
    if (next.every((l, j) => l === labels[j])) break;
    labels = next;
  }
  return hist;
}
function BadStart({ won, onWin }) {
  const { tx } = useLang();
  const ref = useRef(null);
  const [start, setStart] = useState([
    { x: 2, y: 8 },
    { x: 5, y: 5 },
    { x: 8, y: 8 },
  ]);
  const [hist, setHist] = useState(null);
  const [frame, setFrame] = useState(0);
  const drag = useDrag(ref, s10, (i, p) => {
    setHist(null);
    setStart((cs) => cs.map((c, j) => (j === i ? p : c)));
  });
  useEffect(() => {
    if (!hist || frame >= hist.length - 1) return;
    const id = setTimeout(() => setFrame((f) => f + 1), 450);
    return () => clearTimeout(id);
  }, [hist, frame]);
  const cur = hist ? hist[frame] : { c: start, labels: assign(BLOBS, start) };
  const done = hist && frame === hist.length - 1;
  const inr = inertia(BLOBS, cur.labels, cur.c);
  const ok = done && inr >= BEST3 * 1.3;
  useGoal(ok, won, onWin);
  return (
    <Arena
      stage={
        <Stage label={tx('drag the diamonds, then Run', 'diamonds drag karein, phir Run')}>
          <Readouts
            items={[
              { label: 'inertia', value: sig(inr), hl: true },
              { label: tx('best possible', 'behtareen mumkin'), value: sig(BEST3) },
            ]}
          />
          <svg
            ref={ref}
            className="diagram"
            viewBox={VIEW}
            onPointerMove={drag.move}
            onPointerUp={drag.end}
            onPointerLeave={drag.end}
            role="img"
            aria-label={tx('Points and three centroids', 'Points aur teen centroids')}
          >
            <Grid s={s10} />
            {BLOBS.map((p, i) => (
              <circle key={i} cx={s10.sx(p.x)} cy={s10.sy(p.y)} r="5.5" fill={kcol(cur.labels[i])} opacity="0.85" />
            ))}
            {cur.c.map((c, i) => (
              <rect
                key={i}
                className={hist ? undefined : 'drag'}
                x={s10.sx(c.x) - 9}
                y={s10.sy(c.y) - 9}
                width="18"
                height="18"
                transform={`rotate(45 ${s10.sx(c.x)} ${s10.sy(c.y)})`}
                fill={kcol(i)}
                stroke="var(--ink)"
                strokeWidth="2.5"
                onPointerDown={hist ? undefined : drag.start(i)}
              />
            ))}
          </svg>
        </Stage>
      }
      side={
        <>
          <div className="btn-row">
            <button
              className="btn primary sm"
              onClick={() => {
                setHist(runFrom(start));
                setFrame(0);
              }}
            >
              {tx('Run K-Means', 'K-Means chalayein')}
            </button>
            <button className="btn sm" onClick={() => setHist(null)}>
              {tx('Edit start', 'Start badlein')}
            </button>
          </div>
          <Status ok={ok}>
            {done
              ? `${tx('finished at', 'khatam')} ${sig(inr)} (${Math.round((inr / BEST3 - 1) * 100)}% ${tx('worse', 'bura')})`
              : tx('not run yet', 'abhi nahi chala')}
          </Status>
        </>
      }
    />
  );
}

/* ---------- Clustering: the inertia trap ---------- */
function KTrap({ won, onWin }) {
  const { tx } = useLang();
  const [k, setK] = useState(3);
  const res = useMemo(() => {
    let best = null;
    for (let sd = 1; sd <= 8; sd++) {
      const h = kmeans(BLOBS, k, sd);
      const v = inertia(BLOBS, h.labels, h.centroids);
      if (!best || v < best.v) best = { ...h, v };
    }
    return best;
  }, [k]);
  useGoal(res.v < 20, won, onWin);
  return (
    <Arena
      stage={
        <Stage label={tx('three real groups', 'teen asal groups')}>
          <Readouts
            items={[
              { label: 'K', value: k },
              { label: 'inertia', value: sig(res.v), hl: true },
            ]}
          />
          <svg className="diagram" viewBox={VIEW} role="img" aria-label={tx('K-Means clusters', 'K-Means clusters')}>
            <Grid s={s10} />
            {BLOBS.map((p, i) => (
              <circle key={i} cx={s10.sx(p.x)} cy={s10.sy(p.y)} r="5.5" fill={kcol(res.labels[i])} />
            ))}
            {res.centroids.map((c, i) => (
              <rect
                key={i}
                x={s10.sx(c.x) - 7}
                y={s10.sy(c.y) - 7}
                width="14"
                height="14"
                transform={`rotate(45 ${s10.sx(c.x)} ${s10.sy(c.y)})`}
                fill={kcol(i)}
                stroke="var(--ink)"
                strokeWidth="2"
              />
            ))}
          </svg>
        </Stage>
      }
      side={
        <>
          <Slider label="K" value={k} min={1} max={10} step={1} onChange={setK} />
          <Status ok={res.v < 20}>inertia = {sig(res.v)}</Status>
        </>
      }
    />
  );
}

/* ---------- Neural: shared XOR trainer ---------- */
const XOR = xorData(5, 10);
const sx1 = makeScale(1, 1, W, H, { l: 34, r: 14, t: 32, b: 30 }, -1, -1);
function trainXor(hidden, lr, epochs = 400) {
  let n = makeNet(hidden, 11);
  const losses = [netLoss(n, XOR)];
  for (let e = 0; e < epochs; e++) {
    n = trainStep(n, XOR, lr);
    if (e % 8 === 7) losses.push(netLoss(n, XOR));
  }
  return { net: n, losses, start: losses[0], end: netLoss(n, XOR), acc: accuracy(n, XOR) };
}
function XorStage({ net, label }) {
  const { tx } = useLang();
  return (
    <Stage label={label}>
      <svg
        className="diagram"
        viewBox={VIEW}
        role="img"
        aria-label={tx('Four-corner data and the network’s predictions', 'Chaar konon ka data aur network ki predictions')}
      >
        {net && <ProbMap s={sx1} f={(x, y) => forward(net, [x, y]).y} />}
        <Grid s={sx1} ticks={4} />
        {XOR.map((d, i) => (
          <circle key={i} cx={sx1.sx(d.x[0])} cy={sx1.sy(d.x[1])} r="6" fill={d.t ? 'var(--c2)' : 'var(--accent)'} stroke="var(--card)" strokeWidth="1.5" />
        ))}
      </svg>
    </Stage>
  );
}
function TrainResult({ res, tx }) {
  if (!res) return null;
  return (
    <>
      <Sparkline ys={res.losses} label={tx('loss during training', 'training ke dauran loss')} />
      <Bars
        items={[
          { label: tx('loss before', 'pehle loss'), value: res.start, color: 'var(--ink-3)' },
          { label: tx('loss after', 'baad mein loss'), value: Number.isFinite(res.end) ? res.end : 99 },
        ]}
        format={(v) => sig(v)}
      />
    </>
  );
}

function ExplodeLr({ won, onWin }) {
  const { tx } = useLang();
  const [lr, setLr] = useState(1);
  const [res, setRes] = useState(null);
  const ok = !!res && (!Number.isFinite(res.end) || res.end > res.start);
  useGoal(ok, won, onWin);
  return (
    <Arena
      stage={<XorStage net={res?.net} label={tx('4 hidden neurons, 400 epochs', '4 hidden neurons, 400 epochs')} />}
      side={
        <>
          <Slider label="learning rate" value={lr} min={0.1} max={40} step={0.1} onChange={setLr} />
          <button className="btn primary sm" onClick={() => setRes(trainXor(4, lr))}>
            {tx('Train', 'Train karein')}
          </button>
          <TrainResult res={res} tx={tx} />
          <Status ok={ok}>{res ? `${tx('accuracy', 'accuracy')} ${Math.round(res.acc * 100)}%` : tx('press Train', 'Train dabayein')}</Status>
        </>
      }
    />
  );
}

function OneNeuron({ won, onWin }) {
  const { tx } = useLang();
  const [hidden, setHidden] = useState(4);
  const [res, setRes] = useState(null);
  const ok = !!res && res.acc <= 0.6;
  useGoal(ok, won, onWin);
  return (
    <Arena
      stage={<XorStage net={res?.net} label={tx('learning rate 0.5, 400 epochs', 'learning rate 0.5, 400 epochs')} />}
      side={
        <>
          <Slider label={tx('hidden neurons', 'hidden neurons')} value={hidden} min={1} max={6} step={1} onChange={setHidden} />
          <button className="btn primary sm" onClick={() => setRes(trainXor(hidden, 0.5))}>
            {tx('Train', 'Train karein')}
          </button>
          <TrainResult res={res} tx={tx} />
          <Status ok={ok}>{res ? `${tx('accuracy', 'accuracy')} ${Math.round(res.acc * 100)}%` : tx('press Train', 'Train dabayein')}</Status>
        </>
      }
    />
  );
}

/* ---------- Big-O ---------- */
const ALGOS = [
  { id: 'n', label: 'O(n)', f: (n) => n },
  { id: 'nlogn', label: 'O(n log n)', f: (n) => n * Math.log2(Math.max(2, n)) },
  { id: 'n2', label: 'O(n²)', f: (n) => n * n },
];
function human(sec, tx) {
  if (sec < 1) return `${Math.round(sec * 1000)} ms`;
  if (sec < 120) return `${sig(sec)} s`;
  if (sec < 7200) return `${sig(sec / 60)} ${tx('min', 'minute')}`;
  if (sec < 172800) return `${sig(sec / 3600)} ${tx('hours', 'ghantay')}`;
  return `${sig(sec / 86400)} ${tx('days', 'din')}`;
}
function ADay({ won, onWin }) {
  const { tx } = useLang();
  const [e, setE] = useState(4); // n = 10^e
  const n = Math.round(10 ** e);
  const secs = ALGOS.map((a) => a.f(n) / 1e7);
  const ok = secs.some((s) => s > 86400);
  useGoal(ok, won, onWin);
  return (
    <Arena
      stage={
        <Stage label={tx('10 million steps per second', '1 crore steps fi second')}>
          <Readouts items={[{ label: 'n', value: n.toLocaleString() }]} />
          <div className="race-bars">
            {ALGOS.map((a, i) => (
              <div key={a.id} className="race-row">
                <span className="mono">{a.label}</span>
                <span className="bar-track big">
                  <span
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, (Math.log10(1 + secs[i] * 1000) / Math.log10(1 + 86400 * 1000)) * 100)}%`,
                      background: secs[i] > 86400 ? 'var(--bad)' : 'var(--accent)',
                    }}
                  />
                  <span className="bar-day" title={tx('one day', 'ek din')} />
                </span>
                <span className="mono">{human(secs[i], tx)}</span>
              </div>
            ))}
            <p className="faint">{tx('Log scale. The dashed mark is one day.', 'Log scale. Dashed nishaan ek din hai.')}</p>
          </div>
        </Stage>
      }
      side={
        <>
          <Slider label="n" value={e} min={1} max={8} step={0.05} onChange={setE} format={() => n.toLocaleString()} />
          <Status ok={ok}>{ok ? tx('Over a day!', 'Ek din se zyada!') : tx('Still under a day', 'Abhi ek din se kam')}</Status>
        </>
      }
    />
  );
}

function ConstantTrap({ won, onWin }) {
  const { tx } = useLang();
  const [n, setN] = useState(400);
  const a = 100 * n;
  const b = n * n;
  const ok = b < a;
  useGoal(ok, won, onWin);
  const s = makeScale(400, 160000, W, H, { l: 56, r: 14, t: 32, b: 30 });
  const path = (f) => Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${s.sx(i * 5)},${s.sy(Math.min(160000, f(i * 5)))}`).join(' ');
  return (
    <Arena
      stage={
        <Stage label={tx('steps against n', 'n ke muqablay mein steps')}>
          <Readouts
            items={[
              { label: 'A: 100·n', value: a.toLocaleString(), hl: a <= b },
              { label: 'B: n²', value: b.toLocaleString(), hl: b < a },
            ]}
          />
          <svg className="diagram" viewBox={VIEW} role="img" aria-label={tx('Two growth curves', 'Do growth curves')}>
            <Grid s={s} />
            <path d={path((x) => 100 * x)} fill="none" stroke="var(--c2)" strokeWidth="3" />
            <path d={path((x) => x * x)} fill="none" stroke="var(--accent)" strokeWidth="3" />
            <line x1={s.sx(Math.min(400, n))} x2={s.sx(Math.min(400, n))} y1={s.sy(0)} y2={s.sy(160000)} stroke="var(--ink)" strokeDasharray="4 4" />
            <text className="lbl" x={s.sx(330)} y={s.sy(100 * 330) - 8} fill="var(--c2-text)">
              A = 100·n
            </text>
            <text className="lbl" x={s.sx(300)} y={s.sy(150000)} fill="var(--accent-text)">
              B = n²
            </text>
          </svg>
        </Stage>
      }
      side={
        <>
          <Slider label="n" value={n} min={1} max={400} step={1} onChange={setN} />
          <Status ok={ok}>{ok ? tx('B (n²) is faster here!', 'Yahan B (n²) tez hai!') : tx('A (n) is faster here', 'Yahan A (n) tez hai')}</Status>
        </>
      }
    />
  );
}

/* ---------- Classification: k = 1 ---------- */
const norm = (h, a) => [h / 8, (a - 40) / 60];
const STUDY = study.rows.map((r) => ({ x: norm(r.hours, r.attendance), t: r.pass, raw: r }));
const SPLIT = trainTestSplit(STUDY.length, 0.3, 7);
const TRAIN = SPLIT.train.map((i) => STUDY[i]);
const TEST = SPLIT.test.map((i) => STUDY[i]);
const accK = (k, data) => classifyAccuracy((x) => knnPredict(TRAIN, x, k).label, data);
const BEST_TEST = Math.max(...[1, 3, 5, 7, 9, 11, 13, 15].map((k) => accK(k, TEST)));
const sStudy = makeScale(8, 100, W, H, { l: 42, r: 14, t: 32, b: 30 }, 0, 40);
function KOne({ won, onWin }) {
  const { tx, L } = useLang();
  const [k, setK] = useState(7);
  const tr = accK(k, TRAIN);
  const te = accK(k, TEST);
  const ok = tr === 1;
  useGoal(ok, won, onWin);
  return (
    <Arena
      stage={
        <Stage dataset={study} label={tx('filled = training, ringed = test', 'bhare = training, daire = test')}>
          <Readouts
            items={[
              { label: 'k', value: k },
              { label: tx('train acc.', 'train acc.'), value: Math.round(tr * 100) + '%', hl: true },
              { label: tx('test acc.', 'test acc.'), value: Math.round(te * 100) + '%' },
            ]}
          />
          <svg className="diagram" viewBox={VIEW} role="img" aria-label={tx('Students and the k-NN prediction map', 'Students aur k-NN ka naqsha')}>
            <ProbMap s={sStudy} nx={36} ny={24} f={(h, a) => knnPredict(TRAIN, norm(h, a), k).label} />
            <Grid s={sStudy} xLabel={L(study.x.label)} yLabel={L(study.x2.label)} />
            {TRAIN.map((d, i) => (
              <circle
                key={'a' + i}
                cx={sStudy.sx(d.raw.hours)}
                cy={sStudy.sy(d.raw.attendance)}
                r="6"
                fill={d.t ? 'var(--c2)' : 'var(--accent)'}
                stroke="var(--card)"
                strokeWidth="1.5"
              />
            ))}
            {TEST.map((d, i) => (
              <circle
                key={'b' + i}
                cx={sStudy.sx(d.raw.hours)}
                cy={sStudy.sy(d.raw.attendance)}
                r="6"
                fill="var(--card)"
                stroke={d.t ? 'var(--c2)' : 'var(--accent)'}
                strokeWidth="3"
              />
            ))}
          </svg>
        </Stage>
      }
      side={
        <>
          <Slider label="k" value={k} min={1} max={15} step={2} onChange={setK} />
          <Bars
            items={[
              { label: tx('train', 'train'), value: tr, color: 'var(--ink-3)' },
              { label: tx('test', 'test'), value: te },
              { label: tx('best test', 'behtareen test'), value: BEST_TEST, color: 'var(--good)' },
            ]}
            max={1}
            format={(v) => Math.round(v * 100) + '%'}
          />
          <Status ok={ok}>{ok ? tx('100% on training data', 'Training data par 100%') : tx('not perfect yet', 'abhi perfect nahi')}</Status>
        </>
      }
    />
  );
}

/* ---------- Classification: line fails ---------- */
function shapeData(kind) {
  const r = rng(kind === 'blobs' ? 3 : kind === 'ring' ? 5 : 9);
  const out = [];
  for (let i = 0; i < 60; i++) {
    if (kind === 'blobs') {
      const t = i % 2;
      out.push({ x: [(t ? 0.45 : -0.45) + gauss(r) * 0.22, (t ? 0.35 : -0.35) + gauss(r) * 0.22], t });
    } else if (kind === 'ring') {
      const t = i % 2;
      const a = r() * Math.PI * 2;
      const rad = t ? 0.2 * r() : 0.6 + 0.3 * r();
      out.push({ x: [Math.cos(a) * rad, Math.sin(a) * rad], t });
    } else {
      const q = i % 4;
      const x = [(q % 2 ? 1 : -1) * (0.12 + 0.78 * r()), (q < 2 ? 1 : -1) * (0.12 + 0.78 * r())];
      out.push({ x, t: x[0] * x[1] > 0 ? 0 : 1 });
    }
  }
  return out.map((d) => ({ ...d, x: d.x.map((v) => Math.max(-0.98, Math.min(0.98, v))) }));
}
function LineFails({ won, onWin }) {
  const { tx } = useLang();
  const [kind, setKind] = useState('blobs');
  const { data, model, acc } = useMemo(() => {
    const data = shapeData(kind);
    const model = trainLogistic(data, { lr: 1, epochs: 600 });
    const acc = classifyAccuracy((x) => (logistic(model.w, model.b, x) >= 0.5 ? 1 : 0), data);
    return { data, model, acc };
  }, [kind]);
  const ok = acc < 0.7;
  useGoal(ok, won, onWin);
  const kinds = [
    ['blobs', tx('Two blobs', 'Do dher')],
    ['ring', tx('Ring', 'Daira')],
    ['xor', tx('Checkerboard', 'Shatranj')],
  ];
  return (
    <Arena
      stage={
        <Stage label={tx('trained logistic regression', 'trained logistic regression')}>
          <Readouts items={[{ label: 'accuracy', value: Math.round(acc * 100) + '%', hl: true }]} />
          <svg className="diagram" viewBox={VIEW} role="img" aria-label={tx('Two classes and a straight boundary', 'Do classes aur seedhi boundary')}>
            <ProbMap s={sx1} f={(x, y) => logistic(model.w, model.b, [x, y])} />
            <Grid s={sx1} ticks={4} />
            {data.map((d, i) => (
              <circle
                key={i}
                cx={sx1.sx(d.x[0])}
                cy={sx1.sy(d.x[1])}
                r="5.5"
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
          <div className="seg" role="radiogroup" aria-label={tx('Dataset', 'Dataset')}>
            {kinds.map(([id, name]) => (
              <button key={id} role="radio" aria-checked={kind === id} className={kind === id ? 'on' : ''} onClick={() => setKind(id)}>
                {name}
              </button>
            ))}
          </div>
          <Status ok={ok}>accuracy {Math.round(acc * 100)}%</Status>
        </>
      }
    />
  );
}

/* ---------- Evaluation: overfit on purpose ---------- */
const AQ = toPoints(aqi, 'temp', 'aqi');
const AQ_SPLIT = trainTestSplit(AQ.length, 0.3, 11);
const AQ_TRAIN = AQ_SPLIT.train.map((i) => AQ[i]);
const AQ_TEST = AQ_SPLIT.test.map((i) => AQ[i]);
const sAqi = makeScale(40, 400, W, H, { l: 42, r: 14, t: 32, b: 30 }, 10, 0);
function Overfit({ won, onWin }) {
  const { tx } = useLang();
  const [deg, setDeg] = useState(1);
  const fit = useMemo(() => polyFit(AQ_TRAIN, deg), [deg]);
  const tr = mseOf(fit.predict, AQ_TRAIN);
  const te = mseOf(fit.predict, AQ_TEST);
  const ok = te > 5 * tr;
  useGoal(ok, won, onWin);
  const d = Array.from({ length: 121 }, (_, i) => {
    const x = 10 + (i / 120) * 30;
    return `${i ? 'L' : 'M'}${sAqi.sx(x)},${sAqi.sy(Math.max(-60, Math.min(460, fit.predict(x))))}`;
  }).join(' ');
  return (
    <Arena
      stage={
        <Stage dataset={aqi} label={tx('filled = training, ringed = test', 'bhare = training, daire = test')}>
          <Readouts
            items={[
              { label: 'degree', value: deg },
              { label: tx('train MSE', 'train MSE'), value: Math.round(tr) },
              { label: tx('test MSE', 'test MSE'), value: Math.round(te), hl: true },
            ]}
          />
          <svg
            className="diagram"
            viewBox={VIEW}
            role="img"
            aria-label={tx('A polynomial fitted to AQI against temperature', 'Temperature ke muqablay AQI par polynomial')}
          >
            <defs>
              <clipPath id="bi-aqi">
                <rect x={sAqi.sx(10)} y={sAqi.sy(400)} width={sAqi.sx(40) - sAqi.sx(10)} height={sAqi.sy(0) - sAqi.sy(400)} />
              </clipPath>
            </defs>
            <Grid s={sAqi} xLabel={tx('temperature (°C)', 'darja hararat (°C)')} yLabel="AQI" />
            <path d={d} fill="none" stroke="var(--accent)" strokeWidth="3" clipPath="url(#bi-aqi)" />
            {AQ_TRAIN.map((p, i) => (
              <circle key={'a' + i} cx={sAqi.sx(p.x)} cy={sAqi.sy(p.y)} r="5.5" fill="var(--ink)" />
            ))}
            {AQ_TEST.map((p, i) => (
              <circle key={'b' + i} cx={sAqi.sx(p.x)} cy={sAqi.sy(p.y)} r="6" fill="var(--card)" stroke="var(--accent)" strokeWidth="3" />
            ))}
          </svg>
        </Stage>
      }
      side={
        <>
          <Slider label="degree" value={deg} min={0} max={9} step={1} onChange={setDeg} />
          <Bars
            items={[
              { label: 'train', value: tr, color: 'var(--ink-3)' },
              { label: 'test', value: te },
            ]}
            format={(v) => Math.round(v).toLocaleString()}
          />
          <Status ok={ok}>test ÷ train = {sig(te / Math.max(tr, 1e-9))}</Status>
        </>
      }
    />
  );
}

/* ---------- Evaluation: accuracy paradox ---------- */
const PATIENTS = (() => {
  const r = rng(21);
  return Array.from({ length: 100 }, (_, i) => {
    const sick = i % 20 === 7 ? 1 : 0;
    const score = sick ? 0.45 + r() * 0.45 : Math.max(0, Math.min(0.85, 0.25 + gauss(r) * 0.15));
    return { sick, score };
  });
})();
function AccuracyParadox({ won, onWin }) {
  const { tx } = useLang();
  const [th, setTh] = useState(0.5);
  const pred = PATIENTS.map((p) => (p.score >= th ? 1 : 0));
  const cm = confusion(
    PATIENTS.map((p) => p.sick),
    pred
  );
  const acc = accuracyOf(cm);
  const rec = recall(cm);
  const ok = acc >= 0.95 && cm.tp === 0;
  useGoal(ok, won, onWin);
  const col = (p, y) => (p.sick ? (y ? 'var(--good)' : 'var(--bad)') : y ? 'var(--c3)' : 'var(--line-2)');
  return (
    <Arena
      stage={
        <Stage label={tx('100 patients, 5 are sick (ringed)', '100 mareez, 5 beemar (daire wale)')}>
          <Readouts
            items={[
              { label: 'accuracy', value: Math.round(acc * 100) + '%', hl: true },
              { label: 'recall', value: Math.round(rec * 100) + '%' },
              { label: tx('flagged', 'nishaan zada'), value: cm.tp + cm.fp },
            ]}
          />
          <svg className="diagram" viewBox={VIEW} role="img" aria-label={tx('A grid of 100 patients', '100 mareezon ka grid')}>
            {PATIENTS.map((p, i) => {
              const cx = 80 + (i % 10) * 30;
              const cy = 50 + Math.floor(i / 10) * 26;
              return <circle key={i} cx={cx} cy={cy} r="9" fill={col(p, pred[i])} stroke={p.sick ? 'var(--ink)' : 'none'} strokeWidth="3" />;
            })}
          </svg>
        </Stage>
      }
      side={
        <>
          <Slider label={tx('flag if risk ≥', 'agar risk ≥')} value={th} min={0} max={1} step={0.01} onChange={setTh} />
          <ul className="legend-list">
            <li>
              <i style={{ background: 'var(--good)' }} /> {tx('sick, caught', 'beemar, pakra')}
            </li>
            <li>
              <i style={{ background: 'var(--bad)' }} /> {tx('sick, missed', 'beemar, choot gaya')}
            </li>
            <li>
              <i style={{ background: 'var(--c3)' }} /> {tx('healthy, false alarm', 'sehatmand, ghalat alarm')}
            </li>
          </ul>
          <Status ok={ok}>
            {Math.round(acc * 100)}% · {tx('caught', 'pakre')} {cm.tp}/5
          </Status>
        </>
      }
    />
  );
}

export const BREAK_COMPONENTS = {
  'flip-slope': FlipSlope,
  'one-point': OnePoint,
  'bad-start': BadStart,
  'k-trap': KTrap,
  'explode-lr': ExplodeLr,
  'one-neuron': OneNeuron,
  'a-day': ADay,
  'constant-trap': ConstantTrap,
  'k-one': KOne,
  'line-fails': LineFails,
  overfit: Overfit,
  'accuracy-paradox': AccuracyParadox,
  ...BREAK_COMPONENTS_V5,
};
