// Chapter 13: Big Data and Distributed Computing. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';

export default {
  id: 'big-data',
  num: 13,
  title: { en: 'Big Data & Distributed Computing', ur: 'Big Data aur Distributed Computing' },
  blurb: {
    en: 'When data will not fit on one machine: MapReduce, partitions and skew, the limits of adding workers, and replication.',
    ur: 'Jab data ek machine par na samaye: MapReduce, partitions aur skew, workers barhaane ki had, aur replication.',
  },
  diagram: 'bigdata',
  takeaways: [
    {
      en: '**MapReduce** splits a job into map (per chunk), shuffle (group by key) and reduce (combine per key).',
      ur: '**MapReduce** kaam ko map (har tukre par), shuffle (key se group) aur reduce (har key ko jorna) mein baant deta hai.',
    },
    {
      en: 'A distributed job is only as fast as its slowest worker, so **data skew** can erase the gain from more machines.',
      ur: 'Distributed kaam utna hi tez hai jitna sab se sust worker, is liye **data skew** zyada machines ka faida khatam kar sakta hai.',
    },
    {
      en: '**Amdahl’s law**: if a fraction p of the work can run in parallel, n workers give at most 1 / ((1 − p) + p/n) speed-up.',
      ur: '**Amdahl ka qanoon**: agar kaam ka hissa p parallel chal sake, to n workers zyada se zyada 1 / ((1 − p) + p/n) guna tezi dete hain.',
    },
    {
      en: '**Replication** stores each block on several machines; with r copies the chance of losing it falls roughly like fʳ.',
      ur: '**Replication** har block kai machines par rakhta hai; r copies ke saath usay khone ka imkaan taqreeban fʳ ki tarah girta hai.',
    },
    {
      en: 'Move the computation to the data, not the data to the computation: network transfer is the slow part.',
      ur: 'Data ko computation tak nahi, computation ko data tak le jaayein: network par bhejna hi sust hissa hai.',
    },
  ],
  lessons: [
    {
      variant: 'mapreduce',
      title: { en: 'MapReduce: map, shuffle, reduce', ur: 'MapReduce: map, shuffle, reduce' },
      summary: { en: 'Count words across many machines in three phases.', ur: 'Teen marhalon mein kai machines par words ginein.' },
      why: {
        en: 'Search engines, telecom call records and e-commerce logs are far too large for one computer. Hadoop and Spark run this exact pattern on thousands of machines.',
        ur: 'Search engines, telecom call records aur e-commerce logs ek computer ke liye bohat bare hain. Hadoop aur Spark yahi tareeqa hazaaron machines par chalate hain.',
      },
      intro: [
        {
          en: 'The idea: write two small functions. **map** turns each record into (key, value) pairs. **reduce** combines all values that share a key. The framework does the hard part, the **shuffle** that sends each key to one reducer.',
          ur: 'Khayal: do chhote functions likhein. **map** har record ko (key, value) joron mein badalta hai. **reduce** ek key wali tamaam values jorta hai. Mushkil hissa framework karta hai: **shuffle**, jo har key ko ek reducer tak bhejta hai.',
        },
        {
          en: 'Because every chunk is mapped independently, adding machines speeds up the map phase almost perfectly.',
          ur: 'Kyunke har tukra alag se map hota hai, machines barhaane se map marhala taqreeban poori tarah tez hota hai.',
        },
      ],
      steps: [
        { en: 'Six short documents split across three worker machines.', ur: 'Chhe chhoti documents teen worker machines mein bati hui.' },
        {
          en: '**Map**: each worker emits (word, 1) for every word in its own chunk, in parallel.',
          ur: '**Map**: har worker apne tukre ke har word ke liye (word, 1) nikalta hai, ek saath.',
        },
        {
          en: '**Shuffle**: pairs travel over the network so that all copies of a word meet at one reducer.',
          ur: '**Shuffle**: jore network par safar karte hain taake ek word ki tamaam copies ek reducer par milein.',
        },
        { en: '**Reduce**: each reducer adds up the 1s for its words.', ur: '**Reduce**: har reducer apne words ke 1 jama karta hai.' },
        {
          en: 'The answer is the same as a single loop, but each machine only saw a part of the data.',
          ur: 'Jawab ek single loop jaisa hi hai, magar har machine ne data ka sirf hissa dekha.',
        },
      ],
      question: {
        q: { en: 'Which phase moves data between machines over the network?', ur: 'Kaun sa marhala data ko network par machines ke darmiyan le jaata hai?' },
        options: [
          { en: 'Map', ur: 'Map' },
          { en: 'Shuffle', ur: 'Shuffle' },
          { en: 'Reduce', ur: 'Reduce' },
          { en: 'None of them', ur: 'Koi bhi nahi' },
        ],
        answer: 1,
        why: {
          en: 'Map and reduce run locally; the shuffle sends every key to the reducer that owns it, which is usually the slowest phase.',
          ur: 'Map aur reduce maqami chalte hain; shuffle har key ko us ke reducer tak bhejta hai, aur aksar yahi sab se sust marhala hai.',
        },
      },
      code: [
        { s: [0, 1], c: 'docs = ["chai biryani chai", "data chai", ...]\nmapped = [(w, 1) for d in docs for w in d.split()]' },
        {
          s: [2, 3],
          c: '\nfrom collections import defaultdict\ngroups = defaultdict(list)\nfor w, one in mapped: groups[w].append(one)   # shuffle\ncounts = {w: sum(v) for w, v in groups.items()}  # reduce',
        },
        { s: [4], c: '\n# the same job in PySpark\nsc.textFile("docs/*").flatMap(str.split) \\\n  .map(lambda w: (w, 1)).reduceByKey(lambda a, b: a + b)' },
      ],
      codeR: [
        { s: [0, 1, 2, 3], c: 'words <- unlist(strsplit(docs, " "))\ncounts <- table(words)                  # map + reduce on one machine' },
        { s: [4], c: '\n# sparklyr runs dplyr verbs on a Spark cluster\nlibrary(sparklyr)\nsdf |> count(word, sort = TRUE)' },
      ],
      meta: {
        names: [
          { en: 'Split the data', ur: 'Data baantein' },
          { en: 'Map', ur: 'Map' },
          { en: 'Shuffle', ur: 'Shuffle' },
          { en: 'Reduce', ur: 'Reduce' },
          { en: 'Same answer', ur: 'Wahi jawab' },
        ],
        tags: [C, T, T, T, R],
        learn: [
          { en: 'The three phases', ur: 'Teen marhale' },
          { en: 'Why the shuffle costs most', ur: 'Shuffle mehnga kyun' },
          { en: 'How Spark writes it', ur: 'Spark mein kaise likhte hain' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          2: {
            en: 'A **combiner** adds up counts on each mapper before the shuffle, so far fewer pairs cross the network.',
            ur: '**Combiner** shuffle se pehle har mapper par counts jama kar deta hai, to network par bohat kam jore jaate hain.',
          },
        },
      },
    },
    {
      variant: 'skew',
      title: { en: 'Partitions and data skew', ur: 'Partitions aur data skew' },
      summary: { en: 'The slowest worker sets the finish time.', ur: 'Sab se sust worker khatam hone ka waqt tay karta hai.' },
      why: {
        en: 'Group orders by city in a national dataset and Karachi’s partition may be ten times bigger than Quetta’s. One overloaded machine can keep a 100-machine cluster waiting.',
        ur: 'Mulk bhar ke data mein orders ko shehar se group karein to Karachi ka partition Quetta se das guna bara ho sakta hai. Ek bojh-tale machine 100 machines ke cluster ko intezaar karwa sakti hai.',
      },
      intro: [
        {
          en: 'Data is split into **partitions**, one per worker. A common rule is **hash partitioning**: partition = hash(key) mod workers. Every row with the same key lands on the same worker.',
          ur: 'Data **partitions** mein baanta jaata hai, har worker ka ek. Aam usool **hash partitioning** hai: partition = hash(key) mod workers. Ek key wali har row ek hi worker par jaati hai.',
        },
        {
          en: 'If one key is much more common than the others (**skew**), its worker gets far more rows and everyone waits for it.',
          ur: 'Agar ek key baaqiyon se bohat zyada aam ho (**skew**), to us ke worker ko kahin zyada rows milti hain aur sab us ka intezaar karte hain.',
        },
      ],
      steps: [
        {
          en: '12,000 orders from six cities, split by city across four workers.',
          ur: 'Chhe shehron ke 12,000 orders, shehar ke hisaab se chaar workers mein.',
        },
        {
          en: 'Each bar is one worker’s load. The job ends when the tallest bar is done.',
          ur: 'Har bar ek worker ka bojh hai. Kaam tab khatam jab sab se lamba bar mukammal ho.',
        },
        {
          en: 'Make the data skewed: Karachi becomes most of the orders. One worker drowns.',
          ur: 'Data ko skewed banayein: Karachi zyada tar orders ban jaata hai. Ek worker doob jaata hai.',
        },
        {
          en: 'Fix: **salting** the hot key spreads Karachi over several workers (Karachi#1, Karachi#2, …).',
          ur: 'Hal: garam key ka **salting** Karachi ko kai workers par phaila deta hai (Karachi#1, Karachi#2, …).',
        },
        { en: 'Balance is measured as max load ÷ average load. 1.0 is perfect.', ur: 'Tawazun max bojh ÷ average bojh se naapa jaata hai. 1.0 behtareen hai.' },
      ],
      question: {
        q: {
          en: 'Four workers hold 3,000, 3,000, 3,000 and 9,000 rows. Each row takes the same time. Compared with a perfect split, the job takes…',
          ur: 'Chaar workers ke paas 3,000, 3,000, 3,000 aur 9,000 rows hain. Har row barabar waqt leti hai. Behtareen taqseem ke muqable mein kaam leta hai…',
        },
        options: [
          { en: 'the same time', ur: 'utna hi waqt' },
          { en: 'twice as long', ur: 'do guna waqt' },
          { en: '1.5 times as long', ur: '1.5 guna waqt' },
          { en: '4 times as long', ur: '4 guna waqt' },
        ],
        answer: 1,
        why: {
          en: 'Perfect split: 18,000 / 4 = 4,500 each. The slowest worker has 9,000, which is 2× that.',
          ur: 'Behtareen taqseem: 18,000 / 4 = 4,500 har ek. Sab se sust worker ke paas 9,000, yaani do guna.',
        },
      },
      code: [
        { s: [0, 1], c: 'workers = 4\ndf["part"] = df["city"].map(hash) % workers\nload = df.groupby("part").size()' },
        { s: [2, 4], c: '\nimbalance = load.max() / load.mean()     # 1.0 = perfect' },
        { s: [3], c: '\nimport numpy as np\nhot = df["city"] == "Karachi"\ndf.loc[hot, "city"] = "Karachi#" + np.random.randint(0, 4, hot.sum()).astype(str)' },
      ],
      codeR: [
        { s: [0, 1, 2, 4], c: 'library(dplyr)\nload <- df |> count(part = as.integer(factor(city)) %% 4)\nmax(load$n) / mean(load$n)' },
        { s: [3], c: '\ndf <- df |> mutate(city = ifelse(city == "Karachi", paste0(city, "#", sample(0:3, n(), TRUE)), city))' },
      ],
      meta: {
        names: [
          { en: 'Partition by key', ur: 'Key se partition' },
          { en: 'Slowest worker', ur: 'Sab se sust worker' },
          { en: 'Skew', ur: 'Skew' },
          { en: 'Salting', ur: 'Salting' },
          { en: 'Imbalance ratio', ur: 'Imbalance ratio' },
        ],
        tags: [C, C, PR, S, R],
        learn: [
          { en: 'How hash partitioning works', ur: 'Hash partitioning kaise' },
          { en: 'Why skew hurts', ur: 'Skew kyun nuqsan deta hai' },
          { en: 'Salting a hot key', ur: 'Garam key ka salting' },
        ],
        learnAt: [0, 2, 3],
        tips: {
          3: {
            en: 'After salting you need a second, small step to add the Karachi#0…#3 partial results back together.',
            ur: 'Salting ke baad Karachi#0…#3 ke juzvi nataij dobara jorne ke liye ek doosra chhota qadam chahiye.',
          },
        },
      },
    },
    {
      variant: 'amdahl',
      title: { en: 'Speed-up and Amdahl’s law', ur: 'Tezi aur Amdahl ka qanoon' },
      summary: { en: 'Why 100 machines are not 100 times faster.', ur: '100 machines 100 guna tez kyun nahi.' },
      why: {
        en: 'Cloud machines cost money by the hour. Knowing where the speed-up flattens tells you how many to rent before you waste budget.',
        ur: 'Cloud machines ghante ke hisaab se paise leti hain. Tezi kahan chapti hoti hai yeh jaan kar pata chalta hai budget zaaya kiye baghair kitni kiraaye par lein.',
      },
      intro: [
        {
          en: 'Most jobs have a **serial** part (read the config, combine final results) and a **parallel** part. Only the parallel part shrinks with more workers.',
          ur: 'Zyada tar kaamon ka ek **serial** hissa hota hai (config parhna, aakhri nataij jorna) aur ek **parallel** hissa. Sirf parallel hissa workers barhaane se chhota hota hai.',
        },
        {
          en: '**Amdahl’s law**: speed-up(n) = 1 / ((1 − p) + p / n), where p is the parallel fraction. As n → ∞ the limit is 1 / (1 − p).',
          ur: '**Amdahl ka qanoon**: speed-up(n) = 1 / ((1 − p) + p / n), jahan p parallel hissa hai. n → ∞ par had 1 / (1 − p) hai.',
        },
      ],
      steps: [
        { en: 'One worker: a 100-minute job, 90 minutes parallel and 10 serial.', ur: 'Ek worker: 100 minute ka kaam, 90 minute parallel aur 10 serial.' },
        {
          en: 'Four workers: the parallel 90 becomes 22.5. Total 32.5 min, a 3.1× speed-up.',
          ur: 'Chaar workers: parallel 90 ban jaata hai 22.5. Kul 32.5 min, 3.1 guna tezi.',
        },
        { en: 'Keep adding workers: the serial 10 minutes never shrink.', ur: 'Workers barhaate jaayein: serial 10 minute kabhi kam nahi hote.' },
        {
          en: 'The curve flattens at 1 / (1 − 0.9) = 10×, however many machines you buy.',
          ur: 'Curve 1 / (1 − 0.9) = 10 guna par chapta ho jaata hai, chahe jitni machines khareedein.',
        },
        {
          en: 'Add a network cost per worker and the curve even turns down: too many workers make it slower.',
          ur: 'Har worker par network ki qeemat jorein to curve neeche bhi mur jaata hai: bohat zyada workers kaam sust kar dete hain.',
        },
      ],
      question: {
        q: {
          en: 'A job is 95% parallel. What is the most speed-up any number of workers can give?',
          ur: 'Ek kaam 95% parallel hai. Kitne bhi workers zyada se zyada kitni tezi de sakte hain?',
        },
        options: [
          { en: '5×', ur: '5 guna' },
          { en: '20×', ur: '20 guna' },
          { en: '95×', ur: '95 guna' },
          { en: 'No limit', ur: 'Koi had nahi' },
        ],
        answer: 1,
        why: { en: '1 / (1 − 0.95) = 1 / 0.05 = 20.', ur: '1 / (1 − 0.95) = 1 / 0.05 = 20.' },
      },
      code: [
        {
          s: [0, 1, 2, 3],
          c: 'def amdahl(p, n):\n    return 1 / ((1 - p) + p / n)\n\n[round(amdahl(0.9, n), 2) for n in (1, 4, 16, 64, 1024)]\n# [1.0, 3.08, 6.4, 8.77, 9.91]',
        },
        { s: [4], c: '\ndef with_overhead(p, n, c=0.002):\n    return 1 / ((1 - p) + p / n + c * n)' },
      ],
      codeR: [
        { s: [0, 1, 2, 3], c: 'amdahl <- function(p, n) 1 / ((1 - p) + p / n)\nround(amdahl(0.9, c(1, 4, 16, 64, 1024)), 2)' },
        { s: [4], c: '\nwith_overhead <- function(p, n, c = 0.002) 1 / ((1 - p) + p / n + c * n)' },
      ],
      meta: {
        names: [
          { en: 'Serial vs parallel', ur: 'Serial aur parallel' },
          { en: 'Four workers', ur: 'Chaar workers' },
          { en: 'More workers', ur: 'Zyada workers' },
          { en: 'The ceiling', ur: 'Chhat' },
          { en: 'Overhead', ur: 'Overhead' },
        ],
        tags: [C, T, PR, S, R],
        learn: [
          { en: 'Amdahl’s formula', ur: 'Amdahl ka formula' },
          { en: 'The 1 / (1 − p) ceiling', ur: '1 / (1 − p) ki chhat' },
          { en: 'When more is slower', ur: 'Kab zyada sust hai' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          3: {
            en: '**Gustafson’s view** is the hopeful twin: with more machines we usually also process more data, so the parallel share grows.',
            ur: '**Gustafson ka nazariya** umeed wala judwa hai: zyada machines ke saath hum aam tor par zyada data bhi chalate hain, to parallel hissa barhta hai.',
          },
        },
      },
    },
    {
      variant: 'replication',
      title: { en: 'Replication and fault tolerance', ur: 'Replication aur fault tolerance' },
      summary: { en: 'Machines fail every day; copies keep the data safe.', ur: 'Machines roz kharab hoti hain; copies data mehfooz rakhti hain.' },
      why: {
        en: 'In a cluster of 1,000 disks, a few fail every week. HDFS and cloud storage keep three copies of each block so that nobody notices.',
        ur: '1,000 disks ke cluster mein har hafte kuch kharab hoti hain. HDFS aur cloud storage har block ki teen copies rakhte hain taake kisi ko pata bhi na chale.',
      },
      intro: [
        {
          en: 'A big file is cut into **blocks** and each block is stored on r different machines (the **replication factor**, often 3).',
          ur: 'Bari file **blocks** mein kaati jaati hai aur har block r mukhtalif machines par rakha jaata hai (**replication factor**, aksar 3).',
        },
        {
          en: 'If machines fail independently with probability f, a block is lost only if all r copies fail: about fʳ. Copies cost disk space: r times the data.',
          ur: 'Agar machines alag alag f imkaan se kharab hon, to block tabhi khota hai jab tamaam r copies kharab hon: taqreeban fʳ. Copies disk ki jagah leti hain: data ka r guna.',
        },
      ],
      steps: [
        { en: 'Eight machines, twelve blocks, one copy each.', ur: 'Aath machines, baara blocks, har ek ki ek copy.' },
        { en: 'Two machines crash. Every block they held is gone.', ur: 'Do machines crash. Un ke tamaam blocks ghaib.' },
        { en: 'Replication factor 3: each block lives on three different machines.', ur: 'Replication factor 3: har block teen mukhtalif machines par.' },
        {
          en: 'The same two crashes: every block still has a living copy, and the system re-copies to get back to 3.',
          ur: 'Wahi do crash: har block ki zinda copy baqi hai, aur system dobara copy kar ke 3 tak le aata hai.',
        },
        {
          en: 'With f = 5% per machine: lose a block 1 in 20 times with r = 1, 1 in 8,000 with r = 3.',
          ur: 'Har machine par f = 5%: r = 1 par 20 mein se 1 dafa block khota hai, r = 3 par 8,000 mein se 1.',
        },
      ],
      question: {
        q: {
          en: 'Machines fail independently with f = 0.1. With 3 copies, the chance a given block is lost is about…',
          ur: 'Machines alag alag f = 0.1 se kharab hoti hain. 3 copies ke saath kisi block ke khone ka imkaan taqreeban…',
        },
        options: [
          { en: '0.3', ur: '0.3' },
          { en: '0.1', ur: '0.1' },
          { en: '0.01', ur: '0.01' },
          { en: '0.001', ur: '0.001' },
        ],
        answer: 3,
        why: { en: 'All three must fail: 0.1³ = 0.001.', ur: 'Teeno kharab hon: 0.1³ = 0.001.' },
      },
      code: [
        { s: [0, 1, 2, 3], c: 'import random\ndef place(blocks, machines, r):\n    return {b: random.sample(range(machines), r) for b in range(blocks)}' },
        { s: [3], c: '\ndead = {2, 5}\nlost = [b for b, ms in placement.items() if set(ms) <= dead]' },
        { s: [4], c: '\nf = 0.05\nfor r in (1, 2, 3):\n    print(r, f ** r)      # 0.05, 0.0025, 0.000125' },
      ],
      codeR: [
        {
          s: [0, 1, 2, 3],
          c: 'placement <- replicate(12, sample(1:8, 3))   # 3 copies of 12 blocks\ndead <- c(2, 5)\nlost <- which(apply(placement, 2, function(m) all(m %in% dead)))',
        },
        { s: [4], c: '\n0.05 ^ (1:3)' },
      ],
      meta: {
        names: [
          { en: 'Blocks on machines', ur: 'Machines par blocks' },
          { en: 'Crash', ur: 'Crash' },
          { en: 'Three copies', ur: 'Teen copies' },
          { en: 'Survive', ur: 'Bach nikalna' },
          { en: 'The odds', ur: 'Imkaanaat' },
        ],
        tags: [C, PR, S, T, R],
        learn: [
          { en: 'What replication is', ur: 'Replication kya hai' },
          { en: 'Why fʳ falls so fast', ur: 'fʳ itni tezi se kyun girta hai' },
          { en: 'The storage price', ur: 'Storage ki qeemat' },
        ],
        learnAt: [2, 4, 4],
        tips: {
          4: {
            en: 'fʳ assumes failures are independent. A power cut in one rack breaks that, so systems put copies in different racks or data centres.',
            ur: 'fʳ farz karta hai ke kharabiyan alag alag hain. Ek rack ki bijli jaana is ko toor deta hai, is liye systems copies mukhtalif racks ya data centres mein rakhte hain.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: {
        en: 'In MapReduce word count, what does map emit for “chai data chai”?',
        ur: 'MapReduce word count mein “chai data chai” ke liye map kya nikalta hai?',
      },
      options: [
        { en: '(chai, 2), (data, 1)', ur: '(chai, 2), (data, 1)' },
        { en: '(chai, 1), (data, 1), (chai, 1)', ur: '(chai, 1), (data, 1), (chai, 1)' },
        { en: '3', ur: '3' },
        { en: '(chai data chai, 1)', ur: '(chai data chai, 1)' },
      ],
      answer: 1,
      why: {
        en: 'Map emits one pair per word; adding them up is the reducer’s job.',
        ur: 'Map har word ka ek jora nikalta hai; jama karna reducer ka kaam hai.',
      },
    },
    {
      q: { en: 'Why does data skew slow a distributed job?', ur: 'Data skew distributed kaam ko sust kyun karta hai?' },
      options: [
        { en: 'It corrupts the data', ur: 'Yeh data kharab kar deta hai' },
        { en: 'One worker gets far more rows and everyone waits for it', ur: 'Ek worker ko kahin zyada rows milti hain aur sab us ka intezaar karte hain' },
        { en: 'It deletes partitions', ur: 'Yeh partitions mita deta hai' },
        { en: 'It increases replication', ur: 'Yeh replication barhaata hai' },
      ],
      answer: 1,
      why: { en: 'Job time = time of the slowest partition.', ur: 'Kaam ka waqt = sab se sust partition ka waqt.' },
    },
    {
      q: { en: 'A job is 80% parallel. With 4 workers, Amdahl’s speed-up is…', ur: 'Ek kaam 80% parallel hai. 4 workers ke saath Amdahl tezi hai…' },
      options: [
        { en: '4×', ur: '4 guna' },
        { en: '3.2×', ur: '3.2 guna' },
        { en: '2.5×', ur: '2.5 guna' },
        { en: '5×', ur: '5 guna' },
      ],
      answer: 2,
      why: { en: '1 / (0.2 + 0.8/4) = 1 / 0.4 = 2.5.', ur: '1 / (0.2 + 0.8/4) = 1 / 0.4 = 2.5.' },
    },
    {
      q: {
        en: 'Replication factor 3 on 10 TB of data needs about how much raw disk?',
        ur: '10 TB data par replication factor 3 ko taqreeban kitni disk chahiye?',
      },
      options: [
        { en: '10 TB', ur: '10 TB' },
        { en: '13 TB', ur: '13 TB' },
        { en: '30 TB', ur: '30 TB' },
        { en: '1,000 TB', ur: '1,000 TB' },
      ],
      answer: 2,
      why: { en: 'Every block is stored three times.', ur: 'Har block teen dafa rakha jaata hai.' },
    },
    {
      q: { en: '“Move computation to the data” means…', ur: '“Computation ko data tak le jaayein” ka matlab…' },
      options: [
        { en: 'Run the code on the machines that already hold the blocks', ur: 'Code un machines par chalayein jin ke paas blocks pehle se hain' },
        { en: 'Copy all data to one laptop first', ur: 'Pehle sara data ek laptop par copy karein' },
        { en: 'Delete data after reading', ur: 'Parhne ke baad data mita dein' },
        { en: 'Use a faster CPU', ur: 'Tez CPU istemaal karein' },
      ],
      answer: 0,
      why: {
        en: 'Sending a small program is far cheaper than sending terabytes over the network.',
        ur: 'Chhota program bhejna network par terabytes bhejne se kahin sasta hai.',
      },
    },
  ],
};
