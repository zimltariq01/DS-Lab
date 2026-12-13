// Small static illustrations for the chapter cards.
export default function ChapterArt({ id }) {
  const common = { width: '100%', height: '100%', viewBox: '0 0 240 130', preserveAspectRatio: 'xMidYMid meet' };
  if (id === 'regression') {
    const pts = [
      [30, 100],
      [55, 88],
      [70, 92],
      [95, 70],
      [118, 74],
      [140, 58],
      [160, 50],
      [185, 40],
      [205, 34],
    ];
    return (
      <svg {...common}>
        {pts.map(([x, y], i) => (
          <line key={'r' + i} x1={x} y1={y} x2={x} y2={112 - (x - 20) * 0.42} stroke="var(--accent)" strokeDasharray="3 3" opacity="0.6" />
        ))}
        <line x1="20" y1="112" x2="220" y2="28" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="6" fill="var(--ink)" stroke="var(--card-2)" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  if (id === 'clustering') {
    const g = [
      { c: [60, 80], col: 'var(--c1)' },
      { c: [130, 40], col: 'var(--c2)' },
      { c: [180, 95], col: 'var(--c3)' },
    ];
    const off = [
      [-14, -8],
      [10, -12],
      [-4, 12],
      [14, 6],
      [-18, 8],
      [4, -2],
      [16, -6],
    ];
    return (
      <svg {...common}>
        {g.map((gg, i) => (
          <g key={i}>
            {off.map(([dx, dy], j) => (
              <line key={j} x1={gg.c[0] + dx} y1={gg.c[1] + dy} x2={gg.c[0]} y2={gg.c[1]} stroke={gg.col} opacity="0.4" />
            ))}
            {off.map(([dx, dy], j) => (
              <circle key={'p' + j} cx={gg.c[0] + dx} cy={gg.c[1] + dy} r="5" fill={gg.col} stroke="var(--card-2)" strokeWidth="1.5" />
            ))}
            <path d={`M${gg.c[0]},${gg.c[1] - 10} l9,7 l-9,7 l-9,-7 z`} fill={gg.col} stroke="var(--ink)" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    );
  }
  if (id === 'neural-network') {
    const L = [
      [
        [40, 45],
        [40, 85],
      ],
      [
        [120, 25],
        [120, 65],
        [120, 105],
      ],
      [[200, 65]],
    ];
    return (
      <svg {...common}>
        {L[0].map((a, i) =>
          L[1].map((b, j) => (
            <line
              key={`${i}${j}`}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke={(i + j) % 2 ? 'var(--c2)' : 'var(--accent)'}
              strokeWidth={1 + ((i + j * 2) % 3) * 1.5}
              opacity="0.8"
            />
          ))
        )}
        {L[1].map((a, j) => (
          <line key={'o' + j} x1={a[0]} y1={a[1]} x2={200} y2={65} stroke={j === 1 ? 'var(--c2)' : 'var(--accent)'} strokeWidth={2 + j} opacity="0.8" />
        ))}
        {L.flat().map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 5 ? 13 : 10} fill={i === 5 ? 'var(--accent)' : 'var(--card)'} stroke="var(--ink)" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  if (id === 'classification') {
    const pts = [
      [40, 30, 0],
      [62, 52, 0],
      [48, 78, 0],
      [86, 40, 0],
      [78, 96, 0],
      [110, 70, 0],
      [150, 30, 1],
      [170, 62, 1],
      [140, 98, 1],
      [196, 44, 1],
      [188, 96, 1],
      [124, 50, 0],
      [158, 80, 1],
    ];
    return (
      <svg {...common}>
        <path d="M95,125 L170,5 L240,5 L240,125 Z" fill="var(--c2)" opacity="0.12" />
        <path d="M0,5 L170,5 L95,125 L0,125 Z" fill="var(--accent)" opacity="0.08" />
        <line x1="95" y1="125" x2="170" y2="5" stroke="var(--ink)" strokeWidth="3" strokeDasharray="7 5" />
        {pts.map(([x, y, t], i) => (
          <circle key={i} cx={x} cy={y} r="6" fill={t ? 'var(--c2)' : 'var(--accent)'} stroke="var(--card-2)" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  if (id === 'evaluation') {
    const cells = [
      ['TP', 'var(--good)', 9],
      ['FP', 'var(--c3)', 2],
      ['FN', 'var(--bad)', 1],
      ['TN', 'var(--c2)', 12],
    ];
    return (
      <svg {...common}>
        {cells.map(([l, c, n], i) => (
          <g key={l} transform={`translate(${60 + (i % 2) * 62},${8 + Math.floor(i / 2) * 58})`}>
            <rect width="56" height="52" rx="10" fill={c} opacity={0.2 + n / 20} />
            <text x="28" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">
              {l}
            </text>
            <text x="28" y="40" textAnchor="middle" fontSize="12" fill="var(--ink)" className="mono">
              {n}
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (id === 'python-r') {
    return (
      <svg {...common}>
        <rect x="18" y="18" width="98" height="94" rx="10" fill="var(--ink)" />
        <rect x="124" y="18" width="98" height="94" rx="10" fill="var(--card)" stroke="var(--line-2)" />
        {['df.groupby("city")', '  .marks.mean()', 'np.sum(x)'].map((l, i) => (
          <text key={i} x="26" y={42 + i * 18} fontSize="9" fontFamily="var(--mono)" fill="var(--bg)">
            {l}
          </text>
        ))}
        {['df |> group_by(city)', '  |> summarise()', 'sum(x)'].map((l, i) => (
          <text key={i} x="132" y={42 + i * 18} fontSize="9" fontFamily="var(--mono)" fill="var(--ink)">
            {l}
          </text>
        ))}
        <text x="67" y="104" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--accent)">
          Python
        </text>
        <text x="173" y="104" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--accent)">
          R
        </text>
      </svg>
    );
  }
  if (id === 'data-prep') {
    const cells = ['72', '?', '88', '900', '45', '?'];
    const fixed = ['72', '74', '88', '90', '45', '74'];
    return (
      <svg {...common}>
        {cells.map((c, i) => (
          <g key={i}>
            <rect
              x="24"
              y={12 + i * 18}
              width="60"
              height="16"
              rx="3"
              fill={c === '?' || c === '900' ? 'var(--accent-soft)' : 'var(--card)'}
              stroke="var(--line-2)"
            />
            <text
              x="54"
              y={24 + i * 18}
              textAnchor="middle"
              fontSize="10"
              fontFamily="var(--mono)"
              fill={c === '?' || c === '900' ? 'var(--accent)' : 'var(--ink)'}
            >
              {c}
            </text>
            <rect x="156" y={12 + i * 18} width="60" height="16" rx="3" fill="var(--card)" stroke="var(--line-2)" />
            <text x="186" y={24 + i * 18} textAnchor="middle" fontSize="10" fontFamily="var(--mono)" fill="var(--ink)">
              {fixed[i]}
            </text>
          </g>
        ))}
        <path d="M96 65 h44 l-8 -7 m8 7 l-8 7" stroke="var(--accent)" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'statistics') {
    const pts = Array.from({ length: 41 }, (_, i) => `${20 + i * 5},${112 - 86 * Math.exp(-(((i - 20) / 7) ** 2))}`).join(' ');
    return (
      <svg {...common}>
        {Array.from({ length: 13 }, (_, i) => {
          const h = 86 * Math.exp(-(((i - 6) / 2.3) ** 2)) * (0.85 + ((i * 37) % 10) / 40);
          return <rect key={i} x={24 + i * 15.5} y={112 - h} width="13" height={h} fill="var(--line-2)" />;
        })}
        <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="3.5" />
        <line x1="120" x2="120" y1="20" y2="112" stroke="var(--ink)" strokeDasharray="4 3" />
      </svg>
    );
  }
  if (id === 'machine-learning') {
    const node = (x, y, l, c = 'var(--card)') => (
      <g>
        <rect x={x - 30} y={y - 11} width="60" height="22" rx="6" fill={c} stroke="var(--ink-2)" />
        <text x={x} y={y + 4} textAnchor="middle" fontSize="9.5" fontFamily="var(--mono)" fill="var(--ink)">
          {l}
        </text>
      </g>
    );
    return (
      <svg {...common}>
        <path d="M120 30 L64 70 M120 30 L176 70 M64 70 L36 108 M64 70 L92 108" stroke="var(--ink-3)" strokeWidth="2" fill="none" />
        {node(120, 26, 'hours>4')}
        {node(64, 70, 'att>70')}
        {node(176, 70, 'pass', 'var(--good-soft)')}
        {node(36, 108, 'fail', 'var(--accent-soft)')}
        {node(92, 108, 'pass', 'var(--good-soft)')}
      </svg>
    );
  }
  if (id === 'deep-learning') {
    return (
      <svg {...common}>
        {[0, 1, 2].map((k) => (
          <g key={k}>
            {Array.from({ length: 16 - k * 5 }, (_, i) => {
              const n = 4 - k;
              const sz = 70 / n;
              return (
                <rect
                  key={i}
                  x={20 + k * 74 + (i % n) * sz}
                  y={30 + Math.floor(i / n) * sz}
                  width={sz - 2}
                  height={sz - 2}
                  fill={k === 2 ? 'var(--accent)' : (i * 7) % 3 ? 'var(--line-2)' : 'var(--c2)'}
                  opacity={k === 2 ? 0.4 + i * 0.15 : 1}
                />
              );
            })}
          </g>
        ))}
        <path d="M96 65 h12 M170 65 h12" stroke="var(--ink-2)" strokeWidth="2.5" />
      </svg>
    );
  }
  if (id === 'sql') {
    return (
      <svg {...common}>
        <ellipse cx="62" cy="26" rx="40" ry="11" fill="var(--c2)" />
        <path d="M22 26 v74 a40 11 0 0 0 80 0 v-74" fill="var(--c2)" style={{ filter: 'brightness(0.85)' }} />
        <ellipse cx="62" cy="26" rx="40" ry="11" fill="var(--c2)" stroke="var(--card)" />
        <path d="M22 52 a40 11 0 0 0 80 0 M22 76 a40 11 0 0 0 80 0" stroke="var(--card)" fill="none" />
        {['SELECT city,', '  SUM(amount)', 'FROM orders', 'GROUP BY city;'].map((l, i) => (
          <text key={i} x="118" y={36 + i * 18} fontSize="10" fontFamily="var(--mono)" fill="var(--ink)">
            {l}
          </text>
        ))}
      </svg>
    );
  }
  if (id === 'big-data') {
    return (
      <svg {...common}>
        {[0, 1, 2].map((w) => (
          <g key={w}>
            <rect x={20 + w * 34} y={20 + w * 30} width="28" height="24" rx="4" fill="var(--ink-2)" />
            <path
              d={`M48 ${32 + w * 30} C 120 ${32 + w * 30}, 120 ${40 + ((w + 1) % 3) * 30}, 168 ${40 + ((w + 1) % 3) * 30}`}
              stroke="var(--accent)"
              fill="none"
              strokeWidth="2"
              opacity="0.7"
            />
            <rect x="168" y={28 + w * 30} width="52" height="24" rx="4" fill={w === 0 ? 'var(--accent)' : 'var(--c3)'} />
            <text x="194" y={44 + w * 30} textAnchor="middle" fontSize="9.5" fontFamily="var(--mono)" fill="var(--card)">
              {['chai 5', 'data 5', 'cric 3'][w]}
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (id === 'visualization') {
    const hs = [40, 66, 52, 86];
    return (
      <svg {...common}>
        <rect x="18" y="14" width="66" height="34" rx="6" fill="var(--card)" stroke="var(--line-2)" />
        <text x="26" y="36" fontSize="15" fontWeight="800" fill="var(--ink)">
          4.2M
        </text>
        <text x="26" y="46" fontSize="7.5" fill="var(--good-text)">
          ▲ 8%
        </text>
        {hs.map((h, i) => (
          <rect key={i} x={110 + i * 28} y={112 - h} width="20" height={h} rx="3" fill={i === 3 ? 'var(--accent)' : 'var(--c3)'} />
        ))}
        <polyline points="20,108 40,92 58,98 78,70" fill="none" stroke="var(--accent)" strokeWidth="3" />
      </svg>
    );
  }
  if (id === 'ethics') {
    return (
      <svg {...common}>
        <path d="M120 14 L160 28 V64 C160 90 140 106 120 116 C100 106 80 90 80 64 V28 Z" fill="var(--good-soft)" stroke="var(--good)" strokeWidth="3" />
        <rect x="104" y="58" width="32" height="26" rx="4" fill="var(--good)" />
        <path d="M110 58 v-8 a10 10 0 0 1 20 0 v8" fill="none" stroke="var(--good)" strokeWidth="4" />
        {['ali', 'sana'].map((u, i) => (
          <text key={u} x={i ? 176 : 20} y="66" fontSize="9.5" fontFamily="var(--mono)" fill="var(--ink-3)">
            {u}:{i ? '7d1…e9' : '9f3…a1'}
          </text>
        ))}
      </svg>
    );
  }
  const bars = [
    { w: 18, c: 'var(--c2)', l: 'O(1)' },
    { w: 70, c: 'var(--c3)', l: 'O(n)' },
    { w: 110, c: 'var(--c4)', l: 'O(n log n)' },
    { w: 170, c: 'var(--accent)', l: 'O(n²)' },
  ];
  return (
    <svg {...common}>
      {bars.map((b, i) => (
        <g key={i}>
          <path d={`M30,${18 + i * 27} h${b.w} l-6,10 h-${b.w} z`} fill={b.c} />
          <path d={`M24,${28 + i * 27} h${b.w} v4 h-${b.w} z`} fill={b.c} style={{ filter: 'brightness(0.7)' }} />
          <text x={36 + b.w} y={28 + i * 27} fontSize="10" fontFamily="var(--mono)" fill="var(--ink-2)">
            {b.l}
          </text>
        </g>
      ))}
    </svg>
  );
}
