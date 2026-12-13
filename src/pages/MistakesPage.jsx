import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GenericDemo, MISTAKE_DEMOS } from '../challenges/Mistakes.jsx';
import { MISTAKES } from '../data/mistakes.js';
import { breakItFor } from '../data/challenges.js';
import { Rich } from '../components/Rich.jsx';
import { useChapter } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import NotFound from './NotFound.jsx';

function MistakeCard({ m, i }) {
  const { t, L } = useLang();
  const [fixed, setFixed] = useState(false);
  const Demo = MISTAKE_DEMOS[m.id];
  return (
    <motion.article
      className={'card mistake-card' + (fixed ? ' fixed' : '')}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.06 }}
    >
      <header>
        <span className="mistake-n">{i + 1}</span>
        <h2>{L(m.title)}</h2>
      </header>
      <div className="seg" role="radiogroup" aria-label={L(m.title)}>
        <button role="radio" aria-checked={!fixed} className={!fixed ? 'on bad' : ''} onClick={() => setFixed(false)}>
          ✗ {t('mistakes.wrong')}
        </button>
        <button role="radio" aria-checked={fixed} className={fixed ? 'on good' : ''} onClick={() => setFixed(true)}>
          ✓ {t('mistakes.right')}
        </button>
      </div>
      <div className="mistake-demo">{Demo ? <Demo fixed={fixed} /> : m.demo && <GenericDemo demo={m.demo} fixed={fixed} />}</div>
      <p className="mistake-what">
        <Rich text={L(m.what)} />
      </p>
      <p className="mistake-fix">
        <b>{t('mistakes.fix')}</b> <Rich text={L(m.fix)} />
      </p>
    </motion.article>
  );
}

export default function MistakesPage() {
  const { chapterId } = useParams();
  const c = useChapter(chapterId);
  const { t } = useLang();
  usePageTitle(c && t('chapter.mistakes'), c?.title);
  const list = MISTAKES[chapterId];
  if (!c || !list) return <NotFound />;
  return (
    <div className="container">
      <div className="crumbs" style={{ padding: 0 }}>
        <Link to={`/${c.id}`}>{c.title}</Link> / <span>{t('chapter.mistakes')}</span>
      </div>
      <div className="page-head">
        <span className="eyebrow">{t('chapter.mistakes')}</span>
        <h1>{t('mistakes.title', { chapter: c.title })}</h1>
        <p className="muted lead">{t('mistakes.lead')}</p>
      </div>
      <div className="mistake-grid">
        {list.map((m, i) => (
          <MistakeCard key={m.id} m={m} i={i} />
        ))}
      </div>
      <div className="btn-row" style={{ marginTop: 24 }}>
        {breakItFor(c.id).length > 0 && (
          <Link className="btn primary" to={`/challenges/break/${c.id}/1`}>
            ⚡ {t('chapter.breakIt')}
          </Link>
        )}
        <Link className="btn" to={`/${c.id}/quiz`}>
          {t('chapter.quiz')}
        </Link>
      </div>
    </div>
  );
}
