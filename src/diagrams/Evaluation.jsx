import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid, datasetScale, SvgTip, W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { accuracyOf, confusion, f1, linearFit, mse, mseOf, polyFit, precision, predict, recall, round, sig, trainTestSplit } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';
import { aqi, study, toPoints } from '../data/datasets/index.js';

const TRAIN_COL = 'var(--ink)';
const TEST_COL = 'var(--accent)';

function SplitDot({ s, p, test, r = 6.5, onEnter, onLeave }) {
  return (
    <g onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r="12" fill="transparent" />
      <motion.circle
        initial={false}
        animate={{ cx: s.sx(p.x), cy: s.sy(p.y) }}
        r={r}
        fill={test ? 'var(--card)' : TRAIN_COL}
        stroke={test ? TEST_COL : 'var(--card)'}
        strokeWidth={test ? 3 : 2}
      />
    </g>
  );
}

function SplitLegend({ tx }) {
  return (
    <g transform={`translate(${W - 176}, 14)`} pointerEvents="none">
      <rect width="164" height="22" rx="11" fill="var(--card)" stroke="var(--line)" />
      <circle cx="14" cy="11" r="5" fill={TRAIN_COL} />
      <text x="24" y="15" fontSize="10.5" className="lbl">
        {tx('train', 'train')}
      </text>
      <circle cx="76" cy="11" r="5" fill="var(--card)" stroke={TEST_COL} strokeWidth="2.5" />
      <text x="86" y="15" fontSize="10.5" className="lbl">
        {tx('test', 'test')}
      </text>
    </g>
  );
}

/* ---------- 1. Train / test split ---------- */
function SplitView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => datasetScale(study), []);
  const pts = useMemo(() => toPoints(study), []);
  const [frac, setFrac] = useState(0.25);
  const [seed, setSeed] = useState(3);
  const [hover, setHover] = useState(null);
  const split = useMemo(() => trainTestSplit(pts.length, frac, seed), [pts.length, frac, seed]);
  const isTest = new Set(step >= 1 ? split.test : []);
  const train = pts.filter((p) => !isTest.has(p.id));
  const test = pts.filter((p) => isTest.has(p.id));
  const line = linearFit(step >= 2 ? train : pts);
  const trainMse = mse(train, line);
  const testMse = test.length ? mse(test, line) : 0;
  const resFor = step === 3 ? train : step >= 4 ? test : [];

  const readouts = [{ label: tx('students', 'students'), value: pts.length }];
  if (step >= 1) readouts.push({ label: tx('train : test', 'train : test'), value: `${train.length} : ${test.length}` });
  if (step >= 3) readouts.push({ label: 'train MSE', value: sig(trainMse), hl: step === 3 });
  if (step >= 4) readouts.push({ label: 'test MSE', value: sig(testMse), hl: true });

  return (
    <>
      <Stage
        dataset={study}
        label={
          step >= 1 ? tx(`${Math.round(frac * 100)}% held back for testing`, `${Math.round(frac * 100)}% test ke liye alag`) : tx('all the data', 'saara data')
        }
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx(
            'Study hours against marks, split into training and test points',
            'Parhai ke ghantay aur marks, training aur test points mein bata hua'
          )}
        >
          <Grid s={s} xLabel={L(study.x.label)} yLabel={L(study.y.label)} />
          {resFor.map((p) => (
            <line
              key={'r' + p.id}
              x1={s.sx(p.x)}
              x2={s.sx(p.x)}
              y1={s.sy(p.y)}
              y2={s.sy(predict(line, p.x))}
              stroke={step >= 4 ? TEST_COL : 'var(--ink-3)'}
              strokeWidth="2"
              strokeDasharray="4 3"
              pointerEvents="none"
            />
          ))}
          {step >= 2 && (
            <motion.line
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, x1: s.sx(s.xMin), y1: s.sy(predict(line, s.xMin)), x2: s.sx(s.xMax), y2: s.sy(predict(line, s.xMax)) }}
              stroke="var(--c2)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
          {pts.map((p) => (
            <SplitDot key={p.id} s={s} p={p} test={isTest.has(p.id)} onEnter={() => setHover(p)} onLeave={() => setHover(null)} />
          ))}
          {step >= 1 && <SplitLegend tx={tx} />}
          {hover && (
            <SvgTip
              x={s.sx(hover.x)}
              y={s.sy(hover.y)}
              w={W}
              lines={[
                `${hover.x} h → ${hover.y}`,
                isTest.has(hover.id) ? tx('test: never seen in training', 'test: training mein kabhi nahi dekha') : tx('train', 'train'),
              ]}
            />
          )}
        </svg>
        <Readouts items={readouts} />
      </Stage>
      <Maths
        rows={[
          { label: tx('line fitted on training points only', 'line sirf training points par fit'), f: `ŷ = ${sig(line.m)}·hours + ${sig(line.b)}` },
          { label: tx('training error', 'training error'), f: `(1/${train.length}) Σ_train (y − ŷ)²`, v: sig(trainMse) },
          {
            label: tx('test error (the honest one)', 'test error (imaandar wala)'),
            f: `(1/${test.length || '–'}) Σ_test (y − ŷ)²`,
            v: step >= 1 ? sig(testMse) : '–',
          },
        ]}
      />
      <TryIt
        title={tx('Change the split', 'Split badlein')}
        hint={tx(
          'Change how much you hold back and reshuffle. The test error jumps around more when the test set is tiny: a handful of students is a noisy exam.',
          'Kitna alag rakhna hai badlein aur dobara shuffle karein. Test set bohat chhota ho to test error zyada uchhalta hai: chand students ka imtihan bharosemand nahi.'
        )}
      >
        <Slider
          label={tx('test share', 'test hissa')}
          min={0.1}
          max={0.5}
          step={0.05}
          value={frac}
          onChange={setFrac}
          format={(v) => Math.round(v * 100) + '%'}
        />
        <div className="btn-row">
          <button className="btn sm" onClick={() => setSeed((v) => v + 1)}>
            {tx('Reshuffle', 'Dobara shuffle')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 2. Underfitting vs overfitting ---------- */
const FIT_PTS = toPoints(aqi); // x = temperature, y = AQI
export const MAX_DEG = 9;

export function fitCurve(train, deg) {
  return deg === 0 ? { predict: () => train.reduce((a, p) => a + p.y, 0) / train.length, degree: 0 } : polyFit(train, deg);
}

function ErrorChart({ rows, deg, tx }) {
  const x0 = W - 178;
  const y0 = 44;
  const w = 164;
  const h = 86;
  const all = rows.flatMap((r) => [r.train, r.test]).filter((v) => v > 0);
  const lo = Math.log10(Math.min(...all));
  const hi = Math.log10(Math.max(...all));
  const px = (d) => x0 + 10 + (d / MAX_DEG) * (w - 20);
  const py = (v) => y0 + h - 12 - ((Math.log10(Math.max(v, 1e-9)) - lo) / (hi - lo || 1)) * (h - 30);
  const path = (k) => rows.map((r, i) => `${i ? 'L' : 'M'}${px(r.d)},${py(r[k])}`).join(' ');
  return (
    <g pointerEvents="none">
      <rect x={x0} y={y0} width={w} height={h} rx="10" fill="var(--card)" stroke="var(--line)" />
      <text x={x0 + 10} y={y0 + 15} fontSize="10" fontWeight="700">
        {tx('error vs degree (log)', 'error vs degree (log)')}
      </text>
      <path d={path('train')} fill="none" stroke={TRAIN_COL} strokeWidth="2" />
      <path d={path('test')} fill="none" stroke={TEST_COL} strokeWidth="2" />
      <line x1={px(deg)} x2={px(deg)} y1={y0 + 20} y2={y0 + h - 10} stroke="var(--ink-3)" strokeDasharray="3 3" />
      <text x={x0 + w - 8} y={y0 + 15} fontSize="9" textAnchor="end" style={{ fill: TEST_COL }}>
        test
      </text>
      <text x={x0 + w - 8} y={y0 + 26} fontSize="9" textAnchor="end">
        train
      </text>
    </g>
  );
}

function FitView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => datasetScale(aqi), []);
  const [userDeg, setUserDeg] = useState(null);
  const [seed, setSeed] = useState(11);
  const deg = userDeg ?? [2, 0, 2, MAX_DEG, 2][step];
  const split = useMemo(() => trainTestSplit(FIT_PTS.length, 0.3, seed), [seed]);
  const train = split.train.map((i) => FIT_PTS[i]);
  const test = split.test.map((i) => FIT_PTS[i]);
  const isTest = new Set(split.test);
  const model = useMemo(() => fitCurve(train, deg), [seed, deg]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = useMemo(
    () =>
      Array.from({ length: MAX_DEG + 1 }, (_, d) => {
        const m = fitCurve(train, d);
        return { d, train: mseOf(m.predict, train), test: mseOf(m.predict, test) };
      }),
    [seed] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const trE = rows[deg].train;
  const teE = rows[deg].test;
  const showCurve = step >= 1;
  const path = Array.from({ length: 121 }, (_, i) => {
    const x = s.xMin + (i / 120) * (s.xMax - s.xMin);
    return `${i ? 'L' : 'M'}${s.sx(x)},${s.sy(Math.max(-1000, Math.min(2000, model.predict(x))))}`;
  }).join(' ');
  const verdict =
    deg <= 0 ? tx('underfitting', 'underfitting') : teE > 2.5 * trE && deg >= 5 ? tx('overfitting', 'overfitting') : tx('about right', 'theek theek');

  return (
    <>
      <Stage dataset={aqi} label={tx(`degree ${deg} · ${verdict}`, `degree ${deg} · ${verdict}`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('AQI against temperature with a polynomial curve', 'Darja hararat ke muqablay mein AQI, polynomial curve ke saath')}
        >
          <Grid s={s} xLabel={L(aqi.x.label)} yLabel={L(aqi.y.label)} />
          <defs>
            <clipPath id="fit-clip">
              <rect x={s.sx(s.xMin)} y={s.sy(s.yMax)} width={s.sx(s.xMax) - s.sx(s.xMin)} height={s.sy(s.yMin) - s.sy(s.yMax)} />
            </clipPath>
          </defs>
          {showCurve && (
            <g clipPath="url(#fit-clip)">
              <motion.path
                key={deg + '-' + seed}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6 }}
                d={path}
                fill="none"
                stroke="var(--c2)"
                strokeWidth="3.5"
              />
            </g>
          )}
          {FIT_PTS.map((p) => (
            <SplitDot key={p.id} s={s} p={p} test={isTest.has(p.id)} r={6} />
          ))}
          {step >= 4 ? <ErrorChart rows={rows} deg={deg} tx={tx} /> : <SplitLegend tx={tx} />}
        </svg>
        <Readouts
          items={[
            { label: 'degree', value: deg, hl: true },
            { label: 'train MSE', value: showCurve ? sig(trE) : '–' },
            { label: 'test MSE', value: showCurve ? sig(teE) : '–', hl: true },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx(`a polynomial of degree ${deg}`, `degree ${deg} ka polynomial`),
            f: deg === 0 ? 'ŷ = c₀ (just the mean)' : `ŷ = c₀ + c₁x + … + c${deg}x^${deg}`,
          },
          {
            label: tx('parameters to fit', 'fit karne wale parameters'),
            f: `${deg + 1}`,
            v: tx(`from ${train.length} training points`, `${train.length} training points se`),
          },
          { f: 'train MSE', v: sig(trE) },
          { f: 'test MSE', v: sig(teE) },
          { label: tx('gap (test ÷ train)', 'farq (test ÷ train)'), f: `${sig(teE)} / ${sig(trE)}`, v: '×' + round(teE / Math.max(trE, 1e-9), 1) },
        ]}
      />
      <TryIt
        title={tx('Bend the curve', 'Curve ko moriye')}
        hint={tx(
          'Slide the degree. Low degree misses the pattern (both errors high). High degree chases every training point (train error tiny, test error huge). Reshuffle to see it is not luck.',
          'Degree slide karein. Kam degree pattern ko miss karti hai (dono errors zyada). Zyada degree har training point ka peecha karti hai (train error bohat kam, test error bohat zyada). Dobara shuffle kar ke dekhein ke yeh qismat nahi.'
        )}
      >
        <Slider label="degree" min={0} max={MAX_DEG} step={1} value={deg} onChange={setUserDeg} />
        <div className="btn-row">
          <button className="btn sm" onClick={() => setSeed((v) => v + 1)}>
            {tx('Reshuffle', 'Dobara shuffle')}
          </button>
          <button className="btn sm ghost" onClick={() => setUserDeg(null)}>
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3 & 4. Confusion matrix, precision and recall ---------- */
// Rule: raise a smog alert when the temperature is below the threshold.
const AQ_PTS = aqi.rows.map((r, i) => ({ id: i, x: r.temp, y: r.aqi, actual: r.unhealthy, month: aqi.monthNames[r.month - 1] }));
const OUT_COL = { tp: 'var(--good)', tn: 'var(--c2)', fp: 'var(--c3)', fn: 'var(--bad)' };

export function cmAt(th) {
  return confusion(
    AQ_PTS.map((p) => p.actual),
    AQ_PTS.map((p) => (p.x < th ? 1 : 0))
  );
}

function Matrix({ cm, tx, x, y, focus }) {
  const cell = (k, cx, cy, label) => (
    <g key={k}>
      <rect x={cx} y={cy} width="58" height="38" rx="8" fill={OUT_COL[k]} opacity={focus && !focus.includes(k) ? 0.18 : 0.85} />
      <text x={cx + 29} y={cy + 17} textAnchor="middle" fontSize="15" fontWeight="800" style={{ fill: '#fff' }}>
        {cm[k]}
      </text>
      <text x={cx + 29} y={cy + 31} textAnchor="middle" fontSize="8.5" style={{ fill: '#fff' }}>
        {label}
      </text>
    </g>
  );
  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      <rect x="-8" y="-24" width="150" height="114" rx="10" fill="var(--card)" stroke="var(--line)" />
      <text x="70" y="-10" textAnchor="middle" fontSize="9.5" fontWeight="700">
        {tx('predicted alert · predicted OK', 'alert predict · OK predict')}
      </text>
      {cell('tp', 12, 0, 'TP')}
      {cell('fn', 74, 0, 'FN')}
      {cell('fp', 12, 42, 'FP')}
      {cell('tn', 74, 42, 'TN')}
      <text x="4" y="22" fontSize="8.5" textAnchor="end" transform="rotate(-90 4 22)">
        {tx('smog', 'smog')}
      </text>
      <text x="4" y="64" fontSize="8.5" textAnchor="end" transform="rotate(-90 4 64)">
        OK
      </text>
    </g>
  );
}

function PrCurve({ th, tx, x, y }) {
  const pts = [];
  for (let t = 10; t <= 36; t += 1) {
    const cm = cmAt(t);
    if (cm.tp + cm.fp > 0) pts.push({ t, p: precision(cm), r: recall(cm) });
  }
  const w = 140;
  const h = 84;
  const px = (r) => x + 12 + r * (w - 20);
  const py = (p) => y + h - 12 - p * (h - 28);
  const cur = cmAt(th);
  return (
    <g pointerEvents="none">
      <rect x={x} y={y} width={w} height={h} rx="10" fill="var(--card)" stroke="var(--line)" />
      <text x={x + 10} y={y + 14} fontSize="9.5" fontWeight="700">
        {tx('precision ↑ vs recall →', 'precision ↑ vs recall →')}
      </text>
      <path d={pts.map((q, i) => `${i ? 'L' : 'M'}${px(q.r)},${py(q.p)}`).join(' ')} fill="none" stroke="var(--c4)" strokeWidth="2" />
      <circle cx={px(recall(cur))} cy={py(precision(cur))} r="5" fill="var(--accent)" stroke="var(--card)" strokeWidth="1.5" />
    </g>
  );
}

function AlertView({ step, variant }) {
  const { tx, L } = useLang();
  const s = useMemo(() => datasetScale(aqi), []);
  const [th, setTh] = useState(variant === 'precision' ? 24 : 22);
  const [hover, setHover] = useState(null);
  const cm = cmAt(th);
  const isCM = variant === 'confusion';
  const showRule = isCM ? step >= 1 : true;
  const showOutcomes = isCM ? step >= 2 : true;
  const outcome = (p) => (p.actual ? (p.x < th ? 'tp' : 'fn') : p.x < th ? 'fp' : 'tn');
  const focus = isCM ? null : step === 0 ? ['tp', 'fp'] : step === 1 ? ['tp', 'fn'] : null;
  const P = precision(cm);
  const R = recall(cm);
  const A = accuracyOf(cm);
  const F = f1(cm);
  const N = AQ_PTS.length;
  const NAME = {
    tp: tx('true positive', 'true positive'),
    fp: tx('false alarm (FP)', 'ghalat alarm (FP)'),
    tn: tx('true negative', 'true negative'),
    fn: tx('missed smog (FN)', 'smog miss (FN)'),
  };

  const readouts = [];
  if (isCM) {
    readouts.push({ label: tx('alert if below', 'alert agar kam ho'), value: `${th}°C` });
    if (step >= 2) readouts.push({ label: 'TP · FP · TN · FN', value: `${cm.tp} · ${cm.fp} · ${cm.tn} · ${cm.fn}` });
    if (step >= 4) readouts.push({ label: 'accuracy', value: Math.round(A * 100) + '%', hl: true });
  } else {
    readouts.push({ label: tx('alert if below', 'alert agar kam ho'), value: `${th}°C` });
    readouts.push({ label: 'precision', value: Math.round(P * 100) + '%', hl: step === 0 || step >= 2 });
    readouts.push({ label: 'recall', value: Math.round(R * 100) + '%', hl: step >= 1 });
    if (step >= 4) readouts.push({ label: 'F1', value: round(F, 2) });
  }

  return (
    <>
      <Stage dataset={aqi} label={tx('above the dashed line = real smog day (AQI > 200)', 'dashed line ke upar = asal smog din (AQI > 200)')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx(
            'Days by temperature and AQI, split into four outcomes by an alert rule',
            'Din darja hararat aur AQI ke hisaab se, alert ke usool se chaar natijon mein'
          )}
        >
          {showRule && (
            <motion.rect
              initial={false}
              animate={{ width: Math.max(0, s.sx(th) - s.sx(s.xMin)) }}
              x={s.sx(s.xMin)}
              y={s.sy(s.yMax)}
              height={s.sy(s.yMin) - s.sy(s.yMax)}
              fill="var(--accent)"
              opacity="0.08"
            />
          )}
          <Grid s={s} xLabel={L(aqi.x.label)} yLabel={L(aqi.y.label)} />
          <line x1={s.sx(s.xMin)} x2={s.sx(s.xMax)} y1={s.sy(200)} y2={s.sy(200)} stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x={s.sx(s.xMax) - 4} y={s.sy(200) - 6} textAnchor="end" fontSize="10.5" className="lbl">
            AQI 200
          </text>
          {showRule && (
            <g>
              <motion.line
                initial={false}
                animate={{ x1: s.sx(th), x2: s.sx(th) }}
                y1={s.sy(s.yMax)}
                y2={s.sy(s.yMin)}
                stroke="var(--accent)"
                strokeWidth="2.5"
              />
              <motion.text
                initial={false}
                animate={{ x: s.sx(th) + 5 }}
                y={s.sy(s.yMax) + 12}
                fontSize="10.5"
                fontWeight="700"
                style={{ fill: 'var(--accent-text)' }}
              >
                {tx(`alert if < ${th}°C`, `alert agar < ${th}°C`)}
              </motion.text>
            </g>
          )}
          {showOutcomes && step === 2 && isCM && (
            <g pointerEvents="none" fontSize="11" fontWeight="700">
              <text x={s.sx(s.xMin) + 8} y={s.sy(390)} style={{ fill: OUT_COL.tp }}>
                TP
              </text>
              <text x={s.sx(s.xMax) - 8} y={s.sy(390)} textAnchor="end" style={{ fill: OUT_COL.fn }}>
                FN
              </text>
              <text x={s.sx(s.xMin) + 8} y={s.sy(20)} style={{ fill: OUT_COL.fp }}>
                FP
              </text>
              <text x={s.sx(s.xMax) - 8} y={s.sy(20)} textAnchor="end" style={{ fill: OUT_COL.tn }}>
                TN
              </text>
            </g>
          )}
          {AQ_PTS.map((p) => {
            const o = outcome(p);
            const dim = focus && !focus.includes(o);
            return (
              <g key={p.id} onPointerEnter={() => setHover(p)} onPointerLeave={() => setHover(null)}>
                <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r="12" fill="transparent" />
                <motion.circle
                  cx={s.sx(p.x)}
                  cy={s.sy(p.y)}
                  r="7"
                  initial={false}
                  animate={{ fill: showOutcomes ? OUT_COL[o] : p.actual ? 'var(--accent)' : 'var(--ink-3)', opacity: dim ? 0.2 : 1 }}
                  stroke="var(--card)"
                  strokeWidth="2"
                />
              </g>
            );
          })}
          {isCM && step >= 3 && <Matrix cm={cm} tx={tx} x={W - 162} y={58} />}
          {!isCM && step >= 3 && <PrCurve th={th} tx={tx} x={W - 154} y={36} />}
          {hover && (
            <SvgTip
              x={s.sx(hover.x)}
              y={s.sy(hover.y)}
              w={W}
              lines={[
                `${hover.month}: ${hover.x}°C, AQI ${hover.y}`,
                hover.actual ? tx('real smog day', 'asal smog din') : tx('OK day', 'theek din'),
                showOutcomes ? NAME[outcome(hover)] : '',
              ]}
            />
          )}
        </svg>
        <Readouts items={readouts} />
      </Stage>
      <Maths
        rows={
          isCM
            ? [
                { label: tx('the four counts', 'chaar ginatiyan'), f: `TP ${cm.tp}, FP ${cm.fp}, TN ${cm.tn}, FN ${cm.fn}  (N = ${N})` },
                { label: 'accuracy', f: `(TP + TN) / N = (${cm.tp} + ${cm.tn}) / ${N}`, v: round(A, 3) },
              ]
            : [
                {
                  label: tx('of the alerts we raised, how many were right?', 'jo alerts diye, un mein kitne sahi?'),
                  f: `precision = TP / (TP + FP) = ${cm.tp} / (${cm.tp} + ${cm.fp})`,
                  v: round(P, 3),
                },
                {
                  label: tx('of the real smog days, how many did we catch?', 'asal smog dinon mein se kitne pakre?'),
                  f: `recall = TP / (TP + FN) = ${cm.tp} / (${cm.tp} + ${cm.fn})`,
                  v: round(R, 3),
                },
                {
                  label: tx('one number that balances both', 'dono ko milane wala ek number'),
                  f: `F1 = 2·P·R / (P + R) = 2·${round(P, 2)}·${round(R, 2)} / (${round(P, 2)} + ${round(R, 2)})`,
                  v: round(F, 3),
                },
              ]
        }
      />
      <TryIt
        title={tx('Move the alert threshold', 'Alert ki hadd khiskayein')}
        hint={
          isCM
            ? tx(
                'Slide the threshold. Every day moves between the four boxes of the matrix. Can you get zero false alarms? What happens to missed smog days?',
                'Hadd slide karein. Har din matrix ke chaar khaanon mein idhar udhar hota hai. Kya zero ghalat alarm mumkin hain? Miss hue smog dinon ka kya hota hai?'
              )
            : tx(
                'A higher threshold raises more alerts: recall goes up, precision usually goes down. For a health warning, which would you rather miss less?',
                'Oonchi hadd zyada alerts deti hai: recall barhta hai, precision aam tor par girta hai. Sehat ki warning mein aap kya kam miss karna chahenge?'
              )
        }
      >
        <Slider
          label={tx('alert if temperature below (°C)', 'alert agar darja hararat is se kam (°C)')}
          min={10}
          max={36}
          step={1}
          value={th}
          onChange={setTh}
        />
      </TryIt>
    </>
  );
}

export default function Evaluation({ variant = 'split', step = 0 }) {
  if (variant === 'split') return <SplitView step={step} />;
  if (variant === 'fit') return <FitView step={step} />;
  return <AlertView step={step} variant={variant} />;
}
