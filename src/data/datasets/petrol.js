// ILLUSTRATIVE DATA, not official or exact.
// Hand-made pairs inspired by the general trend that local transport fares rise
// when petrol prices rise. Neither column is an official OGRA price or a real fare list.
// Replace `rows` with real { petrol, fare } pairs to use actual figures.
export default {
  id: 'petrol',
  name: { en: 'Petrol price vs bus fare', ur: 'Petrol ki qeemat vs bus ka kiraya' },
  note: {
    en: 'Hand-made pairs inspired by the trend that local fares rise with petrol prices. Not official prices or fare lists.',
    ur: 'Haath se banaye gaye joray, is rujhan se mutasir ke petrol mehnga ho to kiraya barhta hai. Sarkari qeematein ya kiraya list nahi.',
  },
  x: { key: 'petrol', label: { en: 'petrol (Rs per litre)', ur: 'petrol (Rs fi litre)' }, min: 100, max: 350 },
  y: { key: 'fare', label: { en: 'bus fare (Rs)', ur: 'bus kiraya (Rs)' }, min: 0, max: 100 },
  rows: [
    { petrol: 118, fare: 25 },
    { petrol: 135, fare: 30 },
    { petrol: 150, fare: 30 },
    { petrol: 165, fare: 35 },
    { petrol: 180, fare: 40 },
    { petrol: 210, fare: 45 },
    { petrol: 235, fare: 50 },
    { petrol: 250, fare: 55 },
    { petrol: 272, fare: 60 },
    { petrol: 290, fare: 60 },
    { petrol: 305, fare: 70 },
    { petrol: 330, fare: 75 },
  ],
};
