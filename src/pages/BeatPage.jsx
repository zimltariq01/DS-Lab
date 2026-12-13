import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BEAT_COMPONENTS } from '../challenges/Beat.jsx';
import { BEAT_GAMES } from '../data/challenges.js';
import { Rich } from '../components/Rich.jsx';
import ShareButton from '../components/ShareButton.jsx';
import { useLang } from '../i18n/LangContext.jsx';
import { sig } from '../lib/math.js';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';
import { ratioLabel } from './ChallengesPage.jsx';
import NotFound from './NotFound.jsx';

function Game({ g }) {
  const { t } = useLang();
  const { beat, saveBeat } = useProgress();
  const [result, setResult] = useState(null);
  const [round, setRound] = useState(0);
  const Comp = BEAT_COMPONENTS[g.id];
  const best = beat[g.id];
  return (
    <>
      <Comp
        key={round}
        locked={!!result}
        renderSide={(you, machine) => (
          <div className="beat-side">
            <div className="beat-scores">
              <div>
                <span className="faint">{t('beat.yours', { metric: g.metric })}</span>
                <strong className="mono">{sig(you)}</strong>
              </div>
              <div>
                <span className="faint">{t('beat.machine', { metric: g.metric })}</span>
                <strong className="mono">{result ? sig(machine) : '?'}</strong>
              </div>
            </div>
            {!result ? (
              <>
                <button
                  className="btn primary"
                  onClick={() => {
                    const r = you / Math.max(machine, 1e-9);
                    setResult({ you, machine, r });
                    saveBeat(g.id, r);
                  }}
                >
                  {t('beat.lock')}
                </button>
                <p className="faint">{t('beat.hint')}</p>
              </>
            ) : (
              <motion.div className="beat-result" role="status" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <strong className="beat-label">{ratioLabel(result.r, t)}</strong>
                <span>{t('beat.result', { you: sig(result.you), machine: sig(result.machine) })}</span>
                <span className="faint">{t('beat.ratio', { r: sig(result.r) })}</span>
                <button
                  className="btn sm"
                  onClick={() => {
                    setResult(null);
                    setRound((n) => n + 1);
                  }}
                >
                  {t('beat.again')}
                </button>
              </motion.div>
            )}
            {best != null && <p className="faint">{t('beat.best', { r: sig(best) })}</p>}
          </div>
        )}
      />
    </>
  );
}

export default function BeatPage() {
  const { game } = useParams();
  const { t, L } = useLang();
  const g = BEAT_GAMES.find((x) => x.id === game);
  usePageTitle(g && L(g.title), t('chapter.beat'));
  if (!g) return <NotFound />;
  return (
    <div className="container challenge-page">
      <div className="crumbs" style={{ padding: 0 }}>
        <Link to="/challenges">{t('nav.challenges')}</Link> / <span>{t('chapter.beat')}</span>
      </div>
      <div className="challenge-head">
        <div>
          <span className="eyebrow">⚔ {t('chapter.beat')}</span>
          <h1>{L(g.title)}</h1>
          <p className="goal">
            <b>{t('challenge.goal')}</b> <Rich text={L(g.goal)} terms={false} />
          </p>
        </div>
        <div className="btn-row">
          {BEAT_GAMES.filter((x) => x.id !== g.id).map((x) => (
            <Link key={x.id} className="btn sm" to={`/challenges/beat/${x.id}`}>
              {L(x.title)}
            </Link>
          ))}
          <ShareButton />
        </div>
      </div>
      <Game key={g.id} g={g} />
    </div>
  );
}
