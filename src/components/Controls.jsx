import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useLesson } from '../lib/lessonCtx.js';
import { Pause, Play, Reset } from './Icons.jsx';
import { useLang } from '../i18n/LangContext.jsx';

export function Slider({ label, value, min, max, step = 0.1, onChange, format = (v) => v }) {
  return (
    <div className="slider-row">
      <label>{label}</label>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label} onChange={(e) => onChange(parseFloat(e.target.value))} />
      <output>{format(value)}</output>
    </div>
  );
}

// In the lesson player the Try it box is shown in its own tab of the side
// panel (portalled there, so its state still lives in the diagram).
export function TryIt({ title, hint, children }) {
  const ctx = useLesson();
  const { t } = useLang();
  const box = (
    <div className="tryit">
      <div className="tryit-head">
        <span className="badge">{t('tryit.badge')}</span>
        <span>{title ?? t('tryit.badge')}</span>
      </div>
      {hint && <p>{hint}</p>}
      {children}
    </div>
  );
  return ctx?.tryItEl ? createPortal(box, ctx.tryItEl) : box;
}

/*
  "Show the maths": the formula for the current step with live numbers plugged in.
  rows: [{ f: 'formula', v: 'with numbers' }] or plain strings. Portalled into
  the collapsible panel of the lesson player.
*/
export function Maths({ rows, note }) {
  const ctx = useLesson();
  if (!ctx?.mathsEl || !rows?.length) return null;
  return createPortal(
    <div className="maths">
      {rows.map((r, i) =>
        typeof r === 'string' ? (
          <div key={i} className="maths-row">
            <code>{r}</code>
          </div>
        ) : (
          <div key={i} className="maths-row">
            {r.label && <span className="maths-label">{r.label}</span>}
            <code>{r.f}</code>
            {r.v != null && <code className="maths-val">= {r.v}</code>}
          </div>
        )
      )}
      {note && <p className="maths-extra">{note}</p>}
    </div>,
    ctx.mathsEl
  );
}

// Live metric cards across the top of the canvas. Values that change flash,
// and the current set is reported to the lesson player.
export function Readouts({ items }) {
  const ctx = useLesson();
  const key = JSON.stringify(items.map((i) => [i.label, String(i.value)]));
  useEffect(() => {
    ctx?.reportMetrics(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <div className="readouts">
      {items.map((it) => (
        <div key={it.label} className={'readout' + (it.hl ? ' hl' : '')}>
          <span>{it.label}</span>
          <motion.b key={String(it.value)} initial={{ opacity: 0.3, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            {it.value}
          </motion.b>
        </div>
      ))}
    </div>
  );
}

// The isometric canvas card. Replay / Pause sit in the top-right corner,
// a caption and colour legend at the bottom.
// Small "Illustrative data" pill with the dataset name; the note shows on hover/focus.
export function DataTag({ ds }) {
  const { t, L } = useLang();
  if (!ds) return null;
  return (
    <span className="data-tag" tabIndex={0} title={L(ds.note)} aria-label={`${t('data.illustrative')}: ${L(ds.name)}. ${L(ds.note)}`}>
      <b>{t('data.illustrative')}</b> · {L(ds.name)}
      <span className="data-tag-note" role="tooltip">
        {L(ds.note)}
      </span>
    </span>
  );
}

export function Stage({ label, dataset, children }) {
  const ctx = useLesson();
  const { t } = useLang();
  const ref = useRef(null);
  return (
    <div
      className="card stage"
      ref={ref}
      tabIndex={ctx ? 0 : undefined}
      role={ctx ? 'group' : undefined}
      aria-label={ctx ? t('stage.aria', { label: label ? ': ' + label : '' }) : undefined}
    >
      {ctx && (
        <div className="stage-tools">
          <button className="btn sm" onClick={ctx.replay} title={t('stage.replayTitle')}>
            <Reset /> {t('stage.replay')}
          </button>
          <button className="btn sm" onClick={ctx.togglePlay} title={t('stage.playTitle')} aria-pressed={ctx.playing}>
            {ctx.playing ? <Pause /> : <Play />} {ctx.playing ? t('stage.pause') : t('stage.play')}
          </button>
        </div>
      )}
      {children}
      {(label || dataset) && (
        <div className="stage-label">
          {dataset && <DataTag ds={dataset} />}
          <span className="sl-text">{label}</span>
        </div>
      )}
    </div>
  );
}
