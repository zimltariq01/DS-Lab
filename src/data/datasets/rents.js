// ILLUSTRATIVE DATA, not official or exact.
// 18 made-up two-bedroom-style flats in three cities: size (sq ft) and monthly rent
// (thousand Rs). Generated with a simple rule (bigger flat, higher rent, plus a fixed
// extra per city) and noise. Not real listings or real city price levels.
export const CITIES = ['Islamabad', 'Karachi', 'Lahore'];
export default {
  id: 'rents',
  name: { en: 'Flat rents in three cities', ur: 'Teen shehron mein flat ke kiraye' },
  note: {
    en: 'Made-up flats: rent grows with size plus a fixed extra per city. Not real listings or real city price levels.',
    ur: 'Farzi flats: kiraya size ke saath barhta hai aur har shehar ka apna izafa hai. Asal listings ya asal shehri qeematein nahi.',
  },
  x: { key: 'size', label: { en: 'size (sq ft)', ur: 'size (sq ft)' }, min: 300, max: 1900 },
  y: { key: 'rent', label: { en: 'rent (thousand Rs / month)', ur: 'kiraya (hazaar Rs / mahina)' }, min: 0, max: 85 },
  rows: [
    { city: 'Lahore', size: 1300, rent: 49 },
    { city: 'Lahore', size: 500, rent: 23 },
    { city: 'Lahore', size: 550, rent: 27 },
    { city: 'Lahore', size: 1300, rent: 49 },
    { city: 'Lahore', size: 1200, rent: 45 },
    { city: 'Lahore', size: 500, rent: 25 },
    { city: 'Karachi', size: 1550, rent: 73 },
    { city: 'Karachi', size: 1550, rent: 71 },
    { city: 'Karachi', size: 1700, rent: 73 },
    { city: 'Karachi', size: 500, rent: 41 },
    { city: 'Karachi', size: 1350, rent: 64 },
    { city: 'Karachi', size: 1350, rent: 67 },
    { city: 'Islamabad', size: 1500, rent: 62 },
    { city: 'Islamabad', size: 900, rent: 41 },
    { city: 'Islamabad', size: 550, rent: 34 },
    { city: 'Islamabad', size: 1000, rent: 40 },
    { city: 'Islamabad', size: 1600, rent: 64 },
    { city: 'Islamabad', size: 1500, rent: 59 },
  ],
};
