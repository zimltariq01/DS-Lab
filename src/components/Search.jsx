import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { localizedChapters } from '../i18n/course.js';
import { useLang } from '../i18n/LangContext.jsx';

const strip = (s) => s.toLowerCase().replace(/\*\*|`/g, '');

// One entry per lesson, holding text in both languages so either finds it.
const INDEX = (() => {
  const en = localizedChapters('en');
  const ur = localizedChapters('ur');
  return en.flatMap((c, ci) =>
    c.lessons.map((l, j) => {
      const u = ur[ci].lessons[j];
      return {
        to: `/${c.id}/${j + 1}`,
        ci,
        j,
        text: strip([l.title, l.summary, ...l.intro, ...l.steps, u.title, u.summary, ...u.intro, ...u.steps].join(' ')),
      };
    })
  );
})();

// Header search over every lesson. Ctrl/⌘ + K focuses it.
export default function Search() {
  const { lang, t } = useLang();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const nav = useNavigate();
  const chapters = localizedChapters(lang);
  const results = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return INDEX.filter((r) => words.every((w) => r.text.includes(w))).slice(0, 7);
  }, [q]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const goTo = (r) => {
    nav(r.to);
    setQ('');
    setOpen(false);
    ref.current?.blur();
  };

  const listId = 'search-results';
  return (
    <div className="search">
      <input
        ref={ref}
        value={q}
        type="search"
        placeholder={t('search.placeholder')}
        aria-label={t('search.label')}
        role="combobox"
        aria-expanded={open && !!q.trim()}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={results[active] ? `sr-${active}` : undefined}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, results.length - 1));
          else if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0));
          else if (e.key === 'Enter' && results[active]) goTo(results[active]);
          else if (e.key === 'Escape') ref.current?.blur();
        }}
      />
      <kbd className="search-kbd">Ctrl K</kbd>
      {open && q.trim() && (
        <div className="search-results card" id={listId} role="listbox">
          {results.length === 0 && <div className="sr-empty">{t('search.none', { q })}</div>}
          {results.map((r, i) => (
            <button
              key={r.to}
              id={`sr-${i}`}
              role="option"
              aria-selected={i === active}
              className={'sr-item' + (i === active ? ' active' : '')}
              onMouseDown={() => goTo(r)}
              onMouseEnter={() => setActive(i)}
            >
              <b>{chapters[r.ci].lessons[r.j].title}</b>
              <span className="faint">{chapters[r.ci].title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
