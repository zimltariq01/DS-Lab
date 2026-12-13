import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GLOSSARY } from '../data/glossary.js';
import { useChapters } from '../i18n/course.js';
import { pick, useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';

export default function GlossaryPage() {
  const { t, lang } = useLang();
  const chapters = useChapters();
  const { hash } = useLocation();
  const [q, setQ] = useState('');
  usePageTitle(t('nav.glossary'));
  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const sorted = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
    if (!needle) return sorted;
    return sorted.filter((g) => [g.term, g.def.en, g.def.ur, ...g.match].some((s) => s.toLowerCase().includes(needle)));
  }, [q]);
  useEffect(() => {
    const id = hash.replace('#', '');
    if (id) document.getElementById('g-' + id)?.scrollIntoView({ block: 'center' });
  }, [hash]);
  const other = lang === 'ur' ? 'en' : 'ur';
  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">{t('nav.glossary')}</span>
        <h1>{t('glossary.title')}</h1>
        <p className="muted lead">{t('glossary.lead', { n: GLOSSARY.length })}</p>
        <input
          className="input"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('glossary.search')}
          aria-label={t('glossary.search')}
        />
      </div>
      {items.length === 0 && <p className="muted">{t('glossary.none')}</p>}
      <dl className="glossary">
        {items.map((g) => {
          const ch = chapters.find((c) => c.id === g.ch);
          return (
            <div key={g.id} id={'g-' + g.id} className={'card gl-item' + (hash === '#' + g.id ? ' hl' : '')}>
              <dt>{g.term}</dt>
              <dd>
                <p>{pick(g.def, lang)}</p>
                <p className="faint gl-other" lang={other === 'ur' ? 'ur-Latn' : 'en'}>
                  {pick(g.def, other)}
                </p>
                {ch && (
                  <Link className="small-link" to={`/${ch.id}`}>
                    {t('glossary.in', { chapter: ch.title })} →
                  </Link>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
