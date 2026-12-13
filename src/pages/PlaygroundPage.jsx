import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Grid, H, W, makeScale, niceTicks } from '../components/Plot.jsx';
import { DataTag, Slider } from '../components/Controls.jsx';
import LossChart from '../components/LossChart.jsx';
import { ProbMap } from '../challenges/shared.jsx';
import { DATASETS } from '../data/datasets/index.js';
import { useLang } from '../i18n/LangContext.jsx';
import { binaryColumns, numericColumns, parseCsv } from '../lib/csv.js';
import { svgToPng } from '../lib/exportPng.js';
import {
  accuracy,
  assign,
  classifyAccuracy,
  forward,
  inertia,
  initCentroids,
  knnPredict,
  linearGDStep,
  makeBlobs,
  makeNet,
  mse,
  netLoss,
  sig,
  trainStep,
  updateCentroids,
  xorData,
} from '../lib/math.js';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';

/* ---------- datasets ---------- */
const SYNTH = [
  {
    id: 'blobs',
    name: { en: 'Three blobs (generated)', ur: 'Teen dher (banaye gaye)' },
    rows: makeBlobs(7).points.map((p) => ({ x: +p.x.toFixed(2), y: +p.y.toFixed(2), group: p.group, inner: p.group === 0 ? 1 : 0 })),
    defaults: { x: 'x', y: 'y', c: 'inner' },
  },
  {
    id: 'xor',
    name: { en: 'Four corners (generated)', ur: 'Chaar kone (banaye gaye)' },
    rows: xorData(5, 12).map((d) => ({ x: +d.x[0].toFixed(3), y: +d.x[1].toFixed(3), label: d.t })),
    defaults: { x: 'x', y: 'y', c: 'label' },
  },
];
const BUILTIN = [...DATASETS.map((d) => ({ id: d.id, name: d.name, rows: d.rows, ds: d, defaults: { x: d.x.key, y: d.y.key, c: d.classKey } })), ...SYNTH];
const columnsOf = (rows) => Object.keys(rows[0] ?? {});

const ALGOS = [
  { id: 'linreg', name: { en: 'Linear regression', ur: 'Linear regression' }, needs: 'xy' },
  { id: 'kmeans', name: { en: 'K-Means', ur: 'K-Means' }, needs: 'xy' },
  { id: 'knn', name: { en: 'k-NN', ur: 'k-NN' }, needs: 'class' },
  { id: 'nn', name: { en: 'Small neural network', ur: 'Chhota neural network' }, needs: 'class' },
];

const KCOL = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--ink-3)', 'var(--accent-text)', 'var(--c2-text)'];
const PAD = { l: 48, r: 14, t: 22, b: 30 };

function rangeOf(vals) {
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const t = niceTicks(lo, hi, 5);
  const step = t.length > 1 ? t[1] - t[0] : (hi - lo) / 5;
  return [Math.floor(lo / step) * step, Math.ceil(hi / step) * step];
}

export default function PlaygroundPage() {
  const { t, tx, L } = useLang();
  const { award } = useProgress();
  usePageTitle(t('nav.playground'));
  const [custom, setCustom] = useState(null); // { name, rows }
  const [dsId, setDsId] = useState('houses');
  const [algo, setAlgo] = useState('linreg');
  const [csvError, setCsvError] = useState('');
  const dataset = useMemo(
    () =>
      dsId === 'custom' && custom
        ? { id: 'custom', name: { en: custom.name, ur: custom.name }, rows: custom.rows, defaults: {} }
        : (BUILTIN.find((d) => d.id === dsId) ?? BUILTIN[0]),
    [dsId, custom]
  );
  const cols = columnsOf(dataset.rows);
  const nums = numericColumns(cols, dataset.rows);
  const bins = binaryColumns(cols, dataset.rows);
  const [xKey, setXKey] = useState('size');
  const [yKey, setYKey] = useState('price');
  const [cKey, setCKey] = useState('');

  // When the dataset changes, pick sensible columns.
  useEffect(() => {
    const d = dataset.defaults ?? {};
    const x = nums.includes(d.x) ? d.x : nums[0];
    const y = nums.includes(d.y) && d.y !== x ? d.y : (nums.find((c) => c !== x) ?? nums[0]);
    setXKey(x);
    setYKey(y);
    setCKey(bins.includes(d.c) ? d.c : (bins.find((c) => c !== x && c !== y) ?? ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dsId, custom]);

  // hyperparameters
  const [lr, setLr] = useState(0.1);
  const [epochs, setEpochs] = useState(200);
  const [K, setK] = useState(3);
  const [k, setKnn] = useState(5);
  const [hidden, setHidden] = useState(4);
  const [nnLr, setNnLr] = useState(1);

  const ready = nums.includes(xKey) && nums.includes(yKey) && (ALGOS.find((a) => a.id === algo).needs !== 'class' || bins.includes(cKey));

  // Points in raw units, plus min-max scaled copies (0..1) for the algorithms.
  const data = useMemo(() => {
    if (!ready) return null;
    const xs = dataset.rows.map((r) => r[xKey]);
    const ys = dataset.rows.map((r) => r[yKey]);
    const xr = rangeOf(xs);
    const yr = rangeOf(ys);
    const classVals = cKey ? [...new Set(dataset.rows.map((r) => r[cKey]))].sort() : [];
    const pts = dataset.rows.map((r, i) => ({
      id: i,
      x: r[xKey],
      y: r[yKey],
      nx: (r[xKey] - xr[0]) / (xr[1] - xr[0]),
      ny: (r[yKey] - yr[0]) / (yr[1] - yr[0]),
      t: cKey ? classVals.indexOf(r[cKey]) : 0,
    }));
    return { pts, xr, yr, classVals };
  }, [ready, dataset, xKey, yKey, cKey]);

  const s = data ? makeScale(data.xr[1], data.yr[1], W, H, PAD, data.xr[0], data.yr[0]) : makeScale(10, 10, W, H, PAD);

  // training state
  const [model, setModel] = useState(null);
  const [curve, setCurve] = useState({ xs: [], ys: [], label: '' });
  const [running, setRunning] = useState(false);
  const raf = useRef(0);
  const stop = () => {
    cancelAnimationFrame(raf.current);
    setRunning(false);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => {
    stop();
    setModel(null);
    setCurve({ xs: [], ys: [], label: '' });
  }, [data, algo]);

  const train = () => {
    if (!data) return;
    stop();
    award('tinkerer');
    const P = data.pts;
    if (algo === 'knn') {
      // No training: show accuracy for every odd k (leave-one-out).
      const tr = P.map((p) => ({ x: [p.nx, p.ny], t: p.t }));
      const ks = [1, 3, 5, 7, 9, 11, 13, 15].filter((v) => v < P.length);
      const accs = ks.map(
        (kk) =>
          tr.filter(
            (d, i) =>
              knnPredict(
                tr.filter((_, j) => j !== i),
                d.x,
                kk
              ).label === d.t
          ).length / tr.length
      );
      setCurve({ xs: ks, ys: accs, label: tx('leave-one-out accuracy', 'leave-one-out accuracy'), xLabel: 'k' });
      setModel({ kind: 'knn', train: tr, k });
      return;
    }
    let state;
    let i = 0;
    const xs = [];
    const ys = [];
    const total = algo === 'kmeans' ? 20 : epochs;
    if (algo === 'linreg') state = { m: 0, b: 0.5 };
    if (algo === 'kmeans')
      state = {
        c: initCentroids(
          P.map((p) => ({ x: p.nx, y: p.ny })),
          K,
          3
        ),
      };
    if (algo === 'nn') state = makeNet(hidden, 11);
    const nnData = P.map((p) => ({ x: [p.nx * 2 - 1, p.ny * 2 - 1], t: p.t }));
    const scaled = P.map((p) => ({ x: p.nx, y: p.ny }));
    setRunning(true);
    const tick = () => {
      const perFrame = algo === 'kmeans' ? 1 : Math.max(1, Math.round(total / 90));
      for (let n = 0; n < perFrame && i < total; n++, i++) {
        if (algo === 'linreg') {
          state = linearGDStep(state, scaled, lr);
          xs.push(i + 1);
          ys.push(mse(scaled, state));
        } else if (algo === 'kmeans') {
          const labels = assign(scaled, state.c);
          const c = updateCentroids(scaled, labels, state.c);
          state = { c, labels: assign(scaled, c) };
          xs.push(i + 1);
          ys.push(inertia(scaled, state.labels, c));
        } else {
          state = trainStep(state, nnData, nnLr);
          xs.push(i + 1);
          ys.push(netLoss(state, nnData));
        }
      }
      setModel({ kind: algo, state, nnData });
      setCurve({
        xs: [...xs],
        ys: [...ys],
        label: algo === 'linreg' ? tx('MSE (scaled units)', 'MSE (scaled units)') : algo === 'kmeans' ? 'inertia' : 'loss',
        xLabel: algo === 'kmeans' ? tx('round', 'round') : 'epoch',
      });
      if (i < total) raf.current = requestAnimationFrame(tick);
      else setRunning(false);
    };
    raf.current = requestAnimationFrame(tick);
  };

  // metrics + drawing helpers
  const toRawX = (nx) => data.xr[0] + nx * (data.xr[1] - data.xr[0]);
  const toRawY = (ny) => data.yr[0] + ny * (data.yr[1] - data.yr[0]);
  let metric = null;
  let probF = null;
  if (model && data) {
    if (model.kind === 'linreg')
      metric = `y = ${sig(model.state.m * ((data.yr[1] - data.yr[0]) / (data.xr[1] - data.xr[0])))}·x + ${sig(toRawY(model.state.b) - model.state.m * ((data.yr[1] - data.yr[0]) / (data.xr[1] - data.xr[0])) * data.xr[0])}`;
    if (model.kind === 'kmeans') metric = `inertia ${sig(curve.ys[curve.ys.length - 1] ?? 0)}`;
    if (model.kind === 'nn') {
      probF = (x, y) =>
        forward(model.state, [((x - data.xr[0]) / (data.xr[1] - data.xr[0])) * 2 - 1, ((y - data.yr[0]) / (data.yr[1] - data.yr[0])) * 2 - 1]).y;
      metric = `accuracy ${Math.round(accuracy(model.state, model.nnData) * 100)}%`;
    }
    if (model.kind === 'knn') {
      probF = (x, y) => knnPredict(model.train, [(x - data.xr[0]) / (data.xr[1] - data.xr[0]), (y - data.yr[0]) / (data.yr[1] - data.yr[0])], k).label;
      metric = `k = ${k} · ${tx('training accuracy', 'training accuracy')} ${Math.round(classifyAccuracy((x) => knnPredict(model.train, x, k).label, model.train) * 100)}%`;
    }
  }
  const kmLabels = model?.kind === 'kmeans' && model.state.labels;

  const svgRef = useRef(null);
  const [saved, setSaved] = useState('');
  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then((txt) => {
      try {
        const { rows } = parseCsv(txt);
        if (numericColumns(columnsOf(rows), rows).length < 2)
          throw new Error(tx('needs at least two numeric columns', 'kam az kam do numeric columns chahiye'));
        setCustom({ name: f.name, rows });
        setDsId('custom');
        setCsvError('');
      } catch (err) {
        setCsvError(String(err.message || err));
      }
    });
    e.target.value = '';
  };

  const colSelect = (label, value, set, options, allowNone) => (
    <label className="field">
      <span>{label}</span>
      <select className="input" value={value ?? ''} onChange={(e) => set(e.target.value)}>
        {allowNone && <option value="">–</option>}
        {options.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="container playground">
      <div className="page-head">
        <span className="eyebrow">{t('nav.playground')}</span>
        <h1>{t('play.title')}</h1>
        <p className="muted lead">{t('play.lead')}</p>
      </div>
      <div className="arena">
        <div className="arena-main">
          <div className="card stage">
            <svg ref={svgRef} className="diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('play.aria')}>
              <rect x="0" y="0" width={W} height={H} fill="var(--card)" />
              {data && probF && <ProbMap s={s} f={probF} nx={34} ny={24} />}
              <Grid s={s} xLabel={xKey} yLabel={yKey} />
              {data && model?.kind === 'linreg' && (
                <line
                  x1={s.sx(data.xr[0])}
                  x2={s.sx(data.xr[1])}
                  y1={s.sy(toRawY(model.state.b))}
                  y2={s.sy(toRawY(model.state.m + model.state.b))}
                  stroke="var(--accent)"
                  strokeWidth="3"
                  clipPath="url(#pg-clip)"
                />
              )}
              <defs>
                <clipPath id="pg-clip">
                  <rect x={s.sx(s.xMin)} y={s.sy(s.yMax)} width={s.sx(s.xMax) - s.sx(s.xMin)} height={s.sy(s.yMin) - s.sy(s.yMax)} />
                </clipPath>
              </defs>
              {data?.pts.map((p, i) => {
                const col = kmLabels
                  ? KCOL[kmLabels[i] % KCOL.length]
                  : ALGOS.find((a) => a.id === algo).needs === 'class' && cKey
                    ? p.t
                      ? 'var(--c2)'
                      : 'var(--accent)'
                    : 'var(--ink)';
                return (
                  <circle key={p.id} cx={s.sx(p.x)} cy={s.sy(p.y)} r={data.pts.length > 300 ? 3 : 5.5} fill={col} stroke="var(--card)" strokeWidth="1.2" />
                );
              })}
              {data &&
                model?.kind === 'kmeans' &&
                model.state.c.map((c, i) => {
                  const cx = s.sx(toRawX(c.x));
                  const cy = s.sy(toRawY(c.y));
                  return (
                    <rect
                      key={i}
                      x={cx - 8}
                      y={cy - 8}
                      width="16"
                      height="16"
                      transform={`rotate(45 ${cx} ${cy})`}
                      fill={KCOL[i % KCOL.length]}
                      stroke="var(--ink)"
                      strokeWidth="2.5"
                    />
                  );
                })}
            </svg>
            <div className="stage-label">
              {dataset.ds ? <DataTag ds={dataset.ds} /> : <span className="faint">{L(dataset.name)}</span>}
              {metric && <span className="mono sl-text">{metric}</span>}
            </div>
            {!ready && <p className="pg-warn">{ALGOS.find((a) => a.id === algo).needs === 'class' ? t('play.needClass') : t('play.needNums')}</p>}
          </div>
          <div className="card pg-chart">
            {curve.xs.length ? (
              <LossChart xs={curve.xs} ys={curve.ys} xLabel={curve.xLabel} yLabel={curve.label} height={150} />
            ) : (
              <p className="faint">{t('play.chartEmpty')}</p>
            )}
          </div>
        </div>
        <div className="arena-side card">
          <label className="field">
            <span>{t('play.dataset')}</span>
            <select className="input" value={dsId} onChange={(e) => setDsId(e.target.value)}>
              {BUILTIN.map((d) => (
                <option key={d.id} value={d.id}>
                  {L(d.name)}
                </option>
              ))}
              {custom && <option value="custom">{custom.name}</option>}
            </select>
          </label>
          <label className="btn sm file-btn">
            {t('play.import')}
            <input type="file" accept=".csv,text/csv" onChange={onFile} />
          </label>
          {csvError && (
            <p className="bad-text" role="alert">
              {csvError}
            </p>
          )}
          <p className="faint small">{t('play.privacy')}</p>
          <div className="field-row">
            {colSelect('x', xKey, setXKey, nums)}
            {colSelect('y', yKey, setYKey, nums)}
            {colSelect(t('play.class'), cKey, setCKey, bins, true)}
          </div>
          <label className="field">
            <span>{t('play.algorithm')}</span>
            <select className="input" value={algo} onChange={(e) => setAlgo(e.target.value)}>
              {ALGOS.map((a) => (
                <option key={a.id} value={a.id}>
                  {L(a.name)}
                </option>
              ))}
            </select>
          </label>
          {algo === 'linreg' && (
            <>
              <Slider label="learning rate" value={lr} min={0.01} max={1} step={0.01} onChange={setLr} />
              <Slider label="epochs" value={epochs} min={10} max={1000} step={10} onChange={setEpochs} />
            </>
          )}
          {algo === 'kmeans' && <Slider label="K" value={K} min={1} max={8} step={1} onChange={setK} />}
          {algo === 'knn' && <Slider label="k" value={k} min={1} max={15} step={2} onChange={setKnn} />}
          {algo === 'nn' && (
            <>
              <Slider label={tx('hidden neurons', 'hidden neurons')} value={hidden} min={1} max={8} step={1} onChange={setHidden} />
              <Slider label="learning rate" value={nnLr} min={0.05} max={5} step={0.05} onChange={setNnLr} />
              <Slider label="epochs" value={epochs} min={10} max={1000} step={10} onChange={setEpochs} />
            </>
          )}
          <div className="btn-row">
            <button className="btn primary" onClick={train} disabled={!ready || running}>
              {running ? t('play.training') : algo === 'knn' ? t('play.run') : t('play.train')}
            </button>
            <button
              className="btn"
              onClick={async () => {
                const ok = await svgToPng(svgRef.current, `ds-lab-${dsId}-${algo}.png`);
                setSaved(ok ? t('play.saved') : t('play.saveFail'));
                setTimeout(() => setSaved(''), 2000);
              }}
            >
              {t('play.png')}
            </button>
          </div>
          {saved && (
            <p className="faint" role="status">
              {saved}
            </p>
          )}
          <p className="faint small">
            {t('play.learnMore')} <Link to="/glossary">{t('nav.glossary')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
