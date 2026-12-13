import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid, makeScale, useDrag, W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { bayesPosterior, det2, dot, gauss, histogram, mean, median, normalPdf, permutationTest, rng, round, sampleMeans, sampleSd, sig } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';
import { grades, incomes } from '../data/datasets/index.js';

/* ---------- 1. Describing data ---------- */
const INTER = grades.rows.map((r) => r.inter);
export const OUTLIERS = [5, 8, 12];

function DescribeView({ step }) {
  const { tx } = useLang();
  const [bins, setBins] = useState(12);
  const [out, setOut] = useState(false);
  const xs = out ? [...INTER, ...OUTLIERS] : INTER;
  const s = useMemo(() => makeScale(100, 12, W, H, { l: 42, r: 14, t: 40, b: 30 }, 0, 0), []);
  const mu = mean(xs);
  const md = median(xs);
  const sd = sampleSd(xs);
  const hist = histogram(xs, 0, 100, bins);
  const bw = 100 / bins;
  const inside = xs.filter((x) => x >= mu - sd && x <= mu + sd).length;
  // dot plot: stack values in 2.5-point columns
  const stacks = {};
  const dots = xs.map((x, i) => {
    const k = Math.round(x / 2.5);
    stacks[k] = (stacks[k] ?? 0) + 1;
    return { i, x, k, h: stacks[k] };
  });
  const showHist = step >= 1;
  const curve = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${s.sx(i)},${s.sy(Math.min(12, xs.length * bw * normalPdf(i, mu, sd)))}`).join(' ');
  return (
    <>
      <Stage dataset={grades} label={out ? tx('with 3 low outliers added', '3 kam outliers ke saath') : tx('30 Inter results', '30 Inter natijay')}>
        <svg className="diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={tx('Histogram of Inter percentages', 'Inter percentages ka histogram')}>
          {step >= 3 && (
            <rect x={s.sx(mu - sd)} y={s.sy(12)} width={s.sx(mu + sd) - s.sx(mu - sd)} height={s.sy(0) - s.sy(12)} fill="var(--c2)" opacity="0.1" />
          )}
          <Grid s={s} xLabel={tx('Inter (%)', 'Inter (%)')} yLabel={showHist ? tx('students per bin', 'har bin mein students') : ''} />
          {showHist &&
            hist.map((b, i) => (
              <motion.rect
                key={bins + '-' + i}
                initial={{ height: 0, y: s.sy(0) }}
                animate={{ height: s.sy(0) - s.sy(b.n), y: s.sy(b.n) }}
                x={s.sx(b.x0) + 1}
                width={Math.max(1, s.sx(b.x1) - s.sx(b.x0) - 2)}
                rx="3"
                fill="var(--ink-3)"
                opacity="0.55"
              />
            ))}
          {!showHist &&
            dots.map((d) => (
              <motion.circle
                key={d.i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                cx={s.sx(d.k * 2.5)}
                cy={s.sy(0) - 7 - (d.h - 1) * 12}
                r="5.5"
                fill={OUTLIERS.includes(d.x) && d.i >= 30 ? 'var(--bad)' : 'var(--ink)'}
              />
            ))}
          {step >= 4 && <motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} d={curve} fill="none" stroke="var(--c2)" strokeWidth="3" />}
          {step >= 2 && (
            <g>
              <motion.line initial={false} animate={{ x1: s.sx(mu), x2: s.sx(mu) }} y1={s.sy(0)} y2={s.sy(11.5)} stroke="var(--accent)" strokeWidth="3" />
              <motion.line
                initial={false}
                animate={{ x1: s.sx(md), x2: s.sx(md) }}
                y1={s.sy(0)}
                y2={s.sy(11.5)}
                stroke="var(--ink)"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <motion.text
                initial={false}
                animate={{ x: s.sx(Math.min(mu, md)) - 6 }}
                y={s.sy(11)}
                textAnchor="end"
                fontSize="10.5"
                fontWeight="700"
                style={{ fill: 'var(--accent-text)' }}
              >
                mean {sig(mu)}
              </motion.text>
              <motion.text initial={false} animate={{ x: s.sx(Math.max(mu, md)) + 6 }} y={s.sy(11)} fontSize="10.5" fontWeight="700">
                median {sig(md)}
              </motion.text>
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: 'n', value: xs.length },
            { label: 'mean', value: step >= 2 ? sig(mu) : '–', hl: step === 2 },
            { label: 'median', value: step >= 2 ? sig(md) : '–' },
            { label: 'sd', value: step >= 3 ? sig(sd) : '–', hl: step === 3 },
            { label: tx('within 1 sd', '1 sd ke andar'), value: step >= 3 ? Math.round((100 * inside) / xs.length) + '%' : '–' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: 'mean', f: `Σx / n = ${Math.round(xs.reduce((a, b) => a + b, 0))} / ${xs.length}`, v: sig(mu) },
          { label: tx('sample sd', 'sample sd'), f: '√( Σ(x − mean)² / (n − 1) )', v: sig(sd) },
          { label: tx('normal curve', 'normal curve'), f: `f(x) = e^(−(x − ${sig(mu)})² / (2·${sig(sd)}²)) / (${sig(sd)}·√(2π))` },
        ]}
      />
      <TryIt
        title={tx('Bins and outliers', 'Bins aur outliers')}
        hint={tx(
          'Change the number of bins: too few hides the shape, too many makes it spiky. Then add three very low results and watch mean and median separate.',
          'Bins ki tadaad badlein: bohat kam shakal chhupa dete hain, bohat zyada nokeela bana dete hain. Phir teen bohat kam natijay daalein aur mean aur median ko alag hota dekhein.'
        )}
      >
        <Slider label="bins" min={4} max={25} step={1} value={bins} onChange={setBins} />
        <label className="check-row">
          <input type="checkbox" checked={out} onChange={(e) => setOut(e.target.checked)} />{' '}
          {tx('add 3 outliers (5%, 8%, 12%)', '3 outliers daalein (5%, 8%, 12%)')}
        </label>
      </TryIt>
    </>
  );
}

/* ---------- 2. Central limit theorem ---------- */
const POP = incomes.rows.map((r) => r.income);
const POP_MU = mean(POP);
const POP_SD = Math.sqrt(mean(POP.map((x) => (x - POP_MU) ** 2)));

function CltView({ step }) {
  const { tx } = useLang();
  const [nUser, setNUser] = useState(null);
  const [seed, setSeed] = useState(1);
  const n = nUser ?? (step >= 3 ? 50 : 10);
  const top = useMemo(() => makeScale(300, 300, W, 165, { l: 42, r: 24, t: 34, b: 22 }, 0, 0), []);
  const bot = useMemo(() => makeScale(300, 1, W, H, { l: 42, r: 24, t: 190, b: 30 }, 0, 0), []);
  const ph = histogram(POP, 0, 300, 30);
  const means = useMemo(() => sampleMeans(POP, n, 400, seed), [n, seed]);
  const one = useMemo(() => {
    const r = rng(seed * 7 + n);
    return Array.from({ length: n }, () => POP[Math.floor(r() * POP.length)]);
  }, [n, seed]);
  const mh = histogram(means, 0, 300, 60);
  const mMax = Math.max(...mh.map((b) => b.n), 1);
  const se = POP_SD / Math.sqrt(n);
  const sdMeans = Math.sqrt(mean(means.map((m) => (m - mean(means)) ** 2)));
  const curve = Array.from({ length: 121 }, (_, i) => {
    const x = (i / 120) * 300;
    return `${i ? 'L' : 'M'}${bot.sx(x)},${bot.sy(Math.min(1, (normalPdf(x, POP_MU, se) * 400 * 5) / mMax))}`;
  }).join(' ');
  return (
    <>
      <Stage dataset={incomes} label={tx(`samples of n = ${n}`, `n = ${n} ke samples`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A skewed population and the distribution of sample means', 'Tirchhi aabadi aur sample means ki taqseem')}
        >
          <text x="44" y="26" fontSize="10.5" fontWeight="700">
            {tx('population: 1,000 incomes (thousand Rs)', 'aabadi: 1,000 aamdaniyan (hazaar Rs)')}
          </text>
          {ph.map((b, i) => (
            <rect
              key={i}
              x={top.sx(b.x0) + 0.5}
              y={top.sy(b.n * 2)}
              width={top.sx(b.x1) - top.sx(b.x0) - 1}
              height={top.sy(0) - top.sy(b.n * 2)}
              fill="var(--ink-3)"
              opacity="0.5"
            />
          ))}
          <line x1={top.sx(0)} x2={top.sx(300)} y1={top.sy(0)} y2={top.sy(0)} className="axis" />
          <line x1={top.sx(POP_MU)} x2={top.sx(POP_MU)} y1={top.sy(0)} y2={top.sy(290)} stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 3" />
          <text x={top.sx(POP_MU) + 5} y={top.sy(270)} fontSize="10" style={{ fill: 'var(--accent-text)' }}>
            μ = {sig(POP_MU)}
          </text>
          {step === 1 &&
            one.map((v, i) => (
              <motion.circle
                key={i + '-' + seed}
                initial={{ opacity: 0, cy: top.sy(0) - 40 }}
                animate={{ opacity: 1, cy: top.sy(0) - 6 }}
                transition={{ delay: i * 0.05 }}
                cx={top.sx(Math.min(299, v))}
                r="4"
                fill="var(--accent)"
              />
            ))}
          <text x="44" y={bot.sy(1) - 8} fontSize="10.5" fontWeight="700">
            {step >= 2 ? tx(`400 sample means (n = ${n})`, `400 sample means (n = ${n})`) : step === 1 ? tx('this sample’s mean', 'is sample ka mean') : ''}
          </text>
          {step >= 1 && <line x1={bot.sx(0)} x2={bot.sx(300)} y1={bot.sy(0)} y2={bot.sy(0)} className="axis" />}
          {step >= 1 &&
            [0, 50, 100, 150, 200, 250, 300].map((t) => (
              <text key={t} x={bot.sx(t)} y={bot.sy(0) + 15} textAnchor="middle" className="lbl">
                {t}
              </text>
            ))}
          {step === 1 && (
            <motion.line
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              x1={bot.sx(mean(one))}
              x2={bot.sx(mean(one))}
              y1={bot.sy(0)}
              y2={bot.sy(0.8)}
              stroke="var(--accent)"
              strokeWidth="4"
            />
          )}
          {step >= 2 &&
            mh.map((b, i) => (
              <motion.rect
                key={n + '-' + seed + '-' + i}
                initial={{ height: 0, y: bot.sy(0) }}
                animate={{ height: bot.sy(0) - bot.sy(b.n / mMax), y: bot.sy(b.n / mMax) }}
                x={bot.sx(b.x0) + 0.5}
                width={bot.sx(b.x1) - bot.sx(b.x0) - 1}
                fill="var(--accent)"
                opacity="0.65"
              />
            ))}
          {step >= 4 && <path d={curve} fill="none" stroke="var(--c2)" strokeWidth="2.5" />}
        </svg>
        <Readouts
          items={[
            { label: 'n', value: n, hl: step === 3 },
            { label: tx('true mean μ', 'asal mean μ'), value: sig(POP_MU) },
            { label: tx('sd of the means', 'means ka sd'), value: step >= 2 ? sig(sdMeans) : '–' },
            { label: 'σ / √n', value: step >= 4 ? sig(se) : '–', hl: step >= 4 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('population sd', 'aabadi ka sd'), f: 'σ', v: sig(POP_SD) },
          { label: tx('standard error', 'standard error'), f: `σ / √n = ${sig(POP_SD)} / √${n}`, v: sig(se) },
          { label: tx('measured spread of 400 sample means', '400 sample means ka naapa gaya phailao'), f: 'sd(means)', v: sig(sdMeans) },
        ]}
      />
      <TryIt
        title={tx('Change the sample size', 'Sample ka size badlein')}
        hint={tx(
          'Even n = 5 gives a fairly bell-shaped pile of means. Push n up and the pile narrows like σ ÷ √n. Redraw to see a fresh set of 400 samples.',
          'n = 5 par bhi means ka dher kaafi ghanti jaisa hai. n barhayein to dher σ ÷ √n ki tarah patla hota hai. Dobara khenchein taake 400 naye samples aayein.'
        )}
      >
        <Slider label="n" min={2} max={100} step={1} value={n} onChange={setNUser} />
        <div className="btn-row">
          <button className="btn sm" onClick={() => setSeed((v) => v + 1)}>
            {tx('Redraw samples', 'Samples dobara')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3. Bayes ---------- */
const ORDER = (() => {
  const r = rng(99);
  const idx = Array.from({ length: 1000 }, (_, i) => i);
  for (let i = 999; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
})();

export function bayesCounts(prior, sens, fpr, N = 1000) {
  const sick = Math.round(N * prior);
  const tp = Math.round(sick * sens);
  const fp = Math.round((N - sick) * fpr);
  return { sick, tp, fn: sick - tp, fp, tn: N - sick - fp, ppv: tp + fp ? tp / (tp + fp) : 0 };
}

function BayesView({ step }) {
  const { tx } = useLang();
  const [prior, setPrior] = useState(0.01);
  const [sens, setSens] = useState(0.9);
  const [fpr, setFpr] = useState(0.05);
  const c = bayesCounts(prior, sens, fpr);
  // positions in the shuffled order: first `sick` are sick, of those first tp positive; then fp healthy positives
  const kind = new Array(1000);
  ORDER.forEach((cell, k) => {
    if (k < c.sick) kind[cell] = k < c.tp ? 'tp' : 'fn';
    else kind[cell] = k - c.sick < c.fp ? 'fp' : 'tn';
  });
  const col = (k) => {
    if (step === 0) return k === 'tp' || k === 'fn' ? 'var(--bad)' : 'var(--ink-3)';
    if (step === 1) return k === 'tp' ? 'var(--good)' : k === 'fn' ? 'var(--bad)' : 'var(--ink-3)';
    return k === 'tp' ? 'var(--good)' : k === 'fp' ? 'var(--c3)' : k === 'fn' ? 'var(--bad)' : 'var(--ink-3)';
  };
  const dim = (k) => step >= 3 && k !== 'tp' && k !== 'fp';
  const post = bayesPosterior(prior, sens, fpr);
  return (
    <>
      <Stage label={tx('1,000 people, made-up test numbers', '1,000 log, farzi test ke numbers')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A grid of 1,000 people coloured by test result', '1,000 logon ka grid test natije ke rang mein')}
        >
          {Array.from({ length: 1000 }, (_, i) => (
            <circle
              key={i}
              cx={24 + (i % 40) * 10}
              cy={46 + Math.floor(i / 40) * 10}
              r="3.6"
              fill={col(kind[i])}
              opacity={dim(kind[i]) ? 0.08 : kind[i] === 'tn' ? 0.3 : 1}
            />
          ))}
          <g transform="translate(24, 306)" fontSize="10.5" className="lbl">
            {[
              ['var(--bad)', step >= 1 ? tx('sick, missed', 'beemar, choot gaye') : tx('sick', 'beemar')],
              ['var(--good)', tx('sick, positive', 'beemar, positive')],
              ['var(--c3)', tx('healthy, positive', 'sehatmand, positive')],
            ]
              .slice(0, step === 0 ? 1 : step === 1 ? 2 : 3)
              .map(([cl, l], i) => (
                <g key={i} transform={`translate(${i * 135}, 0)`}>
                  <circle r="5" cy="-4" fill={cl} />
                  <text x="9" y="0">
                    {l}
                  </text>
                </g>
              ))}
          </g>
        </svg>
        <Readouts
          items={[
            { label: tx('sick', 'beemar'), value: c.sick },
            { label: tx('true positives', 'true positives'), value: step >= 1 ? c.tp : '–', hl: step === 1 },
            { label: tx('false positives', 'ghalat positive'), value: step >= 2 ? c.fp : '–', hl: step === 2 },
            { label: 'P(sick | +)', value: step >= 3 ? Math.round(post * 1000) / 10 + '%' : '–', hl: step >= 3 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('counting', 'ginti'), f: `P(sick | +) = TP / (TP + FP) = ${c.tp} / (${c.tp} + ${c.fp})`, v: round(c.ppv, 3) },
          {
            label: tx('Bayes’ theorem', 'Bayes’ theorem'),
            f: `P(S|+) = P(+|S)·P(S) / [P(+|S)·P(S) + P(+|H)·P(H)] = ${sens}·${prior} / (${sens}·${prior} + ${fpr}·${round(1 - prior, 3)})`,
            v: round(post, 3),
          },
        ]}
      />
      <TryIt
        title={tx('Change the base rate and the test', 'Base rate aur test badlein')}
        hint={tx(
          'Make the disease common (20%) and a positive test becomes convincing. Make it rare (0.1%) and even a great test is mostly false alarms.',
          'Beemari aam (20%) karein to positive test qaail kar deta hai. Kam (0.1%) karein to acha test bhi zyada tar ghalat alarm deta hai.'
        )}
      >
        <Slider
          label={tx('base rate', 'base rate')}
          min={0.001}
          max={0.2}
          step={0.001}
          value={prior}
          onChange={setPrior}
          format={(v) => round(v * 100, 1) + '%'}
        />
        <Slider
          label={tx('sensitivity', 'sensitivity')}
          min={0.5}
          max={1}
          step={0.01}
          value={sens}
          onChange={setSens}
          format={(v) => Math.round(v * 100) + '%'}
        />
        <Slider
          label={tx('false positive rate', 'false positive rate')}
          min={0}
          max={0.2}
          step={0.005}
          value={fpr}
          onChange={setFpr}
          format={(v) => round(v * 100, 1) + '%'}
        />
      </TryIt>
    </>
  );
}

/* ---------- 4. Hypothesis testing ---------- */
export function makeSections(effect = 8, n = 15, seed = 5) {
  const r = rng(seed);
  const g = (shift) => Array.from({ length: n }, () => Math.round(Math.max(20, Math.min(100, 62 + shift + gauss(r) * 12))));
  return { a: g(effect), b: g(0) };
}

function TestView({ step }) {
  const { tx } = useLang();
  const [effect, setEffect] = useState(8);
  const [n, setN] = useState(15);
  const [seed, setSeed] = useState(5);
  const { a, b } = useMemo(() => makeSections(effect, n, seed), [effect, n, seed]);
  const res = useMemo(() => permutationTest(a, b, 1000, seed + 1), [a, b, seed]);
  const shuffled = useMemo(() => {
    const r = rng(seed + 3);
    const all = [...a, ...b];
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return { a: all.slice(0, n), b: all.slice(n) };
  }, [a, b, n, seed]);
  const sx = makeScale(100, 1, W, H, { l: 70, r: 20, t: 30, b: 30 }, 20, 0).sx;
  const show = step === 2 ? shuffled : { a, b };
  const dh = histogram(res.diffs, -25, 25, 50);
  const hMax = Math.max(...dh.map((d) => d.n), 1);
  const hx = (d) => 70 + ((d + 25) / 50) * (W - 90);
  const strip = (vals, y, colr) =>
    vals.map((v, i) => <motion.circle key={i} initial={false} animate={{ cx: sx(v) }} cy={y + ((i * 5) % 15) - 7} r="5" fill={colr} opacity="0.85" />);
  return (
    <>
      <Stage label={tx('two made-up sections', 'do farzi sections')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Marks of two sections and a permutation test', 'Do sections ke marks aur permutation test')}
        >
          {[20, 40, 60, 80, 100].map((t) => (
            <text key={t} x={sx(t)} y="150" textAnchor="middle" className="lbl">
              {t}
            </text>
          ))}
          <text x="14" y="58" fontSize="11" fontWeight="700">
            {step === 2 ? 'A?' : 'A'}
          </text>
          <text x="14" y="112" fontSize="11" fontWeight="700">
            {step === 2 ? 'B?' : 'B'}
          </text>
          {strip(show.a, 54, 'var(--accent)')}
          {strip(show.b, 108, 'var(--c2)')}
          {step >= 1 && (
            <g>
              <motion.line initial={false} animate={{ x1: sx(mean(show.a)), x2: sx(mean(show.a)) }} y1="36" y2="74" stroke="var(--ink)" strokeWidth="3" />
              <motion.line initial={false} animate={{ x1: sx(mean(show.b)), x2: sx(mean(show.b)) }} y1="90" y2="128" stroke="var(--ink)" strokeWidth="3" />
            </g>
          )}
          {step >= 3 && (
            <g>
              <text x="70" y="182" fontSize="10.5" fontWeight="700">
                {tx('gaps from 1,000 shuffles (chance alone)', '1,000 shuffles ke farq (sirf ittefaq)')}
              </text>
              {dh.map((d, i) => (
                <rect
                  key={i}
                  x={hx(d.x0) + 0.5}
                  y={300 - (d.n / hMax) * 100}
                  width={hx(d.x1) - hx(d.x0) - 1}
                  height={(d.n / hMax) * 100}
                  fill={step >= 4 && Math.abs((d.x0 + d.x1) / 2) >= Math.abs(res.observed) ? 'var(--accent)' : 'var(--ink-3)'}
                  opacity="0.6"
                />
              ))}
              <line x1="70" x2={W - 20} y1="300" y2="300" className="axis" />
              {[-20, -10, 0, 10, 20].map((t) => (
                <text key={t} x={hx(t)} y="315" textAnchor="middle" className="lbl">
                  {t}
                </text>
              ))}
              <line x1={hx(res.observed)} x2={hx(res.observed)} y1="190" y2="300" stroke="var(--bad)" strokeWidth="2.5" />
              <text x={hx(res.observed) + 4} y="200" fontSize="10" fontWeight="700" style={{ fill: 'var(--bad)' }}>
                {tx('observed', 'asal')}
              </text>
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('mean A', 'mean A'), value: sig(mean(show.a)) },
            { label: tx('mean B', 'mean B'), value: sig(mean(show.b)) },
            { label: tx('gap A − B', 'farq A − B'), value: step >= 1 ? sig(mean(show.a) - mean(show.b)) : '–', hl: step === 1 || step === 2 },
            { label: 'p-value', value: step >= 4 ? round(res.p, 3) : '–', hl: step >= 4 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('observed gap', 'asal farq'), f: `${sig(mean(a))} − ${sig(mean(b))}`, v: sig(res.observed) },
          { label: 'p-value', f: `#(|shuffled gap| ≥ ${sig(Math.abs(res.observed))}) / 1000`, v: round(res.p, 3) },
          {
            label: tx('verdict at α = 0.05', 'α = 0.05 par faisla'),
            f:
              res.p < 0.05
                ? tx('reject the null: chance is an unlikely explanation', 'null rad: ittefaq ka imkaan kam')
                : tx('cannot reject the null: chance could explain it', 'null rad nahi: ittefaq samjha sakta hai'),
          },
        ]}
      />
      <TryIt
        title={tx('Effect size and sample size', 'Asar ka size aur sample size')}
        hint={tx(
          'Set the true effect to 0: p-values jump around and sometimes dip below 0.05 by luck. Keep a small effect but raise n: it becomes detectable.',
          'Asal asar 0 karein: p-values uchhalti hain aur kabhi qismat se 0.05 se neeche aa jaati hain. Chhota asar rakhein magar n barhayein: woh pakar mein aa jaata hai.'
        )}
      >
        <Slider label={tx('true effect (marks)', 'asal asar (marks)')} min={0} max={20} step={1} value={effect} onChange={setEffect} />
        <Slider label={tx('students per section', 'har section mein students')} min={5} max={40} step={1} value={n} onChange={setN} />
        <div className="btn-row">
          <button className="btn sm" onClick={() => setSeed((v) => v + 1)}>
            {tx('New students', 'Naye students')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 5. Vectors and matrices ---------- */
function LinAlgView({ step }) {
  const { tx } = useLang();
  const s = useMemo(() => makeScale(4.2, 3.1, W, H, { l: 30, r: 14, t: 30, b: 24 }, -4.2, -3.1), []);
  const svgRef = useRef(null);
  const [vec, setVec] = useState({ u: { x: 3, y: 1 }, v: { x: 1.5, y: 2 } });
  const [M, setM] = useState([
    [1.5, 0.5],
    [0, 1],
  ]);
  const drag = useDrag(svgRef, s, (id, p) => setVec((o) => ({ ...o, [id]: { x: round(p.x, 1), y: round(p.y, 1) } })));
  const u = [vec.u.x, vec.u.y];
  const v = [vec.v.x, vec.v.y];
  const d = dot(u, v);
  const nu = Math.hypot(...u) || 1;
  const projLen = d / nu;
  const proj = [(u[0] / nu) * projLen, (u[1] / nu) * projLen];
  const isMat = step >= 3;
  const tf = (p) => (isMat ? [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]] : p);
  const sq = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].map(tf);
  const det = det2(M);
  const arrow = (from, to, colr, id, label) => (
    <g>
      <line x1={s.sx(from[0])} y1={s.sy(from[1])} x2={s.sx(to[0])} y2={s.sy(to[1])} stroke={colr} strokeWidth="3.5" strokeLinecap="round" />
      <circle
        cx={s.sx(to[0])}
        cy={s.sy(to[1])}
        r={id ? 9 : 5}
        fill={colr}
        stroke="var(--card)"
        strokeWidth="2"
        style={id ? { cursor: 'grab' } : undefined}
        onPointerDown={id ? drag.start(id) : undefined}
      />
      {label && (
        <text x={s.sx(to[0]) + 10} y={s.sy(to[1]) - 8} fontSize="12" fontWeight="800" style={{ fill: colr }}>
          {label}
        </text>
      )}
    </g>
  );
  const gridLines = [];
  for (let k = -4; k <= 4; k++) {
    const a = tf([k, -4]);
    const b = tf([k, 4]);
    const c = tf([-4, k]);
    const e = tf([4, k]);
    gridLines.push(<line key={'v' + k} x1={s.sx(a[0])} y1={s.sy(a[1])} x2={s.sx(b[0])} y2={s.sy(b[1])} stroke="var(--c2)" opacity="0.25" />);
    gridLines.push(<line key={'h' + k} x1={s.sx(c[0])} y1={s.sy(c[1])} x2={s.sx(e[0])} y2={s.sy(e[1])} stroke="var(--c2)" opacity="0.25" />);
  }
  return (
    <>
      <Stage
        label={isMat ? tx('a matrix moves the whole plane', 'matrix poore plane ko hilaati hai') : tx('drag the arrow tips', 'teeron ke sire drag karein')}
      >
        <svg
          ref={svgRef}
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Two vectors, their dot product and a matrix transformation', 'Do vectors, un ka dot product aur matrix transformation')}
          onPointerMove={drag.move}
          onPointerUp={drag.end}
          onPointerLeave={drag.end}
        >
          <defs>
            <clipPath id="la-clip">
              <rect x={s.sx(-4.2)} y={s.sy(3.1)} width={s.sx(4.2) - s.sx(-4.2)} height={s.sy(-3.1) - s.sy(3.1)} />
            </clipPath>
          </defs>
          <line x1={s.sx(-4.2)} x2={s.sx(4.2)} y1={s.sy(0)} y2={s.sy(0)} className="axis" />
          <line x1={s.sx(0)} x2={s.sx(0)} y1={s.sy(-3.1)} y2={s.sy(3.1)} className="axis" />
          {isMat && <g clipPath="url(#la-clip)">{gridLines}</g>}
          {isMat && (
            <motion.polygon
              initial={false}
              animate={{ points: sq.map((p) => `${s.sx(p[0])},${s.sy(p[1])}`).join(' ') }}
              fill="var(--accent)"
              opacity={step >= 4 ? 0.35 : 0.2}
              stroke="var(--accent)"
              strokeWidth="2"
            />
          )}
          {isMat && (
            <>
              {arrow([0, 0], tf([1, 0]), 'var(--accent)', null, 'M·e₁')}
              {arrow([0, 0], tf([0, 1]), 'var(--c2)', null, 'M·e₂')}
              {step >= 4 && (
                <text x={s.sx((sq[0][0] + sq[2][0]) / 2)} y={s.sy((sq[0][1] + sq[2][1]) / 2) + 4} textAnchor="middle" fontSize="12" fontWeight="800">
                  {tx('area', 'area')} {round(det, 2)}
                </text>
              )}
            </>
          )}
          {!isMat && (
            <>
              {step >= 2 && (
                <g>
                  <line x1={s.sx(v[0])} y1={s.sy(v[1])} x2={s.sx(proj[0])} y2={s.sy(proj[1])} stroke="var(--ink-3)" strokeDasharray="4 3" />
                  <line
                    x1={s.sx(0)}
                    y1={s.sy(0)}
                    x2={s.sx(proj[0])}
                    y2={s.sy(proj[1])}
                    stroke="var(--c4)"
                    strokeWidth="7"
                    opacity="0.5"
                    strokeLinecap="round"
                  />
                </g>
              )}
              {arrow([0, 0], u, 'var(--accent)', 'u', 'u')}
              {arrow([0, 0], v, 'var(--c2)', 'v', 'v')}
            </>
          )}
        </svg>
        <Readouts
          items={
            isMat
              ? [
                  { label: 'M', value: `[[${M[0].join(', ')}], [${M[1].join(', ')}]]` },
                  { label: tx('determinant', 'determinant'), value: step >= 4 ? round(det, 2) : '–', hl: step >= 4 },
                ]
              : [
                  { label: 'u', value: `(${u.join(', ')})` },
                  { label: 'v', value: `(${v.join(', ')})` },
                  { label: 'u · v', value: step >= 1 ? round(d, 2) : '–', hl: step === 1 },
                  { label: tx('shadow of v on u', 'u par v ka saaya'), value: step >= 2 ? round(projLen, 2) : '–', hl: step === 2 },
                ]
          }
        />
      </Stage>
      <Maths
        rows={
          isMat
            ? [
                {
                  label: tx('where (1, 1) goes', '(1, 1) kahan jaata hai'),
                  f: `M·(1, 1) = (${M[0][0]} + ${M[0][1]}, ${M[1][0]} + ${M[1][1]})`,
                  v: `(${round(M[0][0] + M[0][1], 2)}, ${round(M[1][0] + M[1][1], 2)})`,
                },
                { label: 'det', f: `${M[0][0]}·${M[1][1]} − ${M[0][1]}·${M[1][0]}`, v: round(det, 3) },
              ]
            : [
                { label: tx('dot product', 'dot product'), f: `${u[0]}·${v[0]} + ${u[1]}·${v[1]}`, v: round(d, 3) },
                {
                  label: tx('angle between them', 'darmiyani angle'),
                  f: `cos θ = u·v / (|u||v|)`,
                  v: Math.round((Math.acos(Math.max(-1, Math.min(1, d / (nu * (Math.hypot(...v) || 1))))) * 180) / Math.PI) + '°',
                },
                { label: tx('projection length', 'projection ki lambai'), f: 'u·v / |u|', v: round(projLen, 3) },
              ]
        }
      />
      <TryIt
        title={isMat ? tx('Edit the matrix', 'Matrix badlein') : tx('Drag the vectors', 'Vectors drag karein')}
        hint={
          isMat
            ? tx(
                'Make the two columns point the same way (for example a = 1, b = 2, c = 0.5, d = 1) and the square flattens: determinant 0.',
                'Dono columns ek taraf karein (maslan a = 1, b = 2, c = 0.5, d = 1) to square chapta ho jaata hai: determinant 0.'
              )
            : tx(
                'Drag u and v. Make them perpendicular: the dot product hits 0. Point them opposite: it turns negative.',
                'u aur v drag karein. Samkon banayein: dot product 0. Ulti taraf karein: manfi ho jaata hai.'
              )
        }
      >
        {isMat ? (
          [
            [0, 0, 'a'],
            [0, 1, 'b'],
            [1, 0, 'c'],
            [1, 1, 'd'],
          ].map(([i, j, l]) => (
            <Slider
              key={l}
              label={l}
              min={-2}
              max={2}
              step={0.25}
              value={M[i][j]}
              onChange={(val) =>
                setM((old) => {
                  const nm = old.map((r) => [...r]);
                  nm[i][j] = val;
                  return nm;
                })
              }
            />
          ))
        ) : (
          <p className="faint" style={{ margin: 0 }}>
            u · v = {round(d, 2)}
          </p>
        )}
      </TryIt>
    </>
  );
}

export default function Stats({ variant = 'describe', step = 0 }) {
  if (variant === 'describe') return <DescribeView step={step} />;
  if (variant === 'clt') return <CltView step={step} />;
  if (variant === 'bayes') return <BayesView step={step} />;
  if (variant === 'test') return <TestView step={step} />;
  return <LinAlgView step={step} />;
}
