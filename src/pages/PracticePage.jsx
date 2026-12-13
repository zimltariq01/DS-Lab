import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Question from '../components/Question.jsx';
import { PRACTICE } from '../data/practice.js';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { useProgress } from '../lib/progress.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';

// Chapter filter chips shared by the Practice and Hard Problems pages.
export function ChapterChips({ chapters, value, onChange, counts }) {
  const { t } = useLang();
  return (
    <div className="chip-row" role="group" aria-label={t('practice.filter')}>
      <button className={'btn sm' + (value == null ? ' on' : ' ghost')} aria-pressed={value == null} onClick={() => onChange(null)}>
        {t('practice.all')}
      </button>
      {chapters
        .filter((c) => counts[c.id])
        .map((c) => (
          <button
            key={c.id}
            className={'btn sm' + (value === c.id ? ' on' : ' ghost')}
            aria-pressed={value === c.id}
            onClick={() => onChange(c.id)}
            title={c.title}
          >
            {c.num}. {c.title}
          </button>
        ))}
    </div>
  );
}

export default function PracticePage() {
  const { t, L } = useLang();
  const chapters = useChapters();
  const { practice = {}, answerPractice } = useProgress();
  const [ch, setCh] = useState(null);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [round, setRound] = useState(0);
  usePageTitle(t('practice.title'));
  const counts = useMemo(() => PRACTICE.reduce((m, q) => ({ ...m, [q.ch]: (m[q.ch] ?? 0) + 1 }), {}), []);
  const right = PRACTICE.filter((q) => practice[q.id] === true).length;
  const tried = PRACTICE.filter((q) => q.id in practice).length;
  const list = PRACTICE.filter((q) => (!ch || q.ch === ch) && (!onlyOpen || practice[q.id] !== true));
  const chap = (id) => chapters.find((c) => c.id === id);
  return (
    <div className="container practice-page">
      <div className="page-head">
        <span className="eyebrow">{t('practice.eyebrow')}</span>
        <h1>{t('practice.title')}</h1>
        <p className="muted lead">{t('practice.lead', { n: PRACTICE.length, c: Object.keys(counts).length })}</p>
        <div className="card practice-stats">
          <div>
            <b className="mono">
              {right}/{PRACTICE.length}
            </b>
            <span className="faint">{t('practice.right')}</span>
          </div>
          <div>
            <b className="mono">{tried}</b>
            <span className="faint">{t('practice.tried')}</span>
          </div>
          <div className="progress" style={{ flex: 1 }}>
            <div style={{ width: `${(right / PRACTICE.length) * 100}%` }} />
          </div>
          <Link to="/hard" className="btn sm">
            {t('hard.title')} →
          </Link>
        </div>
        <ChapterChips chapters={chapters} value={ch} onChange={setCh} counts={counts} />
        <div className="btn-row">
          <label className="check-row">
            <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> {t('practice.onlyOpen')}
          </label>
          <button className="btn sm ghost" onClick={() => setRound((r) => r + 1)}>
            ↻ {t('practice.again')}
          </button>
        </div>
      </div>
      {list.length === 0 && <p className="muted">{t('practice.none')}</p>}
      <div className="practice-list">
        {list.map((q, i) => {
          const c = chap(q.ch);
          const local = { q: L(q.q), options: q.options.map((o) => L(o)), answer: q.answer, why: L(q.why) };
          return (
            <div key={`${q.id}-${round}`} className="practice-item">
              <div className="practice-meta">
                <span className="faint mono">#{i + 1}</span>
                {c && (
                  <Link to={`/${c.id}`} className="pill">
                    {c.num}. {c.title}
                  </Link>
                )}
                {practice[q.id] === true && <span className="pill done">✓ {t('practice.done')}</span>}
              </div>
              {q.code && <pre className="code-block mini-code">{q.code}</pre>}
              <Question q={local} seed={round ? round * 97 + i : null} onAnswer={(ok) => answerPractice(q.id, ok)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
