// Common Mistakes gallery: 3 per chapter. Each has a live demo in
// src/challenges/Mistakes.jsx (same id) that can be flipped between the mistake and the fix.

import { MISTAKES_V5 } from './mistakesV5.js';

const MISTAKES_V4 = {
  regression: [
    {
      id: 'extrapolate',
      title: { en: 'Predicting far outside the data', ur: 'Data se bohat bahar predict karna' },
      what: {
        en: 'The cricket line was fitted on innings of 8 to 62 balls. Stretch it to 0 balls and it predicts **negative runs**.',
        ur: 'Cricket ki line 8 se 62 balls wali innings par fit hui. Isay 0 balls tak khenchein to yeh **manfi runs** batati hai.',
      },
      fix: {
        en: 'Only trust predictions inside the range of x you trained on.',
        ur: 'Sirf usi x range ke andar predictions par bharosa karein jis par training hui.',
      },
    },
    {
      id: 'curve-line',
      title: { en: 'A straight line through a curve', ur: 'Curve par seedhi line' },
      what: {
        en: 'Lahore AQI by month is U-shaped: bad in winter, better in summer. A straight line misses the pattern and R² is near 0.',
        ur: 'Lahore ka AQI mahine ke hisaab se U jaisa hai: sardi mein bura, garmi mein behtar. Seedhi line pattern miss karti hai aur R² taqreeban 0 hai.',
      },
      fix: {
        en: 'Plot first; if the cloud bends, add a curved term (x²) or use a better feature.',
        ur: 'Pehle plot karein; agar badal mura hua ho to curve wala term (x²) jorein ya behtar feature lein.',
      },
    },
    {
      id: 'no-intercept',
      title: { en: 'Forcing the line through zero', ur: 'Line ko zabardasti zero se guzaarna' },
      what: {
        en: 'Setting the intercept to 0 (fit_intercept=False) forces AQI = m × temperature. The line cannot go down from a high start, so the error is huge.',
        ur: 'Intercept ko 0 karne (fit_intercept=False) se AQI = m × temperature ban jaata hai. Line oonchi shuruat se neeche nahi aa sakti, is liye error bohat bara hai.',
      },
      fix: {
        en: 'Keep the intercept unless you are sure y must be 0 when x is 0.',
        ur: 'Intercept rakhein, jab tak yaqeen na ho ke x = 0 par y lazmi 0 hoga.',
      },
    },
  ],
  clustering: [
    {
      id: 'no-scaling',
      title: { en: 'Forgetting to scale features', ur: 'Features ko scale karna bhool jana' },
      what: {
        en: 'One feature is in rupees (thousands), the other in marla (single digits). Distances only see the rupees, so K-Means cuts the data into flat bands.',
        ur: 'Ek feature rupay (hazaaron) mein, doosra marla (ikaaiyon) mein. Faasle sirf rupay dekhte hain, is liye K-Means data ko patli pattiyon mein kaat deta hai.',
      },
      fix: { en: 'Standardise every feature (mean 0, sd 1) before clustering.', ur: 'Clustering se pehle har feature ko standardise karein (mean 0, sd 1).' },
    },
    {
      id: 'one-run',
      title: { en: 'Trusting a single run', ur: 'Ek hi run par bharosa' },
      what: {
        en: 'With an unlucky random start, K-Means merges two groups and splits another. It still says “converged”.',
        ur: 'Bad-qismat random start se K-Means do groups mila deta hai aur ek ko tor deta hai. Phir bhi “converged” kehta hai.',
      },
      fix: { en: 'Run it several times (n_init=10) and keep the lowest inertia.', ur: 'Kai baar chalayein (n_init=10) aur sab se kam inertia wala rakhein.' },
    },
    {
      id: 'k-by-inertia',
      title: { en: 'Picking K with the lowest inertia', ur: 'Sab se kam inertia se K chunna' },
      what: {
        en: 'Inertia keeps falling as K grows, so “lowest inertia” always picks the biggest K and chops real groups into pieces.',
        ur: 'K barhne par inertia girta rehta hai, is liye “sab se kam inertia” hamesha sab se bara K chunta hai aur asal groups ke tukre kar deta hai.',
      },
      fix: { en: 'Pick K at the elbow, or with the silhouette score.', ur: 'K ko elbow par chunein, ya silhouette score se.' },
    },
  ],
  'neural-network': [
    {
      id: 'lr-high',
      title: { en: 'Learning rate far too high', ur: 'Learning rate bohat zyada' },
      what: {
        en: 'Each step overshoots the valley, so the loss jumps around instead of falling.',
        ur: 'Har qadam waadi se aage nikal jaata hai, is liye loss girne ke bajaye uchhalta hai.',
      },
      fix: {
        en: 'Start around 0.01 to 1, and lower it if the loss curve zig-zags or rises.',
        ur: '0.01 se 1 ke qareeb se shuru karein, aur loss curve tehrha ho ya barhe to kam karein.',
      },
    },
    {
      id: 'no-normalise',
      title: { en: 'Feeding raw, huge inputs', ur: 'Kachay, bohat bare inputs dena' },
      what: {
        en: 'Inputs around ±100 push every tanh neuron to ±1, where its slope is zero. The gradients vanish and the network stops learning.',
        ur: '±100 ke inputs har tanh neuron ko ±1 par dhakel dete hain, jahan slope zero hai. Gradients ghaib ho jaate hain aur network seekhna band kar deta hai.',
      },
      fix: { en: 'Scale inputs to roughly −1 to 1 before training.', ur: 'Training se pehle inputs ko taqreeban −1 se 1 tak scale karein.' },
    },
    {
      id: 'zero-init',
      title: { en: 'Starting every weight at zero', ur: 'Har weight zero se shuru karna' },
      what: {
        en: 'If all weights start equal, every hidden neuron gets the same gradient and stays identical. Here they are all zero, so nothing moves at all.',
        ur: 'Agar saare weights barabar shuru hon to har hidden neuron ko wahi gradient milta hai aur woh ek jaise rehte hain. Yahan sab zero hain, is liye kuch bhi nahi hilta.',
      },
      fix: { en: 'Initialise weights with small random numbers.', ur: 'Weights ko chhote random numbers se shuru karein.' },
    },
  ],
  'big-o': [
    {
      id: 'hidden-loop',
      title: { en: 'A loop hidden inside “in”', ur: '“in” ke andar chhupa loop' },
      what: {
        en: '`if x in my_list` walks the whole list. Inside another loop that is n × n steps, even though you only wrote one loop.',
        ur: '`if x in my_list` poori list chalta hai. Doosre loop ke andar yeh n × n steps hain, chahe aap ne ek hi loop likha.',
      },
      fix: { en: 'Turn the list into a set first: `x in my_set` is O(1).', ur: 'Pehle list ko set bana lein: `x in my_set` O(1) hai.' },
    },
    {
      id: 'small-test',
      title: { en: 'Testing only on tiny inputs', ur: 'Sirf chhote inputs par test karna' },
      what: {
        en: 'With 100 rows, O(n) and O(n²) both finish instantly, so the slow code looks fine until real data arrives.',
        ur: '100 rows par O(n) aur O(n²) dono foran khatam hote hain, is liye slow code tab tak theek lagta hai jab tak asal data na aaye.',
      },
      fix: {
        en: 'Time your code at 10× and 100× the size, and check the growth.',
        ur: 'Code ko 10 guna aur 100 guna size par time karein, aur growth dekhein.',
      },
    },
    {
      id: 'sort-in-loop',
      title: { en: 'Sorting inside a loop', ur: 'Loop ke andar sorting' },
      what: {
        en: 'Sorting the list again on every pass costs n × n log n. Most of that work repeats.',
        ur: 'Har chakkar mein list dobara sort karna n × n log n ka padta hai. Zyada tar kaam dohraaya jaata hai.',
      },
      fix: { en: 'Sort once before the loop (or keep a heap).', ur: 'Loop se pehle ek dafa sort karein (ya heap rakhein).' },
    },
  ],
  classification: [
    {
      id: 'knn-no-scale',
      title: { en: 'k-NN without scaling', ur: 'Scaling ke baghair k-NN' },
      what: {
        en: 'Attendance runs from 40 to 100 but study hours only 0 to 8, so distances are nearly all attendance. The map becomes flat bands.',
        ur: 'Haazri 40 se 100 tak hai magar parhai ke ghantay sirf 0 se 8, is liye faasle taqreeban sirf haazri hain. Naqsha patli pattiyan ban jaata hai.',
      },
      fix: {
        en: 'Scale every feature to the same range before measuring distance.',
        ur: 'Faasla naapne se pehle har feature ko ek jaisi range par scale karein.',
      },
    },
    {
      id: 'even-k',
      title: { en: 'An even k with two classes', ur: 'Do classes ke saath even k' },
      what: {
        en: 'With k = 4 the vote can end 2–2. Grey cells are ties, decided by a tie-break rule instead of the data.',
        ur: 'k = 4 par vote 2–2 par khatam ho sakta hai. Grey khane barabari hain, jinka faisla data ke bajaye tie-break usool karta hai.',
      },
      fix: { en: 'Use an odd k for two classes.', ur: 'Do classes ke liye odd k use karein.' },
    },
    {
      id: 'line-for-classes',
      title: { en: 'Linear regression for pass/fail', ur: 'Pass/fail ke liye linear regression' },
      what: {
        en: 'A straight line predicts values above 1 and below 0, which cannot be probabilities.',
        ur: 'Seedhi line 1 se upar aur 0 se neeche values batati hai, jo probabilities nahi ho saktin.',
      },
      fix: {
        en: 'Use logistic regression: the sigmoid keeps outputs between 0 and 1.',
        ur: 'Logistic regression use karein: sigmoid output ko 0 aur 1 ke darmiyan rakhta hai.',
      },
    },
  ],
  evaluation: [
    {
      id: 'test-on-train',
      title: { en: 'Testing on the training data', ur: 'Training data par hi test karna' },
      what: {
        en: 'A degree-9 curve looks perfect on the points it memorised. On unseen months it is wildly wrong.',
        ur: 'Degree 9 ka curve un points par perfect lagta hai jo usne rat liye. Na-dekhe mahinon par bohat ghalat hai.',
      },
      fix: { en: 'Always report the error on a held-out test set.', ur: 'Hamesha alag rakhe gaye test set ka error batayein.' },
    },
    {
      id: 'peeking',
      title: { en: 'Choosing the model on the test set', ur: 'Test set par model chunna' },
      what: {
        en: 'Try 30 random coin-flip “models” and keep the best on the test set. It looks clever, but on new students it is back to a coin flip.',
        ur: '30 random sikka uchhaal “models” try karein aur test set par behtareen rakhein. Hoshiyaar lagta hai, magar naye students par phir sikka uchhaal.',
      },
      fix: {
        en: 'Choose on a validation set; touch the test set once, at the end.',
        ur: 'Validation set par chunein; test set ko sirf aakhir mein ek baar chhuein.',
      },
    },
    {
      id: 'one-split',
      title: { en: 'Trusting one lucky split', ur: 'Ek khushqismat split par bharosa' },
      what: {
        en: 'With 26 students, test accuracy swings from about 63% to 100% depending only on which students land in the test set.',
        ur: '26 students ke saath test accuracy taqreeban 63% se 100% tak jhoolti hai, sirf is par ke kaun se students test set mein aaye.',
      },
      fix: { en: 'Use cross-validation and report the average and spread.', ur: 'Cross-validation use karein aur average aur phailao batayein.' },
    },
  ],
};

export const MISTAKES = { ...MISTAKES_V4, ...MISTAKES_V5 };
