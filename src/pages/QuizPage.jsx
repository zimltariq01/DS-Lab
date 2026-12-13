import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Question from '../components/Question.jsx';
import { Rich } from '../components/Rich.jsx';
import { Arrow, Back, Check } from '../components/Icons.jsx';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { useProgress } from '../lib/progress.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import NotFound from './NotFound.jsx';

function Summary({ c, answers, total, score, onRetryAll, onRetryMissed, nextCh }) {
  const { t } = useLang();
  const missed = c.quiz.map((_, i) => i).filter((i) => !answers[i]);
  return (
    <motion.div className="card score-card quiz-summary" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
      <span className="eyebrow">{t('quiz.score')}</span>
      <div className="score-big">
        {score}/{total}
      </div>
      <p className="muted">{score === total ? t('quiz.perfect') : score >= total / 2 ? t('quiz.good') : t('quiz.low')}</p>

      <div className="qs-cols">
        <div>
          <h3>{t('quiz.review')}</h3>
          <ol className="qs-list">
            {c.quiz.map((q, i) => (
              <li key={i} className={answers[i] ? 'ok' : 'miss'}>
                <span className="qs-mark" aria-hidden="true">
                  {answers[i] ? <Check /> : '✗'}
                </span>
                <span>
                  <Rich text={q.q} />
                </span>
              </li>
            ))}
          </ol>
        </div>
        {c.takeaways?.length > 0 && (
          <div>
            <h3>{t('quiz.summary')}</h3>
            <ul className="qs-take">
              {c.takeaways.map((k, i) => (
                <li key={i}>
                  <Rich text={k} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="btn-row" style={{ justifyContent: 'center' }}>
        {missed.length > 0 && (
          <button className="btn primary" onClick={onRetryMissed}>
            {t('quiz.retryMissed', { n: missed.length })}
          </button>
        )}
        <button className="btn" onClick={onRetryAll}>
          {t('quiz.retryAll')}
        </button>
        {nextCh ? (
          <Link to={`/${nextCh.id}`} className={'btn' + (missed.length ? '' : ' primary')}>
            {t('quiz.next', { title: nextCh.title })} <Arrow />
          </Link>
        ) : (
          <Link to="/score" className="btn">
            {t('quiz.final')} <Arrow />
          </Link>
        )}
      </div>
    </motion.div>
  );
}

function Quiz({ c, chapters }) {
  const { t } = useLang();
  usePageTitle(t('quiz.title', { title: c.title }));
  const total = c.quiz.length;
  const [answers, setAnswers] = useState({}); // index -> true/false (latest answer)
  const [shown, setShown] = useState(() => c.quiz.map((_, i) => i)); // questions in this round
  const [round, setRound] = useState(0);
  const [roundAnswered, setRoundAnswered] = useState({});
  const { saveQuiz, quiz } = useProgress();
  const finished = shown.every((i) => i in roundAnswered);
  const score = c.quiz.filter((_, i) => answers[i]).length;
  const idx = chapters.findIndex((x) => x.id === c.id);
  const nextCh = chapters[idx + 1];

  const answer = (i, ok) => {
    const nextAnswers = { ...answers, [i]: ok };
    const nextRound = { ...roundAnswered, [i]: ok };
    setAnswers(nextAnswers);
    setRoundAnswered(nextRound);
    if (shown.every((k) => k in nextRound)) saveQuiz(c.id, c.quiz.filter((_, k) => nextAnswers[k]).length, total);
  };

  const startRound = (list, keep) => {
    setShown(list);
    setRoundAnswered({});
    if (!keep) setAnswers({});
    setRound((r) => r + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container">
      <div className="quiz-wrap">
        <div className="crumbs" style={{ padding: 0 }}>
          <Link to="/">{t('chapter.home')}</Link> / <Link to={`/${c.id}`}>{c.title}</Link> / <span>{t('tab.quiz')}</span>
        </div>
        <h1>{t('quiz.title', { title: c.title })}</h1>
        <p className="muted">
          {t('quiz.intro', { n: total })}
          {quiz[c.id] && t('quiz.best', { b: quiz[c.id].best, t: quiz[c.id].total })}
        </p>
        {shown.length < total && <p className="pill">{t('quiz.retrying', { n: shown.length })}</p>}
        <div className="progress" style={{ margin: '16px 0 24px' }}>
          <div style={{ width: `${(Object.keys(roundAnswered).length / shown.length) * 100}%` }} />
        </div>
        {shown.map((i, pos) => (
          <div className="quiz-q" key={`${round}-${i}`}>
            <Question q={c.quiz[i]} seed={round * 101 + i * 7 + 3} title={t('quiz.qOf', { n: pos + 1, t: shown.length })} onAnswer={(ok) => answer(i, ok)} />
          </div>
        ))}
        {finished && (
          <Summary
            c={c}
            answers={answers}
            total={total}
            score={score}
            nextCh={nextCh}
            onRetryAll={() =>
              startRound(
                c.quiz.map((_, i) => i),
                false
              )
            }
            onRetryMissed={() =>
              startRound(
                c.quiz.map((_, i) => i).filter((i) => !answers[i]),
                true
              )
            }
          />
        )}
        <div className="lesson-nav">
          <Link to={`/${c.id}/${c.lessons.length}`} className="btn">
            <Back /> {t('quiz.lastLesson')}
          </Link>
          <Link to="/score" className="btn">
            {t('quiz.scoreCard')} <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function QuizPage() {
  const { chapterId } = useParams();
  const chapters = useChapters();
  const c = chapters.find((x) => x.id === chapterId);
  if (!c) return <NotFound />;
  return <Quiz key={c.id} c={c} chapters={chapters} />;
}
