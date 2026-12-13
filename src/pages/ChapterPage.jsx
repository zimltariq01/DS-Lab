import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ChapterArt from '../components/ChapterArt.jsx';
import { Arrow, Check } from '../components/Icons.jsx';
import { useChapter } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';
import NotFound from './NotFound.jsx';
import { BEAT_GAMES, breakItFor } from '../data/challenges.js';
import { MISTAKES } from '../data/mistakes.js';

export default function ChapterPage() {
  const { chapterId } = useParams();
  const c = useChapter(chapterId);
  const { isDone, quiz, hasBadge } = useProgress();
  const { t, L } = useLang();
  usePageTitle(c?.title);
  if (!c) return <NotFound />;
  const d = c.lessons.filter((_, j) => isDone(c.id, j + 1)).length;
  const firstOpen = c.lessons.findIndex((_, j) => !isDone(c.id, j + 1));
  const q = quiz[c.id];
  return (
    <div className="container">
      <div className="chapter-head">
        <div>
          <div className="crumbs" style={{ padding: 0 }}>
            <Link to="/">{t('chapter.home')}</Link> / <span>{t('chapter.label', { n: c.num })}</span>
          </div>
          <h1>{c.title}</h1>
          <p className="muted" style={{ fontSize: '1.1rem', maxWidth: '50ch' }}>
            {c.blurb}
          </p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
            <Link to={`/${c.id}/${firstOpen === -1 ? 1 : firstOpen + 1}`} className="btn primary">
              {d === 0 ? t('chapter.start') : d === c.lessons.length ? t('chapter.review') : t('chapter.continue')} <Arrow />
            </Link>
            <span className="faint">{t('chapter.done', { d, t: c.lessons.length })}</span>
          </div>
        </div>
        <div className="card" style={{ height: 180, padding: 12 }}>
          <ChapterArt id={c.id} />
        </div>
      </div>
      <div className="lesson-list">
        {c.lessons.map((l, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
            <Link to={`/${c.id}/${i + 1}`} className="card lesson-row">
              <span className="n">{i + 1}</span>
              <span className="t">
                <strong>{l.title}</strong>
                <span>{l.summary}</span>
              </span>
              <span className="faint mono" style={{ fontSize: '0.8rem' }}>
                {t('chapter.steps', { n: l.steps.length })}
              </span>
              {isDone(c.id, i + 1) ? (
                <span className="tick" aria-label={t('chapter.completed')}>
                  <Check />
                </span>
              ) : (
                <span className="tick empty" aria-label={t('chapter.notCompleted')} />
              )}
            </Link>
          </motion.div>
        ))}
        <Link to={`/${c.id}/quiz`} className="card lesson-row quiz">
          <span className="n">?</span>
          <span className="t">
            <strong>{t('chapter.quiz')}</strong>
            <span>{t('chapter.quizSub', { n: c.quiz.length })}</span>
          </span>
          {q ? <span className="pill done">{t('chapter.best', { b: q.best, t: q.total })}</span> : <span className="pill">{t('chapter.notTaken')}</span>}
        </Link>
      </div>
      <h2 className="section-title">{t('chapter.extras')}</h2>
      <div className="tile-grid" style={{ marginBottom: 40 }}>
        {breakItFor(c.id).map((b, i) => (
          <Link key={b.id} to={`/challenges/break/${c.id}/${i + 1}`} className="card tile">
            <span className="eyebrow">⚡ {t('chapter.breakIt')}</span>
            <strong>{L(b.title)}</strong>
            <span className="muted">{t('chapter.breakItSub')}</span>
            {hasBadge('break-' + b.id) && <span className="pill done">{t('challenge.solved')}</span>}
          </Link>
        ))}
        {MISTAKES[c.id] && (
          <Link to={`/${c.id}/mistakes`} className="card tile">
            <span className="eyebrow">✓ {t('chapter.mistakes')}</span>
            <strong>{t('mistakes.title', { chapter: c.title })}</strong>
            <span className="muted">{t('chapter.mistakesSub')}</span>
          </Link>
        )}
        {BEAT_GAMES.filter((g) => g.chapter === c.id).map((g) => (
          <Link key={g.id} to={`/challenges/beat/${g.id}`} className="card tile">
            <span className="eyebrow">⚔ {t('chapter.beat')}</span>
            <strong>{L(g.title)}</strong>
            <span className="muted">{t('chapter.beatSub')}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
