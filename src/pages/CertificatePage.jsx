import { useState } from 'react';
import { Link } from 'react-router-dom';
import { allBadges } from '../data/badges.js';
import { useChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useProgress } from '../lib/progress.jsx';

const NAME_KEY = 'dslab-name';
const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY) || '';
  } catch {
    return '';
  }
};

// A printable certificate / score card. Uses only progress stored on this device.
export default function CertificatePage() {
  const { t, L, lang } = useLang();
  const chapters = useChapters();
  const progress = useProgress();
  const { lessons, quiz } = progress;
  const [name, setName] = useState(readName);
  usePageTitle(t('cert.title'));
  const total = chapters.reduce((s, c) => s + c.lessons.length, 0);
  const done = Object.keys(lessons).filter((k) => chapters.some((c) => k.startsWith(c.id + '/'))).length;
  const complete = done >= total;
  const earned = allBadges(progress, chapters).filter((b) => b.earned);
  const date = new Date().toLocaleDateString(lang === 'ur' ? 'en-PK' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const save = (v) => {
    setName(v);
    try {
      localStorage.setItem(NAME_KEY, v);
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="container">
      <div className="cert-tools no-print">
        <label className="field">
          <span>{t('cert.name')}</span>
          <input className="input" value={name} maxLength={60} onChange={(e) => save(e.target.value)} placeholder={t('cert.namePh')} />
        </label>
        <div className="btn-row">
          <button className="btn primary" onClick={() => window.print()}>
            {t('cert.print')}
          </button>
          <Link className="btn" to="/score">
            {t('nav.score')}
          </Link>
        </div>
        <p className="faint small">{t('cert.note')}</p>
      </div>
      <article className="certificate card" aria-label={t('cert.title')}>
        <div className="cert-border">
          <p className="cert-eyebrow">DS Lab · {complete ? t('cert.kindDone') : t('cert.kindProgress')}</p>
          <h1 className="cert-name">{name || t('cert.anon')}</h1>
          <p className="cert-line">{complete ? t('cert.lineDone', { n: total }) : t('cert.lineProgress', { d: done, n: total })}</p>
          <table className="cert-table">
            <thead>
              <tr>
                <th>{t('nav.chapters')}</th>
                <th>{t('cert.lessons')}</th>
                <th>{t('cert.quiz')}</th>
              </tr>
            </thead>
            <tbody>
              {chapters.map((c) => {
                const d = c.lessons.filter((_, i) => lessons[`${c.id}/${i + 1}`]).length;
                const q = quiz[c.id];
                return (
                  <tr key={c.id}>
                    <td>
                      {c.num}. {c.title}
                    </td>
                    <td>
                      {d}/{c.lessons.length}
                    </td>
                    <td>{q ? `${q.best}/${q.total}` : '–'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {earned.length > 0 && (
            <p className="cert-badges">
              {t('cert.badges', { n: earned.length })}:{' '}
              {earned
                .slice(0, 12)
                .map((b) => L(b.name))
                .join(' · ')}
              {earned.length > 12 ? ' …' : ''}
            </p>
          )}
          <div className="cert-foot">
            <span>{date}</span>
            <span className="cert-seal" aria-hidden="true">
              DS
            </span>
            <span>{t('cert.selfIssued')}</span>
          </div>
        </div>
      </article>
    </div>
  );
}
