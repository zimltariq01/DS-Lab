import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid, makeScale, W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { linearFit, mean, median, round, sig } from '../lib/math.js';
import { useInterval } from '../lib/useInterval.js';
import { useLang } from '../i18n/LangContext.jsx';
import { rents, study } from '../data/datasets/index.js';
import { CITIES } from '../data/datasets/rents.js';

const CITY_COL = { Islamabad: 'var(--c2)', Karachi: 'var(--c1)', Lahore: 'var(--c4)' };

/* ---------- 1. Vectors, not loops ---------- */
export const PRICES = [253, 262, 270, 267, 259, 248, 255, 272, 281, 276, 268, 260];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Rough, typical timings on a laptop (seconds): a Python loop pays ~60 ns per element,
// NumPy ~1 ns per element plus a small fixed cost. Illustrative orders of magnitude only.
export const loopTime = (n) => 60e-9 * n;
export const vecTime = (n) => 2e-6 + 1e-9 * n;
const fmtT = (t) => (t < 1e-3 ? round(t * 1e6, 1) + ' µs' : t < 1 ? round(t * 1e3, 1) + ' ms' : round(t, 2) + ' s');

function VectorsView({ step }) {
  const { tx } = useLang();
  const [opUser, setOpUser] = useState(null);
  const [th, setTh] = useState(250);
  const [logN, setLogN] = useState(6);
  const [cursor, setCursor] = useState(0);
  const op = opUser ?? ['none', 'loop', 'mul', 'centre', 'mask'][step];
  useEffect(() => setCursor(0), [op]);
  useInterval(() => setCursor((c) => (c < 12 ? c + 1 : c)), op === 'loop' ? 380 : null);
  const mu = mean(PRICES);
  const val = (p, i) => {
    if (op === 'loop') return i < cursor ? round(p * 1.1, 1) : p;
    if (op === 'mul') return round(p * 1.1, 1);
    if (op === 'centre') return round(p - mu, 1);
    return p;
  };
  const keep = (p) => op !== 'mask' || p > th;
  const n = Math.round(10 ** logN);
  const lt = loopTime(n);
  const vt = vecTime(n);
  const cellW = 62;
  const x0 = (W - 6 * cellW) / 2;
  const kept = PRICES.filter((p) => p > th);
  return (
    <>
      <Stage label={tx('12 monthly petrol prices (Rs per litre), made up', '12 mahinon ki petrol qeematein (Rs fi litre), farzi')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('An array of twelve prices being updated', 'Baarah qeematon ki array jo badal rahi hai')}
        >
          <text x={x0} y="40" fontSize="11" className="lbl mono">
            {op === 'loop'
              ? 'for p in prices: p * 1.1'
              : op === 'mul'
                ? 'prices * 1.1'
                : op === 'centre'
                  ? `prices − ${sig(mu)}`
                  : op === 'mask'
                    ? `prices[prices > ${th}]`
                    : 'prices'}
          </text>
          {op === 'centre' && (
            <motion.g initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              {PRICES.map((_, i) => (
                <text
                  key={i}
                  x={x0 + (i % 6) * cellW + cellW / 2}
                  y={56 + Math.floor(i / 6) * 74}
                  textAnchor="middle"
                  fontSize="9.5"
                  style={{ fill: 'var(--accent-text)' }}
                >
                  −{sig(mu)}
                </text>
              ))}
            </motion.g>
          )}
          {PRICES.map((p, i) => {
            const cx = x0 + (i % 6) * cellW;
            const cy = 62 + Math.floor(i / 6) * 74;
            const on = op === 'mul' || op === 'centre' || (op === 'loop' && i < cursor);
            const active = op === 'loop' && i === cursor;
            return (
              <g key={i}>
                <motion.rect
                  x={cx + 3}
                  y={cy}
                  width={cellW - 6}
                  height="40"
                  rx="8"
                  initial={false}
                  animate={{ opacity: keep(p) ? 1 : 0.18, fill: on ? 'var(--accent-soft)' : 'var(--card)' }}
                  stroke={active ? 'var(--accent)' : 'var(--line-2)'}
                  strokeWidth={active ? 3 : 1.2}
                />
                <motion.text
                  key={String(val(p, i))}
                  initial={{ opacity: 0.2 }}
                  animate={{ opacity: keep(p) ? 1 : 0.25 }}
                  x={cx + cellW / 2}
                  y={cy + 25}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  className="mono"
                >
                  {val(p, i)}
                </motion.text>
                <text x={cx + cellW / 2} y={cy + 54} textAnchor="middle" fontSize="9" className="lbl">
                  [{i}] {MONTHS[i]}
                </text>
                {op === 'mask' && (
                  <text
                    x={cx + cellW / 2}
                    y={cy - 4}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    style={{ fill: keep(p) ? 'var(--good)' : 'var(--ink-3)' }}
                  >
                    {keep(p) ? 'True' : 'False'}
                  </text>
                )}
              </g>
            );
          })}
          {/* the speed race */}
          <g transform={`translate(${x0}, 222)`}>
            <text y="0" fontSize="10.5" fontWeight="700">
              {tx(`time for n = ${n.toLocaleString()} numbers (rough)`, `n = ${n.toLocaleString()} numbers ka waqt (andaza)`)}
            </text>
            {[
              ['loop', lt, 'var(--c3)'],
              ['vectorised', vt, 'var(--c2)'],
            ].map(([l, t, c], i) => {
              const w = Math.max(3, (Math.log10(t * 1e7) / Math.log10(lt * 1e7)) * (6 * cellW - 120));
              return (
                <g key={l} transform={`translate(0, ${14 + i * 30})`}>
                  <text y="14" fontSize="10.5" className="lbl">
                    {l}
                  </text>
                  <motion.rect x="72" y="2" height="18" rx="5" fill={c} initial={false} animate={{ width: w }} />
                  <text x={80 + w} y="15" fontSize="10.5" className="mono">
                    {fmtT(t)}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        <Readouts
          items={[
            { label: 'n', value: n.toLocaleString() },
            { label: tx('loop', 'loop'), value: fmtT(lt) },
            { label: tx('vectorised', 'vectorised'), value: fmtT(vt), hl: true },
            { label: tx('speed-up', 'raftaar'), value: '×' + Math.round(lt / vt) },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('one element', 'ek element'), f: `${PRICES[0]} × 1.1`, v: round(PRICES[0] * 1.1, 1) },
          { label: tx('broadcast mean', 'broadcast mean'), f: `(${PRICES.slice(0, 3).join(' + ')} + …) / 12`, v: sig(mu) },
          { label: tx('mask keeps', 'mask rakhta hai'), f: `count(prices > ${th})`, v: kept.length },
          { label: tx('rough time model', 'waqt ka andaza'), f: 'loop ≈ 60 ns·n,  NumPy ≈ 2 µs + 1 ns·n' },
        ]}
      />
      <TryIt
        title={tx('Pick an operation', 'Ek operation chunein')}
        hint={tx(
          'Run the loop and watch it crawl cell by cell, then try the vectorised versions. Slide n to see why the gap matters for big data. Timings are rough typical figures, not a benchmark.',
          'Loop chalayein aur dekhein yeh khaana ba khaana kaise rengta hai, phir vectorised version azmayein. n badha kar dekhein bare data mein farq kyun ahem hai. Waqt sirf aam andaza hai, benchmark nahi.'
        )}
      >
        <div className="btn-row wrap">
          {[
            ['loop', 'for loop'],
            ['mul', '× 1.1'],
            ['centre', '− mean'],
            ['mask', '> threshold'],
          ].map(([k, l]) => (
            <button key={k} className={'btn sm' + (op === k ? ' on' : ' ghost')} aria-pressed={op === k} onClick={() => setOpUser(k)}>
              {l}
            </button>
          ))}
        </div>
        <Slider label={tx('threshold', 'hadd')} min={245} max={280} step={1} value={th} onChange={setTh} />
        <Slider label="log₁₀ n" min={2} max={8} step={1} value={logN} onChange={setLogN} format={(v) => (10 ** v).toLocaleString()} />
      </TryIt>
    </>
  );
}

/* ---------- 2. Data frames ---------- */
const DF_IDS = [0, 4, 7, 9, 11, 14, 16, 19, 22, 24];
const DF = DF_IDS.map((i) => ({ id: i, hours: study.rows[i].hours, attendance: study.rows[i].attendance, marks: study.rows[i].marks }));

export function pipeline(rows, { cols, minMarks, sortKey, desc, mutate }) {
  let out = rows.filter((r) => r.marks >= minMarks);
  if (sortKey) out = [...out].sort((a, b) => (desc ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]) || a.id - b.id);
  if (mutate) out = out.map((r) => ({ ...r, per_hour: round(r.marks / r.hours, 1) }));
  return { rows: out, cols: mutate ? [...cols, 'per_hour'] : cols };
}

function DataFrameView({ step }) {
  const { tx } = useLang();
  const [minUser, setMinUser] = useState(null);
  const [sortUser, setSortUser] = useState(null);
  const minMarks = minUser ?? (step >= 2 ? 50 : 0);
  const cols = step >= 1 ? ['hours', 'marks'] : ['hours', 'attendance', 'marks'];
  const sortKey = sortUser ?? (step >= 3 ? 'marks' : null);
  const { rows, cols: shown } = pipeline(DF, { cols, minMarks, sortKey, desc: true, mutate: step >= 4 });
  const order = new Map(rows.map((r, i) => [r.id, i]));
  const allCols = ['hours', 'attendance', 'marks', 'per_hour'];
  const colX = {};
  let cx = 70;
  for (const c of allCols) {
    colX[c] = cx;
    if (shown.includes(c)) cx += 88;
  }
  const verbs = [step >= 1 && 'select', minMarks > 0 && 'filter', sortKey && 'sort', step >= 4 && 'mutate'].filter(Boolean);
  return (
    <>
      <Stage dataset={study} label={verbs.length ? verbs.join(' → ') : tx('a data frame', 'ek data frame')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A table of students being selected, filtered and sorted', 'Students ka table jo select, filter aur sort ho raha hai')}
        >
          <rect x="18" y="34" width={cx - 6} height="26" rx="6" fill="var(--ink)" />
          <text x="34" y="51" fontSize="10.5" fontWeight="700" style={{ fill: 'var(--bg)' }}>
            #
          </text>
          {allCols.map((c) => (
            <motion.text
              key={c}
              initial={false}
              animate={{ x: colX[c], opacity: shown.includes(c) ? 1 : 0 }}
              y="51"
              fontSize="10.5"
              fontWeight="700"
              className="mono"
              style={{ fill: c === 'per_hour' ? 'var(--accent-soft)' : 'var(--bg)' }}
            >
              {c}
            </motion.text>
          ))}
          {DF.map((r) => {
            const pos = order.get(r.id);
            const inRow = pos != null;
            const y = 64 + (inRow ? pos : DF_IDS.indexOf(r.id)) * 25;
            return (
              <motion.g key={r.id} initial={false} animate={{ y, opacity: inRow ? 1 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }}>
                <rect
                  x="18"
                  y="0"
                  width={cx - 6}
                  height="22"
                  rx="5"
                  fill={inRow && r.marks >= 50 && minMarks > 0 ? 'var(--accent-soft)' : 'var(--card)'}
                  stroke="var(--line)"
                />
                <text x="30" y="15" fontSize="10" className="lbl mono">
                  {r.id}
                </text>
                {allCols.map((c) => (
                  <motion.text key={c} initial={false} animate={{ x: colX[c], opacity: shown.includes(c) ? 1 : 0 }} y="15" fontSize="11" className="mono">
                    {c === 'per_hour' ? round(r.marks / r.hours, 1) : r[c]}
                  </motion.text>
                ))}
              </motion.g>
            );
          })}
          {step === 2 && !minUser && (
            <text x={W - 20} y="24" textAnchor="end" fontSize="10.5" fontWeight="700" style={{ fill: 'var(--accent-text)' }}>
              marks ≥ 50
            </text>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('rows', 'rows'), value: `${rows.length} / ${DF.length}`, hl: step === 2 },
            { label: tx('columns', 'columns'), value: shown.length, hl: step === 1 || step === 4 },
            { label: tx('sorted by', 'sort'), value: sortKey ? sortKey + ' ↓' : '–', hl: step === 3 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: 'pandas', f: `df[${JSON.stringify(cols)}][df.marks >= ${minMarks}]${sortKey ? `.sort_values("${sortKey}", ascending=False)` : ''}` },
          { label: 'dplyr', f: `df |> select(${cols.join(', ')}) |> filter(marks >= ${minMarks})${sortKey ? ` |> arrange(desc(${sortKey}))` : ''}` },
          step >= 4 && {
            label: tx('new column', 'naya column'),
            f: 'per_hour = marks / hours',
            v: rows[0] ? `${rows[0].marks} / ${rows[0].hours} = ${round(rows[0].marks / rows[0].hours, 1)}` : '–',
          },
        ].filter(Boolean)}
      />
      <TryIt
        title={tx('Change the filter and sort', 'Filter aur sort badlein')}
        hint={tx(
          'Slide the pass mark and change the sort column. The code in Show the maths updates with you.',
          'Pass mark khiskayein aur sort ka column badlein. Show the maths ka code saath saath badalta hai.'
        )}
      >
        <Slider label={tx('keep marks ≥', 'marks ≥ rakhein')} min={0} max={90} step={5} value={minMarks} onChange={setMinUser} />
        <div className="btn-row wrap">
          {['hours', 'marks'].map((k) => (
            <button key={k} className={'btn sm' + (sortKey === k ? ' on' : ' ghost')} aria-pressed={sortKey === k} onClick={() => setSortUser(k)}>
              {tx('sort by', 'sort')} {k}
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3. Group by ---------- */
const FLATS = rents.rows.map((r, i) => ({ id: i, ...r }));
const AGG = {
  mean: (v) => mean(v),
  median: (v) => median(v),
  max: (v) => Math.max(...v),
  count: (v) => v.length,
};

export function groupSummary(fn = 'mean') {
  return CITIES.map((c) => {
    const v = FLATS.filter((f) => f.city === c).map((f) => f.rent);
    return { city: c, value: AGG[fn](v), n: v.length, mean: mean(v), max: Math.max(...v) };
  });
}

function GroupByView({ step }) {
  const { tx } = useLang();
  const [fnUser, setFnUser] = useState(null);
  const fn = fnUser ?? 'mean';
  const summary = groupSummary(fn);
  const split = step >= 1;
  const pileX = (c) => 120 + CITIES.indexOf(c) * 72;
  const rank = {};
  const pos = FLATS.map((f) => {
    rank[f.city] = (rank[f.city] ?? -1) + 1;
    return split ? { x: pileX(f.city), y: 62 + rank[f.city] * 17 } : { x: 24, y: 40 + f.id * 15.5 };
  });
  const maxV = fn === 'count' ? 8 : 80;
  return (
    <>
      <Stage
        dataset={rents}
        label={
          ['', 'split', 'split → apply', 'split → apply → combine', tx('several summaries', 'kai khulase')][step] || tx('one long table', 'ek lamba table')
        }
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Flats split into groups by city and summarised', 'Flats shehar ke groups mein bat kar khulasa')}
        >
          {split &&
            CITIES.map((c) => (
              <text key={c} x={pileX(c) + 28} y="50" textAnchor="middle" fontSize="10.5" fontWeight="700" style={{ fill: CITY_COL[c] }}>
                {c}
              </text>
            ))}
          {FLATS.map((f, i) => (
            <motion.g
              key={f.id}
              initial={false}
              animate={{ x: pos[i].x, y: pos[i].y }}
              transition={{ type: 'spring', stiffness: 90, damping: 16, delay: split ? i * 0.03 : 0 }}
            >
              <rect width="56" height="13" rx="4" fill={CITY_COL[f.city]} opacity="0.85" />
              <text x="28" y="10" textAnchor="middle" fontSize="8.5" fontWeight="700" style={{ fill: '#fff' }}>
                {f.city.slice(0, 3)} {f.rent}k
              </text>
            </motion.g>
          ))}
          {step >= 2 &&
            summary.map((g) => {
              const h = (g.value / maxV) * 120;
              return (
                <motion.g key={g.city + fn} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <rect x={pileX(g.city) + 8} y={300 - h} width="40" height={h} rx="5" fill={CITY_COL[g.city]} opacity="0.35" />
                  <text x={pileX(g.city) + 28} y={294 - h} textAnchor="middle" fontSize="11" fontWeight="800" className="mono">
                    {sig(g.value)}
                  </text>
                </motion.g>
              );
            })}
          {step >= 3 && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <g transform="translate(338, 62)">
                <rect x="0" y="0" width="94" height={step >= 4 ? 96 : 80} rx="8" fill="var(--card)" stroke="var(--line)" />
                <text x="8" y="16" fontSize="9" fontWeight="700" className="mono">
                  {step >= 4 ? 'city   n mean max' : `city   ${fn}`}
                </text>
                {summary.map((g, i) => (
                  <text key={g.city} x="8" y={36 + i * 18} fontSize="9" className="mono">
                    <tspan style={{ fill: CITY_COL[g.city] }}>{g.city.slice(0, 3)}</tspan>
                    {step >= 4 ? `    ${g.n} ${sig(g.mean)} ${g.max}` : `    ${sig(g.value)}`}
                  </text>
                ))}
              </g>
            </motion.g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('rows', 'rows'), value: FLATS.length },
            { label: tx('groups', 'groups'), value: split ? CITIES.length : '–', hl: step === 1 },
            { label: tx(`${fn} per city`, `har shehar ka ${fn}`), value: step >= 2 ? summary.map((g) => sig(g.value)).join(' · ') : '–', hl: step >= 2 },
          ]}
        />
      </Stage>
      <Maths
        rows={summary.map((g) => ({
          label: g.city,
          f: `${fn}(${FLATS.filter((f) => f.city === g.city)
            .map((f) => f.rent)
            .join(', ')})`,
          v: sig(g.value),
        }))}
      />
      <TryIt
        title={tx('Change the summary', 'Khulasa badlein')}
        hint={tx(
          'Pick what to compute for each group. The split and combine steps stay the same; only the apply step changes.',
          'Har group ke liye kya nikaalna hai chunein. Split aur combine wahi rehte hain; sirf apply badalta hai.'
        )}
      >
        <div className="btn-row wrap">
          {Object.keys(AGG).map((k) => (
            <button key={k} className={'btn sm' + (fn === k ? ' on' : ' ghost')} aria-pressed={fn === k} onClick={() => setFnUser(k)}>
              {k}()
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 4. Plotting in layers ---------- */
function PlottingView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => makeScale(rents.x.max, rents.y.max, W, H, { l: 42, r: 14, t: 40, b: 30 }, rents.x.min, rents.y.min), []);
  const [layers, setLayers] = useState(null);
  const L0 = { axes: step >= 1, points: step >= 2, colour: step >= 3, trend: step >= 4, labels: step >= 4 };
  const on = layers ?? L0;
  const fits = useMemo(
    () => Object.fromEntries(CITIES.map((c) => [c, linearFit(FLATS.filter((f) => f.city === c).map((f) => ({ x: f.size, y: f.rent })))])),
    []
  );
  const toggle = (k) => setLayers((v) => ({ ...(v ?? L0), [k]: !(v ?? L0)[k] }));
  const code = [
    'ggplot(flats',
    on.axes && 'aes(size, rent)',
    on.points && 'geom_point()',
    on.colour && 'aes(colour = city)',
    on.trend && 'geom_smooth(method = "lm")',
    on.labels && 'labs(...)',
  ].filter(Boolean);
  return (
    <>
      <Stage dataset={rents} label={code.join(' + ') + ')'}>
        <svg className="diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tx('A chart built layer by layer', 'Layer ba layer banta chart')}>
          <rect x="6" y="6" width={W - 12} height={H - 12} rx="10" fill="none" stroke="var(--line)" strokeDasharray="4 4" />
          {!on.axes && (
            <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="12" className="lbl">
              {tx('data: 18 rows × 3 columns (city, size, rent)', 'data: 18 rows × 3 columns (city, size, rent)')}
            </text>
          )}
          {on.axes && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Grid s={s} xLabel={on.labels ? L(rents.x.label) : 'size'} yLabel={on.labels ? L(rents.y.label) : 'rent'} />
            </motion.g>
          )}
          {on.labels && (
            <text x="44" y="24" fontSize="13" fontWeight="800">
              {tx('Rent grows with size, and Karachi costs most', 'Kiraya size ke saath barhta hai, aur Karachi sab se mehnga')}
            </text>
          )}
          {on.trend &&
            CITIES.map((c) => (
              <motion.line
                key={c}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                x1={s.sx(450)}
                x2={s.sx(1750)}
                y1={s.sy(fits[c].m * 450 + fits[c].b)}
                y2={s.sy(fits[c].m * 1750 + fits[c].b)}
                stroke={on.colour ? CITY_COL[c] : 'var(--ink-3)'}
                strokeWidth="2.5"
              />
            ))}
          {on.points &&
            FLATS.map((f) => (
              <motion.circle
                key={f.id}
                initial={{ r: 0 }}
                animate={{ r: 6, fill: on.colour ? CITY_COL[f.city] : 'var(--ink)' }}
                transition={{ delay: f.id * 0.02 }}
                cx={s.sx(f.size)}
                cy={s.sy(f.rent)}
                stroke="var(--card)"
                strokeWidth="2"
              />
            ))}
          {on.colour && on.points && (
            <g transform={`translate(${W - 118}, ${H - 116})`} pointerEvents="none">
              <rect width="104" height="60" rx="8" fill="var(--card)" stroke="var(--line)" />
              {CITIES.map((c, i) => (
                <g key={c} transform={`translate(12, ${15 + i * 16})`}>
                  <circle r="5" fill={CITY_COL[c]} />
                  <text x="10" y="4" fontSize="10" className="lbl">
                    {c}
                  </text>
                </g>
              ))}
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('layers', 'layers'), value: Object.values(on).filter(Boolean).length + ' / 5', hl: true },
            { label: tx('mapped columns', 'map columns'), value: [on.axes && 'x, y', on.colour && 'colour'].filter(Boolean).join(' + ') || '–' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: 'ggplot2', f: code.join(' + ') + ')' },
          on.trend && {
            label: tx('one trend line per city (least squares)', 'har shehar ki trend line (least squares)'),
            f: CITIES.map((c) => `${c.slice(0, 3)}: ${sig(fits[c].m * 100)}k per 100 sq ft`).join(' · '),
          },
        ].filter(Boolean)}
      />
      <TryIt
        title={tx('Toggle the layers', 'Layers on/off karein')}
        hint={tx(
          'Each switch is one + in ggplot2 (or a few lines of matplotlib). Try colour without points, or trend lines without colour.',
          'Har switch ggplot2 mein ek + hai (ya matplotlib ki chand lines). Points ke baghair rang, ya rang ke baghair trend lines azmayein.'
        )}
      >
        {[
          ['axes', tx('aes(x, y)', 'aes(x, y)')],
          ['points', 'geom_point()'],
          ['colour', 'aes(colour = city)'],
          ['trend', 'geom_smooth()'],
          ['labels', 'labs()'],
        ].map(([k, l]) => (
          <label key={k} className="check-row">
            <input type="checkbox" checked={!!on[k]} onChange={() => toggle(k)} /> <code>{l}</code>
          </label>
        ))}
      </TryIt>
    </>
  );
}

export default function PyR({ variant = 'vectors', step = 0 }) {
  if (variant === 'vectors') return <VectorsView step={step} />;
  if (variant === 'dataframe') return <DataFrameView step={step} />;
  if (variant === 'groupby') return <GroupByView step={step} />;
  return <PlottingView step={step} />;
}
