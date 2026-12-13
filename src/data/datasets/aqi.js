// ILLUSTRATIVE DATA, not official or exact.
// Two made-up years of monthly averages for a Lahore-like city: temperature (°C) and AQI.
// Shaped like the well-known pattern (smog peaks in cool months, Nov to Jan; cleaner air in
// the monsoon) but these are NOT measurements from any monitor. Replace `rows` with real
// monthly readings (e.g. from a monitoring network) to use actual data.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const Y1 = [
  [13, 318],
  [16, 228],
  [21, 162],
  [27, 148],
  [32, 158],
  [34, 126],
  [31, 92],
  [30, 84],
  [29, 112],
  [25, 196],
  [19, 336],
  [14, 352],
];
const Y2 = [
  [12, 296],
  [17, 214],
  [22, 150],
  [28, 156],
  [33, 142],
  [35, 118],
  [32, 98],
  [31, 90],
  [29, 124],
  [24, 214],
  [18, 362],
  [15, 330],
];

export default {
  id: 'aqi',
  name: { en: 'Lahore-style air quality', ur: 'Lahore jaisi hawa ka maiyaar' },
  note: {
    en: 'Two made-up years of monthly averages shaped like the smog season (worst Nov to Jan). Not readings from any monitor.',
    ur: 'Do farzi saalon ke mahana average, smog ke mausam jaise (Nov se Jan sab se bura). Kisi monitor ki asal readings nahi.',
  },
  x: { key: 'temp', label: { en: 'temperature (°C)', ur: 'darja hararat (°C)' }, min: 10, max: 40 },
  y: { key: 'aqi', label: { en: 'AQI', ur: 'AQI' }, min: 0, max: 400 },
  xMonth: { key: 'month', label: { en: 'month', ur: 'mahina' }, min: 0.5, max: 12.5 },
  classKey: 'unhealthy',
  classNames: [
    { en: 'OK day', ur: 'theek din' },
    { en: 'smog alert', ur: 'smog alert' },
  ],
  monthNames: MONTHS,
  rows: [...Y1, ...Y2].map(([temp, aqi], i) => ({ month: (i % 12) + 1, year: i < 12 ? 1 : 2, temp, aqi, unhealthy: aqi > 200 ? 1 : 0 })),
};
