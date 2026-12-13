// ILLUSTRATIVE DATA, not official or exact.
// Hand-made points shaped like typical asking prices for houses in a mid-range
// Lahore housing society (roughly 30 lakh per marla). Not real listings.
// To use real data, replace `rows` with your own { size, price } objects.
export default {
  id: 'houses',
  name: { en: 'House prices (Lahore-style)', ur: 'Ghar ki qeematein (Lahore jaisi)' },
  note: {
    en: 'Hand-made to look like typical asking prices in a mid-range housing society (about 30 lakh per marla). Not real listings.',
    ur: 'Haath se banaya gaya, aam housing society ki maangi gayi qeematon jaisa (taqreeban 30 lakh fi marla). Asal listings nahi.',
  },
  x: { key: 'size', label: { en: 'size (marla)', ur: 'size (marla)' }, min: 0, max: 22 },
  y: { key: 'price', label: { en: 'price (crore Rs)', ur: 'qeemat (crore Rs)' }, min: 0, max: 8 },
  rows: [
    { size: 3, price: 0.95 },
    { size: 4, price: 1.4 },
    { size: 5, price: 1.45 },
    { size: 5, price: 1.85 },
    { size: 7, price: 2.0 },
    { size: 8, price: 2.65 },
    { size: 10, price: 2.9 },
    { size: 10, price: 3.45 },
    { size: 12, price: 3.5 },
    { size: 14, price: 4.5 },
    { size: 16, price: 4.7 },
    { size: 20, price: 5.9 },
  ],
};
