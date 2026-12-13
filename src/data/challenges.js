// Break It challenges: make the algorithm fail on purpose, then learn why.
// The interactive part of each one lives in src/challenges/BreakIt.jsx (same id).

import { BREAK_IT_V5 } from './challengesV5.js';

const BREAK_IT_V4 = [
  {
    id: 'flip-slope',
    chapter: 'regression',
    title: { en: 'Flip the trend', ur: 'Trend ulat dein' },
    goal: {
      en: 'Drag house points until the best-fit line slopes **downhill** (slope below 0).',
      ur: 'Ghar ke points ko drag karein jab tak best-fit line **neeche ki taraf** na jhuke (slope 0 se kam).',
    },
    explain: {
      en: 'Least squares has no opinion of its own: it simply follows the data. A handful of wrong or unusual rows can reverse a trend, which is why analysts plot and check data before trusting a fitted line.',
      ur: 'Least squares ki apni koi raye nahi: yeh bas data ke peechay chalta hai. Chand ghalat ya ajeeb rows trend ko ulta kar sakti hain, isi liye analysts line par bharosa karne se pehle data plot kar ke check karte hain.',
    },
  },
  {
    id: 'one-point',
    chapter: 'regression',
    title: { en: 'One point to ruin it', ur: 'Ek point se sab kharab' },
    goal: {
      en: 'Click to place **one** extra innings so that R² drops below **0.5**.',
      ur: '**Ek** extra innings click kar ke rakhein taake R² **0.5** se neeche gir jaye.',
    },
    explain: {
      en: 'Squaring errors makes least squares very sensitive to points far from the rest. A single strange innings dragged a near-perfect R² down, so always look for outliers before reporting a fit.',
      ur: 'Errors ka square lene se least squares door ke points ke liye bohat hassas ho jaata hai. Ek ajeeb innings ne taqreeban perfect R² ko neeche kheench liya, is liye fit report karne se pehle outliers zaroor dekhein.',
    },
  },
  {
    id: 'bad-start',
    chapter: 'clustering',
    title: { en: 'A terrible start', ur: 'Bohat bura aaghaz' },
    goal: {
      en: 'Drag the 3 starting centroids, press Run, and make K-Means finish with inertia at least **30% worse** than the best.',
      ur: '3 shuruati centroids drag karein, Run dabayein, aur K-Means ko best se kam az kam **30% bura** inertia par khatam karwayein.',
    },
    explain: {
      en: 'K-Means always converges, but only to a local answer that depends on where it starts. Real libraries use smart starts (k-means++) and run many times (n_init), keeping the best.',
      ur: 'K-Means hamesha converge karta hai, magar sirf ek maqami jawab par jo shuruat par munhasir hai. Asal libraries aqalmand shuruat (k-means++) use karti hain aur kai baar chala kar behtareen rakhti hain (n_init).',
    },
  },
  {
    id: 'k-trap',
    chapter: 'clustering',
    title: { en: 'The inertia trap', ur: 'Inertia ka jaal' },
    goal: { en: 'Push inertia below **20**. Any K is allowed.', ur: 'Inertia ko **20** se neeche layein. Koi bhi K chalega.' },
    explain: {
      en: 'Inertia always falls as K grows: with one cluster per point it would be zero. Lower inertia is not better clustering. Look for the elbow, or use a score like silhouette that punishes extra clusters.',
      ur: 'K barhne par inertia hamesha girta hai: har point ka apna cluster ho to zero. Kam inertia behtar clustering nahi. Elbow dekhein, ya silhouette jaisa score use karein jo faaltu clusters ki saza deta hai.',
    },
  },
  {
    id: 'explode-lr',
    chapter: 'neural-network',
    title: { en: 'Explode the training', ur: 'Training ko barbaad karein' },
    goal: {
      en: 'Choose a learning rate so that after training the loss is **higher** than when it started.',
      ur: 'Aisa learning rate chunein ke training ke baad loss shuru se **zyada** ho.',
    },
    explain: {
      en: 'Gradient descent assumes small steps. With a huge learning rate each step overshoots the valley and lands higher up the other side, so the loss bounces or blows up. Lower it, or use an optimiser like Adam.',
      ur: 'Gradient descent chhote qadam maan kar chalta hai. Bohat bare learning rate se har qadam waadi se aage nikal kar doosri taraf upar ja girta hai, is liye loss uchhalta ya phat jaata hai. Isay kam karein, ya Adam jaisa optimiser use karein.',
    },
  },
  {
    id: 'one-neuron',
    chapter: 'neural-network',
    title: { en: 'Not enough brain', ur: 'Dimagh kam par gaya' },
    goal: {
      en: 'Train the network so it gets **no better than 60%** accuracy on the four-corner data.',
      ur: 'Network ko aise train karein ke chaar konon wale data par accuracy **60% se zyada na ho**.',
    },
    explain: {
      en: 'One tanh neuron can only draw one straight split, and the XOR pattern needs at least two. Capacity matters: too few hidden neurons underfit no matter how long you train.',
      ur: 'Ek tanh neuron sirf ek seedhi taqseem kheench sakta hai, aur XOR pattern ko kam az kam do chahiye. Capacity ahem hai: bohat kam hidden neurons kitni bhi der train karein, underfit karte hain.',
    },
  },
  {
    id: 'a-day',
    chapter: 'big-o',
    title: { en: 'Make it take a day', ur: 'Isay ek din lagwayein' },
    goal: {
      en: 'On a computer doing 10 million steps a second, find an algorithm and n that take **more than a day**.',
      ur: '1 crore steps fi second wale computer par aisa algorithm aur n dhoondein jo **ek din se zyada** le.',
    },
    explain: {
      en: 'Only the n² algorithm gets there, at about a million items: n log n would still finish in minutes. Data that grows 10× makes n² code 100× slower, so check the shape before the data grows.',
      ur: 'Sirf n² algorithm wahan pohanchta hai, taqreeban das lakh items par: n log n tab bhi minton mein khatam ho jaata. Data 10 guna barhe to n² code 100 guna slow hota hai, is liye data barhne se pehle shakal check karein.',
    },
  },
  {
    id: 'constant-trap',
    chapter: 'big-o',
    title: { en: 'The constant trap', ur: 'Constant ka jaal' },
    goal: {
      en: 'Find a size n where the **O(n²)** algorithm is actually **faster** than the O(n) one.',
      ur: 'Aisa size n dhoondein jahan **O(n²)** algorithm O(n) wale se waqai **tez** ho.',
    },
    explain: {
      en: 'The O(n) one costs 100 steps per item, so below n = 100 the “worse” algorithm wins. Big-O describes growth for large n; for tiny inputs constants matter, which is why real sort functions switch to simple methods for small lists.',
      ur: 'O(n) wala har item par 100 steps leta hai, is liye n = 100 se neeche “bura” algorithm jeet jaata hai. Big-O bare n par growth batata hai; chhote inputs par constants ahem hain, isi liye asal sort functions chhoti lists par saade tareeqe use karte hain.',
    },
  },
  {
    id: 'k-one',
    chapter: 'classification',
    title: { en: 'The perfect memoriser', ur: 'Perfect ratta' },
    goal: { en: 'Pick k so that k-NN scores **100% on the training students**.', ur: 'Aisa k chunein ke k-NN **training students par 100%** score kare.' },
    explain: {
      en: 'With k = 1 every training student is its own nearest neighbour, so training accuracy is always perfect. Test accuracy tells the truth: it fell. Choose k on validation or test data, never on the data the model memorised.',
      ur: 'k = 1 par har training student khud apna qareebi parosi hai, is liye training accuracy hamesha perfect hoti hai. Test accuracy sach batati hai: woh giri. k ko validation ya test data par chunein, us data par nahi jo model ne rat liya.',
    },
  },
  {
    id: 'line-fails',
    chapter: 'classification',
    title: { en: 'Straight line, curved world', ur: 'Seedhi line, tehrhi duniya' },
    goal: {
      en: 'Pick a dataset where trained logistic regression gets **below 70%** accuracy.',
      ur: 'Aisa dataset chunein jahan trained logistic regression ki accuracy **70% se kam** ho.',
    },
    explain: {
      en: 'Logistic regression draws one straight boundary. Rings and checkerboards need a curved one, so it fails however long it trains. Add features (like x² + y²), or use k-NN or a neural network.',
      ur: 'Logistic regression ek seedhi boundary kheenchti hai. Rings aur checkerboard ko tehrhi chahiye, is liye kitna bhi train karein yeh nakaam rehti hai. Features barhayein (jaise x² + y²), ya k-NN ya neural network use karein.',
    },
  },
  {
    id: 'overfit',
    chapter: 'evaluation',
    title: { en: 'Overfit on purpose', ur: 'Jaan boojh kar overfit' },
    goal: {
      en: 'Choose a degree where the test error is more than **5 times** the training error.',
      ur: 'Aisa degree chunein jahan test error training error ka **5 guna** se zyada ho.',
    },
    explain: {
      en: 'A high-degree curve threads through every training point, noise included, and swings wildly in between. Training error looks amazing and test error explodes. That gap is the signature of overfitting.',
      ur: 'Oonchi degree ka curve har training point se guzarta hai, shor samait, aur darmiyan mein buri tarah jhoolta hai. Training error shandaar lagta hai aur test error phat jaata hai. Yahi faasla overfitting ki pehchaan hai.',
    },
  },
  {
    id: 'accuracy-paradox',
    chapter: 'evaluation',
    title: { en: 'The 95% doctor', ur: '95% wala doctor' },
    goal: { en: 'Reach **95% accuracy** while catching **zero** sick patients.', ur: '**Zero** beemar mareez pakarte hue **95% accuracy** hasil karein.' },
    explain: {
      en: 'When only 5 in 100 are sick, “everyone is healthy” is 95% accurate and completely useless. On imbalanced data report recall, precision and the confusion matrix, not accuracy alone.',
      ur: 'Jab 100 mein se sirf 5 beemar hon, to “sab sehatmand hain” 95% accurate hai aur bilkul bekaar. Imbalanced data par sirf accuracy nahi, recall, precision aur confusion matrix batayein.',
    },
  },
];

export const BREAK_IT = [...BREAK_IT_V4, ...BREAK_IT_V5];

export const BEAT_GAMES = [
  {
    id: 'line',
    chapter: 'regression',
    title: { en: 'Beat least squares', ur: 'Least squares ko haraayein' },
    goal: {
      en: 'Drag the two handles to fit the house prices. Lower MSE wins.',
      ur: 'Do handles drag kar ke ghar ki qeematon par line fit karein. Kam MSE jeetta hai.',
    },
    metric: 'MSE',
  },
  {
    id: 'centroids',
    chapter: 'clustering',
    title: { en: 'Beat K-Means', ur: 'K-Means ko haraayein' },
    goal: {
      en: 'Drag the 3 centroids to the centres of the groups. Lower inertia wins.',
      ur: '3 centroids ko groups ke markaz par drag karein. Kam inertia jeetta hai.',
    },
    metric: 'inertia',
  },
  {
    id: 'weights',
    chapter: 'neural-network',
    title: { en: 'Beat gradient descent', ur: 'Gradient descent ko haraayein' },
    goal: {
      en: 'Set the weights and bias of one neuron to split pass from fail. Lower log loss wins.',
      ur: 'Ek neuron ke weights aur bias set kar ke pass aur fail ko alag karein. Kam log loss jeetta hai.',
    },
    metric: 'log loss',
  },
];

export const breakItFor = (chapterId) => BREAK_IT.filter((c) => c.chapter === chapterId);
export const getBreakIt = (chapterId, n) => breakItFor(chapterId)[n - 1];
