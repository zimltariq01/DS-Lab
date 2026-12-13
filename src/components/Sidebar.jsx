import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { useProgress } from '../lib/progress.jsx';
import { Check } from './Icons.jsx';

// Course tree: chapters fold open to show their lessons and quiz,
// with ticks for finished lessons and a progress block underneath.
export default function Sidebar({ chapterId, lessonNum, onNavigate }) {
  const { isDone, lessons, quiz } = useProgress();
  const { t } = useLang();
  const chapters = useChapters();
  const totalLessons = chapters.reduce((n, c) => n + c.lessons.length, 0);
  const [open, setOpen] = useState(() => ({ [chapterId]: true }));
  const done = Object.keys(lessons).length;
  return (
    <nav className="sidebar" aria-label={t('sb.course')}>
      <div className="sb-head">
        <span>{t('sb.course')}</span>
        <span className="faint">{t('sb.lessons', { n: totalLessons })}</span>
      </div>
      <ul className="sb-tree">
        {chapters.map((c) => {
          const d = c.lessons.filter((_, j) => isDone(c.id, j + 1)).length;
          const isOpen = open[c.id] ?? false;
          return (
            <li key={c.id}>
              <button
                className={'sb-chapter' + (c.id === chapterId ? ' active' : '')}
                onClick={() => setOpen((o) => ({ ...o, [c.id]: !isOpen }))}
                aria-expanded={isOpen}
              >
                <span className="sb-caret">{isOpen ? '▾' : '▸'}</span>
                <span className="sb-num">{String(c.num).padStart(2, '0')}.</span> {c.title}
                <span className="sb-count">
                  {d}/{c.lessons.length}
                </span>
              </button>
              {isOpen && (
                <ul className="sb-lessons">
                  {c.lessons.map((l, j) => {
                    const cur = c.id === chapterId && j + 1 === lessonNum;
                    return (
                      <li key={j}>
                        <Link to={`/${c.id}/${j + 1}`} className={'sb-lesson' + (cur ? ' current' : '')} onClick={onNavigate}>
                          {isDone(c.id, j + 1) ? (
                            <span className="sb-tick done">
                              <Check />
                            </span>
                          ) : (
                            <span className="sb-tick" />
                          )}
                          {l.title}
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <Link
                      to={`/${c.id}/quiz`}
                      className={'sb-lesson quiz' + (c.id === chapterId && lessonNum === 'quiz' ? ' current' : '')}
                      onClick={onNavigate}
                    >
                      <span className={'sb-tick' + (quiz[c.id] ? ' done' : '')}>{quiz[c.id] ? <Check /> : '?'}</span>
                      {t('sb.quiz')} {quiz[c.id] ? `· ${quiz[c.id].best}/${quiz[c.id].total}` : ''}
                    </Link>
                  </li>
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      <div className="sb-progress">
        <div className="sb-head">
          <span>{t('sb.progress')}</span>
          <span className="faint">
            {done} / {totalLessons}
          </span>
        </div>
        <div className="progress">
          <div style={{ width: `${(done / totalLessons) * 100}%` }} />
        </div>
        {chapters.map((c) => (
          <div key={c.id} className="sb-prow">
            <span>{c.title}</span>
            <span className="faint mono">
              {c.lessons.filter((_, j) => isDone(c.id, j + 1)).length}/{c.lessons.length}
            </span>
          </div>
        ))}
        <div className="btn-row" style={{ marginTop: 10, gap: 6 }}>
          <Link to="/practice" className="btn sm ghost" style={{ flex: 1 }} onClick={onNavigate}>
            ✎ {t('nav.practice')}
          </Link>
          <Link to="/hard" className="btn sm ghost" style={{ flex: 1 }} onClick={onNavigate}>
            ◆ {t('nav.hard')}
          </Link>
        </div>
        <Link to="/score" className="btn sm" style={{ width: '100%', marginTop: 6 }} onClick={onNavigate}>
          {t('home.scoreCard')}
        </Link>
      </div>
    </nav>
  );
}
