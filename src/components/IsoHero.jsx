import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gauss, kmeans, mean, rng, round } from '../lib/math.js';

// Isometric projection: grid units → screen pixels.
const K = 26;
const CX = 280;
const CY = 112;
const iso = (x, y, z = 0) => [CX + (x - y) * K * 0.866, CY + (x + y) * K * 0.5 - z * K];
const P = (a) => a.map((p) => p.join(',')).join(' ');
const COLS = ['var(--c1)', 'var(--c2)', 'var(--c3)'];

function makePoints(seed) {
  const r = rng(seed);
  const groups = [
    { c: [2.2 + r() * 1.2, 2.4 + r() * 1.2], z: 1.2 + r() },
    { c: [6.6 + r() * 1.0, 2.6 + r() * 1.4], z: 2.4 + r() },
    { c: [4.2 + r() * 1.4, 6.6 + r() * 1.0], z: 3.6 + r() },
  ];
  const out = [];
  groups.forEach((g) => {
    for (let i = 0; i < 8; i++) {
      out.push({
        id: out.length,
        x: Math.min(9.6, Math.max(0.4, g.c[0] + gauss(r) * 0.75)),
        y: Math.min(9.6, Math.max(0.4, g.c[1] + gauss(r) * 0.75)),
        z: Math.max(0.4, g.z + gauss(r) * 0.45),
        d: r() * 2,
      });
    }
  });
  return out;
}

function Cube({ x, y, h, col, delay }) {
  const s = 0.9;
  const top = [iso(x, y, h), iso(x + s, y, h), iso(x + s, y + s, h), iso(x, y + s, h)];
  const left = [iso(x, y + s, h), iso(x + s, y + s, h), iso(x + s, y + s, 0), iso(x, y + s, 0)];
  const right = [iso(x + s, y, h), iso(x + s, y + s, h), iso(x + s, y + s, 0), iso(x + s, y, 0)];
  return (
    <motion.g initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, type: 'spring', stiffness: 120, damping: 14 }}>
      <polygon points={P(left)} fill={col} style={{ filter: 'brightness(0.78)' }} />
      <polygon points={P(right)} fill={col} style={{ filter: 'brightness(0.62)' }} />
      <polygon points={P(top)} fill={col} />
    </motion.g>
  );
}

export default function IsoHero() {
  const [seed, setSeed] = useState(42);
  const [clustered, setClustered] = useState(false);
  const [hover, setHover] = useState(null);
  const [bounce, setBounce] = useState({});
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef(null);
  const pts = useMemo(() => makePoints(seed), [seed]);
  const km = useMemo(() => kmeans(pts, 3, 5), [pts]);

  // Cluster automatically shortly after load and after every shuffle.
  useEffect(() => {
    setClustered(false);
    const t = setTimeout(() => setClustered(true), 1300);
    return () => clearTimeout(t);
  }, [seed]);

  const centroids = km.centroids.map((c, k) => {
    const mine = pts.filter((_, i) => km.labels[i] === k);
    return { ...c, z: mean(mine.map((p) => p.z)) + 1.1 };
  });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };

  const sorted = [...pts].sort((a, b) => a.x + a.y - (b.x + b.y));
  const hp = hover != null ? pts[hover] : null;

  return (
    <div className="hero-art-wrap">
      <svg
        ref={ref}
        className="hero-art"
        viewBox="0 0 560 440"
        role="img"
        aria-label="Interactive isometric scatter plot"
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <motion.g animate={{ x: tilt.x * -6, y: tilt.y * -4 }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
          <polygon points={P([iso(0, 10), iso(10, 10), iso(10, 10, -0.45), iso(0, 10, -0.45)])} fill="var(--line-2)" />
          <polygon points={P([iso(10, 0), iso(10, 10), iso(10, 10, -0.45), iso(10, 0, -0.45)])} fill="var(--line)" />
          <polygon points={P([iso(0, 0), iso(10, 0), iso(10, 10), iso(0, 10)])} fill="var(--card)" stroke="var(--line-2)" strokeWidth="1.5" />
          {Array.from({ length: 9 }, (_, i) => i + 1).map((i) => (
            <g key={i} stroke="var(--line)" strokeWidth="1">
              <line x1={iso(i, 0)[0]} y1={iso(i, 0)[1]} x2={iso(i, 10)[0]} y2={iso(i, 10)[1]} />
              <line x1={iso(0, i)[0]} y1={iso(0, i)[1]} x2={iso(10, i)[0]} y2={iso(10, i)[1]} />
            </g>
          ))}
          <line x1={iso(0, 0)[0]} y1={iso(0, 0)[1]} x2={iso(0, 0, 6)[0]} y2={iso(0, 0, 6)[1]} stroke="var(--ink-3)" strokeWidth="2" strokeLinecap="round" />
          {[
            ['z', iso(0, 0, 6), 8, 4],
            ['x', iso(10.6, 0), 0, 4],
            ['y', iso(0, 10.8), -6, 4],
          ].map(([t, p, dx, dy]) => (
            <text key={t} x={p[0] + dx} y={p[1] + dy} fontSize="12" fill="var(--ink-3)" fontFamily="var(--mono)">
              {t}
            </text>
          ))}
          <Cube x={8.9} y={0.1} h={0.9} col="var(--c2)" delay={0.5} />
          <Cube x={8.9} y={1.1} h={1.6} col="var(--c3)" delay={0.6} />
          <Cube x={8.9} y={2.1} h={2.4} col="var(--accent)" delay={0.7} />

          {/* territory rings under each centroid */}
          {clustered &&
            centroids.map((c, k) => {
              const p = iso(c.x, c.y);
              return (
                <motion.ellipse
                  key={'ring' + k}
                  cx={p[0]}
                  cy={p[1]}
                  initial={{ rx: 0, ry: 0, opacity: 0 }}
                  animate={{ rx: 46, ry: 23, opacity: 1 }}
                  transition={{ delay: 0.3 + k * 0.1 }}
                  fill={COLS[k]}
                  fillOpacity="0.1"
                  stroke={COLS[k]}
                  strokeDasharray="4 4"
                />
              );
            })}
        </motion.g>

        {/* points sit on a layer that moves a little more: depth parallax */}
        <motion.g animate={{ x: tilt.x * -12, y: tilt.y * -8 }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
          {sorted.map((p) => {
            const i = p.id;
            const [fx, fy] = iso(p.x, p.y, 0);
            const [px, py] = iso(p.x, p.y, p.z);
            const col = clustered ? COLS[km.labels[i]] : 'var(--ink-3)';
            return (
              <g key={i}>
                <motion.ellipse
                  initial={false}
                  animate={{ cx: fx, cy: fy }}
                  rx="7"
                  ry="3.5"
                  fill="var(--ink)"
                  opacity="0.13"
                  transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                />
                <motion.g
                  initial={{ opacity: 0, y: -40 }}
                  animate={{ opacity: 1, y: bounce[i] ? [0, -34, 0, -10, 0] : [0, -7, 0] }}
                  transition={{
                    opacity: { delay: 0.2 + i * 0.03, duration: 0.4 },
                    y: bounce[i] ? { duration: 0.9 } : { delay: 0.2 + p.d, duration: 2.6 + p.d, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  style={{ cursor: 'pointer' }}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => {
                    setBounce((b) => ({ ...b, [i]: Date.now() }));
                    setTimeout(() => setBounce((b) => ({ ...b, [i]: 0 })), 950);
                  }}
                >
                  <motion.line
                    initial={false}
                    animate={{ x1: fx, y1: fy, x2: px, y2: py, stroke: col }}
                    strokeWidth="1.5"
                    strokeDasharray="2 3"
                    opacity="0.7"
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                  />
                  <motion.circle
                    initial={false}
                    animate={{ cx: px, cy: py, fill: col, r: hover === i ? 10 : 7.5 }}
                    stroke="var(--card)"
                    strokeWidth="2"
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                  />
                  <circle cx={px - 2.2} cy={py - 2.4} r="2.2" fill="white" opacity="0.55" pointerEvents="none" />
                  <circle cx={px} cy={py} r="14" fill="transparent" />
                </motion.g>
              </g>
            );
          })}

          {/* centroids drop in from above once clustered */}
          {clustered &&
            centroids.map((c, k) => {
              const [x, y] = iso(c.x, c.y, c.z);
              return (
                <motion.g
                  key={'c' + k + seed}
                  initial={{ x, y: y - 80, opacity: 0 }}
                  animate={{ x, y, opacity: 1 }}
                  transition={{ delay: 0.2 + k * 0.12, type: 'spring', stiffness: 140, damping: 12 }}
                  pointerEvents="none"
                >
                  <path d="M0,-14 L13,-5 L0,4 L-13,-5 Z" fill={COLS[k]} stroke="var(--card)" strokeWidth="2" />
                  <path d="M-13,-5 L0,4 L0,11 L-13,2 Z" fill={COLS[k]} style={{ filter: 'brightness(0.8)' }} />
                  <path d="M13,-5 L0,4 L0,11 L13,2 Z" fill={COLS[k]} style={{ filter: 'brightness(0.62)' }} />
                </motion.g>
              );
            })}

          {hp &&
            (() => {
              const [px, py] = iso(hp.x, hp.y, hp.z);
              const lines = [
                `point #${hp.id + 1}`,
                `x ${round(hp.x, 1)} · y ${round(hp.y, 1)} · z ${round(hp.z, 1)}`,
                clustered ? `cluster ${km.labels[hp.id] + 1}` : 'not clustered yet',
              ];
              const w = 190;
              const left = px + 16 + w > 560 ? px - 16 - w : px + 16;
              return (
                <g pointerEvents="none">
                  <rect x={left} y={py - 62} width={w} height="58" rx="10" fill="var(--ink)" />
                  {lines.map((l, j) => (
                    <text key={j} x={left + 12} y={py - 42 + j * 16} fontSize="11.5" fontFamily="var(--mono)" fontWeight={j ? 400 : 700} fill="var(--bg)">
                      {l}
                    </text>
                  ))}
                </g>
              );
            })()}
        </motion.g>

        <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <rect x="14" y="312" width="164" height="58" rx="12" fill="var(--card)" stroke="var(--line)" />
          <text x="28" y="335" fontSize="11" fill="var(--ink-3)" fontFamily="var(--mono)">
            k-means · k = 3
          </text>
          {COLS.map((c, k) => (
            <circle key={k} cx={34 + k * 16} cy="352" r="5" fill={clustered ? c : 'var(--ink-3)'} />
          ))}
          <text x="82" y="356" fontSize="11.5" fontWeight="700" fill="var(--ink)">
            {clustered ? 'converged ✓' : 'running…'}
          </text>
        </motion.g>
      </svg>
      <div className="hero-art-controls">
        <button className="btn sm" onClick={() => setSeed((s) => s + 1)}>
          Shuffle data
        </button>
        <button className="btn sm" onClick={() => setClustered((c) => !c)}>
          {clustered ? 'Un-cluster' : 'Run K-Means'}
        </button>
        <span className="faint" style={{ fontSize: '0.82rem' }}>
          Hover or click a point
        </span>
      </div>
    </div>
  );
}
