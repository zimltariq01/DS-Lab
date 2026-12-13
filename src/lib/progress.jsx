import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Everything is stored on this device only. The key and the original
// { lessons, quiz } shape are unchanged, so progress saved by older versions loads fine.
const KEY = 'dslab-progress-v1';
const empty = { lessons: {}, quiz: {}, last: null, badges: {}, days: [], beat: {}, practice: {}, hard: {} };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const p = JSON.parse(raw);
    return {
      lessons: p.lessons || {},
      quiz: p.quiz || {},
      last: p.last || null,
      badges: p.badges || {},
      days: Array.isArray(p.days) ? p.days : [],
      beat: p.beat || {},
      practice: p.practice || {},
      hard: p.hard || {},
    };
  } catch {
    return empty;
  }
}

// Local calendar date as YYYY-MM-DD.
export function today(d = new Date()) {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

// Consecutive days, ending today or yesterday, on which something was learned.
export function streakOf(days, now = new Date()) {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(today(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

const withDay = (s) => {
  const t = today();
  return s.days.includes(t) ? s : { ...s, days: [...s.days, t].slice(-120) };
};

const Ctx = createContext(null);

export function ProgressProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* private mode: progress just won't persist */
    }
  }, [state]);

  const completeLesson = useCallback((chapterId, n) => {
    setState((s) => (s.lessons[`${chapterId}/${n}`] ? s : withDay({ ...s, lessons: { ...s.lessons, [`${chapterId}/${n}`]: true } })));
  }, []);

  const saveQuiz = useCallback((chapterId, score, total) => {
    setState((s) => {
      const prev = s.quiz[chapterId];
      const best = prev ? Math.max(prev.best ?? prev.score, score) : score;
      return withDay({ ...s, quiz: { ...s.quiz, [chapterId]: { score, total, best } } });
    });
  }, []);

  // Remember where the learner is, for "Continue where you left off".
  const visit = useCallback((chapterId, n, step) => {
    setState((s) => {
      const l = s.last;
      if (l && l.chapterId === chapterId && l.n === n && l.step === step) return s;
      return withDay({ ...s, last: { chapterId, n, step } });
    });
  }, []);

  const award = useCallback((id) => {
    setState((s) => (s.badges[id] ? s : withDay({ ...s, badges: { ...s.badges, [id]: Date.now() } })));
  }, []);

  // Beat the Machine: lower ratio (your error ÷ machine error) is better.
  const saveBeat = useCallback((game, ratio) => {
    setState((s) => {
      const prev = s.beat[game];
      if (prev != null && prev <= ratio) return s;
      return withDay({ ...s, beat: { ...s.beat, [game]: ratio } });
    });
  }, []);

  // Practice bank: remember whether each question was ever answered correctly.
  const answerPractice = useCallback((id, ok) => {
    setState((s) => {
      const prev = s.practice[id];
      if (prev === true) return s;
      return withDay({ ...s, practice: { ...s.practice, [id]: ok } });
    });
  }, []);

  // Hard problems: 'solved' (typed the right answer) beats 'revealed' (looked at the solution).
  const markHard = useCallback((id, status) => {
    setState((s) => {
      const prev = s.hard[id];
      if (prev === 'solved' || prev === status) return s;
      return withDay({ ...s, hard: { ...s.hard, [id]: status } });
    });
  }, []);

  const reset = useCallback(() => setState(empty), []);
  const isDone = useCallback((chapterId, n) => !!state.lessons[`${chapterId}/${n}`], [state]);
  const hasBadge = useCallback((id) => !!state.badges[id], [state]);
  const streak = useMemo(() => streakOf(state.days), [state.days]);

  return (
    <Ctx.Provider value={{ ...state, streak, completeLesson, saveQuiz, visit, award, saveBeat, answerPractice, markHard, reset, isDone, hasBadge }}>
      {children}
    </Ctx.Provider>
  );
}

export function useProgress() {
  return useContext(Ctx);
}
