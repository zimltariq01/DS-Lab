import { useMemo } from 'react';
import { chapters as BASE } from '../data/chapters.js';
import { stepMeta as BASE_META } from '../data/stepMeta.js';
import { UR_CHAPTERS } from './ur/chapters.ur.js';
import { UR_STEP_META } from './ur/stepMeta.ur.js';
import { pick, useLang } from './LangContext.jsx';

// Overlay a translation onto English content of the same shape.
// Strings come from the overlay when present, everything else from the base.
// Values written as { en, ur } inline are resolved too.
export function overlay(base, over, lang) {
  if (base == null) return base;
  if (typeof base === 'string') return lang === 'ur' && typeof over === 'string' && over ? over : base;
  if (Array.isArray(base)) return base.map((b, i) => overlay(b, over?.[i], lang));
  if (typeof base === 'object') {
    if ('en' in base && Object.keys(base).every((k) => k === 'en' || k === 'ur')) return pick(base, lang);
    if (typeof base === 'function' || base.$$typeof) return base;
    const out = {};
    for (const k of Object.keys(base)) out[k] = overlay(base[k], over?.[k], lang);
    return out;
  }
  return base;
}

const cache = {};
export function localizedChapters(lang) {
  if (!cache[lang]) cache[lang] = BASE.map((c) => overlay(c, UR_CHAPTERS[c.id], lang));
  return cache[lang];
}

export function useChapters() {
  const { lang } = useLang();
  return useMemo(() => localizedChapters(lang), [lang]);
}

export function useChapter(id) {
  return useChapters().find((c) => c.id === id);
}

export function localizedMeta(chapterId, n, stepCount, lang) {
  const m = overlay(BASE_META[chapterId]?.[n - 1] ?? {}, UR_STEP_META[chapterId]?.[n - 1], lang);
  return {
    names: m.names ?? Array.from({ length: stepCount }, (_, i) => `Step ${i + 1}`),
    tags: m.tags ?? [],
    learn: m.learn ?? [],
    learnAt: m.learnAt ?? [],
    tips: m.tips ?? {},
  };
}
