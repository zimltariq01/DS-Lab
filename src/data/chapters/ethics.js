// Chapter 15: Data Ethics, Privacy and Security. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';

export default {
  id: 'ethics',
  num: 15,
  title: { en: 'Data Ethics, Privacy & Security', ur: 'Data Ethics, Privacy aur Security' },
  blurb: {
    en: 'Models can be unfair, “anonymous” data can name people, and passwords leak. See each problem and the tools that fix it.',
    ur: 'Models na-insaaf ho sakte hain, “gumnaam” data logon ke naam bata sakta hai, aur passwords leak hote hain. Har masla aur us ka hal dekhein.',
  },
  diagram: 'ethics',
  takeaways: [
    {
      en: 'One threshold can give two groups very different error rates. Measure **fairness** per group, not just overall accuracy.',
      ur: 'Ek threshold do groups ko bohat mukhtalif error rates de sakta hai. Sirf kul accuracy nahi, har group ki **fairness** naapein.',
    },
    {
      en: 'Removing names is not anonymisation: age + area + gender often point to one person. **k-anonymity** makes every row look like at least k others.',
      ur: 'Naam hataana gumnaami nahi: umar + ilaqa + jins aksar ek shakhs ki taraf ishara karte hain. **k-anonymity** har row ko kam az kam k doosron jaisa banati hai.',
    },
    {
      en: '**Differential privacy** adds calibrated noise so a result barely changes whether or not you are in the data; smaller ε means more privacy and more noise.',
      ur: '**Differential privacy** naapa hua shor milati hai taake nateeja mushkil se badle chahe aap data mein hon ya na hon; chhota ε yaani zyada privacy aur zyada shor.',
    },
    {
      en: 'Store passwords as slow, **salted hashes**, never as plain text or fast unsalted hashes.',
      ur: 'Passwords ko sust, **salted hashes** ki soorat mein rakhein, kabhi plain text ya tez be-salt hashes mein nahi.',
    },
    {
      en: 'Collect only the data you need, keep it only as long as you need it, and give access only to people who need it (**least privilege**).',
      ur: 'Sirf zaroori data jama karein, sirf zaroorat tak rakhein, aur sirf zaroorat walon ko access dein (**least privilege**).',
    },
  ],
  lessons: [
    {
      variant: 'fairness',
      title: { en: 'Bias and unequal error rates', ur: 'Bias aur ghair-barabar error rates' },
      summary: {
        en: 'Same model, same threshold, different mistakes for different groups.',
        ur: 'Wahi model, wahi threshold, mukhtalif groups ke liye mukhtalif ghaltiyan.',
      },
      why: {
        en: 'Banks and fintech apps in Pakistan now score loan applicants with models. If the training data under-represents one group, honest people in that group get rejected more often.',
        ur: 'Pakistan mein banks aur fintech apps ab models se qarz ke umeedwaron ko score karte hain. Agar training data mein ek group kam ho, to us group ke imaandaar log zyada rad hote hain.',
      },
      intro: [
        {
          en: 'A loan model gives each applicant a score; above the threshold means approve. Some applicants would repay (filled dots), some would not (hollow dots).',
          ur: 'Qarz ka model har umeedwar ko score deta hai; threshold se upar yaani manzoor. Kuch wapas karte (bhare dots), kuch nahi (khaali dots).',
        },
        {
          en: 'Group B has thinner records (fewer bank transactions), so its repayers get lower scores. A **false negative** here is a person who would repay but is rejected.',
          ur: 'Group B ke records kam hain (kam bank transactions), is liye us ke wapas karne walon ke score kam aate hain. Yahan **false negative** woh shakhs hai jo wapas karta magar rad hua.',
        },
      ],
      steps: [
        {
          en: 'Scores for 60 made-up applicants in two groups. Filled = would repay.',
          ur: 'Do groups ke 60 farzi umeedwaron ke scores. Bhara = wapas karega.',
        },
        { en: 'One threshold, 0.5, for everyone. It looks neutral.', ur: 'Sab ke liye ek threshold, 0.5. Ghair-janibdar lagta hai.' },
        {
          en: 'Count the repayers rejected: group B’s false negative rate is far higher.',
          ur: 'Rad hue wapas karne walon ko ginein: group B ka false negative rate kahin zyada.',
        },
        {
          en: '**Equal opportunity**: choose a threshold per group so both reject the same share of repayers.',
          ur: '**Equal opportunity**: har group ka alag threshold taake dono wapas karne walon ka barabar hissa rad karein.',
        },
        {
          en: 'Fairness has trade-offs: different definitions (equal approval, equal errors) cannot all hold at once. Choose and explain.',
          ur: 'Fairness ke samjhote hain: mukhtalif tareefen (barabar manzoori, barabar ghaltiyan) sab ek saath poori nahi hotin. Chunein aur wazahat karein.',
        },
      ],
      question: {
        q: {
          en: 'Group A: 2 of 20 repayers rejected. Group B: 8 of 20 repayers rejected. False negative rates?',
          ur: 'Group A: 20 mein se 2 wapas karne wale rad. Group B: 20 mein se 8. False negative rates?',
        },
        options: [
          { en: '10% and 40%', ur: '10% aur 40%' },
          { en: '2% and 8%', ur: '2% aur 8%' },
          { en: '20% and 20%', ur: '20% aur 20%' },
          { en: '90% and 60%', ur: '90% aur 60%' },
        ],
        answer: 0,
        why: {
          en: 'FNR = rejected repayers ÷ all repayers: 2/20 = 10%, 8/20 = 40%.',
          ur: 'FNR = rad hue wapas karne wale ÷ tamaam wapas karne wale: 2/20 = 10%, 8/20 = 40%.',
        },
      },
      code: [
        { s: [0, 1], c: 'df["approved"] = df["score"] >= 0.5' },
        { s: [2], c: '\nrepay = df[df["repays"] == 1]\nfnr = 1 - repay.groupby("group")["approved"].mean()' },
        {
          s: [3, 4],
          c: '\n# fairlearn checks many metrics at once\nfrom fairlearn.metrics import MetricFrame, false_negative_rate\nMetricFrame(metrics=false_negative_rate, y_true=y, y_pred=pred, sensitive_features=g)',
        },
      ],
      codeR: [{ s: [0, 1, 2], c: 'library(dplyr)\ndf |> filter(repays == 1) |> group_by(group) |> summarise(fnr = mean(score < 0.5))' }],
      meta: {
        names: [
          { en: 'Two groups', ur: 'Do groups' },
          { en: 'One threshold', ur: 'Ek threshold' },
          { en: 'Unequal errors', ur: 'Ghair-barabar ghaltiyan' },
          { en: 'Per-group thresholds', ur: 'Har group ka threshold' },
          { en: 'Trade-offs', ur: 'Samjhote' },
        ],
        tags: [C, T, PR, S, R],
        learn: [
          { en: 'Error rates per group', ur: 'Har group ke error rates' },
          { en: 'Equal opportunity', ur: 'Equal opportunity' },
          { en: 'No free fairness', ur: 'Muft fairness nahi' },
        ],
        learnAt: [2, 3, 4],
        tips: {
          2: {
            en: 'Removing the group column does not fix this: other columns (area, phone model) can act as **proxies** for it.',
            ur: 'Group ka column hataana isay theek nahi karta: doosre columns (ilaqa, phone model) us ke **proxy** ban sakte hain.',
          },
        },
      },
    },
    {
      variant: 'kanon',
      title: { en: 'Anonymisation and k-anonymity', ur: 'Gumnaami aur k-anonymity' },
      summary: { en: 'Why deleting names is not enough.', ur: 'Naam mitaana kaafi kyun nahi.' },
      why: {
        en: 'Hospitals and universities share data for research. A famous study found 87% of Americans could be identified by ZIP code, birth date and sex alone.',
        ur: 'Hospitals aur universities tehqeeq ke liye data share karte hain. Ek mashhoor tehqeeq ke mutabiq 87% Americans sirf ZIP code, tareekh-e-paidaish aur jins se pehchane ja sakte the.',
      },
      intro: [
        {
          en: 'Columns like age, area and gender are **quasi-identifiers**: harmless alone, identifying together. Someone who knows their neighbour’s age and sector can find her row.',
          ur: 'Umar, ilaqa aur jins jaise columns **quasi-identifiers** hain: akele be-zarar, saath mil kar pehchaan. Jo apni parosan ki umar aur sector jaanta ho woh us ki row dhoond sakta hai.',
        },
        {
          en: 'A table is **k-anonymous** if every combination of quasi-identifiers appears at least k times. We get there by **generalising** (exact age → age band) or suppressing.',
          ur: 'Table **k-anonymous** hai agar quasi-identifiers ka har combination kam az kam k dafa aaye. Wahan **generalise** kar ke pohanchte hain (theek umar → umar ka band) ya chhupa kar.',
        },
      ],
      steps: [
        { en: 'A made-up clinic table: name, age, sector, gender, diagnosis.', ur: 'Ek farzi clinic ka table: naam, umar, sector, jins, tashkhees.' },
        {
          en: 'Delete the names. But every row is still unique: k = 1. Knowing “34, G-9/2, F” finds one row.',
          ur: 'Naam mita dein. Magar har row ab bhi munfarid: k = 1. “34, G-9/2, F” jaan kar ek row mil jaati hai.',
        },
        { en: 'Generalise age into 10-year bands. Groups start to form.', ur: 'Umar ko 10 saal ke bands mein badlein. Groups banne lagte hain.' },
        {
          en: 'Generalise sector G-9/2 → G-9. Now every group has at least 3 rows: k = 3.',
          ur: 'Sector G-9/2 → G-9. Ab har group mein kam az kam 3 rows: k = 3.',
        },
        {
          en: 'Check the diagnoses too: if a whole group shares one diagnosis, it still leaks (**l-diversity**).',
          ur: 'Tashkhees bhi dekhein: agar poore group ki ek hi tashkhees ho to phir bhi leak hai (**l-diversity**).',
        },
      ],
      question: {
        q: {
          en: 'In a 3-anonymous table, any combination of quasi-identifiers matches…',
          ur: '3-anonymous table mein quasi-identifiers ka koi bhi combination milta hai…',
        },
        options: [
          { en: 'exactly one row', ur: 'theek ek row se' },
          { en: 'at least 3 rows', ur: 'kam az kam 3 rows se' },
          { en: 'at most 3 rows', ur: 'zyada se zyada 3 rows se' },
          { en: 'no rows', ur: 'kisi row se nahi' },
        ],
        answer: 1,
        why: {
          en: 'k-anonymity means each person hides in a crowd of at least k.',
          ur: 'k-anonymity ka matlab har shakhs kam az kam k ki bheer mein chhupa hai.',
        },
      },
      code: [
        { s: [0, 1], c: 'qi = ["age", "sector", "gender"]\ndf = df.drop(columns="name")\nk = df.groupby(qi).size().min()       # 1: still identifiable' },
        {
          s: [2, 3],
          c: '\ndf["age"] = (df["age"] // 10 * 10).astype(str) + "s"\ndf["sector"] = df["sector"].str.split("/").str[0]\nk = df.groupby(qi).size().min()       # 3',
        },
        { s: [4], c: '\nl = df.groupby(qi)["diagnosis"].nunique().min()   # l-diversity' },
      ],
      codeR: [
        {
          s: [0, 1, 2, 3],
          c: 'library(dplyr)\ndf |> mutate(age = paste0(age %/% 10 * 10, "s"), sector = sub("/.*", "", sector)) |>\n  count(age, sector, gender) |> summarise(k = min(n))',
        },
      ],
      meta: {
        names: [
          { en: 'Raw table', ur: 'Asal table' },
          { en: 'Names removed', ur: 'Naam hataaye' },
          { en: 'Age bands', ur: 'Umar ke bands' },
          { en: 'Coarser area', ur: 'Mota ilaqa' },
          { en: 'Diversity', ur: 'Diversity' },
        ],
        tags: [C, PR, T, S, R],
        learn: [
          { en: 'Quasi-identifiers', ur: 'Quasi-identifiers' },
          { en: 'Computing k', ur: 'k nikalna' },
          { en: 'Why l-diversity', ur: 'l-diversity kyun' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          3: {
            en: 'Every generalisation costs detail. Researchers lose the exact age; the trick is to generalise only as much as k requires.',
            ur: 'Har generalisation tafseel kam karti hai. Researchers theek umar kho dete hain; kamaal yeh hai ke sirf utna generalise karein jitna k maange.',
          },
        },
      },
    },
    {
      variant: 'dp',
      title: { en: 'Differential privacy', ur: 'Differential privacy' },
      summary: { en: 'Add just enough noise that no single person changes the answer.', ur: 'Utna shor milayein ke koi akela shakhs jawab na badal sake.' },
      why: {
        en: 'The US Census, Apple and Google publish statistics with differential privacy. It is the strongest privacy promise we can make while still sharing numbers.',
        ur: 'US Census, Apple aur Google differential privacy ke saath statistics shaya karte hain. Numbers share karte hue yeh privacy ka sab se mazboot waada hai.',
      },
      intro: [
        {
          en: 'A **differencing attack**: ask “how many students failed?” (12), then “how many failed, not counting Ali?” (11). Ali failed. Exact answers leak individuals.',
          ur: '**Differencing attack**: poochein “kitne students fail hue?” (12), phir “Ali ke ilawa kitne fail?” (11). Ali fail hua. Theek jawab afraad ko leak karte hain.',
        },
        {
          en: 'The **Laplace mechanism** adds random noise with scale 1/ε to a count. With and without Ali, the answers look almost the same: their probabilities differ by at most a factor e^ε.',
          ur: '**Laplace mechanism** count mein 1/ε scale ka random shor milata hai. Ali ke saath aur baghair jawab taqreeban ek jaise lagte hain: un ke imkaanaat zyada se zyada e^ε guna mukhtalif.',
        },
      ],
      steps: [
        {
          en: 'True answer: 12 students failed. With Ali removed: 11. An exact count reveals Ali.',
          ur: 'Asal jawab: 12 students fail. Ali ke baghair: 11. Theek count Ali ko zahir karta hai.',
        },
        {
          en: 'Add Laplace noise with ε = 1 and ask 2,000 times: a spread of answers around 12.',
          ur: 'ε = 1 ka Laplace shor milayein aur 2,000 dafa poochein: 12 ke ird gird jawab phaile hue.',
        },
        {
          en: 'Do the same without Ali: the two histograms overlap heavily. One answer cannot tell you which world you are in.',
          ur: 'Ali ke baghair yahi karein: dono histograms kaafi had tak ek doosre par. Ek jawab se pata nahi chalta aap kis duniya mein hain.',
        },
        { en: 'Smaller ε (more privacy): wider noise, more overlap, less accuracy.', ur: 'Chhota ε (zyada privacy): chaura shor, zyada overlap, kam durusti.' },
        {
          en: 'Larger ε: sharp answers but the worlds separate. Choosing ε is a policy decision.',
          ur: 'Bara ε: tez jawab magar duniyaen alag. ε chunna policy ka faisla hai.',
        },
      ],
      question: {
        q: { en: 'Halving ε in the Laplace mechanism makes the noise…', ur: 'Laplace mechanism mein ε aadha karne se shor…' },
        options: [
          { en: 'half as wide', ur: 'aadha chaura' },
          { en: 'twice as wide', ur: 'do guna chaura' },
          { en: 'disappear', ur: 'khatam' },
          { en: 'unchanged', ur: 'wahi' },
        ],
        answer: 1,
        why: { en: 'The scale is 1/ε: smaller ε, bigger noise, more privacy.', ur: 'Scale 1/ε hai: chhota ε, bara shor, zyada privacy.' },
      },
      code: [
        { s: [0], c: 'true_count = (df["result"] == "fail").sum()    # 12' },
        { s: [1, 2], c: '\nimport numpy as np\neps = 1.0\nnoisy = true_count + np.random.laplace(0, 1 / eps)' },
        { s: [3, 4], c: '\nfor eps in (0.1, 0.5, 1, 5):\n    print(eps, np.mean(np.abs(np.random.laplace(0, 1 / eps, 10_000))))   # ≈ 1/eps' },
      ],
      codeR: [
        {
          s: [1, 2, 3, 4],
          c: 'rlaplace <- function(n, b) { u <- runif(n, -0.5, 0.5); -b * sign(u) * log(1 - 2 * abs(u)) }\nnoisy <- 12 + rlaplace(1, 1 / eps)',
        },
      ],
      meta: {
        names: [
          { en: 'Differencing attack', ur: 'Differencing attack' },
          { en: 'Add noise', ur: 'Shor milayein' },
          { en: 'Two worlds', ur: 'Do duniyaen' },
          { en: 'Small ε', ur: 'Chhota ε' },
          { en: 'Large ε', ur: 'Bara ε' },
        ],
        tags: [PR, S, C, T, R],
        learn: [
          { en: 'Why exact counts leak', ur: 'Theek counts leak kyun' },
          { en: 'The Laplace mechanism', ur: 'Laplace mechanism' },
          { en: 'The ε trade-off', ur: 'ε ka samjhota' },
        ],
        learnAt: [0, 1, 3],
        tips: {
          4: {
            en: 'Every extra question spends privacy: answering k queries with ε each costs about k·ε in total (the **privacy budget**).',
            ur: 'Har izaafi sawal privacy kharch karta hai: har ek ε wale k sawal kul taqreeban k·ε kharch karte hain (**privacy budget**).',
          },
        },
      },
    },
    {
      variant: 'hashing',
      title: { en: 'Passwords: hashing and salting', ur: 'Passwords: hashing aur salting' },
      summary: { en: 'What a database should store, and why it must be slow.', ur: 'Database ko kya rakhna chahiye, aur sust kyun hona chahiye.' },
      why: {
        en: 'Data breaches are reported in the news almost every month. When a database leaks, good hashing decides whether users lose one account or every account where they reused that password.',
        ur: 'Data breaches ki khabrein taqreeban har mahine aati hain. Jab database leak ho, achhi hashing tay karti hai ke users ek account khoyein ya har woh account jahan wahi password dohraaya.',
      },
      intro: [
        {
          en: 'A **hash** is a one-way function: easy to compute from the password, practically impossible to reverse. The site stores the hash and compares hashes at login.',
          ur: '**Hash** ek-taraf function hai: password se banana aasaan, ulta karna amalan na-mumkin. Site hash rakhti hai aur login par hashes milati hai.',
        },
        {
          en: 'Attackers precompute hashes of common passwords (a **rainbow table**). A random **salt** per user, mixed in before hashing, makes those tables useless. Slow hashes (bcrypt, Argon2) make guessing expensive.',
          ur: 'Hamla awar aam passwords ke hashes pehle se bana lete hain (**rainbow table**). Har user ka random **salt**, hashing se pehle mila kar, in tables ko bekaar kar deta hai. Sust hashes (bcrypt, Argon2) andaaze mehnge kar dete hain.',
        },
      ],
      steps: [
        {
          en: 'A users table storing plain-text passwords. One leak exposes them all.',
          ur: 'Users table jo passwords plain text mein rakhta hai. Ek leak sab zahir kar deta hai.',
        },
        {
          en: 'Store a hash instead. (This demo uses a tiny toy hash; real systems use Argon2 or bcrypt.)',
          ur: 'Is ki jagah hash rakhein. (Yeh demo chhota khilona hash istemaal karta hai; asal systems Argon2 ya bcrypt.)',
        },
        {
          en: 'Problem: same password → same hash. A rainbow table of common passwords cracks two users instantly.',
          ur: 'Masla: wahi password → wahi hash. Aam passwords ki rainbow table do users foran tor deti hai.',
        },
        {
          en: 'Add a random salt per user: identical passwords now get different hashes, and the table finds nothing.',
          ur: 'Har user ka random salt: ek jaise passwords ke ab mukhtalif hashes, aur table ko kuch nahi milta.',
        },
        {
          en: 'Make each guess slow: a fast hash allows billions of guesses per second, bcrypt only thousands.',
          ur: 'Har andaaza sust banayein: tez hash har second arbon andaaze deta hai, bcrypt sirf hazaaron.',
        },
      ],
      question: {
        q: {
          en: 'Two users pick the same password. With per-user salts, their stored hashes are…',
          ur: 'Do users ek hi password chunte hain. Har user ke salt ke saath un ke hashes…',
        },
        options: [
          { en: 'identical', ur: 'ek jaise' },
          { en: 'different', ur: 'mukhtalif' },
          { en: 'empty', ur: 'khaali' },
          { en: 'the password itself', ur: 'khud password' },
        ],
        answer: 1,
        why: {
          en: 'hash(salt₁ + pw) ≠ hash(salt₂ + pw), so nobody can tell they share a password.',
          ur: 'hash(salt₁ + pw) ≠ hash(salt₂ + pw), is liye koi nahi bata sakta ke password ek hai.',
        },
      },
      code: [
        { s: [0, 1, 2], c: 'import hashlib\nhashlib.sha256(b"pakistan123").hexdigest()   # fast: fine for files, bad for passwords' },
        { s: [3], c: '\nimport os\nsalt = os.urandom(16)\nhashlib.sha256(salt + b"pakistan123").hexdigest()' },
        {
          s: [4],
          c: '\nimport bcrypt                                # slow, salted, built for passwords\nh = bcrypt.hashpw(b"pakistan123", bcrypt.gensalt(rounds=12))\nbcrypt.checkpw(b"pakistan123", h)          # True',
        },
      ],
      codeR: [
        { s: [0, 1, 2, 3], c: 'library(digest)\ndigest(paste0(salt, "pakistan123"), algo = "sha256", serialize = FALSE)' },
        { s: [4], c: '\nlibrary(bcrypt)\nh <- hashpw("pakistan123")\ncheckpw("pakistan123", h)' },
      ],
      meta: {
        names: [
          { en: 'Plain text', ur: 'Plain text' },
          { en: 'Hash it', ur: 'Hash karein' },
          { en: 'Rainbow table', ur: 'Rainbow table' },
          { en: 'Salt', ur: 'Salt' },
          { en: 'Slow hashing', ur: 'Sust hashing' },
        ],
        tags: [PR, T, PR, S, R],
        learn: [
          { en: 'What a hash is', ur: 'Hash kya hai' },
          { en: 'Why salts matter', ur: 'Salt kyun zaroori' },
          { en: 'Why slow is good', ur: 'Sust achha kyun' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          4: {
            en: 'Hashing protects stored passwords; encryption protects data you need to read back. Use HTTPS in transit and least-privilege access to the database too.',
            ur: 'Hashing rakhe passwords bachati hai; encryption us data ko jo wapas parhna ho. Raaste mein HTTPS aur database tak least-privilege access bhi rakhein.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'A model has 90% accuracy overall. Is it fair?', ur: 'Model ki kul accuracy 90% hai. Kya yeh munsif hai?' },
      options: [
        { en: 'Yes, 90% is high', ur: 'Haan, 90% zyada hai' },
        { en: 'Cannot tell without error rates per group', ur: 'Har group ke error rates ke baghair nahi keh sakte' },
        { en: 'No, never', ur: 'Nahi, kabhi nahi' },
        { en: 'Only if it uses deep learning', ur: 'Sirf agar deep learning ho' },
      ],
      answer: 1,
      why: { en: 'Overall accuracy can hide a group with much higher errors.', ur: 'Kul accuracy ek group ki kahin zyada ghaltiyan chhupa sakti hai.' },
    },
    {
      q: { en: 'Which column is a quasi-identifier?', ur: 'Kaun sa column quasi-identifier hai?' },
      options: [
        { en: 'Diagnosis', ur: 'Tashkhees' },
        { en: 'Date of birth', ur: 'Tareekh-e-paidaish' },
        { en: 'Random row id', ur: 'Random row id' },
        { en: 'Blood test value', ur: 'Khoon ke test ki value' },
      ],
      answer: 1,
      why: {
        en: 'Birth date combined with area and gender narrows to very few people.',
        ur: 'Tareekh-e-paidaish ilaqe aur jins ke saath bohat kam logon tak le aati hai.',
      },
    },
    {
      q: { en: 'Laplace noise with ε = 0.5 on a count has a typical size of about…', ur: 'Count par ε = 0.5 wale Laplace shor ka aam size taqreeban…' },
      options: [
        { en: '0.5', ur: '0.5' },
        { en: '2', ur: '2' },
        { en: '50', ur: '50' },
        { en: '0', ur: '0' },
      ],
      answer: 1,
      why: { en: 'Mean absolute noise = 1/ε = 2.', ur: 'Average mutlaq shor = 1/ε = 2.' },
    },
    {
      q: { en: 'Why should password hashing be slow?', ur: 'Password hashing sust kyun honi chahiye?' },
      options: [
        { en: 'To save electricity', ur: 'Bijli bachane ke liye' },
        {
          en: 'So an attacker with a leaked database can try far fewer guesses per second',
          ur: 'Taake leak database wala hamla awar har second kahin kam andaaze laga sake',
        },
        { en: 'So users wait less', ur: 'Taake users kam intezaar karein' },
        { en: 'It does not matter', ur: 'Koi farq nahi' },
      ],
      answer: 1,
      why: {
        en: 'A login checks one password; an attacker tries billions. Slowness hurts only the attacker.',
        ur: 'Login ek password check karta hai; hamla awar arbon. Susti sirf hamla awar ko nuqsan deti hai.',
      },
    },
    {
      q: { en: '“Least privilege” means…', ur: '“Least privilege” ka matlab…' },
      options: [
        { en: 'Everyone gets admin access', ur: 'Sab ko admin access' },
        { en: 'Each person or service gets only the access its job needs', ur: 'Har shakhs ya service ko sirf utna access jitna kaam ko chahiye' },
        { en: 'No one can read the data', ur: 'Koi data nahi parh sakta' },
        { en: 'Passwords are shorter', ur: 'Passwords chhote' },
      ],
      answer: 1,
      why: { en: 'It limits the damage when any one account is compromised.', ur: 'Yeh kisi ek account ke tootne par nuqsan ko mehdood rakhta hai.' },
    },
  ],
};
