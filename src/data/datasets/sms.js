// ILLUSTRATIVE DATA, not official or exact.
// Word counts from 200 made-up SMS messages (80 spam, 120 normal), as a spam filter
// would see them: in how many spam / normal messages does each word appear?
// Hand-picked numbers, not from any real inbox.
export default {
  id: 'sms',
  name: { en: '200 made-up SMS messages', ur: '200 farzi SMS' },
  note: {
    en: 'Hand-picked word counts from 80 made-up spam and 120 made-up normal messages. Not from a real inbox.',
    ur: '80 farzi spam aur 120 farzi aam messages se haath se chuni ginatiyan. Kisi asal inbox se nahi.',
  },
  nSpam: 80,
  nHam: 120,
  words: [
    { word: 'inaam', en: 'prize', spam: 44, ham: 2 },
    { word: 'free', en: 'free', spam: 50, ham: 10 },
    { word: 'jaldi', en: 'hurry', spam: 30, ham: 14 },
    { word: 'click', en: 'click', spam: 36, ham: 4 },
    { word: 'ammi', en: 'mum', spam: 2, ham: 30 },
    { word: 'class', en: 'class', spam: 3, ham: 36 },
    { word: 'kal', en: 'tomorrow', spam: 10, ham: 48 },
  ],
};
