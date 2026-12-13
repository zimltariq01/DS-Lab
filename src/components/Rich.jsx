import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { findTerm } from '../data/glossary.js';
import { pick, useLang } from '../i18n/LangContext.jsx';

// A glossary word inside lesson text: hover or focus it to see a short definition.
export function Term({ entry, children }) {
  const { lang, t } = useLang();
  const id = useId();
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const w = 260;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    const below = r.bottom + 120 < window.innerHeight;
    setPos({ left, top: below ? r.bottom + 6 : undefined, bottom: below ? undefined : window.innerHeight - r.top + 6, w });
  };
  const hide = () => setPos(null);
  return (
    <>
      <b
        ref={ref}
        className="term"
        tabIndex={0}
        aria-describedby={pos ? id : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => e.key === 'Escape' && hide()}
      >
        {children}
      </b>
      {pos &&
        createPortal(
          <span role="tooltip" id={id} className="term-tip" style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: pos.w }}>
            <strong>{entry.term}</strong>
            {pick(entry.def, lang)}
            <span className="term-more">{t('glossary.more')}</span>
          </span>,
          document.body
        )}
    </>
  );
}

// Renders inline **bold** and `code` markup in captions. Bold words that are in
// the glossary get a hover definition (turn off with terms={false}).
export function Rich({ text, terms = true }) {
  const parts = String(text ?? '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**')) {
      const word = p.slice(2, -2);
      const entry = terms && findTerm(word);
      return entry ? (
        <Term key={i} entry={entry}>
          {word}
        </Term>
      ) : (
        <b key={i}>{word}</b>
      );
    }
    if (p.startsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    return <span key={i}>{p}</span>;
  });
}

// A plain link to a glossary entry, used on the glossary page itself.
export function GlossaryLink({ id, children }) {
  return <Link to={`/glossary#${id}`}>{children}</Link>;
}
export default Rich;
