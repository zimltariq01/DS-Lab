import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { conv2d, noisyClasses, optimise, pool2d, relu, rng, round, sig, softmax, trainMlp, trainTestSplit } from '../lib/math.js';
import { useInterval } from '../lib/useInterval.js';
import { useLang } from '../i18n/LangContext.jsx';

/* ---------- shared: the digit and kernels ---------- */
const DIGIT_ROWS = [
  '............',
  '.#########..',
  '.#########..',
  '........##..',
  '.......##...',
  '......##....',
  '.....##.....',
  '.....##.....',
  '....##......',
  '....##......',
  '...##.......',
  '............',
];
export const DIGIT = DIGIT_ROWS.map((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
export const KERNELS = {
  vertical: [
    [1, 0, -1],
    [1, 0, -1],
    [1, 0, -1],
  ],
  horizontal: [
    [1, 1, 1],
    [0, 0, 0],
    [-1, -1, -1],
  ],
  blur: [
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
  ],
  sharpen: [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0],
  ],
};
const signedFill = (v) => (v >= 0 ? 'var(--accent)' : 'var(--c2)');
const signedOp = (v, max) => (max ? Math.min(1, Math.abs(v) / max) * 0.9 + (v ? 0.08 : 0) : 0);

function Cells({ m, x, y, size, max, signed = true, hl, label }) {
  return (
    <g>
      {label && (
        <text x={x} y={y - 6} fontSize="10" fontWeight="700">
          {label}
        </text>
      )}
      {m.map((row, i) =>
        row.map((v, j) => (
          <g key={i + '-' + j}>
            <rect x={x + j * size} y={y + i * size} width={size} height={size} fill="var(--card)" stroke="var(--line)" strokeWidth="0.5" />
            <motion.rect
              initial={false}
              animate={{ opacity: signed ? signedOp(v, max) : v }}
              x={x + j * size}
              y={y + i * size}
              width={size}
              height={size}
              fill={signed ? signedFill(v) : 'var(--ink)'}
            />
          </g>
        ))
      )}
      {hl && <rect x={x + hl.j * size} y={y + hl.i * size} width={hl.w * size} height={hl.h * size} fill="none" stroke="var(--ink)" strokeWidth="2.5" rx="2" />}
    </g>
  );
}

/* ---------- 1. Convolution ---------- */
function ConvView({ step }) {
  const { tx } = useLang();
  const [kUser, setKUser] = useState(null);
  const [pos, setPos] = useState({ i: 4, j: 5 });
  const kname = kUser ?? (step >= 4 ? 'horizontal' : 'vertical');
  const k = KERNELS[kname];
  const fmap = useMemo(() => conv2d(DIGIT, k), [k]);
  const max = Math.max(...fmap.flat().map(Math.abs), 1e-9);
  const patch = DIGIT.slice(pos.i, pos.i + 3).map((r) => r.slice(pos.j, pos.j + 3));
  const val = fmap[pos.i][pos.j];
  const terms = patch.flatMap((r, a) => r.map((p, b) => `${p}·${round(k[a][b], 2)}`));
  const shownMap = step >= 3 ? fmap : fmap.map((r, i) => r.map((v, j) => (step === 2 && i === pos.i && j === pos.j ? v : 0)));
  return (
    <>
      <Stage label={tx(`kernel: ${kname}`, `kernel: ${kname}`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A kernel sliding over an image of a 7', '7 ki tasveer par khisakta kernel')}
        >
          <Cells
            m={DIGIT}
            x={14}
            y={70}
            size={14}
            signed={false}
            hl={step >= 2 ? { i: pos.i, j: pos.j, w: 3, h: 3 } : null}
            label={tx('image 12 × 12', 'tasveer 12 × 12')}
          />
          {step >= 1 && (
            <g>
              <text x={198} y={64} fontSize="10" fontWeight="700">
                {tx('kernel 3 × 3', 'kernel 3 × 3')}
              </text>
              {k.map((row, a) =>
                row.map((w, b) => (
                  <g key={a + '-' + b}>
                    <rect
                      x={198 + b * 22}
                      y={70 + a * 22}
                      width="22"
                      height="22"
                      fill={w > 0 ? 'var(--accent)' : w < 0 ? 'var(--c2)' : 'var(--card)'}
                      opacity={w ? 0.25 + Math.min(1, Math.abs(w) / 5) * 0.6 : 1}
                      stroke="var(--line-2)"
                    />
                    <text x={209 + b * 22} y={85 + a * 22} textAnchor="middle" fontSize="9" className="mono">
                      {Math.abs(w) < 1 && w !== 0 ? '⅑' : w}
                    </text>
                  </g>
                ))
              )}
            </g>
          )}
          {step >= 2 && (
            <text x={198} y={160} fontSize="10.5" className="mono">
              Σ = {round(val, 2)}
            </text>
          )}
          {step >= 2 && (
            <Cells
              m={shownMap}
              x={278}
              y={70}
              size={14}
              max={max}
              hl={{ i: pos.i, j: pos.j, w: 1, h: 1 }}
              label={tx('feature map 10 × 10', 'feature map 10 × 10')}
            />
          )}
          {step >= 3 && (
            <g transform="translate(278, 230)" fontSize="9.5" className="lbl">
              <rect width="10" height="10" fill="var(--accent)" />
              <text x="14" y="9">
                {tx('positive', 'musbat')}
              </text>
              <rect x="70" width="10" height="10" fill="var(--c2)" />
              <text x="84" y="9">
                {tx('negative', 'manfi')}
              </text>
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('patch at', 'tukra'), value: `(${pos.i}, ${pos.j})` },
            { label: tx('output value', 'output value'), value: step >= 2 ? round(val, 2) : '–', hl: step === 2 },
            { label: tx('weights in the kernel', 'kernel ke weights'), value: 9 },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('one output pixel', 'ek output pixel'), f: `Σ pixel × weight = ${terms.slice(0, 5).join(' + ')} + …`, v: round(val, 3) },
          { label: tx('output size', 'output size'), f: '(12 − 3 + 1) × (12 − 3 + 1)', v: '10 × 10' },
        ]}
      />
      <TryIt
        title={tx('Move the window, swap the kernel', 'Khirki khiskayein, kernel badlein')}
        hint={tx(
          'Move the 3 × 3 window across the 7 and watch the sum. Then try other kernels: horizontal finds the top bar, blur smooths, sharpen boosts edges.',
          '3 × 3 khirki ko 7 par khiskayein aur jor dekhein. Phir doosre kernels: horizontal upar wali lakeer dhoondta hai, blur hamwaar karta hai, sharpen kinare ubhaarta hai.'
        )}
      >
        <Slider label={tx('row', 'row')} min={0} max={9} step={1} value={pos.i} onChange={(i) => setPos((p) => ({ ...p, i }))} />
        <Slider label={tx('column', 'column')} min={0} max={9} step={1} value={pos.j} onChange={(j) => setPos((p) => ({ ...p, j }))} />
        <div className="btn-row wrap">
          {Object.keys(KERNELS).map((n) => (
            <button key={n} className={'btn sm' + (kname === n ? ' on' : ' ghost')} aria-pressed={kname === n} onClick={() => setKUser(n)}>
              {n}
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 2. ReLU, pooling, CNN ---------- */
export const DIGIT_SCORES = [0.2, 1.1, 0.4, 0.3, 0.5, 0.1, -0.2, 3.1, 0.6, 0.9];
const ARCH = [
  { name: 'input', shape: '12×12×1', params: 0 },
  { name: 'conv 3×3', shape: '10×10×8', params: 8 * (9 + 1) },
  { name: 'pool 2×2', shape: '5×5×8', params: 0 },
  { name: 'conv 3×3', shape: '3×3×16', params: 16 * (8 * 9 + 1) },
  { name: 'pool 2×2', shape: '1×1×16', params: 0 },
  { name: 'dense', shape: '10', params: 16 * 10 + 10 },
];

function PoolView({ step }) {
  const { tx } = useLang();
  const [kind, setKind] = useState('max');
  const fmap = useMemo(() => conv2d(DIGIT, KERNELS.vertical), []);
  const r = relu(fmap);
  const pooled = pool2d(r, 2, kind);
  const max = Math.max(...fmap.flat().map(Math.abs));
  const probs = softmax(DIGIT_SCORES);
  const total = ARCH.reduce((s, a) => s + a.params, 0);
  return (
    <>
      <Stage
        label={step >= 3 ? tx('a small CNN', 'ek chhota CNN') : step >= 2 ? `${kind} pooling 2 × 2` : step >= 1 ? 'ReLU' : tx('feature map', 'feature map')}
      >
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('ReLU and pooling on a feature map, then a CNN', 'Feature map par ReLU aur pooling, phir CNN')}
        >
          {step <= 2 && (
            <>
              <Cells m={step >= 1 ? r : fmap} x={20} y={66} size={21} max={max} label={step >= 1 ? 'ReLU(feature map)' : 'feature map'} />
              {(step >= 1 ? r : fmap).map((row, i) =>
                row.map((v, j) => (
                  <text
                    key={i + '-' + j}
                    x={30 + j * 21}
                    y={80 + i * 21}
                    textAnchor="middle"
                    fontSize="8.5"
                    className="mono"
                    style={{ fill: Math.abs(v) / max > 0.55 ? '#fff' : 'var(--ink-2)' }}
                  >
                    {v}
                  </text>
                ))
              )}
              {step === 2 &&
                [0, 1, 2, 3, 4].map((i) =>
                  [0, 1, 2, 3, 4].map((j) => (
                    <rect key={i + '-' + j} x={20 + j * 42} y={66 + i * 42} width="42" height="42" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
                  ))
                )}
              {step === 2 && (
                <>
                  <text x={248} y={150} fontSize="18">
                    →
                  </text>
                  <Cells m={pooled} x={276} y={100} size={30} max={max} label={`${kind} pool 5 × 5`} />
                  {pooled.map((row, i) =>
                    row.map((v, j) => (
                      <text
                        key={i + '-' + j}
                        x={291 + j * 30}
                        y={120 + i * 30}
                        textAnchor="middle"
                        fontSize="10"
                        className="mono"
                        style={{ fill: v / max > 0.55 ? '#fff' : 'var(--ink-2)' }}
                      >
                        {round(v, 1)}
                      </text>
                    ))
                  )}
                </>
              )}
            </>
          )}
          {step === 3 &&
            ARCH.map((a, i) => (
              <motion.g key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }}>
                <rect
                  x={14 + i * 71}
                  y={110 - (i === 0 ? 30 : i === 1 ? 26 : i === 2 ? 14 : i === 3 ? 6 : 0)}
                  width="60"
                  height={60 + (i === 0 ? 60 : i === 1 ? 52 : i === 2 ? 28 : i === 3 ? 12 : 0)}
                  rx="8"
                  fill={i === 5 ? 'var(--accent-soft)' : 'var(--card)'}
                  stroke="var(--ink-3)"
                />
                <text x={44 + i * 71} y={210} textAnchor="middle" fontSize="9.5" fontWeight="700">
                  {a.name}
                </text>
                <text x={44 + i * 71} y={224} textAnchor="middle" fontSize="9" className="mono">
                  {a.shape}
                </text>
                <text x={44 + i * 71} y={240} textAnchor="middle" fontSize="9" className="mono" style={{ fill: 'var(--accent-text)' }}>
                  {a.params ? a.params.toLocaleString() + ' w' : '–'}
                </text>
                {i < 5 && (
                  <text x={74 + i * 71 + 3} y={144} fontSize="12">
                    ›
                  </text>
                )}
              </motion.g>
            ))}
          {step === 3 && (
            <text x={W / 2} y={286} textAnchor="middle" fontSize="11" className="lbl">
              {tx(
                `total ${total.toLocaleString()} weights · a dense net 144 → 64 → 10 needs 9,930`,
                `kul ${total.toLocaleString()} weights · dense net 144 → 64 → 10 ko 9,930 chahiye`
              )}
            </text>
          )}
          {step >= 4 &&
            probs.map((p, d) => (
              <g key={d}>
                <motion.rect
                  initial={{ height: 0, y: 280 }}
                  animate={{ height: p * 220, y: 280 - p * 220 }}
                  x={40 + d * 38}
                  width="26"
                  rx="4"
                  fill={d === 7 ? 'var(--accent)' : 'var(--ink-3)'}
                />
                <text x={53 + d * 38} y={296} textAnchor="middle" fontSize="11" fontWeight="700">
                  {d}
                </text>
                <text x={53 + d * 38} y={274 - p * 220} textAnchor="middle" fontSize="9" className="mono">
                  {Math.round(p * 100)}%
                </text>
              </g>
            ))}
          {step >= 4 && (
            <text x="40" y="40" fontSize="10.5" className="lbl">
              {tx('softmax of example final scores (made up)', 'misaali aakhri scores ka softmax (farzi)')}
            </text>
          )}
        </svg>
        <Readouts
          items={
            step >= 4
              ? [
                  { label: tx('top class', 'top class'), value: '7', hl: true },
                  { label: 'P(7)', value: Math.round(probs[7] * 100) + '%' },
                  {
                    label: tx('sum of probabilities', 'probabilities ka jor'),
                    value: round(
                      probs.reduce((a, b) => a + b, 0),
                      3
                    ),
                  },
                ]
              : [
                  { label: tx('map size', 'map size'), value: step === 2 ? '5 × 5' : '10 × 10', hl: step === 2 },
                  { label: tx('negatives left', 'baqi manfi'), value: (step >= 1 ? r : fmap).flat().filter((v) => v < 0).length, hl: step === 1 },
                  { label: tx('CNN weights', 'CNN weights'), value: step >= 3 ? total.toLocaleString() : '–' },
                ]
          }
        />
      </Stage>
      <Maths
        rows={[
          { label: 'ReLU', f: 'max(0, x)' },
          {
            label: tx('max pool of the top-left block', 'upar baayen block ka max pool'),
            f: `max(${r[0][0]}, ${r[0][1]}, ${r[1][0]}, ${r[1][1]})`,
            v: Math.max(r[0][0], r[0][1], r[1][0], r[1][1]),
          },
          { label: 'softmax', f: 'pᵢ = e^zᵢ / Σⱼ e^zⱼ', v: `P(7) = ${round(probs[7], 3)}` },
          { label: tx('conv layer weights', 'conv layer weights'), f: 'filters × (kernel area × input channels + 1)', v: '8 × (9 + 1) = 80' },
        ]}
      />
      <TryIt
        title={tx('Max or average?', 'Max ya average?')}
        hint={tx(
          'Average pooling smooths; max pooling keeps the strongest signal in each block. Most CNNs use max.',
          'Average pooling hamwaar karti hai; max pooling har block ka sab se taqatwar signal rakhti hai. Zyada tar CNNs max use karte hain.'
        )}
      >
        <div className="btn-row">
          {['max', 'avg'].map((k) => (
            <button key={k} className={'btn sm' + (kind === k ? ' on' : ' ghost')} aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k} pooling
            </button>
          ))}
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3. Optimisers ---------- */
const GRAD = (p) => [0.02 * p[0], 2 * p[1]];
const LOSS = (p) => 0.01 * p[0] ** 2 + p[1] ** 2;
const START = [-9, 2.5];
const OPT = { sgd: { lr: 0.9, col: 'var(--c3)' }, momentum: { lr: 0.2, col: 'var(--c2)' }, adam: { lr: 0.5, col: 'var(--accent)' } };
export function optPaths(mult = 1) {
  return Object.fromEntries(Object.entries(OPT).map(([m, o]) => [m, optimise(GRAD, START, { method: m, lr: o.lr * mult, steps: 60 })]));
}

function OptimView({ step }) {
  const { tx } = useLang();
  const [mult, setMult] = useState(1);
  const paths = useMemo(() => optPaths(mult), [mult]);
  const sx = (x) => 30 + ((x + 10) / 20) * (W - 50);
  const sy = (y) => H / 2 + 10 - (y / 4) * ((H - 80) / 2);
  const show = step >= 4 ? ['sgd', 'momentum', 'adam'] : [null, 'sgd', 'momentum', 'adam'][step] ? [[null, 'sgd', 'momentum', 'adam'][step]] : [];
  const levels = [0.02, 0.15, 0.5, 1.5, 4];
  const finalLoss = (m) => {
    const p = paths[m][paths[m].length - 1];
    return paths[m].length < 61 ? '∞' : sig(LOSS(p));
  };
  return (
    <>
      <Stage label={tx('loss = 0.01·x² + y²: a long, narrow valley', 'loss = 0.01·x² + y²: lambi, tang waadi')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Optimiser paths on a loss surface', 'Loss surface par optimisers ke raaste')}
        >
          <defs>
            <clipPath id="opt-clip">
              <rect x="30" y="40" width={W - 50} height={H - 70} />
            </clipPath>
          </defs>
          <g clipPath="url(#opt-clip)">
            {levels.map((c) => (
              <ellipse
                key={c}
                cx={sx(0)}
                cy={sy(0)}
                rx={sx(Math.sqrt(c / 0.01)) - sx(0)}
                ry={sy(0) - sy(Math.sqrt(c))}
                fill="var(--c2)"
                fillOpacity="0.05"
                stroke="var(--c2)"
                strokeOpacity="0.35"
              />
            ))}
            {show.map((m) => (
              <g key={m + mult}>
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.6 }}
                  d={paths[m].map((p, i) => `${i ? 'L' : 'M'}${sx(p[0])},${sy(p[1])}`).join(' ')}
                  fill="none"
                  stroke={OPT[m].col}
                  strokeWidth="2.2"
                />
                {paths[m].map((p, i) => (i % 3 === 0 ? <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r="2.2" fill={OPT[m].col} /> : null))}
              </g>
            ))}
          </g>
          <circle cx={sx(START[0])} cy={sy(START[1])} r="6" fill="var(--ink)" />
          <text x={sx(START[0]) + 8} y={sy(START[1]) - 8} fontSize="10.5" fontWeight="700">
            start
          </text>
          <path d={`M${sx(0) - 6},${sy(0)} h12 M${sx(0)},${sy(0) - 6} v12`} stroke="var(--ink)" strokeWidth="2" />
          <g transform={`translate(36, ${H - 26})`} fontSize="10.5" className="lbl">
            {['sgd', 'momentum', 'adam'].map((m, i) => (
              <g key={m} transform={`translate(${i * 110}, 0)`} opacity={show.includes(m) ? 1 : 0.35}>
                <rect width="14" height="4" y="-4" fill={OPT[m].col} />
                <text x="20" y="0">
                  {m === 'sgd' ? tx('plain GD', 'saada GD') : m}
                </text>
              </g>
            ))}
          </g>
        </svg>
        <Readouts
          items={['sgd', 'momentum', 'adam'].map((m) => ({
            label: tx(`${m === 'sgd' ? 'plain GD' : m}: loss after 60`, `${m === 'sgd' ? 'saada GD' : m}: 60 ke baad loss`),
            value: show.includes(m) ? finalLoss(m) : '–',
            hl: show.length === 1 && show[0] === m,
          }))}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('plain gradient descent', 'saada gradient descent'), f: `w ← w − η·∇L   (η = ${round(0.9 * mult, 2)})` },
          { label: 'momentum', f: `v ← 0.9·v + ∇L;  w ← w − η·v   (η = ${round(0.2 * mult, 2)})` },
          { label: 'Adam', f: `m ← β₁m + (1−β₁)∇L;  s ← β₂s + (1−β₂)(∇L)²;  w ← w − η·m̂ / (√ŝ + ε)` },
          { label: tx('gradient here', 'yahan gradient'), f: '∇L = (0.02·x, 2·y)' },
        ]}
      />
      <TryIt
        title={tx('Scale the learning rates', 'Learning rates ko scale karein')}
        hint={tx(
          'Push the multiplier above 1.1 and plain GD starts to explode across the valley. Momentum and Adam cope with a wider range.',
          'Multiplier 1.1 se upar karein aur saada GD waadi mein phat jaata hai. Momentum aur Adam zyada range sambhal lete hain.'
        )}
      >
        <Slider label={tx('learning-rate × ', 'learning-rate × ')} min={0.25} max={1.5} step={0.05} value={mult} onChange={setMult} format={(v) => '×' + v} />
      </TryIt>
    </>
  );
}

/* ---------- 4. Dropout ---------- */
const NC = noisyClasses(4);
const SPL = trainTestSplit(NC.length, 0.3, 2);
const norm = (d) => ({ x: [(d.x[0] - 5) / 3, (d.x[1] - 5) / 3], t: d.t });
const DTR = SPL.train.map((i) => norm(NC[i]));
const DVA = SPL.test.map((i) => norm(NC[i]));
const EPOCHS = 1500;
export const runDropout = (p) => trainMlp(DTR, DVA, { hidden: 40, epochs: EPOCHS, lr: 1, dropout: p, seed: 3, every: 25 }).history;

function DropoutView({ step }) {
  const { tx } = useLang();
  const [p, setP] = useState(0.5);
  const [maskSeed, setMaskSeed] = useState(1);
  const base = useMemo(() => runDropout(0), []);
  const drop = useMemo(() => runDropout(p), [p]);
  useInterval(() => setMaskSeed((v) => v + 1), step >= 2 && step <= 3 ? 700 : null);
  const mr = rng(maskSeed * 7919 + 17);
  mr();
  const mask = Array.from({ length: 8 }, () => (step >= 2 && step <= 3 ? mr() >= p : true));
  const cx0 = 236;
  const cw = W - cx0 - 16;
  const cy0 = 50;
  const ch = 240;
  const maxL = 1.2;
  const X = (e) => cx0 + (e / EPOCHS) * cw;
  const Y = (l) => cy0 + ch - (Math.min(l, maxL) / maxL) * ch;
  const line = (h, k) => h.map((r, i) => `${i ? 'L' : 'M'}${X(r.epoch)},${Y(r[k])}`).join(' ');
  const bestIdx = base.reduce((b, r, i) => (r.val < base[b].val ? i : b), 0);
  const hid = Array.from({ length: 8 }, (_, i) => [130, 50 + i * 34]);
  const ins = [
    [40, 130],
    [40, 210],
  ];
  const out = [210, 170];
  const showBase = step >= 1;
  const showDrop = step >= 2;
  const last = (h) => h[h.length - 1];
  return (
    <>
      <Stage label={showDrop ? tx(`dropout p = ${p}`, `dropout p = ${p}`) : tx('no dropout', 'dropout nahi')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A network with dropout and its loss curves', 'Dropout wala network aur us ke loss curves')}
        >
          {hid.map((h, j) => (
            <g key={j} opacity={mask[j] ? 1 : 0.15}>
              {ins.map((a, i) => (
                <line key={i} x1={a[0]} y1={a[1]} x2={h[0]} y2={h[1]} stroke="var(--ink-3)" strokeWidth="1" />
              ))}
              <line x1={h[0]} y1={h[1]} x2={out[0]} y2={out[1]} stroke="var(--ink-3)" strokeWidth="1" />
            </g>
          ))}
          {ins.map((a, i) => (
            <circle key={i} cx={a[0]} cy={a[1]} r="11" fill="var(--card)" stroke="var(--ink)" strokeWidth="2" />
          ))}
          {hid.map((h, j) => (
            <motion.circle
              key={j}
              cx={h[0]}
              cy={h[1]}
              r="10"
              initial={false}
              animate={{ fill: mask[j] ? 'var(--c2)' : 'var(--line-2)' }}
              stroke="var(--ink)"
              strokeWidth="1.5"
            />
          ))}
          {!mask.every(Boolean) &&
            hid.map((h, j) =>
              mask[j] ? null : (
                <text key={'x' + j} x={h[0]} y={h[1] + 4} textAnchor="middle" fontSize="12" fontWeight="800" style={{ fill: 'var(--bad)' }}>
                  ×
                </text>
              )
            )}
          <circle cx={out[0]} cy={out[1]} r="12" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2" />
          <text x="130" y="320" textAnchor="middle" fontSize="9.5" className="lbl">
            {tx('8 of 40 hidden neurons shown', '40 mein se 8 hidden neurons')}
          </text>
          <rect x={cx0} y={cy0} width={cw} height={ch} fill="none" stroke="var(--line)" />
          <text x={cx0} y={cy0 - 8} fontSize="10" fontWeight="700">
            {tx('log loss by epoch', 'har epoch ka log loss')}
          </text>
          {[0, 0.4, 0.8, 1.2].map((t) => (
            <text key={t} x={cx0 - 4} y={Y(t) + 3} textAnchor="end" fontSize="9" className="lbl">
              {t}
            </text>
          ))}
          {showBase && (
            <g opacity={step === 3 ? 0.35 : 1}>
              <path d={line(base, 'train')} fill="none" stroke="var(--ink)" strokeWidth="2" />
              <path d={line(base, 'val')} fill="none" stroke="var(--bad)" strokeWidth="2" />
            </g>
          )}
          {showDrop && (
            <g>
              <path d={line(drop, 'train')} fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 3" />
              <path d={line(drop, 'val')} fill="none" stroke="var(--c2)" strokeWidth="2.5" />
            </g>
          )}
          {step >= 4 && (
            <g>
              <line
                x1={X(base[bestIdx].epoch)}
                x2={X(base[bestIdx].epoch)}
                y1={cy0}
                y2={cy0 + ch}
                stroke="var(--accent)"
                strokeDasharray="4 3"
                strokeWidth="2"
              />
              <text x={X(base[bestIdx].epoch) + 4} y={cy0 + 14} fontSize="9.5" fontWeight="700" style={{ fill: 'var(--accent-text)' }}>
                {tx('stop here', 'yahan rukein')}
              </text>
            </g>
          )}
          <g transform={`translate(${cx0 + 6}, ${cy0 + ch + 16})`} fontSize="9" className="lbl">
            <rect width="12" height="3" y="-3" fill="var(--ink)" />
            <text x="16" y="0">
              train
            </text>
            <rect x="52" width="12" height="3" y="-3" fill="var(--bad)" />
            <text x="68" y="0">
              {tx('val, no dropout', 'val, dropout nahi')}
            </text>
            {showDrop && (
              <>
                <rect x="140" width="12" height="3" y="-3" fill="var(--c2)" />
                <text x="156" y="0">
                  {tx('val, dropout', 'val, dropout')}
                </text>
              </>
            )}
          </g>
        </svg>
        <Readouts
          items={[
            {
              label: tx('no dropout: train / val', 'dropout nahi: train / val'),
              value: showBase ? `${round(last(base).train, 2)} / ${round(last(base).val, 2)}` : '–',
              hl: step === 1,
            },
            {
              label: tx(`dropout ${p}: train / val`, `dropout ${p}: train / val`),
              value: showDrop ? `${round(last(drop).train, 2)} / ${round(last(drop).val, 2)}` : '–',
              hl: step === 3,
            },
            { label: tx('best epoch (no dropout)', 'behtareen epoch (dropout nahi)'), value: step >= 4 ? base[bestIdx].epoch : '–' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('during training', 'training mein'), f: `h̃ = h · mask / (1 − p),  mask ~ Bernoulli(1 − ${p})` },
          { label: tx('at test time', 'test par'), f: 'h̃ = h   (all neurons on)' },
          { label: tx('final validation loss', 'aakhri validation loss'), f: `${round(last(base).val, 3)} → ${round(last(drop).val, 3)}` },
        ]}
      />
      <TryIt
        title={tx('Change the dropout rate', 'Dropout rate badlein')}
        hint={tx(
          '0 means no dropout. Around 0.3 to 0.5 keeps the validation loss low here; very high rates make it hard to learn at all.',
          '0 ka matlab dropout nahi. Yahan 0.3 se 0.5 validation loss kam rakhta hai; bohat zyada rate se seekhna hi mushkil ho jaata hai.'
        )}
      >
        <Slider label="p" min={0} max={0.8} step={0.1} value={p} onChange={(v) => setP(round(v, 1))} />
      </TryIt>
    </>
  );
}

export default function Deep({ variant = 'conv', step = 0 }) {
  if (variant === 'conv') return <ConvView step={step} />;
  if (variant === 'pool') return <PoolView step={step} />;
  if (variant === 'optim') return <OptimView step={step} />;
  return <DropoutView step={step} />;
}
