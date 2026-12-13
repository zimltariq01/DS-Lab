import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { useLang } from '../i18n/LangContext.jsx';
import LossChart from '../components/LossChart.jsx';
import { accuracy, cloneNet, forward, makeNet, netLoss, neuron, round, sigmoid, trainStep, xorData } from '../lib/math.js';
import { SvgTip } from '../components/Plot.jsx';
import { useFrame } from '../lib/useInterval.js';

const VW = 440;
const VH = 330;

const wColor = (w) => (w >= 0 ? 'var(--accent)' : 'var(--c2)');
const wWidth = (w) => 1 + Math.min(Math.abs(w), 3) * 2.2;

function Node({ x, y, r = 24, label, value, fill = 'var(--card)', lit = 0, sub }) {
  return (
    <g>
      <ellipse cx={x} cy={y + r * 0.75} rx={r * 0.9} ry={r * 0.28} fill="black" opacity="0.1" />
      <circle cx={x} cy={y} r={r} fill={fill} stroke="var(--ink)" strokeWidth="2" />
      <motion.circle cx={x} cy={y} r={r - 4} fill="var(--accent)" initial={false} animate={{ opacity: lit * 0.85 }} transition={{ duration: 0.4 }} />
      {label != null && (
        <text
          x={x}
          y={y + (value != null ? -3 : 4)}
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          style={{ fill: lit > 0.55 ? 'var(--accent-ink)' : 'var(--ink)' }}
        >
          {label}
        </text>
      )}
      {value != null && (
        <text x={x} y={y + 12} textAnchor="middle" fontSize="11" className="mono" style={{ fill: lit > 0.55 ? 'var(--accent-ink)' : 'var(--ink-2)' }}>
          {value}
        </text>
      )}
      {sub && (
        <text x={x} y={y + r + 18} textAnchor="middle" fontSize="11" className="lbl">
          {sub}
        </text>
      )}
    </g>
  );
}

function Edge({ a, b, w, dim, label, pulse, pulseKey, at = 0.5 }) {
  const lx = a[0] + (b[0] - a[0]) * at;
  const ly = a[1] + (b[1] - a[1]) * at;
  return (
    <g>
      <motion.line
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke={wColor(w)}
        initial={false}
        animate={{ strokeWidth: wWidth(w), opacity: dim ? 0.15 : 0.85 }}
        strokeLinecap="round"
      />
      {label != null && (
        <g opacity={dim ? 0.3 : 1}>
          <rect
            x={lx - String(label).length * 3.6 - 6}
            y={ly - 11}
            width={String(label).length * 7.2 + 12}
            height="21"
            rx="10"
            fill="var(--card)"
            stroke={wColor(w)}
            strokeWidth="1.5"
          />
          <text x={lx} y={ly + 4} textAnchor="middle" fontSize="11.5" className="mono" fontWeight="600" style={{ fill: wColor(w) }}>
            {label}
          </text>
        </g>
      )}
      {pulse && (
        <motion.circle
          key={pulseKey}
          r="5"
          fill="var(--ink)"
          initial={{ cx: a[0], cy: a[1], opacity: 1 }}
          animate={{ cx: b[0], cy: b[1], opacity: [1, 1, 0] }}
          transition={{ duration: 0.9, ease: 'easeInOut', repeat: Infinity, repeatDelay: 0.5 }}
        />
      )}
    </g>
  );
}

/* ---------- 1. A single neuron ---------- */
function NeuronView({ step }) {
  const { tx } = useLang();
  const [x, setX] = useState([1.0, 0.5]);
  const [w, setW] = useState([0.8, -1.2]);
  const [b, setB] = useState(0.3);
  const n = neuron(x, w, b);
  const I = [
    [70, 95],
    [70, 235],
  ];
  const N = [250, 165];
  const O = [390, 165];
  return (
    <>
      <Stage label={tx('one neuron', 'ek neuron')}>
        <svg className="diagram" viewBox={`0 0 ${VW} ${VH}`} role="img" aria-label={tx('A single neuron with two inputs', 'Do inputs wala ek neuron')}>
          {I.map((p, i) => (
            <Edge
              key={i}
              a={p}
              b={N}
              w={step >= 1 ? w[i] : 0.2}
              label={step >= 2 ? `${x[i]}×${w[i]} = ${round(n.products[i], 2)}` : step >= 1 ? `w${i + 1} = ${w[i]}` : null}
              pulse={step === 2}
              pulseKey={'p' + i}
              at={0.42}
            />
          ))}
          <Edge a={N} b={O} w={1} dim={step < 5} pulse={step === 5} pulseKey="po" />
          {I.map((p, i) => (
            <Node key={i} x={p[0]} y={p[1]} label={`x${i + 1}`} value={x[i]} lit={Math.min(1, Math.abs(x[i]) / 2)} sub="input" />
          ))}
          <Node
            x={N[0]}
            y={N[1]}
            r={36}
            label={step >= 3 ? 'Σ + b' : 'neuron'}
            value={step >= 3 ? `z=${round(n.z, 2)}` : null}
            lit={step >= 3 ? 0.25 : 0}
            sub={step >= 3 ? `bias b = ${b}` : ''}
          />
          <Node x={O[0]} y={O[1]} label="out" value={step >= 5 ? round(n.out, 2) : '?'} lit={step >= 5 ? n.out : 0} sub="output" />

          <AnimatePresence>
            {step >= 4 && (
              <motion.g key="sig" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <g transform="translate(290, 22)">
                  <rect width="136" height="86" rx="10" fill="var(--card)" stroke="var(--line)" />
                  <text x="10" y="16" fontSize="10.5" fontWeight="700">
                    sigmoid(z)
                  </text>
                  <path
                    d={Array.from({ length: 41 }, (_, i) => {
                      const zz = -6 + (i * 12) / 40;
                      return `${i ? 'L' : 'M'}${10 + (i * 116) / 40},${76 - sigmoid(zz) * 50}`;
                    }).join(' ')}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                  />
                  <line x1="10" x2="126" y1="76" y2="76" stroke="var(--line-2)" />
                  <motion.circle
                    r="5"
                    fill="var(--ink)"
                    initial={false}
                    animate={{ cx: 10 + ((Math.max(-6, Math.min(6, n.z)) + 6) / 12) * 116, cy: 76 - n.out * 50 }}
                  />
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
        <Readouts
          items={[
            { label: tx('weighted sum', 'weighted sum'), value: step >= 3 ? `${round(n.products[0] + n.products[1], 2)} + ${b}` : '–' },
            { label: 'z', value: step >= 3 ? round(n.z, 2) : '–' },
            { label: 'output', value: step >= 5 ? round(n.out, 3) : '–', hl: true },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('weighted sum plus bias', 'weighted sum jama bias'), f: 'z = w1·x1 + w2·x2 + b' },
          { f: `z = ${w[0]}·${x[0]} + ${w[1]}·${x[1]} + ${b}`, v: round(n.z, 3) },
          { label: 'sigmoid', f: `σ(z) = 1 / (1 + e^(−${round(n.z, 3)}))`, v: round(n.out, 3) },
        ]}
      />
      <TryIt
        title={tx('Turn the knobs on one neuron', 'Ek neuron ke knobs ghumaayein')}
        hint={tx(
          'Push w2 above zero and watch the output climb. A big negative bias can switch the neuron off whatever the inputs say.',
          'w2 ko zero se upar le jayen aur output barhta dekhein. Bara negative bias neuron ko band kar sakta hai, inputs kuch bhi kahein.'
        )}
      >
        <Slider label="input x1" min={-2} max={2} step={0.1} value={x[0]} onChange={(v) => setX([v, x[1]])} />
        <Slider label="input x2" min={-2} max={2} step={0.1} value={x[1]} onChange={(v) => setX([x[0], v])} />
        <Slider label="weight w1" min={-3} max={3} step={0.1} value={w[0]} onChange={(v) => setW([v, w[1]])} />
        <Slider label="weight w2" min={-3} max={3} step={0.1} value={w[1]} onChange={(v) => setW([w[0], v])} />
        <Slider label="bias b" min={-3} max={3} step={0.1} value={b} onChange={setB} />
      </TryIt>
    </>
  );
}

/* ---------- Layout for a small 2 → H → 1 network ---------- */
function layout(H, x0 = 60, x1 = 220, x2 = 380, top = 40, bottom = 290) {
  const ins = [
    [x0, 110],
    [x0, 220],
  ];
  const hid = Array.from({ length: H }, (_, j) => [x1, top + ((j + 0.5) * (bottom - top)) / H]);
  return { ins, hid, out: [x2, 165] };
}

function NetDiagram({ net, x, step, mode, sel, onSelect }) {
  const { tx } = useLang();
  const [hover, setHover] = useState(null);
  const L = layout(net.hidden);
  const f = forward(net, x);
  const showHidden = mode !== 'forward' || step >= 2;
  const showOut = mode !== 'forward' || step >= 4;
  const isSel = (l, j, k) => sel && sel.l === l && sel.j === j && (l === 2 || sel.k === k);
  const clickable = mode === 'weights';
  const hit = (a, b, l, j, k) =>
    clickable && (
      <line
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke="transparent"
        strokeWidth="16"
        style={{ cursor: 'pointer' }}
        onClick={() => onSelect({ l, j, k })}
        onPointerEnter={() => setHover({ edge: { l, j, k }, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] })}
        onPointerLeave={() => setHover(null)}
      />
    );
  let tip = null;
  if (hover?.node) {
    const { kind, i } = hover.node;
    if (kind === 'in') tip = { at: L.ins[i], lines: [`input x${i + 1}`, tx(`value = ${round(x[i], 2)}`, `qeemat = ${round(x[i], 2)}`)] };
    if (kind === 'hid')
      tip = {
        at: L.hid[i],
        lines: [
          `hidden h${i + 1}`,
          `z = ${round(net.W1[i][0], 2)}·x1 + ${round(net.W1[i][1], 2)}·x2 + ${round(net.b1[i], 2)}`,
          `  = ${round(f.z1[i], 3)}`,
          `tanh(z) = ${round(f.h[i], 3)}`,
        ],
      };
    if (kind === 'out') tip = { at: L.out, lines: ['output ŷ', `z = Σ wᵢ·hᵢ + b = ${round(f.z2, 3)}`, `sigmoid(z) = ${round(f.y, 3)}`] };
  } else if (hover?.edge) {
    const { l, j, k } = hover.edge;
    const w = l === 1 ? net.W1[j][k] : net.W2[j];
    tip = {
      at: hover.at,
      lines: [l === 1 ? `x${k + 1} → h${j + 1}` : `h${j + 1} → ŷ`, `weight = ${round(w, 3)}`, tx('click to select', 'chunne ke liye click')],
    };
  }
  const nodeHover = (kind, i) => ({
    onPointerEnter: () => setHover({ node: { kind, i } }),
    onPointerLeave: () => setHover(null),
    style: { cursor: 'help' },
  });
  return (
    <svg
      className="diagram"
      viewBox={`0 0 ${VW} ${VH}`}
      role="img"
      aria-label={tx('A small neural network: 2 inputs, 3 hidden neurons, 1 output', 'Chhota neural network: 2 inputs, 3 hidden neurons, 1 output')}
    >
      {L.hid.map((h, j) =>
        L.ins.map((i, k) => {
          const w = net.W1[j][k];
          const dim = (mode === 'weights' && step === 1 && w < 0) || (mode === 'weights' && step === 2 && w >= 0);
          return (
            <g key={`a${j}${k}`}>
              {isSel(1, j, k) && (
                <line x1={i[0]} y1={i[1]} x2={h[0]} y2={h[1]} stroke="var(--ink)" strokeWidth={wWidth(w) + 6} opacity="0.18" strokeLinecap="round" />
              )}
              <Edge
                a={i}
                b={h}
                w={w}
                dim={dim}
                pulse={mode === 'forward' && step === 1}
                pulseKey={`pa${j}${k}`}
                label={isSel(1, j, k) ? round(w, 2) : null}
                at={0.6}
              />
              {hit(i, h, 1, j, k)}
            </g>
          );
        })
      )}
      {L.hid.map((h, j) => {
        const w = net.W2[j];
        const dim = (mode === 'weights' && step === 1 && w < 0) || (mode === 'weights' && step === 2 && w >= 0) || (mode === 'forward' && step < 3);
        const label = (mode === 'weights' && step === 3) || isSel(2, j) ? round(w, 2) : null;
        return (
          <g key={'b' + j}>
            {isSel(2, j) && (
              <line x1={h[0]} y1={h[1]} x2={L.out[0]} y2={L.out[1]} stroke="var(--ink)" strokeWidth={wWidth(w) + 6} opacity="0.18" strokeLinecap="round" />
            )}
            <Edge a={h} b={L.out} w={w} dim={dim} label={label} pulse={mode === 'forward' && step === 3} pulseKey={'pb' + j} />
            {hit(h, L.out, 2, j)}
          </g>
        );
      })}
      {L.ins.map((p, i) => (
        <g key={'i' + i} {...nodeHover('in', i)}>
          <Node
            x={p[0]}
            y={p[1]}
            label={`x${i + 1}`}
            value={round(x[i], 1)}
            lit={mode === 'forward' ? Math.min(1, Math.abs(x[i])) : 0}
            sub={i === 1 ? 'inputs' : ''}
          />
        </g>
      ))}
      {L.hid.map((p, j) => (
        <g key={'h' + j} {...nodeHover('hid', j)}>
          <Node
            x={p[0]}
            y={p[1]}
            r={21}
            label={`h${j + 1}`}
            value={showHidden && mode === 'forward' ? round(f.h[j], 2) : null}
            lit={showHidden && mode === 'forward' ? Math.abs(f.h[j]) : 0}
            sub={j === net.hidden - 1 ? 'hidden' : ''}
          />
        </g>
      ))}
      <g {...nodeHover('out', 0)}>
        <Node x={L.out[0]} y={L.out[1]} r={28} label="ŷ" value={showOut ? round(f.y, 2) : '?'} lit={showOut ? f.y : 0} sub="output" />
      </g>
      {tip && <SvgTip x={tip.at[0]} y={tip.at[1]} lines={tip.lines} w={VW} />}
    </svg>
  );
}

/* ---------- 2. Weights and 3. Forward pass ---------- */
function NetView({ step, mode }) {
  const { tx } = useLang();
  const [seed, setSeed] = useState(11);
  const [net, setNet] = useState(() => makeNet(3, 11));
  const [sel, setSel] = useState({ l: 2, j: 0 });
  const [x, setX] = useState([0.8, -0.4]);
  const getW = (sl) => (sl.l === 1 ? net.W1[sl.j][sl.k] : net.W2[sl.j]);
  const setW = (v) =>
    setNet((n) => {
      const c = cloneNet(n);
      if (sel.l === 1) c.W1[sel.j][sel.k] = v;
      else c.W2[sel.j] = v;
      return c;
    });
  const f = forward(net, x);
  const selName = sel.l === 1 ? `x${sel.k + 1} → h${sel.j + 1}` : `h${sel.j + 1} → ŷ`;
  const items =
    mode === 'weights'
      ? [
          { label: tx('positive weights', 'positive weights'), value: [...net.W1.flat(), ...net.W2].filter((w) => w >= 0).length },
          { label: tx('negative weights', 'negative weights'), value: [...net.W1.flat(), ...net.W2].filter((w) => w < 0).length },
          { label: 'output ŷ', value: round(f.y, 3), hl: true },
        ]
      : [
          { label: 'hidden (tanh)', value: step >= 2 ? f.h.map((v) => round(v, 2)).join(', ') : '–' },
          { label: 'output z', value: step >= 4 ? round(f.z2, 2) : '–' },
          { label: 'ŷ = sigmoid(z)', value: step >= 4 ? round(f.y, 3) : '–', hl: true },
        ];
  return (
    <>
      <Stage
        label={
          mode === 'weights'
            ? tx('click any line to pick a weight · hover a neuron', 'weight chunne ke liye line par click · neuron par mouse')
            : tx('hover a neuron to see its maths', 'hisaab dekhne ke liye neuron par mouse le jayen')
        }
      >
        <NetDiagram net={net} x={x} step={step} mode={mode} sel={mode === 'weights' ? sel : null} onSelect={setSel} />
        <Readouts items={items} />
      </Stage>
      <Maths
        rows={[
          ...net.W1.map((r, j) => ({
            label: j === 0 ? tx('hidden layer: hⱼ = tanh(wⱼ1·x1 + wⱼ2·x2 + bⱼ)', 'hidden layer: hⱼ = tanh(wⱼ1·x1 + wⱼ2·x2 + bⱼ)') : undefined,
            f: `h${j + 1} = tanh(${round(r[0], 2)}·${round(x[0], 2)} + ${round(r[1], 2)}·${round(x[1], 2)} + ${round(net.b1[j], 2)})`,
            v: round(f.h[j], 3),
          })),
          {
            label: tx('output: ŷ = σ(Σ vⱼ·hⱼ + b)', 'output: ŷ = σ(Σ vⱼ·hⱼ + b)'),
            f: `σ(${net.W2.map((w, j) => `${round(w, 2)}·${round(f.h[j], 2)}`).join(' + ')} + ${round(net.b2, 2)})`,
            v: round(f.y, 3),
          },
        ]}
      />
      {mode === 'weights' ? (
        <TryIt
          title={tx('Pick a weight, then turn it', 'Weight chunein, phir ghumaayein')}
          hint={tx(
            'Click any line in the network to select that weight, then drag the slider. Flip its sign and watch the colour and the output change.',
            'Network ki kisi line par click kar ke woh weight chunein, phir slider drag karein. Sign ulat dein aur rang aur output badalta dekhein.'
          )}
        >
          <Slider label={`weight ${selName}`} min={-3} max={3} step={0.05} value={getW(sel)} onChange={setW} format={(v) => v.toFixed(2)} />
          <div className="btn-row">
            <button
              className="btn sm"
              onClick={() => {
                const sd = seed + 1;
                setSeed(sd);
                setNet(makeNet(3, sd));
              }}
            >
              {tx('Shuffle weights', 'Weights shuffle karein')}
            </button>
          </div>
        </TryIt>
      ) : (
        <TryIt
          title={tx('Feed in your own inputs', 'Apne inputs daalein')}
          hint={tx(
            'Change the inputs and the whole network recomputes. Hidden nodes glow brighter the stronger they fire. Hover any neuron to see its calculation.',
            'Inputs badlein to poora network dobara hisaab karta hai. Jo hidden node zyada fire kare woh zyada chamakta hai. Kisi neuron par mouse le jayen to us ka hisaab dikhega.'
          )}
        >
          <Slider label="input x1" min={-1} max={1} step={0.05} value={x[0]} onChange={(v) => setX([v, x[1]])} format={(v) => v.toFixed(2)} />
          <Slider label="input x2" min={-1} max={1} step={0.05} value={x[1]} onChange={(v) => setX([x[0], v])} format={(v) => v.toFixed(2)} />
        </TryIt>
      )}
    </>
  );
}

/* ---------- 4. Loss ---------- */
const LOSS_DATA = [
  { x: 1, t: 2.1 },
  { x: 2, t: 3.9 },
  { x: 3, t: 6.2 },
];
const lossAt = (w) => LOSS_DATA.reduce((s, d) => s + (w * d.x - d.t) ** 2, 0) / LOSS_DATA.length;
const W_GRID = Array.from({ length: 41 }, (_, i) => round(i * 0.1, 1)); // 0 .. 4

function LossView({ step }) {
  const { tx } = useLang();
  const [w, setW] = useState(0.8);
  const losses = W_GRID.map(lossAt);
  const examples = step === 0 || step === 1 ? LOSS_DATA.slice(0, 1) : LOSS_DATA;
  const maxV = 13;
  const bx = (i) => 70 + i * 120;
  const by = (v) => 270 - (v / maxV) * 220;
  return (
    <>
      <Stage label="model: ŷ = w · x">
        <svg
          className="diagram"
          viewBox={`0 0 ${VW} ${VH - 20}`}
          role="img"
          aria-label={tx('Bars: predictions against targets', 'Bars: predictions aur targets ka muqabla')}
        >
          <line x1="40" x2="420" y1="270" y2="270" className="axis" strokeWidth="1.5" />
          {examples.map((d, i) => {
            const y = w * d.x;
            const err = y - d.t;
            return (
              <g key={i}>
                <rect x={bx(i)} y={by(d.t)} width="38" height={270 - by(d.t)} rx="6" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 4" />
                <motion.rect
                  x={bx(i) + 44}
                  width="38"
                  rx="6"
                  fill="var(--accent)"
                  initial={false}
                  animate={{ y: by(y), height: Math.max(0, 270 - by(y)) }}
                  transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                />
                <text x={bx(i) + 19} y="288" textAnchor="middle" fontSize="11" className="lbl">
                  target {d.t}
                </text>
                <text x={bx(i) + 63} y="288" textAnchor="middle" fontSize="11" className="lbl">
                  ŷ {round(y, 1)}
                </text>
                <text x={bx(i) + 41} y="304" textAnchor="middle" fontSize="10.5" className="lbl">
                  x = {d.x}
                </text>
                {step >= 1 && (
                  <g>
                    <line x1={bx(i) + 41} x2={bx(i) + 41} y1={by(d.t)} y2={by(y)} stroke="var(--ink)" strokeWidth="2.5" />
                    <text
                      x={bx(i) + 41}
                      y={Math.min(by(d.t), by(y)) - 8}
                      textAnchor="middle"
                      fontSize="11.5"
                      className="mono"
                      fontWeight="700"
                      style={{ fill: 'var(--ink)' }}
                    >
                      {step >= 2 ? `err² ${round(err * err, 2)}` : `err ${round(err, 2)}`}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        <Readouts
          items={[
            { label: 'weight w', value: round(w, 2) },
            { label: tx('loss (mean err²)', 'loss (err² ka mean)'), value: step >= 2 ? round(lossAt(w), 3) : '–', hl: true },
            {
              label: tx('best w', 'behtareen w'),
              value: step >= 4 ? round(LOSS_DATA.reduce((s, d) => s + d.x * d.t, 0) / LOSS_DATA.reduce((s, d) => s + d.x * d.x, 0), 2) : '?',
            },
          ]}
        />
        <AnimatePresence>
          {step >= 3 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <LossChart xs={W_GRID} ys={losses} marker={{ x: round(w, 1), y: lossAt(round(w, 1)) }} xLabel="weight w" yLabel="loss" height={170} />
            </motion.div>
          )}
        </AnimatePresence>
      </Stage>
      <Maths
        rows={[
          { label: tx('mean squared error', 'mean squared error'), f: 'L(w) = (1/n) Σ (w·xᵢ − tᵢ)²' },
          { f: `(${LOSS_DATA.map((d) => `(${round(w, 2)}·${d.x} − ${d.t})²`).join(' + ')}) / ${LOSS_DATA.length}`, v: round(lossAt(w), 3) },
          {
            label: tx('slope of the loss curve', 'loss curve ka slope'),
            f: 'dL/dw = (2/n) Σ xᵢ(w·xᵢ − tᵢ)',
            v: round((2 / LOSS_DATA.length) * LOSS_DATA.reduce((t, d) => t + d.x * (w * d.x - d.t), 0), 3),
          },
        ]}
      />
      <TryIt
        title={tx('Slide the weight, chase the low point', 'Weight slide karein, sab se neechay point ka peecha karein')}
        hint={tx(
          'The bars show predictions against targets. From step 4, the dot on the loss curve follows your weight. Find the bottom of the bowl.',
          'Bars predictions ko targets ke muqablay mein dikhate hain. Step 4 se loss curve par dot aap ke weight ke saath chalta hai. Katori ki tah dhoondein.'
        )}
      >
        <Slider label="weight w" min={0} max={4} step={0.1} value={w} onChange={setW} format={(v) => v.toFixed(1)} />
      </TryIt>
    </>
  );
}

/* ---------- 5. Training ---------- */
const XOR = xorData(5);
const GRID = 22;

function TrainView({ step }) {
  const { tx } = useLang();
  const [lr, setLr] = useState(1);
  const [seed, setSeed] = useState(4);
  const [net, setNet] = useState(() => makeNet(4, 4));
  const [epoch, setEpoch] = useState(0);
  const [hist, setHist] = useState(() => [{ e: 0, l: round(netLoss(makeNet(4, 4), XOR), 4) }]);
  const [running, setRunning] = useState(false);
  const MAX = 800;

  const restart = (sd = seed) => {
    const n = makeNet(4, sd);
    setNet(n);
    setEpoch(0);
    setHist([{ e: 0, l: round(netLoss(n, XOR), 4) }]);
    setRunning(false);
  };

  // Step 3: take exactly a few nudges so you can see one update.
  useEffect(() => {
    if (step === 3 && epoch === 0) {
      let n = net;
      for (let i = 0; i < 10; i++) n = trainStep(n, XOR, lr);
      setNet(n);
      setEpoch(10);
      setHist((h) => [...h, { e: 10, l: round(netLoss(n, XOR), 4) }]);
    }
    if (step >= 4 && epoch < MAX) setRunning(true);
    if (step < 3) restart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useFrame(() => {
    let n = net;
    for (let i = 0; i < 2; i++) n = trainStep(n, XOR, lr);
    const e = epoch + 2;
    setNet(n);
    setEpoch(e);
    if (e % 10 < 2) setHist((h) => [...h, { e, l: round(netLoss(n, XOR), 4) }]);
    if (e >= MAX) setRunning(false);
  }, running);

  const loss = netLoss(net, XOR);
  const acc = accuracy(net, XOR);
  const S = 280;
  const ox = 20;
  const oy = 20;
  const px = (v) => ox + ((v + 1) / 2) * S;
  const py = (v) => oy + ((1 - v) / 2) * S;
  const cells = [];
  for (let i = 0; i < GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const x = -1 + ((i + 0.5) * 2) / GRID;
      const y = -1 + ((j + 0.5) * 2) / GRID;
      const p = forward(net, [x, y]).y;
      cells.push(
        <rect
          key={i + '-' + j}
          x={ox + (i * S) / GRID}
          y={oy + S - ((j + 1) * S) / GRID}
          width={S / GRID + 0.5}
          height={S / GRID + 0.5}
          fill={p > 0.5 ? 'var(--c1)' : 'var(--c2)'}
          opacity={Math.abs(p - 0.5) * 0.75}
        />
      );
    }
  }
  const L = layout(4, 340, 380, 420, 70, 250);
  return (
    <>
      <Stage label={`epoch ${epoch}`}>
        <svg
          className="diagram"
          viewBox={`0 0 ${VW} ${VH}`}
          role="img"
          aria-label={tx('Decision map of the network while it trains', 'Training ke dauran network ka decision map')}
        >
          <rect x={ox} y={oy} width={S} height={S} rx="10" fill="var(--card-2)" stroke="var(--line)" />
          <g style={{ clipPath: 'inset(0 round 10px)' }}>{cells}</g>
          {XOR.map((d, i) => (
            <circle key={i} cx={px(d.x[0])} cy={py(d.x[1])} r="5.5" fill={d.t ? 'var(--c1)' : 'var(--c2)'} stroke="var(--card)" strokeWidth="2" />
          ))}
          {/* mini network with live weights */}
          {L.hid.map((h, j) => (
            <g key={j}>
              {[0, 1].map((k) => (
                <line
                  key={k}
                  x1={340}
                  y1={k ? 200 : 130}
                  x2={h[0]}
                  y2={h[1]}
                  stroke={wColor(net.W1[j][k])}
                  strokeWidth={Math.min(5, 0.6 + Math.abs(net.W1[j][k]) * 0.6)}
                  opacity="0.8"
                />
              ))}
              <line x1={h[0]} y1={h[1]} x2={420} y2={165} stroke={wColor(net.W2[j])} strokeWidth={Math.min(5, 0.6 + Math.abs(net.W2[j]) * 0.6)} opacity="0.8" />
            </g>
          ))}
          {[130, 200].map((y) => (
            <circle key={y} cx={340} cy={y} r="8" fill="var(--card)" stroke="var(--ink)" strokeWidth="2" />
          ))}
          {L.hid.map((h, j) => (
            <circle key={j} cx={h[0]} cy={h[1]} r="7" fill="var(--card)" stroke="var(--ink)" strokeWidth="2" />
          ))}
          <circle cx={420} cy={165} r="9" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2" />
          <text x={380} y={290} textAnchor="middle" className="lbl">
            weights
          </text>
        </svg>
        <Readouts
          items={[
            { label: 'loss', value: round(loss, 3), hl: true },
            { label: 'accuracy', value: Math.round(acc * 100) + '%' },
            { label: 'epoch', value: epoch },
          ]}
        />
        <LossChart xs={hist.map((h) => h.e)} ys={hist.map((h) => h.l)} xLabel="epoch" yLabel="loss" height={150} />
      </Stage>
      <Maths
        rows={[
          { label: tx('cross-entropy loss', 'cross-entropy loss'), f: 'L = −(1/n) Σ [t·ln ŷ + (1 − t)·ln(1 − ŷ)]', v: round(loss, 4) },
          { label: tx('one gradient-descent step', 'gradient descent ka ek qadam'), f: `w ← w − ${lr} · ∂L/∂w` },
          { label: tx('output layer gradient (per example)', 'output layer gradient (har misaal)'), f: '∂L/∂z = ŷ − t' },
          { f: `accuracy = ${Math.round(acc * XOR.length)} / ${XOR.length}`, v: Math.round(acc * 100) + '%' },
        ]}
      />
      <TryIt
        title={tx('Train it yourself', 'Khud train karein')}
        hint={tx(
          'The two colours are two classes in an XOR pattern: no single straight line can split them. Press Train and watch the hidden layer bend the boundary. Try a tiny learning rate, then a huge one.',
          'Do rang XOR pattern mein do classes hain: koi akeli seedhi line inhein alag nahi kar sakti. Train dabayein aur hidden layer ko boundary morta dekhein. Pehle bohat chhota learning rate, phir bohat bara try karein.'
        )}
      >
        <Slider label="learning rate" min={0.05} max={5} step={0.05} value={lr} onChange={setLr} format={(v) => v.toFixed(2)} />
        <div className="btn-row">
          <button className="btn sm primary" onClick={() => setRunning((r) => !r)} disabled={epoch >= MAX && !running}>
            {running ? tx('Pause training', 'Training rokein') : epoch >= MAX ? tx('Done', 'Mukammal') : 'Train'}
          </button>
          <button
            className="btn sm"
            onClick={() => {
              let n = net;
              n = trainStep(n, XOR, lr);
              setNet(n);
              setEpoch(epoch + 1);
              setHist((h) => [...h, { e: epoch + 1, l: round(netLoss(n, XOR), 4) }]);
            }}
          >
            {tx('One step', 'Ek qadam')}
          </button>
          <button
            className="btn sm ghost"
            onClick={() => {
              const s = seed + 1;
              setSeed(s);
              restart(s);
            }}
          >
            {tx('New random weights', 'Naye random weights')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

export default function Neural({ variant = 'neuron', step = 0 }) {
  if (variant === 'neuron') return <NeuronView step={step} />;
  if (variant === 'weights') return <NetView step={step} mode="weights" />;
  if (variant === 'forward') return <NetView step={step} mode="forward" />;
  if (variant === 'loss') return <LossView step={step} />;
  return <TrainView step={step} />;
}
