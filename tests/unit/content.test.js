import { describe, expect, it } from 'vitest';
import { chapters } from '../../src/data/chapters.js';
import { localizedChapters } from '../../src/i18n/course.js';
import { UI } from '../../src/i18n/ui.js';
import { GLOSSARY, findTerm } from '../../src/data/glossary.js';
import { BREAK_IT } from '../../src/data/challenges.js';
import { MISTAKES } from '../../src/data/mistakes.js';
import { DATASETS } from '../../src/data/datasets/index.js';
import { parseCsv, numericColumns, binaryColumns } from '../../src/lib/csv.js';
import { streakOf } from '../../src/lib/progress.jsx';
import { PRACTICE } from '../../src/data/practice.js';
import { HARD } from '../../src/data/hard.js';
import { MISTAKES_V5 } from '../../src/data/mistakesV5.js';
import { BREAK_COMPONENTS } from '../../src/challenges/BreakIt.jsx';
import { parseAnswer, isRight } from '../../src/pages/HardPage.jsx';

describe('course content', () => {
  it('has 15 chapters and 67 lessons', () => {
    expect(chapters).toHaveLength(15);
    expect(chapters.reduce((s, c) => s + c.lessons.length, 0)).toBe(67);
  });
  it('every lesson has why, code and a question with a valid answer', () => {
    for (const c of chapters)
      for (const l of c.lessons) {
        expect(l.why, `${c.id} ${l.variant}`).toBeTruthy();
        expect(l.code?.length, `${c.id} ${l.variant}`).toBeGreaterThan(0);
        expect(l.question.options[l.question.answer]).toBeTruthy();
      }
  });
  it('Roman Urdu content resolves to plain strings everywhere', () => {
    const walk = (v, path) => {
      if (v && typeof v === 'object') {
        const keys = Object.keys(v);
        expect(keys.length === 2 && keys.includes('en') && keys.includes('ur'), path).toBe(false);
        for (const k of keys) walk(v[k], path + '.' + k);
      }
    };
    for (const lang of ['en', 'ur']) walk(localizedChapters(lang), lang);
  });
  it('every UI key exists in English', () => {
    const missing = Object.keys(UI.ur).filter((k) => !(k in UI.en));
    expect(missing).toEqual([]);
  });
  it('every English UI key has a Roman Urdu translation', () => {
    const missing = Object.keys(UI.en).filter((k) => !(k in UI.ur));
    expect(missing).toEqual([]);
  });
});

describe('glossary, challenges, mistakes, datasets', () => {
  it('glossary terms are bilingual and findable', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(30);
    for (const g of GLOSSARY) {
      expect(g.def.en && g.def.ur, g.id).toBeTruthy();
    }
    expect(findTerm('Sigmoid').id).toBe('sigmoid');
    expect(findTerm('not a term')).toBeUndefined();
  });
  it('2 Break It challenges and 3 mistakes per chapter', () => {
    for (const c of chapters) {
      expect(BREAK_IT.filter((b) => b.chapter === c.id)).toHaveLength(2);
      expect(MISTAKES[c.id]).toHaveLength(3);
    }
  });
  it('datasets are labelled as illustrative and have rows', () => {
    for (const d of DATASETS) {
      expect(d.note.en.length).toBeGreaterThan(10);
      expect(d.rows.length).toBeGreaterThan(5);
      expect(d.rows.every((r) => typeof r[d.x.key] === 'number' && typeof r[d.y.key] === 'number')).toBe(true);
    }
  });
});

describe('csv and progress helpers', () => {
  it('parseCsv reads quotes, numbers and semicolons', () => {
    const { columns, rows } = parseCsv('name,size,price\n"Ali, Lahore",5,1.5\nSara,10,3\n');
    expect(columns).toEqual(['name', 'size', 'price']);
    expect(rows[0]).toEqual({ name: 'Ali, Lahore', size: 5, price: 1.5 });
    expect(numericColumns(columns, rows)).toEqual(['size', 'price']);
    expect(binaryColumns(columns, rows)).toEqual(['name', 'size', 'price']);
    expect(parseCsv('a;b\n1;2').rows[0]).toEqual({ a: 1, b: 2 });
    expect(() => parseCsv('only-a-header')).toThrow();
  });
  it('streakOf counts consecutive days', () => {
    const now = new Date(2026, 11, 5, 12);
    expect(streakOf(['2026-12-03', '2026-12-04', '2026-12-05'], now)).toBe(3);
    expect(streakOf(['2026-12-03', '2026-12-04'], now)).toBe(2);
    expect(streakOf(['2026-12-01'], now)).toBe(0);
  });
});

describe('practice questions and hard problems', () => {
  const bi = (v) => v && typeof v.en === 'string' && typeof v.ur === 'string' && v.en && v.ur;
  it('practice: unique ids, bilingual, valid answers, at least 2 per chapter', () => {
    expect(new Set(PRACTICE.map((p) => p.id)).size).toBe(PRACTICE.length);
    for (const p of PRACTICE) {
      expect(bi(p.q), p.id).toBeTruthy();
      expect(bi(p.why), p.id).toBeTruthy();
      expect(p.options.every(bi), p.id).toBe(true);
      expect(p.options[p.answer], p.id).toBeTruthy();
    }
    for (const c of chapters) expect(PRACTICE.filter((p) => p.ch === c.id).length, c.id).toBeGreaterThanOrEqual(2);
  });
  it('hard: unique ids, bilingual, numeric answer and worked steps, at least 2 per chapter', () => {
    expect(new Set(HARD.map((h) => h.id)).size).toBe(HARD.length);
    for (const h of HARD) {
      expect(bi(h.title) && bi(h.problem), h.id).toBeTruthy();
      expect(Number.isFinite(h.check.value), h.id).toBe(true);
      expect(h.steps.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.steps.every(bi), h.id).toBe(true);
    }
    for (const c of chapters) expect(HARD.filter((h) => h.ch === c.id).length, c.id).toBeGreaterThanOrEqual(2);
  });
  it('parseAnswer and isRight accept common formats', () => {
    expect(parseAnswer('0.25')).toBeCloseTo(0.25);
    expect(parseAnswer('25%')).toBe(25);
    expect(parseAnswer('1,200')).toBe(1200);
    expect(parseAnswer('3/4')).toBe(0.75);
    expect(parseAnswer('abc')).toBeNull();
    expect(isRight({ value: 0.25, tol: 0.01 }, parseAnswer('0.251'))).toBe(true);
    expect(isRight({ value: 0.25, tol: 0.01 }, parseAnswer('0.3'))).toBe(false);
    expect(isRight({ value: 0.25, tol: 0.01 }, null)).toBe(false);
  });
  it('every Break It challenge has a component and every new mistake a demo', () => {
    for (const b of BREAK_IT) expect(BREAK_COMPONENTS[b.id], b.id).toBeTruthy();
    for (const [ch, list] of Object.entries(MISTAKES_V5)) for (const m of list) expect(m.demo, ch).toBeTruthy();
  });
  it('glossary ids and match words are unique', () => {
    expect(new Set(GLOSSARY.map((g) => g.id)).size).toBe(GLOSSARY.length);
    const words = GLOSSARY.flatMap((g) => (g.match ?? []).map((w) => w.toLowerCase()));
    expect(new Set(words).size).toBe(words.length);
  });
});
