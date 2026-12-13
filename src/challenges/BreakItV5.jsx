// Break It challenges for chapters 7 to 15. Same contract as BreakIt.jsx:
// each component gets { won, onWin } and calls onWin() once the goal is met.
import { useEffect, useMemo, useState } from 'react';
import { Readouts, Slider, Stage } from '../components/Controls.jsx';
import { useLang } from '../i18n/LangContext.jsx';
import { gauss, mean, optimise, permutationTest, rng, round, sampleMeans, sig } from '../lib/math.js';
import { incomes, study } from '../data/datasets/index.js';
import { depthCurve, regCoefs } from '../diagrams/ML.jsx';
import { encodingModels } from '../diagrams/Prep.jsx';
import { amdahl, imbalance, workerLoads } from '../diagrams/BigData.jsx';
import { lieFactor, rate, CENTRES } from '../diagrams/Viz.jsx';
import { groupRates, kAnon } from '../diagrams/Ethics.jsx';
import { Arena, Bars, Status } from './shared.jsx';

const useGoal = (ok, won, onWin) => {
  useEffect(() => {
    if (ok && !won) onWin();
  }, [ok, won, onWin]);
};

const Check = ({ checked, onChange, children }) => (
  <label className="check-row">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {children}
  </label>
);

// Shared layout: readouts and comparison bars on the left, controls and status on the right.
function Board({ label, items, bars, barMax, fmt, code, controls, ok, okText, notText }) {
  return (
    <Arena
      stage={
        <Stage label={label}>
          <Readouts items={items} />
          <div className="card" style={{ padding: '14px 16px', marginTop: 10 }}>
            <Bars items={bars} max={barMax} format={fmt} />
          </div>
          {code && <pre className="code-block mini-code">{code}</pre>}
        </Stage>
      }
      side={
        <>
          {controls}
          <Status ok={ok}>{ok ? okText : notText}</Status>
        </>
      }
    />
  );
}

const ns = (v) => (v < 1e3 ? `${round(v, 0)} ns` : v < 1e6 ? `${round(v / 1e3, 1)} µs` : v < 1e9 ? `${round(v / 1e6, 1)} ms` : `${round(v / 1e9, 2)} s`);

/* ---------- Python & R ---------- */
function LoopWins({ won, onWin }) {
  const { tx } = useLang();
  const [e, setE] = useState(6);
  const n = Math.round(10 ** e);
  const loop = 50 * n;
  const vec = 5000 + 1 * n;
  const ok = loop < vec;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`n = ${n.toLocaleString()} numbers`, `n = ${n.toLocaleString()} numbers`)}
      items={[
        { label: tx('Python loop', 'Python loop'), value: ns(loop), hl: ok },
        { label: 'NumPy', value: ns(vec), hl: !ok },
        { label: tx('ratio', 'nisbat'), value: `${sig(loop / vec)}×` },
      ]}
      bars={[
        { label: 'for loop', value: loop, color: 'var(--ink-2)' },
        { label: 'np.sum', value: vec },
      ]}
      fmt={ns}
      code={'total = 0\nfor v in values: total += v      # ~50 ns per item\nnp.sum(arr)                        # ~5 µs to start, then ~1 ns per item'}
      controls={<Slider label="n" value={e} min={0} max={8} step={0.1} onChange={setE} format={() => n.toLocaleString()} />}
      ok={ok}
      okText={tx('The loop won! For tiny arrays the NumPy call overhead dominates.', 'Loop jeet gaya! Chhote arrays par NumPy call ka overhead haavi hai.')}
      notText={tx(
        'NumPy is faster here. Can you find an n where the plain loop wins?',
        'Yahan NumPy tez hai. Kya aisa n dhoond sakte hain jahan saada loop jeete?'
      )}
    />
  );
}

const MARKS = [72, 88, 45, 91, 58, 66, 39, 80, 63, 77];
function NaDisagree({ won, onWin }) {
  const { tx } = useLang();
  const [nNa, setNa] = useState(0);
  const [rm, setRm] = useState(true);
  const vals = MARKS.map((m, i) => (i < nNa ? null : m));
  const known = vals.filter((v) => v != null);
  const pandas = known.length ? mean(known) : NaN;
  const rRes = nNa > 0 && !rm ? NaN : pandas;
  const ok = Number.isNaN(rRes) && !Number.isNaN(pandas);
  useGoal(ok, won, onWin);
  const show = (v) => (Number.isNaN(v) ? 'NA' : round(v, 1));
  return (
    <Board
      label={tx('mean of 10 marks', '10 marks ka mean')}
      items={[
        { label: 'pandas .mean()', value: show(pandas) },
        { label: `R mean(x${rm ? ', na.rm = TRUE' : ''})`, value: show(rRes), hl: ok },
        { label: tx('missing values', 'missing values'), value: nNa },
      ]}
      bars={[
        { label: 'pandas', value: Number.isNaN(pandas) ? 0 : pandas, color: 'var(--ink-2)' },
        { label: 'R', value: Number.isNaN(rRes) ? 0 : rRes },
      ]}
      barMax={100}
      fmt={(v) => (v ? round(v, 1) : 'NA')}
      code={`x = [${vals.map((v) => (v == null ? 'NA' : v)).join(', ')}]`}
      controls={
        <>
          <Slider label={tx('missing values', 'missing values')} value={nNa} min={0} max={9} step={1} onChange={setNa} />
          <Check checked={rm} onChange={setRm}>
            na.rm = TRUE
          </Check>
        </>
      }
      ok={ok}
      okText={tx(
        'Broken: pandas quietly skips missing values, R returns NA unless you say na.rm = TRUE.',
        'Toot gaya: pandas chupke se missing values chhor deta hai, R NA deta hai jab tak na.rm = TRUE na kahein.'
      )}
      notText={tx(
        'Both languages agree. Make them give different answers for the same data.',
        'Dono zabaanein mutafiq hain. Ek hi data par un se mukhtalif jawab dilwayein.'
      )}
    />
  );
}

/* ---------- Data preparation ---------- */
const ATT = study.rows.map((r) => r.attendance);
function MeanHijack({ won, onWin }) {
  const { tx } = useLang();
  const [typo, setTypo] = useState(90);
  const vals = [...ATT.slice(1), typo];
  const m = mean(vals);
  const med = [...vals].sort((a, b) => a - b)[Math.floor(vals.length / 2)];
  const ok = m > 100;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx('filling missing attendance', 'missing haazri bharna')}
      items={[
        { label: tx('one typed value', 'ek typed value'), value: typo, hl: typo > 100 },
        { label: tx('mean fill', 'mean fill'), value: sig(m) + '%', hl: ok },
        { label: tx('median fill', 'median fill'), value: sig(med) + '%' },
      ]}
      bars={[
        { label: 'mean', value: m },
        { label: 'median', value: med, color: 'var(--ink-2)' },
      ]}
      barMax={Math.max(120, m)}
      fmt={(v) => sig(v) + '%'}
      controls={<Slider label={tx('typo value', 'typo value')} value={typo} min={0} max={9000} step={10} onChange={setTypo} />}
      ok={ok}
      okText={tx('The mean now fills in an impossible attendance above 100%.', 'Mean ab 100% se zyada na-mumkin haazri bharta hai.')}
      notText={tx('Change one attendance value until the mean fill goes above 100%.', 'Ek haazri value badlein jab tak mean fill 100% se upar na jaye.')}
    />
  );
}

const CITY_ORDERS = [
  ['Lahore', 'Islamabad', 'Karachi'],
  ['Karachi', 'Islamabad', 'Lahore'],
  ['Islamabad', 'Lahore', 'Karachi'],
  ['Karachi', 'Lahore', 'Islamabad'],
  ['Islamabad', 'Karachi', 'Lahore'],
  ['Lahore', 'Karachi', 'Islamabad'],
];
function LabelOrder({ won, onWin }) {
  const { tx } = useLang();
  const [oi, setOi] = useState(0);
  const order = CITY_ORDERS[oi];
  const m = useMemo(() => encodingModels(order), [order]);
  const ratio = m.mseL / m.mseH;
  const ok = ratio >= 10;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={order.map((c, i) => `${c} = ${i}`).join(' · ')}
      items={[
        { label: tx('label-encoded MSE', 'label-encoded MSE'), value: sig(m.mseL), hl: ok },
        { label: tx('one-hot MSE', 'one-hot MSE'), value: sig(m.mseH) },
        { label: tx('how much worse', 'kitna bura'), value: round(ratio, 1) + '×' },
      ]}
      bars={[
        { label: 'label', value: m.mseL },
        { label: 'one-hot', value: m.mseH, color: 'var(--ink-2)' },
      ]}
      barMax={40}
      fmt={(v) => sig(v)}
      code={'df["city_code"] = df["city"].map({' + order.map((c, i) => `"${c}": ${i}`).join(', ') + '})'}
      controls={
        <div className="btn-row wrap">
          {CITY_ORDERS.map((o, i) => (
            <button key={i} className={'btn sm' + (oi === i ? ' on' : ' ghost')} aria-pressed={oi === i} onClick={() => setOi(i)}>
              {o.map((c) => c.slice(0, 3)).join(' < ')}
            </button>
          ))}
        </div>
      }
      ok={ok}
      okText={tx(
        'Ten times worse, just from the order of made-up numbers. Label codes pretend cities lie on a line in that order.',
        'Sirf farzi numbers ki tarteeb se das guna bura. Label codes farz karte hain ke shehar us tarteeb mein ek line par hain.'
      )}
      notText={tx(
        'Pick a code order that makes label encoding at least 10× worse than one-hot.',
        'Aisi code tarteeb chunein jis se label encoding one-hot se kam az kam 10 guna buri ho.'
      )}
    />
  );
}

/* ---------- Statistics ---------- */
const INC = incomes.rows.map((r) => r.income);
const TRUE_MEAN = mean(INC);
function TinySample({ won, onWin }) {
  const { tx } = useLang();
  const [n, setN] = useState(50);
  const [seed, setSeed] = useState(1);
  const m = sampleMeans(INC, n, 1, seed)[0];
  const miss = Math.abs(m - TRUE_MEAN) / TRUE_MEAN;
  const ok = miss >= 0.4;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`one sample of ${n} households`, `${n} gharon ka ek sample`)}
      items={[
        { label: tx('true mean', 'asal mean'), value: round(TRUE_MEAN, 1) + 'k' },
        { label: tx('sample mean', 'sample mean'), value: round(m, 1) + 'k', hl: ok },
        { label: tx('off by', 'farq'), value: Math.round(miss * 100) + '%' },
      ]}
      bars={[
        { label: tx('true', 'asal'), value: TRUE_MEAN, color: 'var(--ink-2)' },
        { label: tx('sample', 'sample'), value: m },
      ]}
      barMax={Math.max(200, m)}
      fmt={(v) => round(v, 1) + 'k'}
      controls={
        <>
          <Slider label="n" value={n} min={2} max={200} step={1} onChange={setN} />
          <Slider label={tx('which sample (seed)', 'kaun sa sample (seed)')} value={seed} min={1} max={60} step={1} onChange={setSeed} />
        </>
      }
      ok={ok}
      okText={tx(
        'A tiny sample missed by 40% or more. The spread of a mean shrinks like σ/√n, so small n is unreliable.',
        'Chhota sample 40% ya zyada se chooka. Mean ka phailao σ/√n ki tarah ghatta hai, is liye chhota n na-qabil-e-bharosa.'
      )}
      notText={tx('Find a sample whose mean is at least 40% away from the true mean.', 'Aisa sample dhoondein jis ka mean asal se kam az kam 40% door ho.')}
    />
  );
}

export function noiseTests(k) {
  return Array.from({ length: k }, (_, i) => {
    const r = rng(100 + i);
    const a = Array.from({ length: 12 }, () => 60 + 10 * gauss(r));
    const b = Array.from({ length: 12 }, () => 60 + 10 * gauss(r));
    return permutationTest(a, b, 400, i + 1).p;
  });
}
function PHack({ won, onWin }) {
  const { tx } = useLang();
  const [k, setK] = useState(1);
  const ps = useMemo(() => noiseTests(k), [k]);
  const minP = Math.min(...ps);
  const ok = minP < 0.05;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`${k} tests on pure noise`, `khaalis shor par ${k} tests`)}
      items={[
        { label: tx('tests run', 'tests chalaye'), value: k },
        { label: tx('smallest p', 'sab se chhota p'), value: sig(minP), hl: ok },
        { label: tx('chance of ≥ 1 false alarm', 'kam az kam ek jhooti khabar ka imkaan'), value: Math.round((1 - 0.95 ** k) * 100) + '%' },
      ]}
      bars={ps.slice(-8).map((p, i) => ({ label: `test ${Math.max(0, k - 8) + i + 1}`, value: p, color: p < 0.05 ? 'var(--accent)' : 'var(--ink-3)' }))}
      barMax={1}
      fmt={(v) => sig(v)}
      controls={<Slider label={tx('number of tests', 'tests ki tadaad')} value={k} min={1} max={40} step={1} onChange={setK} />}
      ok={ok}
      okText={tx(
        '“Significant!” Yet both groups came from the same distribution. Run enough tests and p < 0.05 appears by chance.',
        '“Significant!” Halaanke dono groups ek hi taqseem se the. Kaafi tests chalayein to p < 0.05 ittefaq se aa jaata hai.'
      )}
      notText={tx(
        'Every group pair here is pure noise. Get a p-value below 0.05 anyway.',
        'Yahan har group jora khaalis shor hai. Phir bhi 0.05 se kam p-value layein.'
      )}
    />
  );
}

/* ---------- Machine learning ---------- */
function DeepTree({ won, onWin }) {
  const { tx } = useLang();
  const [d, setD] = useState(3);
  const c = depthCurve[d - 1];
  const ok = c.tr === 1 && c.te <= 0.8;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`max depth ${d}`, `max depth ${d}`)}
      items={[
        { label: 'train', value: Math.round(c.tr * 100) + '%', hl: c.tr === 1 },
        { label: 'test', value: Math.round(c.te * 100) + '%', hl: ok },
        { label: tx('gap', 'farq'), value: Math.round((c.tr - c.te) * 100) + ' pts' },
      ]}
      bars={[
        { label: 'train', value: c.tr, color: 'var(--ink-2)' },
        { label: 'test', value: c.te },
      ]}
      barMax={1}
      fmt={(v) => Math.round(v * 100) + '%'}
      controls={<Slider label="max_depth" value={d} min={1} max={10} step={1} onChange={setD} />}
      ok={ok}
      okText={tx(
        'A perfect score on training data and a worse one on new data: the tree memorised the noise.',
        'Training par perfect aur naye data par bura: tree ne shor rat liya.'
      )}
      notText={tx(
        'Make the tree score 100% on training data while test accuracy is 80% or lower.',
        'Tree ko training par 100% dilwayein jabke test 80% ya kam ho.'
      )}
    />
  );
}

function LassoKill({ won, onWin }) {
  const { tx } = useLang();
  const [lam, setLam] = useState(0.06);
  const w = regCoefs('lasso', lam).w;
  const names = ['size', 'rooms', 'age', 'road', 'plot#', 'month', 'gate#'];
  const ok = Math.abs(w[2]) < 1e-9 || Math.abs(w[3]) < 1e-9;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={`λ = ${lam}`}
      items={[
        { label: tx('non-zero weights', 'ghair-sifr weights'), value: w.filter((v) => Math.abs(v) > 1e-9).length + ' / 7' },
        { label: 'age', value: sig(w[2]), hl: Math.abs(w[2]) < 1e-9 },
        { label: 'road', value: sig(w[3]), hl: Math.abs(w[3]) < 1e-9 },
      ]}
      bars={names.map((n, i) => ({ label: n, value: Math.abs(w[i]), color: i < 4 ? 'var(--accent)' : 'var(--ink-3)' }))}
      barMax={1.4}
      fmt={(v) => sig(v)}
      controls={<Slider label="λ" value={lam} min={0} max={1.5} step={0.01} onChange={setLam} />}
      ok={ok}
      okText={tx(
        'Too much λ threw away a real feature (age or road). Pick λ with cross-validation, not by eye.',
        'Zyada λ ne asal feature (age ya road) phenk diya. λ cross-validation se chunein, andaaze se nahi.'
      )}
      notText={tx(
        'Raise λ until lasso drops a feature that really matters: age or road.',
        'λ barhaayein jab tak lasso koi zaroori feature na gira de: age ya road.'
      )}
    />
  );
}

/* ---------- Deep learning ---------- */
const LOSS = ([x, y]) => 0.01 * x * x + y * y;
const GRAD = ([x, y]) => [0.02 * x, 2 * y];
function Diverge({ won, onWin }) {
  const { tx } = useLang();
  const [lr, setLr] = useState(0.5);
  const path = optimise(GRAD, [-9, 2.5], { method: 'sgd', lr, steps: 30 });
  const start = LOSS(path[0]);
  const end = LOSS(path[path.length - 1]);
  const ok = !(end <= start);
  useGoal(ok, won, onWin);
  return (
    <Board
      label={`learning rate ${lr}`}
      items={[
        { label: tx('start loss', 'shuru ka loss'), value: sig(start) },
        { label: tx('loss after 30 steps', '30 qadam baad loss'), value: Number.isFinite(end) ? sig(end) : '∞', hl: ok },
        { label: 'y', value: sig(path[path.length - 1][1]) },
      ]}
      bars={[
        { label: tx('start', 'shuru'), value: start, color: 'var(--ink-2)' },
        { label: tx('end', 'aakhir'), value: Number.isFinite(end) ? end : 1e9 },
      ]}
      barMax={Math.max(start, Number.isFinite(end) ? end : start) * 1.05}
      fmt={(v) => (v > 1e8 ? '∞' : sig(v))}
      controls={<Slider label="learning rate" value={lr} min={0.05} max={1.2} step={0.01} onChange={setLr} />}
      ok={ok}
      okText={tx(
        'Diverged: each step overshoots the valley in y and lands higher than before.',
        'Bikhar gaya: har qadam y ki waadi se aage nikal kar pehle se ooncha girta hai.'
      )}
      notText={tx('Pick a learning rate that makes the loss end higher than it started.', 'Aisa learning rate chunein ke loss shuru se zyada par khatam ho.')}
    />
  );
}

function Vanish({ won, onWin }) {
  const { tx } = useLang();
  const [L, setL] = useState(3);
  const [act, setAct] = useState('sigmoid');
  const g = act === 'sigmoid' ? 0.25 ** L : 1;
  const ok = g < 1e-6;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`${L} layers of ${act}`, `${act} ki ${L} layers`)}
      items={[
        { label: tx('best-case slope per layer', 'har layer ka behtareen slope'), value: act === 'sigmoid' ? '0.25' : '1' },
        { label: tx('gradient reaching layer 1', 'layer 1 tak pohanchne wala gradient'), value: g.toExponential(1), hl: ok },
        { label: tx('layers', 'layers'), value: L },
      ]}
      bars={Array.from({ length: Math.min(L, 8) }, (_, i) => ({ label: `layer ${L - i}`, value: act === 'sigmoid' ? 0.25 ** i : 1 }))}
      barMax={1}
      fmt={(v) => (v < 0.001 ? v.toExponential(0) : sig(v))}
      controls={
        <>
          <Slider label={tx('layers', 'layers')} value={L} min={1} max={20} step={1} onChange={setL} />
          <div className="btn-row">
            {['sigmoid', 'relu'].map((a) => (
              <button key={a} className={'btn sm' + (act === a ? ' on' : ' ghost')} aria-pressed={act === a} onClick={() => setAct(a)}>
                {a}
              </button>
            ))}
          </div>
        </>
      }
      ok={ok}
      okText={tx(
        'Vanished: the first layers get almost no signal, so they stop learning. ReLU keeps slope 1 for positive inputs.',
        'Ghaib: pehli layers ko taqreeban koi signal nahi milta, woh seekhna chhor deti hain. ReLU musbat inputs par slope 1 rakhta hai.'
      )}
      notText={tx('Shrink the gradient reaching layer 1 below 0.000001.', 'Layer 1 tak pohanchne wala gradient 0.000001 se kam karein.')}
    />
  );
}

/* ---------- SQL ---------- */
function JoinExplode({ won, onWin }) {
  const { tx } = useLang();
  const [dups, setDups] = useState(0);
  const rows = 11 + dups * 3;
  const ok = rows >= 24;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`customer id 1 appears ${dups + 1}×`, `customer id 1 ${dups + 1} dafa`)}
      items={[
        { label: tx('orders', 'orders'), value: 12 },
        { label: tx('rows after JOIN', 'JOIN ke baad rows'), value: rows, hl: ok },
        { label: tx('Ali’s spend (summed)', 'Ali ka kharch (jama)'), value: 'Rs ' + (2400 * (dups + 1)).toLocaleString() },
      ]}
      bars={[
        { label: tx('real orders', 'asal orders'), value: 12, color: 'var(--ink-2)' },
        { label: tx('joined rows', 'jure rows'), value: rows },
      ]}
      barMax={40}
      code={'SELECT c.name, SUM(o.amount)\nFROM customers c JOIN orders o ON o.customer_id = c.id\nGROUP BY c.name;'}
      controls={<Slider label={tx('duplicate rows for id 1', 'id 1 ki dohri rows')} value={dups} min={0} max={8} step={1} onChange={setDups} />}
      ok={ok}
      okText={tx(
        'The join doubled the data: every duplicate customer row matches all of Ali’s orders, so his spend is counted many times.',
        'Join ne data do guna kar diya: har dohri customer row Ali ke tamaam orders se milti hai, to us ka kharch kai dafa gina jaata hai.'
      )}
      notText={tx(
        'Add duplicate customer rows until the join returns at least twice as many rows as there are orders.',
        'Dohri customer rows jorein jab tak join orders se kam az kam do guna rows na de.'
      )}
    />
  );
}

function IndexUseless({ won, onWin }) {
  const { tx } = useLang();
  const [pct, setPct] = useState(0.1);
  const n = 1e6;
  const scan = n / 100;
  const k = (pct / 100) * n;
  const idx = Math.log2(n) + k;
  const ok = idx > scan;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`query matches ${pct}% of 1,000,000 rows`, `query 10 lakh rows ka ${pct}% milati hai`)}
      items={[
        { label: tx('full scan (page reads)', 'full scan (page reads)'), value: Math.round(scan).toLocaleString() },
        { label: tx('index lookups', 'index lookups'), value: Math.round(idx).toLocaleString(), hl: ok },
        { label: tx('better plan', 'behtar plan'), value: ok ? 'SCAN' : 'INDEX' },
      ]}
      bars={[
        { label: 'scan', value: scan, color: 'var(--ink-2)' },
        { label: 'index', value: idx },
      ]}
      fmt={(v) => Math.round(v).toLocaleString()}
      code={'SELECT * FROM people WHERE city = ?;   -- index on city'}
      controls={<Slider label={tx('rows matched (%)', 'mili rows (%)')} value={pct} min={0.01} max={10} step={0.01} onChange={setPct} />}
      ok={ok}
      okText={tx(
        'The index now costs more than reading the table in order: one random read per matching row. Databases switch to a scan here.',
        'Index ab table ko tarteeb se parhne se mehnga: har mili row ke liye ek random read. Databases yahan scan par chale jaate hain.'
      )}
      notText={tx(
        'Make the index plan slower than a full scan (a scan reads 100 rows per page).',
        'Index plan ko full scan se sust banayein (scan har page par 100 rows parhta hai).'
      )}
    />
  );
}

/* ---------- Big data ---------- */
function SkewBreak({ won, onWin }) {
  const { tx } = useLang();
  const [skew, setSkew] = useState(0);
  const [salt, setSalt] = useState(false);
  const loads = workerLoads(skew, salt);
  const tot = loads.map((l) => l.reduce((a, b) => a + b.n, 0));
  const imb = imbalance(loads);
  const ok = imb >= 2.4;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx('rows per worker', 'har worker ki rows')}
      items={[
        { label: tx('slowest worker', 'sab se sust worker'), value: Math.round(Math.max(...tot)).toLocaleString() },
        { label: tx('perfect split', 'behtareen taqseem'), value: '3,000' },
        { label: tx('imbalance', 'imbalance'), value: round(imb, 2) + '×', hl: ok },
      ]}
      bars={tot.map((v, i) => ({ label: `worker ${i + 1}`, value: v, color: v === Math.max(...tot) ? 'var(--accent)' : 'var(--ink-3)' }))}
      barMax={8000}
      fmt={(v) => Math.round(v).toLocaleString()}
      controls={
        <>
          <Slider label={tx('Karachi skew', 'Karachi skew')} value={skew} min={0} max={1} step={0.05} onChange={setSkew} />
          <Check checked={salt} onChange={setSalt}>
            {tx('salt the hot key', 'garam key ko salt')}
          </Check>
        </>
      }
      ok={ok}
      okText={tx(
        'One worker does 2.4× its share: the whole job waits for it while three machines sit idle.',
        'Ek worker apne hisse ka 2.4 guna karta hai: poora kaam us ka intezaar karta hai jabke teen machines khaali baithi hain.'
      )}
      notText={tx('Push the imbalance to at least 2.4×.', 'Imbalance ko kam az kam 2.4× tak le jaayein.')}
    />
  );
}

function AmdahlWall({ won, onWin }) {
  const { tx } = useLang();
  const [p, setP] = useState(0.9);
  const [k, setK] = useState(3);
  const n = 2 ** k;
  const sp = amdahl(p, n, 0.002);
  const ok = n >= 128 && sp < 2;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`${n} workers, network cost on`, `${n} workers, network cost on`)}
      items={[
        { label: tx('workers', 'workers'), value: n },
        { label: tx('speed-up', 'tezi'), value: round(sp, 2) + '×', hl: ok },
        { label: tx('cost per unit of speed', 'tezi ki qeemat'), value: round(n / sp, 1) + tx(' machines', ' machines') },
      ]}
      bars={[8, 32, 128, 512].map((m) => ({ label: `${m}`, value: amdahl(p, m, 0.002), color: m === n ? 'var(--accent)' : 'var(--ink-3)' }))}
      barMax={10}
      fmt={(v) => round(v, 2) + '×'}
      controls={
        <>
          <Slider label="p" value={p} min={0.5} max={0.99} step={0.01} onChange={setP} />
          <Slider label={tx('workers', 'workers')} value={k} min={0} max={10} step={1} onChange={setK} format={(v) => 2 ** v} />
        </>
      }
      ok={ok}
      okText={tx(
        'Over 100 machines and under 2× faster: coordination cost ate the gain.',
        '100 se zyada machines aur 2 guna se kam tez: coordination ki qeemat faida kha gayi.'
      )}
      notText={tx('Use at least 128 workers and still end up less than 2× faster.', 'Kam az kam 128 workers lagayein aur phir bhi 2 guna se kam tez rahein.')}
    />
  );
}

/* ---------- Visualisation ---------- */
function LieBig({ won, onWin }) {
  const { tx } = useLang();
  const [base, setBase] = useState(0);
  const lf = lieFactor(100, 104, base);
  const ok = lf >= 20;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`axis starts at ${base}`, `axis ${base} se`)}
      items={[
        { label: tx('real gap', 'asal farq'), value: '4%' },
        { label: tx('drawn gap', 'bana farq'), value: Math.round(((104 - base) / (100 - base) - 1) * 100) + '%' },
        { label: tx('lie factor', 'lie factor'), value: round(lf, 1) + '×', hl: ok },
      ]}
      bars={[
        { label: 'A (100)', value: 100 - base, color: 'var(--ink-2)' },
        { label: 'B (104)', value: 104 - base },
      ]}
      fmt={(v) => `${round(v + base, 0)}`}
      controls={<Slider label={tx('axis start', 'axis shuru')} value={base} min={0} max={99} step={1} onChange={setBase} />}
      ok={ok}
      okText={tx('A lie factor of 20 or more: a 4% difference now looks enormous.', '20 ya zyada lie factor: 4% farq ab bohat bara lagta hai.')}
      notText={tx('Move the axis start until the lie factor reaches 20.', 'Axis ki shuruaat hilayein jab tak lie factor 20 na ho.')}
    />
  );
}

function SimpsonFlip({ won, onWin }) {
  const { tx } = useLang();
  const [mix, setMix] = useState(0.2);
  const a = (1 - mix) * rate('A', 'easy') + mix * rate('A', 'hard');
  const b = rate('B');
  const ok = a < b;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`centre A: ${Math.round(mix * 100)}% take the hard exam`, `centre A: ${Math.round(mix * 100)}% mushkil imtihan`)}
      items={[
        {
          label: tx('A wins easy and hard', 'A aasaan aur mushkil dono jeeta'),
          value: `${Math.round(rate('A', 'easy') * 100)} > ${Math.round(rate('B', 'easy') * 100)}, ${Math.round(rate('A', 'hard') * 100)} > ${Math.round(rate('B', 'hard') * 100)}`,
        },
        { label: tx('A overall', 'A kul'), value: Math.round(a * 100) + '%', hl: ok },
        { label: tx('B overall', 'B kul'), value: Math.round(b * 100) + '%' },
      ]}
      bars={[
        { label: 'A', value: a },
        { label: 'B', value: b, color: 'var(--ink-2)' },
      ]}
      barMax={1}
      fmt={(v) => Math.round(v * 100) + '%'}
      controls={<Slider label={tx('A’s share on the hard exam', 'A ka mushkil imtihan hissa')} value={mix} min={0} max={1} step={0.01} onChange={setMix} />}
      ok={ok}
      okText={tx(
        'Simpson’s paradox: A is better in both groups but worse overall, only because of its mix.',
        'Simpson ka paradox: A dono groups mein behtar magar kul mila kar bura, sirf apne mix ki wajah se.'
      )}
      notText={tx(
        `Centre B sends ${Math.round((CENTRES.B.hard[1] / 100) * 100)}% to the hard exam. Change A’s mix until A loses overall.`,
        `Centre B ${Math.round((CENTRES.B.hard[1] / 100) * 100)}% ko mushkil imtihan bhejta hai. A ka mix badlein jab tak A kul mein haar na jaye.`
      )}
    />
  );
}

/* ---------- Ethics ---------- */
function UnfairThreshold({ won, onWin }) {
  const { tx } = useLang();
  const [t, setT] = useState(0.25);
  const a = groupRates('A', t);
  const b = groupRates('B', t);
  const gap = b.fnr - a.fnr;
  const ok = gap >= 0.3;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={tx(`one threshold: ${t}`, `ek threshold: ${t}`)}
      items={[
        { label: tx('missed repayers A', 'rad hue wapas karne wale A'), value: Math.round(a.fnr * 100) + '%' },
        { label: tx('missed repayers B', 'rad hue wapas karne wale B'), value: Math.round(b.fnr * 100) + '%', hl: ok },
        { label: tx('gap', 'farq'), value: Math.round(gap * 100) + ' pts' },
      ]}
      bars={[
        { label: 'A', value: a.fnr, color: 'var(--ink-2)' },
        { label: 'B', value: b.fnr },
      ]}
      barMax={1}
      fmt={(v) => Math.round(v * 100) + '%'}
      controls={<Slider label={tx('approval threshold', 'manzoori threshold')} value={t} min={0.1} max={0.9} step={0.01} onChange={setT} />}
      ok={ok}
      okText={tx(
        'A 30-point gap from a rule that looks neutral. The same threshold is not the same treatment when scores are biased.',
        'Ghair-janibdar lagne wale usool se 30 points ka farq. Jab scores biased hon to ek threshold barabar sulook nahi.'
      )}
      notText={tx(
        'Using one threshold for everyone, make group B miss at least 30 points more repayers than group A.',
        'Sab ke liye ek threshold se group B ko group A se kam az kam 30 points zyada wapas karne wale rad karwayein.'
      )}
    />
  );
}

function Reidentify({ won, onWin }) {
  const { tx } = useLang();
  const [age, setAge] = useState(false);
  const [area, setArea] = useState(false);
  const r = kAnon(age, area);
  const ok = (age || area) && r.k === 1;
  useGoal(ok, won, onWin);
  return (
    <Board
      label={`k = ${r.k}`}
      items={[
        { label: 'k', value: r.k, hl: ok },
        { label: tx('unique rows', 'munfarid rows'), value: `${r.unique} / 12` },
        { label: tx('columns generalised', 'generalise hue columns'), value: (age ? 1 : 0) + (area ? 1 : 0) },
      ]}
      bars={[...r.counts.entries()]
        .slice(0, 8)
        .map(([key, c]) => ({ label: key.replaceAll('|', ' · '), value: c, color: c === 1 ? 'var(--bad)' : 'var(--ink-3)' }))}
      barMax={6}
      controls={
        <>
          <Check checked={age} onChange={setAge}>
            {tx('age → 10-year band', 'umar → 10 saal ka band')}
          </Check>
          <Check checked={area} onChange={setArea}>
            {tx('sector G-9/2 → G-9', 'sector G-9/2 → G-9')}
          </Check>
        </>
      }
      ok={ok}
      okText={tx(
        'Generalised, yet someone is still alone in their group. One coarse column is not enough; check k after every change.',
        'Generalise kiya, phir bhi koi apne group mein akela hai. Ek mota column kaafi nahi; har tabdeeli ke baad k check karein.'
      )}
      notText={tx(
        'Generalise at least one column but still leave a person who can be singled out (k = 1).',
        'Kam az kam ek column generalise karein magar phir bhi ek shakhs ko alag pehchana ja sake (k = 1).'
      )}
    />
  );
}

export const BREAK_COMPONENTS_V5 = {
  'loop-wins': LoopWins,
  'na-disagree': NaDisagree,
  'mean-hijack': MeanHijack,
  'label-order': LabelOrder,
  'tiny-sample': TinySample,
  'p-hack': PHack,
  'deep-tree': DeepTree,
  'lasso-kill': LassoKill,
  diverge: Diverge,
  vanish: Vanish,
  'join-explode': JoinExplode,
  'index-useless': IndexUseless,
  'skew-break': SkewBreak,
  'amdahl-wall': AmdahlWall,
  'lie-big': LieBig,
  'simpson-flip': SimpsonFlip,
  'unfair-threshold': UnfairThreshold,
  reidentify: Reidentify,
};
