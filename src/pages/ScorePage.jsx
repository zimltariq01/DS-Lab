import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from '../components/Icons.jsx';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';
import { allBadges } from '../data/badges.js';

function Ring({ pct }) {
  const r = 54;
  const C = 2 * Math.PI * r;
  return (
    <svg className="ring" width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--bg-2)" strokeWidth="14" />
      <motion.circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={C}
        initial={{ strokeDashoffset: C }}
        animate={{ strokeDashoffset: C * (1 - pct / 100) }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        transform="rotate(-90 70 70)"
      />
      <text x="70" y="78" textAnchor="middle" fontSize="26" fontWeight="700" fill="var(--ink)" fontFamily="var(--font-display)">
        {pct}%
      </text>
    </svg>
  );
}

export default function ScorePage() {
  const progress = useProgress();
  const { lessons, quiz, isDone, reset, streak } = progress;
  const { t, L } = useLang();
  const chapters = useChapters();
  usePageTitle(t('score.eyebrow'));
  const totalLessons = chapters.reduce((n, c) => n + c.lessons.length, 0);
  const [confirming, setConfirming] = useState(false);
  const badges = allBadges(progress, chapters);
  const doneLessons = Object.keys(lessons).length;
  const qTotal = chapters.reduce((s, c) => s + c.quiz.length, 0);
  const qScore = chapters.reduce((s, c) => s + (quiz[c.id]?.best ?? 0), 0);
  const quizzesTaken = chapters.filter((c) => quiz[c.id]).length;
  const overall = Math.round(((doneLessons / totalLessons) * 0.5 + (qScore / qTotal) * 0.5) * 100);
  const title = overall === 100 ? t('score.complete') : overall >= 70 ? t('score.almost') : overall >= 30 ? t('score.good') : t('score.start');

  return (
    <div className="container">
      <div className="quiz-wrap">
        <motion.div className="card score-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <span className="eyebrow">{t('score.eyebrow')}</span>
          <h1 style={{ margin: '8px 0 16px' }}>{title}</h1>
          <Ring pct={overall} />
          <p className="muted" style={{ marginTop: 14 }}>
            {t('score.line', { l: doneLessons, lt: totalLessons, q: qScore, qt: qTotal, qz: quizzesTaken, qzt: chapters.length })}
          </p>
          <div className="score-rows">
            {chapters.map((c) => {
              const d = c.lessons.filter((_, j) => isDone(c.id, j + 1)).length;
              const q = quiz[c.id];
              return (
                <div className="score-row" key={c.id}>
                  <Link to={`/${c.id}`} style={{ textDecoration: 'none', fontWeight: 600 }}>
                    {c.num}. {c.title}
                  </Link>
                  <span className="mono faint">{t('score.lessons', { d, t: c.lessons.length })}</span>
                  {q ? (
                    <span className={'pill' + (q.best === q.total ? ' done' : '')}>
                      {q.best === q.total && <Check />} {t('score.quiz', { b: q.best, t: q.total })}
                    </span>
                  ) : (
                    <Link to={`/${c.id}/quiz`} className="pill" style={{ textDecoration: 'none' }}>
                      {t('score.take')}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
          <div className="badge-head">
            <h2>{t('score.badges')}</h2>
            <span className="pill">
              🔥 {t('score.streak')}: {t('home.streak', { n: streak })}
            </span>
          </div>
          {badges.some((b) => b.earned) ? null : <p className="faint">{t('score.noBadges')}</p>}
          <ul className="badge-grid">
            {badges.map((b) => (
              <li key={b.id} className={'badge-item' + (b.earned ? ' earned' : '')} title={L(b.desc)}>
                <span className="badge-icon" aria-hidden="true">
                  {b.icon}
                </span>
                <span className="badge-name">{L(b.name)}</span>
                <span className="sr-only">
                  {b.earned ? t('score.earned') : t('score.locked')}: {L(b.desc)}
                </span>
              </li>
            ))}
          </ul>
          <div className="btn-row" style={{ justifyContent: 'center', marginTop: 24 }}>
            <Link to="/" className="btn primary">
              {t('score.back')}
            </Link>
            <Link to="/certificate" className="btn">
              {t('score.certificate')}
            </Link>
            <button
              className="btn ghost"
              onClick={() => {
                if (confirming) {
                  reset();
                  setConfirming(false);
                } else setConfirming(true);
              }}
              onBlur={() => setConfirming(false)}
            >
              {confirming ? t('score.resetConfirm') : t('score.reset')}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
