// Badge catalogue. "Earned" badges are either worked out from progress
// (lessons, quizzes, streak) or stored when an event happens (Break It, Beat the Machine…).
import { BEAT_GAMES, BREAK_IT } from './challenges.js';
import { PRACTICE } from './practice.js';
import { HARD } from './hard.js';

const chapterNames = {
  regression: { en: 'Line Whisperer', ur: 'Line ka ustaad' },
  clustering: { en: 'Cluster Captain', ur: 'Cluster captain' },
  'neural-network': { en: 'Neuron Tamer', ur: 'Neuron ka maahir' },
  'big-o': { en: 'Speed Reader', ur: 'Raftaar ka maahir' },
  classification: { en: 'Boundary Builder', ur: 'Boundary banane wala' },
  evaluation: { en: 'Honest Tester', ur: 'Imaandar tester' },
  'python-r': { en: 'Bilingual Coder', ur: 'Do zabaanon ka coder' },
  'data-prep': { en: 'Data Janitor', ur: 'Data ka safai wala' },
  statistics: { en: 'Number Detective', ur: 'Numbers ka jasoos' },
  'machine-learning': { en: 'Forest Ranger', ur: 'Jungle ka ranger' },
  'deep-learning': { en: 'Deep Diver', ur: 'Gehra ghotakhor' },
  sql: { en: 'Query Master', ur: 'Query ka ustaad' },
  'big-data': { en: 'Cluster Wrangler', ur: 'Cluster ka sardar' },
  visualization: { en: 'Honest Charter', ur: 'Imaandar chart saaz' },
  ethics: { en: 'Data Guardian', ur: 'Data ka muhafiz' },
};

// Returns [{ id, icon, name, desc, earned }] for the given progress and chapters.
export function allBadges(progress, chapters) {
  const { lessons, quiz, badges, beat, streak } = progress;
  const practice = progress.practice || {};
  const hard = progress.hard || {};
  const nPractice = PRACTICE.filter((q) => practice[q.id] === true).length;
  const nSolved = HARD.filter((h) => hard[h.id] === 'solved').length;
  const nLessons = Object.keys(lessons).length;
  const total = chapters.reduce((s, c) => s + c.lessons.length, 0);
  const list = [
    {
      id: 'first-step',
      icon: '①',
      name: { en: 'First Step', ur: 'Pehla qadam' },
      desc: { en: 'Finish your first lesson.', ur: 'Pehla lesson mukammal karein.' },
      earned: nLessons >= 1,
    },
    {
      id: 'streak-3',
      icon: '✦',
      name: { en: 'Three in a Row', ur: 'Lagataar teen' },
      desc: { en: 'Learn on 3 days in a row.', ur: 'Lagataar 3 din seekhein.' },
      earned: streak >= 3 || !!badges['streak-3'],
    },
    {
      id: 'bilingual',
      icon: 'اب',
      name: { en: 'Bilingual', ur: 'Do zabaanon wala' },
      desc: { en: 'Switch the course language.', ur: 'Course ki zabaan badlein.' },
      earned: !!badges.bilingual,
    },
    {
      id: 'tinkerer',
      icon: '⚙',
      name: { en: 'Tinkerer', ur: 'Tinkerer' },
      desc: { en: 'Train a model in the Playground.', ur: 'Playground mein model train karein.' },
      earned: !!badges.tinkerer,
    },
    {
      id: 'graduate',
      icon: '★',
      name: { en: 'Graduate', ur: 'Graduate' },
      desc: { en: 'Finish every lesson in DS Lab.', ur: 'DS Lab ke saare lessons mukammal karein.' },
      earned: nLessons >= total,
    },
    {
      id: 'practice-25',
      icon: '✎',
      name: { en: 'Practice Makes Progress', ur: 'Mashq se taraqqi' },
      desc: { en: 'Answer 25 practice questions correctly.', ur: '25 practice sawal theek karein.' },
      earned: nPractice >= 25,
    },
    {
      id: 'practice-all',
      icon: '✎',
      name: { en: 'Practice Champion', ur: 'Mashq ka champion' },
      desc: { en: `Answer all ${PRACTICE.length} practice questions correctly.`, ur: `Tamaam ${PRACTICE.length} practice sawal theek karein.` },
      earned: nPractice >= PRACTICE.length,
    },
    {
      id: 'hard-5',
      icon: '◆',
      name: { en: 'Problem Solver', ur: 'Masle hal karne wala' },
      desc: { en: 'Type the right answer to 5 hard problems.', ur: '5 mushkil maslon ka sahi jawab likhein.' },
      earned: nSolved >= 5,
    },
    {
      id: 'hard-all',
      icon: '◆',
      name: { en: 'Grandmaster', ur: 'Grandmaster' },
      desc: { en: `Solve all ${HARD.length} hard problems.`, ur: `Tamaam ${HARD.length} mushkil masle hal karein.` },
      earned: nSolved >= HARD.length,
    },
  ];
  for (const c of chapters) {
    const done = c.lessons.every((_, i) => lessons[`${c.id}/${i + 1}`]);
    const q = quiz[c.id];
    list.push({
      id: 'chapter-' + c.id,
      icon: String(c.num),
      name: chapterNames[c.id] ?? { en: c.title, ur: c.title },
      desc: { en: `Finish every lesson in ${c.title}.`, ur: `${c.title} ke saare lessons mukammal karein.` },
      earned: done,
    });
    list.push({
      id: 'quiz-' + c.id,
      icon: '✓',
      name: { en: `${c.title}: full marks`, ur: `${c.title}: poore number` },
      desc: { en: 'Get every quiz question right.', ur: 'Quiz ke saare sawal theek karein.' },
      earned: !!q && q.best === q.total,
    });
  }
  for (const b of BREAK_IT) {
    list.push({
      id: 'break-' + b.id,
      icon: '⚡',
      name: b.title,
      desc: { en: 'Break It challenge solved.', ur: 'Break It challenge hal kiya.' },
      earned: !!badges['break-' + b.id],
    });
  }
  for (const g of BEAT_GAMES) {
    list.push({
      id: 'beat-' + g.id,
      icon: '⚔',
      name: g.title,
      desc: { en: 'Get within 25% of the machine.', ur: 'Machine se 25% ke andar aayein.' },
      earned: beat[g.id] != null && beat[g.id] <= 1.25,
    });
  }
  return list;
}
