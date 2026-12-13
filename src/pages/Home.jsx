import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import IsoHero from '../components/IsoHero.jsx';
import CourseMap from '../components/CourseMap.jsx';
import ChapterArt from '../components/ChapterArt.jsx';
import { Arrow } from '../components/Icons.jsx';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';
import { PRACTICE } from '../data/practice.js';
import { HARD } from '../data/hard.js';

export function nextLesson(chapters, isDone) {
  for (const c of chapters) {
    for (let i = 0; i < c.lessons.length; i++) if (!isDone(c.id, i + 1)) return `/${c.id}/${i + 1}`;
  }
  return '/score';
}

export const lessonMinutes = (l) => Math.max(3, Math.round(l.steps.length * 1.2));

function Resume({ chapters }) {
  const { last, isDone, streak, badges } = useProgress();
  const { t } = useLang();
  const c = last && chapters.find((ch) => ch.id === last.chapterId);
  const l = c?.lessons[last.n - 1];
  const left = chapters.reduce((m, ch) => m + ch.lessons.reduce((a, ls, i) => a + (isDone(ch.id, i + 1) ? 0 : lessonMinutes(ls)), 0), 0);
  if (!l) return null;
  const nb = Object.keys(badges).length;
  return (
    <motion.div className="card resume-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div>
        <span className="eyebrow">{t('home.resume')}</span>
        <h2>{l.title}</h2>
        <p className="faint">
          {c.num}. {c.title} · {t('lesson.stepOf', { n: (last.step ?? 0) + 1, t: l.steps.length })}
        </p>
      </div>
      <div className="resume-meta">
        {left > 0 && <span className="pill">⏱ {t('home.timeLeft', { min: left })}</span>}
        {streak > 0 && <span className="pill">🔥 {t('home.streak', { n: streak })}</span>}
        {nb > 0 && (
          <Link to="/score" className="pill">
            ★ {t('home.badges', { n: nb })}
          </Link>
        )}
      </div>
      <Link className="btn primary" to={`/${c.id}/${last.n}/${(last.step ?? 0) + 1}`}>
        {t('home.continue')} <Arrow />
      </Link>
    </motion.div>
  );
}

export default function Home() {
  const { lessons, isDone, practice, hard } = useProgress();
  const { t } = useLang();
  const chapters = useChapters();
  usePageTitle(t('brand.tag'));
  const totalLessons = chapters.reduce((n, c) => n + c.lessons.length, 0);
  const done = Object.keys(lessons).length;
  const pct = Math.round((done / totalLessons) * 100);
  const started = done > 0;
  return (
    <div className="container">
      <section className="hero">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="eyebrow">{t('home.eyebrow')}</span>
          <h1>
            {t('home.title1')}
            <em>{t('home.titleEm')}</em>
            {t('home.title2')}
          </h1>
          <p className="lead">{t('home.lead')}</p>
          <div className="hero-cta">
            <Link to={nextLesson(chapters, isDone)} className="btn primary">
              {started ? t('home.continue') : t('home.start')} <Arrow />
            </Link>
            <a
              href="#chapters"
              className="btn ghost"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('chapters')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {t('home.seeChapters')}
            </a>
          </div>
        </motion.div>
        <IsoHero />
      </section>

      <Resume chapters={chapters} />

      <div className="card progress-card">
        <span>{t('home.lessons', { done, total: totalLessons })}</span>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('sb.progress')}>
          <div style={{ width: `${pct}%` }} />
        </div>
        <span className="faint">{pct}%</span>
        <Link to="/score" className="btn sm">
          {t('home.scoreCard')}
        </Link>
      </div>

      <section className="unique" aria-labelledby="unique-h">
        <h2 id="unique-h" className="sr-only">
          {t('home.unique')}
        </h2>
        {[
          ['u1', '/glossary', 'EN · UR'],
          ['u2', '/playground', '📍'],
          ['u3', '/challenges', '⚡'],
          ['u4', '/regression/mistakes', '✓'],
        ].map(([k, to, icon]) => (
          <Link key={k} to={to} className="card unique-card">
            <span className="unique-icon" aria-hidden="true">
              {icon}
            </span>
            <strong>{t(`home.${k}t`)}</strong>
            <span>{t(`home.${k}`)}</span>
          </Link>
        ))}
      </section>

      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6 }}>
        <CourseMap />
      </motion.div>

      <div className="section-title" id="chapters">
        <h2>{t('home.chapters')}</h2>
        <span className="faint">{t('home.chaptersMeta', { c: chapters.length, l: totalLessons, q: chapters.length })}</span>
      </div>
      <div className="chapter-grid">
        {chapters.map((c, i) => {
          const d = c.lessons.filter((_, j) => isDone(c.id, j + 1)).length;
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: i * 0.08 }}
            >
              <Link to={`/${c.id}`} className="card chapter-card" style={{ height: '100%' }}>
                <div className="art">
                  <ChapterArt id={c.id} />
                </div>
                <span className="num">{t('chapter.upper', { n: c.num })}</span>
                <h3>{c.title}</h3>
                <p>{c.blurb}</p>
                <div className="foot">
                  <span>
                    {d}/{c.lessons.length}
                  </span>
                  <div className="progress">
                    <div style={{ width: `${(d / c.lessons.length) * 100}%` }} />
                  </div>
                  {d === c.lessons.length && <span className="pill done">{t('chapter.doneBadge')}</span>}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
      <div className="section-title" id="practice">
        <h2>{t('home.finish')}</h2>
        <span className="faint">
          {PRACTICE.length} · {HARD.length}
        </span>
      </div>
      <div className="finish-grid">
        <Link to="/practice" className="card finish-card">
          <span className="finish-icon">✎</span>
          <div>
            <h3>{t('practice.title')}</h3>
            <p>{t('practice.cardText')}</p>
            <span className="faint mono">
              {PRACTICE.filter((q) => practice?.[q.id] === true).length}/{PRACTICE.length}
            </span>
          </div>
        </Link>
        <Link to="/hard" className="card finish-card">
          <span className="finish-icon">◆</span>
          <div>
            <h3>{t('hard.title')}</h3>
            <p>{t('hard.cardText')}</p>
            <span className="faint mono">
              {HARD.filter((p) => hard?.[p.id] === 'solved').length}/{HARD.length}
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
