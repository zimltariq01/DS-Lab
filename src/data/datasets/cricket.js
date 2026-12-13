// ILLUSTRATIVE DATA, not official or exact.
// "PSL-style" T20 innings made up by hand: balls faced and runs scored.
// Shaped like real T20 batting (strike rates mostly 110 to 170) but no row is a real
// player or match. Replace `rows` with real scorecard data to use actual innings.
export default {
  id: 'cricket',
  name: { en: 'PSL-style T20 innings', ur: 'PSL jaisi T20 innings' },
  note: {
    en: 'Made-up T20 innings shaped like real batting (strike rate 110 to 170). No row is a real player or match.',
    ur: 'Farzi T20 innings jo asal batting jaisi hain (strike rate 110 se 170). Koi row asal khiladi ya match nahi.',
  },
  x: { key: 'balls', label: { en: 'balls faced', ur: 'balls khelin' }, min: 0, max: 65 },
  y: { key: 'runs', label: { en: 'runs scored', ur: 'runs banaye' }, min: 0, max: 110 },
  rows: [
    { balls: 4, runs: 3 },
    { balls: 6, runs: 9 },
    { balls: 8, runs: 14 },
    { balls: 10, runs: 12 },
    { balls: 12, runs: 21 },
    { balls: 15, runs: 19 },
    { balls: 18, runs: 28 },
    { balls: 22, runs: 30 },
    { balls: 25, runs: 41 },
    { balls: 28, runs: 37 },
    { balls: 33, runs: 49 },
    { balls: 38, runs: 55 },
    { balls: 42, runs: 66 },
    { balls: 47, runs: 71 },
    { balls: 52, runs: 84 },
    { balls: 58, runs: 92 },
  ],
};
