// ILLUSTRATIVE DATA, not official or exact.
// 1,000 made-up monthly household incomes (thousand Rs), generated from a skewed
// (log-normal) rule so that most households earn modest amounts and a few earn a lot.
// Not survey data. Generated with a fixed seed so it looks the same on every visit.
import { gauss, rng } from '../../lib/math.js';

const r = rng(1234);
const rows = Array.from({ length: 1000 }, () => ({ income: Math.round(Math.min(600, Math.exp(4.1 + 0.62 * gauss(r)))) }));

export default {
  id: 'incomes',
  name: { en: '1,000 household incomes', ur: '1,000 gharon ki aamdani' },
  note: {
    en: 'Made-up monthly incomes (thousand Rs) from a skewed rule: most modest, a few very high. Not survey data.',
    ur: 'Farzi mahana aamdani (hazaar Rs) ek tirchhay usool se: zyada tar darmiyani, chand bohat zyada. Survey data nahi.',
  },
  rows,
};
