import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { useLang } from '../i18n/LangContext.jsx';
import { COMPLEXITIES, complexity, formatNum, rng, round } from '../lib/math.js';
import { useFrame } from '../lib/useInterval.js';

const VW = 440;
const VH = 330;
const RACE_IDS = ['o1', 'on', 'onlogn', 'on2'];
const LANE_COLORS = { o1: 'var(--c2)', ologn: 'var(--c5)', on: 'var(--c3)', onlogn: 'var(--c4)', on2: 'var(--accent)' };

const CODE = {
  o1: ['def third(arr):', '    return arr[3]      # 1 step'],
  on: ['def biggest(arr):', '    best = arr[0]', '    for x in arr:      # n steps', '        best = max(best, x)'],
  onlogn: ['def merge_sort(arr):', '    # split in half: log n levels', '    # merge each level: n steps', '    # total: n · log n'],
  on2: ['def has_pair(arr):', '    for a in arr:          # n', '        for b in arr:      # × n', '            compare(a, b)'],
};

// The sequence of "operations" each algorithm performs, as frames to animate.
function framesFor(id, n) {
  if (id === 'o1') return [{ cells: [Math.min(3, n - 1)] }];
  if (id === 'on') return Array.from({ length: n }, (_, i) => ({ cells: [i] }));
  if (id === 'on2') {
    const f = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) f.push({ i, j });
    return f;
  }
  // n log n: one sweep over n cells for every level of the merge tree
  const levels = Math.ceil(Math.log2(n));
  const f = [];
  for (let L = 1; L <= levels; L++) for (let i = 0; i < n; i++) f.push({ level: L, cells: [i] });
  return f;
}

function Curves({ ids, n, maxN = 32, x = 30, y = 214, w = 390, h = 100 }) {
  const { tx } = useLang();
  const maxV = Math.max(...ids.map((id) => complexity(id).f(maxN)));
  const px = (v) => x + (v / maxN) * w;
  const py = (v) => y + h - Math.min(1, v / maxV) * h;
  return (
    <g>
      <rect x={x - 10} y={y - 12} width={w + 20} height={h + 30} rx="10" fill="var(--card-2)" stroke="var(--line)" />
      <line x1={x} x2={x + w} y1={y + h} y2={y + h} className="axis" />
      {ids.map((id) => {
        const c = complexity(id);
        const d = Array.from({ length: maxN }, (_, i) => `${i ? 'L' : 'M'}${px(i + 1)},${py(c.f(i + 1))}`).join(' ');
        const nn = Math.min(n, maxN);
        return (
          <g key={id}>
            <motion.path
              d={d}
              fill="none"
              stroke={LANE_COLORS[id]}
              strokeWidth="2.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8 }}
            />
            <circle cx={px(nn)} cy={py(c.f(nn))} r="4.5" fill={LANE_COLORS[id]} stroke="var(--card)" strokeWidth="1.5" />
          </g>
        );
      })}
      <text x={x + w} y={y + h + 13} textAnchor="end" className="lbl">
        {tx('input size n →', 'input size n →')}
      </text>
      <text x={x} y={y - 1} className="lbl">
        {tx('steps ↑', 'qadam ↑')}
      </text>
      {ids.map((id, i) => (
        <text key={id} x={x + 46 + i * 78} y={y - 1} fontSize="10.5" fontWeight="700" style={{ fill: LANE_COLORS[id] }}>
          {complexity(id).label}
        </text>
      ))}
    </g>
  );
}

/* ---------- One algorithm, animated cell by cell ---------- */
function AlgoView({ id, step, n, setN }) {
  const { tx } = useLang();
  const values = useMemo(() => {
    const r = rng(n * 13 + 1);
    return Array.from({ length: n }, () => 1 + Math.floor(r() * 9));
  }, [n]);
  const frames = useMemo(() => framesFor(id, n), [id, n]);
  const [t, setT] = useState(0); // 0..1 progress through the animation
  const [running, setRunning] = useState(false);
  const duration = Math.min(4, Math.max(0.6, frames.length * 0.12));

  // Run the algorithm when the learner reaches the "run it" step.
  useEffect(() => {
    if (step === 1) {
      setT(0);
      setRunning(true);
    } else if (step === 0) {
      setT(0);
      setRunning(false);
    } else {
      setRunning(false);
      setT(1);
    }
  }, [step, n]);

  useFrame((dt) => {
    setT((v) => {
      const nv = Math.min(1, v + dt / duration);
      if (nv >= 1) setRunning(false);
      return nv;
    });
  }, running);

  const shown = Math.floor(t * frames.length);
  const cur = frames[Math.max(0, shown - 1)];
  const ops = shown;
  const f = complexity(id).f;

  const cellW = Math.min(36, 380 / n);
  const x0 = (VW - cellW * n) / 2;

  let body;
  if (id === 'on2') {
    const g = Math.min(15, 170 / n);
    const gx = (VW - g * n) / 2;
    body = (
      <g>
        {values.map((v, i) => (
          <g key={'col' + i}>
            <text x={gx + i * g + g / 2} y={22} textAnchor="middle" fontSize={Math.min(11, g)} className="mono">
              {v}
            </text>
            <text x={gx - 8} y={34 + i * g + g / 2 + 3} textAnchor="end" fontSize={Math.min(11, g)} className="mono">
              {v}
            </text>
          </g>
        ))}
        {values.map((_, i) =>
          values.map((__, j) => {
            const idx = i * n + j;
            const done = idx < shown;
            const on = cur && cur.i === i && cur.j === j && running;
            return (
              <rect
                key={i + '-' + j}
                x={gx + j * g + 1}
                y={30 + i * g + 1}
                width={g - 2}
                height={g - 2}
                rx="2"
                fill={on ? 'var(--ink)' : done ? 'var(--accent)' : 'var(--bg-2)'}
                opacity={done && !on ? 0.75 : 1}
              />
            );
          })
        )}
      </g>
    );
  } else if (id === 'onlogn') {
    const levels = Math.ceil(Math.log2(n));
    const rowH = Math.min(34, 170 / (levels + 1));
    const gap = 4;
    const cw = Math.min(30, 320 / n);
    body = (
      <g>
        {Array.from({ length: levels + 1 }, (_, r) => {
          const chunk = 2 ** r; // row 0: singles; last row: one sorted array
          const groups = Math.ceil(n / chunk);
          // what this row looks like after merging: each chunk sorted
          const merged = [];
          for (let g = 0; g < groups; g++) merged.push(...values.slice(g * chunk, (g + 1) * chunk).sort((p, q) => p - q));
          const rowW = n * cw + (groups - 1) * gap;
          const rx0 = (VW - rowW) / 2;
          return merged.map((v, i) => {
            const g = Math.floor(i / chunk);
            const x = rx0 + i * cw + g * gap;
            const filled = r === 0 || (shown > 0 && cur && (cur.level > r || (cur.level === r && i <= cur.cells[0]))) || t >= 1;
            const on = running && cur && cur.level === r && cur.cells[0] === i;
            const final = r === levels && filled;
            return (
              <g key={r + '-' + i}>
                <rect
                  x={x + 1}
                  y={18 + r * rowH}
                  width={cw - 2}
                  height={rowH - 6}
                  rx="4"
                  fill={on ? 'var(--ink)' : final ? 'var(--accent)' : filled ? 'var(--accent-soft)' : 'var(--bg-2)'}
                  stroke="var(--line-2)"
                />
                {filled && cw > 14 && (
                  <text
                    x={x + cw / 2}
                    y={18 + r * rowH + rowH / 2}
                    textAnchor="middle"
                    fontSize="10"
                    className="mono"
                    style={{ fill: on || final ? 'var(--accent-ink)' : 'var(--ink-2)' }}
                  >
                    {v}
                  </text>
                )}
              </g>
            );
          });
        })}
        <text x={8} y={30} className="lbl">
          {tx('split', 'toota')}
        </text>
        <text x={8} y={18 + levels * rowH + 12} className="lbl">
          {tx('sorted', 'tarteeb')}
        </text>
      </g>
    );
  } else {
    body = (
      <g>
        {values.map((v, i) => {
          const isOn = cur && cur.cells.includes(i) && t > 0;
          const visited = id === 'on' && i < shown;
          const best = id === 'on' && shown > 0 && i === values.slice(0, shown).indexOf(Math.max(...values.slice(0, shown)));
          return (
            <g key={i}>
              <motion.rect
                x={x0 + i * cellW + 2}
                width={cellW - 4}
                rx="6"
                initial={false}
                animate={{ y: isOn ? 64 : 76, height: 48 }}
                fill={isOn ? 'var(--accent)' : visited ? 'var(--accent-soft)' : 'var(--card-2)'}
                stroke={isOn ? 'var(--accent)' : 'var(--line-2)'}
                strokeWidth="1.5"
              />
              <motion.text
                x={x0 + i * cellW + cellW / 2}
                initial={false}
                animate={{ y: isOn ? 93 : 105 }}
                textAnchor="middle"
                fontSize={Math.min(15, cellW * 0.5)}
                fontWeight="700"
                className="mono"
                style={{ fill: isOn ? 'var(--accent-ink)' : 'var(--ink)' }}
              >
                {v}
              </motion.text>
              <text x={x0 + i * cellW + cellW / 2} y={142} textAnchor="middle" fontSize="9" className="lbl">
                {i}
              </text>
              {best && step >= 1 && (
                <text x={x0 + i * cellW + cellW / 2} y={52} textAnchor="middle" fontSize="10" fontWeight="700" style={{ fill: 'var(--accent-text)' }}>
                  max
                </text>
              )}
            </g>
          );
        })}
        {id === 'o1' && (
          <text
            x={x0 + Math.min(3, n - 1) * cellW + cellW / 2}
            y={170}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            style={{ fill: 'var(--accent-text)' }}
          >
            {tx('↑ jump straight to index 3', '↑ seedha index 3 par')}
          </text>
        )}
      </g>
    );
  }

  const doubled = f(n * 2);
  return (
    <>
      <Stage label={`n = ${n}`}>
        <svg
          className="diagram"
          viewBox={`0 0 ${VW} ${VH}`}
          role="img"
          aria-label={tx(`${complexity(id).label} algorithm animation`, `${complexity(id).label} algorithm ki animation`)}
        >
          {body}
          <AnimatePresence mode="wait">
            {step >= 4 ? (
              <motion.g key="curve" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Curves ids={[id]} n={n} />
              </motion.g>
            ) : (
              <motion.g key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <rect x="20" y="202" width="400" height="112" rx="10" fill="var(--card-2)" stroke="var(--line)" />
                {CODE[id].map((line, i) => (
                  <text key={i} x="36" y={228 + i * 21} fontSize="12.5" className="mono" style={{ fill: 'var(--ink)', whiteSpace: 'pre' }} xmlSpace="preserve">
                    {line}
                  </text>
                ))}
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
        <Readouts
          items={[
            { label: tx('steps counted', 'ginay gaye qadam'), value: step >= 1 ? formatNum(ops) : '–', hl: true },
            {
              label: 'formula',
              value: { o1: tx('1 step', '1 qadam'), on: `n = ${n}`, onlogn: `${n} × log₂${n} ≈ ${formatNum(f(n))}`, on2: `${n}² = ${formatNum(f(n))}` }[id],
            },
            ...(step >= 3 ? [{ label: tx(`if n = ${n * 2}`, `agar n = ${n * 2}`), value: `${formatNum(doubled)} (×${round(doubled / f(n), 1)})` }] : []),
          ]}
        />
      </Stage>
      <Maths
        rows={[
          {
            label: tx('steps for this input size', 'is input size ke qadam'),
            f: { o1: 'f(n) = 1', on: `f(n) = n = ${n}`, onlogn: `f(n) = n · ⌈log₂ n⌉ = ${n} · ${Math.ceil(Math.log2(n))}`, on2: `f(n) = n² = ${n} · ${n}` }[id],
            v: formatNum(f(n)),
          },
          { label: tx('growth when n doubles', 'n double hone par barhotri'), f: `f(${n * 2}) / f(${n})`, v: '×' + round(f(n * 2) / f(n), 2) },
        ]}
      />
      <TryIt
        title={tx('Change the input size', 'Input size badlein')}
        hint={tx(
          'Slide n and press Back then Next to re-run. Watch how the number of steps changes compared with n.',
          'n slide karein aur dobara chalane ke liye Back phir Next dabayein. Dekhein qadmon ki tadaad n ke muqablay mein kaise badalti hai.'
        )}
      >
        <Slider label="input size n" min={2} max={16} step={1} value={n} onChange={setN} />
        <div className="btn-row">
          <button
            className="btn sm"
            onClick={() => {
              setT(0);
              setRunning(true);
            }}
          >
            {tx('Run again', 'Dobara chalayein')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- Intro: compare step counts ---------- */
function IntroView({ step, n, setN }) {
  const { tx } = useLang();
  const ids = ['on', 'o1', 'onlogn', 'on2'].slice(0, Math.min(4, step + 1));
  const maxV = Math.max(...ids.map((id) => complexity(id).f(n)));
  const order = ['o1', 'on', 'onlogn', 'on2'].filter((id) => ids.includes(id));
  return (
    <>
      <Stage label={`n = ${n}`}>
        <svg
          className="diagram"
          viewBox={`0 0 ${VW} ${VH}`}
          role="img"
          aria-label={tx('Step counts for several algorithms', 'Kai algorithms ke qadmon ki ginti')}
        >
          {order.map((id, i) => {
            const v = complexity(id).f(n);
            const w = Math.max(4, (v / maxV) * 260);
            const y = 24 + i * 44;
            return (
              <motion.g key={id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <text x="20" y={y + 20} fontSize="13" fontWeight="700" className="mono" style={{ fill: LANE_COLORS[id] }}>
                  {complexity(id).label}
                </text>
                <rect x="110" y={y + 2} width="260" height="26" rx="8" fill="var(--bg-2)" />
                <motion.rect
                  x="110"
                  y={y + 2}
                  height="26"
                  rx="8"
                  fill={LANE_COLORS[id]}
                  initial={{ width: 0 }}
                  animate={{ width: w }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />
                <text x={110 + Math.min(w, 260) + 8} y={y + 20} fontSize="12" className="mono" style={{ fill: 'var(--ink)' }}>
                  {formatNum(v)}
                </text>
              </motion.g>
            );
          })}
          {step >= 4 ? <Curves ids={['o1', 'on', 'onlogn', 'on2']} n={n} /> : null}
        </svg>
        <Readouts
          items={[
            { label: 'n', value: n, hl: true },
            ...order.map((id) => ({ label: complexity(id).label + tx(' steps', ' qadam'), value: formatNum(complexity(id).f(n)) })),
          ]}
        />
      </Stage>
      <Maths
        rows={order.map((id) => ({
          label: complexity(id).label,
          f: {
            o1: '1',
            on: `n = ${n}`,
            onlogn: `n·⌈log₂ n⌉ = ${n}·${Math.max(1, Math.ceil(Math.log2(Math.max(n, 2))))}`,
            on2: `n² = ${n}²`,
            ologn: `⌈log₂ n⌉`,
          }[id],
          v: formatNum(complexity(id).f(n)),
        }))}
      />
      <TryIt
        title={tx('Grow the input', 'Input barhayein')}
        hint={tx(
          'Slide n from small to large. At n = 4 everything looks similar. At n = 64 the n² bar runs away from the rest.',
          'n ko chhotay se baray tak slide karein. n = 4 par sab milta julta lagta hai. n = 64 par n² ka bar sab se aagay bhaag jaata hai.'
        )}
      >
        <Slider label="input size n" min={1} max={64} step={1} value={n} onChange={setN} />
      </TryIt>
    </>
  );
}

/* ---------- The race ---------- */
const SPEED = 2000; // simulated computer: steps per second
const RACE_CAP = 8; // seconds before we call it

function RaceView({ step, n, setN }) {
  const { tx } = useLang();
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [bet, setBet] = useState(null);
  const [hoverLane, setHoverLane] = useState(null);
  const finishOrder = [...RACE_IDS].sort((a, b) => complexity(a).f(n) - complexity(b).f(n));
  const lastId = finishOrder[finishOrder.length - 1];
  const raceOver = !running && time > 0;

  useEffect(() => {
    setTime(0);
    setRunning(step >= 1);
  }, [step, n]);

  useFrame((dt) => {
    setTime((t) => {
      const nt = t + dt;
      if (nt >= RACE_CAP || RACE_IDS.every((id) => complexity(id).f(n) / SPEED <= nt)) setRunning(false);
      return Math.min(nt, RACE_CAP);
    });
  }, running);

  return (
    <>
      <Stage label={tx(`n = ${n} · computer does ${formatNum(SPEED)} steps/sec`, `n = ${n} · computer ${formatNum(SPEED)} qadam fi second karta hai`)}>
        <svg className="diagram" viewBox={`0 0 ${VW} ${VH - 30}`} role="img" aria-label={tx('Four algorithms racing', 'Chaar algorithms ki daur')}>
          {RACE_IDS.map((id, i) => {
            const need = complexity(id).f(n);
            const finish = need / SPEED;
            const p = Math.min(1, time / finish);
            const y = 40 + i * 62;
            const done = p >= 1;
            const hl = step === 3 && id === 'on2';
            return (
              <g
                key={id}
                opacity={step === 3 && !hl ? 0.45 : 1}
                style={{ cursor: 'pointer' }}
                onClick={() => setBet(id)}
                onPointerEnter={() => setHoverLane(id)}
                onPointerLeave={() => setHoverLane(null)}
              >
                <rect
                  x="6"
                  y={y - 28}
                  width="428"
                  height="56"
                  rx="10"
                  fill={bet === id ? 'var(--accent-soft)' : hoverLane === id ? 'var(--bg-2)' : 'transparent'}
                />
                <text x="20" y={y - 8} fontSize="13" fontWeight="700" className="mono" style={{ fill: LANE_COLORS[id] }}>
                  {complexity(id).label}
                  {bet === id ? tx('  ← your bet', '  ← aap ki shart') : ''}
                </text>
                <text x="420" y={y - 8} fontSize="11" textAnchor="end" className="mono" style={{ fill: 'var(--ink-2)' }}>
                  {formatNum(need)} {tx('steps', 'qadam')}{' '}
                  {done ? `· ${finish < 0.01 ? '<0.01' : round(finish, 2)}s ✓` : step >= 1 ? `· ${Math.floor(p * 100)}%` : ''}
                </text>
                {/* isometric lane */}
                <path d={`M20,${y} h400 l-10,14 h-400 z`} fill="var(--bg-2)" stroke="var(--line)" />
                <motion.path d={`M20,${y} h${Math.max(0.01, p * 400)} l-10,14 h-${Math.max(0.01, p * 400)} z`} fill={LANE_COLORS[id]} initial={false} />
                <path d={`M10,${y + 14} h400 v6 h-400 z`} fill="var(--line)" />
                <motion.g initial={false} animate={{ x: p * 390 }} transition={{ duration: 0 }}>
                  <circle cx="20" cy={y + 7} r="9" fill="var(--card)" stroke={LANE_COLORS[id]} strokeWidth="3" />
                </motion.g>
              </g>
            );
          })}
          <line x1="410" x2="410" y1="26" y2="270" stroke="var(--ink)" strokeDasharray="4 4" strokeWidth="1.5" />
          <text x="406" y="290" textAnchor="end" className="lbl">
            {tx('finish', 'finish')}
          </text>
          <text x="20" y="290" className="lbl mono">
            t = {round(time, 2)}s
          </text>
        </svg>
        <Readouts
          items={[
            { label: 'n', value: n, hl: true },
            { label: tx('n² needs', 'n² ko chahiye'), value: `${round(complexity('on2').f(n) / SPEED, 2)}s` },
            { label: tx('n log n needs', 'n log n ko chahiye'), value: `${round(complexity('onlogn').f(n) / SPEED, 3)}s` },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('time = steps ÷ speed', 'waqt = qadam ÷ raftaar'), f: `t = f(n) / ${SPEED}` },
          ...RACE_IDS.map((id) => ({
            f: `${complexity(id).label}: ${formatNum(complexity(id).f(n))} / ${SPEED}`,
            v: `${round(complexity(id).f(n) / SPEED, 3)} s`,
          })),
        ]}
      />
      <TryIt
        title={tx('Bet on the slowest, then race', 'Sab se susst par shart lagayein, phir daur')}
        hint={tx(
          'Click the lane you think will finish LAST, set n, and restart. Try n = 10, then n = 1000. With tiny inputs every algorithm finishes in a blink; with big inputs one is left far behind.',
          'Jis lane ke baare mein lagta hai woh AAKHIR mein aayegi us par click karein, n set karein aur dobara shuru karein. n = 10 phir n = 1000 try karein. Chhotay input par sab palak jhapakte khatam; baray input par ek bohat peechay reh jaata hai.'
        )}
      >
        {bet && raceOver && (
          <div className={'feedback ' + (bet === lastId ? 'right' : 'wrong')} style={{ marginTop: 0, marginBottom: 10 }}>
            <strong>
              {bet === lastId
                ? tx(`Good call: ${complexity(bet).label} came last.`, `Sahi andaza: ${complexity(bet).label} aakhir mein aaya.`)
                : tx(
                    `${complexity(bet).label} wasn’t last. ${complexity(lastId).label} was slowest.`,
                    `${complexity(bet).label} aakhir mein nahi aaya. ${complexity(lastId).label} sab se susst tha.`
                  )}
            </strong>
          </div>
        )}
        <Slider label="input size n" min={10} max={1000} step={10} value={n} onChange={setN} />
        <div className="btn-row">
          <button
            className="btn sm primary"
            onClick={() => {
              setTime(0);
              setRunning(true);
            }}
          >
            {tx('Restart race', 'Daur dobara shuru')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

export default function BigO({ variant = 'intro', step = 0 }) {
  const [n, setN] = useState(variant === 'race' ? 100 : variant === 'intro' ? 16 : 8);
  if (variant === 'intro') return <IntroView step={step} n={n} setN={setN} />;
  if (variant === 'race') return <RaceView step={step} n={n} setN={setN} />;
  return <AlgoView id={variant} step={step} n={n} setN={setN} />;
}

export { COMPLEXITIES };
