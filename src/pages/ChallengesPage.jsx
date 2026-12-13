import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BEAT_GAMES, breakItFor } from '../data/challenges.js';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';
import { Rich } from '../components/Rich.jsx';

export function ratioLabel(r, t) {
  if (r == null) return t('beat.notPlayed');
  if (r <= 1.05) return t('beat.r1');
  if (r <= 1.25) return t('beat.r2');
  if (r <= 2) return t('beat.r3');
  return t('beat.r4');
}

export default function ChallengesPage() {
  const chapters = useChapters();
  const { t, L } = useLang();
  const { hasBadge, beat } = useProgress();
  usePageTitle(t('nav.challenges'));
  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">{t('nav.challenges')}</span>
        <h1>{t('challenges.title')}</h1>
        <p className="muted lead">{t('challenges.lead')}</p>
      </div>

      <h2 className="section-title">⚔ {t('chapter.beat')}</h2>
      <p className="muted">{t('chapter.beatSub')}</p>
      <div className="tile-grid">
        {BEAT_GAMES.map((g, i) => (
          <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Link to={`/challenges/beat/${g.id}`} className="card tile">
              <strong>{L(g.title)}</strong>
              <span className="muted">
                <Rich text={L(g.goal)} terms={false} />
              </span>
              <span className={'pill' + (beat[g.id] != null && beat[g.id] <= 1.25 ? ' done' : '')}>{ratioLabel(beat[g.id], t)}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <h2 className="section-title">⚡ {t('chapter.breakIt')}</h2>
      <p className="muted">{t('chapter.breakItSub')}</p>
      {chapters.map((c) => (
        <div key={c.id} className="challenge-group">
          <h3>
            <Link to={`/${c.id}`}>
              {c.num}. {c.title}
            </Link>
            <Link className="small-link" to={`/${c.id}/mistakes`}>
              {t('chapter.mistakes')} →
            </Link>
          </h3>
          <div className="tile-grid">
            {breakItFor(c.id).map((b, i) => (
              <Link key={b.id} to={`/challenges/break/${c.id}/${i + 1}`} className="card tile">
                <strong>{L(b.title)}</strong>
                <span className="muted">
                  <Rich text={L(b.goal)} terms={false} />
                </span>
                <span className={'pill' + (hasBadge('break-' + b.id) ? ' done' : '')}>
                  {hasBadge('break-' + b.id) ? t('challenge.solved') : t('challenge.open')}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
