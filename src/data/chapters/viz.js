// Chapter 14: Data Visualization and BI. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';

export default {
  id: 'visualization',
  num: 14,
  title: { en: 'Data Visualization & BI', ur: 'Data Visualization aur BI' },
  blurb: {
    en: 'Pick the right chart, spot a misleading axis, beat Simpson’s paradox and build a dashboard people can act on.',
    ur: 'Sahi chart chunein, gumraah karne wala axis pehchanein, Simpson ke paradox se bachein aur aisa dashboard banayein jis par log amal kar sakein.',
  },
  diagram: 'viz',
  takeaways: [
    {
      en: 'Match the chart to the question: compare → bar, trend → line, relationship → scatter, share of a whole → stacked bar (pie only for 2–3 parts).',
      ur: 'Chart ko sawal se milayein: muqabla → bar, rujhan → line, taaluq → scatter, kul ka hissa → stacked bar (pie sirf 2–3 hisson ke liye).',
    },
    {
      en: 'People judge position and length far better than angle or area, which is why sorted bars beat pies.',
      ur: 'Log position aur lambai ko angle ya area se kahin behtar parakhte hain, isi liye sorted bars pie se behtar hain.',
    },
    {
      en: 'Bar charts must start at zero; a truncated axis inflates differences. The **lie factor** measures by how much.',
      ur: 'Bar charts zero se shuru hone chahiye; kata hua axis farq ko barha deta hai. **Lie factor** naapta hai kitna.',
    },
    {
      en: '**Simpson’s paradox**: a trend in every group can reverse when the groups are added together. Check the mix before you compare totals.',
      ur: '**Simpson ka paradox**: har group ka rujhan sab ko jorne par ulat sakta hai. Totals ka muqabla karne se pehle mix check karein.',
    },
    {
      en: 'A good **KPI** has context: a target, a comparison period and a trend, not just a number.',
      ur: 'Achhe **KPI** ke saath context hota hai: target, muqable ka arsa aur rujhan, sirf ek number nahi.',
    },
  ],
  lessons: [
    {
      variant: 'chart',
      title: { en: 'Choosing the right chart', ur: 'Sahi chart chunna' },
      summary: { en: 'Same numbers, three charts: which one lets you read them?', ur: 'Wahi numbers, teen charts: kis se aap parh sakte hain?' },
      why: {
        en: 'Your chart is often the only part of an analysis a manager sees. If they misread it, the analysis did not happen.',
        ur: 'Aksar manager analysis ka sirf chart dekhta hai. Agar woh ghalat parhe, to analysis hua hi nahi.',
      },
      intro: [
        {
          en: 'Research on perception (Cleveland and McGill) ranks how accurately people read visual encodings: **position** on a common scale first, then length, then angle and area, with colour shade last.',
          ur: 'Perception par tehqeeq (Cleveland aur McGill) batati hai log visual encodings kitni durust parhte hain: pehle common scale par **position**, phir lambai, phir angle aur area, aur rang ka shade aakhir mein.',
        },
        {
          en: 'So the right chart is the one that puts the comparison you care about on a shared axis.',
          ur: 'Is liye sahi chart woh hai jo aap ka zaroori muqabla ek shared axis par rakhe.',
        },
      ],
      steps: [
        {
          en: 'A household’s monthly spending in five categories, as a pie. Which slice is biggest?',
          ur: 'Ek ghar ka mahana kharch paanch qismon mein, pie ki soorat. Sab se bara tukra kaun sa?',
        },
        {
          en: 'The slices are close (18–23%). Angles are hard to compare, so most people guess.',
          ur: 'Tukre qareeb hain (18–23%). Angles ka muqabla mushkil hai, is liye zyada log andaaza lagaate hain.',
        },
        {
          en: 'The same numbers as bars on one axis: now the order is readable.',
          ur: 'Wahi numbers ek axis par bars ki soorat: ab tarteeb parhi ja sakti hai.',
        },
        { en: 'Sort the bars: the answer jumps out in a second.', ur: 'Bars ko tarteeb dein: jawab ek second mein saamne.' },
        {
          en: 'A cheat sheet: bar to compare, line for a trend, scatter for a relationship, stacked bar for parts.',
          ur: 'Khulasa: muqable ke liye bar, rujhan ke liye line, taaluq ke liye scatter, hisson ke liye stacked bar.',
        },
      ],
      question: {
        q: {
          en: 'You want to show how petrol prices changed over 24 months. Best chart?',
          ur: '24 mahinon mein petrol ki qeematon ki tabdeeli dikhani hai. Behtareen chart?',
        },
        options: [
          { en: 'Pie chart', ur: 'Pie chart' },
          { en: 'Line chart', ur: 'Line chart' },
          { en: 'Scatter of price vs city', ur: 'Price vs shehar ka scatter' },
          { en: 'Table of 24 numbers only', ur: 'Sirf 24 numbers ka table' },
        ],
        answer: 1,
        why: { en: 'Time on the x-axis and a connected line make the trend visible.', ur: 'x-axis par waqt aur jurri line rujhan ko wazeh karti hai.' },
      },
      code: [
        { s: [0, 1], c: 'import matplotlib.pyplot as plt\nplt.pie(spend.values, labels=spend.index)' },
        { s: [2, 3], c: '\nspend.sort_values().plot.barh()     # sorted bars, one shared axis' },
        { s: [4], c: '\nprices.plot(x="month", y="petrol")   # a trend: line chart' },
      ],
      codeR: [
        { s: [0, 1], c: 'library(ggplot2)\nggplot(spend, aes("", share, fill = category)) + geom_col() + coord_polar("y")' },
        { s: [2, 3], c: '\nggplot(spend, aes(share, reorder(category, share))) + geom_col()' },
        { s: [4], c: '\nggplot(prices, aes(month, petrol)) + geom_line()' },
      ],
      meta: {
        names: [
          { en: 'A pie', ur: 'Pie' },
          { en: 'Angles mislead', ur: 'Angles dhoka' },
          { en: 'Bars', ur: 'Bars' },
          { en: 'Sorted', ur: 'Tarteeb' },
          { en: 'Cheat sheet', ur: 'Khulasa' },
        ],
        tags: [C, PR, S, T, R],
        learn: [
          { en: 'Why angles are hard', ur: 'Angles mushkil kyun' },
          { en: 'Sorting helps', ur: 'Tarteeb madad karti hai' },
          { en: 'Chart for each question', ur: 'Har sawal ka chart' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          3: {
            en: 'Horizontal bars also leave room for long category names, so nobody has to tilt their head.',
            ur: 'Horizontal bars lambe naamon ki jagah bhi dete hain, kisi ko sar tirchha nahi karna parta.',
          },
        },
      },
    },
    {
      variant: 'axis',
      title: { en: 'Misleading axes', ur: 'Gumraah karne wale axis' },
      summary: { en: 'Cut the axis and a 4% gap looks like 5 times.', ur: 'Axis kaatein aur 4% ka farq 5 guna lagta hai.' },
      why: {
        en: 'TV election graphics and company reports often start bars at a high number. Spotting it protects you, and avoiding it keeps your own charts honest.',
        ur: 'TV election graphics aur company reports aksar bars ko bare number se shuru karte hain. Isay pehchanna aap ko bachata hai, aur na karna aap ke charts ko imaandaar rakhta hai.',
      },
      intro: [
        {
          en: 'A bar encodes a value by its **length**, so the length must start at zero. If the axis starts at 95, a bar of 100 is drawn 5 units long and one of 104 is 9 units long: almost twice as long for a 4% difference.',
          ur: 'Bar value ko apni **lambai** se dikhata hai, is liye lambai zero se shuru honi chahiye. Agar axis 95 se shuru ho to 100 ka bar 5 unit lamba aur 104 ka 9 unit: 4% farq ke liye taqreeban do guna lamba.',
        },
        {
          en: 'Tufte’s **lie factor** = (size of the effect in the graphic) ÷ (size of the effect in the data). Honest charts are close to 1.',
          ur: 'Tufte ka **lie factor** = (graphic mein asar ka size) ÷ (data mein asar ka size). Imaandaar charts 1 ke qareeb hote hain.',
        },
      ],
      steps: [
        {
          en: 'Two brands of tea sold 100 and 104 thousand packs. Bars from zero: nearly equal.',
          ur: 'Chai ke do brands ne 100 aur 104 hazaar packs beche. Zero se bars: taqreeban barabar.',
        },
        { en: 'Start the axis at 98: brand B now towers over brand A.', ur: 'Axis 98 se shuru karein: brand B ab brand A se bohat ooncha.' },
        {
          en: 'Lie factor: the graphic shows a 200% difference for a 4% fact. That is 50× exaggeration.',
          ur: 'Lie factor: graphic 4% haqeeqat ke liye 200% farq dikhata hai. Yeh 50 guna mubalgha hai.',
        },
        {
          en: 'Line charts are different: they encode position, so a zoomed axis is fine if it is labelled.',
          ur: 'Line charts mukhtalif hain: woh position dikhate hain, is liye label ke saath zoom kiya axis theek hai.',
        },
        {
          en: 'Rule: bars from zero; lines may zoom but must show the axis numbers clearly.',
          ur: 'Usool: bars zero se; lines zoom ho sakti hain magar axis ke numbers wazeh hon.',
        },
      ],
      question: {
        q: { en: 'A bar chart of 50 vs 55 starts its axis at 45. The bars look…', ur: '50 vs 55 ka bar chart axis 45 se shuru karta hai. Bars lagte hain…' },
        options: [
          { en: '10% different, correct', ur: '10% mukhtalif, durust' },
          { en: 'Twice as different (5 vs 10 units long)', ur: 'Do guna mukhtalif (5 vs 10 unit lambe)' },
          { en: 'Equal', ur: 'Barabar' },
          { en: 'Upside down', ur: 'Ulte' },
        ],
        answer: 1,
        why: {
          en: 'Drawn lengths are 50 − 45 = 5 and 55 − 45 = 10: one looks double the other.',
          ur: 'Lambaiyan 50 − 45 = 5 aur 55 − 45 = 10: ek doosre se do guna lagta hai.',
        },
      },
      code: [
        { s: [0], c: 'import matplotlib.pyplot as plt\nplt.bar(["A", "B"], [100, 104])\nplt.ylim(0, 110)         # honest: from zero' },
        { s: [1, 2], c: '\nplt.ylim(98, 105)        # misleading for bars' },
        { s: [2], c: '\ndef lie_factor(a, b, base):\n    return ((b - base) / (a - base) - 1) / (b / a - 1)' },
        { s: [3, 4], c: '\nplt.plot(months, temp)   # lines may zoom; keep tick labels visible' },
      ],
      codeR: [
        { s: [0], c: 'library(ggplot2)\nggplot(d, aes(brand, packs)) + geom_col()          # starts at 0' },
        { s: [1, 2], c: '\nggplot(d, aes(brand, packs)) + geom_col() + coord_cartesian(ylim = c(98, 105))' },
      ],
      meta: {
        names: [
          { en: 'From zero', ur: 'Zero se' },
          { en: 'Truncated', ur: 'Kata hua' },
          { en: 'Lie factor', ur: 'Lie factor' },
          { en: 'Lines are different', ur: 'Lines mukhtalif' },
          { en: 'The rule', ur: 'Usool' },
        ],
        tags: [C, PR, T, S, R],
        learn: [
          { en: 'Why bars need zero', ur: 'Bars ko zero kyun' },
          { en: 'Computing a lie factor', ur: 'Lie factor nikalna' },
          { en: 'When zoom is fine', ur: 'Zoom kab theek' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          2: {
            en: 'Other tricks with the same effect: 3D bars, area-scaled icons (double the height also quadruples the area), and two y-axes on one chart.',
            ur: 'Isi asar wali aur chaalein: 3D bars, area wale icons (lambai do guna to area chaar guna), aur ek chart par do y-axis.',
          },
        },
      },
    },
    {
      variant: 'simpson',
      title: { en: 'Simpson’s paradox', ur: 'Simpson ka paradox' },
      summary: { en: 'Better in every group, worse overall.', ur: 'Har group mein behtar, kul mila kar bura.' },
      why: {
        en: 'Hospitals, schools and sales teams are ranked by totals every day. If the mix of cases differs, the ranking can be exactly backwards.',
        ur: 'Hospitals, schools aur sales teams ki roz totals se ranking hoti hai. Agar cases ka mix mukhtalif ho to ranking bilkul ulti ho sakti hai.',
      },
      intro: [
        {
          en: 'Two coaching centres report pass rates. Centre B looks far better overall. But Centre A mostly teaches students taking the hard exam.',
          ur: 'Do coaching centres pass rates batate hain. Kul mila kar Centre B kahin behtar lagta hai. Magar Centre A zyada tar mushkil imtihan wale students parhata hai.',
        },
        {
          en: 'When a third variable (exam difficulty) affects both who goes where and the outcome, totals mix two different stories. That is a **confounder**.',
          ur: 'Jab teesra variable (imtihan ki mushkil) is par bhi asar kare ke kaun kahan jaata hai aur nateeje par bhi, to totals do mukhtalif kahaniyan mila dete hain. Yeh **confounder** hai.',
        },
      ],
      steps: [
        {
          en: 'Overall pass rate: Centre A 59%, Centre B 81%. B looks clearly better.',
          ur: 'Kul pass rate: Centre A 59%, Centre B 81%. B saaf behtar lagta hai.',
        },
        { en: 'Split by exam: on the easy exam, A passes 95% and B 90%.', ur: 'Imtihan se taqseem: aasaan imtihan par A ke 95% aur B ke 90% pass.' },
        {
          en: 'On the hard exam, A passes 50% and B 45%. A wins both groups!',
          ur: 'Mushkil imtihan par A ke 50% aur B ke 45% pass. A dono groups jeetta hai!',
        },
        { en: 'The mix: 80% of A’s students took the hard exam, but only 20% of B’s.', ur: 'Mix: A ke 80% students ne mushkil imtihan diya, B ke sirf 20%.' },
        {
          en: 'Compare like with like: show the split, or weight both centres to the same mix.',
          ur: 'Barabar ka barabar se muqabla: taqseem dikhayein, ya dono centres ko ek jaisa mix dein.',
        },
      ],
      question: {
        q: { en: 'What usually causes Simpson’s paradox?', ur: 'Simpson ka paradox aam tor par kis wajah se hota hai?' },
        options: [
          { en: 'A rounding error', ur: 'Rounding ki ghalti' },
          { en: 'Groups of very different sizes mixed with a confounding variable', ur: 'Bohat mukhtalif size ke groups aur ek confounding variable ka mel' },
          { en: 'Too many decimal places', ur: 'Bohat zyada decimal' },
          { en: 'Using a pie chart', ur: 'Pie chart istemaal karna' },
        ],
        answer: 1,
        why: {
          en: 'The overall rate is a weighted average; different weights (mixes) can flip the comparison.',
          ur: 'Kul rate ek weighted average hai; mukhtalif weights (mix) muqable ko ulat sakte hain.',
        },
      },
      code: [
        { s: [0], c: 'df.groupby("centre")["passed"].mean()          # A 0.59, B 0.81' },
        { s: [1, 2], c: '\ndf.groupby(["exam", "centre"])["passed"].mean().unstack()' },
        { s: [3], c: '\npd.crosstab(df["centre"], df["exam"], normalize="index")   # the mix' },
        { s: [4], c: '\n# standardise: same 50/50 mix for both centres\nrates.mul([0.5, 0.5], axis=0).sum()' },
      ],
      codeR: [
        { s: [0], c: 'library(dplyr)\ndf |> group_by(centre) |> summarise(rate = mean(passed))' },
        { s: [1, 2, 3], c: '\ndf |> group_by(exam, centre) |> summarise(rate = mean(passed), n = n())' },
      ],
      meta: {
        names: [
          { en: 'Totals', ur: 'Totals' },
          { en: 'Easy exam', ur: 'Aasaan imtihan' },
          { en: 'Hard exam', ur: 'Mushkil imtihan' },
          { en: 'The mix', ur: 'Mix' },
          { en: 'Fair comparison', ur: 'Munsifana muqabla' },
        ],
        tags: [PR, T, PR, S, R],
        learn: [
          { en: 'How totals can mislead', ur: 'Totals kaise dhoka dete hain' },
          { en: 'What a confounder is', ur: 'Confounder kya hai' },
          { en: 'Standardising a mix', ur: 'Mix ko barabar karna' },
        ],
        learnAt: [2, 3, 4],
        tips: {
          3: {
            en: 'A famous real case: UC Berkeley graduate admissions in 1973 looked biased against women overall, yet most departments admitted women at similar or higher rates.',
            ur: 'Mashhoor asal misaal: 1973 mein UC Berkeley ke admissions kul mila kar khawateen ke khilaf lagte the, magar zyada tar departments ne khawateen ko barabar ya zyada rate par liya.',
          },
        },
      },
    },
    {
      variant: 'dashboard',
      title: { en: 'Dashboards and KPIs', ur: 'Dashboards aur KPIs' },
      summary: {
        en: 'Numbers with context, and filters that answer follow-up questions.',
        ur: 'Context wale numbers, aur filters jo agle sawalon ka jawab dein.',
      },
      why: {
        en: '**Business Intelligence** tools such as Power BI, Tableau and Looker Studio turn tables into dashboards. Most entry-level data jobs in Pakistan list one of them.',
        ur: '**Business Intelligence** tools jaise Power BI, Tableau aur Looker Studio tables ko dashboards banate hain. Pakistan mein data ki zyada tar ibtedai naukriyan in mein se kisi ek ka zikr karti hain.',
      },
      intro: [
        {
          en: 'A **KPI** (key performance indicator) is one number that tracks a goal: revenue, orders, average order value. On its own it says little; next to a target or last year it tells a story.',
          ur: '**KPI** (key performance indicator) ek number hai jo kisi maqsad ko track karta hai: revenue, orders, average order value. Akela kam batata hai; target ya pichle saal ke saath kahani sunata hai.',
        },
        {
          en: 'A good dashboard has few tiles, the most important at top left, and **filters** that update every chart together (cross-filtering).',
          ur: 'Achhe dashboard mein kam tiles hon, sab se aham upar baayen, aur **filters** jo har chart ko ek saath badlein (cross-filtering).',
        },
      ],
      steps: [
        { en: 'A year of made-up food-delivery sales for four cities.', ur: 'Chaar shehron ki ek saal ki farzi food-delivery sales.' },
        { en: 'KPI tiles: revenue, orders and average order value.', ur: 'KPI tiles: revenue, orders aur average order value.' },
        {
          en: 'Add context: change vs last year and a small trend line under each number.',
          ur: 'Context jorein: pichle saal ke muqable tabdeeli aur har number ke neeche chhoti trend line.',
        },
        {
          en: 'Click a city bar: every tile and the trend update to that city (cross-filter).',
          ur: 'Kisi shehar ke bar par click karein: har tile aur trend us shehar ke mutabiq (cross-filter).',
        },
        { en: 'Add the target line: is this city on track this month?', ur: 'Target line jorein: kya yeh shehar is mahine raaste par hai?' },
      ],
      question: {
        q: { en: 'Which KPI tile is most useful to a manager?', ur: 'Manager ke liye kaun sa KPI tile sab se mufeed hai?' },
        options: [
          { en: 'Revenue: 4.2M', ur: 'Revenue: 4.2M' },
          { en: 'Revenue: 4.2M, +8% vs last year, target 4.5M', ur: 'Revenue: 4.2M, pichle saal se +8%, target 4.5M' },
          { en: 'A table of every order', ur: 'Har order ka table' },
          { en: 'A 3D pie of revenue', ur: 'Revenue ki 3D pie' },
        ],
        answer: 1,
        why: { en: 'Context (comparison and target) turns a number into a decision.', ur: 'Context (muqabla aur target) number ko faisle mein badalta hai.' },
      },
      code: [
        { s: [0, 1], c: 'kpi = sales.agg(revenue=("amount", "sum"), orders=("id", "count"))\nkpi["aov"] = kpi.revenue / kpi.orders' },
        { s: [2], c: '\nyoy = sales.groupby("year")["amount"].sum().pct_change().iloc[-1]' },
        { s: [3, 4], c: '\ncity = sales[sales.city == "Lahore"]      # a filter = a WHERE\ncity.groupby("month")["amount"].sum().plot()' },
      ],
      codeR: [
        { s: [0, 1], c: 'library(dplyr)\nsales |> summarise(revenue = sum(amount), orders = n(), aov = revenue / orders)' },
        { s: [3, 4], c: '\nsales |> filter(city == "Lahore") |> group_by(month) |> summarise(rev = sum(amount))' },
      ],
      meta: {
        names: [
          { en: 'Raw data', ur: 'Kaccha data' },
          { en: 'KPI tiles', ur: 'KPI tiles' },
          { en: 'Context', ur: 'Context' },
          { en: 'Cross-filter', ur: 'Cross-filter' },
          { en: 'Targets', ur: 'Targets' },
        ],
        tags: [C, T, S, T, R],
        learn: [
          { en: 'What a KPI is', ur: 'KPI kya hai' },
          { en: 'Why context matters', ur: 'Context kyun zaroori' },
          { en: 'How filters work', ur: 'Filters kaise kaam karte hain' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          3: {
            en: 'Under the hood a dashboard filter is just a WHERE clause from chapter 12, re-run on every chart.',
            ur: 'Andar se dashboard filter chapter 12 ki WHERE clause hi hai, jo har chart par dobara chalti hai.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'Which encoding do people read most accurately?', ur: 'Log kaun si encoding sab se durust parhte hain?' },
      options: [
        { en: 'Angle', ur: 'Angle' },
        { en: 'Area', ur: 'Area' },
        { en: 'Position on a common scale', ur: 'Common scale par position' },
        { en: 'Colour shade', ur: 'Rang ka shade' },
      ],
      answer: 2,
      why: {
        en: 'Cleveland and McGill found position on a shared axis is judged best.',
        ur: 'Cleveland aur McGill ke mutabiq shared axis par position sab se behtar parhi jaati hai.',
      },
    },
    {
      q: { en: 'Bars of 200 and 210 with the axis starting at 190. Lie factor?', ur: '200 aur 210 ke bars, axis 190 se. Lie factor?' },
      options: [
        { en: '1', ur: '1' },
        { en: '2', ur: '2' },
        { en: '20', ur: '20' },
        { en: '0.5', ur: '0.5' },
      ],
      answer: 2,
      why: {
        en: 'Drawn: 10 vs 20, a 100% difference. Data: 5%. 100 / 5 = 20.',
        ur: 'Bane hue: 10 vs 20, 100% farq. Data: 5%. 100 / 5 = 20.',
      },
    },
    {
      q: {
        en: 'Doctor A beats doctor B for mild and for severe patients, yet has a lower overall success rate. Likely reason?',
        ur: 'Doctor A halke aur shadeed dono mareezon mein B se behtar, phir bhi kul kamyabi kam. Mumkina wajah?',
      },
      options: [
        { en: 'A treats far more severe patients', ur: 'A kahin zyada shadeed mareez dekhta hai' },
        { en: 'A is worse after all', ur: 'A aakhir bura hi hai' },
        { en: 'The data is wrong', ur: 'Data ghalat hai' },
        { en: 'B works more hours', ur: 'B zyada ghante kaam karta hai' },
      ],
      answer: 0,
      why: { en: 'That is Simpson’s paradox: the case mix drives the overall rate.', ur: 'Yeh Simpson ka paradox hai: cases ka mix kul rate tay karta hai.' },
    },
    {
      q: { en: 'Showing the market share of 9 phone brands. Best choice?', ur: '9 phone brands ka market share dikhana hai. Behtareen?' },
      options: [
        { en: 'Pie chart with 9 slices', ur: '9 tukron wali pie' },
        { en: 'Sorted horizontal bar chart', ur: 'Tarteeb wala horizontal bar chart' },
        { en: '3D donut', ur: '3D donut' },
        { en: 'Line chart', ur: 'Line chart' },
      ],
      answer: 1,
      why: {
        en: 'Nine close slices are unreadable as angles; sorted bars rank them instantly.',
        ur: 'Nau qareeb tukre angles se parhe nahi jaate; sorted bars foran tarteeb dikhate hain.',
      },
    },
    {
      q: {
        en: 'In a dashboard, clicking “Lahore” updates every chart. This is called…',
        ur: 'Dashboard mein “Lahore” par click se har chart badalta hai. Isay kehte hain…',
      },
      options: [
        { en: 'Cross-filtering', ur: 'Cross-filtering' },
        { en: 'Overfitting', ur: 'Overfitting' },
        { en: 'Replication', ur: 'Replication' },
        { en: 'Normalisation', ur: 'Normalisation' },
      ],
      answer: 0,
      why: { en: 'One selection filters all linked visuals.', ur: 'Ek intikhaab tamaam jure visuals ko filter karta hai.' },
    },
  ],
};
