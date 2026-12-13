import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { W, H } from '../components/Plot.jsx';
import { Maths, Readouts, Slider, Stage, TryIt } from '../components/Controls.jsx';
import { rng } from '../lib/math.js';
import { useLang } from '../i18n/LangContext.jsx';
import shop, { CUSTOMERS, ORDERS, STUDENTS } from '../data/datasets/shop.js';

const fmt = (n) => n.toLocaleString('en-US');

/* ---------- tiny query helpers (also unit tested) ---------- */
export function runSelect({ min = null, desc = false, limit = null } = {}) {
  let rows = STUDENTS.slice();
  if (min != null) rows = rows.filter((r) => r.marks >= min);
  if (desc) rows = rows.sort((a, b) => b.marks - a.marks);
  if (limit != null) rows = rows.slice(0, limit);
  return rows;
}

export function groupOrders({ minCount = 0, sort = false } = {}) {
  const map = new Map();
  for (const o of ORDERS) {
    const g = map.get(o.city) ?? { city: o.city, n: 0, sum: 0 };
    g.n += 1;
    g.sum += o.amount;
    map.set(o.city, g);
  }
  let groups = [...map.values()].map((g) => ({ ...g, keep: g.n >= minCount }));
  if (sort) groups = groups.sort((a, b) => b.sum - a.sum);
  return groups;
}

export function joinRows(kind = 'inner') {
  const out = [];
  for (const c of CUSTOMERS) {
    const mine = ORDERS.filter((o) => o.customer_id === c.id);
    if (mine.length) mine.forEach((o) => out.push({ name: c.name, item: o.item, amount: o.amount }));
    else if (kind === 'left') out.push({ name: c.name, item: null, amount: null });
  }
  return out;
}

export function spentPerCustomer() {
  return CUSTOMERS.map((c) => ({
    name: c.name,
    spent: ORDERS.filter((o) => o.customer_id === c.id).reduce((a, o) => a + o.amount, 0),
  }));
}

// 64 ids in "arrival order" (a fixed shuffle), and lookups that count comparisons.
export const TABLE = (() => {
  const r = rng(9);
  const ids = Array.from({ length: 64 }, (_, i) => i + 1);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
})();

export function scanCost(table, target) {
  const k = table.indexOf(target);
  return k < 0 ? table.length : k + 1;
}

export function binaryProbes(sorted, target) {
  const probes = [];
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    probes.push({ lo, hi, mid });
    if (sorted[mid] === target) break;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return probes;
}

/* ---------- 1. SELECT / WHERE / ORDER BY / LIMIT ---------- */
const S_COLS = ['id', 'name', 'city', 'section', 'marks'];
const S_X = { id: 34, name: 70, city: 150, section: 236, marks: 300 };
const S_X2 = { name: 60, marks: 170 };

function SelectView({ step }) {
  const { tx } = useLang();
  const [minU, setMinU] = useState(null);
  const [limU, setLimU] = useState(null);
  const min = minU ?? (step >= 2 ? 60 : null);
  const desc = step >= 3;
  const limit = limU ?? (step >= 4 ? 3 : null);
  const proj = step >= 1;
  const rows = runSelect({ min, desc, limit });
  const pos = new Map(rows.map((r, i) => [r.id, i]));
  const shown = proj ? ['name', 'marks'] : S_COLS;
  const colX = (c) => (proj ? (S_X2[c] ?? S_X[c]) : S_X[c]);
  const width = proj ? 220 : 360;
  const query = [
    proj ? 'SELECT name, marks' : 'SELECT *',
    'FROM students',
    min != null && `WHERE marks >= ${min}`,
    desc && 'ORDER BY marks DESC',
    limit != null && `LIMIT ${limit}`,
  ].filter(Boolean);
  return (
    <>
      <Stage dataset={shop} label={tx(`${rows.length} of 10 rows`, `10 mein se ${rows.length} rows`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('The students table being filtered and sorted', 'Students table filter aur sort hota hua')}
        >
          <motion.rect initial={false} animate={{ width }} x="18" y="22" height="24" rx="6" fill="var(--ink)" />
          {S_COLS.map((c) => (
            <motion.text
              key={c}
              initial={false}
              animate={{ x: colX(c), opacity: shown.includes(c) ? 1 : 0 }}
              y="38"
              fontSize="10.5"
              fontWeight="700"
              className="tmono"
              style={{ fill: 'var(--bg)' }}
            >
              {c}
            </motion.text>
          ))}
          {STUDENTS.map((r, i) => {
            const p = pos.get(r.id);
            const inside = p != null;
            const passes = min == null || r.marks >= min;
            return (
              <motion.g
                key={r.id}
                initial={false}
                animate={{ y: 50 + (inside ? p : i) * 25, opacity: inside ? 1 : passes ? 0.18 : 0.12, x: inside ? 0 : 6 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              >
                <motion.rect
                  initial={false}
                  animate={{ width }}
                  x="18"
                  height="22"
                  rx="5"
                  fill={inside && min != null ? 'var(--accent-soft)' : 'var(--card)'}
                  stroke="var(--line)"
                />
                {S_COLS.map((c) => (
                  <motion.text
                    key={c}
                    initial={false}
                    animate={{ x: colX(c), opacity: shown.includes(c) ? 1 : 0 }}
                    y="15"
                    fontSize="10.5"
                    className={c === 'id' ? 'tlbl tmono' : 'tmono'}
                    fontWeight={c === 'marks' ? 700 : 400}
                  >
                    {r[c]}
                  </motion.text>
                ))}
              </motion.g>
            );
          })}
          <g transform={`translate(${proj ? 262 : 392}, 22)`}>
            {proj &&
              query.map((q, i) => (
                <motion.text
                  key={q}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  y={14 + i * 18}
                  fontSize="10"
                  className="tmono"
                  fontWeight={i === query.length - 1 ? 700 : 400}
                >
                  {q}
                </motion.text>
              ))}
          </g>
        </svg>
        <Readouts
          items={[
            { label: tx('columns', 'columns'), value: `${shown.length} / 5`, hl: step === 1 },
            { label: tx('rows returned', 'rows wapas'), value: `${rows.length} / 10`, hl: step >= 2 },
            { label: tx('top marks', 'sab se zyada marks'), value: rows.length ? Math.max(...rows.map((r) => r.marks)) : '–' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('order the database runs it', 'database kis tarteeb mein chalata hai'), f: 'FROM → WHERE → SELECT → ORDER BY → LIMIT' },
          {
            label: tx('rows passing WHERE', 'WHERE se guzarne wali rows'),
            f: min != null ? `marks ≥ ${min}` : tx('no filter', 'koi filter nahi'),
            v: runSelect({ min }).length,
          },
          { label: tx('rows after LIMIT', 'LIMIT ke baad rows'), f: limit != null ? `min(${runSelect({ min }).length}, ${limit})` : '–', v: rows.length },
        ]}
      />
      <TryIt
        title={tx('Write the query with sliders', 'Sliders se query likhein')}
        hint={tx(
          'Move the WHERE threshold and the LIMIT. Rows that fail WHERE fade out; LIMIT only cuts after sorting.',
          'WHERE ki hadd aur LIMIT badlein. WHERE mein fail rows dhundli ho jaati hain; LIMIT sort ke baad hi kaatta hai.'
        )}
      >
        <Slider label="WHERE marks ≥" value={min ?? 0} min={0} max={95} step={5} onChange={(v) => setMinU(v)} />
        <Slider label="LIMIT" value={limit ?? 10} min={1} max={10} step={1} onChange={(v) => setLimU(v)} />
        <div className="btn-row">
          <button
            className="btn sm ghost"
            onClick={() => {
              setMinU(null);
              setLimU(null);
            }}
          >
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 2. GROUP BY / HAVING ---------- */
const CITY_ORDER = ['Lahore', 'Karachi', 'Multan', 'Islamabad'];

function GroupView({ step }) {
  const { tx } = useLang();
  const [havU, setHavU] = useState(null);
  const minCount = havU ?? (step >= 3 ? 3 : 0);
  const sort = step >= 4;
  const groups = groupOrders({ minCount, sort });
  const grouped = step >= 1;
  const sorted = grouped ? [...ORDERS].sort((a, b) => CITY_ORDER.indexOf(a.city) - CITY_ORDER.indexOf(b.city) || a.id - b.id) : ORDERS;
  const yOf = new Map();
  let y = 50;
  let prev = null;
  for (const o of sorted) {
    if (grouped && prev && prev !== o.city) y += 8;
    yOf.set(o.id, y);
    y += 21;
    prev = o.city;
  }
  const keepCity = new Set(groups.filter((g) => g.keep).map((g) => g.city));
  const kept = groups.filter((g) => g.keep);
  return (
    <>
      <Stage dataset={shop} label={grouped ? tx(`${kept.length} groups`, `${kept.length} groups`) : tx('12 orders', '12 orders')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Orders gathered into one group per city', 'Orders har shehar ke group mein jama')}
        >
          <rect x="16" y="24" width="196" height="22" rx="6" fill="var(--ink)" />
          {[
            ['id', 26],
            ['city', 66],
            ['amount', 150],
          ].map(([c, x]) => (
            <text key={c} x={x} y="39" fontSize="10" fontWeight="700" className="tmono" style={{ fill: 'var(--bg)' }}>
              {c}
            </text>
          ))}
          {ORDERS.map((o) => {
            const dim = grouped && step >= 3 && !keepCity.has(o.city);
            return (
              <motion.g
                key={o.id}
                initial={false}
                animate={{ y: yOf.get(o.id), opacity: dim ? 0.25 : 1 }}
                transition={{ type: 'spring', stiffness: 110, damping: 18 }}
              >
                <rect x="16" width="196" height="19" rx="4" fill={grouped && o.city === 'Lahore' ? 'var(--accent-soft)' : 'var(--card)'} stroke="var(--line)" />
                <text x="26" y="13" fontSize="9.5" className="tlbl tmono">
                  {o.id}
                </text>
                <text x="66" y="13" fontSize="9.5" className="tmono">
                  {o.city}
                </text>
                <text x="206" y="13" fontSize="9.5" className="tmono" textAnchor="end">
                  {o.amount}
                </text>
              </motion.g>
            );
          })}
          {step >= 2 && (
            <g>
              <rect x="234" y="24" width="190" height="22" rx="6" fill="var(--ink)" />
              {[
                ['city', 244],
                ['COUNT', 320],
                ['SUM', 372],
              ].map(([c, x]) => (
                <text key={c} x={x} y="39" fontSize="10" fontWeight="700" className="tmono" style={{ fill: 'var(--bg)' }}>
                  {c}
                </text>
              ))}
              {groups.map((g, i) => (
                <motion.g
                  key={g.city}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: g.keep ? 1 : 0.3, x: 0, y: 52 + i * 30 }}
                  transition={{ type: 'spring', stiffness: 110, damping: 18 }}
                >
                  <rect x="234" width="190" height="26" rx="5" fill={g.keep && step >= 3 ? 'var(--accent-soft)' : 'var(--card)'} stroke="var(--line)" />
                  <text x="244" y="17" fontSize="10.5" className="tmono" fontWeight="700">
                    {g.city}
                  </text>
                  <text x="336" y="17" fontSize="10.5" className="tmono" textAnchor="end">
                    {g.n}
                  </text>
                  <text x="414" y="17" fontSize="10.5" className="tmono" textAnchor="end">
                    {fmt(g.sum)}
                  </text>
                  {!g.keep && <line x1="240" x2="418" y1="13" y2="13" stroke="var(--bad)" strokeWidth="1.5" />}
                </motion.g>
              ))}
              <text x="329" y="200" textAnchor="middle" fontSize="10" className="tlbl tmono">
                {minCount > 0 ? `HAVING COUNT(*) >= ${minCount}` : 'GROUP BY city'}
              </text>
              {sort && (
                <text x="329" y="216" textAnchor="middle" fontSize="10" className="tlbl tmono">
                  ORDER BY revenue DESC
                </text>
              )}
            </g>
          )}
          {step === 1 && (
            <text x="320" y="160" textAnchor="middle" fontSize="11" className="tlbl">
              {tx('rows gathered by city', 'rows shehar ke hisaab se jama')}
            </text>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('input rows', 'input rows'), value: 12 },
            { label: tx('groups kept', 'bache groups'), value: grouped ? `${kept.length} / ${groups.length}` : '–', hl: step >= 3 },
            { label: tx('top revenue', 'sab se zyada revenue'), value: grouped && kept.length ? 'Rs ' + fmt(Math.max(...kept.map((g) => g.sum))) : '–' },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('Lahore orders', 'Lahore ke orders'), f: '650 + 150 + 1400 + 1100 + 1600', v: fmt(4900) },
          { label: tx('order of evaluation', 'chalne ki tarteeb'), f: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY' },
          { label: tx('HAVING filters groups, not rows', 'HAVING groups filter karta hai, rows nahi'), f: `COUNT(*) ≥ ${minCount}`, v: kept.length },
        ]}
      />
      <TryIt
        title={tx('Change the HAVING rule', 'HAVING ka usool badlein')}
        hint={tx(
          'Raise the minimum group size and watch small cities drop out of the summary, while the input rows stay the same.',
          'Group ka kam az kam size barhaayein: chhote shehar khulase se nikal jaate hain, input rows wahi rehti hain.'
        )}
      >
        <Slider label="HAVING COUNT(*) ≥" value={minCount} min={0} max={6} step={1} onChange={(v) => setHavU(v)} />
        <div className="btn-row">
          <button className="btn sm ghost" onClick={() => setHavU(null)}>
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 3. JOINs ---------- */
function JoinView({ step }) {
  const { tx } = useLang();
  const [kindU, setKindU] = useState(null);
  const kind = kindU ?? (step >= 3 ? 'left' : step >= 2 ? 'inner' : null);
  const showLinks = step >= 1 || kindU;
  const totals = spentPerCustomer();
  const cy = (i) => 60 + i * 42;
  const oy = (i) => 40 + i * 22.5;
  const custIds = new Set(CUSTOMERS.map((c) => c.id));
  const result = kind ? joinRows(kind) : [];
  return (
    <>
      <Stage dataset={shop} label={kind ? `${kind.toUpperCase()} JOIN → ${result.length} ${tx('rows', 'rows')}` : tx('two tables', 'do tables')}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('Customers linked to their orders by customer_id', 'Customers customer_id se apne orders se jure hue')}
        >
          <text x="20" y="36" fontSize="10.5" fontWeight="700" className="tmono">
            customers
          </text>
          <text x="420" y="26" fontSize="10.5" fontWeight="700" className="tmono" textAnchor="end">
            orders
          </text>
          {showLinks &&
            ORDERS.map((o, i) => {
              const ci = CUSTOMERS.findIndex((c) => c.id === o.customer_id);
              if (ci < 0) return null;
              return (
                <motion.path
                  key={o.id}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: i * 0.04 }}
                  d={`M168 ${cy(ci) + 13} C 228 ${cy(ci) + 13}, 228 ${oy(i) + 9}, 288 ${oy(i) + 9}`}
                  fill="none"
                  stroke={kind ? 'var(--accent)' : 'var(--ink-3)'}
                  strokeWidth="1.4"
                  opacity="0.7"
                />
              );
            })}
          {CUSTOMERS.map((c, i) => {
            const none = !ORDERS.some((o) => o.customer_id === c.id);
            const gone = none && kind === 'inner';
            const t = totals[i];
            return (
              <motion.g key={c.id} initial={false} animate={{ opacity: gone ? 0.2 : 1 }}>
                <rect
                  x="18"
                  y={cy(i)}
                  width="150"
                  height="26"
                  rx="6"
                  fill={none && kind === 'left' ? 'var(--accent-soft)' : 'var(--card)'}
                  stroke={none ? 'var(--accent)' : 'var(--line)'}
                  strokeDasharray={none ? '4 3' : undefined}
                />
                <text x="28" y={cy(i) + 17} fontSize="10.5" className="tlbl tmono">
                  {c.id}
                </text>
                <text x="46" y={cy(i) + 17} fontSize="10.5" className="tmono" fontWeight="700">
                  {c.name}
                </text>
                <text x="160" y={cy(i) + 17} fontSize="9" className="tlbl" textAnchor="end">
                  {step >= 4 ? 'Rs ' + fmt(t.spent) : none && kind === 'left' ? 'NULL' : c.city}
                </text>
                {gone && <line x1="24" x2="162" y1={cy(i) + 13} y2={cy(i) + 13} stroke="var(--bad)" strokeWidth="1.5" />}
              </motion.g>
            );
          })}
          {ORDERS.map((o, i) => {
            const orphan = !custIds.has(o.customer_id);
            const gone = orphan && kind != null;
            return (
              <motion.g key={o.id} initial={false} animate={{ opacity: gone ? 0.2 : 1 }}>
                <rect
                  x="288"
                  y={oy(i)}
                  width="134"
                  height="18"
                  rx="4"
                  fill="var(--card)"
                  stroke={orphan ? 'var(--bad)' : 'var(--line)'}
                  strokeDasharray={orphan ? '4 3' : undefined}
                />
                <text x="296" y={oy(i) + 12.5} fontSize="9.5" className="tlbl tmono">
                  {o.id}
                </text>
                <text
                  x="330"
                  y={oy(i) + 12.5}
                  fontSize="9.5"
                  className="tmono"
                  fontWeight={showLinks ? 700 : 400}
                  style={{ fill: orphan ? 'var(--bad)' : undefined }}
                >
                  c{o.customer_id}
                </text>
                <text x="416" y={oy(i) + 12.5} fontSize="9.5" className="tmono" textAnchor="end">
                  {o.amount}
                </text>
                {gone && <line x1="292" x2="418" y1={oy(i) + 9} y2={oy(i) + 9} stroke="var(--bad)" strokeWidth="1.5" />}
              </motion.g>
            );
          })}
          {step >= 2 && (
            <text x="18" y="322" fontSize="9.5" className="tlbl">
              {tx('order 112 → customer 9: no such customer', 'order 112 → customer 9: aisa customer nahi')}
            </text>
          )}
        </svg>
        <Readouts
          items={[
            { label: 'INNER JOIN', value: tx(`${joinRows('inner').length} rows`, `${joinRows('inner').length} rows`), hl: kind === 'inner' },
            { label: 'LEFT JOIN', value: tx(`${joinRows('left').length} rows`, `${joinRows('left').length} rows`), hl: kind === 'left' },
            { label: tx('unmatched', 'be-milaap'), value: tx('Hamza, order 112', 'Hamza, order 112') },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('INNER JOIN rows', 'INNER JOIN rows'), f: tx('orders whose customer exists', 'woh orders jin ka customer maujood ho'), v: '12 − 1 = 11' },
          {
            label: tx('LEFT JOIN rows', 'LEFT JOIN rows'),
            f: tx('matched rows + customers with no orders', 'mile hue rows + be-order customers'),
            v: '11 + 1 = 12',
          },
          { label: tx('Ali spent', 'Ali ka kharch'), f: '650 + 150 + 1600', v: fmt(2400) },
        ]}
      />
      <TryIt
        title={tx('Switch the join type', 'Join ki qism badlein')}
        hint={tx(
          'Compare which rows survive each join. Dashed outlines mark the rows without a partner.',
          'Dekhein har join mein kaun si rows bachti hain. Dashed kinare be-saathi rows dikhate hain.'
        )}
      >
        <div className="btn-row">
          {['inner', 'left'].map((k) => (
            <button key={k} className={'btn sm' + (kind === k ? ' on' : ' ghost')} aria-pressed={kind === k} onClick={() => setKindU(k)}>
              {k.toUpperCase()} JOIN
            </button>
          ))}
          <button className="btn sm ghost" onClick={() => setKindU(null)}>
            {tx('Follow the steps', 'Steps ke mutabiq')}
          </button>
        </div>
      </TryIt>
    </>
  );
}

/* ---------- 4. Indexes ---------- */
const SORTED = [...TABLE].sort((a, b) => a - b);

function IndexView({ step }) {
  const { tx } = useLang();
  const [targetU, setTargetU] = useState(null);
  const [nExp, setNExp] = useState(20);
  const target = targetU ?? 37;
  const scan = scanCost(TABLE, target);
  const probes = useMemo(() => binaryProbes(SORTED, target), [target]);
  const showScan = step >= 1;
  const showIdx = step >= 2;
  const showBin = step >= 3;
  const cell = 24;
  const gx = 18;
  const gy = 34;
  const sx = 4;
  const sw = 432 / 64;
  const n = Math.round(2 ** nExp);
  return (
    <>
      <Stage dataset={null} label={tx(`find id = ${target}`, `id = ${target} dhoondein`)}>
        <svg
          className="diagram"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={tx('A full scan compared with a binary search on an index', 'Full scan aur index par binary search ka muqabla')}
        >
          <text x={gx} y={gy - 8} fontSize="10.5" fontWeight="700">
            {tx('table, in arrival order', 'table, aamad ki tarteeb mein')}
          </text>
          {TABLE.map((id, k) => {
            const r = Math.floor(k / 8);
            const c = k % 8;
            const checked = showScan && k < scan;
            const hit = id === target;
            return (
              <g key={k}>
                <motion.rect
                  initial={false}
                  animate={{ fill: hit && showScan ? 'var(--accent)' : checked ? 'var(--accent-soft)' : 'var(--card)' }}
                  transition={{ delay: showScan ? k * 0.012 : 0 }}
                  x={gx + c * cell}
                  y={gy + r * cell}
                  width={cell - 2}
                  height={cell - 2}
                  rx="3"
                  stroke="var(--line)"
                />
                <text
                  x={gx + c * cell + 11}
                  y={gy + r * cell + 15}
                  fontSize="9"
                  textAnchor="middle"
                  className="tmono"
                  style={{ fill: hit && showScan ? 'var(--bg)' : undefined }}
                >
                  {id}
                </text>
              </g>
            );
          })}
          <g transform="translate(232, 40)">
            <text fontSize="10.5" fontWeight="700">
              {tx('full scan', 'full scan')}
            </text>
            <text y="30" fontSize="26" fontWeight="800" style={{ fill: showScan ? 'var(--ink)' : 'var(--ink-3)' }}>
              {showScan ? scan : '?'}
            </text>
            <text y="46" fontSize="10" className="tlbl">
              {tx('comparisons', 'muqablay')}
            </text>
            <text y="88" fontSize="10.5" fontWeight="700">
              {tx('index + binary search', 'index + binary search')}
            </text>
            <text y="118" fontSize="26" fontWeight="800" style={{ fill: showBin ? 'var(--accent)' : 'var(--ink-3)' }}>
              {showBin ? probes.length : '?'}
            </text>
            <text y="134" fontSize="10" className="tlbl">
              {tx('comparisons (≤ log₂ 64 + 1 = 7)', 'muqablay (≤ log₂ 64 + 1 = 7)')}
            </text>
          </g>
          {showIdx && (
            <g>
              <text x={sx} y="246" fontSize="10.5" fontWeight="700">
                {tx('index: the same ids, sorted', 'index: wahi ids, tarteeb mein')}
              </text>
              {SORTED.map((id, k) => (
                <rect
                  key={id}
                  x={sx + k * sw}
                  y="254"
                  width={sw - 0.8}
                  height="16"
                  fill={showBin && id === target ? 'var(--accent)' : 'var(--card)'}
                  stroke="var(--line)"
                  strokeWidth="0.5"
                />
              ))}
              <text x={sx} y="282" fontSize="8.5" className="tlbl tmono">
                1
              </text>
              <text x={sx + 432} y="282" fontSize="8.5" className="tlbl tmono" textAnchor="end">
                64
              </text>
              {showBin &&
                probes.map((p, i) => (
                  <motion.g key={i} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.35 }}>
                    <line x1={sx + p.lo * sw} x2={sx + (p.hi + 1) * sw} y1={290 + i * 5} y2={290 + i * 5} stroke="var(--ink-2)" strokeWidth="2" />
                    <circle cx={sx + (p.mid + 0.5) * sw} cy={290 + i * 5} r="2.6" fill="var(--accent)" />
                  </motion.g>
                ))}
            </g>
          )}
        </svg>
        <Readouts
          items={[
            { label: tx('scan checks', 'scan checks'), value: showScan ? scan : '–' },
            { label: tx('index checks', 'index checks'), value: showBin ? probes.length : '–', hl: showBin },
            {
              label: step >= 4 ? tx(`at n = ${fmt(n)}`, `n = ${fmt(n)} par`) : tx('speed-up', 'raftaar ka farq'),
              value: step >= 4 ? `${fmt(Math.round(n / 2))} vs ${Math.ceil(Math.log2(n))}` : showBin ? `${(scan / probes.length).toFixed(1)}×` : '–',
              hl: step >= 4,
            },
          ]}
        />
      </Stage>
      <Maths
        rows={[
          { label: tx('average full scan', 'average full scan'), f: 'n / 2', v: fmt(Math.round(n / 2)) },
          { label: tx('binary search on a sorted index', 'tarteeb wale index par binary search'), f: '⌈log₂ n⌉', v: Math.ceil(Math.log2(n)) },
          {
            label: tx('why log₂', 'log₂ kyun'),
            f: tx('each step halves the range: 64 → 32 → 16 → 8 → 4 → 2 → 1', 'har qadam range aadhi: 64 → 32 → 16 → 8 → 4 → 2 → 1'),
          },
        ]}
      />
      <TryIt
        title={tx('Search for another id', 'Koi aur id dhoondein')}
        hint={tx(
          'Some ids are found early by luck in a scan; the index cost barely changes. Then grow the table size.',
          'Scan mein kuch ids qismat se jaldi mil jaati hain; index ki qeemat taqreeban wahi rehti hai. Phir table bara karein.'
        )}
      >
        <Slider label="id" value={target} min={1} max={64} step={1} onChange={(v) => setTargetU(v)} />
        <Slider label={tx('table size n = 2^k', 'table size n = 2^k')} value={nExp} min={6} max={30} step={1} onChange={setNExp} format={(v) => fmt(2 ** v)} />
      </TryIt>
    </>
  );
}

export default function SQL({ variant = 'select', step = 0 }) {
  if (variant === 'select') return <SelectView step={step} />;
  if (variant === 'group') return <GroupView step={step} />;
  if (variant === 'join') return <JoinView step={step} />;
  return <IndexView step={step} />;
}
