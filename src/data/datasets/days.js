// ILLUSTRATIVE DATA, not official or exact.
// 100 made-up winter days in a Lahore-like city, each marked cold (yes/no) and smoggy (yes/no).
// The counts were chosen by hand to show the pattern "cold, still days are more often smoggy".
// They are not measurements. Counts: cold+smog 28, cold only 12, smog only 10, neither 50.
const make = (n, cold, smog) => Array.from({ length: n }, () => ({ cold, smog }));
// Interleave the groups so the 10 × 10 grid does not look sorted.
const groups = [make(28, 1, 1), make(12, 1, 0), make(10, 0, 1), make(50, 0, 0)];
const rows = [];
for (let i = 0; rows.length < 100; i++) for (const g of groups) if (g[i]) rows.push(g[i]);

export default {
  id: 'days',
  name: { en: '100 winter days', ur: 'Sardi ke 100 din' },
  note: {
    en: 'Made-up days with hand-picked counts (cold and smoggy 28, only cold 12, only smoggy 10, neither 50). Not measurements.',
    ur: 'Farzi din, ginatiyan haath se chuni gayin (thanda aur smog 28, sirf thanda 12, sirf smog 10, dono nahi 50). Asal readings nahi.',
  },
  rows,
};
