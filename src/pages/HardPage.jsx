import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Rich } from '../components/Rich.jsx';
import { HARD } from '../data/hard.js';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { useProgress } from '../lib/progress.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { ChapterChips } from './PracticePage.jsx';

// Parse "1,750", "0.91", "88.2%" or "1/2" into a number.
export function parseAnswer(s) {
  const clean = String(s)
    .replace(/[,\s%]/g, '')
    .replace('−', '-');
  if (/^-?\d+(\.\d+)?\/\d+(\.\d+)?$/.test(clean)) {
    const [a, b] = clean.split('/').map(Number);
    return a / b;
  }
  const v = Number(clean);
  return clean === '' || Number.isNaN(v) ? null : v;
}

export const isRight = (check, v) => v != null && Math.abs(v - check.value) <= Math.max(check.tol, 1e-9);

function Problem({ p, n, chapter }) {
  const { t, L } = useLang();
  const { hard = {}, markHard } = useProgress();
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState('');
  const [result, setResult] = useState(null);
  const status = hard[p.id];
  const check = () => {
    const ok = isRight(p.check, parseAnswer(val));
    setResult(ok ? 'right' : 'wrong');
    if (ok) markHard(p.id, 'solved');
  };
  const reveal = () => {
    setOpen((o) => !o);
    if (!open && status !== 'solved') markHard(p.id, 'revealed');
  };
  return (
    <article className={'card hard-card' + (status === 'solved' ? ' solved' : '')}>
      <header className="hard-head">
        <span className="hard-n mono">{String(n).padStart(2, '0')}</span>
        <div>
          <h2>{L(p.title)}</h2>
          {chapter && (
            <Link to={`/${chapter.id}`} className="pill">
              {chapter.num}. {chapter.title}
            </Link>
          )}
        </div>
        {status && <span className={'pill ' + (status === 'solved' ? 'done' : '')}>{status === 'solved' ? '✓ ' + t('hard.solved') : t('hard.revealed')}</span>}
      </header>
      <p className="hard-problem">
        <Rich text={L(p.problem)} />
      </p>
      {p.code && <pre className="code-block mini-code">{p.code}</pre>}
      {p.check && (
        <form
          className="hard-answer"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <label>
            <span>{t('hard.answer')}</span>
            <input className="input" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} aria-label={t('hard.answer')} />
          </label>
          <button className="btn sm primary" type="submit" disabled={!val.trim()}>
            {t('hard.check')}
          </button>
          {result && (
            <span className={'feedback-inline ' + result} role="status">
              {result === 'right' ? t('hard.right') : t('hard.wrong')}
            </span>
          )}
        </form>
      )}
      <button className="btn sm ghost" onClick={reveal} aria-expanded={open}>
        {open ? t('hard.hide') : t('hard.show')}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="hard-solution" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <ol>
              {p.steps.map((s, i) => (
                <li key={i}>
                  <Rich text={L(s)} />
                </li>
              ))}
            </ol>
            {p.solutionCode && <pre className="code-block mini-code">{p.solutionCode}</pre>}
            {p.check && (
              <p className="faint">
                {t('hard.expected')} <b className="mono">{p.check.value.toLocaleString('en-US')}</b>
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export default function HardPage() {
  const { t } = useLang();
  const chapters = useChapters();
  const { hard = {} } = useProgress();
  const [ch, setCh] = useState(null);
  usePageTitle(t('hard.title'));
  const counts = useMemo(() => HARD.reduce((m, p) => ({ ...m, [p.ch]: (m[p.ch] ?? 0) + 1 }), {}), []);
  const solved = HARD.filter((p) => hard[p.id] === 'solved').length;
  const list = HARD.filter((p) => !ch || p.ch === ch);
  return (
    <div className="container practice-page">
      <div className="page-head">
        <span className="eyebrow">{t('practice.eyebrow')}</span>
        <h1>{t('hard.title')}</h1>
        <p className="muted lead">{t('hard.lead', { n: HARD.length })}</p>
        <div className="card practice-stats">
          <div>
            <b className="mono">
              {solved}/{HARD.length}
            </b>
            <span className="faint">{t('hard.solvedCount')}</span>
          </div>
          <div className="progress" style={{ flex: 1 }}>
            <div style={{ width: `${(solved / HARD.length) * 100}%` }} />
          </div>
          <Link to="/practice" className="btn sm">
            {t('practice.title')} →
          </Link>
        </div>
        <ChapterChips chapters={chapters} value={ch} onChange={setCh} counts={counts} />
      </div>
      <div className="hard-list">
        {list.map((p) => (
          <Problem key={p.id} p={p} n={HARD.indexOf(p) + 1} chapter={chapters.find((c) => c.id === p.ch)} />
        ))}
      </div>
    </div>
  );
}
