// Live demos for the Common Mistakes gallery. Every demo takes `fixed`:
// false shows the mistake, true shows the same thing done right.
import { useMemo, useState } from 'react';
import { Grid, makeScale } from '../components/Plot.jsx';
import { aqi, cricket, study, toPoints } from '../data/datasets/index.js';
import { useLang } from '../i18n/LangContext.jsx';
import {
  accuracy,
  classifyAccuracy,
  forward,
  inertia,
  kmeans,
  knnNeighbours,
  knnPredict,
  linearFit,
  logistic,
  makeBlobs,
  makeNet,
  mseOf,
  netLoss,
  polyFit,
  rng,
  sig,
  trainLogistic,
  trainStep,
  trainTestSplit,
  xorData,
} from '../lib/math.js';
import { Bars, ProbMap, Sparkline } from './shared.jsx';

const MW = 440;
const MH = 250;
const PAD = { l: 42, r: 14, t: 18, b: 28 };
const ms = (xMin, xMax, yMin, yMax) => makeScale(xMax, yMax, MW, MH, PAD, xMin, yMin);
const Svg = ({ label, children }) => (
  <svg className="diagram mini" viewBox={`0 0 ${MW} ${MH}`} role="img" aria-label={label}>
    {children}
  </svg>
);
const Note = ({ children, bad }) => <p className={'demo-note ' + (bad ? 'bad' : 'good')}>{children}</p>;
const path = (s, f, lo, hi, n = 80) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = lo + ((hi - lo) * i) / n;
    return `${i ? 'L' : 'M'}${s.sx(x)},${s.sy(f(x))}`;
  }).join(' ');
const KCOL = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];

/* ---------- Regression ---------- */
const CR = toPoints(cricket);
const CR_LINE = linearFit(CR);
function Extrapolate({ fixed }) {
  const { tx } = useLang();
  const s = ms(-5, 130, -20, 200);
  const lo = Math.min(...CR.map((p) => p.x));
  const hi = Math.max(...CR.map((p) => p.x));
  const at0 = CR_LINE.b;
  const at120 = CR_LINE.m * 120 + CR_LINE.b;
  return (
    <>
      <Svg label={tx('Runs against balls with a fitted line', 'Balls ke muqablay runs aur line')}>
        {fixed && <rect x={s.sx(lo)} y={s.sy(200)} width={s.sx(hi) - s.sx(lo)} height={s.sy(-20) - s.sy(200)} fill="var(--good-soft)" />}
        <Grid s={s} ticks={6} />
        <path d={path(s, (x) => CR_LINE.m * x + CR_LINE.b, fixed ? lo : 0, fixed ? hi : 120)} stroke="var(--accent)" strokeWidth="3" fill="none" />
        {CR.map((p) => (
          <circle key={p.id} cx={s.sx(p.x)} cy={s.sy(p.y)} r="4.5" fill="var(--ink)" />
        ))}
        {!fixed && (
          <>
            <circle cx={s.sx(0)} cy={s.sy(at0)} r="7" fill="var(--bad)" />
            <circle cx={s.sx(120)} cy={s.sy(at120)} r="7" fill="var(--bad)" />
          </>
        )}
      </Svg>
      {fixed ? (
        <Note>
          {tx(`Predictions only between ${lo} and ${hi} balls, where we have data.`, `Predictions sirf ${lo} aur ${hi} balls ke darmiyan, jahan data hai.`)}
        </Note>
      ) : (
        <Note bad>
          {tx('0 balls →', '0 balls →')} {sig(at0)} runs · 120 balls → {Math.round(at120)} runs
        </Note>
      )}
    </>
  );
}

const MONTHLY = aqi.rows.map((r) => ({ x: r.month, y: r.aqi }));
function CurveLine({ fixed }) {
  const { tx } = useLang();
  const s = ms(0.5, 12.5, 0, 420);
  const fit = polyFit(MONTHLY, fixed ? 2 : 1);
  const r2 = 1 - mseOf(fit.predict, MONTHLY) / mseOf(() => MONTHLY.reduce((a, p) => a + p.y, 0) / MONTHLY.length, MONTHLY);
  return (
    <>
      <Svg label={tx('AQI by month', 'Mahine ke hisaab se AQI')}>
        <Grid s={s} ticks={6} xLabel={tx('month', 'mahina')} yLabel="AQI" />
        {MONTHLY.map((p, i) => (
          <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r="4.5" fill="var(--ink)" />
        ))}
        <path d={path(s, fit.predict, 1, 12)} stroke={fixed ? 'var(--good)' : 'var(--accent)'} strokeWidth="3" fill="none" />
      </Svg>
      <Note bad={!fixed}>
        R² = {sig(r2)} {fixed ? tx('with an x² term', 'x² term ke saath') : tx('with a straight line', 'seedhi line ke saath')}
      </Note>
    </>
  );
}

const TEMP = toPoints(aqi, 'temp', 'aqi');
function NoIntercept({ fixed }) {
  const { tx } = useLang();
  const s = ms(0, 42, 0, 420);
  const full = linearFit(TEMP);
  const m0 = TEMP.reduce((a, p) => a + p.x * p.y, 0) / TEMP.reduce((a, p) => a + p.x * p.x, 0);
  const line = fixed ? full : { m: m0, b: 0 };
  const err = mseOf((x) => line.m * x + line.b, TEMP);
  return (
    <>
      <Svg label={tx('AQI against temperature', 'Temperature ke muqablay AQI')}>
        <Grid s={s} ticks={6} xLabel="°C" yLabel="AQI" />
        {TEMP.map((p, i) => (
          <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r="4.5" fill="var(--ink)" />
        ))}
        <path d={path(s, (x) => line.m * x + line.b, 0, 42)} stroke={fixed ? 'var(--good)' : 'var(--accent)'} strokeWidth="3" fill="none" />
      </Svg>
      <Note bad={!fixed}>
        MSE = {Math.round(err).toLocaleString()} {fixed ? tx('(intercept free)', '(intercept azaad)') : tx('(forced through 0)', '(zabardasti 0 se)')}
      </Note>
    </>
  );
}

/* ---------- Clustering ---------- */
const BL = makeBlobs(7).points;
const s10 = ms(0, 10, 0, 10);
function Clusters({ pts, labels, centroids }) {
  return (
    <>
      {pts.map((p, i) => (
        <circle key={i} cx={s10.sx(p.x)} cy={s10.sy(p.y)} r="4.5" fill={KCOL[labels[i] % 5]} />
      ))}
      {centroids?.map((c, i) => (
        <rect
          key={'c' + i}
          x={s10.sx(c.x) - 6}
          y={s10.sy(c.y) - 6}
          width="12"
          height="12"
          transform={`rotate(45 ${s10.sx(c.x)} ${s10.sy(c.y)})`}
          fill={KCOL[i % 5]}
          stroke="var(--ink)"
          strokeWidth="2"
        />
      ))}
    </>
  );
}
function NoScaling({ fixed }) {
  const { tx } = useLang();
  // Same points, but unscaled the y feature is stored in rupees (× 1000), so it dominates every distance.
  const labels = useMemo(() => kmeans(fixed ? BL : BL.map((p) => ({ x: p.x, y: p.y * 1000 })), 3, 1).labels, [fixed]);
  return (
    <>
      <Svg label={tx('Clusters found by K-Means', 'K-Means ke clusters')}>
        <Grid
          s={s10}
          ticks={5}
          xLabel={tx('size (marla)', 'size (marla)')}
          yLabel={fixed ? tx('price (scaled)', 'qeemat (scaled)') : tx('price (Rs 000s)', 'qeemat (hazaar Rs)')}
        />
        <Clusters pts={BL} labels={labels} />
      </Svg>
      <Note bad={!fixed}>
        {fixed
          ? tx('Scaled: the three real groups.', 'Scaled: teen asal groups.')
          : tx('Unscaled: sliced into bands by price only.', 'Bina scale: sirf qeemat se pattiyon mein kata hua.')}
      </Note>
    </>
  );
}

function OneRun({ fixed }) {
  const { tx } = useLang();
  const runs = useMemo(() => Array.from({ length: 10 }, (_, i) => kmeans(BL, 3, i + 1)).map((h) => ({ ...h, v: inertia(BL, h.labels, h.centroids) })), []);
  const bad = runs.reduce((a, b) => (b.v > a.v ? b : a));
  const best = runs.reduce((a, b) => (b.v < a.v ? b : a));
  const h = fixed ? best : bad;
  return (
    <>
      <Svg label={tx('K-Means result', 'K-Means ka nateeja')}>
        <Grid s={s10} ticks={5} />
        <Clusters pts={BL} labels={h.labels} centroids={h.centroids} />
      </Svg>
      <Note bad={!fixed}>
        inertia {sig(h.v)} {fixed ? tx('(best of 10 runs)', '(10 runs mein behtareen)') : tx('(one unlucky run)', '(ek bad-qismat run)')}
      </Note>
    </>
  );
}

function KByInertia({ fixed }) {
  const { tx } = useLang();
  const k = fixed ? 3 : 10;
  const h = useMemo(() => kmeans(BL, k, 1), [k]);
  return (
    <>
      <Svg label={tx('K-Means result', 'K-Means ka nateeja')}>
        <Grid s={s10} ticks={5} />
        <Clusters pts={BL} labels={h.labels} centroids={h.centroids} />
      </Svg>
      <Note bad={!fixed}>
        K = {k} · inertia {sig(inertia(BL, h.labels, h.centroids))}{' '}
        {fixed ? tx('(the elbow)', '(elbow)') : tx('(lowest, but meaningless)', '(sab se kam, magar bematlab)')}
      </Note>
    </>
  );
}

/* ---------- Neural networks ---------- */
const XOR = xorData(5, 10);
function trainCurve(net, data, lr, epochs = 300) {
  const ys = [netLoss(net, data)];
  let n = net;
  for (let e = 0; e < epochs; e++) {
    n = trainStep(n, data, lr);
    if (e % 6 === 5) ys.push(netLoss(n, data));
  }
  return { ys, net: n };
}
function LrHigh({ fixed }) {
  const { tx } = useLang();
  const r = useMemo(() => trainCurve(makeNet(4, 11), XOR, fixed ? 1 : 30), [fixed]);
  return (
    <>
      <Sparkline ys={r.ys} w={440} h={150} label={tx('loss during training', 'training ke dauran loss')} />
      <Note bad={!fixed}>
        learning rate {fixed ? 1 : 30} · {tx('final loss', 'aakhri loss')} {sig(r.ys[r.ys.length - 1])}
      </Note>
    </>
  );
}
function NoNormalise({ fixed }) {
  const { tx } = useLang();
  const r = useMemo(() => {
    const data = fixed ? XOR : XOR.map((d) => ({ x: [d.x[0] * 100, d.x[1] * 100], t: d.t }));
    const out = trainCurve(makeNet(4, 11), data, 0.5);
    return { ...out, acc: accuracy(out.net, data) };
  }, [fixed]);
  return (
    <>
      <Sparkline ys={r.ys} w={440} h={150} label={tx('loss during training', 'training ke dauran loss')} />
      <Note bad={!fixed}>
        {fixed ? tx('inputs in −1…1', 'inputs −1…1 mein') : tx('inputs in −100…100', 'inputs −100…100 mein')} · accuracy {Math.round(r.acc * 100)}%
      </Note>
    </>
  );
}
function ZeroInit({ fixed }) {
  const { tx } = useLang();
  const r = useMemo(() => {
    const n = makeNet(4, 11);
    const start = fixed ? n : { ...n, W1: n.W1.map(() => [0, 0]), b1: n.b1.map(() => 0), W2: n.W2.map(() => 0), b2: 0 };
    const out = trainCurve(start, XOR, 1);
    return { ...out, acc: accuracy(out.net, XOR) };
  }, [fixed]);
  const s = ms(-1, 1, -1, 1);
  return (
    <>
      <Svg label={tx('What the trained network predicts', 'Trained network kya predict karta hai')}>
        <ProbMap s={s} f={(x, y) => forward(r.net, [x, y]).y} nx={26} ny={16} />
        <Grid s={s} ticks={4} />
        {XOR.map((d, i) => (
          <circle key={i} cx={s.sx(d.x[0])} cy={s.sy(d.x[1])} r="4.5" fill={d.t ? 'var(--c2)' : 'var(--accent)'} />
        ))}
      </Svg>
      <Note bad={!fixed}>
        {fixed ? tx('random start', 'random start') : tx('all weights 0', 'saare weights 0')} · accuracy {Math.round(r.acc * 100)}%
      </Note>
    </>
  );
}

/* ---------- Big-O ---------- */
function useN(initial) {
  const [e, setE] = useState(initial);
  return [Math.round(10 ** e), e, setE];
}
function NSlider({ e, setE, n }) {
  return (
    <div className="slider-row">
      <label htmlFor={undefined}>n</label>
      <input type="range" min={2} max={6} step={0.1} value={e} aria-label="n" onChange={(ev) => setE(parseFloat(ev.target.value))} />
      <output>{n.toLocaleString()}</output>
    </div>
  );
}
const time = (steps) => {
  const s = steps / 1e8;
  return s < 1 ? `${Math.max(1, Math.round(s * 1000))} ms` : s < 120 ? `${sig(s)} s` : s < 7200 ? `${sig(s / 60)} min` : `${sig(s / 3600)} h`;
};
function HiddenLoop({ fixed }) {
  const { tx } = useLang();
  const [n, e, setE] = useN(4);
  const steps = fixed ? 2 * n : n * n;
  return (
    <>
      <pre className="code-block mini-code">
        {fixed
          ? 'seen = set(ids)\nfor x in orders:\n    if x in seen:      # O(1)\n        ...'
          : 'for x in orders:\n    if x in ids:       # walks the list!\n        ...'}
      </pre>
      <NSlider e={e} setE={setE} n={n} />
      <Note bad={!fixed}>
        {steps.toLocaleString()} {tx('steps', 'steps')} ≈ {time(steps)}
      </Note>
    </>
  );
}
function SmallTest({ fixed }) {
  const { tx } = useLang();
  const n = fixed ? 1e6 : 100;
  return (
    <>
      <Bars
        items={[
          { label: 'O(n)', value: n, color: 'var(--c2)' },
          { label: 'O(n²)', value: n * n },
        ]}
        format={(v) => time(v)}
        max={fixed ? 1e12 : 1e4}
      />
      <Note bad={!fixed}>
        n = {n.toLocaleString()}:{' '}
        {fixed ? tx('the O(n²) code takes hours.', 'O(n²) code ghanton leta hai.') : tx('both look instant.', 'dono foran lagte hain.')}
      </Note>
    </>
  );
}
function SortInLoop({ fixed }) {
  const { tx } = useLang();
  const [n, e, setE] = useN(4);
  const lg = Math.log2(n);
  const steps = fixed ? n * lg + n : n * n * lg;
  return (
    <>
      <pre className="code-block mini-code">
        {fixed ? 'scores.sort()          # once\nfor s in new_scores:\n    ...' : 'for s in new_scores:\n    scores.sort()      # every time!\n    ...'}
      </pre>
      <NSlider e={e} setE={setE} n={n} />
      <Note bad={!fixed}>
        {Math.round(steps).toLocaleString()} {tx('steps', 'steps')} ≈ {time(steps)}
      </Note>
    </>
  );
}

/* ---------- Classification ---------- */
const STU = study.rows;
const sS = ms(0, 8, 40, 100);
function StudyDots() {
  return STU.map((r, i) => (
    <circle key={i} cx={sS.sx(r.hours)} cy={sS.sy(r.attendance)} r="4.5" fill={r.pass ? 'var(--c2)' : 'var(--accent)'} stroke="var(--card)" strokeWidth="1" />
  ));
}
function KnnNoScale({ fixed }) {
  const { tx, L } = useLang();
  const feat = (h, a) => (fixed ? [h / 8, (a - 40) / 60] : [h, a]);
  const train = STU.map((r) => ({ x: feat(r.hours, r.attendance), t: r.pass }));
  const loo =
    STU.filter(
      (r, i) =>
        knnPredict(
          train.filter((_, j) => j !== i),
          feat(r.hours, r.attendance),
          5
        ).label === r.pass
    ).length / STU.length;
  return (
    <>
      <Svg label={tx('k-NN prediction map', 'k-NN ka naqsha')}>
        <ProbMap s={sS} f={(h, a) => knnPredict(train, feat(h, a), 5).label} nx={32} ny={18} />
        <Grid s={sS} ticks={5} xLabel={L(study.x.label)} />
        <StudyDots />
      </Svg>
      <Note bad={!fixed}>
        {fixed ? tx('scaled features', 'scaled features') : tx('raw features', 'kachay features')} ·{' '}
        {tx('accuracy on held-out students', 'alag rakhe students par accuracy')} {Math.round(loo * 100)}%
      </Note>
    </>
  );
}
function EvenK({ fixed }) {
  const { tx, L } = useLang();
  const k = fixed ? 5 : 4;
  const train = STU.map((r) => ({ x: [r.hours / 8, (r.attendance - 40) / 60], t: r.pass }));
  let ties = 0;
  const f = (h, a) => {
    const nb = knnNeighbours(train, [h / 8, (a - 40) / 60], k);
    const ones = nb.filter((n) => n.t === 1).length;
    if (ones * 2 === k) {
      ties++;
      return 0.5;
    }
    return ones * 2 > k ? 1 : 0;
  };
  const cells = [];
  const nx = 32;
  const ny = 18;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const h = ((i + 0.5) / nx) * 8;
      const a = 40 + ((j + 0.5) / ny) * 60;
      const p = f(h, a);
      cells.push({ i, j, p });
    }
  const cw = (sS.sx(8) - sS.sx(0)) / nx;
  const ch = (sS.sy(40) - sS.sy(100)) / ny;
  return (
    <>
      <Svg label={tx('k-NN map with ties', 'Barabari ke saath k-NN naqsha')}>
        {cells.map((c) => (
          <rect
            key={c.i + '-' + c.j}
            x={sS.sx(0) + c.i * cw}
            y={sS.sy(40) - (c.j + 1) * ch}
            width={cw + 0.5}
            height={ch + 0.5}
            fill={c.p === 0.5 ? 'var(--ink-3)' : c.p ? 'var(--c2)' : 'var(--accent)'}
            opacity={c.p === 0.5 ? 0.55 : 0.16}
          />
        ))}
        <Grid s={sS} ticks={5} xLabel={L(study.x.label)} />
        <StudyDots />
      </Svg>
      <Note bad={!fixed}>
        k = {k} · {ties} {tx('tied cells', 'barabar khane')}
      </Note>
    </>
  );
}
const ONE = STU.map((r) => ({ x: r.hours, y: r.pass }));
const ONE_LINE = linearFit(ONE);
const ONE_LOG = trainLogistic(
  STU.map((r) => ({ x: [r.hours], t: r.pass })),
  { lr: 0.5, epochs: 3000 }
);
function LineForClasses({ fixed }) {
  const { tx, L } = useLang();
  const s = ms(0, 10, -0.4, 1.4);
  const f = fixed ? (x) => logistic(ONE_LOG.w, ONE_LOG.b, [x]) : (x) => ONE_LINE.m * x + ONE_LINE.b;
  return (
    <>
      <Svg label={tx('Pass or fail against study hours', 'Parhai ke ghanton ke muqablay pass ya fail')}>
        <rect x={s.sx(0)} y={s.sy(1.4)} width={s.sx(10) - s.sx(0)} height={s.sy(1) - s.sy(1.4)} fill="var(--bad-soft)" />
        <rect x={s.sx(0)} y={s.sy(0)} width={s.sx(10) - s.sx(0)} height={s.sy(-0.4) - s.sy(0)} fill="var(--bad-soft)" />
        <Grid s={s} ticks={5} xLabel={L(study.x.label)} />
        {ONE.map((p, i) => (
          <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r="4.5" fill={p.y ? 'var(--c2)' : 'var(--accent)'} />
        ))}
        <path d={path(s, f, 0, 10)} stroke={fixed ? 'var(--good)' : 'var(--accent)'} strokeWidth="3" fill="none" />
      </Svg>
      <Note bad={!fixed}>
        {tx('at 10 hours:', '10 ghanton par:')} {sig(f(10))} {fixed ? tx('(a real probability)', '(asal probability)') : tx('(above 1!)', '(1 se zyada!)')}
      </Note>
    </>
  );
}

/* ---------- Evaluation ---------- */
const SPLIT = trainTestSplit(TEMP.length, 0.3, 11);
const TR = SPLIT.train.map((i) => TEMP[i]);
const TE = SPLIT.test.map((i) => TEMP[i]);
const FIT9 = polyFit(TR, 9);
function TestOnTrain({ fixed }) {
  const { tx } = useLang();
  const tr = mseOf(FIT9.predict, TR);
  const te = mseOf(FIT9.predict, TE);
  return (
    <>
      <Bars
        items={
          fixed
            ? [
                { label: tx('train', 'train'), value: tr, color: 'var(--ink-3)' },
                { label: tx('test', 'test'), value: te },
              ]
            : [{ label: tx('train', 'train'), value: tr, color: 'var(--ink-3)' }]
        }
        max={fixed ? undefined : 2000}
        format={(v) => Math.round(v).toLocaleString()}
      />
      <Note bad={!fixed}>
        {fixed
          ? tx(`Honest number: test MSE ${Math.round(te).toLocaleString()}.`, `Imaandar number: test MSE ${Math.round(te).toLocaleString()}.`)
          : tx(`“MSE only ${Math.round(tr)}, great model!”`, `“MSE sirf ${Math.round(tr)}, zabardast model!”`)}
      </Note>
    </>
  );
}
function Peeking({ fixed }) {
  const { tx } = useLang();
  const [seed, setSeed] = useState(1);
  const r = useMemo(() => {
    const g = rng(seed * 31);
    const test = Array.from({ length: 10 }, () => (g() < 0.5 ? 1 : 0));
    const fresh = Array.from({ length: 200 }, () => (g() < 0.5 ? 1 : 0));
    let best = null;
    for (let m = 0; m < 30; m++) {
      const mg = rng(seed * 1000 + m);
      const guess = () => (mg() < 0.5 ? 1 : 0);
      const acc = test.filter((t) => guess() === t).length / test.length;
      if (!best || acc > best.acc) best = { m, acc };
    }
    const fg = rng(seed * 1000 + best.m + 77);
    const freshAcc = fresh.filter((t) => (fg() < 0.5 ? 1 : 0) === t).length / fresh.length;
    return { test: best.acc, fresh: freshAcc };
  }, [seed]);
  return (
    <>
      <Bars
        items={
          fixed
            ? [
                { label: tx('test set', 'test set'), value: r.test, color: 'var(--ink-3)' },
                { label: tx('new data', 'naya data'), value: r.fresh },
              ]
            : [{ label: tx('test set', 'test set'), value: r.test }]
        }
        max={1}
        format={(v) => Math.round(v * 100) + '%'}
      />
      <div className="btn-row">
        <button className="btn sm" onClick={() => setSeed((s) => s + 1)}>
          {tx('Try 30 new coin flips', '30 naye sikke uchhaalein')}
        </button>
      </div>
      <Note bad={!fixed}>
        {fixed
          ? tx('On fresh data the “best” model is a coin flip again.', 'Naye data par “behtareen” model phir sikka uchhaal hai.')
          : tx('Best of 30 random guessers on the test set.', 'Test set par 30 random andaaz lagane walon mein behtareen.')}
      </Note>
    </>
  );
}
const NRM = STU.map((r) => ({ x: [r.hours / 8, (r.attendance - 40) / 60], t: r.pass }));
const SPLIT_ACCS = Array.from({ length: 20 }, (_, i) => {
  const S = trainTestSplit(NRM.length, 0.3, i + 1);
  const tr = S.train.map((j) => NRM[j]);
  return classifyAccuracy(
    (x) => knnPredict(tr, x, 5).label,
    S.test.map((j) => NRM[j])
  );
});
function OneSplit({ fixed }) {
  const { tx } = useLang();
  const avg = SPLIT_ACCS.reduce((a, b) => a + b, 0) / SPLIT_ACCS.length;
  const s = ms(0.5, 1.02, 0, 1);
  return (
    <>
      <Svg label={tx('Test accuracy for 20 different splits', '20 mukhtalif splits ki test accuracy')}>
        <Grid s={s} ticks={5} xLabel={tx('test accuracy', 'test accuracy')} />
        {(fixed ? SPLIT_ACCS : [SPLIT_ACCS[0]]).map((a, i) => (
          <circle key={i} cx={s.sx(a)} cy={s.sy(0.15 + ((i * 7) % 20) * 0.035)} r="7" fill="var(--accent)" opacity="0.8" />
        ))}
        {fixed && <line x1={s.sx(avg)} x2={s.sx(avg)} y1={s.sy(0)} y2={s.sy(1)} stroke="var(--good)" strokeWidth="3" />}
      </Svg>
      <Note bad={!fixed}>
        {fixed
          ? tx(
              `20 splits: average ${Math.round(avg * 100)}%, range ${Math.round(Math.min(...SPLIT_ACCS) * 100)}–${Math.round(Math.max(...SPLIT_ACCS) * 100)}%.`,
              `20 splits: average ${Math.round(avg * 100)}%, range ${Math.round(Math.min(...SPLIT_ACCS) * 100)}–${Math.round(Math.max(...SPLIT_ACCS) * 100)}%.`
            )
          : tx(`One split: “${Math.round(SPLIT_ACCS[0] * 100)}% accurate!”`, `Ek split: “${Math.round(SPLIT_ACCS[0] * 100)}% accurate!”`)}
      </Note>
    </>
  );
}

// Data-driven demo used by the chapter 7–15 mistakes (see src/data/mistakesV5.js).
export function GenericDemo({ demo, fixed }) {
  const { L } = useLang();
  const side = fixed ? 'good' : 'bad';
  const fmt = demo.fmt === 'pct' ? (v) => Math.round(v * 100) + '%' : (v) => (Math.abs(v) < 0.01 && v !== 0 ? v : sig(v)).toLocaleString();
  return (
    <>
      {demo.code && <pre className="code-block mini-code">{demo.code[side]}</pre>}
      <Bars items={demo.bars[side].map(([label, value]) => ({ label, value, color: fixed ? 'var(--good)' : 'var(--accent)' }))} max={demo.max} format={fmt} />
      <Note bad={!fixed}>{L(demo.note[side])}</Note>
    </>
  );
}

export const MISTAKE_DEMOS = {
  extrapolate: Extrapolate,
  'curve-line': CurveLine,
  'no-intercept': NoIntercept,
  'no-scaling': NoScaling,
  'one-run': OneRun,
  'k-by-inertia': KByInertia,
  'lr-high': LrHigh,
  'no-normalise': NoNormalise,
  'zero-init': ZeroInit,
  'hidden-loop': HiddenLoop,
  'small-test': SmallTest,
  'sort-in-loop': SortInLoop,
  'knn-no-scale': KnnNoScale,
  'even-k': EvenK,
  'line-for-classes': LineForClasses,
  'test-on-train': TestOnTrain,
  peeking: Peeking,
  'one-split': OneSplit,
};
