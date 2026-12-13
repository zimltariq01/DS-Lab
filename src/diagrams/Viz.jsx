import { useState } from 'react';
import { motion } from 'framer-motion';
import { W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { round, sig } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';

const ILLUSTRATIVE = {
  id: 'viz-made-up',
  name: { en: 'Made-up numbers for this lesson', ur: 'Is sabaq ke farzi numbers' },
  note: {
    en: 'Invented to show the idea; not real spending, sales or results.',
    ur: 'Khayal samjhane ke liye banaye gaye; asal kharch, sales ya nataij nahi.',
  },
};

/* ---------- 1. Choosing a chart ---------- */
export const SPEND = [
  { k: 'Food', ur: 'Khana', v: 23 },
  { k: 'Rent', ur: 'Kiraya', v: 22 },
  { k: 'Bills', ur: 'Bills', v: 20 },
  { k: 'Transport', ur: 'Safar', v: 18 },
  { k: 'Education', ur: 'Taleem', v: 17 },
];
const SHADES = ['var(--ink)', 'var(--ink-2)', 'var(--ink-3)', 'var(--line-2)', 'var(--accent-soft)'];

function arc(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1} Z`;
}

function ChartView({ step }) {
  const { tx, lang } = useLang();
  const [kindU, setKindU] = useState(null);
  const [pick, setPick] = useState(null);
  const kind = kindU ?? (step <= 1 ? 'pie' : step === 2 ? 'bars' : step === 3 ? 'sorted' : 'cheat');
  const name = (d) => (lang === 'ur' ? d.ur : d.k);
  const order = ['Rent', 'Transport', 'Food', 'Education', 'Bills'];
  const rows = kind === 'sorted' ? [...SPEND].sort((a, b) => b.v - a.v) : order.map((k) => SPEND.find((d) => d.k === k));
  let acc = 0;
  const best = SPEND[0].k;
  return (
    <>
      <Stage
        dataset={ILLUSTRATIVE}
        label={
          kind === 'cheat'
            ? tx('which chart for which question', 'kis sawal ka kaun sa chart')
            : tx('which is biggest? click it', 'sab se bara kaun? click karein')
        }
      >
        <svg className="diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tx('Spending shown as a pie or as bars', 'Kharch pie ya bars ki soorat')}>
          {kind === 'pie' &&
            order.map((k, i) => {
              const d = SPEND.find((x) => x.k === k);
              const a0 = (acc / 100) * 2 * Math.PI;
              acc += d.v;
              const a1 = (acc / 100) * 2 * Math.PI;
              const mid = (a0 + a1) / 2;
              return (
                <g key={k} onClick={() => setPick(k)} style={{ cursor: 'pointer' }}>
                  <motion.path
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    d={arc(215, 172, 115, a0, a1)}
                    fill={pick === k ? 'var(--accent)' : SHADES[i]}
                    stroke="var(--card)"
                    strokeWidth="2"
                  />
                  <text
                    x={215 + 130 * Math.sin(mid)}
                    y={176 - 130 * Math.cos(mid)}
                    textAnchor={Math.sin(mid) > 0 ? 'start' : 'end'}
                    fontSize="11"
                    fontWeight="700"
                  >
                    {name(d)}
                    {step >= 1 && pick ? ` ${d.v}%` : ''}
                  </text>
                </g>
              );
            })}
          {(kind === 'bars' || kind === 'sorted') &&
            rows.map((d, i) => (
              <motion.g
                key={d.k}
                initial={false}
                animate={{ y: 50 + i * 50 }}
                transition={{ type: 'spring', stiffness: 100, damping: 18 }}
                onClick={() => setPick(d.k)}
                style={{ cursor: 'pointer' }}
              >
                <text x="100" y="22" textAnchor="end" fontSize="11.5" fontWeight="700">
                  {name(d)}
                </text>
                <motion.rect
                  initial={{ width: 0 }}
                  animate={{ width: d.v * 12.5 }}
                  x="110"
                  y="6"
                  height="26"
                  rx="4"
                  fill={pick === d.k ? 'var(--accent)' : d.k === best && kind === 'sorted' ? 'var(--accent)' : 'var(--ink-2)'}
                />
                <text x={116 + d.v * 12.5} y="24" fontSize="11" className="tmono">
                  {d.v}%
                </text>
              </motion.g>
            ))}
          {(kind === 'bars' || kind === 'sorted') && <line x1="110" x2="110" y1="44" y2="306" stroke="var(--ink-3)" />}
          {kind === 'cheat' &&
            [
              [tx('compare', 'muqabla'), 'bar'],
              [tx('trend over time', 'waqt ke saath rujhan'), 'line'],
              [tx('relationship', 'taaluq'), 'scatter'],
              [tx('parts of a whole', 'kul ke hisse'), 'stack'],
            ].map(([q, icon], i) => {
              const x = 18 + (i % 2) * 212;
              const y = 24 + Math.floor(i / 2) * 150;
              return (
                <motion.g key={icon} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }}>
                  <rect x={x} y={y} width="200" height="138" rx="12" fill="var(--card)" stroke="var(--line-2)" />
                  <text x={x + 12} y={y + 22} fontSize="11.5" fontWeight="700">
                    {q} → {icon}
                  </text>
                  {icon === 'bar' &&
                    [40, 70, 55, 90].map((h, j) => (
                      <rect key={j} x={x + 30 + j * 36} y={y + 124 - h} width="24" height={h} rx="3" fill={j === 3 ? 'var(--accent)' : 'var(--ink-2)'} />
                    ))}
                  {icon === 'line' && (
                    <polyline
                      points={[20, 35, 30, 55, 50, 48, 75, 90].map((v, j) => `${x + 24 + j * 22},${y + 124 - v}`).join(' ')}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="3"
                    />
                  )}
                  {icon === 'scatter' &&
                    Array.from({ length: 16 }, (_, j) => (
                      <circle key={j} cx={x + 28 + j * 10} cy={y + 118 - j * 5 - ((j * 37) % 23)} r="4" fill={j % 4 ? 'var(--ink-2)' : 'var(--accent)'} />
                    ))}
                  {icon === 'stack' &&
                    [
                      [0.5, 0.3],
                      [0.4, 0.4],
                      [0.6, 0.25],
                    ].map(([a, b], j) => (
                      <g key={j}>
                        <rect x={x + 36 + j * 48} y={y + 40} width="30" height={84 * a} fill="var(--ink-2)" />
                        <rect x={x + 36 + j * 48} y={y + 40 + 84 * a} width="30" height={84 * b} fill="var(--accent)" />
                        <rect x={x + 36 + j * 48} y={y + 40 + 84 * (a + b)} width="30" height={84 * (1 - a - b)} fill="var(--line-2)" />
                      </g>
                    ))}
                </motion.g>
              );
            })}
        </svg>
        <Readouts
          items={[
            { label: tx('your pick', 'aap ka intikhaab'), value: pick ? name(SPEND.find((d) => d.k === pick)) : '–', hl: !!pick },
            { label: tx('correct?', 'durust?'), value: pick ? (pick === best ? '✓' : '✗') : '–' },
            { label: tx('gap top vs 2nd', 'pehla vs doosra farq'), value: '1 pt' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('slice angle', 'tukre ka angle'), f: '360° × share', v: `${round(3.6 * 23, 1)}° vs ${round(3.6 * 22, 1)}°` },
          { label: tx('bar length', 'bar ki lambai'), f: 'k × value', v: '23 vs 22' },
          {
            label: tx('accuracy ranking', 'durusti ki tarteeb'),
            f: tx('position > length > angle > area > shade', 'position > lambai > angle > area > shade'),
          },
        ]}
      />
      <TryIt
        title={tx('Switch the chart', 'Chart badlein')}
        hint={tx(
          'Click what you think is the biggest category in each chart. Which chart made you sure fastest?',
          'Har chart mein jo sab se bara lage us par click karein. Kis chart ne sab se jaldi yaqeen dilaya?'
        )}
      >
        <div className="btn-row wrap">
          {[
            ['pie', 'pie'],
            ['bars', 'bars'],
            ['sorted', tx('sorted bars', 'sorted bars')],
            ['cheat', tx('cheat sheet', 'khulasa')],
          ].map(([k, l]) => (
            <button key={k} className={'btn sm' + (kind === k ? ' on' : ' ghost')} aria-pressed={kind === k} onClick={() => setKindU(k)}>
              {l}
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 2. Misleading axis ---------- */
export const lieFactor = (a, b, base) => ((b - base) / (a - base) - 1) / (b / a - 1);
const TEMPS = [31.2, 31.8, 32.5, 33.1, 33.4, 34.2, 34.0, 34.9, 35.3, 35.1, 35.8, 36.4];

function AxisView({ step }) {
  const { tx } = useLang();
  const [baseU, setBaseU] = useState(null);
  const base = baseU ?? (step === 0 ? 0 : step <= 2 ? 98 : 0);
  const line = step >= 3 && baseU == null;
  const A = 100;
  const B = 104;
  const top = 106;
  const y = (v) => 290 - ((v - base) / (top - base)) * 240;
  const lf = lieFactor(A, B, base);
  const drawnPct = ((B - base) / (A - base) - 1) * 100;
  const tMin = 30;
  const tMax = 37;
  const ty = (v) => 290 - ((v - tMin) / (tMax - tMin)) * 230;
  return (
    <>
      <Stage
        dataset={ILLUSTRATIVE}
        label={line ? tx('a zoomed line chart is fine', 'zoom wala line chart theek hai') : tx(`axis starts at ${base}`, `axis ${base} se shuru`)}
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Two bars with an adjustable axis start', 'Do bars, axis ki shuruaat badalne wali')}
        >
          {!line && (
            <g>
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const v = base + f * (top - base);
                return (
                  <g key={f}>
                    <line x1="70" x2="300" y1={y(v)} y2={y(v)} stroke="var(--line)" />
                    <text x="62" y={y(v) + 4} textAnchor="end" fontSize="10" className="tmono tlbl">
                      {round(v, 1)}
                    </text>
                  </g>
                );
              })}
              {[
                ['A', A],
                ['B', B],
              ].map(([k, v], i) => (
                <g key={k}>
                  <motion.rect
                    initial={false}
                    animate={{ y: y(v), height: 290 - y(v) }}
                    x={100 + i * 110}
                    width="70"
                    rx="4"
                    fill={k === 'B' ? 'var(--accent)' : 'var(--ink-2)'}
                  />
                  <motion.text initial={false} animate={{ y: y(v) - 6 }} x={135 + i * 110} textAnchor="middle" fontSize="12" fontWeight="700">
                    {v}k
                  </motion.text>
                  <text x={135 + i * 110} y="306" textAnchor="middle" fontSize="11" fontWeight="700">
                    {tx(`brand ${k}`, `brand ${k}`)}
                  </text>
                </g>
              ))}
              {base > 0 && (
                <g>
                  <path d="M60 290 l6 -5 l6 10 l6 -10 l6 5" fill="none" stroke="var(--bad)" strokeWidth="2" />
                  <text x="70" y="322" fontSize="9.5" style={{ fill: 'var(--bad)' }}>
                    {tx(`axis cut at ${base}`, `axis ${base} par kata`)}
                  </text>
                </g>
              )}
              <g transform="translate(318, 60)">
                <text fontSize="10" fontWeight="700">
                  {tx('data says', 'data kehta hai')}
                </text>
                <text y="22" fontSize="20" fontWeight="800">
                  +4%
                </text>
                <text y="62" fontSize="10" fontWeight="700">
                  {tx('picture says', 'tasveer kehti hai')}
                </text>
                <text y="84" fontSize="20" fontWeight="800" style={{ fill: drawnPct > 10 ? 'var(--bad)' : 'var(--ink)' }}>
                  +{Math.round(drawnPct)}%
                </text>
                {step >= 2 && (
                  <>
                    <text y="124" fontSize="10" fontWeight="700">
                      {tx('lie factor', 'lie factor')}
                    </text>
                    <text y="146" fontSize="20" fontWeight="800" style={{ fill: lf > 1.05 ? 'var(--bad)' : 'var(--good-text)' }}>
                      {round(lf, 1)}×
                    </text>
                  </>
                )}
              </g>
            </g>
          )}
          {line && (
            <g>
              {[30, 32, 34, 36].map((v) => (
                <g key={v}>
                  <line x1="60" x2="420" y1={ty(v)} y2={ty(v)} stroke="var(--line)" />
                  <text x="52" y={ty(v) + 4} textAnchor="end" fontSize="10" className="tmono tlbl">
                    {v}°
                  </text>
                </g>
              ))}
              <motion.polyline
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1 }}
                points={TEMPS.map((t, i) => `${70 + i * 31},${ty(t)}`).join(' ')}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
              />
              <text x="240" y="312" textAnchor="middle" fontSize="10" className="tlbl">
                {tx(
                  'June average high, 12 made-up years (°C). Axis starts at 30 and says so.',
                  'June ka average zyada, 12 farzi saal (°C). Axis 30 se, aur saaf likha hai.'
                )}
              </text>
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('real difference', 'asal farq'), value: '4%' },
            { label: tx('drawn difference', 'bana hua farq'), value: `${Math.round(drawnPct)}%`, hl: drawnPct > 10 },
            { label: tx('lie factor', 'lie factor'), value: `${round(lf, 1)}×`, hl: step >= 2 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('drawn lengths', 'bani hui lambaiyan'), f: `${A} − ${base} = ${A - base},  ${B} − ${base} = ${B - base}` },
          { label: tx('effect in the graphic', 'graphic mein asar'), f: `${B - base} / ${A - base} − 1`, v: `${Math.round(drawnPct)}%` },
          { label: tx('lie factor', 'lie factor'), f: `${Math.round(drawnPct)}% / 4%`, v: sig(lf) },
        ]}
      />
      <TryIt
        title={tx('Move the axis start', 'Axis ki shuruaat hilayein')}
        hint={tx(
          'Slide the baseline from 0 towards 99 and watch the lie factor explode.',
          'Baseline ko 0 se 99 ki taraf le jaayein aur lie factor phatta dekhein.'
        )}
      >
        <Slider label={tx('axis starts at', 'axis shuru')} value={base} min={0} max={99} step={1} onChange={setBaseU} />
        <div className="btn-row">
          <button className="btn sm ghost" onClick={() => setBaseU(null)}>
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3. Simpson ---------- */
export const CENTRES = {
  A: { easy: [19, 20], hard: [40, 80] },
  B: { easy: [72, 80], hard: [9, 20] },
};
export const rate = (c, g) => (g ? CENTRES[c][g][0] / CENTRES[c][g][1] : (CENTRES[c].easy[0] + CENTRES[c].hard[0]) / (CENTRES[c].easy[1] + CENTRES[c].hard[1]));
export const standardised = (c, wHard = 0.5) => (1 - wHard) * rate(c, 'easy') + wHard * rate(c, 'hard');

function SimpsonView({ step }) {
  const { tx } = useLang();
  const [splitU, setSplitU] = useState(null);
  const split = splitU ?? step >= 1;
  const groups = split ? (step === 1 && splitU == null ? ['easy'] : ['easy', 'hard']) : [null];
  const gName = (g) =>
    g === 'easy' ? tx('easy exam', 'aasaan imtihan') : g === 'hard' ? tx('hard exam', 'mushkil imtihan') : tx('all students', 'tamaam students');
  const bh = 150;
  const y0 = 196;
  return (
    <>
      <Stage dataset={ILLUSTRATIVE} label={split ? tx('split by exam', 'imtihan se taqseem') : tx('overall pass rate', 'kul pass rate')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Pass rates for two centres, overall and by exam', 'Do centres ke pass rates, kul aur imtihan ke hisaab se')}
        >
          <line x1="24" x2="420" y1={y0} y2={y0} stroke="var(--ink-3)" />
          {groups.map((g, gi) => {
            const gx = 40 + gi * (380 / groups.length);
            const width = 380 / groups.length - 30;
            const bw = Math.min(70, width / 2 - 8);
            const winner = rate('A', g) > rate('B', g) ? 'A' : 'B';
            return (
              <g key={g ?? 'all'}>
                {['A', 'B'].map((c, ci) => {
                  const r = rate(c, g);
                  const x = gx + ci * (bw + 12) + (width - 2 * bw - 12) / 2;
                  return (
                    <g key={c}>
                      <motion.rect
                        initial={{ height: 0, y: y0 }}
                        animate={{ height: r * bh, y: y0 - r * bh }}
                        x={x}
                        width={bw}
                        rx="4"
                        fill={c === 'A' ? 'var(--accent)' : 'var(--ink-2)'}
                      />
                      <motion.text initial={false} animate={{ y: y0 - r * bh - 6 }} x={x + bw / 2} textAnchor="middle" fontSize="12" fontWeight="800">
                        {Math.round(r * 100)}%
                      </motion.text>
                      <text x={x + bw / 2} y={y0 + 14} textAnchor="middle" fontSize="10.5" fontWeight="700">
                        {c}
                      </text>
                    </g>
                  );
                })}
                <text x={gx + width / 2} y={y0 + 30} textAnchor="middle" fontSize="10.5" className="tlbl">
                  {gName(g)} · {tx(`${winner} wins`, `${winner} jeeta`)}
                </text>
              </g>
            );
          })}
          {step >= 3 && (
            <g>
              <text x="24" y="252" fontSize="10.5" fontWeight="700">
                {tx('who took which exam (the mix)', 'kis ne kaun sa imtihan diya (mix)')}
              </text>
              {['A', 'B'].map((c, i) => {
                const hard = CENTRES[c].hard[1] / (CENTRES[c].hard[1] + CENTRES[c].easy[1]);
                return (
                  <g key={c} transform={`translate(24, ${260 + i * 28})`}>
                    <text y="15" fontSize="10.5" fontWeight="700">
                      {c}
                    </text>
                    <motion.rect
                      initial={{ width: 0 }}
                      animate={{ width: 370 * (1 - hard) }}
                      x="20"
                      width={370 * (1 - hard)}
                      height="20"
                      fill="var(--line-2)"
                    />
                    <motion.rect initial={{ width: 0 }} animate={{ width: 370 * hard, x: 20 + 370 * (1 - hard) }} height="20" fill="var(--ink-2)" />
                    <text x="26" y="14" fontSize="9.5">
                      {tx(`easy ${Math.round((1 - hard) * 100)}%`, `aasaan ${Math.round((1 - hard) * 100)}%`)}
                    </text>
                    <text x="384" y="14" fontSize="9.5" textAnchor="end" style={{ fill: 'var(--bg)' }}>
                      {tx(`hard ${Math.round(hard * 100)}%`, `mushkil ${Math.round(hard * 100)}%`)}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('overall A vs B', 'kul A vs B'), value: '59% vs 81%' },
            { label: tx('A wins groups', 'A ke jeete groups'), value: split ? '2 / 2' : '–', hl: step >= 2 },
            {
              label: tx('same 50/50 mix', 'barabar 50/50 mix'),
              value: step >= 4 ? `${round(standardised('A') * 100, 1)}% vs ${round(standardised('B') * 100, 1)}%` : '–',
              hl: step >= 4,
            },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('A overall (weighted)', 'A kul (weighted)'), f: '(19 + 40) / (20 + 80)', v: '59%' },
          { label: tx('B overall (weighted)', 'B kul (weighted)'), f: '(72 + 9) / (80 + 20)', v: '81%' },
          { label: tx('standardised to 50/50', '50/50 par barabar'), f: 'A: 0.5·95 + 0.5·50,  B: 0.5·90 + 0.5·45', v: '72.5 vs 67.5' },
        ]}
      />
      <TryIt
        title={tx('Split or combine', 'Taqseem ya jor')}
        hint={tx(
          'Flip between the totals and the split. The winner changes, but no number changed.',
          'Totals aur taqseem ke darmiyan badlein. Jeetne wala badal jaata hai, magar koi number nahi badla.'
        )}
      >
        <div className="btn-row">
          <button className={'btn sm' + (!split ? ' on' : ' ghost')} aria-pressed={!split} onClick={() => setSplitU(false)}>
            {tx('totals', 'totals')}
          </button>
          <button className={'btn sm' + (split ? ' on' : ' ghost')} aria-pressed={split} onClick={() => setSplitU(true)}>
            {tx('split by exam', 'imtihan se taqseem')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 4. Dashboard ---------- */
export const DASH_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Multan'];
const BASE = { Lahore: 1.2, Karachi: 1.5, Islamabad: 0.7, Multan: 0.4 };
const AOV = { Lahore: 950, Karachi: 1100, Islamabad: 1200, Multan: 800 };
export function monthly(city, year = 1) {
  return Array.from({ length: 12 }, (_, m) => {
    const cities = city ? [city] : DASH_CITIES;
    return cities.reduce(
      (s, c) => s + BASE[c] * (1 + 0.18 * Math.sin((2 * Math.PI * (m - 2)) / 12)) * (1 + 0.015 * m) * (year === 1 ? 1 : 0.9 + 0.01 * ((m * 7) % 5)),
      0
    );
  });
}
const sum = (a) => a.reduce((x, y) => x + y, 0);

function DashboardView({ step }) {
  const { tx } = useLang();
  const [cityU, setCityU] = useState(undefined);
  const city = cityU !== undefined ? cityU : step >= 3 ? 'Lahore' : null;
  const rev = monthly(city);
  const last = monthly(city, 0);
  const revenue = sum(rev);
  const orders = city ? (revenue * 1e6) / AOV[city] : sum(DASH_CITIES.map((c) => (sum(monthly(c)) * 1e6) / AOV[c]));
  const aov = (revenue * 1e6) / orders;
  const yoy = revenue / sum(last) - 1;
  const target = (sum(last) / 12) * 1.1;
  const showCtx = step >= 2;
  const tiles = [
    { k: tx('revenue (Rs M)', 'revenue (Rs M)'), v: round(revenue, 1), d: yoy, series: rev },
    { k: tx('orders (k)', 'orders (k)'), v: round(orders / 1000, 1), d: yoy, series: rev.map((r) => r / 1) },
    { k: tx('avg order (Rs)', 'average order (Rs)'), v: Math.round(aov), d: 0.0, series: rev.map(() => 1) },
  ];
  const lx = (m) => 236 + m * 16;
  const max = Math.max(...rev, target) * 1.1;
  const ly = (v) => 306 - (v / max) * 150;
  const spark = (s, x, y) => {
    const mx = Math.max(...s);
    const mn = Math.min(...s);
    return s.map((v, i) => `${x + i * 9},${y - (mx === mn ? 6 : ((v - mn) / (mx - mn)) * 14)}`).join(' ');
  };
  return (
    <>
      <Stage dataset={ILLUSTRATIVE} label={city ? tx(`filtered: ${city}`, `filter: ${city}`) : tx('all cities', 'tamaam shehar')}>
        <svg className="diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tx('A small sales dashboard', 'Sales ka chhota dashboard')}>
          {step === 0 ? (
            <g>
              <text x="18" y="30" fontSize="11" fontWeight="700">
                sales.csv · 48 {tx('rows (city × month)', 'rows (shehar × mahina)')}
              </text>
              {DASH_CITIES.flatMap((c, ci) =>
                [0, 1, 2].map((m) => (
                  <text key={c + m} x="18" y={52 + (ci * 3 + m) * 20} fontSize="10.5" className="tmono">
                    {`${c.padEnd(10, ' ')} 2026-${String(m + 1).padStart(2, '0')}  Rs ${round(monthly(c)[m], 2)}M`}
                  </text>
                ))
              )}
              <text x="18" y="300" fontSize="10.5" className="tlbl">
                {tx('… 36 more rows. Hard to see anything.', '… 36 rows aur. Kuch nazar nahi aata.')}
              </text>
            </g>
          ) : (
            <g>
              {tiles.map((t, i) => (
                <g key={i} transform={`translate(${14 + i * 142}, 18)`}>
                  <rect width="134" height="92" rx="10" fill="var(--card)" stroke="var(--line-2)" />
                  <text x="10" y="18" fontSize="9.5" className="tlbl">
                    {t.k}
                  </text>
                  <motion.text key={String(t.v)} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} x="10" y="46" fontSize="22" fontWeight="800">
                    {t.v.toLocaleString('en-US')}
                  </motion.text>
                  {showCtx && (
                    <>
                      <text x="10" y="64" fontSize="9.5" fontWeight="700" style={{ fill: t.d > 0 ? 'var(--good-text)' : 'var(--ink-3)' }}>
                        {t.d > 0 ? '▲' : '■'} {Math.round(t.d * 100)}% {tx('vs last year', 'pichle saal se')}
                      </text>
                      <polyline points={spark(t.series, 10, 86)} fill="none" stroke="var(--accent)" strokeWidth="1.6" />
                    </>
                  )}
                </g>
              ))}
              <text x="14" y="134" fontSize="10.5" fontWeight="700">
                {tx('revenue by city (click)', 'shehar ke hisaab se revenue (click)')}
              </text>
              {DASH_CITIES.map((c, i) => {
                const v = sum(monthly(c));
                const on = city === c;
                return (
                  <g key={c} onClick={() => setCityU(on ? null : c)} style={{ cursor: 'pointer' }} role="button" aria-pressed={on}>
                    <rect x="14" y={144 + i * 40} width="200" height="34" fill="transparent" />
                    <text x="14" y={165 + i * 40} fontSize="10.5" fontWeight={on ? 800 : 500}>
                      {c}
                    </text>
                    <motion.rect
                      initial={{ width: 0 }}
                      animate={{ width: v * 6.5 }}
                      x="80"
                      y={152 + i * 40}
                      height="20"
                      rx="3"
                      fill={on ? 'var(--accent)' : city ? 'var(--line-2)' : 'var(--ink-2)'}
                    />
                  </g>
                );
              })}
              <text x="236" y="134" fontSize="10.5" fontWeight="700">
                {tx('monthly revenue', 'mahana revenue')}
              </text>
              <polyline
                points={last.map((v, m) => `${lx(m)},${ly(v)}`).join(' ')}
                fill="none"
                stroke="var(--ink-3)"
                strokeDasharray="3 3"
                opacity={showCtx ? 1 : 0}
              />
              <motion.polyline
                initial={false}
                animate={{ points: rev.map((v, m) => `${lx(m)},${ly(v)}`).join(' ') }}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
              />
              {step >= 4 && (
                <g>
                  <line x1={lx(0)} x2={lx(11)} y1={ly(target)} y2={ly(target)} stroke="var(--good)" strokeDasharray="6 3" strokeWidth="1.5" />
                  <text x={lx(11)} y={ly(target) - 4} textAnchor="end" fontSize="9" style={{ fill: 'var(--good-text)' }}>
                    {tx('target', 'target')}
                  </text>
                  <circle cx={lx(11)} cy={ly(rev[11])} r="4.5" fill={rev[11] >= target ? 'var(--good)' : 'var(--bad)'} />
                </g>
              )}
              {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m, i) => (
                <text key={i} x={lx(i)} y="320" textAnchor="middle" fontSize="8.5" className="tlbl">
                  {m}
                </text>
              ))}
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('filter', 'filter'), value: city ?? tx('none', 'koi nahi'), hl: !!city },
            { label: tx('vs last year', 'pichle saal se'), value: showCtx ? `${yoy > 0 ? '+' : ''}${Math.round(yoy * 100)}%` : '–' },
            {
              label: tx('December vs target', 'December vs target'),
              value: step >= 4 ? (rev[11] >= target ? tx('on track', 'raaste par') : tx('behind', 'peeche')) : '–',
              hl: step >= 4,
            },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('average order value', 'average order value'), f: 'revenue ÷ orders', v: `Rs ${Math.round(aov)}` },
          { label: tx('change vs last year', 'pichle saal se tabdeeli'), f: 'this ÷ last − 1', v: `${round(yoy * 100, 1)}%` },
          { label: tx('a filter is a WHERE', 'filter ek WHERE hai'), f: city ? `WHERE city = '${city}'` : tx('(no filter)', '(koi filter nahi)') },
        ]}
      />
      <TryIt
        title={tx('Cross-filter the dashboard', 'Dashboard ko cross-filter karein')}
        hint={tx(
          'Click a city bar (click again to clear). All tiles and the trend follow.',
          'Kisi shehar ke bar par click karein (dobara click se hataayein). Tamaam tiles aur trend saath chalte hain.'
        )}
      >
        <div className="btn-row wrap">
          {[null, ...DASH_CITIES].map((c) => (
            <button key={c ?? 'all'} className={'btn sm' + (city === c ? ' on' : ' ghost')} aria-pressed={city === c} onClick={() => setCityU(c)}>
              {c ?? tx('all', 'sab')}
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

export default function Viz({ variant = 'chart', step = 0 }) {
  if (variant === 'chart') return <ChartView step={step} />;
  if (variant === 'axis') return <AxisView step={step} />;
  if (variant === 'simpson') return <SimpsonView step={step} />;
  return <DashboardView step={step} />;
}
