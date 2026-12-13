// Chapter 7: Python and R for Data Science. Text is written as { en, ur } pairs side by side.
// Every lesson has Python (code) and R (codeR) versions of the same steps.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';
const TRY = 'try it';

export default {
  id: 'python-r',
  num: 7,
  title: { en: 'Python & R for Data', ur: 'Data ke liye Python aur R' },
  blurb: {
    en: 'The two languages of data science side by side: vectors, data frames, group-by and plotting.',
    ur: 'Data science ki do zabaanein saath saath: vectors, data frames, group-by aur plotting.',
  },
  diagram: 'code',
  takeaways: [
    {
      en: '**Vectorised** code works on a whole array at once; it is shorter and much faster than a Python loop.',
      ur: '**Vectorised** code poori array par ek saath chalta hai; yeh Python loop se chhota aur kahin tez hai.',
    },
    {
      en: 'A **data frame** is a table of named columns: pandas in Python, data.frame / tibble in R.',
      ur: '**Data frame** naam wale columns ka table hai: Python mein pandas, R mein data.frame / tibble.',
    },
    {
      en: 'The core verbs are the same in both: select, filter, sort, add a column.',
      ur: 'Dono mein bunyadi verbs ek jaise hain: select, filter, sort, column add karna.',
    },
    {
      en: '**Group-by** is split, apply, combine: groupby().agg() in pandas, group_by() |> summarise() in dplyr.',
      ur: '**Group-by** ka matlab split, apply, combine: pandas mein groupby().agg(), dplyr mein group_by() |> summarise().',
    },
    {
      en: 'ggplot2 builds a chart in layers (**grammar of graphics**); matplotlib draws it step by step.',
      ur: 'ggplot2 chart ko layers mein banata hai (**grammar of graphics**); matplotlib usay qadam ba qadam banata hai.',
    },
  ],
  lessons: [
    {
      variant: 'vectors',
      title: { en: 'Vectors, not loops', ur: 'Loops nahi, vectors' },
      summary: { en: 'Do the same thing to every number at once.', ur: 'Har number par ek hi kaam ek saath karein.' },
      why: {
        en: 'A telecom company re-pricing 50 million SIM bills cannot wait for a slow loop. Vectorised NumPy or R code does it in seconds.',
        ur: 'Jo telecom company 5 crore SIM bills ki qeemat badal rahi ho woh dheemay loop ka intezaar nahi kar sakti. Vectorised NumPy ya R code yeh seconds mein kar deta hai.',
      },
      intro: [
        {
          en: 'Here are 12 monthly petrol prices. Suppose a 10% tax is added. A plain Python loop visits each number one by one. NumPy (and R) let you write `prices * 1.1` and the whole array changes in one go.',
          ur: 'Yeh 12 mahinon ki petrol qeematein hain. Farz karein 10% tax lagta hai. Saada Python loop har number par ek ek kar ke jaata hai. NumPy (aur R) mein aap `prices * 1.1` likhte hain aur poori array ek saath badal jaati hai.',
        },
        {
          en: 'That is **vectorised** code. In R every number is already a vector, so vectorised is the normal style. In Python you get it from **NumPy** and pandas.',
          ur: 'Isay **vectorised** code kehte hain. R mein har number pehle se vector hai, is liye vectorised hi aam tareeqa hai. Python mein yeh **NumPy** aur pandas se milta hai.',
        },
      ],
      steps: [
        { en: 'An array of 12 monthly petrol prices (Rs per litre).', ur: '12 mahinon ki petrol qeematon ki array (Rs fi litre).' },
        {
          en: 'A loop: visit each cell, multiply, store, move on. Twelve separate trips through slow Python code.',
          ur: 'Loop: har khaane par jao, zarb do, rakho, aage barho. Dheemay Python code mein baarah alag chakkar.',
        },
        {
          en: '**Vectorised**: `prices * 1.1` updates every cell in one call to fast compiled code.',
          ur: '**Vectorised**: `prices * 1.1` ek hi call mein tez compiled code se har khaana badal deta hai.',
        },
        {
          en: '**Broadcasting**: a single number is stretched across the whole array, so `prices - mean(prices)` just works.',
          ur: '**Broadcasting**: ek akela number poori array par phail jaata hai, is liye `prices - mean(prices)` seedha chal jaata hai.',
        },
        {
          en: 'A **Boolean mask**: `prices > 250` gives True/False per cell, and `prices[mask]` keeps only the expensive months.',
          ur: '**Boolean mask**: `prices > 250` har khaane ke liye True/False deta hai, aur `prices[mask]` sirf mehngay mahine rakhta hai.',
        },
      ],
      question: {
        q: { en: 'Why is `prices * 1.1` faster than a for loop in Python?', ur: 'Python mein `prices * 1.1` for loop se tez kyun hai?' },
        options: [
          { en: 'It skips some numbers', ur: 'Yeh kuch numbers chhor deta hai' },
          { en: 'The work runs in compiled code over the whole array at once', ur: 'Kaam poori array par ek saath compiled code mein chalta hai' },
          { en: 'It uses less memory because it rounds', ur: 'Yeh round karta hai is liye kam memory leta hai' },
          { en: 'It is not faster', ur: 'Yeh tez nahi' },
        ],
        answer: 1,
        why: {
          en: 'NumPy hands the whole array to optimised C code; the Python loop pays interpreter overhead on every element.',
          ur: 'NumPy poori array optimised C code ko de deta hai; Python loop har element par interpreter ka bojh uthata hai.',
        },
      },
      code: [
        { s: [0], c: 'import numpy as np\n\nprices = np.array([253, 262, 270, 267, 259, 248, 255, 272, 281, 276, 268, 260])' },
        { s: [1], c: '\ntaxed = []\nfor p in prices:                  # one element at a time\n    taxed.append(p * 1.1)' },
        { s: [2], c: '\ntaxed = prices * 1.1              # the whole array at once' },
        { s: [3], c: '\ncentred = prices - prices.mean()  # broadcasting a single number' },
        { s: [4], c: '\nmask = prices > 250\nprint(prices[mask])               # only the expensive months' },
      ],
      codeR: [
        { s: [0], c: 'prices <- c(253, 262, 270, 267, 259, 248, 255, 272, 281, 276, 268, 260)' },
        { s: [1], c: '\ntaxed <- numeric(length(prices))\nfor (i in seq_along(prices)) taxed[i] <- prices[i] * 1.1   # works, but not idiomatic R' },
        { s: [2], c: '\ntaxed <- prices * 1.1              # R is vectorised by default' },
        { s: [3], c: '\ncentred <- prices - mean(prices)   # recycling a single number' },
        { s: [4], c: '\nprices[prices > 250]               # logical indexing' },
      ],
      meta: {
        names: [
          { en: 'An array', ur: 'Array' },
          { en: 'Loop', ur: 'Loop' },
          { en: 'Vectorised', ur: 'Vectorised' },
          { en: 'Broadcasting', ur: 'Broadcasting' },
          { en: 'Boolean mask', ur: 'Boolean mask' },
        ],
        tags: [C, PR, S, T, T],
        learn: [
          { en: 'Loops vs vectorised code', ur: 'Loops vs vectorised code' },
          { en: 'Broadcasting a number', ur: 'Ek number ki broadcasting' },
          { en: 'Filter with a mask', ur: 'Mask se filter' },
        ],
        learnAt: [2, 3, 4],
        tips: {
          2: {
            en: 'Python lists do not vectorise: [1, 2] * 2 repeats the list. Convert to np.array first.',
            ur: 'Python lists vectorise nahi hotin: [1, 2] * 2 list ko dohra deta hai. Pehle np.array banayein.',
          },
          4: {
            en: 'R starts counting at 1, Python at 0. prices[1] is January in R but February in Python.',
            ur: 'R ginti 1 se shuru karta hai, Python 0 se. R mein prices[1] January hai magar Python mein February.',
          },
        },
      },
    },
    {
      variant: 'dataframe',
      title: { en: 'Data frames', ur: 'Data frames' },
      summary: { en: 'Select, filter, sort and add columns in pandas and dplyr.', ur: 'pandas aur dplyr mein select, filter, sort aur naye columns.' },
      why: {
        en: 'Almost every data job, from a bank’s fraud team to a cricket analyst, starts by loading a table and slicing it. These four verbs cover most of the daily work.',
        ur: 'Taqreeban har data ka kaam, bank ki fraud team se cricket analyst tak, table load kar ke usay kaatne se shuru hota hai. Yeh chaar verbs rozana ka zyada tar kaam sambhal lete hain.',
      },
      intro: [
        {
          en: 'A **data frame** is a table: each column has a name and one type (numbers, text, true/false), and every column has the same number of rows.',
          ur: '**Data frame** ek table hai: har column ka naam aur ek type (numbers, text, true/false) hota hai, aur har column mein rows barabar hoti hain.',
        },
        {
          en: 'Python uses **pandas**; R has data.frame built in and the tidyverse package **dplyr** for readable verbs. The ideas map one to one.',
          ur: 'Python **pandas** use karta hai; R mein data.frame pehle se hai aur tidyverse ka package **dplyr** parhne mein aasaan verbs deta hai. Dono ke idea ek jaise hain.',
        },
      ],
      steps: [
        { en: 'Ten students from our class: hours, attendance and marks.', ur: 'Hamari class ke das students: ghantay, haazri aur marks.' },
        {
          en: '**Select** columns: keep only hours and marks. pandas `df[["hours", "marks"]]`, dplyr `select(hours, marks)`.',
          ur: 'Columns **select** karein: sirf hours aur marks rakhein. pandas `df[["hours", "marks"]]`, dplyr `select(hours, marks)`.',
        },
        {
          en: '**Filter** rows: keep students with marks of 50 or more. pandas `df[df.marks >= 50]`, dplyr `filter(marks >= 50)`.',
          ur: 'Rows **filter** karein: sirf 50 ya zyada marks wale students. pandas `df[df.marks >= 50]`, dplyr `filter(marks >= 50)`.',
        },
        {
          en: '**Sort**: highest marks first. pandas `sort_values("marks", ascending=False)`, dplyr `arrange(desc(marks))`.',
          ur: '**Sort**: sab se zyada marks pehle. pandas `sort_values("marks", ascending=False)`, dplyr `arrange(desc(marks))`.',
        },
        {
          en: '**Add a column**: marks per study hour. pandas `assign(...)`, dplyr `mutate(...)`. Chain the steps and you have a pipeline.',
          ur: '**Naya column**: har ghante ke marks. pandas `assign(...)`, dplyr `mutate(...)`. Steps jor dein to pipeline ban jaati hai.',
        },
      ],
      question: {
        q: {
          en: 'Which dplyr verb keeps only the rows that match a condition?',
          ur: 'Kaun sa dplyr verb sirf woh rows rakhta hai jo shart poori karein?',
        },
        options: [
          { en: 'select()', ur: 'select()' },
          { en: 'filter()', ur: 'filter()' },
          { en: 'mutate()', ur: 'mutate()' },
          { en: 'arrange()', ur: 'arrange()' },
        ],
        answer: 1,
        why: {
          en: 'filter() picks rows; select() picks columns; mutate() adds columns; arrange() sorts.',
          ur: 'filter() rows chunta hai; select() columns; mutate() columns jorta hai; arrange() sort karta hai.',
        },
        wrong: {
          0: { en: 'select() chooses columns, not rows.', ur: 'select() columns chunta hai, rows nahi.' },
        },
      },
      code: [
        { s: [0], c: 'import pandas as pd\n\ndf = pd.read_csv("class.csv")          # hours, attendance, marks\ndf.head(10)' },
        { s: [1], c: '\ndf[["hours", "marks"]]' },
        { s: [2], c: '\ndf[df["marks"] >= 50]' },
        { s: [3], c: '\ndf.sort_values("marks", ascending=False)' },
        {
          s: [4],
          c: '\n(df[df["marks"] >= 50]\n   .sort_values("marks", ascending=False)\n   .assign(per_hour=lambda d: d["marks"] / d["hours"]))',
        },
      ],
      codeR: [
        { s: [0], c: 'library(dplyr)\n\ndf <- read.csv("class.csv")           # hours, attendance, marks\nhead(df, 10)' },
        { s: [1], c: '\ndf |> select(hours, marks)' },
        { s: [2], c: '\ndf |> filter(marks >= 50)' },
        { s: [3], c: '\ndf |> arrange(desc(marks))' },
        { s: [4], c: '\ndf |>\n  filter(marks >= 50) |>\n  arrange(desc(marks)) |>\n  mutate(per_hour = marks / hours)' },
      ],
      meta: {
        names: [
          { en: 'The table', ur: 'Table' },
          { en: 'Select', ur: 'Select' },
          { en: 'Filter', ur: 'Filter' },
          { en: 'Sort', ur: 'Sort' },
          { en: 'Mutate', ur: 'Mutate' },
        ],
        tags: [C, T, T, T, TRY],
        learn: [
          { en: 'What a data frame is', ur: 'Data frame kya hai' },
          { en: 'Select vs filter', ur: 'Select vs filter' },
          { en: 'Build a pipeline', ur: 'Pipeline banana' },
        ],
        learnAt: [0, 2, 4],
        tips: {
          2: {
            en: 'In pandas use & and | (with brackets) to combine conditions, not the words and / or.',
            ur: 'pandas mein shartein jorne ke liye & aur | (brackets ke saath) use karein, and / or alfaaz nahi.',
          },
        },
      },
    },
    {
      variant: 'groupby',
      title: { en: 'Group by and summarise', ur: 'Group by aur summarise' },
      summary: {
        en: 'Split the rows into groups, summarise each, combine the answers.',
        ur: 'Rows ko groups mein baantein, har ek ka khulasa nikaalein, jawab jor dein.',
      },
      why: {
        en: '“Average order value per city”, “wickets per bowler”, “sales per branch per month”: most business reports are a group-by.',
        ur: '“Har shehar ka average order”, “har bowler ki wickets”, “har branch ki har mahine sales”: zyada tar business reports group-by hi hain.',
      },
      intro: [
        {
          en: 'Question: what is the typical flat rent in each city? The pattern is **split–apply–combine**: split the rows by city, apply a summary (like the mean) to each group, then combine the results into a small table.',
          ur: 'Sawal: har shehar mein flat ka aam kiraya kitna hai? Tareeqa **split–apply–combine** hai: rows ko shehar ke hisaab se baantein, har group par khulasa (jaise mean) lagayein, phir natijay ek chhote table mein jor dein.',
        },
        {
          en: 'pandas: `df.groupby("city")["rent"].mean()`. dplyr: `df |> group_by(city) |> summarise(mean(rent))`. SQL calls it GROUP BY too (chapter 12).',
          ur: 'pandas: `df.groupby("city")["rent"].mean()`. dplyr: `df |> group_by(city) |> summarise(mean(rent))`. SQL bhi isay GROUP BY kehta hai (chapter 12).',
        },
      ],
      steps: [
        { en: '18 flats in one long table, each with a city and a rent.', ur: 'Ek lambay table mein 18 flats, har ek ka shehar aur kiraya.' },
        { en: '**Split**: rows slide into one pile per city.', ur: '**Split**: rows har shehar ke apne dher mein chali jaati hain.' },
        { en: '**Apply**: work out one number per pile, here the mean rent.', ur: '**Apply**: har dher ka ek number nikaalein, yahan mean kiraya.' },
        { en: '**Combine**: the answers form a new 3-row table.', ur: '**Combine**: jawab mil kar naya 3 rows ka table banate hain.' },
        {
          en: 'You can compute several summaries at once: count, mean and max per city.',
          ur: 'Aap ek saath kai khulase nikaal sakte hain: har shehar ka count, mean aur max.',
        },
      ],
      question: {
        q: { en: 'What does `df.groupby("city")["rent"].mean()` return?', ur: '`df.groupby("city")["rent"].mean()` kya wapas karta hai?' },
        options: [
          { en: 'The overall mean rent', ur: 'Kul mean kiraya' },
          { en: 'One mean rent per city', ur: 'Har shehar ka ek mean kiraya' },
          { en: 'The table sorted by city', ur: 'Shehar ke hisaab se sort shuda table' },
          { en: 'Only the rows of the first city', ur: 'Sirf pehle shehar ki rows' },
        ],
        answer: 1,
        why: {
          en: 'It splits by city, takes the mean of rent in each group and returns one value per city.',
          ur: 'Yeh shehar se baant kar har group ke kiraye ka mean leta hai aur har shehar ki ek value deta hai.',
        },
      },
      code: [
        { s: [0], c: 'import pandas as pd\n\nflats = pd.read_csv("flats.csv")        # city, size, rent' },
        { s: [1, 2, 3], c: '\nflats.groupby("city")["rent"].mean()' },
        { s: [4], c: '\nflats.groupby("city")["rent"].agg(["count", "mean", "max"])' },
      ],
      codeR: [
        { s: [0], c: 'library(dplyr)\n\nflats <- read.csv("flats.csv")          # city, size, rent' },
        { s: [1, 2, 3], c: '\nflats |> group_by(city) |> summarise(mean_rent = mean(rent))' },
        { s: [4], c: '\nflats |>\n  group_by(city) |>\n  summarise(n = n(), mean_rent = mean(rent), max_rent = max(rent))' },
      ],
      meta: {
        names: [
          { en: 'One table', ur: 'Ek table' },
          { en: 'Split', ur: 'Split' },
          { en: 'Apply', ur: 'Apply' },
          { en: 'Combine', ur: 'Combine' },
          { en: 'Many summaries', ur: 'Kai khulase' },
        ],
        tags: [C, T, T, T, TRY],
        learn: [
          { en: 'Split–apply–combine', ur: 'Split–apply–combine' },
          { en: 'groupby vs group_by', ur: 'groupby vs group_by' },
          { en: 'Several summaries at once', ur: 'Ek saath kai khulase' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          3: {
            en: 'Always look at the count too: a mean from 2 rows is far shakier than a mean from 200.',
            ur: 'Count bhi zaroor dekhein: 2 rows ka mean 200 rows ke mean se kahin kamzor hai.',
          },
        },
      },
    },
    {
      variant: 'plotting',
      title: { en: 'Plotting: ggplot2 and matplotlib', ur: 'Plotting: ggplot2 aur matplotlib' },
      summary: { en: 'Build a chart layer by layer.', ur: 'Chart ko layer ba layer banayein.' },
      why: {
        en: 'Analysts spend much of their time making charts for themselves, to spot problems early. Knowing the layered idea makes any plotting library feel familiar.',
        ur: 'Analysts apna kaafi waqt apne liye charts banane mein lagate hain, taake masle jaldi nazar aayein. Layers ka idea samajh aaye to har plotting library jaani pehchani lagti hai.',
      },
      intro: [
        {
          en: 'R’s **ggplot2** follows the **grammar of graphics**: data + aesthetic mappings (which column goes on x, y, colour) + geoms (points, lines, bars) + labels and themes, each added with `+`.',
          ur: 'R ka **ggplot2** **grammar of graphics** par chalta hai: data + aesthetic mappings (kaun sa column x, y, rang par) + geoms (points, lines, bars) + labels aur themes, har ek `+` se juri.',
        },
        {
          en: 'Python’s **matplotlib** is more hands-on: you call `scatter`, `plot` and `set_xlabel` yourself. (seaborn and plotnine bring the layered style to Python.)',
          ur: 'Python ka **matplotlib** zyada haath se chalta hai: aap `scatter`, `plot` aur `set_xlabel` khud call karte hain. (seaborn aur plotnine Python mein layers wala andaaz laate hain.)',
        },
      ],
      steps: [
        { en: 'Start with data and an empty canvas.', ur: 'Data aur khaali canvas se shuru karein.' },
        {
          en: '**Map** columns to axes: size → x, rent → y. The scales appear.',
          ur: 'Columns ko axes par **map** karein: size → x, rent → y. Scales nazar aate hain.',
        },
        { en: 'Add a **geom**: points. Now each flat is a dot.', ur: 'Ek **geom** jorein: points. Ab har flat ek dot hai.' },
        {
          en: 'Map **colour** to city: a third column, no extra code per group.',
          ur: '**Rang** ko shehar se map karein: teesra column, har group ke liye alag code nahi.',
        },
        {
          en: 'Add a trend line per city, a title and axis labels. A chart someone else can read.',
          ur: 'Har shehar ki trend line, title aur axis labels jorein. Aisa chart jo koi aur bhi parh sake.',
        },
      ],
      question: {
        q: {
          en: 'In ggplot2, what does `aes(x = size, y = rent, colour = city)` do?',
          ur: 'ggplot2 mein `aes(x = size, y = rent, colour = city)` kya karta hai?',
        },
        options: [
          { en: 'Draws the points', ur: 'Points banata hai' },
          { en: 'Maps columns to visual properties', ur: 'Columns ko visual properties se map karta hai' },
          { en: 'Filters the rows', ur: 'Rows filter karta hai' },
          { en: 'Saves the chart', ur: 'Chart save karta hai' },
        ],
        answer: 1,
        why: {
          en: 'aes() only says which column drives x, y and colour. A geom like geom_point() actually draws.',
          ur: 'aes() sirf batata hai kaun sa column x, y aur rang chalayega. geom_point() jaisa geom asal mein banata hai.',
        },
      },
      code: [
        { s: [0, 1], c: 'import matplotlib.pyplot as plt\n\nfig, ax = plt.subplots()' },
        { s: [2, 3], c: '\nfor city, g in flats.groupby("city"):\n    ax.scatter(g["size"], g["rent"], label=city)' },
        {
          s: [4],
          c: '\n    m, b = np.polyfit(g["size"], g["rent"], 1)\n    ax.plot(g["size"], m * g["size"] + b)\nax.set(title="Rent by size", xlabel="size (sq ft)", ylabel="rent (k Rs)")\nax.legend(); plt.show()',
        },
      ],
      codeR: [
        { s: [0, 1], c: 'library(ggplot2)\n\nggplot(flats, aes(x = size, y = rent))' },
        { s: [2], c: '  + geom_point()' },
        { s: [3], c: '  + aes(colour = city)' },
        { s: [4], c: '  + geom_smooth(method = "lm", se = FALSE)\n  + labs(title = "Rent by size", x = "size (sq ft)", y = "rent (k Rs)")' },
      ],
      meta: {
        names: [
          { en: 'Data', ur: 'Data' },
          { en: 'Mapping', ur: 'Mapping' },
          { en: 'Geom', ur: 'Geom' },
          { en: 'Colour', ur: 'Rang' },
          { en: 'Polish', ur: 'Nikhaar' },
        ],
        tags: [C, T, T, T, R],
        learn: [
          { en: 'The grammar of graphics', ur: 'Grammar of graphics' },
          { en: 'Aesthetics vs geoms', ur: 'Aesthetics vs geoms' },
          { en: 'matplotlib vs ggplot2', ur: 'matplotlib vs ggplot2' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          4: {
            en: 'Chapter 14 covers which chart to pick and how charts mislead.',
            ur: 'Chapter 14 batata hai kaun sa chart chunein aur charts kaise gumraah karte hain.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'In Python, what is `[1, 2, 3] * 2` for a plain list?', ur: 'Python mein saadi list ke liye `[1, 2, 3] * 2` kya hai?' },
      options: [
        { en: '[2, 4, 6]', ur: '[2, 4, 6]' },
        { en: '[1, 2, 3, 1, 2, 3]', ur: '[1, 2, 3, 1, 2, 3]' },
        { en: 'An error', ur: 'Error' },
        { en: '12', ur: '12' },
      ],
      answer: 1,
      why: {
        en: 'Lists repeat when multiplied. Use np.array([1, 2, 3]) * 2 to get [2, 4, 6].',
        ur: 'Lists zarb par dohra jaati hain. [2, 4, 6] ke liye np.array([1, 2, 3]) * 2 use karein.',
      },
    },
    {
      q: { en: 'What is `x[1]` for `x <- c(10, 20, 30)` in R?', ur: 'R mein `x <- c(10, 20, 30)` ke liye `x[1]` kya hai?' },
      options: [
        { en: '10', ur: '10' },
        { en: '20', ur: '20' },
        { en: '30', ur: '30' },
        { en: 'An error', ur: 'Error' },
      ],
      answer: 0,
      why: { en: 'R indexes from 1, so x[1] is the first element, 10.', ur: 'R 1 se ginta hai, is liye x[1] pehla element 10 hai.' },
    },
    {
      q: { en: 'pandas `df.sort_values("marks")` matches which dplyr verb?', ur: 'pandas `df.sort_values("marks")` kis dplyr verb ke barabar hai?' },
      options: [
        { en: 'filter()', ur: 'filter()' },
        { en: 'arrange()', ur: 'arrange()' },
        { en: 'summarise()', ur: 'summarise()' },
        { en: 'select()', ur: 'select()' },
      ],
      answer: 1,
      why: { en: 'arrange() sorts rows in dplyr.', ur: 'dplyr mein arrange() rows sort karta hai.' },
    },
    {
      q: {
        en: 'You want the average marks per section. Which pattern?',
        ur: 'Aap ko har section ke average marks chahiye. Kaun sa tareeqa?',
      },
      options: [
        { en: 'filter then select', ur: 'filter phir select' },
        { en: 'group by section, then summarise the mean', ur: 'section se group, phir mean ka summarise' },
        { en: 'a for loop over every student', ur: 'har student par for loop' },
        { en: 'sort by marks', ur: 'marks se sort' },
      ],
      answer: 1,
      why: {
        en: 'That is split–apply–combine: group_by(section) |> summarise(mean(marks)).',
        ur: 'Yeh split–apply–combine hai: group_by(section) |> summarise(mean(marks)).',
      },
    },
    {
      q: { en: 'In ggplot2, what adds the points to a plot?', ur: 'ggplot2 mein plot par points kaun lagata hai?' },
      options: [
        { en: 'aes()', ur: 'aes()' },
        { en: 'geom_point()', ur: 'geom_point()' },
        { en: 'labs()', ur: 'labs()' },
        { en: 'ggplot() alone', ur: 'Sirf ggplot()' },
      ],
      answer: 1,
      why: { en: 'Geoms draw; aes() only maps columns to x, y, colour.', ur: 'Geoms banate hain; aes() sirf columns ko x, y, rang se map karta hai.' },
    },
  ],
};
