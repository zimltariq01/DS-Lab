// The DS Lab glossary. Every term has a short definition in English and Roman Urdu,
// the chapter where it is taught, and "match" words: bold text in a lesson that
// equals one of these (ignoring case) gets a hover definition.

import { GLOSSARY_V5 } from './glossaryV5.js';

const GLOSSARY_V4 = [
  {
    id: 'slope',
    term: 'Slope',
    ch: 'regression',
    match: ['slope', 'slope m'],
    def: { en: 'How much y changes when x goes up by 1. The steepness of a line.', ur: 'x mein 1 barhne par y kitna badalta hai. Line ki dhalwan.' },
  },
  {
    id: 'intercept',
    term: 'Intercept',
    ch: 'regression',
    match: ['intercept', 'intercept b'],
    def: { en: 'Where the line crosses x = 0. It shifts the line up or down.', ur: 'Jahan line x = 0 ko kaatti hai. Yeh line ko upar ya neeche khiskata hai.' },
  },
  {
    id: 'residual',
    term: 'Residual',
    ch: 'regression',
    match: ['residual', 'residuals'],
    def: {
      en: 'The vertical gap between a real point and the line: real value minus prediction.',
      ur: 'Asal point aur line ka khara faasla: asal value minus prediction.',
    },
  },
  {
    id: 'mse',
    term: 'MSE (mean squared error)',
    ch: 'regression',
    match: ['mse', 'mean squared error (mse)', 'mean squared error'],
    def: {
      en: 'The average of the squared errors. Smaller means a better fit; big misses count extra.',
      ur: 'Squared errors ka average. Kam ho to fit behtar; bari ghaltiyan zyada ginti hain.',
    },
  },
  {
    id: 'least-squares',
    term: 'Least squares',
    ch: 'regression',
    match: ['least squares', 'least-squares line'],
    def: {
      en: 'The line (or model) with the smallest possible sum of squared errors.',
      ur: 'Woh line (ya model) jis ke squared errors ka jama sab se kam ho.',
    },
  },
  {
    id: 'outlier',
    term: 'Outlier',
    ch: 'regression',
    match: ['outlier', 'outliers'],
    def: {
      en: 'A point far from the rest. It can be a mistake or a rare real case, and it can pull a fit off course.',
      ur: 'Baqi se door ek point. Ghalti bhi ho sakta hai ya nadir asal case, aur fit ko raaste se hata sakta hai.',
    },
  },
  {
    id: 'robust',
    term: 'Robust loss',
    ch: 'regression',
    match: ['robust'],
    def: {
      en: 'A loss that does not let one huge error dominate, such as Huber or absolute error.',
      ur: 'Aisa loss jo ek bohat bari ghalti ko haavi nahi hone deta, jaise Huber ya absolute error.',
    },
  },
  {
    id: 'r2',
    term: 'R² (R squared)',
    ch: 'regression',
    match: ['r²', 'r2', 'r² = 0'],
    def: {
      en: 'Share of the variation the model explains. 1 is perfect, 0 is no better than predicting the mean.',
      ur: 'Variation ka woh hissa jo model samjhata hai. 1 perfect, 0 matlab average jitna hi.',
    },
  },
  {
    id: 'mean',
    term: 'Mean (average)',
    ch: 'regression',
    match: ['mean', 'average'],
    def: { en: 'Add the values and divide by how many there are.', ur: 'Values jama karein aur unki tadaad se taqseem karein.' },
  },
  {
    id: 'clustering',
    term: 'Clustering',
    ch: 'clustering',
    match: ['clustering', 'clusters', 'cluster'],
    def: {
      en: 'Grouping similar points together without being told the groups.',
      ur: 'Milte julte points ko groups mein jorna, baghair bataye ke groups kya hain.',
    },
  },
  {
    id: 'unsupervised',
    term: 'Unsupervised learning',
    ch: 'clustering',
    match: ['unsupervised'],
    def: { en: 'Learning from data that has no labels, such as clustering.', ur: 'Baghair labels wale data se seekhna, jaise clustering.' },
  },
  {
    id: 'kmeans',
    term: 'K-Means',
    ch: 'clustering',
    match: ['k-means'],
    def: {
      en: 'A clustering recipe: assign points to the nearest centroid, move centroids to the mean, repeat.',
      ur: 'Clustering ka nuskha: points ko qareebi centroid ko do, centroids ko mean par le jao, dohrao.',
    },
  },
  {
    id: 'centroid',
    term: 'Centroid',
    ch: 'clustering',
    match: ['centroid', 'centroids'],
    def: { en: 'The centre of a cluster: the mean position of its points.', ur: 'Cluster ka markaz: us ke points ki average jagah.' },
  },
  {
    id: 'k',
    term: 'K (number of clusters)',
    ch: 'clustering',
    match: ['k'],
    def: { en: 'How many clusters K-Means should find. You choose it.', ur: 'K-Means kitne clusters dhoonde. Yeh aap chunte hain.' },
  },
  {
    id: 'elbow',
    term: 'Elbow method',
    ch: 'clustering',
    match: ['elbow method', 'elbow'],
    def: {
      en: 'Plot spread against K and pick the K where the curve bends.',
      ur: 'Spread ko K ke muqable plot karein aur woh K chunein jahan curve murta hai.',
    },
  },
  {
    id: 'inertia',
    term: 'Inertia',
    ch: 'clustering',
    match: ['inertia'],
    def: {
      en: 'Sum of squared distances from each point to its centroid. Lower means tighter clusters.',
      ur: 'Har point se uske centroid tak faaslon ke square ka jama. Kam matlab ghane clusters.',
    },
  },
  {
    id: 'convergence',
    term: 'Convergence',
    ch: 'clustering',
    match: ['convergence', 'converged'],
    def: { en: 'The point where repeating the algorithm no longer changes anything.', ur: 'Woh moqa jab algorithm dohraane se kuch nahi badalta.' },
  },
  {
    id: 'neuron',
    term: 'Neuron',
    ch: 'neural-network',
    match: ['neuron'],
    def: {
      en: 'Multiplies inputs by weights, adds a bias, and applies an activation function.',
      ur: 'Inputs ko weights se zarb deta hai, bias jorta hai, aur activation function lagata hai.',
    },
  },
  {
    id: 'weight',
    term: 'Weight',
    ch: 'neural-network',
    match: ['weight', 'weights', 'random weights', 'two weights'],
    def: {
      en: 'A number on a connection that says how much an input matters. Training changes weights.',
      ur: 'Connection par ek number jo batata hai input kitna ahem hai. Training weights badalti hai.',
    },
  },
  {
    id: 'bias',
    term: 'Bias',
    ch: 'neural-network',
    match: ['bias'],
    def: {
      en: 'An extra number added before the activation, so a neuron can shift its output.',
      ur: 'Activation se pehle joda gaya extra number, taake neuron apna output khiska sake.',
    },
  },
  {
    id: 'activation',
    term: 'Activation function',
    ch: 'neural-network',
    match: ['activation function', 'tanh'],
    def: {
      en: 'A squashing function (sigmoid, tanh, ReLU) that lets networks learn curves.',
      ur: 'Dabane wala function (sigmoid, tanh, ReLU) jis se network curves seekh pata hai.',
    },
  },
  {
    id: 'sigmoid',
    term: 'Sigmoid',
    ch: 'neural-network',
    match: ['sigmoid'],
    def: {
      en: 'An S-shaped function that turns any number into a value between 0 and 1.',
      ur: 'S jaisa function jo har number ko 0 aur 1 ke darmiyan le aata hai.',
    },
  },
  {
    id: 'hidden-layer',
    term: 'Hidden layer',
    ch: 'neural-network',
    match: ['hidden layer', 'layer'],
    def: {
      en: 'Neurons between the inputs and the output. They build useful features.',
      ur: 'Inputs aur output ke darmiyan neurons. Yeh kaam ke features banate hain.',
    },
  },
  {
    id: 'forward-pass',
    term: 'Forward pass',
    ch: 'neural-network',
    match: ['forward pass'],
    def: {
      en: 'Running inputs through the network, layer by layer, to get a prediction.',
      ur: 'Inputs ko network mein layer ba layer chala kar prediction nikaalna.',
    },
  },
  {
    id: 'loss',
    term: 'Loss',
    ch: 'neural-network',
    match: ['loss', 'loss curve'],
    def: {
      en: 'One number that measures how wrong the model is. Training pushes it down.',
      ur: 'Ek number jo naapta hai model kitna ghalat hai. Training isay neeche laati hai.',
    },
  },
  {
    id: 'gradient',
    term: 'Gradient',
    ch: 'neural-network',
    match: ['gradient'],
    def: {
      en: 'Which direction (and how steeply) each weight should move to raise the loss. We go the opposite way.',
      ur: 'Har weight kis taraf (aur kitni tezi se) jaye to loss barhe. Hum ulti taraf jaate hain.',
    },
  },
  {
    id: 'gradient-descent',
    term: 'Gradient descent',
    ch: 'neural-network',
    match: ['gradient descent'],
    def: {
      en: 'Repeatedly take a small step downhill on the loss until it stops falling.',
      ur: 'Loss par baar baar neeche ki taraf chhota qadam lena jab tak woh girna band na kare.',
    },
  },
  {
    id: 'learning-rate',
    term: 'Learning rate',
    ch: 'neural-network',
    match: ['learning rate'],
    def: {
      en: 'The size of each gradient descent step. Too big jumps around, too small crawls.',
      ur: 'Har gradient descent qadam ka size. Bohat bara uchhalta hai, bohat chhota reengta hai.',
    },
  },
  {
    id: 'backprop',
    term: 'Backpropagation',
    ch: 'neural-network',
    match: ['backpropagation'],
    def: {
      en: 'The method that works out the gradient for every weight, from the output back to the inputs.',
      ur: 'Woh tareeqa jo har weight ka gradient nikaalta hai, output se wapas inputs tak.',
    },
  },
  {
    id: 'big-o',
    term: 'Big-O notation',
    ch: 'big-o',
    match: ['big-o'],
    def: { en: 'Describes how the number of steps grows as the input gets bigger.', ur: 'Batata hai input bara hone par steps kaise barhte hain.' },
  },
  {
    id: 'o1',
    term: 'O(1)',
    ch: 'big-o',
    match: ['o(1)'],
    def: { en: 'Constant time: the same number of steps whatever the size.', ur: 'Constant time: size kuch bhi ho, steps utne hi.' },
  },
  {
    id: 'on',
    term: 'O(n)',
    ch: 'big-o',
    match: ['o(n)'],
    def: { en: 'Linear time: double the input, double the steps.', ur: 'Linear time: input double, steps double.' },
  },
  {
    id: 'onlogn',
    term: 'O(n log n)',
    ch: 'big-o',
    match: ['o(n log n)', 'n log n'],
    def: { en: 'A little more than linear. Typical of good sorting algorithms.', ur: 'Linear se thora zyada. Achhi sorting algorithms aisi hoti hain.' },
  },
  {
    id: 'on2',
    term: 'O(n²)',
    ch: 'big-o',
    match: ['o(n²)', 'n²'],
    def: {
      en: 'Quadratic time: double the input, four times the steps. Common with nested loops.',
      ur: 'Quadratic time: input double, steps chaar guna. Nested loops mein aam.',
    },
  },
  {
    id: 'classification',
    term: 'Classification',
    ch: 'classification',
    match: ['classification', 'class'],
    def: { en: 'Predicting a category (pass or fail) instead of a number.', ur: 'Number ke bajaye category (pass ya fail) predict karna.' },
  },
  {
    id: 'logistic',
    term: 'Logistic regression',
    ch: 'classification',
    match: ['logistic regression'],
    def: {
      en: 'A straight-line score passed through the sigmoid to give a class probability.',
      ur: 'Seedhi line ka score sigmoid se guzaar kar class ki probability.',
    },
  },
  {
    id: 'boundary',
    term: 'Decision boundary',
    ch: 'classification',
    match: ['decision boundary'],
    def: {
      en: 'The line or curve where the model switches from one class to the other.',
      ur: 'Woh line ya curve jahan model ek class se doosri par chala jaata hai.',
    },
  },
  {
    id: 'log-loss',
    term: 'Log loss',
    ch: 'classification',
    match: ['log loss'],
    def: {
      en: 'The loss for probabilities: confident wrong answers are punished heavily.',
      ur: 'Probabilities ka loss: pur-yaqeen ghalat jawab ki sakht saza.',
    },
  },
  {
    id: 'knn',
    term: 'k-NN (k nearest neighbours)',
    ch: 'classification',
    match: ['k-nn', 'k nearest', 'k closest', 'vote', 'vote of the k nearest'],
    def: { en: 'Classify a new point by a vote of the k closest training points.', ur: 'Naye point ki class k sab se qareebi training points ke vote se.' },
  },
  {
    id: 'feature-scaling',
    term: 'Feature scaling',
    ch: 'classification',
    match: ['feature scaling', 'scale'],
    def: {
      en: 'Putting features on similar ranges so no single one dominates distances.',
      ur: 'Features ko milti julti range par laana taake koi ek faaslon par haavi na ho.',
    },
  },
  {
    id: 'hyperparameter',
    term: 'Hyperparameter',
    ch: 'classification',
    match: ['hyperparameter'],
    def: {
      en: 'A setting you choose before training, like k, K or the learning rate.',
      ur: 'Training se pehle chuni gayi setting, jaise k, K ya learning rate.',
    },
  },
  {
    id: 'train-test',
    term: 'Train / test split',
    ch: 'evaluation',
    match: ['test set', 'test data', 'training', 'train / test split'],
    def: {
      en: 'Keep some data aside, never used for training, to check the model honestly.',
      ur: 'Kuch data alag rakhein jo training mein na aaye, taake model ko imaandari se jaancha ja sake.',
    },
  },
  {
    id: 'validation',
    term: 'Validation set',
    ch: 'evaluation',
    match: ['validation'],
    def: { en: 'Data used to choose settings like k, separate from the final test set.', ur: 'k jaisi settings chunne ka data, aakhri test set se alag.' },
  },
  {
    id: 'overfitting',
    term: 'Overfitting',
    ch: 'evaluation',
    match: ['overfitting'],
    def: {
      en: 'Memorising the training data, noise included, so new data is predicted badly.',
      ur: 'Training data ko shor samait rat lena, jis se naya data bura predict hota hai.',
    },
  },
  {
    id: 'underfitting',
    term: 'Underfitting',
    ch: 'evaluation',
    match: ['underfitting'],
    def: {
      en: 'A model too simple to capture the pattern, so it is wrong everywhere.',
      ur: 'Itna saada model ke pattern pakar na sake, is liye har jagah ghalat.',
    },
  },
  {
    id: 'confusion',
    term: 'Confusion matrix',
    ch: 'evaluation',
    match: ['confusion matrix'],
    def: {
      en: 'A 2×2 table of true positives, false positives, false negatives and true negatives.',
      ur: '2×2 table: true positives, false positives, false negatives aur true negatives.',
    },
  },
  {
    id: 'accuracy',
    term: 'Accuracy',
    ch: 'evaluation',
    match: ['accuracy'],
    def: {
      en: 'Share of predictions that are correct. Misleading when one class is rare.',
      ur: 'Sahi predictions ka hissa. Jab ek class kam ho to gumraah karti hai.',
    },
  },
  {
    id: 'precision',
    term: 'Precision',
    ch: 'evaluation',
    match: ['precision'],
    def: {
      en: 'Of everything flagged positive, how much really was positive. TP ÷ (TP + FP).',
      ur: 'Jo positive kaha gaya, us mein se asal positive kitna tha. TP ÷ (TP + FP).',
    },
  },
  {
    id: 'recall',
    term: 'Recall',
    ch: 'evaluation',
    match: ['recall'],
    def: { en: 'Of all real positives, how many were caught. TP ÷ (TP + FN).', ur: 'Tamaam asal positives mein se kitne pakre gaye. TP ÷ (TP + FN).' },
  },
  {
    id: 'f1',
    term: 'F1 score',
    ch: 'evaluation',
    match: ['f1'],
    def: {
      en: 'One number that balances precision and recall (their harmonic mean).',
      ur: 'Ek number jo precision aur recall ka tawazun rakhta hai (harmonic mean).',
    },
  },
];

export const GLOSSARY = [...GLOSSARY_V4, ...GLOSSARY_V5];

const INDEX = new Map();
for (const g of GLOSSARY) for (const m of g.match) INDEX.set(m.toLowerCase(), g);

// Find the glossary entry for a piece of bold lesson text, or undefined.
export function findTerm(text) {
  return INDEX.get(String(text).toLowerCase().trim());
}
