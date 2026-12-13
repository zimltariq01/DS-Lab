import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { clamp, gauss, rng, round, sig } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';

const MADE_UP = {
  id: 'ethics-made-up',
  name: { en: 'Made-up people for this lesson', ur: 'Is sabaq ke farzi log' },
  note: { en: 'Invented applicants, patients and users. No row is a real person.', ur: 'Farzi umeedwar, mareez aur users. Koi row asal shakhs nahi.' },
};

/* ---------- 1. Fairness ---------- */
export const APPLICANTS = (() => {
  const r = rng(15);
  const out = [];
  const make = (group, repays, mu, n) => {
    for (let i = 0; i < n; i++) out.push({ group, repays, score: clamp(mu + 0.11 * gauss(r), 0.03, 0.97) });
  };
  make('A', 1, 0.66, 18);
  make('A', 0, 0.36, 12);
  make('B', 1, 0.5, 18);
  make('B', 0, 0.3, 12);
  return out.map((p, id) => ({ ...p, id }));
})();

export function groupRates(group, t) {
  const g = APPLICANTS.filter((p) => p.group === group);
  const rep = g.filter((p) => p.repays);
  const non = g.filter((p) => !p.repays);
  return {
    approve: g.filter((p) => p.score >= t).length / g.length,
    fnr: rep.filter((p) => p.score < t).length / rep.length,
    fpr: non.filter((p) => p.score >= t).length / non.length,
    fn: rep.filter((p) => p.score < t).length,
    rep: rep.length,
  };
}

// Lowest threshold for a group whose false negative rate is at most `target`.
export function thresholdForFnr(group, target) {
  let best = 0;
  for (let t = 0; t <= 1.0001; t += 0.01) if (groupRates(group, t).fnr <= target + 1e-9) best = t;
  return round(best, 2);
}

function FairnessView({ step }) {
  const { tx } = useLang();
  const [tAU, setTA] = useState(null);
  const [tBU, setTB] = useState(null);
  const perGroup = step >= 3;
  const tA = tAU ?? 0.5;
  const tB = tBU ?? (perGroup ? thresholdForFnr('B', groupRates('A', tA).fnr) : tA);
  const sx = (v) => 40 + v * 370;
  const ra = groupRates('A', tA);
  const rb = groupRates('B', tB);
  const rows = { A: 96, B: 222 };
  return (
    <>
      <Stage
        dataset={MADE_UP}
        label={
          step >= 2
            ? tx(
                `missed repayers: A ${Math.round(ra.fnr * 100)}% · B ${Math.round(rb.fnr * 100)}%`,
                `rad hue wapas karne wale: A ${Math.round(ra.fnr * 100)}% · B ${Math.round(rb.fnr * 100)}%`
              )
            : tx('loan scores by group', 'group ke hisaab se scores')
        }
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Loan scores for two groups with an approval threshold', 'Do groups ke loan scores aur manzoori threshold')}
        >
          {['A', 'B'].map((g) => {
            const t = g === 'A' ? tA : tB;
            const y = rows[g];
            const pts = APPLICANTS.filter((p) => p.group === g);
            return (
              <g key={g}>
                <text x="14" y={y - 64} fontSize="11" fontWeight="700">
                  {tx(`group ${g}`, `group ${g}`)}
                </text>
                <line x1={sx(0)} x2={sx(1)} y1={y + 30} y2={y + 30} stroke="var(--ink-3)" />
                {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                  <text key={v} x={sx(v)} y={y + 44} textAnchor="middle" fontSize="8.5" className="tlbl tmono">
                    {v}
                  </text>
                ))}
                {step >= 1 && (
                  <>
                    <motion.rect initial={false} animate={{ x: sx(t), width: sx(1) - sx(t) }} y={y - 56} height="84" fill="var(--good)" opacity="0.07" />
                    <motion.line initial={false} animate={{ x1: sx(t), x2: sx(t) }} y1={y - 58} y2={y + 32} stroke="var(--accent)" strokeWidth="2.5" />
                    <motion.text initial={false} animate={{ x: sx(t) + 4 }} y={y - 48} fontSize="9.5" fontWeight="700" style={{ fill: 'var(--accent)' }}>
                      {tx(`approve ≥ ${round(t, 2)}`, `manzoor ≥ ${round(t, 2)}`)}
                    </motion.text>
                  </>
                )}
                {pts.map((p, i) => {
                  const missed = step >= 2 && p.repays && p.score < t;
                  const yy = y + 20 - ((i * 7) % 5) * 9;
                  return (
                    <circle
                      key={p.id}
                      cx={sx(p.score)}
                      cy={yy}
                      r="5.5"
                      fill={p.repays ? (missed ? 'var(--bad)' : 'var(--ink-2)') : 'var(--card)'}
                      stroke={p.repays ? 'var(--card)' : 'var(--ink-2)'}
                      strokeWidth="1.6"
                    />
                  );
                })}
              </g>
            );
          })}
          <g transform="translate(40, 312)" fontSize="9.5">
            <circle cx="4" cy="-3" r="5" fill="var(--ink-2)" />
            <text x="14" y="0">
              {tx('would repay', 'wapas karega')}
            </text>
            <circle cx="110" cy="-3" r="5" fill="var(--card)" stroke="var(--ink-2)" strokeWidth="1.6" />
            <text x="120" y="0">
              {tx('would not', 'nahi karega')}
            </text>
            {step >= 2 && (
              <>
                <circle cx="210" cy="-3" r="5" fill="var(--bad)" />
                <text x="220" y="0">
                  {tx('repayer rejected (false negative)', 'wapas karne wala rad (false negative)')}
                </text>
              </>
            )}
          </g>
        </svg>
        <Readouts
          items={[
            { label: tx('FNR group A', 'FNR group A'), value: `${ra.fn}/${ra.rep} = ${Math.round(ra.fnr * 100)}%`, hl: step >= 2 },
            { label: tx('FNR group B', 'FNR group B'), value: `${rb.fn}/${rb.rep} = ${Math.round(rb.fnr * 100)}%`, hl: step >= 2 },
            { label: tx('approval A / B', 'manzoori A / B'), value: `${Math.round(ra.approve * 100)}% / ${Math.round(rb.approve * 100)}%` },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('false negative rate', 'false negative rate'),
            f: tx('repayers rejected ÷ all repayers', 'rad hue wapas karne wale ÷ tamaam wapas karne wale'),
          },
          {
            label: tx('gap in FNR', 'FNR ka farq'),
            f: `${Math.round(rb.fnr * 100)}% − ${Math.round(ra.fnr * 100)}%`,
            v: `${Math.round((rb.fnr - ra.fnr) * 100)} pts`,
          },
          {
            label: tx('false positive rate A / B', 'false positive rate A / B'),
            f: tx('non-repayers approved ÷ all non-repayers', 'manzoor hue na-wapas ÷ tamaam na-wapas'),
            v: `${Math.round(ra.fpr * 100)}% / ${Math.round(rb.fpr * 100)}%`,
          },
        ]}
      />
      <TryIt
        title={tx('Set the thresholds', 'Thresholds set karein')}
        hint={tx(
          'Move each group’s threshold. Can you equalise missed repayers without approving many non-repayers?',
          'Har group ka threshold hilayein. Kya aap na-wapas zyada manzoor kiye baghair rad hue wapas karne wale barabar kar sakte hain?'
        )}
      >
        <Slider label={tx('threshold A', 'threshold A')} value={tA} min={0.1} max={0.9} step={0.01} onChange={setTA} />
        <Slider label={tx('threshold B', 'threshold B')} value={tB} min={0.1} max={0.9} step={0.01} onChange={setTB} />
        <div className="btn-row">
          <button
            className="btn sm ghost"
            onClick={() => {
              setTA(null);
              setTB(null);
            }}
          >
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 2. k-anonymity ---------- */
export const PATIENTS = [
  ['Ayesha', 34, 'G-9/2', 'F', 'Flu'],
  ['Ali', 36, 'G-9/2', 'M', 'Flu'],
  ['Fatima', 24, 'F-7/2', 'F', 'Asthma'],
  ['Usman', 45, 'F-7/4', 'M', 'Diabetes'],
  ['Sana', 37, 'G-9/4', 'F', 'Diabetes'],
  ['Bilal', 33, 'G-9/3', 'M', 'Flu'],
  ['Zainab', 27, 'F-7/3', 'F', 'Flu'],
  ['Hamza', 41, 'F-7/2', 'M', 'Diabetes'],
  ['Hina', 31, 'G-9/1', 'F', 'Asthma'],
  ['Omar', 38, 'G-9/1', 'M', 'Hypertension'],
  ['Maryam', 22, 'F-7/1', 'F', 'Migraine'],
  ['Imran', 48, 'F-7/1', 'M', 'Diabetes'],
].map(([name, age, sector, gender, dx]) => ({ name, age, sector, gender, dx }));

export function generalise(p, ageBand, coarseArea) {
  return {
    age: ageBand ? `${Math.floor(p.age / 10) * 10}s` : String(p.age),
    sector: coarseArea ? p.sector.split('/')[0] : p.sector,
    gender: p.gender,
  };
}

export function kAnon(ageBand, coarseArea) {
  const counts = new Map();
  const groups = new Map();
  for (const p of PATIENTS) {
    const g = generalise(p, ageBand, coarseArea);
    const key = `${g.age}|${g.sector}|${g.gender}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    groups.set(key, [...(groups.get(key) ?? []), p.dx]);
  }
  const k = Math.min(...counts.values());
  const l = Math.min(...[...groups.values()].map((d) => new Set(d).size));
  const unique = [...counts.values()].filter((c) => c === 1).length;
  return { k, l, unique, counts, groups };
}

function KAnonView({ step }) {
  const { tx } = useLang();
  const [ageU, setAgeU] = useState(null);
  const [areaU, setAreaU] = useState(null);
  const showNames = step === 0;
  const ageBand = ageU ?? step >= 2;
  const coarse = areaU ?? step >= 3;
  const res = kAnon(ageBand, coarse);
  const rows = PATIENTS.map((p) => ({ p, g: generalise(p, ageBand, coarse) }))
    .map((r) => ({ ...r, key: `${r.g.age}|${r.g.sector}|${r.g.gender}` }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const keys = [...new Set(rows.map((r) => r.key))];
  const target = 'Ayesha';
  const cols = [
    ['name', 30],
    ['age', 112],
    ['sector', 168],
    ['gender', 244],
    ['diagnosis', 306],
  ];
  return (
    <>
      <Stage dataset={MADE_UP} label={`k = ${res.k}`}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A patient table being generalised', 'Mareezon ka table generalise hota hua')}
        >
          <rect x="18" y="18" width="404" height="22" rx="6" fill="var(--ink)" />
          {cols.map(([c, x]) => (
            <text
              key={c}
              x={x}
              y="33"
              fontSize="10"
              fontWeight="700"
              className="tmono"
              style={{
                fill: c === 'name' && !showNames ? 'var(--ink-3)' : 'var(--bg)',
                textDecoration: c === 'name' && !showNames ? 'line-through' : undefined,
              }}
            >
              {c}
            </text>
          ))}
          {rows.map((r, i) => {
            const gi = keys.indexOf(r.key);
            const big = res.counts.get(r.key) >= 2;
            const isT = r.p.name === target && step >= 1;
            const allSame = new Set(res.groups.get(r.key)).size === 1 && res.counts.get(r.key) >= 3;
            return (
              <motion.g key={r.p.name} initial={false} animate={{ y: 44 + i * 22 }} transition={{ type: 'spring', stiffness: 110, damping: 18 }}>
                <rect
                  x="18"
                  width="404"
                  height="20"
                  rx="4"
                  fill={isT && res.k === 1 ? 'var(--bad)' : big ? (gi % 2 ? 'var(--accent-soft)' : 'var(--card)') : 'var(--card)'}
                  opacity={isT && res.k === 1 ? 0.18 : 1}
                  stroke="var(--line)"
                />
                <text x="30" y="14" fontSize="10" className="tmono" style={{ fill: showNames ? undefined : 'var(--ink-3)' }}>
                  {showNames ? r.p.name : '■■■■'}
                </text>
                <text x="112" y="14" fontSize="10" className="tmono" fontWeight={ageBand ? 700 : 400}>
                  {r.g.age}
                </text>
                <text x="168" y="14" fontSize="10" className="tmono" fontWeight={coarse ? 700 : 400}>
                  {r.g.sector}
                </text>
                <text x="244" y="14" fontSize="10" className="tmono">
                  {r.g.gender}
                </text>
                <text
                  x="306"
                  y="14"
                  fontSize="10"
                  className="tmono"
                  style={{ fill: step >= 4 && allSame ? 'var(--bad)' : undefined }}
                  fontWeight={step >= 4 && allSame ? 700 : 400}
                >
                  {r.p.dx}
                </text>
              </motion.g>
            );
          })}
          <text x="220" y="322" textAnchor="middle" fontSize="10" className="tlbl">
            {step === 1 && res.k === 1
              ? tx('“my neighbour is a 34-year-old woman in G-9/2” → one row: Flu', '“meri parosan G-9/2 mein 34 saal ki aurat hai” → ek row: Flu')
              : step >= 4
                ? tx('one group is all Diabetes: knowing the group reveals the diagnosis', 'ek group sara Diabetes: group jaanna tashkhees bata deta hai')
                : tx(`${res.unique} rows are unique · smallest group = ${res.k}`, `${res.unique} rows munfarid · sab se chhota group = ${res.k}`)}
          </text>
        </svg>
        <Readouts
          items={[
            { label: 'k', value: res.k, hl: true },
            { label: tx('unique rows', 'munfarid rows'), value: `${res.unique} / 12`, hl: res.unique > 0 },
            { label: tx('l (diagnoses per group)', 'l (har group ki tashkhees)'), value: step >= 4 || (ageBand && coarse) ? res.l : '–', hl: step >= 4 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('quasi-identifiers', 'quasi-identifiers'), f: '(age, sector, gender)' },
          {
            label: 'k',
            f: tx('size of the smallest group with the same quasi-identifiers', 'ek jaise quasi-identifiers wale sab se chhote group ka size'),
            v: res.k,
          },
          { label: 'l', f: tx('fewest distinct diagnoses in any group', 'kisi group mein sab se kam mukhtalif tashkhees'), v: res.l },
        ]}
      />
      <TryIt
        title={tx('Generalise the columns', 'Columns generalise karein')}
        hint={tx(
          'Coarsen age and area until k reaches 3. Then look at the diagnosis column.',
          'Umar aur ilaqa mota karein jab tak k 3 na ho. Phir tashkhees ka column dekhein.'
        )}
      >
        <label className="check-row">
          <input type="checkbox" checked={ageBand} onChange={(e) => setAgeU(e.target.checked)} /> {tx('age → 10-year band', 'umar → 10 saal ka band')}
        </label>
        <label className="check-row">
          <input type="checkbox" checked={coarse} onChange={(e) => setAreaU(e.target.checked)} /> {tx('sector G-9/2 → G-9', 'sector G-9/2 → G-9')}
        </label>
      </TryIt>
    </>
  );
}

/* ---------- 3. Differential privacy ---------- */
export function laplaceSamples(n, b, seed = 21) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const u = r() - 0.5;
    return -b * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
  });
}

function DpView({ step }) {
  const { tx } = useLang();
  const [epsU, setEps] = useState(null);
  const eps = epsU ?? [1, 1, 1, 0.25, 4][step];
  const noise = useMemo(() => laplaceSamples(3000, 1 / eps), [eps]);
  const lo = 0;
  const hi = 24;
  const bw = 0.5;
  const nb = (hi - lo) / bw;
  const hist = (centre) => {
    const h = new Array(nb).fill(0);
    for (const z of noise) {
      const v = centre + z;
      const b = Math.floor((v - lo) / bw);
      if (b >= 0 && b < nb) h[b]++;
    }
    return h;
  };
  const h12 = hist(12);
  const h11 = hist(11);
  const maxH = Math.max(...h12, ...h11, 1);
  const sx = (v) => 30 + ((v - lo) / (hi - lo)) * 390;
  const sy = (c) => 280 - (c / maxH) * 220;
  const path = (h) => `M${sx(lo)},280 ` + h.map((c, i) => `L${sx(lo + i * bw)},${sy(c)} L${sx(lo + (i + 1) * bw)},${sy(c)}`).join(' ') + ` L${sx(hi)},280 Z`;
  const oneAnswer = 12 + noise[7];
  const meanAbs = noise.reduce((a, b) => a + Math.abs(b), 0) / noise.length;
  return (
    <>
      <Stage dataset={MADE_UP} label={`ε = ${eps}`}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Distributions of noisy answers with and without one person', 'Ek shakhs ke saath aur baghair shor wale jawabon ki taqseem')}
        >
          <line x1="30" x2="420" y1="280" y2="280" stroke="var(--ink-3)" />
          {[0, 4, 8, 11, 12, 16, 20, 24].map((v) => (
            <text key={v} x={sx(v)} y="294" textAnchor="middle" fontSize="9" className="tlbl tmono" fontWeight={v === 11 || v === 12 ? 700 : 400}>
              {v}
            </text>
          ))}
          <text x="225" y="312" textAnchor="middle" fontSize="9.5" className="tlbl">
            {tx('answer to “how many failed?”', '“kitne fail hue?” ka jawab')}
          </text>
          {step === 0 ? (
            <g>
              <rect x={sx(12) - 6} y="80" width="12" height="200" fill="var(--accent)" />
              <rect x={sx(11) - 6} y="80" width="12" height="200" fill="var(--ink-2)" />
              <text x={sx(12) + 12} y="96" fontSize="10.5" fontWeight="700" style={{ fill: 'var(--accent)' }}>
                {tx('with Ali: 12', 'Ali ke saath: 12')}
              </text>
              <text x={sx(11) - 12} y="96" textAnchor="end" fontSize="10.5" fontWeight="700">
                {tx('without Ali: 11', 'Ali ke baghair: 11')}
              </text>
              <text x="225" y="50" textAnchor="middle" fontSize="11" fontWeight="700" style={{ fill: 'var(--bad)' }}>
                {tx('12 − 11 = 1 → Ali failed', '12 − 11 = 1 → Ali fail hua')}
              </text>
            </g>
          ) : (
            <g>
              <motion.path initial={false} animate={{ d: path(h12) }} fill="var(--accent)" opacity="0.35" stroke="var(--accent)" strokeWidth="1.5" />
              {step >= 2 && <motion.path initial={false} animate={{ d: path(h11) }} fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeDasharray="4 3" />}
              <circle cx={sx(clamp(oneAnswer, 0, 24))} cy="276" r="5" fill="var(--accent)" stroke="var(--card)" strokeWidth="2" />
              <text x="34" y="34" fontSize="10.5" fontWeight="700" style={{ fill: 'var(--accent)' }}>
                {tx('with Ali (true 12)', 'Ali ke saath (asal 12)')}
              </text>
              {step >= 2 && (
                <text x="34" y="50" fontSize="10.5" fontWeight="700">
                  - - {tx('without Ali (true 11)', 'Ali ke baghair (asal 11)')}
                </text>
              )}
              <text x="416" y="34" textAnchor="end" fontSize="10" className="tlbl">
                {tx(`one released answer: ${round(oneAnswer, 1)}`, `ek jaari jawab: ${round(oneAnswer, 1)}`)}
              </text>
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: 'ε', value: eps, hl: step >= 3 },
            { label: tx('typical error', 'aam ghalti'), value: step ? `± ${sig(meanAbs)}` : '0', hl: step >= 3 },
            { label: tx('max odds ratio', 'zyada se zyada odds ratio'), value: step ? `e^ε = ${sig(Math.exp(eps))}` : '∞' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('released answer', 'jaari jawab'), f: 'count + Laplace(0, 1/ε)' },
          { label: tx('mean absolute noise', 'average mutlaq shor'), f: `1/ε = 1/${eps}`, v: sig(1 / eps) },
          { label: tx('privacy guarantee', 'privacy ki zamanat'), f: 'P(answer | with Ali) ≤ e^ε · P(answer | without Ali)', v: sig(Math.exp(eps)) },
        ]}
      />
      <TryIt
        title={tx('Turn the privacy dial', 'Privacy ka dial ghumayein')}
        hint={tx(
          'Small ε: the two worlds overlap (private) but answers are rough. Large ε: sharp answers, worlds separate.',
          'Chhota ε: dono duniyaen ek doosre par (private) magar jawab mote. Bara ε: tez jawab, duniyaen alag.'
        )}
      >
        <Slider label="ε" value={eps} min={0.1} max={5} step={0.05} onChange={setEps} />
      </TryIt>
    </>
  );
}

/* ---------- 4. Hashing ---------- */
// Toy 32-bit FNV-1a hash, for teaching only. Real systems use Argon2 or bcrypt.
export function toyHash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
export const USERS = [
  { u: 'ali', pw: 'pakistan123', salt: '9f3a' },
  { u: 'ayesha', pw: 'chai4ever', salt: '41c7' },
  { u: 'bilal', pw: 'pakistan123', salt: 'e02b' },
  { u: 'sana', pw: 'S!m7#qPz', salt: '7d15' },
  { u: 'omar', pw: '123456', salt: 'b8e9' },
];
export const COMMON = ['123456', 'password', 'pakistan123', 'qwerty', 'iloveyou', '111111'];
export const RAINBOW = new Map(COMMON.map((p) => [toyHash(p), p]));

export function crackTime(len, charset, guessesPerSec) {
  return charset ** len / guessesPerSec;
}
export function humanTime(s) {
  if (s < 60) return `${round(s, 1)} s`;
  if (s < 3600) return `${round(s / 60, 1)} min`;
  if (s < 86400) return `${round(s / 3600, 1)} h`;
  if (s < 3.15e7) return `${round(s / 86400, 1)} days`;
  const y = s / 3.15e7;
  return y > 1e6 ? `${y.toExponential(1)} years` : `${Math.round(y).toLocaleString('en-US')} years`;
}

function HashView({ step }) {
  const { tx } = useLang();
  const [saltU, setSaltU] = useState(null);
  const [pw, setPw] = useState('pakistan123');
  const salted = saltU ?? step >= 3;
  const hashed = step >= 1 || saltU != null;
  const attack = step >= 2;
  const rows = USERS.map((r) => {
    const h = toyHash(salted ? r.salt + r.pw : r.pw);
    const cracked = attack && hashed && RAINBOW.get(h);
    const dup = hashed && !salted && USERS.filter((o) => o.pw === r.pw).length > 1;
    return { ...r, h, cracked, dup };
  });
  const nCracked = rows.filter((r) => r.cracked || (!hashed && attack)).length;
  const charset = (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/[0-9]/.test(pw) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(pw) ? 33 : 0) || 1;
  const fast = crackTime(pw.length, charset, 1e10);
  const slow = crackTime(pw.length, charset, 1e4);
  const cols = [
    ['user', 26],
    [hashed ? (salted ? 'salt' : '') : 'password', 92],
    [hashed ? 'stored hash' : '', 196],
    [attack ? 'attacker' : '', 316],
  ];
  return (
    <>
      <Stage
        dataset={MADE_UP}
        label={!hashed ? tx('plain text', 'plain text') : salted ? tx('salted hashes', 'salted hashes') : tx('unsalted hashes', 'be-salt hashes')}
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A users table storing passwords in different ways', 'Users table jo passwords mukhtalif tareeqon se rakhta hai')}
        >
          <rect x="16" y="20" width="408" height="24" rx="6" fill="var(--ink)" />
          {cols.map(([c, x]) => (
            <text key={x} x={x} y="36" fontSize="10.5" fontWeight="700" className="tmono" style={{ fill: 'var(--bg)' }}>
              {c}
            </text>
          ))}
          {rows.map((r, i) => {
            const y = 50 + i * 34;
            return (
              <g key={r.u}>
                <rect
                  x="16"
                  y={y}
                  width="408"
                  height="30"
                  rx="5"
                  fill={r.cracked || (!hashed && attack) ? 'var(--accent-soft)' : 'var(--card)'}
                  stroke={r.dup && attack ? 'var(--bad)' : 'var(--line)'}
                />
                <text x="26" y={y + 19} fontSize="11" className="tmono" fontWeight="700">
                  {r.u}
                </text>
                {!hashed && (
                  <text x="92" y={y + 19} fontSize="11" className="tmono" style={{ fill: attack ? 'var(--bad)' : undefined }}>
                    {r.pw}
                  </text>
                )}
                {hashed && salted && (
                  <text x="92" y={y + 19} fontSize="10.5" className="tmono tlbl">
                    {r.salt}
                  </text>
                )}
                {hashed && (
                  <motion.text
                    key={r.h}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    x="196"
                    y={y + 19}
                    fontSize="11"
                    className="tmono"
                    fontWeight={r.dup ? 700 : 400}
                    style={{ fill: r.dup && attack ? 'var(--bad)' : undefined }}
                  >
                    {r.h}
                  </motion.text>
                )}
                {attack && (
                  <text x="316" y={y + 19} fontSize="10" fontWeight="700" style={{ fill: r.cracked || !hashed ? 'var(--bad)' : 'var(--good-text)' }}>
                    {!hashed ? tx('read directly', 'seedha parha') : r.cracked ? `“${r.cracked}”` : tx('not in table', 'table mein nahi')}
                  </text>
                )}
              </g>
            );
          })}
          {step >= 4 ? (
            <g>
              <text x="16" y="242" fontSize="10.5" fontWeight="700">
                {tx(`brute-forcing a ${pw.length}-character password (${charset} symbols)`, `${pw.length} huroof ka password brute-force (${charset} symbols)`)}
              </text>
              {[
                [tx('fast hash, 10 billion guesses/s', 'tez hash, 10 arab andaaze/s'), fast, 'var(--bad)'],
                [tx('bcrypt, 10 thousand guesses/s', 'bcrypt, 10 hazaar andaaze/s'), slow, 'var(--good)'],
              ].map(([l, t, c], i) => (
                <g key={i} transform={`translate(16, ${254 + i * 32})`}>
                  <motion.rect
                    initial={{ width: 0 }}
                    animate={{ width: Math.max(4, Math.min(260, (Math.log10(t + 1) / 16) * 260)) }}
                    height="22"
                    rx="4"
                    fill={c}
                    opacity="0.8"
                  />
                  <text x="268" y="15" fontSize="10.5" fontWeight="700">
                    {humanTime(t)}
                  </text>
                  <text x="6" y="15" fontSize="9" style={{ fill: 'var(--bg)' }}>
                    {l}
                  </text>
                </g>
              ))}
            </g>
          ) : (
            <text x="220" y="250" textAnchor="middle" fontSize="10.5" className="tlbl">
              {attack
                ? tx(
                    `rainbow table of ${COMMON.length} common passwords → ${nCracked} of 5 accounts cracked`,
                    `${COMMON.length} aam passwords ki rainbow table → 5 mein se ${nCracked} accounts toote`
                  )
                : hashed
                  ? tx('toy hash shown; real systems use Argon2 or bcrypt', 'khilona hash; asal systems Argon2 ya bcrypt')
                  : tx('one database leak exposes every password', 'ek database leak har password zahir kar deta hai')}
            </text>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('accounts cracked', 'toote accounts'), value: attack ? `${nCracked} / 5` : '–', hl: attack },
            { label: tx('duplicate hashes', 'dohre hashes'), value: hashed ? (salted ? 0 : 2) : '–' },
            { label: tx('hash of your input', 'aap ke input ka hash'), value: toyHash(pw) },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('unsalted', 'be-salt'), f: 'stored = H(password)' },
          { label: tx('salted', 'salted'), f: 'stored = H(salt + password), salt kept next to it' },
          { label: tx('brute force time', 'brute force ka waqt'), f: `${charset}^${pw.length} / guesses per second`, v: humanTime(slow) },
        ]}
      />
      <TryIt
        title={tx('Try a password', 'Ek password aazmaayein')}
        hint={tx(
          'Type any made-up password (not a real one!). Longer and mixed characters grow the search space fastest.',
          'Koi farzi password likhein (asal nahi!). Lambai aur mile jule huroof talaash ko sab se tezi se barhaate hain.'
        )}
      >
        <label className="check-row" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {tx('password', 'password')}
          <input
            type="text"
            value={pw}
            maxLength={24}
            onChange={(e) => setPw(e.target.value)}
            aria-label={tx('password to test', 'test ka password')}
            style={{
              flex: 1,
              font: 'inherit',
              padding: '4px 8px',
              borderRadius: 8,
              border: '1px solid var(--line-2)',
              background: 'var(--card)',
              color: 'var(--ink)',
            }}
          />
        </label>
        <label className="check-row">
          <input type="checkbox" checked={salted} onChange={(e) => setSaltU(e.target.checked)} /> {tx('add a salt per user', 'har user ka salt')}
        </label>
      </TryIt>
    </>
  );
}

export default function Ethics({ variant = 'fairness', step = 0 }) {
  if (variant === 'fairness') return <FairnessView step={step} />;
  if (variant === 'kanon') return <KAnonView step={step} />;
  if (variant === 'dp') return <DpView step={step} />;
  return <HashView step={step} />;
}
