import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Arrow } from '../components/Icons.jsx';
import { Rich } from '../components/Rich.jsx';
import ShareButton from '../components/ShareButton.jsx';
import { BREAK_COMPONENTS } from '../challenges/BreakIt.jsx';
import { breakItFor } from '../data/challenges.js';
import { useChapter } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';
import NotFound from './NotFound.jsx';

export default function BreakItPage() {
  const { chapterId, n } = useParams();
  const c = useChapter(chapterId);
  const { t, L } = useLang();
  const list = breakItFor(chapterId);
  const idx = Number(n) - 1;
  const ch = list[idx];
  usePageTitle(ch && L(ch.title), t('nav.challenges'));
  if (!c || !ch) return <NotFound />;
  // A fresh component per challenge, so "won" never carries over.
  return <Challenge key={ch.id} c={c} ch={ch} idx={idx} list={list} />;
}

function Challenge({ c, ch, idx, list }) {
  const { t, L } = useLang();
  const { award, hasBadge } = useProgress();
  const [won, setWon] = useState(false);
  const onWin = useCallback(() => {
    setWon(true);
    award('break-' + ch.id);
  }, [award, ch]);
  const Comp = BREAK_COMPONENTS[ch.id];
  const next = list[idx + 1];
  const had = hasBadge('break-' + ch.id);
  return (
    <div className="container challenge-page">
      <div className="crumbs" style={{ padding: 0 }}>
        <Link to="/challenges">{t('nav.challenges')}</Link> / <Link to={`/${c.id}`}>{c.title}</Link> / <span>{t('chapter.breakIt')}</span>
      </div>
      <div className="challenge-head">
        <div>
          <span className="eyebrow">
            ⚡ {t('chapter.breakIt')} · {idx + 1}/{list.length}
          </span>
          <h1>{L(ch.title)}</h1>
          <p className="goal">
            <b>{t('challenge.goal')}</b> <Rich text={L(ch.goal)} terms={false} />
          </p>
        </div>
        <div className="btn-row">
          {had && <span className="pill done">{t('challenge.solved')}</span>}
          <ShareButton />
        </div>
      </div>
      <Comp won={won} onWin={onWin} />
      <AnimatePresence>
        {won && (
          <motion.div className="card win-card" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="win-badge" aria-hidden="true">
              ⚡
            </div>
            <div>
              <h2>{t('challenge.broke')}</h2>
              <p>
                <Rich text={L(ch.explain)} />
              </p>
              <p className="faint">{t('challenge.badge', { name: L(ch.title) })}</p>
              <div className="btn-row">
                {next ? (
                  <Link className="btn primary" to={`/challenges/break/${c.id}/${idx + 2}`}>
                    {t('challenge.next')} <Arrow />
                  </Link>
                ) : (
                  <Link className="btn primary" to="/challenges">
                    {t('challenge.all')} <Arrow />
                  </Link>
                )}
                <Link className="btn" to={`/${c.id}/mistakes`}>
                  {t('chapter.mistakes')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
