import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UI } from './ui.js';

// Two languages: English ("en") and Roman Urdu ("ur", Urdu written in Latin letters).
export const LANGS = ['en', 'ur'];
const KEY = 'dslab-lang';

function initialLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {}
  return 'en';
}

// Pick a language from a value that may be a plain string or { en, ur }.
// Missing Roman Urdu falls back to English.
export function pick(v, lang) {
  if (v == null) return v;
  if (typeof v === 'object' && !Array.isArray(v) && 'en' in v) return (lang === 'ur' && v.ur != null ? v.ur : v.en) ?? '';
  return v;
}

// Look up a UI string; {name} placeholders are filled from vars.
export function translate(lang, key, vars) {
  let s = UI[lang]?.[key] ?? UI.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

const Ctx = createContext({ lang: 'en', setLang: () => {}, t: (k, v) => translate('en', k, v), tx: (en) => en, L: (v) => pick(v, 'en') });

export function LangProvider({ children }) {
  const [lang, setLangRaw] = useState(initialLang);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, lang);
    } catch {}
    // BCP 47 tag for Urdu in Latin script, so screen readers pick a sensible voice.
    document.documentElement.lang = lang === 'ur' ? 'ur-Latn' : 'en';
  }, [lang]);
  const setLang = useCallback((l) => setLangRaw(LANGS.includes(l) ? l : 'en'), []);
  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
      // tx('English', 'Roman Urdu'): inline pair for strings used in one place only.
      tx: (en, ur) => (lang === 'ur' && ur ? ur : en),
      L: (v) => pick(v, lang),
    }),
    [lang, setLang]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
