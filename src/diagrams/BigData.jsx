import { useState } from 'react';
import { motion } from 'framer-motion';
import { W, H, makeScale } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { round, sig } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';

const fmt = (n) => Math.round(n).toLocaleString('en-US');

/* ---------- 1. MapReduce word count ---------- */
export const DOCS = [
  ['chai data chai', 'data cricket'],
  ['biryani chai', 'cricket data chai'],
  ['data data biryani', 'chai cricket'],
];
export const WORDS = ['chai', 'data', 'cricket', 'biryani'];

export function mapPairs(combine = false) {
  const pairs = [];
  DOCS.forEach((docs, w) => {
    const words = docs.join(' ').split(' ');
    if (!combine) words.forEach((word) => pairs.push({ w, word, n: 1 }));
    else {
      const m = new Map();
      words.forEach((word) => m.set(word, (m.get(word) ?? 0) + 1));
      for (const [word, n] of m) pairs.push({ w, word, n });
    }
  });
  return pairs;
}

export function wordCount() {
  const out = {};
  for (const p of mapPairs()) out[p.word] = (out[p.word] ?? 0) + p.n;
  return out;
}

function MapReduceView({ step }) {
  const { tx } = useLang();
  const [combine, setCombine] = useState(false);
  const pairs = mapPairs(combine);
  const counts = wordCount();
  const workerX = (w) => 14 + w * 142;
  const redX = (k) => 14 + k * 106;
  const seenW = [0, 0, 0];
  const seenR = [0, 0, 0, 0];
  const placed = pairs.map((p, i) => {
    const a = seenW[p.w]++;
    const k = WORDS.indexOf(p.word);
    const b = seenR[k]++;
    return { ...p, i, wx: workerX(p.w) + 6 + (a % 3) * 42, wy: 86 + Math.floor(a / 3) * 18, rx: redX(k) + 8 + (b % 2) * 44, ry: 238 + Math.floor(b / 2) * 18 };
  });
  return (
    <>
      <Stage label={['split', 'map', 'shuffle', 'reduce', tx('done', 'mukammal')][step]}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Word count with map, shuffle and reduce on three workers', 'Teen workers par map, shuffle aur reduce se word count')}
        >
          {DOCS.map((docs, w) => (
            <g key={w}>
              <rect x={workerX(w)} y="22" width="132" height="120" rx="10" fill="var(--card)" stroke="var(--line-2)" />
              <text x={workerX(w) + 8} y="38" fontSize="10" fontWeight="700">
                {tx(`worker ${w + 1}`, `worker ${w + 1}`)}
              </text>
              {docs.map((d, j) => (
                <text key={j} x={workerX(w) + 8} y={54 + j * 13} fontSize="9.5" className="tlbl tmono">
                  “{d}”
                </text>
              ))}
            </g>
          ))}
          {WORDS.map((word, k) => (
            <g key={word} opacity={step >= 2 ? 1 : 0.35}>
              <rect x={redX(k)} y="206" width="98" height="110" rx="10" fill={step >= 3 ? 'var(--accent-soft)' : 'var(--card)'} stroke="var(--line-2)" />
              <text x={redX(k) + 8} y="222" fontSize="10" fontWeight="700" className="tmono">
                {word}
              </text>
              {step >= 3 && (
                <motion.text
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  x={redX(k) + 90}
                  y="224"
                  textAnchor="end"
                  fontSize="16"
                  fontWeight="800"
                  style={{ fill: 'var(--accent)' }}
                >
                  {counts[word]}
                </motion.text>
              )}
            </g>
          ))}
          <text x="220" y="196" textAnchor="middle" fontSize="9.5" className="tlbl">
            {step >= 2
              ? tx(`${pairs.length} pairs crossed the network`, `${pairs.length} jore network par gaye`)
              : tx('reducers, one per word', 'reducers, har word ka ek')}
          </text>
          {step >= 1 &&
            placed.map((p) => {
              const moved = step >= 2;
              return (
                <motion.g
                  key={`${combine}-${p.i}`}
                  initial={{ opacity: 0, x: p.wx, y: p.wy }}
                  animate={{ opacity: 1, x: moved ? p.rx : p.wx, y: moved ? p.ry : p.wy }}
                  transition={{ type: 'spring', stiffness: 70, damping: 15, delay: moved ? p.i * 0.05 : p.i * 0.02 }}
                >
                  <rect width="40" height="15" rx="7" fill={p.word === 'chai' ? 'var(--accent)' : 'var(--ink)'} />
                  <text x="20" y="11" textAnchor="middle" fontSize="8" className="tmono" style={{ fill: 'var(--bg)' }}>
                    {p.word.slice(0, 4)}·{p.n}
                  </text>
                </motion.g>
              );
            })}
        </svg>
        <Readouts
          items={[
            { label: tx('pairs shuffled', 'shuffle hue jore'), value: step >= 1 ? pairs.length : '–', hl: step === 2 },
            { label: tx('keys (reducers)', 'keys (reducers)'), value: WORDS.length },
            { label: tx('top word', 'sab se aam word'), value: step >= 3 ? `chai ${counts.chai}` : '–', hl: step >= 3 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: 'map', f: 'doc → [(word, 1), (word, 1), …]' },
          { label: 'shuffle', f: tx('group pairs by key across machines', 'machines ke paar keys se jore ikatthe'), v: pairs.length },
          { label: 'reduce', f: 'chai → 2 + 2 + 1', v: counts.chai },
        ]}
      />
      <TryIt
        title={tx('Add a combiner', 'Combiner lagayein')}
        hint={tx(
          'A combiner sums counts on each worker before the shuffle. Same answer, fewer pairs on the network.',
          'Combiner shuffle se pehle har worker par counts jama karta hai. Wahi jawab, network par kam jore.'
        )}
      >
        <label className="check-row">
          <input type="checkbox" checked={combine} onChange={(e) => setCombine(e.target.checked)} />{' '}
          {tx('combine on each worker first', 'pehle har worker par combine')}
        </label>
      </TryIt>
    </>
  );
}

/* ---------- 2. Partitions and skew ---------- */
export const CITY_LOAD = { Lahore: 2600, Karachi: 3000, Islamabad: 1600, Faisalabad: 1900, Peshawar: 1500, Quetta: 1400 };
export const CITY_PART = { Lahore: 0, Karachi: 1, Islamabad: 2, Faisalabad: 3, Peshawar: 0, Quetta: 2 };
const CITY_LIST = Object.keys(CITY_LOAD);

export function cityRows(skew) {
  const total = 12000;
  const k = CITY_LOAD.Karachi + skew * (7800 - CITY_LOAD.Karachi);
  const rest = total - CITY_LOAD.Karachi;
  const out = {};
  for (const c of CITY_LIST) out[c] = c === 'Karachi' ? k : (CITY_LOAD[c] * (total - k)) / rest;
  return out;
}

export function workerLoads(skew, salt = false, workers = 4) {
  const rows = cityRows(skew);
  const loads = Array.from({ length: workers }, () => []);
  for (const c of CITY_LIST) {
    if (salt && c === 'Karachi') for (let w = 0; w < workers; w++) loads[w].push({ c, n: rows[c] / workers });
    else loads[CITY_PART[c]].push({ c, n: rows[c] });
  }
  return loads;
}

export const imbalance = (loads) => {
  const tot = loads.map((l) => l.reduce((a, b) => a + b.n, 0));
  return Math.max(...tot) / (tot.reduce((a, b) => a + b, 0) / tot.length);
};

function SkewView({ step }) {
  const { tx } = useLang();
  const [skewU, setSkewU] = useState(null);
  const [saltU, setSaltU] = useState(null);
  const skew = skewU ?? (step >= 2 ? 1 : 0);
  const salt = saltU ?? step >= 3;
  const rows = cityRows(skew);
  const loads = workerLoads(skew, salt);
  const totals = loads.map((l) => l.reduce((a, b) => a + b.n, 0));
  const maxL = Math.max(...totals);
  const avg = 3000;
  const x0 = 70;
  const sx = (v) => x0 + (v / 8000) * 350;
  const shade = (c) => (c === 'Karachi' ? 'var(--accent)' : ['var(--ink)', 'var(--ink-2)', 'var(--ink-3)'][CITY_LIST.indexOf(c) % 3]);
  return (
    <>
      <Stage label={tx(`imbalance ${round(imbalance(loads), 2)}×`, `imbalance ${round(imbalance(loads), 2)}×`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Rows per worker, stacked by city', 'Har worker ki rows, shehar ke hisaab se')}
        >
          {CITY_LIST.map((c, i) => (
            <g key={c} transform={`translate(${14 + (i % 3) * 140}, ${24 + Math.floor(i / 3) * 40})`}>
              <rect width="132" height="32" rx="8" fill="var(--card)" stroke={c === 'Karachi' && skew > 0.3 ? 'var(--accent)' : 'var(--line-2)'} />
              <rect x="8" y="11" width="10" height="10" rx="2" fill={shade(c)} />
              <text x="24" y="20" fontSize="10" fontWeight="700">
                {c}
              </text>
              <text x="124" y="14" textAnchor="end" fontSize="9" className="tmono">
                {fmt(rows[c])}
              </text>
              <text x="124" y="26" textAnchor="end" fontSize="8.5" className="tlbl tmono">
                → {salt && c === 'Karachi' ? 'W1–4' : `W${CITY_PART[c] + 1}`}
              </text>
            </g>
          ))}
          {loads.map((segs, w) => {
            let acc = 0;
            const y = 132 + w * 42;
            return (
              <g key={w}>
                <text x="14" y={y + 19} fontSize="10.5" fontWeight="700">
                  {tx(`worker ${w + 1}`, `worker ${w + 1}`)}
                </text>
                {segs.map((sgm) => {
                  const x = sx(acc);
                  acc += sgm.n;
                  return (
                    <motion.rect
                      key={sgm.c}
                      initial={false}
                      animate={{ x, width: Math.max(0, sx(acc) - x - 1) }}
                      transition={{ type: 'spring', stiffness: 90, damping: 18 }}
                      y={y + 4}
                      height="22"
                      rx="3"
                      fill={shade(sgm.c)}
                      opacity={sgm.c === 'Karachi' ? 1 : 0.75}
                    />
                  );
                })}
                <text
                  x={Math.min(sx(acc) + 4, 404)}
                  y={y + 19}
                  fontSize="9.5"
                  className="tmono"
                  textAnchor={sx(acc) + 4 > 404 ? 'end' : 'start'}
                  style={{ fill: sx(acc) + 4 > 404 ? 'var(--bg)' : undefined }}
                >
                  {fmt(acc)}
                </text>
              </g>
            );
          })}
          {step >= 1 && (
            <g>
              <motion.line
                initial={false}
                animate={{ x1: sx(maxL), x2: sx(maxL) }}
                y1="126"
                y2="304"
                stroke="var(--bad)"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <motion.text
                initial={false}
                animate={{ x: Math.min(sx(maxL), 400) }}
                y="318"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                style={{ fill: 'var(--bad)' }}
              >
                {tx('finish', 'khatam')}
              </motion.text>
              <line x1={sx(avg)} x2={sx(avg)} y1="126" y2="304" stroke="var(--good)" strokeWidth="1.5" strokeDasharray="2 3" />
              <text x={sx(avg)} y="318" textAnchor="middle" fontSize="9.5" style={{ fill: 'var(--good-text)' }}>
                {tx('perfect', 'behtareen')}
              </text>
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('slowest worker', 'sab se sust worker'), value: fmt(maxL) + tx(' rows', ' rows'), hl: step === 2 },
            { label: tx('perfect split', 'behtareen taqseem'), value: fmt(avg) + tx(' rows', ' rows') },
            { label: tx('imbalance', 'imbalance'), value: round(imbalance(loads), 2) + '×', hl: step >= 3 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('partition of a row', 'row ka partition'), f: 'hash(city) mod 4' },
          { label: tx('job time ∝ slowest worker', 'kaam ka waqt ∝ sab se sust worker'), f: `max(${totals.map(fmt).join(', ')})`, v: fmt(maxL) },
          { label: tx('imbalance', 'imbalance'), f: `${fmt(maxL)} / ${fmt(avg)}`, v: round(maxL / avg, 2) },
        ]}
      />
      <TryIt
        title={tx('Skew the data, then salt it', 'Data skew karein, phir salt')}
        hint={tx(
          'Drag the skew up: Karachi grows and worker 2 becomes the bottleneck. Salting spreads Karachi over all workers.',
          'Skew barhaayein: Karachi barhta hai aur worker 2 rukawat ban jaata hai. Salting Karachi ko tamaam workers par phaila deta hai.'
        )}
      >
        <Slider
          label={tx('Karachi skew', 'Karachi skew')}
          value={skew}
          min={0}
          max={1}
          step={0.05}
          onChange={setSkewU}
          format={(v) => `${fmt(cityRows(v).Karachi)}`}
        />
        <label className="check-row">
          <input type="checkbox" checked={salt} onChange={(e) => setSaltU(e.target.checked)} /> {tx('salt the Karachi key', 'Karachi key ko salt karein')}
        </label>
      </TryIt>
    </>
  );
}

/* ---------- 3. Amdahl ---------- */
export const amdahl = (p, n, c = 0) => 1 / (1 - p + p / n + c * n);

function AmdahlView({ step }) {
  const { tx } = useLang();
  const [pU, setPU] = useState(null);
  const [nU, setNU] = useState(null);
  const [ovU, setOvU] = useState(null);
  const p = pU ?? 0.9;
  const k = nU ?? [0, 2, 6, 10, 7][step];
  const n = 2 ** k;
  const c = (ovU ?? step >= 4) ? 0.002 : 0;
  const s = makeScale(10, 20, W, H, { l: 40, r: 16, t: 118, b: 34 });
  const curve = (cc) =>
    Array.from({ length: 101 }, (_, i) => {
      const kk = i / 10;
      return `${i ? 'L' : 'M'}${s.sx(kk)},${s.sy(Math.min(20, amdahl(p, 2 ** kk, cc)))}`;
    }).join(' ');
  const ideal = `M${s.sx(0)},${s.sy(1)} ` + Array.from({ length: 44 }, (_, i) => `L${s.sx(i / 10)},${s.sy(Math.min(20, 2 ** (i / 10)))}`).join(' ');
  const serial = 100 * (1 - p);
  const par = (100 * p) / n;
  const over = 100 * c * n;
  const tTotal = serial + par + over;
  const bx = (v) => 40 + (v / Math.max(100, tTotal)) * 380;
  const sp = amdahl(p, n, c);
  return (
    <>
      <Stage label={tx(`${fmt(n)} workers → ${round(sp, 2)}× faster`, `${fmt(n)} workers → ${round(sp, 2)} guna tez`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Speed-up against number of workers', 'Workers ki tadaad ke muqable mein tezi')}
        >
          <text x="40" y="26" fontSize="10" fontWeight="700">
            {tx(`time with ${fmt(n)} worker${n > 1 ? 's' : ''}: ${round(tTotal, 1)} min`, `${fmt(n)} workers ke saath waqt: ${round(tTotal, 1)} min`)}
          </text>
          <rect x="40" y="34" width="380" height="20" rx="4" fill="none" stroke="var(--line)" strokeDasharray="3 3" />
          <motion.rect initial={false} animate={{ width: bx(serial) - 40 }} x="40" y="34" height="20" rx="4" fill="var(--ink)" />
          <motion.rect
            initial={false}
            animate={{ x: bx(serial), width: Math.max(0, bx(serial + par) - bx(serial)) }}
            y="34"
            height="20"
            rx="4"
            fill="var(--accent)"
          />
          <motion.rect
            initial={false}
            animate={{ x: bx(serial + par), width: Math.max(0, bx(serial + par + over) - bx(serial + par)) }}
            y="34"
            height="20"
            rx="4"
            fill="var(--bad)"
            opacity="0.55"
          />
          <g fontSize="9" className="tlbl">
            <rect x="40" y="64" width="9" height="9" fill="var(--ink)" />
            <text x="53" y="72">
              {tx(`serial ${round(serial, 1)}`, `serial ${round(serial, 1)}`)}
            </text>
            <rect x="140" y="64" width="9" height="9" fill="var(--accent)" />
            <text x="153" y="72">
              {tx(`parallel ${round(par, 1)}`, `parallel ${round(par, 1)}`)}
            </text>
            {c > 0 && (
              <>
                <rect x="250" y="64" width="9" height="9" fill="var(--bad)" opacity="0.55" />
                <text x="263" y="72">
                  {tx(`network ${round(over, 1)}`, `network ${round(over, 1)}`)}
                </text>
              </>
            )}
          </g>
          {[0, 5, 10, 15, 20].map((v) => (
            <g key={v}>
              <line x1={s.sx(0)} x2={s.sx(10)} y1={s.sy(v)} y2={s.sy(v)} stroke="var(--line)" />
              <text x={s.sx(0) - 6} y={s.sy(v) + 3} textAnchor="end" fontSize="9" className="tlbl tmono">
                {v}×
              </text>
            </g>
          ))}
          {[0, 2, 4, 6, 8, 10].map((kk) => (
            <text key={kk} x={s.sx(kk)} y={s.sy(0) + 14} textAnchor="middle" fontSize="9" className="tlbl tmono">
              {fmt(2 ** kk)}
            </text>
          ))}
          <text x={s.sx(5)} y={H - 4} textAnchor="middle" fontSize="9.5" className="tlbl">
            {tx('workers (doubling)', 'workers (har dafa do guna)')}
          </text>
          <path d={ideal} fill="none" stroke="var(--ink-3)" strokeDasharray="4 4" />
          <text x={s.sx(4.3)} y={s.sy(19.5)} fontSize="9" className="tlbl">
            {tx('ideal: n×', 'misaali: n×')}
          </text>
          {step >= 2 && <path d={curve(0)} fill="none" stroke="var(--accent)" strokeWidth="2.5" opacity={c > 0 ? 0.35 : 1} />}
          {c > 0 && <path d={curve(c)} fill="none" stroke="var(--bad)" strokeWidth="2.5" />}
          {step >= 3 && (
            <g>
              <line
                x1={s.sx(0)}
                x2={s.sx(10)}
                y1={s.sy(Math.min(20, 1 / (1 - p)))}
                y2={s.sy(Math.min(20, 1 / (1 - p)))}
                stroke="var(--ink)"
                strokeDasharray="6 3"
              />
              <text x={s.sx(10)} y={s.sy(Math.min(20, 1 / (1 - p))) - 5} textAnchor="end" fontSize="9.5" fontWeight="700">
                {tx(`ceiling 1/(1−p) = ${round(1 / (1 - p), 1)}×`, `chhat 1/(1−p) = ${round(1 / (1 - p), 1)}×`)}
              </text>
            </g>
          )}
          <motion.circle
            initial={false}
            animate={{ cx: s.sx(k), cy: s.sy(Math.min(20, sp)) }}
            r="6"
            fill="var(--accent)"
            stroke="var(--card)"
            strokeWidth="2"
          />
        </svg>
        <Readouts
          items={[
            { label: tx('workers', 'workers'), value: fmt(n) },
            { label: tx('speed-up', 'tezi'), value: round(sp, 2) + '×', hl: true },
            { label: tx('efficiency', 'karkardagi'), value: Math.round((100 * sp) / n) + '%' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('Amdahl', 'Amdahl'), f: `1 / ((1 − ${p}) + ${p}/${fmt(n)}${c ? ` + ${c}·${fmt(n)}` : ''})`, v: round(sp, 3) },
          { label: tx('limit as n → ∞', 'n → ∞ par had'), f: `1 / (1 − ${p})`, v: round(1 / (1 - p), 2) },
          { label: tx('efficiency = speed-up ÷ workers', 'karkardagi = tezi ÷ workers'), f: `${round(sp, 2)} / ${fmt(n)}`, v: sig(sp / n) },
        ]}
      />
      <TryIt
        title={tx('Change the parallel share', 'Parallel hissa badlein')}
        hint={tx(
          'Even 99% parallel caps at 100×. Turn on network overhead to see too many workers make things slower.',
          '99% parallel bhi 100 guna par ruk jaata hai. Network overhead on karein: bohat zyada workers kaam sust kar dete hain.'
        )}
      >
        <Slider label={tx('parallel share p', 'parallel hissa p')} value={p} min={0.5} max={0.99} step={0.01} onChange={setPU} />
        <Slider label={tx('workers', 'workers')} value={k} min={0} max={10} step={1} onChange={setNU} format={(v) => fmt(2 ** v)} />
        <label className="check-row">
          <input type="checkbox" checked={c > 0} onChange={(e) => setOvU(e.target.checked)} />{' '}
          {tx('network cost per worker', 'har worker par network ki qeemat')}
        </label>
      </TryIt>
    </>
  );
}

/* ---------- 4. Replication ---------- */
const OFFSETS = [0, 3, 5, 6];
export const placeBlocks = (r, blocks = 12, machines = 8) => Array.from({ length: blocks }, (_, b) => OFFSETS.slice(0, r).map((o) => (b + o) % machines));
export const lostBlocks = (placement, dead) => placement.map((ms, b) => (ms.every((m) => dead.has(m)) ? b : -1)).filter((b) => b >= 0);

function ReplicationView({ step }) {
  const { tx } = useLang();
  const [rU, setRU] = useState(null);
  const [deadU, setDeadU] = useState(null);
  const [f, setF] = useState(0.05);
  const r = rU ?? (step >= 2 ? 3 : 1);
  const dead = deadU ?? new Set(step === 1 || step === 3 ? [2, 5] : []);
  const placement = placeBlocks(r);
  const lost = new Set(lostBlocks(placement, dead));
  const byMachine = Array.from({ length: 8 }, () => []);
  placement.forEach((ms, b) => ms.forEach((m) => byMachine[m].push(b)));
  const toggle = (m) => {
    const d = new Set(dead);
    d.has(m) ? d.delete(m) : d.add(m);
    setDeadU(d);
  };
  return (
    <>
      <Stage label={tx(`replication factor ${r}`, `replication factor ${r}`)}>
        <svg className="diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tx('Blocks stored on eight machines', 'Aath machines par rakhe blocks')}>
          {byMachine.map((bs, m) => {
            const x = 14 + (m % 4) * 106;
            const y = 22 + Math.floor(m / 4) * 120;
            const isDead = dead.has(m);
            return (
              <g
                key={m}
                onClick={() => toggle(m)}
                style={{ cursor: 'pointer' }}
                role="button"
                aria-label={tx(`machine ${m + 1}`, `machine ${m + 1}`)}
                aria-pressed={isDead}
              >
                <rect
                  x={x}
                  y={y}
                  width="98"
                  height="110"
                  rx="10"
                  fill={isDead ? 'var(--bg-2, var(--bg))' : 'var(--card)'}
                  stroke={isDead ? 'var(--bad)' : 'var(--line-2)'}
                  strokeDasharray={isDead ? '5 4' : undefined}
                />
                <text x={x + 8} y={y + 16} fontSize="10" fontWeight="700" style={{ fill: isDead ? 'var(--bad)' : undefined }}>
                  {isDead ? tx(`M${m + 1} ✕ down`, `M${m + 1} ✕ band`) : `M${m + 1}`}
                </text>
                {bs.map((b, j) => (
                  <motion.g key={b} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: isDead ? 0.25 : 1, scale: 1 }} transition={{ delay: j * 0.03 }}>
                    <rect
                      x={x + 6 + (j % 3) * 30}
                      y={y + 26 + Math.floor(j / 3) * 22}
                      width="26"
                      height="18"
                      rx="4"
                      fill={lost.has(b) ? 'var(--bad)' : b === 2 ? 'var(--accent)' : 'var(--ink)'}
                    />
                    <text
                      x={x + 19 + (j % 3) * 30}
                      y={y + 38 + Math.floor(j / 3) * 22}
                      textAnchor="middle"
                      fontSize="8.5"
                      className="tmono"
                      style={{ fill: 'var(--bg)' }}
                    >
                      B{b + 1}
                    </text>
                  </motion.g>
                ))}
              </g>
            );
          })}
          <text x="220" y="282" textAnchor="middle" fontSize="11" fontWeight="700" style={{ fill: lost.size ? 'var(--bad)' : 'var(--good-text)' }}>
            {dead.size === 0
              ? tx('all machines up: click one to crash it', 'sab machines chal rahi: crash ke liye click karein')
              : lost.size
                ? tx(`${lost.size} block${lost.size > 1 ? 's' : ''} lost for good`, `${lost.size} blocks hamesha ke liye gaye`)
                : tx('no block lost: every block still has a copy', 'koi block nahi gaya: har block ki copy baqi')}
          </text>
          <text x="220" y="300" textAnchor="middle" fontSize="9.5" className="tlbl">
            {tx(`disk used: 12 blocks × ${r} = ${12 * r} block copies`, `disk istemaal: 12 blocks × ${r} = ${12 * r} copies`)}
          </text>
        </svg>
        <Readouts
          items={[
            { label: tx('machines down', 'band machines'), value: `${dead.size} / 8` },
            { label: tx('blocks lost', 'gaye blocks'), value: lost.size, hl: lost.size > 0 },
            { label: tx('P(block lost)', 'P(block gaya)'), value: `${sig(f ** r)}`, hl: step >= 4 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('all r copies must fail', 'tamaam r copies kharab hon'), f: `f^r = ${f}^${r}`, v: sig(f ** r) },
          { label: tx('as “1 in …”', '“… mein se 1”'), f: `1 / ${sig(f ** r)}`, v: fmt(1 / f ** r) },
          { label: tx('storage cost', 'storage ki qeemat'), f: `${r} × data`, v: `${r}×` },
        ]}
      />
      <TryIt
        title={tx('Crash machines yourself', 'Khud machines crash karein')}
        hint={tx(
          'Click machines to take them down or bring them back. With 3 copies, which three crashes lose block B3?',
          'Machines par click kar ke band ya chalu karein. 3 copies ke saath kaun se teen crash block B3 khoyenge?'
        )}
      >
        <Slider label={tx('copies r', 'copies r')} value={r} min={1} max={4} step={1} onChange={setRU} />
        <Slider label={tx('failure chance f', 'kharabi ka imkaan f')} value={f} min={0.01} max={0.3} step={0.01} onChange={setF} />
        <div className="btn-row">
          <button className="btn sm ghost" onClick={() => setDeadU(new Set())}>
            {tx('Revive all', 'Sab chalu')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

export default function BigData({ variant = 'mapreduce', step = 0 }) {
  if (variant === 'mapreduce') return <MapReduceView step={step} />;
  if (variant === 'skew') return <SkewView step={step} />;
  if (variant === 'amdahl') return <AmdahlView step={step} />;
  return <ReplicationView step={step} />;
}
