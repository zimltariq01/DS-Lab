import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Grid, makeScale, useDrag, SvgTip, svgPoint } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { useLang } from '../i18n/LangContext.jsx';
import { assign, dist2, inertia, kmeans, kmeansHistory, makeBlobs, mean, round, updateCentroids, initCentroids } from '../lib/math.js';

const s = makeScale();
export const CLUSTER_COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--ink-2)'];
const col = (i) => (i == null || i < 0 ? 'var(--ink-3)' : CLUSTER_COLORS[i % CLUSTER_COLORS.length]);
const spring = { type: 'spring', stiffness: 120, damping: 18 };

function Centroid({ c, i, ghost, onDown, dragging }) {
  const x = s.sx(c.x);
  const y = s.sy(c.y);
  return (
    <motion.g
      initial={{ opacity: 0, x, y, scale: 0 }}
      animate={{ opacity: ghost ? 0.35 : 1, x, y, scale: 1 }}
      exit={{ opacity: 0, scale: 0 }}
      transition={dragging ? { duration: 0 } : spring}
      onPointerDown={onDown}
      className={onDown ? 'drag' : undefined}
      whileHover={onDown ? { scale: 1.2 } : undefined}
    >
      {onDown && <circle r="20" fill="transparent" />}
      <ellipse cx="0" cy="12" rx="11" ry="4" fill="black" opacity={ghost ? 0 : 0.15} />
      {/* small isometric diamond marker */}
      <path d="M0,-12 L11,-4 L0,4 L-11,-4 Z" fill={col(i)} stroke="var(--card)" strokeWidth="2" />
      <path d="M-11,-4 L0,4 L0,10 L-11,2 Z" fill={col(i)} style={{ filter: 'brightness(0.8)' }} />
      <path d="M11,-4 L0,4 L0,10 L11,2 Z" fill={col(i)} style={{ filter: 'brightness(0.65)' }} />
    </motion.g>
  );
}

function Dot({ p, label, dim, r = 6 }) {
  return (
    <motion.circle
      initial={false}
      cx={s.sx(p.x)}
      cy={s.sy(p.y)}
      animate={{ r, fill: col(label), opacity: dim ? 0.25 : 1 }}
      transition={{ duration: 0.35 }}
      stroke="var(--card)"
      strokeWidth="2"
    />
  );
}

/*
  variant:
   intro    what clustering is
   k        picking K
   assign   assign each point to its nearest centroid
   move     move each centroid to the mean of its points
   converge run the whole loop, one step per Next
*/
export default function Clustering({ variant = 'intro', step = 0, isLast = false }) {
  const { tx } = useLang();
  const PHASE = { init: tx('init', 'shuruaat'), assign: tx('assign', 'assign'), update: tx('update', 'update'), done: tx('done', 'mukammal') };
  const [seed, setSeed] = useState(7);
  const [k, setK] = useState(3);
  const blobs = useMemo(() => makeBlobs(seed), [seed]);
  const centres = blobs.centres;
  const [extra, setExtra] = useState([]);
  const points = useMemo(() => [...blobs.points, ...extra], [blobs, extra]);
  const hist = useMemo(() => kmeansHistory(points, k, 3), [points, k]);
  const [custom, setCustom] = useState(null); // centroids the learner dragged (assign lesson)
  const [hover, setHover] = useState(null);
  const svgRef = useRef(null);
  const drag = useDrag(svgRef, s, (i, pos) => {
    setCustom((c) => {
      const base = c ?? hist[0].centroids;
      return base.map((cc, j) => (j === i ? pos : cc));
    });
  });
  const canDragCentroids = variant === 'assign';
  const addPoint = (e) => {
    if (drag.isDragging() || extra.length >= 30) return;
    const v = svgPoint(svgRef.current, e);
    const x = s.ix(v.x);
    const y = s.iy(v.y);
    if (x < 0.2 || x > 9.8 || y < 0.2 || y > 9.8) return;
    setExtra((ex) => [...ex, { id: 1000 + ex.length, group: -1, x, y }]);
  };

  let centroids = [];
  let labels = null;
  let ghosts = [];
  let lines = null; // distance lines from a focus point
  let spokes = false; // lines from each point to its centroid
  let hulls = false;
  let stageLabel = '';
  const readouts = [];
  const focus = points[5];

  if (variant === 'intro') {
    hulls = step >= 1;
    labels = step >= 2 ? points.map((p) => p.group) : null;
    stageLabel = step >= 2 ? tx('grouped by closeness', 'qurbat se groups') : tx('raw, unlabelled points', 'kachay, be-label points');
    readouts.push({ label: tx('points', 'points'), value: points.length }, { label: tx('labels given', 'diye gaye labels'), value: 0 });
    if (step >= 2) readouts.push({ label: tx('groups found', 'groups mile'), value: 3, hl: true });
  }

  if (variant === 'k') {
    const init = initCentroids(points, k, 3);
    if (step >= 1) centroids = init;
    if (step >= 2) labels = assign(points, init);
    if (step >= 3) {
      const fin = kmeans(points, k, 3);
      centroids = fin.centroids;
      labels = fin.labels;
    }
    stageLabel = `K = ${k}`;
    readouts.push({ label: 'K', value: k, hl: true });
    if (labels) readouts.push({ label: tx('spread (inertia)', 'phailao (inertia)'), value: round(inertia(points, labels, centroids), 1) });
  }

  const assignC = custom && custom.length === k ? custom : hist[0].centroids;
  const assignL = assign(points, assignC);
  if (variant === 'assign') {
    centroids = assignC;
    if (step === 1 || step === 2) lines = focus;
    if (step >= 2) labels = points.map((p, i) => (step === 2 ? (i === 5 ? assignL[i] : null) : assignL[i]));
    if (step >= 4) spokes = true;
    stageLabel = 'assign step';
    if (step >= 1 && step <= 2) {
      centroids.forEach((c, i) =>
        readouts.push({
          label: tx(`distance to ${i + 1}`, `${i + 1} tak faasla`),
          value: round(Math.sqrt(dist2(focus, c)), 2),
          hl: i === assignL[5] && step === 2,
        })
      );
    } else {
      readouts.push({ label: tx('points assigned', 'assign hue points'), value: labels ? labels.filter((l) => l != null).length : 0 });
    }
  }

  if (variant === 'move') {
    const a = hist[1];
    labels = a.labels;
    centroids = a.centroids;
    const means = updateCentroids(points, a.labels, a.centroids);
    if (step === 1) ghosts = means;
    if (step >= 1) spokes = true;
    if (step >= 2) {
      ghosts = a.centroids;
      centroids = means;
    }
    if (step >= 3) {
      labels = assign(points, means);
      spokes = true;
    }
    if (step >= 4) {
      const fin = hist[hist.length - 1];
      centroids = fin.centroids;
      labels = fin.labels;
      ghosts = [];
    }
    const moved = means.reduce((sum, m, i) => sum + Math.sqrt(dist2(m, a.centroids[i])), 0);
    stageLabel = step >= 4 ? tx('repeat until stable', 'tikne tak dohraayein') : 'update step';
    readouts.push({ label: tx('centroids moved', 'centroids kitna khiske'), value: step >= 2 ? round(moved, 2) : '–', hl: step >= 2 });
    if (step >= 3)
      readouts.push({ label: tx('points switched', 'points ne cluster badla'), value: assign(points, means).filter((l, i) => l !== a.labels[i]).length });
  }

  if (variant === 'converge') {
    const hIdx = isLast ? hist.length - 1 : Math.min(step, hist.length - 1);
    const h = hist[hIdx];
    centroids = h.centroids;
    labels = h.labels;
    spokes = h.phase !== 'init';
    if (hIdx > 0 && h.phase === 'update') ghosts = hist[hIdx - 1].centroids;
    stageLabel =
      h.phase === 'done'
        ? tx(`converged after ${h.iter - 1} rounds ✓`, `${h.iter - 1} rounds mein converge ✓`)
        : h.phase === 'init'
          ? tx('random start', 'random shuruaat')
          : `round ${h.iter} · ${PHASE[h.phase]}`;
    readouts.push(
      { label: tx('phase', 'marhala'), value: PHASE[h.phase], hl: true },
      { label: tx('points changed', 'points badle'), value: h.phase === 'init' ? '–' : h.changed },
      { label: tx('spread (inertia)', 'phailao (inertia)'), value: labels ? round(inertia(points, labels, centroids), 1) : '–' }
    );
  }

  // Elbow chart for the "pick K" lesson.
  const elbow = useMemo(() => {
    if (variant !== 'k') return [];
    return [1, 2, 3, 4, 5, 6].map((kk) => {
      const r = kmeans(points, kk, 3);
      return { k: kk, v: inertia(points, r.labels, r.centroids) };
    });
  }, [variant, points]);

  // "Show the maths" rows for the current lesson and step, with live numbers.
  const fmtP = (p) => `(${round(p.x, 2)}, ${round(p.y, 2)})`;
  const mathsRows = [];
  if (variant === 'intro') {
    const a = points[0];
    const b = points[1];
    const c = points[points.length - 1];
    mathsRows.push(
      { label: tx('distance between two points', 'do points ka faasla'), f: 'd(a, b) = √((xa − xb)² + (ya − yb)²)' },
      { f: `d(${fmtP(a)}, ${fmtP(b)})`, v: round(Math.sqrt(dist2(a, b)), 2) },
      { f: `d(${fmtP(a)}, ${fmtP(c)})`, v: round(Math.sqrt(dist2(a, c)), 2) }
    );
  }
  if ((variant === 'k' || variant === 'converge') && labels) {
    mathsRows.push({ label: 'inertia', f: 'Σ ‖xᵢ − c(xᵢ)‖²', v: round(inertia(points, labels, centroids), 2) });
    mathsRows.push({ label: tx('points × K', 'points × K'), f: `n = ${points.length}, K = ${centroids.length}` });
  }
  if (variant === 'assign' && centroids.length) {
    centroids.forEach((c, i) =>
      mathsRows.push({
        label: i === 0 ? tx(`point ${fmtP(focus)} to each centroid`, `point ${fmtP(focus)} se har centroid tak`) : undefined,
        f: `√((${round(focus.x, 2)} − ${round(c.x, 2)})² + (${round(focus.y, 2)} − ${round(c.y, 2)})²)`,
        v: round(Math.sqrt(dist2(focus, c)), 2),
      })
    );
    mathsRows.push({ f: 'cluster = argminₖ d(x, cₖ)', v: assignL[5] + 1 });
  }
  if (variant === 'move' && labels) {
    const mine = points.filter((_, i) => labels[i] === 0);
    if (mine.length) {
      const sx = mine.reduce((t, p) => t + p.x, 0);
      const sy = mine.reduce((t, p) => t + p.y, 0);
      mathsRows.push(
        {
          label: tx('new centroid 1 = mean of its points', 'naya centroid 1 = us ke points ka mean'),
          f: `x̄ = ${round(sx, 2)} / ${mine.length}`,
          v: round(sx / mine.length, 2),
        },
        { f: `ȳ = ${round(sy, 2)} / ${mine.length}`, v: round(sy / mine.length, 2) }
      );
    }
  }

  return (
    <>
      <Stage
        label={`${stageLabel} · ${tx('click to add points', 'click kar ke point daalein')}${canDragCentroids ? ' · ' + tx('drag the diamonds', 'diamonds drag karein') : ''}`}
      >
        <svg
          ref={svgRef}
          className="diagram"
          viewBox={`0 0 ${s.w} ${s.h}`}
          role="img"
          aria-label={tx('Clustering diagram: points and centroids', 'Clustering diagram: points aur centroids')}
          onPointerMove={drag.move}
          onPointerUp={drag.end}
          onPointerLeave={drag.end}
        >
          <Grid s={s} />
          <rect
            x={s.sx(0)}
            y={s.sy(10)}
            width={s.sx(10) - s.sx(0)}
            height={s.sy(0) - s.sy(10)}
            fill="transparent"
            onClick={addPoint}
            style={{ cursor: 'crosshair' }}
          />

          {hulls &&
            centres.map((c, i) => {
              const mine = points.filter((p) => p.group === i);
              const r = Math.sqrt(mean(mine.map((p) => dist2(p, c)))) * 1.9;
              return (
                <motion.ellipse
                  key={'h' + i}
                  initial={{ opacity: 0, rx: 0, ry: 0 }}
                  animate={{ opacity: 1, rx: (r / 10) * (s.w - 48), ry: (r / 10) * (s.h - 46) }}
                  cx={s.sx(c.x)}
                  cy={s.sy(c.y)}
                  fill={step >= 2 ? col(i) : 'var(--ink-3)'}
                  fillOpacity="0.08"
                  stroke={step >= 2 ? col(i) : 'var(--ink-3)'}
                  strokeDasharray="5 5"
                  strokeWidth="1.5"
                />
              );
            })}

          {spokes &&
            labels &&
            points.map((p, i) =>
              labels[i] == null || !centroids[labels[i]] ? null : (
                <motion.line
                  key={'s' + p.id}
                  initial={false}
                  animate={{ x2: s.sx(centroids[labels[i]].x), y2: s.sy(centroids[labels[i]].y) }}
                  transition={spring}
                  x1={s.sx(p.x)}
                  y1={s.sy(p.y)}
                  stroke={col(labels[i])}
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />
              )
            )}

          {lines &&
            centroids.map((c, i) => {
              const nearestI = assignL[5];
              const win = step >= 2 && i === nearestI;
              return (
                <motion.line
                  key={'d' + i}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1, opacity: step >= 2 && !win ? 0.25 : 1 }}
                  x1={s.sx(lines.x)}
                  y1={s.sy(lines.y)}
                  x2={s.sx(c.x)}
                  y2={s.sy(c.y)}
                  stroke={col(i)}
                  strokeWidth={win ? 3.5 : 2}
                  strokeDasharray={win ? undefined : '5 4'}
                />
              );
            })}

          {hover != null &&
            points[hover] &&
            centroids.length > 0 &&
            centroids.map((c, j) => (
              <line
                key={'hv' + j}
                x1={s.sx(points[hover].x)}
                y1={s.sy(points[hover].y)}
                x2={s.sx(c.x)}
                y2={s.sy(c.y)}
                stroke={col(j)}
                strokeWidth="1.5"
                strokeDasharray="4 4"
                pointerEvents="none"
              />
            ))}
          {points.map((p, i) => (
            <g key={p.id} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
              <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r="11" fill="transparent" />
              <Dot p={p} label={labels ? labels[i] : null} dim={variant === 'assign' && step === 1 && i !== 5} r={(lines && i === 5) || hover === i ? 9 : 6} />
            </g>
          ))}

          <AnimatePresence>
            {ghosts.map((g, i) => (
              <motion.circle
                key={'g' + i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                cx={s.sx(g.x)}
                cy={s.sy(g.y)}
                r="9"
                fill="none"
                stroke={col(i)}
                strokeWidth="2"
                strokeDasharray="3 3"
              />
            ))}
          </AnimatePresence>
          <AnimatePresence>
            {centroids.map((c, i) => (
              <Centroid key={'c' + i} c={c} i={i} onDown={canDragCentroids ? drag.start(i) : undefined} dragging={canDragCentroids && custom != null} />
            ))}
          </AnimatePresence>

          {hover != null &&
            points[hover] &&
            (() => {
              const p = points[hover];
              const lines2 = [`point (${round(p.x, 1)}, ${round(p.y, 1)})`];
              if (centroids.length) {
                const ds = centroids.map((c) => Math.sqrt(dist2(p, c)));
                const best = ds.indexOf(Math.min(...ds));
                lines2.push(
                  tx(`nearest centroid: ${best + 1}`, `qareebi centroid: ${best + 1}`),
                  tx(`distance: ${round(ds[best], 2)}`, `faasla: ${round(ds[best], 2)}`)
                );
              } else lines2.push(p.group >= 0 ? tx('no label yet', 'abhi koi label nahi') : tx('you added this point', 'yeh point aap ne daala'));
              return <SvgTip x={s.sx(p.x)} y={s.sy(p.y)} lines={lines2} w={s.w} />;
            })()}

          {variant === 'k' && step >= 4 && (
            <g transform={`translate(${s.w - 150}, 20)`}>
              <rect width="136" height="96" rx="10" fill="var(--card)" stroke="var(--line)" />
              <text x="10" y="17" fontSize="10.5" fontWeight="700">
                {tx('Elbow: spread vs K', 'Elbow: phailao vs K')}
              </text>
              {elbow.map((e, i) => {
                const max = elbow[0].v || 1;
                const h = (e.v / max) * 56;
                return (
                  <g key={e.k}>
                    <rect x={12 + i * 20} y={84 - h} width="14" height={h} rx="3" fill={e.k === k ? 'var(--accent)' : 'var(--line-2)'} />
                    <text x={19 + i * 20} y="93" fontSize="8" textAnchor="middle">
                      {e.k}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
        <Readouts items={readouts} />
      </Stage>
      <Maths rows={mathsRows} />

      <TryIt
        title={
          variant === 'intro'
            ? tx('New data', 'Naya data')
            : variant === 'k'
              ? tx('Change K', 'K badlein')
              : tx('Change K or the data, then step again', 'K ya data badlein, phir dobara step karein')
        }
        hint={
          variant === 'intro'
            ? tx(
                'Shuffle the data and step through again. The eye finds groups instantly; the algorithm will have to work for it.',
                'Data shuffle kar ke dobara step karein. Aankh foran groups dhoond leti hai; algorithm ko is ke liye mehnat karni paregi.'
              )
            : variant === 'k'
              ? tx(
                  'Slide K from 1 to 6. Too few and groups get merged; too many and real groups get split. Look for the “elbow” on the last step.',
                  'K ko 1 se 6 tak slide karein. Kam ho to groups mil jaate hain; zyada ho to asal groups toot jaate hain. Aakhri step par “elbow” dhoondein.'
                )
              : variant === 'assign'
                ? tx(
                    'Drag the diamond centroids anywhere. From step 4, every point re-joins whichever centroid is nearest, live. Hover a point to see its distances.',
                    'Diamond centroids ko kahin bhi drag karein. Step 4 se har point foran qareebi centroid se mil jaata hai. Point par mouse le jayen to faaslay dikhenge.'
                  )
                : tx(
                    'Click empty space to add points, change K or shuffle the data, then press Next to run K-Means one step at a time.',
                    'Khaali jagah click kar ke points daalein, K badlein ya data shuffle karein, phir Next daba kar K-Means ek ek qadam chalayein.'
                  )
        }
      >
        {variant !== 'intro' && (
          <Slider
            label={tx('K clusters', 'K clusters')}
            min={1}
            max={6}
            step={1}
            value={k}
            onChange={(v) => {
              setK(v);
              setCustom(null);
            }}
          />
        )}
        <div className="btn-row">
          <button
            className="btn sm"
            onClick={() => {
              setSeed((v) => v + 1);
              setExtra([]);
              setCustom(null);
            }}
          >
            {tx('New data', 'Naya data')}
          </button>
          {variant !== 'intro' && (
            <button
              className="btn sm ghost"
              onClick={() => {
                setSeed(7);
                setK(3);
                setExtra([]);
                setCustom(null);
              }}
            >
              {tx('Reset', 'Reset')}
            </button>
          )}
        </div>
      </TryIt>
    </>
  );
}
