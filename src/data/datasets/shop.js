// ILLUSTRATIVE DATA, not official or exact.
// Tiny made-up tables for the SQL chapter: students, customers and food-delivery orders.
// Names are common first names chosen by hand; no row describes a real person or business.
export const STUDENTS = [
  { id: 1, name: 'Ali', city: 'Lahore', section: 'A', marks: 72 },
  { id: 2, name: 'Ayesha', city: 'Karachi', section: 'B', marks: 88 },
  { id: 3, name: 'Bilal', city: 'Multan', section: 'A', marks: 45 },
  { id: 4, name: 'Fatima', city: 'Lahore', section: 'B', marks: 91 },
  { id: 5, name: 'Hamza', city: 'Peshawar', section: 'A', marks: 58 },
  { id: 6, name: 'Hina', city: 'Karachi', section: 'A', marks: 66 },
  { id: 7, name: 'Usman', city: 'Quetta', section: 'B', marks: 39 },
  { id: 8, name: 'Zainab', city: 'Lahore', section: 'A', marks: 80 },
  { id: 9, name: 'Omar', city: 'Islamabad', section: 'B', marks: 63 },
  { id: 10, name: 'Sana', city: 'Karachi', section: 'B', marks: 77 },
];

export const CUSTOMERS = [
  { id: 1, name: 'Ali', city: 'Lahore' },
  { id: 2, name: 'Ayesha', city: 'Karachi' },
  { id: 3, name: 'Bilal', city: 'Multan' },
  { id: 4, name: 'Fatima', city: 'Lahore' },
  { id: 5, name: 'Hamza', city: 'Peshawar' },
  { id: 6, name: 'Sana', city: 'Karachi' },
];

export const ORDERS = [
  { id: 101, customer_id: 1, city: 'Lahore', item: 'biryani', amount: 650 },
  { id: 102, customer_id: 2, city: 'Karachi', item: 'karahi', amount: 1800 },
  { id: 103, customer_id: 1, city: 'Lahore', item: 'chai', amount: 150 },
  { id: 104, customer_id: 4, city: 'Lahore', item: 'pizza', amount: 1400 },
  { id: 105, customer_id: 2, city: 'Karachi', item: 'biryani', amount: 700 },
  { id: 106, customer_id: 6, city: 'Karachi', item: 'burger', amount: 900 },
  { id: 107, customer_id: 4, city: 'Lahore', item: 'nihari', amount: 1100 },
  { id: 108, customer_id: 3, city: 'Multan', item: 'sohan halwa', amount: 1200 },
  { id: 109, customer_id: 1, city: 'Lahore', item: 'karahi', amount: 1600 },
  { id: 110, customer_id: 6, city: 'Karachi', item: 'chai', amount: 120 },
  { id: 111, customer_id: 2, city: 'Karachi', item: 'nihari', amount: 950 },
  { id: 112, customer_id: 9, city: 'Islamabad', item: 'pizza', amount: 1500 },
];

export default {
  id: 'shop',
  name: { en: 'Tiny school and food-delivery tables', ur: 'School aur food-delivery ke chhote tables' },
  note: {
    en: 'Made-up rows with common first names. No row is a real person, order or business.',
    ur: 'Aam naamon wali farzi rows. Koi row asal shakhs, order ya karobaar nahi.',
  },
};
