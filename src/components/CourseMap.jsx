import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { useProgress } from '../lib/progress.jsx';

// An isometric "lab floor": one station per chapter, joined by pipes that
// carry data packets. Hover a station to lift it, click it to open the chapter.

const K = 34;
const CX = 120;
const CY = 40;
const iso = (x, y, z = 0) => [CX + (x - y) * K * 0.866, CY + (x + y) * K * 0.5 - z * K];
const P = (pts) => pts.map((p) => p.join(',')).join(' ');

// Stations snake across the floor five to a row: 1 2 3 4 5, then 10 9 8 7 6.
const PER_ROW = 5;
const stationAt = (i) => {
  const row = Math.floor(i / PER_ROW);
  const col = row % 2 === 0 ? i % PER_ROW : PER_ROW - 1 - (i % PER_ROW);
  return { x: 0.6 + col * 4.2, y: 0.6 + row * 5.2 };
};
const SIZE = 2.6;
const HEIGHT = 0.35;

function Box({ x, y, z = 0, w, d, h, top, side1, side2, stroke = 'none' }) {
  const t = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const l = [iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)];
  const r = [iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)];
  return (
    <g>
      <polygon points={P(l)} fill={side1} stroke={stroke} />
      <polygon points={P(r)} fill={side2} stroke={stroke} />
      <polygon points={P(t)} fill={top} stroke={stroke} />
    </g>
  );
}

// Little props that sit on top of each station.
function Prop({ id, x, y, z }) {
  const cx = x + SIZE / 2;
  const cy = y + SIZE / 2;
  if (id === 'regression') {
    const pts = [
      [-0.8, 0.8, 0.35],
      [-0.4, 0.4, 0.75],
      [0, 0, 0.7],
      [0.4, -0.4, 1.2],
      [0.8, -0.8, 1.35],
    ];
    const a = iso(cx - 1, cy + 1, z + 0.3);
    const b = iso(cx + 1, cy - 1, z + 1.5);
    return (
      <g>
        {pts.map(([dx, dy, h], i) => {
          const base = iso(cx + dx, cy + dy, z);
          const top = iso(cx + dx, cy + dy, z + h);
          return (
            <g key={i}>
              <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke="var(--ink-3)" strokeDasharray="2 3" />
              <circle cx={top[0]} cy={top[1]} r="5" fill="var(--ink)" stroke="var(--card)" strokeWidth="1.5" />
            </g>
          );
        })}
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--accent)" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );
  }
  if (id === 'clustering') {
    const groups = [
      { c: [-0.6, -0.5], col: 'var(--c1)' },
      { c: [0.6, -0.3], col: 'var(--c2)' },
      { c: [0, 0.7], col: 'var(--c3)' },
    ];
    const off = [
      [0, 0],
      [0.25, 0.1],
      [-0.2, 0.2],
      [0.1, -0.25],
    ];
    return (
      <g>
        {groups.map((g, i) => (
          <g key={i}>
            {off.map(([dx, dy], j) => {
              const p = iso(cx + g.c[0] + dx, cy + g.c[1] + dy, z + 0.12);
              return <circle key={j} cx={p[0]} cy={p[1]} r="4.5" fill={g.col} stroke="var(--card)" strokeWidth="1.2" />;
            })}
          </g>
        ))}
      </g>
    );
  }
  if (id === 'neural-network') {
    const layers = [
      [
        [-0.7, -0.4],
        [-0.7, 0.4],
      ],
      [
        [0, -0.8],
        [0, 0],
        [0, 0.8],
      ],
      [[0.7, 0]],
    ];
    const pos = layers.map((l) => l.map(([dx, dy]) => iso(cx + dx, cy + dy, z + 0.9)));
    return (
      <g>
        {pos[0].map((a, i) =>
          pos[1].map((b, j) => (
            <line key={`${i}${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={(i + j) % 2 ? 'var(--c2)' : 'var(--accent)'} strokeWidth="1.5" />
          ))
        )}
        {pos[1].map((a, j) => (
          <line key={'o' + j} x1={a[0]} y1={a[1]} x2={pos[2][0][0]} y2={pos[2][0][1]} stroke="var(--accent)" strokeWidth="1.5" />
        ))}
        {pos.flat().map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i === 5 ? 6.5 : 5} fill={i === 5 ? 'var(--accent)' : 'var(--card)'} stroke="var(--ink)" strokeWidth="1.5" />
        ))}
      </g>
    );
  }
  if (id === 'classification') {
    const pts = [
      [-0.7, -0.5, 1],
      [-0.4, -0.8, 1],
      [-0.8, 0.1, 1],
      [0.5, 0.6, 2],
      [0.8, 0.2, 2],
      [0.2, 0.9, 2],
    ];
    const a = iso(cx - 1, cy + 1, z + 0.05);
    const b = iso(cx + 1, cy - 1, z + 0.05);
    return (
      <g>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 3" />
        {pts.map(([dx, dy, c], i) => {
          const p = iso(cx + dx, cy + dy, z + 0.12);
          return <circle key={i} cx={p[0]} cy={p[1]} r="4.5" fill={`var(--c${c})`} stroke="var(--card)" strokeWidth="1.2" />;
        })}
      </g>
    );
  }
  if (id === 'evaluation') {
    const tiles = [
      [-0.5, -0.5, 'var(--good)', 1.0],
      [0.5, -0.5, 'var(--bad)', 0.3],
      [-0.5, 0.5, 'var(--bad)', 0.25],
      [0.5, 0.5, 'var(--good)', 0.8],
    ];
    return (
      <g>
        {tiles.map(([dx, dy, c, h], i) => (
          <Box key={i} x={cx + dx - 0.42} y={cy + dy - 0.42} z={z} w={0.84} d={0.84} h={h * 0.8} top={c} side1={c} side2={c} />
        ))}
      </g>
    );
  }
  if (id === 'python-r') {
    return (
      <g>
        <Box x={cx - 0.95} y={cy - 0.5} z={z} w={0.8} d={1} h={0.9} top="var(--c2)" side1="var(--c2)" side2="var(--c2)" />
        <Box x={cx + 0.15} y={cy - 0.5} z={z} w={0.8} d={1} h={0.6} top="var(--c4)" side1="var(--c4)" side2="var(--c4)" />
        {[
          ['py', cx - 0.55, 0.9],
          ['R', cx + 0.55, 0.6],
        ].map(([l, x, h]) => {
          const p = iso(x, cy, z + h + 0.05);
          return (
            <text key={l} x={p[0]} y={p[1] + 4} textAnchor="middle" fontSize="12" fontWeight="800" fontFamily="var(--mono)" style={{ fill: 'var(--card)' }}>
              {l}
            </text>
          );
        })}
      </g>
    );
  }
  if (id === 'data-prep') {
    const dots = [
      [-0.7, -0.6, 'var(--bad)'],
      [-0.2, -0.8, 'var(--ink-3)'],
      [-0.8, 0, 'var(--ink-3)'],
      [0.4, 0.3, 'var(--good)'],
      [0.7, 0.7, 'var(--good)'],
      [0.2, 0.8, 'var(--good)'],
    ];
    const a = iso(cx - 0.2, cy + 0.2, z + 0.05);
    const b = iso(cx + 0.9, cy - 0.9, z + 0.05);
    return (
      <g>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--ink-2)" strokeWidth="5" strokeLinecap="round" />
        {dots.map(([dx, dy, c], i) => {
          const q = iso(cx + dx, cy + dy, z + 0.12);
          return <circle key={i} cx={q[0]} cy={q[1]} r="4.5" fill={c} stroke="var(--card)" strokeWidth="1.2" />;
        })}
      </g>
    );
  }
  if (id === 'statistics') {
    const pts = Array.from({ length: 21 }, (_, i) => {
      const t = -1 + i / 10;
      return iso(cx + t, cy, z + 0.05 + 1.3 * Math.exp(-((t * 2.2) ** 2)));
    });
    return <polyline points={P(pts)} fill="none" stroke="var(--accent)" strokeWidth="3.5" strokeLinejoin="round" />;
  }
  if (id === 'machine-learning') {
    const trees = [
      [-0.6, -0.4, 1],
      [0.5, -0.5, 1.3],
      [0, 0.6, 0.9],
    ];
    return (
      <g>
        {trees.map(([dx, dy, h], i) => {
          const b0 = iso(cx + dx, cy + dy, z);
          const b1 = iso(cx + dx, cy + dy, z + h);
          return (
            <g key={i}>
              <line x1={b0[0]} y1={b0[1]} x2={b1[0]} y2={b1[1]} stroke="var(--ink-2)" strokeWidth="3" />
              <circle cx={b1[0]} cy={b1[1]} r="11" fill={i === 1 ? 'var(--accent)' : 'var(--good)'} stroke="var(--card)" strokeWidth="1.5" />
            </g>
          );
        })}
      </g>
    );
  }
  if (id === 'deep-learning') {
    return (
      <g>
        {[0, 1, 2].map((k) => (
          <Box
            key={k}
            x={cx - 0.8 + k * 0.25}
            y={cy - 0.8 + k * 0.25}
            z={z + k * 0.35}
            w={1.3 - k * 0.3}
            d={1.3 - k * 0.3}
            h={0.12}
            top={['var(--c2)', 'var(--c3)', 'var(--accent)'][k]}
            side1="var(--ink-3)"
            side2="var(--ink-3)"
          />
        ))}
      </g>
    );
  }
  if (id === 'sql') {
    const r = 0.75;
    const disc = (h, fill) => {
      const pts = Array.from({ length: 24 }, (_, i) => iso(cx + r * Math.cos((i / 24) * 2 * Math.PI), cy + r * Math.sin((i / 24) * 2 * Math.PI), z + h));
      return <polygon points={P(pts)} fill={fill} stroke="var(--ink-2)" strokeWidth="1.2" />;
    };
    return (
      <g>
        {disc(0.05, 'var(--c2)')}
        {disc(0.4, 'var(--c2)')}
        {disc(0.75, 'var(--c2)')}
        {disc(1.1, 'var(--accent-soft)')}
      </g>
    );
  }
  if (id === 'big-data') {
    const spots = [
      [-0.7, -0.7],
      [0.2, -0.7],
      [-0.7, 0.2],
      [0.2, 0.2],
    ];
    return (
      <g>
        {spots.map(([dx, dy], i) => (
          <Box
            key={i}
            x={cx + dx}
            y={cy + dy}
            z={z}
            w={0.55}
            d={0.55}
            h={0.5 + (i % 2) * 0.5}
            top={i === 3 ? 'var(--accent)' : 'var(--ink-2)'}
            side1="var(--ink)"
            side2="var(--ink-3)"
          />
        ))}
      </g>
    );
  }
  if (id === 'visualization') {
    const hs = [0.4, 0.8, 0.6, 1.2];
    const tops = hs.map((h, i) => iso(cx - 0.75 + i * 0.5, cy + 0.2, z + h + 0.3));
    return (
      <g>
        {hs.map((h, i) => (
          <Box key={i} x={cx - 0.95 + i * 0.5} y={cy} z={z} w={0.36} d={0.36} h={h} top="var(--c3)" side1="var(--c3)" side2="var(--c3)" />
        ))}
        <polyline points={P(tops)} fill="none" stroke="var(--accent)" strokeWidth="3" />
      </g>
    );
  }
  if (id === 'ethics') {
    const top = iso(cx, cy, z + 1.4);
    return (
      <g>
        <Box x={cx - 0.55} y={cy - 0.55} z={z} w={1.1} d={1.1} h={0.75} top="var(--good)" side1="var(--good)" side2="var(--good-text)" />
        <path d={`M${top[0] - 13},${top[1] + 18} v-10 a13,13 0 0 1 26,0 v10`} fill="none" stroke="var(--ink-2)" strokeWidth="4" />
      </g>
    );
  }
  // big-o: a staircase of growing columns
  const cols = [
    { dx: -0.9, h: 0.2, c: 'var(--c2)' },
    { dx: -0.3, h: 0.5, c: 'var(--c3)' },
    { dx: 0.3, h: 0.9, c: 'var(--c4)' },
    { dx: 0.9, h: 1.6, c: 'var(--accent)' },
  ];
  return (
    <g>
      {cols.map((c, i) => (
        <Box key={i} x={cx + c.dx - 0.22} y={cy - 0.22} z={z} w={0.44} d={0.44} h={c.h} top={c.c} side1={c.c} side2={c.c} />
      ))}
    </g>
  );
}

function Station({ ch, st, i, hovered, setHovered, done }) {
  const nav = useNavigate();
  const { t } = useLang();
  const lift = hovered ? 0.35 : 0;
  const z = HEIGHT + lift;
  const complete = done === ch.lessons.length;
  return (
    <motion.g
      style={{ cursor: 'pointer' }}
      onPointerEnter={() => setHovered(i)}
      onPointerLeave={() => setHovered(null)}
      onClick={() => nav(`/${ch.id}`)}
      role="link"
      tabIndex={0}
      aria-label={t('map.open', { num: ch.num, title: ch.title })}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') nav(`/${ch.id}`);
      }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 110, damping: 15 }}
    >
      {/* shadow */}
      <polygon
        points={P([iso(st.x, st.y), iso(st.x + SIZE, st.y), iso(st.x + SIZE, st.y + SIZE), iso(st.x, st.y + SIZE)])}
        fill="var(--ink)"
        opacity={hovered ? 0.16 : 0.08}
      />
      <motion.g animate={{ y: hovered ? -10 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
        <Box
          x={st.x}
          y={st.y}
          z={0}
          w={SIZE}
          d={SIZE}
          h={HEIGHT}
          top={hovered ? 'var(--accent-soft)' : 'var(--card)'}
          side1="var(--line-2)"
          side2="var(--line)"
          stroke="var(--line-2)"
        />
        <Prop id={ch.id} x={st.x} y={st.y} z={HEIGHT} />
        {complete && (
          <g transform={`translate(${iso(st.x + SIZE, st.y, z)[0] - 4}, ${iso(st.x + SIZE, st.y, z)[1] - 16})`}>
            <circle r="11" fill="var(--good)" />
            <path d="M-5 0 l3.5 3.5 l6.5 -7" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </motion.g>
    </motion.g>
  );
}

// Labels are drawn after every station so no station can cover them.
function StationLabel({ ch, st, hovered, done }) {
  const { t } = useLang();
  const label = iso(st.x + SIZE / 2, st.y + SIZE + 1.0, 0);
  const w = Math.max(120, (String(ch.num).length + ch.title.length + 2) * 6.9 + 20);
  return (
    <g transform={`translate(${label[0]}, ${label[1] + 4})`} pointerEvents="none">
      <rect x={-w / 2} y="-12" width={w} height="40" rx="10" fill={hovered ? 'var(--ink)' : 'var(--card)'} stroke="var(--line)" />
      <text y="4" textAnchor="middle" fontSize="12.5" fontWeight="700" style={{ fill: hovered ? 'var(--bg)' : 'var(--ink)' }}>
        {ch.num}. {ch.title}
      </text>
      <text y="20" textAnchor="middle" fontSize="10.5" fontFamily="var(--mono)" style={{ fill: hovered ? 'var(--bg)' : 'var(--ink-3)' }}>
        {t('map.lessons', { done, total: ch.lessons.length })}
      </text>
    </g>
  );
}

export default function CourseMap() {
  const [hovered, setHovered] = useState(null);
  const { isDone } = useProgress();
  const { t } = useLang();
  const chapters = useChapters();
  const still = useReducedMotion();
  const STATIONS = chapters.map((_, i) => stationAt(i));
  const rows = Math.ceil(chapters.length / PER_ROW);
  const FLOOR = { x0: -0.4, x1: 0.6 + (PER_ROW - 1) * 4.2 + SIZE + 1, y0: -0.6, y1: 0.6 + (rows - 1) * 5.2 + SIZE + 1.6 };
  // pipe path through the centre of each station's front edge
  const mids = STATIONS.map((st) => iso(st.x + SIZE / 2, st.y + SIZE / 2, HEIGHT / 2));
  const pipeD = mids.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const F = FLOOR;
  const floor = [iso(F.x0, F.y0), iso(F.x1, F.y0), iso(F.x1, F.y1), iso(F.x0, F.y1)];
  const xs = floor.map((p) => p[0]);
  const ys = floor.map((p) => p[1]);
  const vb = [Math.min(...xs) - 10, Math.min(...ys) - 50, Math.max(...xs) - Math.min(...xs) + 20, Math.max(...ys) - Math.min(...ys) + 80];
  return (
    <div className="card course-map">
      <div className="course-map-head">
        <div>
          <span className="eyebrow">{t('map.eyebrow')}</span>
          <h2>{t('map.title')}</h2>
        </div>
        <p className="muted">{t('map.text')}</p>
      </div>
      <svg viewBox={vb.join(' ')} className="course-map-svg" role="group" aria-label={t('map.aria')}>
        <polygon points={P(floor)} fill="var(--bg-2)" stroke="var(--line)" />
        {Array.from({ length: Math.ceil(F.x1 - F.x0) }, (_, i) => Math.ceil(F.x0) + i).map((i) => (
          <line key={'gx' + i} x1={iso(i, F.y0)[0]} y1={iso(i, F.y0)[1]} x2={iso(i, F.y1)[0]} y2={iso(i, F.y1)[1]} stroke="var(--line)" strokeWidth="0.8" />
        ))}
        {Array.from({ length: Math.ceil(F.y1 - F.y0) }, (_, i) => Math.ceil(F.y0) + i).map((i) => (
          <line key={'gy' + i} x1={iso(F.x0, i)[0]} y1={iso(F.x0, i)[1]} x2={iso(F.x1, i)[0]} y2={iso(F.x1, i)[1]} stroke="var(--line)" strokeWidth="0.8" />
        ))}
        {/* pipe */}
        <path d={pipeD} fill="none" stroke="var(--line-2)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d={pipeD} fill="none" stroke="var(--card)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* packets flowing along the pipe */}
        {!still &&
          Array.from({ length: 7 }, (_, i) => (
            <circle key={i} r="4.5" fill={['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'][i % 4]} stroke="var(--card)" strokeWidth="1.5">
              <animateMotion dur="7s" repeatCount="indefinite" begin={`${-i}s`} path={pipeD} />
            </circle>
          ))}
        {/* draw stations back to front */}
        {STATIONS.map((st, i) => ({ st, i }))
          .sort((a, b) => a.st.x + a.st.y - (b.st.x + b.st.y))
          .map(({ st, i }) => (
            <Station
              key={i}
              ch={chapters[i]}
              st={st}
              i={i}
              hovered={hovered === i}
              setHovered={setHovered}
              done={chapters[i].lessons.filter((_, j) => isDone(chapters[i].id, j + 1)).length}
            />
          ))}
        {STATIONS.map((st, i) => (
          <StationLabel
            key={'l' + i}
            ch={chapters[i]}
            st={st}
            hovered={hovered === i}
            done={chapters[i].lessons.filter((_, j) => isDone(chapters[i].id, j + 1)).length}
          />
        ))}
      </svg>
    </div>
  );
}
