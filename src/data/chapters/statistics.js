// Chapter 9: Statistics and Maths for Data Analysis. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';
const TRY = 'try it';

export default {
  id: 'statistics',
  num: 9,
  title: { en: 'Statistics & Maths', ur: 'Statistics aur Maths' },
  blurb: {
    en: 'Describe data, see why samples behave, use Bayes, test a claim and meet the vectors and matrices behind ML.',
    ur: 'Data ko bayan karein, samples ka rawaiya samjhein, Bayes lagayein, daawa test karein aur ML ke peechay vectors aur matrices dekhein.',
  },
  diagram: 'stats',
  takeaways: [
    {
      en: 'Mean, median and **standard deviation** summarise a column; for a bell shape about 68% lies within 1 sd of the mean.',
      ur: 'Mean, median aur **standard deviation** ek column ka khulasa hain; ghanti jaisi shakal mein taqreeban 68% mean se 1 sd ke andar hota hai.',
    },
    {
      en: 'The **central limit theorem**: sample means look normal and their spread shrinks like σ ÷ √n.',
      ur: '**Central limit theorem**: sample means normal lagte hain aur un ka phailao σ ÷ √n ki tarah sikurta hai.',
    },
    {
      en: '**Bayes’ theorem** turns P(positive | sick) into P(sick | positive); the base rate matters a lot.',
      ur: '**Bayes’ theorem** P(positive | beemar) ko P(beemar | positive) mein badalta hai; base rate bohat ahem hai.',
    },
    {
      en: 'A **p-value** is how often chance alone would give a result this extreme. Small p means chance is a poor explanation.',
      ur: '**p-value** batati hai ke sirf ittefaq se itna shadeed natija kitni dafa aata. Chhoti p ka matlab ittefaq kamzor wazahat hai.',
    },
    {
      en: 'A **dot product** measures how much two vectors point the same way; a **matrix** transforms space.',
      ur: '**Dot product** naapta hai ke do vectors kitna ek hi taraf hain; **matrix** space ko badalti hai.',
    },
  ],
  lessons: [
    {
      variant: 'describe',
      title: { en: 'Describing data', ur: 'Data ko bayan karna' },
      summary: { en: 'Centre, spread and shape of a column of numbers.', ur: 'Numbers ke column ka markaz, phailao aur shakal.' },
      why: {
        en: 'Before any model, analysts at the State Bank or a cricket board first ask: what is typical, how spread out is it, and are there odd values? Three numbers and one histogram answer most of it.',
        ur: 'Kisi bhi model se pehle State Bank ya cricket board ke analysts poochte hain: aam kya hai, kitna phaila hua hai, aur koi ajeeb values hain? Teen numbers aur ek histogram zyada tar jawab de dete hain.',
      },
      intro: [
        {
          en: 'Thirty made-up Inter results. The **mean** is the balance point, the **median** the middle value, and the **standard deviation** (sd) the typical distance from the mean.',
          ur: 'Tees farzi Inter natijay. **Mean** tawazun ka point hai, **median** beech ki value, aur **standard deviation** (sd) mean se aam faasla.',
        },
        {
          en: 'A **histogram** counts values in equal-width bins to show the shape. Many measurements make a bell shape, the **normal distribution**.',
          ur: '**Histogram** barabar choraai ke bins mein values ginta hai taake shakal nazar aaye. Bohat si pemaishein ghanti jaisi shakal banati hain, **normal distribution**.',
        },
      ],
      steps: [
        {
          en: 'Each dot is a student’s Inter percentage, stacked on a number line.',
          ur: 'Har dot ek student ka Inter percentage hai, number line par tah ba tah.',
        },
        {
          en: 'Group them into bins: a **histogram**. Taller bars mean more students in that range.',
          ur: 'Inhein bins mein jama karein: **histogram**. Ooncha bar matlab us range mein zyada students.',
        },
        {
          en: 'The **mean** (orange) and **median** (dark) sit close together: the shape is fairly symmetric.',
          ur: '**Mean** (orange) aur **median** (gehra) qareeb hain: shakal kaafi had tak barabar hai.',
        },
        {
          en: 'The **standard deviation**: the band from mean − sd to mean + sd holds roughly two thirds of the students.',
          ur: '**Standard deviation**: mean − sd se mean + sd tak ki patti mein taqreeban do tihaai students hain.',
        },
        {
          en: 'A **normal curve** with the same mean and sd fits the shape. Add a few outliers in Try it and watch the mean drift away from the median.',
          ur: 'Usi mean aur sd wala **normal curve** shakal par fit aata hai. Try it mein chand outliers daalein aur mean ko median se door hota dekhein.',
        },
      ],
      question: {
        q: { en: 'A few very high incomes are added. What happens?', ur: 'Chand bohat zyada aamdaniyan shamil ki jaati hain. Kya hota hai?' },
        options: [
          { en: 'Mean rises, median barely moves', ur: 'Mean barhta hai, median mushkil se hilta hai' },
          { en: 'Median rises, mean barely moves', ur: 'Median barhta hai, mean mushkil se hilta hai' },
          { en: 'Both stay the same', ur: 'Dono wahi rehte hain' },
          { en: 'The sd becomes zero', ur: 'sd zero ho jaata hai' },
        ],
        answer: 0,
        why: {
          en: 'The mean uses every value’s size, so extremes pull it; the median only uses the middle position.',
          ur: 'Mean har value ka size use karta hai, is liye intehai values usay kheenchti hain; median sirf beech ki jagah dekhta hai.',
        },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\nimport matplotlib.pyplot as plt\n\nplt.hist(inter, bins=8)' },
        { s: [2, 3], c: '\nprint(np.mean(inter), np.median(inter), np.std(inter, ddof=1))' },
        { s: [4], c: '\nfrom scipy import stats\nx = np.linspace(40, 100, 200)\nplt.plot(x, stats.norm.pdf(x, inter.mean(), inter.std(ddof=1)))' },
      ],
      codeR: [
        { s: [0, 1], c: 'hist(inter, breaks = 8)' },
        { s: [2, 3], c: '\nmean(inter); median(inter); sd(inter)\nsummary(inter)' },
        { s: [4], c: '\ncurve(dnorm(x, mean(inter), sd(inter)) * length(inter) * 7.5, add = TRUE)' },
      ],
      meta: {
        names: [
          { en: 'Dot plot', ur: 'Dot plot' },
          { en: 'Histogram', ur: 'Histogram' },
          { en: 'Centre', ur: 'Markaz' },
          { en: 'Spread', ur: 'Phailao' },
          { en: 'Normal curve', ur: 'Normal curve' },
        ],
        tags: [C, T, T, T, TRY],
        learn: [
          { en: 'Read a histogram', ur: 'Histogram parhna' },
          { en: 'Mean vs median', ur: 'Mean vs median' },
          { en: 'What sd measures', ur: 'sd kya naapta hai' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          3: {
            en: 'For a normal shape: about 68% within 1 sd, 95% within 2 sd, 99.7% within 3 sd.',
            ur: 'Normal shakal mein: taqreeban 68% 1 sd ke andar, 95% 2 sd ke andar, 99.7% 3 sd ke andar.',
          },
        },
      },
    },
    {
      variant: 'clt',
      title: { en: 'Samples and the central limit theorem', ur: 'Samples aur central limit theorem' },
      summary: { en: 'Why averages of samples are so well behaved.', ur: 'Samples ke average itne qaabil-e-bharosa kyun hote hain.' },
      why: {
        en: 'Gallup Pakistan or the PBS survey a few thousand households, not 240 million people. The central limit theorem is why that works, and it tells them how wrong they might be.',
        ur: 'Gallup Pakistan ya PBS chand hazaar gharon ka survey karte hain, 24 crore logon ka nahi. Central limit theorem ki wajah se yeh kaam karta hai, aur yeh batata hai ke woh kitna ghalat ho sakte hain.',
      },
      intro: [
        {
          en: 'Our made-up population: 1,000 household incomes, very skewed (most modest, a few huge). We cannot ask everyone, so we take a random **sample** and use its mean.',
          ur: 'Hamari farzi aabadi: 1,000 gharon ki aamdani, bohat tirchhi (zyada tar darmiyani, chand bohat bari). Sab se pooch nahi sakte, is liye ek random **sample** le kar us ka mean use karte hain.',
        },
        {
          en: 'The **central limit theorem** (CLT): if we repeat this many times, the sample means form a bell shape around the true mean, with spread σ ÷ √n, the **standard error**.',
          ur: '**Central limit theorem** (CLT): agar yeh bohat dafa dohrayein to sample means asal mean ke gird ghanti ki shakal banate hain, phailao σ ÷ √n, yaani **standard error**.',
        },
      ],
      steps: [
        { en: 'The population: 1,000 incomes. Heavily skewed to the right.', ur: 'Aabadi: 1,000 aamdaniyan. Daayen taraf bohat tirchhi.' },
        {
          en: 'Draw one random sample of n households and compute its mean (orange tick).',
          ur: 'n gharon ka ek random sample lein aur us ka mean nikaalein (orange nishaan).',
        },
        {
          en: 'Repeat 400 times. The sample means pile up in a bell shape, even though the population is not a bell.',
          ur: '400 dafa dohrayein. Sample means ghanti ki shakal mein jama hote hain, halaanke aabadi ghanti nahi.',
        },
        {
          en: 'Make n bigger: the bell gets narrower. Bigger samples give more precise means.',
          ur: 'n bara karein: ghanti patli ho jaati hai. Baray samples zyada durust means dete hain.',
        },
        {
          en: 'The spread matches σ ÷ √n. Four times the sample size halves the **standard error**.',
          ur: 'Phailao σ ÷ √n se milta hai. Sample chaar guna karne se **standard error** aadha hota hai.',
        },
      ],
      question: {
        q: {
          en: 'You go from samples of 25 to samples of 100. The standard error…',
          ur: 'Aap 25 ke samples se 100 ke samples par jaate hain. Standard error…',
        },
        options: [
          { en: 'stays the same', ur: 'wahi rehta hai' },
          { en: 'halves', ur: 'aadha ho jaata hai' },
          { en: 'quarters', ur: 'chauthai ho jaata hai' },
          { en: 'doubles', ur: 'dugna ho jaata hai' },
        ],
        answer: 1,
        why: { en: 'SE = σ ÷ √n; √100 ÷ √25 = 2, so it halves.', ur: 'SE = σ ÷ √n; √100 ÷ √25 = 2, is liye aadha.' },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\nrng = np.random.default_rng(1)\n\nsample = rng.choice(incomes, size=30)\nprint(sample.mean())' },
        { s: [2, 3], c: '\nmeans = [rng.choice(incomes, size=n).mean() for _ in range(400)]' },
        { s: [4], c: '\nprint(np.std(means), incomes.std() / np.sqrt(n))   # nearly equal' },
      ],
      codeR: [
        { s: [0, 1], c: 'set.seed(1)\nsample_1 <- sample(incomes, 30, replace = TRUE)\nmean(sample_1)' },
        { s: [2, 3], c: '\nmeans <- replicate(400, mean(sample(incomes, n, replace = TRUE)))\nhist(means)' },
        { s: [4], c: '\nsd(means); sd(incomes) / sqrt(n)' },
      ],
      meta: {
        names: [
          { en: 'Population', ur: 'Aabadi' },
          { en: 'One sample', ur: 'Ek sample' },
          { en: 'Many samples', ur: 'Kai samples' },
          { en: 'Bigger n', ur: 'Bara n' },
          { en: 'Standard error', ur: 'Standard error' },
        ],
        tags: [C, T, C, TRY, R],
        learn: [
          { en: 'Sampling variation', ur: 'Sampling ka farq' },
          { en: 'The central limit theorem', ur: 'Central limit theorem' },
          { en: 'σ ÷ √n', ur: 'σ ÷ √n' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          2: {
            en: 'The CLT needs independent random samples. A biased sample (only Facebook users, say) stays biased however big it is.',
            ur: 'CLT ko azaad random samples chahiye. Janibdaar sample (maslan sirf Facebook users) kitna bhi bara ho janibdaar hi rehta hai.',
          },
        },
      },
    },
    {
      variant: 'bayes',
      title: { en: 'Conditional probability and Bayes', ur: 'Conditional probability aur Bayes' },
      summary: { en: 'A positive test: how likely is the disease, really?', ur: 'Test positive: beemari ka asal imkaan kitna hai?' },
      why: {
        en: 'Doctors, spam filters and fraud systems all reason from evidence to cause. Getting Bayes wrong makes rare-disease screening look scarier, and fraud alerts more certain, than they are.',
        ur: 'Doctors, spam filters aur fraud systems sab saboot se wajah tak sochte hain. Bayes ghalat samjhein to kam paayi jaane wali beemari ki screening zyada daraoni aur fraud alerts zyada yaqeeni lagte hain.',
      },
      intro: [
        {
          en: '**Conditional probability** P(A | B) means “the chance of A among only the cases where B happened”. It is not the same as P(B | A).',
          ur: '**Conditional probability** P(A | B) ka matlab “sirf un cases mein A ka imkaan jahan B hua”. Yeh P(B | A) jaisa nahi.',
        },
        {
          en: 'A made-up test: 1% of people have a disease, the test catches 90% of them, and wrongly flags 5% of healthy people. **Bayes’ theorem** combines these with the **base rate** to answer the question people actually ask.',
          ur: 'Ek farzi test: 1% logon ko beemari hai, test un mein se 90% pakarta hai, aur 5% sehatmand logon ko ghalat flag karta hai. **Bayes’ theorem** inhein **base rate** ke saath mila kar woh sawal hal karta hai jo log asal mein poochte hain.',
        },
      ],
      steps: [
        { en: '1,000 people. Only 1% (10 dots) actually have the disease.', ur: '1,000 log. Sirf 1% (10 dots) ko waqai beemari hai.' },
        { en: 'The test catches 90% of the sick: 9 **true positives**.', ur: 'Test beemaron mein se 90% pakarta hai: 9 **true positives**.' },
        {
          en: 'It also flags 5% of the 990 healthy people: about 50 false alarms.',
          ur: 'Yeh 990 sehatmand logon mein se 5% ko bhi flag karta hai: taqreeban 50 ghalat alarm.',
        },
        {
          en: 'Look only at the people who tested positive: 9 sick out of about 59. P(sick | positive) is only about 15%.',
          ur: 'Sirf positive aane walon ko dekhein: taqreeban 59 mein se 9 beemar. P(beemar | positive) sirf taqreeban 15% hai.',
        },
        {
          en: '**Bayes’ theorem** writes the same count as a formula. Raise the base rate in Try it and watch the answer climb.',
          ur: '**Bayes’ theorem** yahi ginti formula mein likhta hai. Try it mein base rate barhayein aur jawab ko barhta dekhein.',
        },
      ],
      question: {
        q: {
          en: 'A test is 90% sensitive, but the disease is very rare. A positive result means…',
          ur: 'Test 90% sensitive hai magar beemari bohat kam hai. Positive natije ka matlab…',
        },
        options: [
          { en: 'a 90% chance of disease', ur: 'beemari ka 90% imkaan' },
          {
            en: 'possibly a much lower chance, because false alarms outnumber true cases',
            ur: 'shayad kahin kam imkaan, kyunke ghalat alarm asal cases se zyada hain',
          },
          { en: 'certainly sick', ur: 'yaqeenan beemar' },
          { en: 'a 10% chance of disease', ur: 'beemari ka 10% imkaan' },
        ],
        answer: 1,
        why: {
          en: '90% is P(positive | sick). P(sick | positive) also depends on how rare the disease is.',
          ur: '90% P(positive | beemar) hai. P(beemar | positive) is par bhi munhasir hai ke beemari kitni kam hai.',
        },
      },
      code: [
        { s: [0, 1, 2], c: 'prior = 0.01          # base rate\nsens = 0.90           # P(positive | sick)\nfpr = 0.05            # P(positive | healthy)' },
        { s: [3, 4], c: '\np_pos = prior * sens + (1 - prior) * fpr\nposterior = prior * sens / p_pos\nprint(round(posterior, 3))   # about 0.154' },
      ],
      codeR: [
        { s: [0, 1, 2], c: 'prior <- 0.01; sens <- 0.90; fpr <- 0.05' },
        { s: [3, 4], c: '\np_pos <- prior * sens + (1 - prior) * fpr\nprior * sens / p_pos          # about 0.154' },
      ],
      meta: {
        names: [
          { en: 'Base rate', ur: 'Base rate' },
          { en: 'True positives', ur: 'True positives' },
          { en: 'False alarms', ur: 'Ghalat alarm' },
          { en: 'Given positive', ur: 'Positive ki soorat mein' },
          { en: 'Bayes formula', ur: 'Bayes formula' },
        ],
        tags: [C, T, PR, S, TRY],
        learn: [
          { en: 'P(A | B) vs P(B | A)', ur: 'P(A | B) vs P(B | A)' },
          { en: 'Natural frequencies', ur: 'Qudrati ginatiyan' },
          { en: 'Bayes’ theorem', ur: 'Bayes’ theorem' },
        ],
        learnAt: [0, 3, 4],
        tips: {
          3: {
            en: 'Thinking in counts (“9 of 59 people”) is much easier than juggling percentages.',
            ur: 'Ginti mein sochna (“59 mein se 9 log”) percentages ko sambhalne se kahin aasaan hai.',
          },
        },
      },
    },
    {
      variant: 'test',
      title: { en: 'Hypothesis testing', ur: 'Hypothesis testing' },
      summary: { en: 'Is the difference real, or could chance explain it?', ur: 'Farq asli hai, ya ittefaq bhi samjha sakta hai?' },
      why: {
        en: 'An e-commerce site tests a new checkout button; a ministry pilots a new teaching method. Before spending crores, they ask whether the improvement could just be luck.',
        ur: 'E-commerce site naya checkout button test karti hai; wazarat naya tareeqa-e-taleem azmaati hai. Croron kharch karne se pehle woh poochte hain ke kya behtari sirf qismat ho sakti hai.',
      },
      intro: [
        {
          en: 'Two made-up sections took the same test; section A used a new method. A scored higher on average. The **null hypothesis** says the method does nothing and the gap is chance.',
          ur: 'Do farzi sections ne ek hi test diya; section A ne naya tareeqa use kiya. A ka average zyada aaya. **Null hypothesis** kehta hai tareeqa kuch nahi karta aur farq ittefaq hai.',
        },
        {
          en: 'A **permutation test** checks this directly: shuffle the A/B labels many times and see how often chance alone makes a gap as big. That share is the **p-value**.',
          ur: '**Permutation test** isay seedha jaanchta hai: A/B labels ko kai dafa shuffle karein aur dekhein ittefaq kitni dafa itna bara farq banata hai. Yahi hissa **p-value** hai.',
        },
      ],
      steps: [
        { en: 'Marks of 15 students in section A and 15 in section B.', ur: 'Section A ke 15 aur section B ke 15 students ke marks.' },
        { en: 'The observed gap between the two means.', ur: 'Dono means ke darmiyan dekha gaya farq.' },
        {
          en: 'If the method did nothing, the labels are arbitrary. Shuffle them once and compute the gap again.',
          ur: 'Agar tareeqa kuch nahi karta to labels be-maani hain. Ek dafa shuffle kar ke farq dobara nikaalein.',
        },
        {
          en: 'Do it 1,000 times: the grey histogram shows the gaps chance alone produces.',
          ur: '1,000 dafa karein: grey histogram woh farq dikhata hai jo sirf ittefaq banata hai.',
        },
        {
          en: 'The **p-value** is the share of shuffles at least as extreme as the real gap. Below 0.05 we usually call the result **statistically significant**.',
          ur: '**p-value** un shuffles ka hissa hai jo asal farq jitne ya zyada shadeed hon. 0.05 se kam ho to aam tor par natije ko **statistically significant** kehte hain.',
        },
      ],
      question: {
        q: { en: 'A p-value of 0.30 means…', ur: '0.30 ki p-value ka matlab…' },
        options: [
          { en: 'there is a 30% chance the method works', ur: '30% imkaan hai ke tareeqa kaam karta hai' },
          { en: 'chance alone gives a gap this big about 30% of the time', ur: 'sirf ittefaq taqreeban 30% dafa itna bara farq deta hai' },
          { en: 'the method improves marks by 30%', ur: 'tareeqa marks 30% barhata hai' },
          { en: 'the result is certainly real', ur: 'natija yaqeenan asli hai' },
        ],
        answer: 1,
        why: {
          en: 'The p-value is about the data under the null hypothesis, not the probability that the hypothesis is true.',
          ur: 'p-value null hypothesis ke tehat data ke baare mein hai, hypothesis ke sach hone ke imkaan ke baare mein nahi.',
        },
        wrong: {
          0: { en: 'A common misreading: p is not the chance the claim is true.', ur: 'Aam ghalat fehmi: p daawe ke sach hone ka imkaan nahi.' },
        },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\nobserved = a.mean() - b.mean()' },
        {
          s: [2, 3],
          c: '\nrng = np.random.default_rng(1)\nboth = np.concatenate([a, b])\ndiffs = []\nfor _ in range(1000):\n    rng.shuffle(both)\n    diffs.append(both[:15].mean() - both[15:].mean())',
        },
        {
          s: [4],
          c: '\np = np.mean(np.abs(diffs) >= abs(observed))\nfrom scipy import stats\nstats.ttest_ind(a, b)          # the classic t-test agrees closely',
        },
      ],
      codeR: [
        { s: [0, 1], c: 'observed <- mean(a) - mean(b)' },
        { s: [2, 3], c: '\nboth <- c(a, b)\ndiffs <- replicate(1000, {\n  s <- sample(both)\n  mean(s[1:15]) - mean(s[16:30])\n})' },
        { s: [4], c: '\nmean(abs(diffs) >= abs(observed))\nt.test(a, b)' },
      ],
      meta: {
        names: [
          { en: 'Two groups', ur: 'Do groups' },
          { en: 'Observed gap', ur: 'Dekha gaya farq' },
          { en: 'One shuffle', ur: 'Ek shuffle' },
          { en: 'Null distribution', ur: 'Null distribution' },
          { en: 'p-value', ur: 'p-value' },
        ],
        tags: [C, T, T, T, R],
        learn: [
          { en: 'The null hypothesis', ur: 'Null hypothesis' },
          { en: 'Permutation testing', ur: 'Permutation testing' },
          { en: 'Reading a p-value', ur: 'p-value parhna' },
        ],
        learnAt: [0, 3, 4],
        tips: {
          4: {
            en: 'Significant does not mean important: with huge samples a tiny, useless gap can be significant. Report the size of the effect too.',
            ur: 'Significant ka matlab ahem nahi: bohat baray samples mein chhota, bekaar farq bhi significant ho sakta hai. Asar ka size bhi batayein.',
          },
        },
      },
    },
    {
      variant: 'linalg',
      title: { en: 'Vectors and matrices', ur: 'Vectors aur matrices' },
      summary: { en: 'The dot product and matrix transformations behind every model.', ur: 'Har model ke peechay dot product aur matrix transformations.' },
      why: {
        en: 'Recommendation engines compare users with dot products; neural networks and PCA are matrix multiplications. A picture of what they do makes the formulas far less scary.',
        ur: 'Recommendation engines users ka muqabla dot product se karte hain; neural networks aur PCA matrix multiplications hain. Yeh kya karte hain is ki tasveer formulas ko kam daraona bana deti hai.',
      },
      intro: [
        {
          en: 'A **vector** is a list of numbers, drawn as an arrow. The **dot product** u · v = u₁v₁ + u₂v₂ is large when the arrows point the same way, zero when they are at right angles, negative when opposite.',
          ur: '**Vector** numbers ki list hai, teer ki soorat. **Dot product** u · v = u₁v₁ + u₂v₂ bara hota hai jab teer ek taraf hon, zero jab samkon par hon, manfi jab ulat hon.',
        },
        {
          en: 'A **matrix** moves every point of the plane: it can stretch, rotate or shear. Its **determinant** says how much it scales area.',
          ur: '**Matrix** plane ke har point ko hilaati hai: kheench, ghuma ya tirchha kar sakti hai. Is ka **determinant** batata hai area kitna barhta ya ghatta hai.',
        },
      ],
      steps: [
        { en: 'Two vectors, u and v, drawn as arrows from the origin.', ur: 'Do vectors, u aur v, origin se teeron ki soorat.' },
        {
          en: 'The **dot product** multiplies matching entries and adds. Here it is positive: they point roughly the same way.',
          ur: '**Dot product** milti julti entries ko zarb de kar jorta hai. Yahan musbat hai: dono taqreeban ek taraf hain.',
        },
        {
          en: 'Geometrically it is |u| times the shadow of v on u. That shadow (projection) is exactly what PCA and regression use.',
          ur: 'Geometry mein yeh |u| zarb v ka u par saaya hai. Yahi saaya (projection) PCA aur regression use karte hain.',
        },
        {
          en: 'A **matrix** acts on the whole grid: here it stretches and shears the unit square into a parallelogram.',
          ur: '**Matrix** poore grid par asar karti hai: yahan yeh unit square ko kheench aur tirchha kar ke parallelogram banati hai.',
        },
        {
          en: 'The **determinant** is the area of that parallelogram. Zero means the plane collapses onto a line: the matrix cannot be undone.',
          ur: '**Determinant** us parallelogram ka area hai. Zero ka matlab plane ek line par simat jaata hai: matrix ko wapas nahi kiya ja sakta.',
        },
      ],
      question: {
        q: { en: 'u = (2, 1), v = (−1, 2). What is u · v?', ur: 'u = (2, 1), v = (−1, 2). u · v kya hai?' },
        options: [
          { en: '0', ur: '0' },
          { en: '4', ur: '4' },
          { en: '−4', ur: '−4' },
          { en: '5', ur: '5' },
        ],
        answer: 0,
        why: { en: '2·(−1) + 1·2 = 0: the vectors are at right angles.', ur: '2·(−1) + 1·2 = 0: vectors samkon par hain.' },
      },
      code: [
        {
          s: [0, 1, 2],
          c: 'import numpy as np\n\nu = np.array([3, 1]); v = np.array([2, 2])\nprint(u @ v)                         # dot product\nshadow = (u @ v) / np.linalg.norm(u)',
        },
        {
          s: [3, 4],
          c: '\nM = np.array([[1.5, 0.5],\n              [0.0, 1.0]])\nprint(M @ np.array([1, 1]))         # where (1, 1) goes\nprint(np.linalg.det(M))              # area scale',
        },
      ],
      codeR: [
        { s: [0, 1, 2], c: 'u <- c(3, 1); v <- c(2, 2)\nsum(u * v)                           # dot product\nsum(u * v) / sqrt(sum(u^2))' },
        { s: [3, 4], c: '\nM <- matrix(c(1.5, 0, 0.5, 1), nrow = 2)\nM %*% c(1, 1)\ndet(M)' },
      ],
      meta: {
        names: [
          { en: 'Vectors', ur: 'Vectors' },
          { en: 'Dot product', ur: 'Dot product' },
          { en: 'Projection', ur: 'Projection' },
          { en: 'A matrix', ur: 'Matrix' },
          { en: 'Determinant', ur: 'Determinant' },
        ],
        tags: [C, T, C, T, R],
        learn: [
          { en: 'Dot product as alignment', ur: 'Dot product bataur ham-aahangi' },
          { en: 'Projection', ur: 'Projection' },
          { en: 'Matrices as transformations', ur: 'Matrices bataur tabdeeli' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          1: {
            en: 'Cosine similarity, used for text and recommendations, is the dot product of the two vectors after scaling each to length 1.',
            ur: 'Cosine similarity, jo text aur recommendations mein use hoti hai, dono vectors ko lambai 1 par la kar un ka dot product hai.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'Which is most affected by one extreme value?', ur: 'Ek intehai value se sab se zyada kaun mutasir hota hai?' },
      options: [
        { en: 'Median', ur: 'Median' },
        { en: 'Mean', ur: 'Mean' },
        { en: 'Mode', ur: 'Mode' },
        { en: 'None of them', ur: 'Koi nahi' },
      ],
      answer: 1,
      why: {
        en: 'The mean adds up every value, so one huge value drags it.',
        ur: 'Mean har value jorta hai, is liye ek bohat bari value usay kheench leti hai.',
      },
    },
    {
      q: { en: 'σ = 20, n = 100. What is the standard error of the mean?', ur: 'σ = 20, n = 100. Mean ka standard error kya hai?' },
      options: [
        { en: '0.2', ur: '0.2' },
        { en: '2', ur: '2' },
        { en: '20', ur: '20' },
        { en: '200', ur: '200' },
      ],
      answer: 1,
      why: { en: '20 ÷ √100 = 20 ÷ 10 = 2.', ur: '20 ÷ √100 = 20 ÷ 10 = 2.' },
    },
    {
      q: {
        en: 'Prior 2%, sensitivity 100%, false positive rate 2%. P(sick | positive)?',
        ur: 'Prior 2%, sensitivity 100%, false positive rate 2%. P(beemar | positive)?',
      },
      options: [
        { en: 'About 2%', ur: 'Taqreeban 2%' },
        { en: 'About 50%', ur: 'Taqreeban 50%' },
        { en: 'About 98%', ur: 'Taqreeban 98%' },
        { en: '100%', ur: '100%' },
      ],
      answer: 1,
      why: {
        en: 'Per 1,000: 20 sick all positive, 980 × 2% ≈ 20 false positives. 20 ÷ 40 ≈ 50%.',
        ur: 'Har 1,000 mein: 20 beemar sab positive, 980 × 2% ≈ 20 ghalat positive. 20 ÷ 40 ≈ 50%.',
      },
    },
    {
      q: { en: 'With α = 0.05, a p-value of 0.01 means we…', ur: 'α = 0.05 ke saath 0.01 ki p-value ka matlab hum…' },
      options: [
        { en: 'reject the null hypothesis', ur: 'null hypothesis rad karte hain' },
        { en: 'accept the null hypothesis as proven', ur: 'null hypothesis ko saabit maan lete hain' },
        { en: 'know the effect is large', ur: 'jaante hain asar bara hai' },
        { en: 'must collect less data', ur: 'kam data jama karna chahiye' },
      ],
      answer: 0,
      why: {
        en: 'p < α: chance is an unlikely explanation, so we reject the null. It says nothing about the effect size.',
        ur: 'p < α: ittefaq ka imkaan kam hai, is liye null rad. Yeh asar ke size ke baare mein kuch nahi kehti.',
      },
    },
    {
      q: { en: 'The determinant of [[2, 0], [0, 3]] is…', ur: '[[2, 0], [0, 3]] ka determinant…' },
      options: [
        { en: '5', ur: '5' },
        { en: '6', ur: '6' },
        { en: '0', ur: '0' },
        { en: '1', ur: '1' },
      ],
      answer: 1,
      why: { en: '2·3 − 0·0 = 6: areas get 6 times bigger.', ur: '2·3 − 0·0 = 6: area 6 guna bara hota hai.' },
    },
  ],
};
