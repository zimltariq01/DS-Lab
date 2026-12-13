import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid, makeScale, SvgTip, W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { lstsq, mean, median, round, sig, std } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';
import { aqi, rents, study } from '../data/datasets/index.js';
import { CITIES } from '../data/datasets/rents.js';

const PAD = { l: 42, r: 14, t: 32, b: 30 };
const sc = (xMin, xMax, yMin, yMax) => makeScale(xMax, yMax, W, H, PAD, xMin, yMin);

/* ---------- 1. Missing values ---------- */
export const MISSING_IDS = [2, 7, 12, 16, 21];
export const TYPO_ID = 18; // attendance 90, typed as 900
const STU = study.rows.map((r, i) => ({ id: i, a: r.attendance, m: r.marks, h: r.hours }));

export function fillValue(how, typo) {
  const known = STU.filter((p) => !MISSING_IDS.includes(p.id)).map((p) => (typo && p.id === TYPO_ID ? 900 : p.a));
  return how === 'median' ? median(known) : mean(known);
}

function MissingView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => sc(30, 120, 0, 100), []);
  const [mode, setMode] = useState(null);
  const [typoUser, setTypoUser] = useState(null);
  const [hover, setHover] = useState(null);
  const how = mode ?? [null, 'drop', 'mean', 'mean', 'median'][step];
  const typo = typoUser ?? step >= 3;
  const fill = how === 'mean' || how === 'median' ? fillValue(how, typo) : null;
  const known = STU.filter((p) => !MISSING_IDS.includes(p.id));
  const used = how === null ? known.length : how === 'drop' ? known.length : STU.length;
  const meanAtt = mean(
    STU.filter((p) => (how !== null && how !== 'drop' ? true : !MISSING_IDS.includes(p.id))).map((p) =>
      MISSING_IDS.includes(p.id) ? fill : typo && p.id === TYPO_ID ? 900 : p.a
    )
  );
  const xOf = (p) => {
    if (MISSING_IDS.includes(p.id)) return fill != null ? Math.min(fill, 119) : 34;
    if (typo && p.id === TYPO_ID) return 119;
    return p.a;
  };
  const sortedKnown = known.map((p) => (typo && p.id === TYPO_ID ? 900 : p.a)).sort((a, b) => a - b);
  return (
    <>
      <Stage
        dataset={study}
        label={how ? tx(`strategy: ${how}`, `tareeqa: ${how === 'drop' ? 'giraana' : how}`) : tx('5 students have no attendance', '5 students ki haazri nahi')}
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Attendance against marks with missing values', 'Haazri aur marks, missing values ke saath')}
        >
          <rect x={s.sx(100)} y={s.sy(100)} width={s.sx(120) - s.sx(100)} height={s.sy(0) - s.sy(100)} fill="var(--bad)" opacity="0.07" />
          <text x={s.sx(110)} y={s.sy(96)} textAnchor="middle" fontSize="9.5" className="lbl">
            {tx('> 100%: impossible', '> 100%: na-mumkin')}
          </text>
          <rect x={s.sx(30)} y={s.sy(100)} width={s.sx(38) - s.sx(30)} height={s.sy(0) - s.sy(100)} fill="var(--ink-3)" opacity="0.12" />
          <text x={s.sx(34)} y={s.sy(0) - 8} textAnchor="middle" fontSize="14" fontWeight="800" className="lbl">
            ?
          </text>
          <Grid s={s} xLabel={L(study.x2.label)} yLabel={L(study.y.label)} />
          {fill != null && (
            <motion.line
              initial={false}
              animate={{ x1: s.sx(Math.min(fill, 119)), x2: s.sx(Math.min(fill, 119)) }}
              y1={s.sy(0)}
              y2={s.sy(100)}
              stroke="var(--accent)"
              strokeDasharray="5 4"
              strokeWidth="2"
            />
          )}
          {STU.map((p) => {
            const miss = MISSING_IDS.includes(p.id);
            const gone = miss && how === 'drop';
            return (
              <g key={p.id} onPointerEnter={() => setHover(p)} onPointerLeave={() => setHover(null)}>
                <circle cx={s.sx(xOf(p))} cy={s.sy(p.m)} r="11" fill="transparent" />
                <motion.circle
                  initial={false}
                  animate={{ cx: s.sx(xOf(p)), cy: s.sy(p.m), opacity: gone ? 0.12 : 1 }}
                  transition={{ type: 'spring', stiffness: 90, damping: 16 }}
                  r="6.5"
                  fill={miss ? 'var(--card)' : typo && p.id === TYPO_ID ? 'var(--bad)' : 'var(--ink)'}
                  stroke={miss ? 'var(--accent)' : 'var(--card)'}
                  strokeWidth={miss ? 3 : 2}
                />
              </g>
            );
          })}
          {typo && (
            <text x={s.sx(119) - 8} y={s.sy(STU[TYPO_ID].m) - 12} textAnchor="end" fontSize="10.5" fontWeight="700" style={{ fill: 'var(--bad)' }}>
              900% →
            </text>
          )}
          {hover && (
            <SvgTip
              x={s.sx(xOf(hover))}
              y={s.sy(hover.m)}
              w={W}
              lines={[
                MISSING_IDS.includes(hover.id)
                  ? tx('attendance: missing', 'haazri: missing')
                  : `${tx('attendance', 'haazri')} ${typo && hover.id === TYPO_ID ? '900 (typo)' : hover.a}%`,
                `marks ${hover.m}`,
                MISSING_IDS.includes(hover.id) && fill != null ? tx(`filled with ${sig(fill)}`, `${sig(fill)} se bhara`) : '',
              ]}
            />
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('rows used', 'rows istemaal'), value: `${used} / ${STU.length}`, hl: how === 'drop' },
            { label: tx('fill value', 'bharne ki value'), value: fill != null ? sig(fill) + '%' : '–', hl: step >= 2 },
            { label: tx('mean attendance', 'mean haazri'), value: sig(meanAtt) + '%' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('mean of the known values', 'maloom values ka mean'),
            f: `Σx / n = ${round(
              sortedKnown.reduce((a, b) => a + b, 0),
              0
            )} / ${sortedKnown.length}`,
            v: sig(mean(sortedKnown)),
          },
          {
            label: tx('median: the middle of the sorted values', 'median: tarteeb mein beech wali value'),
            f: `… ${sortedKnown.slice(9, 12).join(', ')} …`,
            v: sig(median(sortedKnown)),
          },
          { label: tx('rows kept if we drop', 'giraane par bachi rows'), f: `${STU.length} − ${MISSING_IDS.length}`, v: known.length },
        ]}
      />
      <TryIt
        title={tx('Choose how to fill', 'Bharne ka tareeqa chunein')}
        hint={tx(
          'Switch strategy and turn the typo on and off. Watch the dashed fill line: the mean runs away with one typo, the median stays put.',
          'Tareeqa badlein aur typo on/off karein. Dashed line dekhein: ek typo se mean bhaag jaata hai, median wahin rehta hai.'
        )}
      >
        <div className="btn-row">
          {['drop', 'mean', 'median'].map((m) => (
            <button key={m} className={'btn sm' + (how === m ? ' on' : ' ghost')} aria-pressed={how === m} onClick={() => setMode(m)}>
              {m === 'drop' ? tx('drop rows', 'rows giraayein') : m}
            </button>
          ))}
        </div>
        <label className="check-row">
          <input type="checkbox" checked={typo} onChange={(e) => setTypoUser(e.target.checked)} /> {tx('typo: 900 instead of 90', 'typo: 90 ki jagah 900')}
        </label>
        <div className="btn-row">
          <button
            className="btn sm ghost"
            onClick={() => {
              setMode(null);
              setTypoUser(null);
            }}
          >
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 2. Feature scaling ---------- */
const HS = STU.map((p) => p.h);
const AS = STU.map((p) => p.a);
const STATS = {
  hMin: Math.min(...HS),
  hMax: Math.max(...HS),
  aMin: Math.min(...AS),
  aMax: Math.max(...AS),
  hMu: mean(HS),
  hSd: std(HS),
  aMu: mean(AS),
  aSd: std(AS),
};
const PASS = STU.map((p) => (p.m >= 50 ? 1 : 0));

export function toView(view, h, a) {
  if (view === 'minmax') return [(h - STATS.hMin) / (STATS.hMax - STATS.hMin), (a - STATS.aMin) / (STATS.aMax - STATS.aMin)];
  if (view === 'z') return [(h - STATS.hMu) / STATS.hSd, (a - STATS.aMu) / STATS.aSd];
  return [h, a];
}

export function neighboursIn(view, q, k = 3) {
  const [qx, qy] = toView(view, q.h, q.a);
  return STU.map((p) => {
    const [x, y] = toView(view, p.h, p.a);
    return { id: p.id, t: PASS[p.id], dx: x - qx, dy: y - qy, d: Math.hypot(x - qx, y - qy) };
  })
    .sort((a, b) => a.d - b.d || a.id - b.id)
    .slice(0, k);
}

const VIEW_SCALE = {
  plain: sc(0, 8, 40, 100),
  raw: sc(0, (60 * (W - PAD.l - PAD.r)) / (H - PAD.t - PAD.b), 40, 100),
  minmax: sc(-0.1, 1.1, -0.1, 1.1),
  z: sc(-2.6, 2.6, -2.6, 2.6),
};

function ScalingView({ step }) {
  const { tx, L } = useLang();
  const [viewUser, setViewUser] = useState(null);
  const [q, setQ] = useState({ h: 6.5, a: 60 });
  const [k, setK] = useState(3);
  const view = viewUser ?? ['plain', 'raw', 'minmax', 'z', 'z'][step];
  const s = VIEW_SCALE[view];
  const distView = view === 'plain' ? 'raw' : view;
  const nb = neighboursIn(distView, q, k);
  const rawNb = neighboursIn('raw', q, k);
  const votes = nb.reduce((a, n) => a + n.t, 0);
  const pred = votes * 2 > nb.length ? 'pass' : 'fail';
  const showLines = step >= 1 || viewUser;
  const lo = toView(distView, STATS.hMin, STATS.aMin);
  const hi = toView(distView, STATS.hMax, STATS.aMax);
  const spread = (hi[1] - lo[1]) / (hi[0] - lo[0]);
  const [qx, qy] = toView(view, q.h, q.a);
  const NAMES = { plain: tx('own ranges', 'apni ranges'), raw: tx('raw units', 'kachay units'), minmax: 'min-max', z: 'z-score' };
  const xLab = view === 'plain' || view === 'raw' ? L(study.x.label) : tx('hours (scaled)', 'ghantay (scaled)');
  const yLab = view === 'plain' || view === 'raw' ? L(study.x2.label) : tx('attendance (scaled)', 'haazri (scaled)');
  return (
    <>
      <Stage dataset={study} label={tx(`view: ${NAMES[view]}`, `nazar: ${NAMES[view]}`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx(
            'Study hours against attendance with a new student and its nearest neighbours',
            'Ghantay aur haazri, naye student aur us ke qareebi parosiyon ke saath'
          )}
        >
          <Grid s={s} xLabel={xLab} yLabel={yLab} />
          {step >= 4 &&
            !viewUser &&
            rawNb.map((n) => {
              const p = STU[n.id];
              const [x, y] = toView(view, p.h, p.a);
              return (
                <line key={'raw' + n.id} x1={s.sx(qx)} y1={s.sy(qy)} x2={s.sx(x)} y2={s.sy(y)} stroke="var(--ink-3)" strokeDasharray="3 4" strokeWidth="1.5" />
              );
            })}
          {showLines &&
            nb.map((n) => {
              const p = STU[n.id];
              const [x, y] = toView(view, p.h, p.a);
              return (
                <motion.line
                  key={'nb' + n.id + view}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  x1={s.sx(qx)}
                  y1={s.sy(qy)}
                  x2={s.sx(x)}
                  y2={s.sy(y)}
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                />
              );
            })}
          {STU.map((p) => {
            const [x, y] = toView(view, p.h, p.a);
            return (
              <motion.circle
                key={p.id}
                initial={false}
                animate={{ cx: s.sx(x), cy: s.sy(y) }}
                transition={{ type: 'spring', stiffness: 80, damping: 16 }}
                r={6}
                fill={PASS[p.id] ? 'var(--c2)' : 'var(--c3)'}
                stroke={nb.some((n) => n.id === p.id) && showLines ? 'var(--ink)' : 'var(--card)'}
                strokeWidth="2"
              />
            );
          })}
          <motion.path
            initial={false}
            animate={{ x: s.sx(qx), y: s.sy(qy) }}
            d="M0,-11 L3,-3 L11,-3 L4,2 L7,10 L0,5 L-7,10 L-4,2 L-11,-3 L-3,-3 Z"
            fill="var(--accent)"
            stroke="var(--ink)"
            strokeWidth="1.2"
          />
          <g transform={`translate(${W - 150}, 12)`} pointerEvents="none">
            <rect width="138" height="22" rx="11" fill="var(--card)" stroke="var(--line)" />
            <circle cx="14" cy="11" r="5" fill="var(--c2)" />
            <text x="24" y="15" fontSize="10.5" className="lbl">
              pass
            </text>
            <circle cx="70" cy="11" r="5" fill="var(--c3)" />
            <text x="80" y="15" fontSize="10.5" className="lbl">
              fail
            </text>
          </g>
        </svg>
        <Readouts
          items={[
            { label: tx('view', 'nazar'), value: NAMES[view] },
            { label: tx(`${k} nearest: pass`, `${k} qareebi: pass`), value: `${votes} / ${nb.length}`, hl: true },
            { label: tx('prediction', 'prediction'), value: pred },
            { label: tx('spread hours : attendance', 'phailao ghantay : haazri'), value: `1 : ${round(spread, 1)}`, hl: step === 1 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('min-max', 'min-max'),
            f: `(hours − ${STATS.hMin}) / (${STATS.hMax} − ${STATS.hMin}),  (att − ${STATS.aMin}) / (${STATS.aMax} − ${STATS.aMin})`,
          },
          { label: 'z-score', f: `(hours − ${sig(STATS.hMu)}) / ${sig(STATS.hSd)},  (att − ${sig(STATS.aMu)}) / ${sig(STATS.aSd)}` },
          nb[0] && {
            label: tx('distance to the nearest student in this view', 'is nazar mein qareeb tareen student ka faasla'),
            f: `√(${sig(nb[0].dx)}² + ${sig(nb[0].dy)}²)`,
            v: sig(nb[0].d),
          },
        ].filter(Boolean)}
      />
      <TryIt
        title={tx('Move the new student', 'Naya student khiskayein')}
        hint={tx(
          'Move the star and switch views. In raw units the neighbours line up by attendance only; after scaling, study hours finally count.',
          'Sitara khiskayein aur nazar badlein. Kachay units mein parosi sirf haazri se chune jaate hain; scaling ke baad ghantay bhi gine jaate hain.'
        )}
      >
        <Slider label={tx('hours', 'ghantay')} min={0} max={8} step={0.5} value={q.h} onChange={(h) => setQ((v) => ({ ...v, h }))} />
        <Slider
          label={tx('attendance', 'haazri')}
          min={40}
          max={100}
          step={1}
          value={q.a}
          onChange={(a) => setQ((v) => ({ ...v, a }))}
          format={(v) => v + '%'}
        />
        <Slider label="k" min={1} max={7} step={2} value={k} onChange={setK} />
        <div className="btn-row">
          {['raw', 'minmax', 'z'].map((v) => (
            <button key={v} className={'btn sm' + (view === v ? ' on' : ' ghost')} aria-pressed={view === v} onClick={() => setViewUser(v)}>
              {NAMES[v]}
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3. Encoding categories ---------- */
const CITY_COL = { Islamabad: 'var(--c2)', Karachi: 'var(--c1)', Lahore: 'var(--c4)' };
const RENT = rents.rows.map((r, i) => ({ id: i, ...r }));
const ORDERS = [
  ['Islamabad', 'Karachi', 'Lahore'],
  ['Islamabad', 'Lahore', 'Karachi'],
  ['Karachi', 'Islamabad', 'Lahore'],
  ['Karachi', 'Lahore', 'Islamabad'],
  ['Lahore', 'Islamabad', 'Karachi'],
  ['Lahore', 'Karachi', 'Islamabad'],
];

export function encodingModels(order = ORDERS[0]) {
  const y = RENT.map((r) => r.rent);
  const label = lstsq(
    RENT.map((r) => [r.size / 100, order.indexOf(r.city)]),
    y
  );
  const hot = lstsq(
    RENT.map((r) => [r.size / 100, r.city === 'Karachi' ? 1 : 0, r.city === 'Lahore' ? 1 : 0]),
    y
  );
  const pl = (size, city) => label.predict([size / 100, order.indexOf(city)]);
  const ph = (size, city) => hot.predict([size / 100, city === 'Karachi' ? 1 : 0, city === 'Lahore' ? 1 : 0]);
  const mseL = mean(RENT.map((r) => (r.rent - pl(r.size, r.city)) ** 2));
  const mseH = mean(RENT.map((r) => (r.rent - ph(r.size, r.city)) ** 2));
  return { label, hot, pl, ph, mseL, mseH };
}

function EncodingView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => sc(rents.x.min, rents.x.max, rents.y.min, rents.y.max), []);
  const [oi, setOi] = useState(0);
  const [hover, setHover] = useState(null);
  const order = ORDERS[oi];
  const mod = useMemo(() => encodingModels(order), [order]);
  const showCodes = step >= 1 && step <= 2;
  const lines = step === 2 ? 'label' : step >= 4 ? 'hot' : null;
  const f = lines === 'label' ? mod.pl : mod.ph;
  return (
    <>
      <Stage
        dataset={rents}
        label={
          lines === 'label'
            ? tx('label encoding: evenly spaced lines', 'label encoding: barabar faaslay wali lines')
            : lines === 'hot'
              ? tx('one-hot: one level per city', 'one-hot: har shehar ki apni satah')
              : tx('city is a category', 'shehar ek category hai')
        }
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Rent against flat size by city', 'Shehar ke hisaab se flat ka size aur kiraya')}
        >
          <Grid s={s} xLabel={L(rents.x.label)} yLabel={L(rents.y.label)} />
          {lines &&
            CITIES.map((c) => (
              <motion.line
                key={c + lines}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, x1: s.sx(400), x2: s.sx(1800), y1: s.sy(f(400, c)), y2: s.sy(f(1800, c)) }}
                stroke={CITY_COL[c]}
                strokeWidth="3"
                strokeLinecap="round"
              />
            ))}
          {RENT.map((r) => (
            <g key={r.id} onPointerEnter={() => setHover(r)} onPointerLeave={() => setHover(null)}>
              <circle cx={s.sx(r.size)} cy={s.sy(r.rent)} r="11" fill="transparent" />
              <circle cx={s.sx(r.size)} cy={s.sy(r.rent)} r="6.5" fill={CITY_COL[r.city]} stroke="var(--card)" strokeWidth="2" />
            </g>
          ))}
          <g transform="translate(52, 40)" pointerEvents="none">
            <rect width={showCodes ? 150 : 120} height="64" rx="10" fill="var(--card)" stroke="var(--line)" />
            {CITIES.map((c, i) => (
              <g key={c} transform={`translate(12, ${16 + i * 17})`}>
                <circle r="5" fill={CITY_COL[c]} />
                <text x="10" y="4" fontSize="10.5" className="lbl">
                  {c}
                  {showCodes ? `  =  ${order.indexOf(c)}` : ''}
                </text>
              </g>
            ))}
          </g>
          {step === 3 && (
            <g transform={`translate(${W - 214}, ${H - 130})`} pointerEvents="none" fontSize="10" className="mono">
              <rect width="200" height="88" rx="10" fill="var(--card)" stroke="var(--line)" />
              <text x="10" y="17" fontWeight="700">
                city → is_Karachi, is_Lahore
              </text>
              {CITIES.map((c, i) => (
                <text key={c} x="10" y={36 + i * 17}>
                  <tspan style={{ fill: CITY_COL[c] }}>{c.padEnd(10, ' ')}</tspan> → {c === 'Karachi' ? 1 : 0}, {c === 'Lahore' ? 1 : 0}
                </text>
              ))}
            </g>
          )}
          {hover && <SvgTip x={s.sx(hover.size)} y={s.sy(hover.rent)} w={W} lines={[hover.city, `${hover.size} sq ft → ${hover.rent}k`]} />}
        </svg>
        <Readouts
          items={[
            { label: tx('label encoding MSE', 'label encoding MSE'), value: step >= 2 ? sig(mod.mseL) : '–', hl: step === 2 },
            { label: tx('one-hot MSE', 'one-hot MSE'), value: step >= 4 ? sig(mod.mseH) : '–', hl: step >= 4 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('label encoding: one number for city', 'label encoding: shehar ka ek number'),
            f: `rent = ${sig(mod.label.b)} + ${sig(mod.label.w[0])}·size/100 + ${sig(mod.label.w[1])}·code`,
          },
          {
            label: tx('one-hot: a separate shift per city', 'one-hot: har shehar ka alag izafa'),
            f: `rent = ${sig(mod.hot.b)} + ${sig(mod.hot.w[0])}·size/100 + ${sig(mod.hot.w[1])}·is_K + ${sig(mod.hot.w[2])}·is_L`,
          },
          { label: 'MSE', f: `label ${sig(mod.mseL)}  vs  one-hot ${sig(mod.mseH)}` },
        ]}
      />
      <TryIt
        title={tx('Change the codes', 'Codes badlein')}
        hint={tx(
          'Label encoding depends on which city gets 0, 1 and 2, and some orders are much worse. One-hot does not care about order at all.',
          'Label encoding is par munhasir hai ke kis shehar ko 0, 1, 2 mile, aur kuch tarteebein bohat buri hain. One-hot ko tarteeb ki koi parwah nahi.'
        )}
      >
        <div className="btn-row wrap">
          {ORDERS.map((o, i) => (
            <button key={i} className={'btn sm' + (i === oi ? ' on' : ' ghost')} aria-pressed={i === oi} onClick={() => setOi(i)}>
              {o.map((c) => c[0]).join(' ')}
            </button>
          ))}
        </div>
        <p className="faint" style={{ margin: 0, fontSize: '0.8rem' }}>
          {tx('Letters show which city gets 0, 1, 2.', 'Huroof batate hain kis shehar ko 0, 1, 2 mila.')} {tx('Label MSE', 'Label MSE')}: {sig(mod.mseL)} ·
          one-hot: {sig(mod.mseH)}
        </p>
      </TryIt>
    </>
  );
}

/* ---------- 4. Feature engineering ---------- */
const MON = aqi.rows.map((r, i) => ({ id: i, x: r.month, y: r.aqi }));
const ang = (m) => (2 * Math.PI * (m - 1)) / 12;
const FEATS = {
  month: (m) => [m],
  clock: (m) => [Math.sin(ang(m)), Math.cos(ang(m))],
  clock2: (m) => [Math.sin(ang(m)), Math.cos(ang(m)), Math.sin(2 * ang(m)), Math.cos(2 * ang(m))],
};

export function seasonalFit(kind) {
  const f = FEATS[kind];
  const model = lstsq(
    MON.map((p) => f(p.x)),
    MON.map((p) => p.y)
  );
  const my = mean(MON.map((p) => p.y));
  const sse = MON.reduce((s, p) => s + (p.y - model.predict(f(p.x))) ** 2, 0);
  const sst = MON.reduce((s, p) => s + (p.y - my) ** 2, 0);
  return { model, predict: (m) => model.predict(f(m)), r2: 1 - sse / sst };
}

function FeaturesView({ step }) {
  const { tx, L } = useLang();
  const s = useMemo(() => sc(0.5, 12.5, 0, 400), []);
  const [kindUser, setKindUser] = useState(null);
  const kind = kindUser ?? (step >= 3 ? 'clock' : 'month');
  const fit = useMemo(() => seasonalFit(kind), [kind]);
  const lin = useMemo(() => seasonalFit('month'), []);
  const showFit = step >= 1 || kindUser;
  const path = Array.from({ length: 121 }, (_, i) => {
    const m = 0.5 + (i / 120) * 12;
    return `${i ? 'L' : 'M'}${s.sx(m)},${s.sy(Math.max(0, Math.min(400, fit.predict(m))))}`;
  }).join(' ');
  const monthAvg = Array.from({ length: 12 }, (_, i) => mean(MON.filter((p) => p.x === i + 1).map((p) => p.y)));
  const cx = s.sx(6.5);
  const cy = s.sy(318);
  const R = 42;
  return (
    <>
      <Stage
        dataset={aqi}
        label={
          kind === 'month'
            ? tx('input: month number', 'input: mahine ka number')
            : tx('input: sin and cos of the month angle', 'input: mahine ke angle ka sin aur cos')
        }
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('AQI by month with a fitted curve', 'Mahine ke hisaab se AQI, fit curve ke saath')}
        >
          <Grid s={s} ticks={6} xLabel={L(aqi.xMonth.label)} yLabel="AQI" />
          {showFit && (
            <motion.path
              key={kind}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7 }}
              d={path}
              fill="none"
              stroke="var(--c2)"
              strokeWidth="3.5"
            />
          )}
          {MON.map((p) => (
            <circle key={p.id} cx={s.sx(p.x)} cy={s.sy(p.y)} r="6" fill={p.y > 200 ? 'var(--accent)' : 'var(--ink)'} stroke="var(--card)" strokeWidth="2" />
          ))}
          {step === 1 && (
            <g pointerEvents="none">
              <path
                d={`M${s.sx(12)},${s.sy(375)} Q${s.sx(6.5)},${s.sy(440)} ${s.sx(1)},${s.sy(375)}`}
                fill="none"
                stroke="var(--bad)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x={s.sx(6.5)} y={s.sy(392)} textAnchor="middle" fontSize="10.5" fontWeight="700" style={{ fill: 'var(--bad)' }}>
                {tx('Dec ↔ Jan: 11 apart?!', 'Dec ↔ Jan: 11 ka faasla?!')}
              </text>
            </g>
          )}
          {step >= 2 && (
            <motion.g
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
              pointerEvents="none"
            >
              <circle cx={cx} cy={cy} r={R + 16} fill="var(--card)" stroke="var(--line)" />
              <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--line-2)" />
              {monthAvg.map((v, i) => {
                const a = ang(i + 1) - Math.PI / 2;
                const px = cx + R * Math.cos(a);
                const py = cy + R * Math.sin(a);
                return (
                  <g key={i}>
                    <circle cx={px} cy={py} r={3 + v / 60} fill={v > 200 ? 'var(--accent)' : 'var(--ink-3)'} />
                    {(i === 0 || i === 11 || i === 6) && (
                      <text x={cx + (R + 10) * Math.cos(a)} y={cy + (R + 10) * Math.sin(a) + 3} textAnchor="middle" fontSize="8.5" fontWeight="700">
                        {aqi.monthNames[i]}
                      </text>
                    )}
                  </g>
                );
              })}
            </motion.g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('R² with month number', 'mahine ke number se R²'), value: showFit ? round(lin.r2, 2) : '–', hl: step === 1 },
            { label: tx('R² with this input', 'is input se R²'), value: showFit ? round(fit.r2, 2) : '–', hl: step >= 3 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('the month as an angle', 'mahina angle ki soorat'), f: 'θ = 2π·(month − 1) / 12' },
          { label: tx('two new features', 'do naye features'), f: 'x₁ = sin θ,  x₂ = cos θ' },
          kind === 'month'
            ? { label: tx('model', 'model'), f: `AQI = ${sig(fit.model.b)} + ${sig(fit.model.w[0])}·month` }
            : {
                label: tx('model', 'model'),
                f: `AQI = ${sig(fit.model.b)} + ${sig(fit.model.w[0])}·sin θ + ${sig(fit.model.w[1])}·cos θ${kind === 'clock2' ? ' + …' : ''}`,
              },
          { f: 'R²', v: round(fit.r2, 3) },
        ]}
      />
      <TryIt
        title={tx('Pick the input features', 'Input features chunein')}
        hint={tx(
          'Same linear regression each time; only the inputs change. Adding a second harmonic (sin 2θ, cos 2θ) lets the curve make a sharper winter peak.',
          'Har dafa wahi linear regression; sirf input badalte hain. Doosra harmonic (sin 2θ, cos 2θ) curve ko sardi ki tez choti banane deta hai.'
        )}
      >
        <div className="btn-row wrap">
          {[
            ['month', tx('month number', 'mahine ka number')],
            ['clock', 'sin θ, cos θ'],
            ['clock2', '+ sin 2θ, cos 2θ'],
          ].map(([k, l]) => (
            <button key={k} className={'btn sm' + (kind === k ? ' on' : ' ghost')} aria-pressed={kind === k} onClick={() => setKindUser(k)}>
              {l}
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

export default function Prep({ variant = 'missing', step = 0 }) {
  if (variant === 'missing') return <MissingView step={step} />;
  if (variant === 'scaling') return <ScalingView step={step} />;
  if (variant === 'encoding') return <EncodingView step={step} />;
  return <FeaturesView step={step} />;
}
