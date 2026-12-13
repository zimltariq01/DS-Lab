import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Rich } from './Rich.jsx';
import { useLang } from '../i18n/LangContext.jsx';
import { rng } from '../lib/math.js';

const KEYS = ['A', 'B', 'C', 'D', 'E'];

// Fisher–Yates with a seed, so an attempt keeps its order while you answer.
export function shuffledOrder(n, seed) {
  const order = Array.from({ length: n }, (_, i) => i);
  if (seed == null) return order;
  const r = rng(seed);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/*
  One multiple-choice question with instant feedback.
  q: { q, options, answer, why, wrong? }  (wrong: optional explanation per wrong option)
  retry: let the learner try again after a wrong pick (lesson check-ins).
  seed: shuffle the options (chapter quizzes).
*/
export default function Question({ q, onAnswer, retry = false, title, seed }) {
  const { t } = useLang();
  const [picked, setPicked] = useState(null);
  const order = useMemo(() => shuffledOrder(q.options.length, seed), [q.options.length, seed]);
  const answered = picked != null;
  const correct = picked === q.answer;

  const choose = (i) => {
    if (answered && !(retry && !correct)) return;
    setPicked(i);
    onAnswer?.(i === q.answer, i);
  };

  const wrongWhy = answered && !correct ? q.wrong?.[picked] : null;

  return (
    <div className="card question">
      {title && (
        <div className="eyebrow" style={{ marginBottom: 6 }}>
          {title}
        </div>
      )}
      <h3>
        <Rich text={q.q} />
      </h3>
      <div className="options" role="group" aria-label={title || undefined}>
        {order.map((i, pos) => {
          const o = q.options[i];
          let cls = 'option';
          if (answered && i === q.answer && correct) cls += ' right';
          if (answered && !retry && i === q.answer) cls += ' right';
          if (answered && i === picked && !correct) cls += ' wrong';
          return (
            <button key={i} className={cls} onClick={() => choose(i)} disabled={answered && (correct || !retry)} aria-pressed={picked === i}>
              <span className="key">{KEYS[pos]}</span>
              <span>
                <Rich text={o} />
              </span>
            </button>
          );
        })}
      </div>
      {answered && (
        <motion.div
          className={'feedback ' + (correct ? 'right' : 'wrong')}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          key={picked}
          role="status"
        >
          <strong>{correct ? t('q.correct') : retry ? t('q.retry') : t('q.wrong')}</strong>
          {!correct && wrongWhy && (
            <span className="fb-wrong">
              <Rich text={wrongWhy} />{' '}
            </span>
          )}
          {!correct && !retry && (
            <span className="fb-wrong">
              {t('q.youPicked', { a: q.options[picked].replace(/\*\*|`/g, '') })} {t('q.answerIs', { a: q.options[q.answer].replace(/\*\*|`/g, '') })}{' '}
            </span>
          )}
          {(correct || !retry) && <Rich text={q.why} />}
        </motion.div>
      )}
    </div>
  );
}
