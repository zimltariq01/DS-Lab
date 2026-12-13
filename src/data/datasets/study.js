// ILLUSTRATIVE DATA, not official or exact.
// Synthetic class of 26 students: daily study hours, attendance and final marks.
// Made with a simple rule (more hours and attendance, higher marks) plus hand-picked noise.
// "pass" means marks of 50 or more. Replace `rows` with real records to use your own class.
export default {
  id: 'study',
  name: { en: 'Study hours vs marks', ur: 'Parhai ke ghantay vs marks' },
  note: {
    en: 'Synthetic class of 26 students, made with a simple rule (more study, more marks) plus hand-picked noise.',
    ur: '26 students ki farzi class, aik saada usool (zyada parhai, zyada marks) aur haath se daali gayi be-qaidgi se bani.',
  },
  x: { key: 'hours', label: { en: 'study hours per day', ur: 'rozana parhai ke ghantay' }, min: 0, max: 8 },
  y: { key: 'marks', label: { en: 'marks (out of 100)', ur: 'marks (100 mein se)' }, min: 0, max: 100 },
  x2: { key: 'attendance', label: { en: 'attendance (%)', ur: 'haazri (%)' }, min: 40, max: 100 },
  classKey: 'pass',
  classNames: [
    { en: 'fail', ur: 'fail' },
    { en: 'pass', ur: 'pass' },
  ],
  rows: [
    { hours: 0.5, attendance: 55, marks: 28 },
    { hours: 1.0, attendance: 62, marks: 35 },
    { hours: 1.0, attendance: 80, marks: 44 },
    { hours: 1.5, attendance: 58, marks: 31 },
    { hours: 1.5, attendance: 90, marks: 52 },
    { hours: 2.0, attendance: 70, marks: 45 },
    { hours: 2.0, attendance: 48, marks: 30 },
    { hours: 2.5, attendance: 85, marks: 58 },
    { hours: 2.5, attendance: 66, marks: 41 },
    { hours: 3.0, attendance: 75, marks: 55 },
    { hours: 3.0, attendance: 52, marks: 38 },
    { hours: 3.5, attendance: 88, marks: 63 },
    { hours: 3.5, attendance: 60, marks: 47 },
    { hours: 4.0, attendance: 72, marks: 61 },
    { hours: 4.0, attendance: 95, marks: 70 },
    { hours: 4.5, attendance: 64, marks: 53 },
    { hours: 5.0, attendance: 82, marks: 72 },
    { hours: 5.0, attendance: 56, marks: 49 },
    { hours: 5.5, attendance: 90, marks: 78 },
    { hours: 6.0, attendance: 70, marks: 69 },
    { hours: 6.0, attendance: 97, marks: 85 },
    { hours: 6.5, attendance: 78, marks: 80 },
    { hours: 7.0, attendance: 86, marks: 88 },
    { hours: 7.5, attendance: 92, marks: 91 },
    { hours: 2.0, attendance: 93, marks: 47 },
    { hours: 4.5, attendance: 50, marks: 55 },
  ].map((r) => ({ ...r, pass: r.marks >= 50 ? 1 : 0 })),
};
