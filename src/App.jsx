import { Suspense, lazy, useEffect, useRef } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { Moon, Sun } from './components/Icons.jsx';
import { useTheme } from './lib/theme.js';
import { useLang } from './i18n/LangContext.jsx';
import { useChapters } from './i18n/course.js';
import Home from './pages/Home.jsx';
import Search from './components/Search.jsx';
import LangToggle from './components/LangToggle.jsx';

// Every page except Home is loaded on demand.
const ChapterPage = lazy(() => import('./pages/ChapterPage.jsx'));
const LessonPage = lazy(() => import('./pages/LessonPage.jsx'));
const QuizPage = lazy(() => import('./pages/QuizPage.jsx'));
const ScorePage = lazy(() => import('./pages/ScorePage.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const GlossaryPage = lazy(() => import('./pages/GlossaryPage.jsx'));
const PlaygroundPage = lazy(() => import('./pages/PlaygroundPage.jsx'));
const ChallengesPage = lazy(() => import('./pages/ChallengesPage.jsx'));
const BreakItPage = lazy(() => import('./pages/BreakItPage.jsx'));
const BeatPage = lazy(() => import('./pages/BeatPage.jsx'));
const MistakesPage = lazy(() => import('./pages/MistakesPage.jsx'));
const CertificatePage = lazy(() => import('./pages/CertificatePage.jsx'));
const PracticePage = lazy(() => import('./pages/PracticePage.jsx'));
const HardPage = lazy(() => import('./pages/HardPage.jsx'));

function Logo() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2 L29 9.5 L16 17 L3 9.5 Z" fill="var(--accent)" />
      <path d="M3 9.5 L16 17 L16 30 L3 22.5 Z" fill="var(--ink)" />
      <path d="M29 9.5 L16 17 L16 30 L29 22.5 Z" fill="var(--ink-3)" />
      <circle cx="9.5" cy="20" r="1.8" fill="var(--bg)" />
      <circle cx="12.5" cy="18" r="1.8" fill="var(--bg)" />
      <circle cx="22" cy="20" r="1.8" fill="var(--bg)" />
    </svg>
  );
}

// Chapters live in a small drop-down so the header stays on one line.
function ChaptersMenu({ chapters, label, practiceLabel, hardLabel }) {
  const ref = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);
  useEffect(() => {
    const close = (e) => {
      if (ref.current?.open && !ref.current.contains(e.target)) ref.current.open = false;
    };
    const esc = (e) => {
      if (e.key === 'Escape' && ref.current?.open) {
        ref.current.open = false;
        ref.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);
  return (
    <details className="nav-menu" ref={ref}>
      <summary>{label}</summary>
      <div className="nav-pop">
        {chapters.map((c) => (
          <NavLink key={c.id} to={`/${c.id}`}>
            <span>{String(c.num).padStart(2, '0')}</span>
            {c.title}
          </NavLink>
        ))}
        <NavLink to="/practice" className="nav-extra">
          <span>✎</span>
          {practiceLabel}
        </NavLink>
        <NavLink to="/hard" className="nav-extra">
          <span>◆</span>
          {hardLabel}
        </NavLink>
      </div>
    </details>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  // Step changes update the URL (#/regression/1/3); only scroll on a new page.
  const page = pathname.split('/').slice(0, 3).join('/');
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);
  return null;
}

export default function App() {
  const [theme, toggle] = useTheme();
  const { t } = useLang();
  const chapters = useChapters();
  const { pathname } = useLocation();
  // Lesson pages fill exactly one screen, so they get no footer.
  const isLesson = /^\/[^/]+\/\d+/.test(pathname);
  // Fade in on a new page, but not when only the lesson step changes.
  const pageKey = pathname.split('/').slice(0, 3).join('/');
  return (
    <>
      <ScrollTop />
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        {t('nav.skip')}
      </a>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label={t('brand.home')}>
            <Logo />
            <span>
              DS Lab <small>· {t('brand.tag')}</small>
            </span>
          </Link>
          <Search />
          <nav className="nav" aria-label={t('nav.main')}>
            <ChaptersMenu chapters={chapters} label={t('nav.chapters')} practiceLabel={t('practice.title')} hardLabel={t('hard.title')} />
            <NavLink to="/practice" className="hide-sm">
              {t('nav.practice')}
            </NavLink>
            <NavLink to="/playground" className="hide-md">
              {t('nav.playground')}
            </NavLink>
            <NavLink to="/challenges" className="hide-sm">
              {t('nav.challenges')}
            </NavLink>
            <NavLink to="/glossary" className="hide-md">
              {t('nav.glossary')}
            </NavLink>
            <NavLink to="/score" className="hide-xs">
              {t('nav.score')}
            </NavLink>
            <LangToggle />
            <button className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')} title={t('theme.toggle')}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<div className="page-loading" role="status" aria-label={t('loading')} />}>
            <motion.div
              key={pageKey}
              className="page-fade"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/score" element={<ScorePage />} />
                <Route path="/certificate" element={<CertificatePage />} />
                <Route path="/glossary" element={<GlossaryPage />} />
                <Route path="/practice" element={<PracticePage />} />
                <Route path="/hard" element={<HardPage />} />
                <Route path="/playground" element={<PlaygroundPage />} />
                <Route path="/challenges" element={<ChallengesPage />} />
                <Route path="/challenges/break/:chapterId/:n" element={<BreakItPage />} />
                <Route path="/challenges/beat/:game" element={<BeatPage />} />
                <Route path="/:chapterId/mistakes" element={<MistakesPage />} />
                <Route path="/:chapterId" element={<ChapterPage />} />
                <Route path="/:chapterId/quiz" element={<QuizPage />} />
                <Route path="/:chapterId/:lessonNum" element={<LessonPage />} />
                <Route path="/:chapterId/:lessonNum/:stepNum" element={<LessonPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </motion.div>
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="footer" hidden={isLesson}>
        <div className="container">{t('footer.text')}</div>
      </footer>
    </>
  );
}
