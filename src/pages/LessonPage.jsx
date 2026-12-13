import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Rich } from '../components/Rich.jsx';
import Question from '../components/Question.jsx';
import Sidebar from '../components/Sidebar.jsx';
import CodePanel from '../components/CodePanel.jsx';
import ShareButton from '../components/ShareButton.jsx';
import { Arrow, Back, Check, Lock, Next, Prev } from '../components/Icons.jsx';
import { useChapters, localizedMeta } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { useProgress } from '../lib/progress.jsx';
import { LessonCtx } from '../lib/lessonCtx.js';
import { useInterval } from '../lib/useInterval.js';
import { usePageTitle } from '../lib/usePageTitle.js';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import NotFound from './NotFound.jsx';

// Each chapter's diagram is its own chunk, loaded when a lesson opens.
const DIAGRAMS = {
  regression: lazy(() => import('../diagrams/Regression.jsx')),
  clustering: lazy(() => import('../diagrams/Clustering.jsx')),
  neural: lazy(() => import('../diagrams/Neural.jsx')),
  bigo: lazy(() => import('../diagrams/BigO.jsx')),
  classification: lazy(() => import('../diagrams/Classification.jsx')),
  evaluation: lazy(() => import('../diagrams/Evaluation.jsx')),
  code: lazy(() => import('../diagrams/PyR.jsx')),
  prep: lazy(() => import('../diagrams/Prep.jsx')),
  stats: lazy(() => import('../diagrams/Stats.jsx')),
  ml: lazy(() => import('../diagrams/ML.jsx')),
  deep: lazy(() => import('../diagrams/Deep.jsx')),
  sql: lazy(() => import('../diagrams/SQL.jsx')),
  bigdata: lazy(() => import('../diagrams/BigData.jsx')),
  viz: lazy(() => import('../diagrams/Viz.jsx')),
  ethics: lazy(() => import('../diagrams/Ethics.jsx')),
};
const STEP_DELAY = 3200;
const MATHS_KEY = 'dslab-maths-open';

function Timeline({ names, step, go }) {
  const { t } = useLang();
  return (
    <div className="card timeline">
      <div className="timeline-head">
        <span className="eyebrow">{t('lesson.inThis')}</span>
        <span className="faint mono" style={{ fontSize: '0.8rem' }}>
          {t('lesson.stepOf', { n: step + 1, t: names.length })}
        </span>
      </div>
      <ol className="timeline-track" style={{ '--n': names.length }}>
        <div className="timeline-line" aria-hidden="true">
          <motion.div
            className="timeline-fill"
            initial={false}
            animate={{ width: `${(step / Math.max(1, names.length - 1)) * 100}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
        {names.map((nm, i) => (
          <li key={i}>
            <button
              className={'tl-step' + (i === step ? ' current' : i < step ? ' past' : '')}
              onClick={() => go(i)}
              aria-label={t('lesson.stepN', { n: i + 1, name: nm })}
              aria-current={i === step ? 'step' : undefined}
            >
              <span className="tl-dot">{i < step ? <Check /> : i + 1}</span>
              <span className="tl-name">{nm}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function readMathsOpen() {
  try {
    return localStorage.getItem(MATHS_KEY) === '1';
  } catch {
    return false;
  }
}

function Lesson({ chapter, n, initialStep }) {
  const { t, lang } = useLang();
  const lesson = chapter.lessons[n - 1];
  const total = lesson.steps.length;
  const meta = useMemo(() => {
    if (!lesson?.meta) return localizedMeta(chapter.id, n, total, lang);
    const m = lesson.meta;
    return { names: m.names ?? [], tags: m.tags ?? [], learn: m.learn ?? [], learnAt: m.learnAt ?? [], tips: m.tips ?? {} };
  }, [lesson, chapter.id, n, total, lang]);
  const nav = useNavigate();
  const [step, setStepRaw] = useState(Math.min(Math.max(0, initialStep), total - 1));
  const [playing, setPlaying] = useState(false);
  const [maxStep, setMaxStep] = useState(step);
  const [sideOpen, setSideOpen] = useState(false);
  const [tab, setTab] = useState('step');
  const [tryItEl, setTryItEl] = useState(null);
  const [mathsEl, setMathsEl] = useState(null);
  const [mathsOpen, setMathsOpen] = useState(readMathsOpen);
  const { completeLesson, isDone, visit } = useProgress();
  const Diagram = DIAGRAMS[chapter.diagram];
  const isLast = step === total - 1;
  const unlocked = maxStep === total - 1 || isDone(chapter.id, n);
  usePageTitle(lesson.title, chapter.title);

  // Remember where the learner is, for "Continue where you left off".
  useEffect(() => {
    visit?.(chapter.id, n, step);
  }, [visit, chapter.id, n, step]);

  // metrics reported by the diagram, remembered per step, for "What changed"
  const metrics = useRef({});
  const [changed, setChanged] = useState([]);
  const prevStep = useRef(null);

  const setStep = useCallback(
    (i) => {
      const s = Math.min(Math.max(0, i), total - 1);
      prevStep.current = step;
      if (s !== step) setChanged([]);
      setStepRaw(s);
      setMaxStep((m) => Math.max(m, s));
      nav(`/${chapter.id}/${n}/${s + 1}`, { replace: true });
    },
    [chapter.id, n, nav, step, total]
  );

  const reportMetrics = useCallback(
    (items) => {
      const prev = prevStep.current != null ? metrics.current[prevStep.current] : null;
      metrics.current[step] = items;
      if (!prev) {
        setChanged([]);
        return;
      }
      const diffs = [];
      for (const it of items) {
        const before = prev.find((p) => p.label === it.label);
        if (!before) diffs.push({ label: it.label, to: it.value, kind: 'new' });
        else if (String(before.value) !== String(it.value) && it.value !== '–')
          diffs.push({ label: it.label, from: before.value, to: it.value, kind: 'change' });
      }
      setChanged(diffs.slice(0, 4));
    },
    [step]
  );

  useInterval(
    () => {
      if (isLast) setPlaying(false);
      else setStep(step + 1);
    },
    playing ? STEP_DELAY : null
  );

  const go = (i) => {
    setPlaying(false);
    setStep(i);
  };
  const togglePlay = () => {
    if (isLast) setStep(0);
    setPlaying((p) => !p);
  };
  const replay = () => {
    setStep(0);
    setPlaying(true);
  };

  // keyboard: ← → steps, space play/pause, R replay
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') go(step + 1);
      else if (e.key === 'ArrowLeft') go(step - 1);
      else if (e.key === ' ' && !e.target.closest?.('button, a, summary')) {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'r' || e.key === 'R') replay();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const prevLesson = n > 1 ? `/${chapter.id}/${n - 1}` : `/${chapter.id}`;
  const nextLesson = n < chapter.lessons.length ? `/${chapter.id}/${n + 1}` : `/${chapter.id}/quiz`;
  const tag = meta.tags[step] || 'concept';
  const tip = meta.tips[step];
  const TABS = [
    ['step', t('tab.step')],
    ['try', t('tab.try')],
    ['code', t('tab.code')],
    ['about', t('tab.about')],
    ['quiz', t('tab.quiz')],
  ];
  const minutes = Math.max(3, Math.round(total * 1.2));

  return (
    <LessonCtx.Provider value={{ playing, togglePlay, replay, reportMetrics, step, tryItEl, mathsEl }}>
      <div className="lesson-screen">
        <div className="app-shell">
          <div className={'sidebar-wrap' + (sideOpen ? ' open' : '')}>
            <Sidebar chapterId={chapter.id} lessonNum={n} onNavigate={() => setSideOpen(false)} />
          </div>
          {sideOpen && <div className="sb-scrim" onClick={() => setSideOpen(false)} aria-hidden="true" />}

          <section className="center-col">
            <div className="lesson-top">
              <div className="lt-main">
                <div className="crumbs">
                  <button className="btn sm sb-toggle" onClick={() => setSideOpen(true)} aria-label={t('lesson.menu')}>
                    ☰
                  </button>
                  <Link to={`/${chapter.id}`}>
                    {String(chapter.num).padStart(2, '0')}. {chapter.title}
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span>{t('lesson.of', { n, t: chapter.lessons.length })}</span>
                </div>
                <h1>{lesson.title}</h1>
              </div>
              <div className="lesson-badges">
                <span className="badge-pill hide-narrow">⏱ {t('lesson.min', { n: minutes })}</span>
                <span className="badge-pill accent hide-narrow">{t('lesson.steps', { n: total })}</span>
                <ShareButton />
                <Link to={prevLesson} className="btn sm" title={t('lesson.prev')} aria-label={t('lesson.prev')}>
                  <Back />
                </Link>
                <Link
                  to={nextLesson}
                  className="btn sm"
                  title={n < chapter.lessons.length ? t('lesson.next') : t('lesson.quizLink')}
                  aria-label={n < chapter.lessons.length ? t('lesson.next') : t('lesson.quizLink')}
                >
                  <Arrow />
                </Link>
              </div>
            </div>

            <div className="stage-col">
              <ErrorBoundary
                resetKey={`${chapter.id}/${n}`}
                fallback={(err, retry) => (
                  <div className="card stage diagram-error" role="alert">
                    <p>{t('lesson.diagramError')}</p>
                    <button className="btn sm" onClick={retry}>
                      {t('lesson.reloadDiagram')}
                    </button>
                  </div>
                )}
              >
                <Suspense fallback={<div className="card stage page-loading" role="status" aria-label={t('loading.diagram')} />}>
                  <Diagram variant={lesson.variant} step={step} isLast={isLast} />
                </Suspense>
              </ErrorBoundary>
            </div>

            <Timeline names={meta.names} step={step} go={go} />
          </section>

          <aside className="step-col card">
            <div
              className="sp-tabs"
              role="tablist"
              aria-label={t('lesson.panel')}
              onKeyDown={(e) => {
                // Arrow keys move between tabs here instead of stepping the lesson.
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                e.stopPropagation();
                e.preventDefault();
                const ids = TABS.map((x) => x[0]);
                const next = ids[(ids.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
                setTab(next);
                document.getElementById(`tab-${next}`)?.focus();
              }}
            >
              {TABS.map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  id={`tab-${id}`}
                  aria-controls={`pane-${id}`}
                  aria-selected={tab === id}
                  tabIndex={tab === id ? 0 : -1}
                  className={'sp-tab' + (tab === id ? ' active' : '') + (id === 'quiz' && unlocked && !isDone(chapter.id, n) ? ' ping' : '')}
                  onClick={() => setTab(id)}
                >
                  {label}
                  {id === 'quiz' && (isDone(chapter.id, n) ? ' ✓' : !unlocked ? ' 🔒' : '')}
                </button>
              ))}
            </div>

            <div className="sp-pane" id="pane-step" role="tabpanel" aria-labelledby="tab-step" hidden={tab !== 'step'}>
              <div className="sp-head">
                <span className="sp-count" aria-live="polite">
                  {t('lesson.stepOf', { n: step + 1, t: total })}
                </span>
                <span className={'tag tag-' + tag.replace(' ', '-')}>{t('tag.' + tag)}</span>
              </div>
              <div className="sp-scroll">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h2 className="sp-title">{meta.names[step]}</h2>
                    <p className="sp-body">
                      <Rich text={lesson.steps[step]} />
                    </p>
                    {tip && (
                      <div className="good-to-know">
                        <span className="gtk-icon" aria-hidden="true">
                          💡
                        </span>
                        <div>
                          <span className="gtk-label">{t('lesson.goodToKnow')}</span>
                          <Rich text={tip} />
                        </div>
                      </div>
                    )}
                    {changed.length > 0 && (
                      <div className="what-changed">
                        <span className="gtk-label">{t('lesson.whatChanged')}</span>
                        <ul>
                          {changed.map((c) => (
                            <li key={c.label}>
                              <span className="wc-mark">{c.kind === 'new' ? '+' : '→'}</span>
                              <span>
                                {c.label}: {c.kind === 'change' && <span className="faint">{String(c.from)} → </span>}
                                <b>{String(c.to)}</b>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
                <details
                  className="maths-panel"
                  open={mathsOpen}
                  onToggle={(e) => {
                    const open = e.currentTarget.open;
                    setMathsOpen(open);
                    try {
                      localStorage.setItem(MATHS_KEY, open ? '1' : '0');
                    } catch {}
                  }}
                >
                  <summary>
                    <span aria-hidden="true">∑</span> {t('lesson.maths')}
                  </summary>
                  <div ref={setMathsEl} className="maths-body" />
                  <p className="faint maths-note">{t('lesson.mathsNote')}</p>
                </details>
              </div>
              <div className="sp-foot">
                <div className="sp-buttons">
                  <button className="btn" onClick={() => go(step - 1)} disabled={step === 0} title={t('lesson.prevStep')}>
                    <Prev /> {t('lesson.back')}
                  </button>
                  {isLast ? (
                    <button className="btn primary grow" onClick={() => setTab('quiz')}>
                      {t('lesson.quickQ')} <Arrow />
                    </button>
                  ) : (
                    <button className="btn primary grow" onClick={() => go(step + 1)} title={t('lesson.nextStepAria')}>
                      {t('lesson.nextStep', { name: meta.names[step + 1] })} <Next />
                    </button>
                  )}
                </div>
                <div className="kbd-hint">
                  <kbd>←</kbd> <kbd>→</kbd> {t('lesson.keys', { r: 'R', space: 'Space' })}
                </div>
              </div>
            </div>

            <div className="sp-pane" id="pane-try" role="tabpanel" aria-labelledby="tab-try" hidden={tab !== 'try'}>
              <div className="sp-scroll">
                <div ref={setTryItEl} />
                <p className="faint" style={{ fontSize: '0.82rem', marginTop: 10 }}>
                  {t('lesson.tryNote')}
                </p>
              </div>
            </div>

            <div className="sp-pane" id="pane-code" role="tabpanel" aria-labelledby="tab-code" hidden={tab !== 'code'}>
              <div className="sp-scroll">
                <CodePanel code={lesson.code} codeR={lesson.codeR} codeSQL={lesson.codeSQL} step={step} />
              </div>
            </div>

            <div className="sp-pane" id="pane-about" role="tabpanel" aria-labelledby="tab-about" hidden={tab !== 'about'}>
              <div className="sp-scroll">
                <span className="gtk-label">{t('lesson.about')}</span>
                <h2 className="sp-title">{lesson.title}</h2>
                {lesson.why && (
                  <div className="why-card">
                    <span className="gtk-label">{t('lesson.why')}</span>
                    <Rich text={lesson.why} />
                  </div>
                )}
                <div className="sp-body">
                  {lesson.intro.map((p, i) => (
                    <p key={i}>
                      <Rich text={p} />
                    </p>
                  ))}
                </div>
                {meta.learn.length > 0 && (
                  <div className="learn-card">
                    <span className="gtk-label">{t('lesson.learn')}</span>
                    <ul>
                      {meta.learn.map((l, i) => {
                        const ok = maxStep >= (meta.learnAt[i] ?? 0);
                        return (
                          <li key={i} className={ok ? 'ok' : ''}>
                            <span className="lc-box">{ok && <Check />}</span>
                            {l}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="sp-pane" id="pane-quiz" role="tabpanel" aria-labelledby="tab-quiz" hidden={tab !== 'quiz'}>
              <div className="sp-scroll">
                {unlocked ? (
                  <>
                    <Question
                      key={`${chapter.id}-${n}-${lang}`}
                      q={lesson.question}
                      retry
                      title={isDone(chapter.id, n) ? t('lesson.quickQDone') : t('lesson.quickQ')}
                      onAnswer={(ok) => ok && completeLesson(chapter.id, n)}
                    />
                    {isDone(chapter.id, n) && (
                      <Link to={nextLesson} className="btn primary" style={{ width: '100%', marginTop: 12 }}>
                        {n < chapter.lessons.length ? t('lesson.nextLesson', { title: chapter.lessons[n].title }) : t('lesson.quizLink')} <Arrow />
                      </Link>
                    )}
                  </>
                ) : (
                  <div className="locked" style={{ padding: '12px 0' }}>
                    <Lock /> {t('lesson.locked')}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </LessonCtx.Provider>
  );
}

export default function LessonPage() {
  const { chapterId, lessonNum, stepNum } = useParams();
  const chapters = useChapters();
  const chapter = chapters.find((c) => c.id === chapterId);
  const n = parseInt(lessonNum, 10);
  if (!chapter || !n || n < 1 || n > chapter.lessons.length) return <NotFound />;
  const s = parseInt(stepNum, 10);
  return <Lesson key={`${chapter.id}/${n}`} chapter={chapter} n={n} initialStep={Number.isFinite(s) ? s - 1 : 0} />;
}
