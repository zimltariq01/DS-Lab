// Chapter 12: Databases and SQL. Text is written as { en, ur } pairs side by side.
// Lessons carry SQL (codeSQL), Python (code) and R (codeR) versions.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';

export default {
  id: 'sql',
  num: 12,
  title: { en: 'Databases & SQL', ur: 'Databases aur SQL' },
  blurb: {
    en: 'Ask questions of tables: SELECT and WHERE, GROUP BY, JOINs, and why indexes make queries fast.',
    ur: 'Tables se sawal poochein: SELECT aur WHERE, GROUP BY, JOINs, aur indexes queries ko tez kyun karte hain.',
  },
  diagram: 'sql',
  takeaways: [
    {
      en: 'A **relational database** stores data in tables with a **primary key** per row; SQL asks questions of them.',
      ur: '**Relational database** data tables mein rakhta hai, har row ki ek **primary key**; SQL un se sawal poochta hai.',
    },
    {
      en: 'SQL reads in this order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
      ur: 'SQL is tarteeb mein chalta hai: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
    },
    {
      en: 'WHERE filters rows before grouping; **HAVING** filters groups after aggregation.',
      ur: 'WHERE grouping se pehle rows filter karta hai; **HAVING** aggregation ke baad groups filter karta hai.',
    },
    {
      en: 'An **INNER JOIN** keeps only matches; a **LEFT JOIN** keeps every left row and fills gaps with NULL.',
      ur: '**INNER JOIN** sirf milaap rakhta hai; **LEFT JOIN** har baayen row rakhta hai aur khaali jagah NULL se bharta hai.',
    },
    {
      en: 'An **index** turns a full scan (O(n)) into a search of about log₂ n steps.',
      ur: '**Index** poore scan (O(n)) ko taqreeban log₂ n qadmon ki talaash bana deta hai.',
    },
  ],
  lessons: [
    {
      variant: 'select',
      title: { en: 'SELECT, WHERE, ORDER BY', ur: 'SELECT, WHERE, ORDER BY' },
      summary: { en: 'Pick columns, filter rows, sort and limit.', ur: 'Columns chunein, rows filter karein, sort aur limit karein.' },
      why: {
        en: 'NADRA, banks, hospitals and every app on your phone keep their data in databases. SQL is the most requested skill in data job adverts.',
        ur: 'NADRA, banks, hospitals aur aap ke phone ki har app apna data databases mein rakhti hai. Data ki naukriyon ke ishtiharon mein SQL sab se zyada maangi jaane wali maharat hai.',
      },
      intro: [
        {
          en: 'A **relational database** keeps data in tables. Each row has a **primary key** (here id) that identifies it. **SQL** (Structured Query Language) describes the answer you want; the database works out how to get it.',
          ur: '**Relational database** data tables mein rakhta hai. Har row ki **primary key** (yahan id) usay pehchanti hai. **SQL** (Structured Query Language) batata hai aap ko kya jawab chahiye; database khud tay karta hai kaise laana hai.',
        },
        {
          en: 'The basic shape: `SELECT columns FROM table WHERE condition ORDER BY column LIMIT n`.',
          ur: 'Bunyadi shakal: `SELECT columns FROM table WHERE condition ORDER BY column LIMIT n`.',
        },
      ],
      steps: [
        { en: 'The students table: 10 made-up rows, 5 columns. id is the primary key.', ur: 'Students table: 10 farzi rows, 5 columns. id primary key hai.' },
        { en: '`SELECT name, marks`: keep only those columns.', ur: '`SELECT name, marks`: sirf yeh columns rakhein.' },
        { en: '`WHERE marks >= 60`: keep only rows that pass the condition.', ur: '`WHERE marks >= 60`: sirf woh rows jo shart poori karein.' },
        { en: '`ORDER BY marks DESC`: highest first.', ur: '`ORDER BY marks DESC`: sab se zyada pehle.' },
        {
          en: '`LIMIT 3`: the top three. One readable line answers “who are the top 3 above 60?”.',
          ur: '`LIMIT 3`: top teen. Ek parhne wali line “60 se upar top 3 kaun?” ka jawab deti hai.',
        },
      ],
      question: {
        q: { en: 'Which clause removes rows that do not match a condition?', ur: 'Kaun si clause shart na poori karne wali rows hataati hai?' },
        options: [
          { en: 'SELECT', ur: 'SELECT' },
          { en: 'WHERE', ur: 'WHERE' },
          { en: 'ORDER BY', ur: 'ORDER BY' },
          { en: 'LIMIT', ur: 'LIMIT' },
        ],
        answer: 1,
        why: {
          en: 'WHERE filters rows; SELECT chooses columns; ORDER BY sorts; LIMIT cuts the count.',
          ur: 'WHERE rows filter karta hai; SELECT columns chunta hai; ORDER BY sort; LIMIT ginti kaatti hai.',
        },
      },
      codeSQL: [
        { s: [0], c: 'SELECT * FROM students;' },
        { s: [1, 2, 3, 4], c: '\nSELECT name, marks\nFROM students' },
        { s: [2, 3, 4], c: 'WHERE marks >= 60' },
        { s: [3, 4], c: 'ORDER BY marks DESC' },
        { s: [4], c: 'LIMIT 3;' },
      ],
      code: [
        { s: [0], c: 'import sqlite3, pandas as pd\ncon = sqlite3.connect("school.db")' },
        { s: [1, 2, 3, 4], c: '\npd.read_sql("""SELECT name, marks FROM students\n               WHERE marks >= 60 ORDER BY marks DESC LIMIT 3""", con)' },
      ],
      codeR: [
        { s: [0], c: 'library(DBI)\ncon <- dbConnect(RSQLite::SQLite(), "school.db")' },
        { s: [1, 2, 3, 4], c: '\ndbGetQuery(con, "SELECT name, marks FROM students\n                 WHERE marks >= 60 ORDER BY marks DESC LIMIT 3")' },
      ],
      meta: {
        names: [
          { en: 'The table', ur: 'Table' },
          { en: 'SELECT', ur: 'SELECT' },
          { en: 'WHERE', ur: 'WHERE' },
          { en: 'ORDER BY', ur: 'ORDER BY' },
          { en: 'LIMIT', ur: 'LIMIT' },
        ],
        tags: [C, T, T, T, R],
        learn: [
          { en: 'Tables and primary keys', ur: 'Tables aur primary keys' },
          { en: 'Filter with WHERE', ur: 'WHERE se filter' },
          { en: 'Sort and limit', ur: 'Sort aur limit' },
        ],
        learnAt: [0, 2, 4],
        tips: {
          2: {
            en: 'Missing values are NULL in SQL, and NULL = NULL is not true. Use IS NULL to find them.',
            ur: 'SQL mein missing values NULL hoti hain, aur NULL = NULL sach nahi. Inhein dhoondne ke liye IS NULL use karein.',
          },
        },
      },
    },
    {
      variant: 'group',
      title: { en: 'GROUP BY and HAVING', ur: 'GROUP BY aur HAVING' },
      summary: { en: 'Totals and averages per group, and filtering the groups.', ur: 'Har group ka total aur average, aur groups ko filter karna.' },
      why: {
        en: 'A food-delivery company asks every morning: orders and revenue per city, only for cities with enough orders to matter. That is one GROUP BY with HAVING.',
        ur: 'Food-delivery company har subah poochti hai: har shehar ke orders aur aamdani, sirf un shehron ki jahan kaafi orders hon. Yeh ek GROUP BY aur HAVING hai.',
      },
      intro: [
        {
          en: '`GROUP BY city` puts rows with the same city together; an **aggregate** such as COUNT(*), SUM(amount) or AVG(amount) reduces each group to one row.',
          ur: '`GROUP BY city` ek hi shehar ki rows ko ikattha karta hai; **aggregate** jaise COUNT(*), SUM(amount) ya AVG(amount) har group ko ek row bana deta hai.',
        },
        {
          en: '**HAVING** is a WHERE for groups: it runs after the aggregates exist, so it can say “only cities with more than 3 orders”.',
          ur: '**HAVING** groups ke liye WHERE hai: yeh aggregates banne ke baad chalta hai, is liye keh sakta hai “sirf 3 se zyada orders wale shehar”.',
        },
      ],
      steps: [
        { en: 'The orders table: 12 made-up food orders in four cities.', ur: 'Orders table: chaar shehron mein 12 farzi khane ke orders.' },
        { en: '`GROUP BY city`: rows gather into one bucket per city.', ur: '`GROUP BY city`: rows har shehar ki ek balti mein jama.' },
        { en: '`COUNT(*)` and `SUM(amount)`: one summary row per city.', ur: '`COUNT(*)` aur `SUM(amount)`: har shehar ki ek khulasa row.' },
        { en: '`HAVING COUNT(*) >= 3`: drop the small groups.', ur: '`HAVING COUNT(*) >= 3`: chhote groups hata dein.' },
        { en: '`ORDER BY SUM(amount) DESC`: biggest city first.', ur: '`ORDER BY SUM(amount) DESC`: sab se bara shehar pehle.' },
      ],
      question: {
        q: {
          en: 'You want only cities whose average order is above Rs 1,000. Which clause?',
          ur: 'Sirf woh shehar chahiye jin ka average order Rs 1,000 se zyada ho. Kaun si clause?',
        },
        options: [
          { en: 'WHERE AVG(amount) > 1000', ur: 'WHERE AVG(amount) > 1000' },
          { en: 'HAVING AVG(amount) > 1000', ur: 'HAVING AVG(amount) > 1000' },
          { en: 'ORDER BY AVG(amount)', ur: 'ORDER BY AVG(amount)' },
          { en: 'LIMIT 1000', ur: 'LIMIT 1000' },
        ],
        answer: 1,
        why: {
          en: 'WHERE runs before grouping, when AVG does not exist yet. Conditions on aggregates go in HAVING.',
          ur: 'WHERE grouping se pehle chalta hai, jab AVG abhi bana hi nahi. Aggregates par shartein HAVING mein jaati hain.',
        },
      },
      codeSQL: [
        { s: [0, 1, 2, 3, 4], c: 'SELECT city, COUNT(*) AS orders, SUM(amount) AS revenue\nFROM orders' },
        { s: [1, 2, 3, 4], c: 'GROUP BY city' },
        { s: [3, 4], c: 'HAVING COUNT(*) >= 3' },
        { s: [4], c: 'ORDER BY revenue DESC;' },
      ],
      code: [
        { s: [0, 1, 2], c: 'import pandas as pd\nsummary = orders.groupby("city").agg(orders=("id", "count"), revenue=("amount", "sum"))' },
        { s: [3, 4], c: '\nsummary[summary["orders"] >= 3].sort_values("revenue", ascending=False)' },
      ],
      codeR: [
        { s: [0, 1, 2], c: 'library(dplyr)\norders |> group_by(city) |> summarise(orders = n(), revenue = sum(amount))' },
        { s: [3, 4], c: '  |> filter(orders >= 3) |> arrange(desc(revenue))' },
      ],
      meta: {
        names: [
          { en: 'Orders', ur: 'Orders' },
          { en: 'GROUP BY', ur: 'GROUP BY' },
          { en: 'Aggregate', ur: 'Aggregate' },
          { en: 'HAVING', ur: 'HAVING' },
          { en: 'ORDER BY', ur: 'ORDER BY' },
        ],
        tags: [C, T, T, T, R],
        learn: [
          { en: 'Group and aggregate', ur: 'Group aur aggregate' },
          { en: 'WHERE vs HAVING', ur: 'WHERE vs HAVING' },
          { en: 'The order SQL runs in', ur: 'SQL kis tarteeb mein chalta hai' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          2: {
            en: 'Every column in SELECT must be either in GROUP BY or inside an aggregate. Otherwise the database cannot know which row’s value to show.',
            ur: 'SELECT ka har column ya to GROUP BY mein ho ya aggregate ke andar. Warna database ko pata nahi kis row ki value dikhaye.',
          },
        },
      },
    },
    {
      variant: 'join',
      title: { en: 'JOINs', ur: 'JOINs' },
      summary: { en: 'Combine two tables through a shared key.', ur: 'Do tables ko mushtarka key se jorein.' },
      why: {
        en: 'Data is split into tables to avoid repeating it (customers once, orders many times). Almost every real report needs a JOIN to put it back together.',
        ur: 'Data dohraav se bachne ke liye tables mein bata hota hai (customers ek dafa, orders kai dafa). Taqreeban har asal report ko isay wapas jorne ke liye JOIN chahiye.',
      },
      intro: [
        {
          en: 'orders.customer_id points to customers.id: a **foreign key**. A **JOIN** matches rows where the keys are equal.',
          ur: 'orders.customer_id customers.id ki taraf ishara karta hai: **foreign key**. **JOIN** woh rows milata hai jahan keys barabar hon.',
        },
        {
          en: 'An **INNER JOIN** keeps only rows with a match on both sides. A **LEFT JOIN** keeps every row of the left table, with NULL where nothing matches.',
          ur: '**INNER JOIN** sirf woh rows rakhta hai jin ka dono taraf milaap ho. **LEFT JOIN** baayen table ki har row rakhta hai, jahan milaap na ho wahan NULL.',
        },
      ],
      steps: [
        { en: 'Two tables: customers (6 rows) and orders (12 rows).', ur: 'Do tables: customers (6 rows) aur orders (12 rows).' },
        {
          en: 'The key: each order’s customer_id points to a customer’s id.',
          ur: 'Key: har order ka customer_id kisi customer ki id ki taraf ishara karta hai.',
        },
        {
          en: '**INNER JOIN**: only matched pairs. Order 112 (customer 9 does not exist) and Hamza (no orders) disappear.',
          ur: '**INNER JOIN**: sirf mile hue joray. Order 112 (customer 9 maujood nahi) aur Hamza (koi order nahi) ghaib.',
        },
        {
          en: '**LEFT JOIN** from customers: Hamza stays, with NULL for the order columns.',
          ur: 'Customers se **LEFT JOIN**: Hamza rehta hai, order columns mein NULL ke saath.',
        },
        {
          en: 'Join then group: total spent per customer, including Rs 0 for Hamza with COALESCE.',
          ur: 'Pehle join phir group: har customer ka kul kharch, COALESCE se Hamza ke liye Rs 0 samait.',
        },
      ],
      question: {
        q: {
          en: 'You LEFT JOIN customers to orders. A customer has no orders. What do they get?',
          ur: 'Aap customers ka orders se LEFT JOIN karte hain. Ek customer ka koi order nahi. Use kya milta hai?',
        },
        options: [
          { en: 'They are removed', ur: 'Woh hata diya jaata hai' },
          { en: 'One row with NULL in the order columns', ur: 'Ek row jis ke order columns mein NULL' },
          { en: 'An error', ur: 'Error' },
          { en: 'A copy of another customer’s orders', ur: 'Kisi aur customer ke orders ki copy' },
        ],
        answer: 1,
        why: {
          en: 'LEFT JOIN keeps every left row; unmatched right-side columns become NULL.',
          ur: 'LEFT JOIN har baayen row rakhta hai; na milne wale daayen columns NULL ban jaate hain.',
        },
      },
      codeSQL: [
        { s: [0, 1, 2], c: 'SELECT c.name, o.item, o.amount\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id;' },
        { s: [3], c: '\nSELECT c.name, o.item, o.amount\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id;' },
        {
          s: [4],
          c: '\nSELECT c.name, COALESCE(SUM(o.amount), 0) AS spent\nFROM customers c LEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.name ORDER BY spent DESC;',
        },
      ],
      code: [
        { s: [0, 1, 2], c: 'import pandas as pd\ncustomers.merge(orders, left_on="id", right_on="customer_id", how="inner")' },
        { s: [3], c: '\ncustomers.merge(orders, left_on="id", right_on="customer_id", how="left")' },
        { s: [4], c: '\n(customers.merge(orders, left_on="id", right_on="customer_id", how="left")\n   .groupby("name")["amount"].sum().fillna(0))' },
      ],
      codeR: [
        { s: [0, 1, 2], c: 'library(dplyr)\ninner_join(customers, orders, by = c("id" = "customer_id"))' },
        { s: [3], c: '\nleft_join(customers, orders, by = c("id" = "customer_id"))' },
        { s: [4], c: '\nleft_join(customers, orders, by = c("id" = "customer_id")) |>\n  group_by(name) |> summarise(spent = sum(coalesce(amount, 0)))' },
      ],
      meta: {
        names: [
          { en: 'Two tables', ur: 'Do tables' },
          { en: 'Foreign key', ur: 'Foreign key' },
          { en: 'INNER JOIN', ur: 'INNER JOIN' },
          { en: 'LEFT JOIN', ur: 'LEFT JOIN' },
          { en: 'Join + group', ur: 'Join + group' },
        ],
        tags: [C, C, T, T, S],
        learn: [
          { en: 'Primary and foreign keys', ur: 'Primary aur foreign keys' },
          { en: 'INNER vs LEFT JOIN', ur: 'INNER vs LEFT JOIN' },
          { en: 'Join, then aggregate', ur: 'Join, phir aggregate' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          2: {
            en: 'Always count rows before and after a join. A key that is not unique multiplies rows and silently inflates totals.',
            ur: 'Join se pehle aur baad rows zaroor ginein. Jo key unique na ho woh rows ko zarb deti hai aur totals ko chupke se barha deti hai.',
          },
        },
      },
    },
    {
      variant: 'index',
      title: { en: 'Indexes: why queries are fast', ur: 'Indexes: queries tez kyun hoti hain' },
      summary: { en: 'Scan every row, or jump straight there?', ur: 'Har row scan karein, ya seedha wahan pohanchein?' },
      why: {
        en: 'Looking up one CNIC among 240 million records must take milliseconds. Without an index the database would read every row; with one it needs about 28 comparisons.',
        ur: '24 crore records mein ek CNIC dhoondna milliseconds mein hona chahiye. Index ke baghair database har row parhta; index ke saath taqreeban 28 muqablay kaafi hain.',
      },
      intro: [
        {
          en: 'For `WHERE id = 37`, a database without help does a **full table scan**: check row 1, row 2, … until it finds it. That is O(n) work.',
          ur: '`WHERE id = 37` ke liye baghair madad ka database **full table scan** karta hai: row 1, row 2, … check karta hai jab tak mil na jaye. Yeh O(n) kaam hai.',
        },
        {
          en: 'An **index** keeps the ids sorted (usually in a **B-tree**) with a pointer to each row. Then the search halves the range every step: about log₂ n comparisons, O(log n).',
          ur: '**Index** ids ko tarteeb mein rakhta hai (aam tor par **B-tree** mein) har row ke pointer ke saath. Phir talaash har qadam range aadhi karti hai: taqreeban log₂ n muqablay, O(log n).',
        },
      ],
      steps: [
        { en: '64 rows stored in arrival order. We want the row with id = 37.', ur: '64 rows aamad ki tarteeb mein. Hamein id = 37 wali row chahiye.' },
        {
          en: '**Full table scan**: check rows one by one. Count the comparisons.',
          ur: '**Full table scan**: rows ek ek kar ke check karein. Muqablay ginein.',
        },
        {
          en: 'An **index**: the same ids, sorted, each pointing back to its row.',
          ur: '**Index**: wahi ids, tarteeb mein, har ek apni row ki taraf ishara karti hai.',
        },
        {
          en: 'Binary search on the index: compare with the middle, throw away half, repeat. Six steps for 64 rows.',
          ur: 'Index par binary search: beech se muqabla, aadha phenkein, dohrayein. 64 rows ke liye chhe qadam.',
        },
        {
          en: 'At 1 million rows: about 500,000 checks for a scan on average, 20 with an index. The price: extra storage and slower inserts.',
          ur: '10 lakh rows par: scan ke liye average taqreeban 5 lakh checks, index ke saath 20. Qeemat: zyada storage aur dheemay inserts.',
        },
      ],
      question: {
        q: {
          en: 'Roughly how many comparisons does an index lookup need in 1,000,000 rows?',
          ur: '10 lakh rows mein index lookup ko taqreeban kitne muqablay chahiye?',
        },
        options: [
          { en: '20', ur: '20' },
          { en: '1,000', ur: '1,000' },
          { en: '500,000', ur: '5,00,000' },
          { en: '1,000,000', ur: '10,00,000' },
        ],
        answer: 0,
        why: { en: 'log₂(1,000,000) ≈ 20, because 2²⁰ ≈ 1 million.', ur: 'log₂(10,00,000) ≈ 20, kyunke 2²⁰ ≈ 10 lakh.' },
      },
      codeSQL: [
        { s: [0, 1], c: 'EXPLAIN QUERY PLAN SELECT * FROM people WHERE id = 37;   -- SCAN people' },
        { s: [2, 3], c: '\nCREATE INDEX idx_people_id ON people(id);\nEXPLAIN QUERY PLAN SELECT * FROM people WHERE id = 37;   -- SEARCH using index' },
        { s: [4], c: '\n-- indexes speed up reads but slow down INSERT and UPDATE' },
      ],
      code: [
        {
          s: [0, 1],
          c: 'def scan(rows, target):\n    for k, r in enumerate(rows, 1):\n        if r["id"] == target:\n            return k                  # comparisons used',
        },
        { s: [2, 3], c: '\nimport bisect\nids = sorted(r["id"] for r in rows)\npos = bisect.bisect_left(ids, 37)     # about log2(n) comparisons' },
        { s: [4], c: '\nimport math\nprint(math.log2(1_000_000))            # ~ 19.9' },
      ],
      codeR: [
        { s: [0, 1], c: 'which(rows$id == 37)                     # checks every row' },
        { s: [2, 3], c: '\nids <- sort(rows$id)\nfindInterval(37, ids)                    # binary search' },
        { s: [4], c: '\nlog2(1e6)' },
      ],
      meta: {
        names: [
          { en: 'The lookup', ur: 'Talaash' },
          { en: 'Full scan', ur: 'Full scan' },
          { en: 'The index', ur: 'Index' },
          { en: 'Binary search', ur: 'Binary search' },
          { en: 'At scale', ur: 'Bare paimaane par' },
        ],
        tags: [C, PR, S, T, R],
        learn: [
          { en: 'Why scans are slow', ur: 'Scans dheemay kyun' },
          { en: 'How an index helps', ur: 'Index kaise madad karta hai' },
          { en: 'The cost of indexes', ur: 'Indexes ki qeemat' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          3: {
            en: 'This is chapter 4 again: O(n) vs O(log n). Real B-trees have hundreds of keys per node, so even billions of rows need only 3 or 4 disk reads.',
            ur: 'Yeh phir chapter 4 hai: O(n) vs O(log n). Asal B-trees ke har node mein saikron keys hoti hain, is liye arbon rows ko bhi sirf 3 ya 4 disk reads chahiye.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'Which runs first in SQL’s logical order?', ur: 'SQL ki mantiqi tarteeb mein pehle kya chalta hai?' },
      options: [
        { en: 'SELECT', ur: 'SELECT' },
        { en: 'WHERE', ur: 'WHERE' },
        { en: 'ORDER BY', ur: 'ORDER BY' },
        { en: 'LIMIT', ur: 'LIMIT' },
      ],
      answer: 1,
      why: {
        en: 'FROM, then WHERE, then GROUP BY/HAVING, then SELECT, ORDER BY, LIMIT.',
        ur: 'FROM, phir WHERE, phir GROUP BY/HAVING, phir SELECT, ORDER BY, LIMIT.',
      },
    },
    {
      q: {
        en: 'What does `SELECT COUNT(*) FROM orders WHERE amount > 1000` return here?',
        ur: 'Yahan `SELECT COUNT(*) FROM orders WHERE amount > 1000` kya deta hai?',
      },
      options: [
        { en: 'The number of orders above Rs 1,000', ur: 'Rs 1,000 se upar orders ki tadaad' },
        { en: 'The total amount', ur: 'Kul raqam' },
        { en: 'The list of orders', ur: 'Orders ki list' },
        { en: 'An error', ur: 'Error' },
      ],
      answer: 0,
      why: { en: 'COUNT(*) counts the rows that survive the WHERE filter.', ur: 'COUNT(*) WHERE filter se bachi rows ginta hai.' },
    },
    {
      q: {
        en: '6 customers, 12 orders, every order’s customer exists and one customer has none. Rows from customers INNER JOIN orders?',
        ur: '6 customers, 12 orders, har order ka customer maujood aur ek customer ka koi order nahi. Customers INNER JOIN orders se kitni rows?',
      },
      options: [
        { en: '6', ur: '6' },
        { en: '12', ur: '12' },
        { en: '13', ur: '13' },
        { en: '72', ur: '72' },
      ],
      answer: 1,
      why: {
        en: 'Each order matches exactly one customer, so 12 rows; the customer without orders is dropped.',
        ur: 'Har order theek ek customer se milta hai, is liye 12 rows; baghair order wala customer gir jaata hai.',
      },
    },
    {
      q: { en: 'A primary key must be…', ur: 'Primary key ko hona chahiye…' },
      options: [
        { en: 'unique and not NULL', ur: 'unique aur NULL nahi' },
        { en: 'a number above 100', ur: '100 se bara number' },
        { en: 'the first column alphabetically', ur: 'abjad mein pehla column' },
        { en: 'repeated in every row', ur: 'har row mein dohraaya hua' },
      ],
      answer: 0,
      why: {
        en: 'It identifies each row, so no two rows can share it and it cannot be missing.',
        ur: 'Yeh har row ko pehchanti hai, is liye do rows ki ek nahi ho sakti aur khaali nahi ho sakti.',
      },
    },
    {
      q: { en: 'What is the main downside of adding many indexes?', ur: 'Bohat se indexes jorne ka bara nuqsan kya hai?' },
      options: [
        { en: 'SELECT queries get slower', ur: 'SELECT queries dheemi ho jaati hain' },
        { en: 'Writes (INSERT/UPDATE) get slower and storage grows', ur: 'Writes (INSERT/UPDATE) dheemi aur storage zyada' },
        { en: 'Data becomes inaccurate', ur: 'Data ghalat ho jaata hai' },
        { en: 'JOINs stop working', ur: 'JOINs kaam karna chhor dete hain' },
      ],
      answer: 1,
      why: { en: 'Every index must be updated on each write and takes space.', ur: 'Har write par har index update hota hai aur jagah leta hai.' },
    },
  ],
};
