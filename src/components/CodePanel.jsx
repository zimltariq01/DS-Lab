import { useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { copyText } from '../lib/clipboard.js';

const KW = {
  python: /^(import|from|as|def|return|for|in|if|else|elif|while|and|or|not|None|True|False|print|lambda|range|len)$/,
  r: /^(library|function|return|for|in|if|else|while|TRUE|FALSE|NULL|NA|print)$/,
  sql: /^(SELECT|FROM|WHERE|GROUP|BY|ORDER|HAVING|JOIN|LEFT|INNER|ON|AS|AND|OR|NOT|COUNT|AVG|SUM|MIN|MAX|CREATE|INDEX|LIMIT|DESC|ASC|INSERT|INTO|VALUES|TABLE|IS|NULL|DISTINCT)$/i,
};
const COMMENT = { python: '#', r: '#', sql: '--' };

// A very small highlighter for Python, R and SQL: comments, strings, keywords, numbers.
function highlight(line, lang = 'python') {
  const out = [];
  const com = COMMENT[lang] === '--' ? '--.*$' : '#.*$';
  const re = new RegExp(`(${com})|('[^']*'|"[^"]*")|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_]+\\b)`, 'g');
  let last = 0;
  let m;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    if (m[1])
      out.push(
        <span key={m.index} className="py-com">
          {m[1]}
        </span>
      );
    else if (m[2])
      out.push(
        <span key={m.index} className="py-str">
          {m[2]}
        </span>
      );
    else if (m[3])
      out.push(
        <span key={m.index} className="py-num">
          {m[3]}
        </span>
      );
    else if (KW[lang].test(m[4]))
      out.push(
        <span key={m.index} className="py-kw">
          {m[4]}
        </span>
      );
    else out.push(m[4]);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

const LANG_NAME = { python: 'Python', r: 'R', sql: 'SQL' };
const LANG_KEY = 'dslab-code-lang';

/*
  code: [{ s: [stepIndexes] | 'all', c: 'python source' }, ...]
  codeR / codeSQL: the same shape in R or SQL. When a lesson has more than one,
  tabs let the learner switch (the choice is remembered).
  Blocks used by the current step are highlighted; the rest are dimmed.
*/
export default function CodePanel({ code, codeR, codeSQL, step }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const [pref, setPref] = useState(() => {
    try {
      return localStorage.getItem(LANG_KEY) || 'python';
    } catch {
      return 'python';
    }
  });
  const all = { python: code, r: codeR, sql: codeSQL };
  const langs = Object.keys(all).filter((k) => all[k]?.length);
  if (!langs.length) return null;
  const lang = langs.includes(pref) ? pref : langs[0];
  const blocks = all[lang];
  const choose = (l) => {
    setPref(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* private mode */
    }
  };
  const full = blocks.map((b) => b.c).join('\n');
  return (
    <div className="code-panel">
      <div className="code-head">
        <span className="gtk-label">{t('lesson.code')}</span>
        <button
          className="btn sm"
          onClick={async () => {
            if (await copyText(full)) {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }
          }}
        >
          {copied ? t('lesson.copied') : t('lesson.copy')}
        </button>
      </div>
      {langs.length > 1 && (
        <div className="code-langs" role="group" aria-label={t('lesson.codeLang')}>
          {langs.map((l) => (
            <button key={l} className={'btn sm' + (l === lang ? ' on' : ' ghost')} aria-pressed={l === lang} onClick={() => choose(l)}>
              {LANG_NAME[l]}
            </button>
          ))}
        </div>
      )}
      <p className="faint code-note">{langs.length > 1 ? t('lesson.codeNoteMulti') : t('lesson.codeNote')}</p>
      <pre className="code-block" tabIndex={0} aria-label={LANG_NAME[lang]}>
        {blocks.map((b, i) => {
          const on = b.s === 'all' || b.s.includes(step);
          return (
            <div key={i} className={'code-chunk' + (on ? ' on' : '')}>
              {b.c.split('\n').map((ln, j) => (
                <div key={j} className="code-line">
                  {highlight(ln, lang)}
                  {'\n'}
                </div>
              ))}
            </div>
          );
        })}
      </pre>
    </div>
  );
}
