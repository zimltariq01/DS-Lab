import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid, makeScale, W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { ProbMap } from '../challenges/shared.jsx';
import {
  bestSplit,
  buildTree,
  classifyAccuracy,
  forestProba,
  gini,
  lassoFit,
  mean,
  noisyClasses,
  pca,
  randomForest,
  ridgeFit,
  round,
  scaleColumns,
  sig,
  trainTestSplit,
  treeDepth,
  treeLeaves,
  treePredict,
  treeRegions,
  varianceAlong,
} from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';
import { grades, houseFeatures, study, subjects } from '../data/datasets/index.js';
import { HOUSE_FEATURES } from '../data/datasets/houseFeatures.js';
import { SUBJECTS } from '../data/datasets/subjects.js';

const PAD = { l: 42, r: 14, t: 32, b: 30 };
const COL1 = 'var(--c2)';
const COL0 = 'var(--accent)';

/* ---------- 1. One split ---------- */
export const STU = study.rows.map((r) => ({ x: [r.hours, r.attendance], t: r.marks >= 50 ? 1 : 0 }));

export function splitScore(data, f, thr) {
  const L = data.filter((d) => d.x[f] <= thr).map((d) => d.t);
  const R = data.filter((d) => d.x[f] > thr).map((d) => d.t);
  return { L, R, gl: gini(L), gr: gini(R), score: (L.length * gini(L) + R.length * gini(R)) / data.length };
}

function SplitView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => makeScale(8, 100, W, H, PAD, 0, 40), []);
  const best = useMemo(() => bestSplit(STU), []);
  const [f, setF] = useState(0);
  const [thrUser, setThrUser] = useState(null);
  const thr = thrUser ?? (step >= 4 ? best.thr : f === 0 ? 2 : 70);
  const feat = step >= 4 && thrUser == null ? best.feature : f;
  const sc = splitScore(STU, feat, thr);
  const show = step >= 1;
  const lo = feat === 0 ? 0 : 40;
  const hi = feat === 0 ? 8 : 100;
  const curve = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const t = lo + ((hi - lo) * i) / 60;
      pts.push({ t, v: splitScore(STU, feat, t).score });
    }
    return pts;
  }, [feat, lo, hi]);
  const cx = W - 160;
  const cy = 40;
  const pct = (a) => (a.length ? Math.round((100 * a.filter((t) => t).length) / a.length) : 0);
  return (
    <>
      <Stage dataset={study} label={show ? `${feat === 0 ? 'hours' : 'attendance'} ≤ ${sig(thr)}` : tx('pass or fail', 'pass ya fail')}>
        <svg className="diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tx('Students split by one question', 'Students ek sawal se bate hue')}>
          {show && feat === 0 && (
            <>
              <rect x={s.sx(0)} y={s.sy(100)} width={s.sx(thr) - s.sx(0)} height={s.sy(40) - s.sy(100)} fill="var(--ink-3)" opacity="0.08" />
              <motion.line initial={false} animate={{ x1: s.sx(thr), x2: s.sx(thr) }} y1={s.sy(40)} y2={s.sy(100)} stroke="var(--ink)" strokeWidth="3" />
            </>
          )}
          {show && feat === 1 && (
            <>
              <rect x={s.sx(0)} y={s.sy(thr)} width={s.sx(8) - s.sx(0)} height={s.sy(40) - s.sy(thr)} fill="var(--ink-3)" opacity="0.08" />
              <motion.line initial={false} animate={{ y1: s.sy(thr), y2: s.sy(thr) }} x1={s.sx(0)} x2={s.sx(8)} stroke="var(--ink)" strokeWidth="3" />
            </>
          )}
          <Grid s={s} xLabel={L(study.x.label)} yLabel={L(study.x2.label)} />
          {STU.map((d, i) => (
            <circle key={i} cx={s.sx(d.x[0])} cy={s.sy(d.x[1])} r="6.5" fill={d.t ? COL1 : COL0} stroke="var(--card)" strokeWidth="2" />
          ))}
          {step >= 2 && (
            <g fontSize="10.5" fontWeight="700" pointerEvents="none">
              <text x={feat === 0 ? s.sx(thr) - 6 : s.sx(0.2)} y={feat === 0 ? s.sy(44) : s.sy(thr) + 14} textAnchor={feat === 0 ? 'end' : 'start'}>
                {tx('yes', 'haan')}: n={sc.L.length}, Gini {round(sc.gl, 2)}
              </text>
              <text x={feat === 0 ? s.sx(thr) + 6 : s.sx(0.2)} y={feat === 0 ? s.sy(44) : s.sy(thr) - 6}>
                {tx('no', 'na')}: n={sc.R.length}, Gini {round(sc.gr, 2)}
              </text>
            </g>
          )}
          {step >= 4 && (
            <g pointerEvents="none">
              <rect x={cx} y={cy} width="146" height="70" rx="8" fill="var(--card)" stroke="var(--line)" />
              <text x={cx + 8} y={cy + 14} fontSize="9.5" fontWeight="700">
                {tx('split score by threshold', 'har hadd ka split score')}
              </text>
              <path
                d={curve.map((p, i) => `${i ? 'L' : 'M'}${cx + 8 + ((p.t - lo) / (hi - lo)) * 130},${cy + 62 - (p.v / 0.5) * 40}`).join(' ')}
                fill="none"
                stroke="var(--c4)"
                strokeWidth="2"
              />
              <circle cx={cx + 8 + ((thr - lo) / (hi - lo)) * 130} cy={cy + 62 - (sc.score / 0.5) * 40} r="4" fill="var(--accent)" />
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('pass on the yes side', 'haan taraf pass'), value: show ? pct(sc.L) + '%' : '–' },
            { label: tx('pass on the no side', 'na taraf pass'), value: show ? pct(sc.R) + '%' : '–' },
            { label: tx('weighted Gini', 'weighted Gini'), value: step >= 3 ? round(sc.score, 3) : '–', hl: step >= 3 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('Gini of the yes side', 'haan taraf ki Gini'),
            f: `1 − ${round(pct(sc.L) / 100, 2)}² − ${round(1 - pct(sc.L) / 100, 2)}²`,
            v: round(sc.gl, 3),
          },
          {
            label: tx('Gini of the no side', 'na taraf ki Gini'),
            f: `1 − ${round(pct(sc.R) / 100, 2)}² − ${round(1 - pct(sc.R) / 100, 2)}²`,
            v: round(sc.gr, 3),
          },
          {
            label: tx('weighted', 'weighted'),
            f: `(${sc.L.length}·${round(sc.gl, 3)} + ${sc.R.length}·${round(sc.gr, 3)}) / ${STU.length}`,
            v: round(sc.score, 3),
          },
          { label: tx('best split found', 'behtareen split'), f: `${best.feature === 0 ? 'hours' : 'attendance'} ≤ ${best.thr}`, v: round(best.score, 3) },
        ]}
      />
      <TryIt
        title={tx('Make your own split', 'Apna split banayein')}
        hint={tx(
          'Pick a feature and slide the threshold. Can you beat the score of the best split? (You cannot: the tree tried them all.)',
          'Feature chunein aur hadd khiskayein. Kya aap behtareen split ka score hara sakte hain? (Nahi: tree ne sab azma liye.)'
        )}
      >
        <div className="btn-row">
          {['hours', 'attendance'].map((k, i) => (
            <button
              key={k}
              className={'btn sm' + (feat === i ? ' on' : ' ghost')}
              aria-pressed={feat === i}
              onClick={() => {
                setF(i);
                setThrUser(i === 0 ? 3 : 70);
              }}
            >
              {k}
            </button>
          ))}
        </div>
        <Slider
          label={tx('threshold', 'hadd')}
          min={feat === 0 ? 0.5 : 45}
          max={feat === 0 ? 7.5 : 98}
          step={feat === 0 ? 0.25 : 1}
          value={thr}
          onChange={setThrUser}
        />
      </TryIt>
    </>
  );
}

/* ---------- shared: noisy two-class data ---------- */
export const NC = noisyClasses(4);
const NSPLIT = trainTestSplit(NC.length, 0.3, 2);
export const NTR = NSPLIT.train.map((i) => NC[i]);
export const NTE = NSPLIT.test.map((i) => NC[i]);
const isTest = new Set(NSPLIT.test);
const box = { x0: 0, x1: 10, y0: 0, y1: 10 };
const acc = (pred, data) => classifyAccuracy(pred, data);

function Regions({ s, tree, opacity = 0.22 }) {
  return (
    <g pointerEvents="none">
      {treeRegions(tree, box).map((r, i) => (
        <rect
          key={i}
          x={s.sx(r.x0)}
          y={s.sy(r.y1)}
          width={s.sx(r.x1) - s.sx(r.x0)}
          height={s.sy(r.y0) - s.sy(r.y1)}
          fill={r.p >= 0.5 ? COL1 : COL0}
          opacity={opacity}
          stroke="var(--card)"
          strokeWidth="0.8"
        />
      ))}
    </g>
  );
}

function Points({ s, sizes }) {
  return NC.map((d, i) => {
    const test = isTest.has(i);
    const k = sizes ? (sizes.get(i) ?? 0) : 1;
    return (
      <circle
        key={i}
        cx={s.sx(d.x[0])}
        cy={s.sy(d.x[1])}
        r={test ? 5 : sizes ? (k ? 3.5 + k * 1.6 : 4) : 5}
        fill={test ? 'var(--card)' : d.t ? COL1 : COL0}
        stroke={test ? (d.t ? COL1 : COL0) : 'var(--card)'}
        strokeWidth={test ? 2.5 : 1.5}
        opacity={sizes && !test && !k ? 0.25 : 1}
      />
    );
  });
}

/* ---------- 2. Growing a tree ---------- */
export const depthCurve = Array.from({ length: 10 }, (_, i) => {
  const t = buildTree(NTR, { maxDepth: i + 1 });
  return { d: i + 1, tr: acc((x) => treePredict(t, x), NTR), te: acc((x) => treePredict(t, x), NTE) };
});

function DepthView({ step }) {
  const { tx } = useLang();
  const s = useMemo(() => makeScale(10, 10, W, H, PAD, 0, 0), []);
  const [dUser, setDUser] = useState(null);
  const [minLeaf, setMinLeaf] = useState(1);
  const depth = dUser ?? [0, 1, 3, 12, 3][step];
  const tree = useMemo(() => buildTree(NTR, { maxDepth: depth >= 12 ? Infinity : depth, minLeaf }), [depth, minLeaf]);
  const trA = acc((x) => treePredict(tree, x), NTR);
  const teA = acc((x) => treePredict(tree, x), NTE);
  const cx = W - 168;
  const cy = 38;
  const px = (d) => cx + 12 + ((d - 1) / 9) * 128;
  const py = (a) => cy + 70 - ((a - 0.5) / 0.5) * 52;
  return (
    <>
      <Stage label={tx('generated points · filled = train, ringed = test', 'generated points · bhare = train, daire = test')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A decision tree carving the plane into boxes', 'Decision tree plane ko dabbon mein kaat raha hai')}
        >
          {depth > 0 && <Regions s={s} tree={tree} />}
          <Grid s={s} xLabel="x₁" yLabel="x₂" />
          <Points s={s} />
          {step >= 4 && (
            <g pointerEvents="none">
              <rect x={cx} y={cy} width="156" height="86" rx="8" fill="var(--card)" stroke="var(--line)" />
              <text x={cx + 8} y={cy + 13} fontSize="9.5" fontWeight="700">
                {tx('accuracy vs depth', 'accuracy vs depth')}
              </text>
              <path d={depthCurve.map((r, i) => `${i ? 'L' : 'M'}${px(r.d)},${py(r.tr)}`).join(' ')} fill="none" stroke="var(--ink)" strokeWidth="2" />
              <path d={depthCurve.map((r, i) => `${i ? 'L' : 'M'}${px(r.d)},${py(r.te)}`).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2" />
              <text x={cx + 148} y={cy + 26} textAnchor="end" fontSize="8.5">
                train
              </text>
              <text x={cx + 148} y={cy + 80} textAnchor="end" fontSize="8.5" style={{ fill: 'var(--accent-text)' }}>
                test
              </text>
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: 'max depth', value: depth >= 12 ? '∞' : depth || '–', hl: true },
            { label: tx('leaves', 'leaves'), value: depth ? treeLeaves(tree) : '–' },
            { label: tx('train accuracy', 'train accuracy'), value: depth ? Math.round(trA * 100) + '%' : '–' },
            { label: tx('test accuracy', 'test accuracy'), value: depth ? Math.round(teA * 100) + '%' : '–', hl: true },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('actual depth reached', 'asal depth'), f: `${treeDepth(tree)}` },
          { label: tx('leaves (boxes)', 'leaves (dabbe)'), f: `${treeLeaves(tree)}` },
          { label: tx('gap', 'farq'), f: `train ${Math.round(trA * 100)}% − test ${Math.round(teA * 100)}%`, v: Math.round((trA - teA) * 100) + ' pts' },
        ]}
      />
      <TryIt
        title={tx('Limit the tree', 'Tree ko mehdood karein')}
        hint={tx(
          'Slide max depth up to ∞ and watch islands appear around single points. Then raise the minimum leaf size: islands vanish and test accuracy often recovers.',
          'Max depth ∞ tak le jaayein aur akelay points ke gird jazeere dekhein. Phir minimum leaf size barhayein: jazeere ghaib aur test accuracy aksar wapas.'
        )}
      >
        <Slider label="max depth" min={1} max={12} step={1} value={depth || 1} onChange={setDUser} format={(v) => (v >= 12 ? '∞' : v)} />
        <Slider label={tx('min leaf size', 'min leaf size')} min={1} max={10} step={1} value={minLeaf} onChange={setMinLeaf} />
      </TryIt>
    </>
  );
}

/* ---------- 3. Random forest ---------- */
function ForestView({ step }) {
  const { tx } = useLang();
  const s = useMemo(() => makeScale(10, 10, W, H, PAD, 0, 0), []);
  const [nTrees, setNTrees] = useState(50);
  const [k, setK] = useState(1);
  const [seed, setSeed] = useState(3);
  const deep = useMemo(() => buildTree(NTR, {}), []);
  const forest = useMemo(() => randomForest(NTR, { nTrees: 100, mtry: 1, seed }), [seed]);
  const used = forest.slice(0, nTrees);
  const tk = forest[(k - 1) % forest.length];
  const sizes = useMemo(() => {
    const m = new Map();
    for (const i of tk.idx) m.set(NSPLIT.train[i], (m.get(NSPLIT.train[i]) ?? 0) + 1);
    return m;
  }, [tk]);
  const deepA = acc((x) => treePredict(deep, x), NTE);
  const forestA = acc((x) => (forestProba(used, x) >= 0.5 ? 1 : 0), NTE);
  const treeA = acc((x) => treePredict(tk.tree, x), NTE);
  const left = NTR.length - sizes.size;
  return (
    <>
      <Stage
        label={
          step >= 3
            ? tx(`${nTrees} trees voting`, `${nTrees} trees ka vote`)
            : step >= 1
              ? tx(`tree #${k}`, `tree #${k}`)
              : tx('one deep tree', 'ek gehra tree')
        }
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Decision regions of a tree and of a random forest', 'Ek tree aur random forest ke decision ilaqe')}
        >
          {step === 0 && <Regions s={s} tree={deep} />}
          {step === 2 && <Regions s={s} tree={tk.tree} />}
          {step >= 3 && <ProbMap s={s} f={(a, b) => forestProba(used, [a, b])} cols={[COL0, COL1]} />}
          <Grid s={s} xLabel="x₁" yLabel="x₂" />
          <Points s={s} sizes={step === 1 ? sizes : null} />
        </svg>
        <Readouts
          items={
            step === 1
              ? [
                  { label: tx('rows drawn', 'chuni rows'), value: tk.idx.length },
                  { label: tx('distinct rows', 'alag rows'), value: sizes.size },
                  { label: tx('left out (out-of-bag)', 'reh gayi (out-of-bag)'), value: left, hl: true },
                ]
              : [
                  { label: tx('one deep tree: test', 'ek gehra tree: test'), value: Math.round(deepA * 100) + '%' },
                  { label: tx(`tree #${k}: test`, `tree #${k}: test`), value: Math.round(treeA * 100) + '%' },
                  { label: tx('forest: test', 'forest: test'), value: step >= 3 ? Math.round(forestA * 100) + '%' : '–', hl: step >= 3 },
                ]
          }
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('bootstrap: chance a row is never drawn', 'bootstrap: row ke kabhi na chune jaane ka imkaan'),
            f: `(1 − 1/${NTR.length})^${NTR.length}`,
            v: round((1 - 1 / NTR.length) ** NTR.length, 3),
          },
          { label: tx('forest prediction', 'forest prediction'), f: 'p(pass) = (votes for pass) / (number of trees)' },
          { label: tx('test accuracy', 'test accuracy'), f: `tree ${Math.round(deepA * 100)}%  vs  forest ${Math.round(forestA * 100)}%` },
        ]}
      />
      <TryIt
        title={tx('Trees and votes', 'Trees aur votes')}
        hint={tx(
          'Flip through individual trees: each one is jumpy in its own way. Then change how many vote. A handful already helps; beyond 50 the picture barely changes.',
          'Alag alag trees palat kar dekhein: har ek apne andaaz mein be-qaraar hai. Phir badlein kitne vote dete hain. Chand trees se hi faida; 50 ke baad tasveer mushkil se badalti hai.'
        )}
      >
        <Slider label={tx('show tree #', 'tree # dikhayein')} min={1} max={20} step={1} value={k} onChange={setK} />
        <Slider label={tx('trees voting', 'vote dene wale trees')} min={1} max={100} step={1} value={nTrees} onChange={setNTrees} />
        <div className="btn-row">
          <button className="btn sm" onClick={() => setSeed((v) => v + 1)}>
            {tx('Grow a new forest', 'Naya forest ugaayein')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 4. Ridge and lasso ---------- */
const HX = houseFeatures.rows.map((r) => HOUSE_FEATURES.map((f) => r[f.key]));
const HY = houseFeatures.rows.map((r) => r.price);
const HS = scaleColumns(HX);

export function regCoefs(method, lambda) {
  const m = method === 'lasso' ? lassoFit(HS.X, HY, lambda) : ridgeFit(HS.X, HY, method === 'ols' ? 0 : lambda);
  const mse = mean(HS.X.map((r, i) => (HY[i] - m.predict(r)) ** 2));
  return { w: m.w, mse };
}

function RegularizeView({ step }) {
  const { tx, L } = useLang();
  const [mUser, setMUser] = useState(null);
  const [lUser, setLUser] = useState(null);
  const preset = [
    ['ols', 0],
    ['ridge', 0.1],
    ['ridge', 3],
    ['lasso', 0.06],
    ['lasso', 0.2],
  ][step];
  const method = mUser ?? preset[0];
  const lambda = lUser ?? preset[1];
  const { w, mse } = regCoefs(method, lambda);
  const nz = w.filter((v) => Math.abs(v) > 1e-6).length;
  const zx = 250;
  const scale = 120;
  return (
    <>
      <Stage dataset={houseFeatures} label={method === 'ols' ? tx('no penalty', 'koi saza nahi') : `${method}, λ = ${lambda}`}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Coefficient bars for seven features', 'Saat features ke coefficient bars')}
        >
          <line x1={zx} x2={zx} y1="38" y2="300" stroke="var(--ink)" strokeWidth="1.5" />
          {[-1, -0.5, 0.5, 1].map((t) => (
            <g key={t}>
              <line x1={zx + t * scale} x2={zx + t * scale} y1="38" y2="300" className="grid" strokeDasharray="2 4" />
              <text x={zx + t * scale} y="32" textAnchor="middle" className="lbl">
                {t}
              </text>
            </g>
          ))}
          {HOUSE_FEATURES.map((f, i) => {
            const v = Math.max(-1.5, Math.min(1.5, w[i]));
            const y = 46 + i * 36;
            const zero = Math.abs(w[i]) < 1e-6;
            return (
              <g key={f.key}>
                <text x="16" y={y + 15} fontSize="10.5" fontWeight={f.real ? 700 : 400} style={{ fill: f.real ? 'var(--ink)' : 'var(--ink-3)' }}>
                  {L(f)}
                  {!f.real && ' *'}
                </text>
                <motion.rect
                  initial={false}
                  animate={{ x: v < 0 ? zx + v * scale : zx, width: Math.abs(v) * scale }}
                  y={y}
                  height="22"
                  rx="4"
                  fill={f.real ? 'var(--c2)' : 'var(--c3)'}
                />
                <motion.text
                  initial={false}
                  animate={{ x: zx + (v >= 0 ? v * scale + 6 : v * scale - 6) }}
                  y={y + 15}
                  textAnchor={v >= 0 ? 'start' : 'end'}
                  fontSize="10"
                  className="mono"
                  style={{ fill: zero ? 'var(--good)' : 'var(--ink-2)' }}
                >
                  {zero ? '0 ✓' : round(w[i], 3)}
                </motion.text>
              </g>
            );
          })}
          <text x="16" y="314" fontSize="9" className="lbl">
            * {tx('noise on purpose', 'jaan boojh kar noise')}
          </text>
        </svg>
        <Readouts
          items={[
            { label: tx('method', 'tareeqa'), value: method },
            { label: 'λ', value: method === 'ols' ? 0 : lambda, hl: true },
            { label: tx('non-zero coefficients', 'ghair zero coefficients'), value: `${nz} / 7`, hl: method === 'lasso' },
            { label: 'train MSE', value: round(mse, 3) },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: 'ridge', f: 'minimise (1/n)·Σ(y − ŷ)² + λ·Σ wⱼ²' },
          { label: 'lasso', f: 'minimise (1/2n)·Σ(y − ŷ)² + λ·Σ |wⱼ|' },
          {
            label: tx('sum of |w| now', 'abhi Σ|w|'),
            f: 'Σ |wⱼ|',
            v: round(
              w.reduce((a, b) => a + Math.abs(b), 0),
              3
            ),
          },
        ]}
      />
      <TryIt
        title={tx('Turn up the penalty', 'Saza barhayein')}
        hint={tx(
          'Pick ridge or lasso and slide λ. Ridge bars shrink smoothly; lasso bars snap to 0 one by one, noise first.',
          'Ridge ya lasso chunein aur λ khiskayein. Ridge ke bars aahista sikurte hain; lasso ke bars ek ek kar ke 0 par aate hain, pehle noise.'
        )}
      >
        <div className="btn-row">
          {['ols', 'ridge', 'lasso'].map((m) => (
            <button key={m} className={'btn sm' + (method === m ? ' on' : ' ghost')} aria-pressed={method === m} onClick={() => setMUser(m)}>
              {m === 'ols' ? tx('no penalty', 'saza nahi') : m}
            </button>
          ))}
        </div>
        <Slider
          label="log₁₀ λ"
          min={-3}
          max={1}
          step={0.05}
          value={Math.log10(Math.max(lambda, 0.001))}
          onChange={(v) => setLUser(round(10 ** v, 3))}
          format={(v) => 'λ = ' + sig(10 ** v)}
        />
      </TryIt>
    </>
  );
}

/* ---------- 5. PCA ---------- */
const GP = grades.rows.map((r) => ({ x: r.matric, y: r.inter }));
const GPCA = pca(GP.map((p) => [p.x, p.y]));
const SUBJ = pca(
  subjects.rows.map((r) => SUBJECTS.map((k) => r[k])),
  { scale: true }
);
const MX = GPCA.mu[0];
const MY = GPCA.mu[1];

function PcaView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => makeScale(118, 100, W, H, PAD, 32, 40), []);
  const pc1 = GPCA.vectors[0];
  const pcAngle = Math.round((Math.atan2(pc1[1], pc1[0]) * 180) / Math.PI);
  const [angUser, setAngUser] = useState(null);
  const ang = angUser ?? (step === 1 ? 0 : pcAngle);
  const rad = (ang * Math.PI) / 180;
  const u = [Math.cos(rad), Math.sin(rad)];
  const vAlong = varianceAlong(GP, rad);
  const total = GPCA.values[0] + GPCA.values[1];
  const showDir = step >= 1;
  const proj = (p) => {
    const t = (p.x - MX) * u[0] + (p.y - MY) * u[1];
    return [MX + t * u[0], MY + t * u[1]];
  };
  const ln = (k) => [MX - k * u[0] * 40, MY - k * u[1] * 40, MX + k * u[0] * 40, MY + k * u[1] * 40];
  const [x1, y1, x2, y2] = ln(1);
  const arrow = (v, len, col, lab) => (
    <g>
      <line x1={s.sx(MX)} y1={s.sy(MY)} x2={s.sx(MX + v[0] * len)} y2={s.sy(MY + v[1] * len)} stroke={col} strokeWidth="4" strokeLinecap="round" />
      <text x={s.sx(MX + v[0] * len) + 6} y={s.sy(MY + v[1] * len) - 6} fontSize="12" fontWeight="800" style={{ fill: col }}>
        {lab}
      </text>
    </g>
  );
  return (
    <>
      <Stage
        dataset={grades}
        label={
          step >= 2 ? `PC1 ${Math.round(GPCA.explained[0] * 100)}% · PC2 ${Math.round(GPCA.explained[1] * 100)}%` : tx('Matric vs Inter', 'Matric vs Inter')
        }
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Two correlated marks and their principal components', 'Do mutaliq marks aur un ke principal components')}
        >
          <defs>
            <clipPath id="pca-clip">
              <rect x={s.sx(32)} y={s.sy(100)} width={s.sx(118) - s.sx(32)} height={s.sy(40) - s.sy(100)} />
            </clipPath>
          </defs>
          <Grid s={s} xLabel={L(grades.x.label)} yLabel={L(grades.y.label)} />
          {showDir && (
            <g clipPath="url(#pca-clip)">
              <motion.line
                initial={false}
                animate={{ x1: s.sx(x1), y1: s.sy(y1), x2: s.sx(x2), y2: s.sy(y2) }}
                stroke="var(--c4)"
                strokeWidth="2.5"
                strokeDasharray={step === 1 ? '6 4' : 'none'}
              />
              {(step === 1 || step === 3) &&
                GP.map((p, i) => {
                  const q = proj(p);
                  return (
                    <g key={i}>
                      <line x1={s.sx(p.x)} y1={s.sy(p.y)} x2={s.sx(q[0])} y2={s.sy(q[1])} stroke="var(--ink-3)" strokeWidth="1" />
                      <circle cx={s.sx(q[0])} cy={s.sy(q[1])} r="3.5" fill="var(--c4)" />
                    </g>
                  );
                })}
            </g>
          )}
          {GP.map((p, i) => (
            <circle key={i} cx={s.sx(p.x)} cy={s.sy(p.y)} r="5.5" fill="var(--ink)" opacity={step === 3 ? 0.35 : 1} stroke="var(--card)" strokeWidth="1.5" />
          ))}
          {step >= 2 && step !== 3 && (
            <>
              {arrow(GPCA.vectors[0], 1.7 * Math.sqrt(GPCA.values[0]), 'var(--accent)', 'PC1')}
              {arrow(GPCA.vectors[1], 1.7 * Math.sqrt(GPCA.values[1]), 'var(--c2)', 'PC2')}
            </>
          )}
          {step >= 4 && (
            <g transform={`translate(${W - 168}, ${H - 122})`} pointerEvents="none">
              <rect width="156" height="88" rx="8" fill="var(--card)" stroke="var(--line)" />
              <text x="8" y="14" fontSize="9.5" fontWeight="700">
                {tx('6 subjects: variance per PC', '6 subjects: har PC ka variance')}
              </text>
              {SUBJ.explained.map((e, i) => (
                <g key={i}>
                  <rect x={10 + i * 24} y={80 - e * 90} width="18" height={e * 90} rx="3" fill={i < 2 ? 'var(--accent)' : 'var(--ink-3)'} />
                  <text x={19 + i * 24} y={76 - e * 90} textAnchor="middle" fontSize="8">
                    {Math.round(e * 100)}
                  </text>
                </g>
              ))}
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('direction', 'simt'), value: showDir ? ang + '°' : '–' },
            { label: tx('variance along it', 'is simt mein variance'), value: showDir ? sig(vAlong) : '–', hl: step === 1 },
            { label: tx('share of total', 'kul ka hissa'), value: showDir ? Math.round((vAlong / total) * 100) + '%' : '–', hl: step >= 4 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('covariance matrix', 'covariance matrix'), f: 'Σ = cov([matric, inter])' },
          {
            label: tx('eigenvalues (variance along PC1, PC2)', 'eigenvalues (PC1, PC2 mein variance)'),
            f: `λ₁ = ${sig(GPCA.values[0])},  λ₂ = ${sig(GPCA.values[1])}`,
          },
          { label: 'PC1', f: `(${round(pc1[0], 3)}, ${round(pc1[1], 3)})`, v: pcAngle + '°' },
          {
            label: tx('explained by PC1', 'PC1 ka hissa'),
            f: `${sig(GPCA.values[0])} / (${sig(GPCA.values[0])} + ${sig(GPCA.values[1])})`,
            v: Math.round(GPCA.explained[0] * 1000) / 10 + '%',
          },
          {
            label: tx('6 subjects, first two PCs', '6 subjects, pehle do PCs'),
            f: `${Math.round(SUBJ.explained[0] * 100)}% + ${Math.round(SUBJ.explained[1] * 100)}%`,
            v: Math.round((SUBJ.explained[0] + SUBJ.explained[1]) * 100) + '%',
          },
        ]}
      />
      <TryIt
        title={tx('Rotate the direction', 'Simt ghumaayein')}
        hint={tx(
          'Turn the line and watch the variance of the shadows. It is largest exactly at PC1 and smallest at right angles to it (PC2).',
          'Line ghumaayein aur saayon ka variance dekhein. Yeh theek PC1 par sab se zyada aur us ke samkon (PC2) par sab se kam hai.'
        )}
      >
        <Slider label={tx('angle', 'angle')} min={-90} max={90} step={1} value={ang} onChange={setAngUser} format={(v) => v + '°'} />
        <div className="btn-row">
          <button className="btn sm ghost" onClick={() => setAngUser(pcAngle)}>
            {tx('Snap to PC1', 'PC1 par le jaayein')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

export default function ML({ variant = 'split', step = 0 }) {
  if (variant === 'split') return <SplitView step={step} />;
  if (variant === 'depth') return <DepthView step={step} />;
  if (variant === 'forest') return <ForestView step={step} />;
  if (variant === 'regularize') return <RegularizeView step={step} />;
  return <PcaView step={step} />;
}
