// Per-step extras for the lesson player: short step names for the timeline,
// a tag for each step, "You'll learn" goals (ticked at learnAt[i]),
// and "Good to know" tips keyed by step index.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';
const TRY = 'try it';

export const stepMeta = {
  regression: [
    {
      names: ['The data', 'A guess', 'Slope', 'Intercept', 'Best fit'],
      tags: [C, C, T, T, R],
      learn: ['What a line fit predicts', 'Slope as rise over run', 'Intercept as the starting height', 'Compare a guess with the best fit'],
      learnAt: [0, 2, 3, 4],
      tips: {
        2: 'Slope has units: “y per x”. A slope of 0.3 means each extra marla adds 0.3 crore (30 lakh rupees) to the price.',
        4: 'Press “Snap to best fit” in the Try it box to jump straight to the answer.',
      },
    },
    {
      names: ['A line', 'One residual', 'All residuals', 'Square them', 'MSE'],
      tags: [C, T, T, T, R],
      learn: ['What a residual is', 'Why errors are squared', 'How MSE scores a line'],
      learnAt: [1, 3, 4],
      tips: { 3: 'Squaring also makes the maths smooth, which is why the best line has a neat formula.' },
    },
    {
      names: ['Bad line', 'Nudge', 'Keep going', 'Almost', 'Least squares'],
      tags: [PR, T, T, T, S],
      learn: ['What least squares minimises', 'How MSE falls as the line improves', 'The closed-form formula'],
      learnAt: [0, 2, 4],
      tips: { 4: 'Gradient descent (Chapter 3) reaches the same line by taking small downhill steps instead of using the formula.' },
    },
    {
      names: ['Clean fit', 'Outlier arrives', 'Line tilts', 'Huge square', 'Fixes'],
      tags: [C, PR, PR, PR, S],
      learn: ['Spot an outlier', 'Why squared error amplifies it', 'Ways to handle outliers'],
      learnAt: [1, 3, 4],
      tips: { 4: 'Huber loss and absolute error (L1) grow linearly for big misses, so one outlier pulls far less.' },
    },
    {
      names: ['Mean line', 'Total error', 'Best line', 'Error left', 'R² score'],
      tags: [C, C, T, T, R],
      learn: ['The mean-only baseline', 'R² as the share explained', 'Reading R² values'],
      learnAt: [0, 3, 4],
      tips: { 4: 'On new data R² can even go negative, if the model does worse than predicting the mean.' },
    },
  ],
  clustering: [
    {
      names: ['Raw points', 'See clumps', 'Label groups', 'Need a recipe'],
      tags: [C, C, C, PR],
      learn: ['What clustering does', 'Unsupervised vs supervised'],
      learnAt: [2, 3],
      tips: { 3: 'K-Means is the classic recipe. DBSCAN and hierarchical clustering are popular alternatives.' },
    },
    {
      names: ['Choose K', 'Drop centroids', 'First assign', 'Final clusters', 'Elbow'],
      tags: [C, T, T, T, S],
      learn: ['Why K is your choice', 'What too-small and too-large K do', 'Use the elbow method'],
      learnAt: [0, 3, 4],
      tips: { 4: 'The silhouette score is another common way to compare K values.' },
    },
    {
      names: ['Centroids', 'Measure', 'Nearest wins', 'Everyone joins', 'Connections'],
      tags: [C, T, T, T, R],
      learn: ['Euclidean distance', 'The assign rule', 'What assignments look like'],
      learnAt: [1, 2, 4],
      tips: { 1: 'Drag the diamonds at any step to move the centroids yourself.' },
    },
    {
      names: ['Assigned', 'Find means', 'Move', 'Re-assign', 'Repeat'],
      tags: [C, T, T, T, S],
      learn: ['The update rule', 'Why points switch clusters', 'The assign–update loop'],
      learnAt: [2, 3, 4],
      tips: { 1: 'The mean is the point that minimises the total squared distance to the group, which is why K-Means uses it.' },
    },
    {
      names: ['Random start', 'Assign 1', 'Update 1', 'Assign 2', 'Update 2', 'Round 3', 'Round 4', 'Converged'],
      tags: [C, T, T, T, T, T, T, R],
      learn: ['Run K-Means end to end', 'Watch the spread fall', 'Know when to stop'],
      learnAt: [2, 5, 7],
      tips: { 0: 'K-Means++ picks smarter starting centroids, so it usually converges in fewer rounds.' },
    },
  ],
  'neural-network': [
    {
      names: ['Inputs', 'Weights', 'Multiply', 'Sum + bias', 'Activation', 'Output'],
      tags: [C, C, T, T, T, R],
      learn: ['What a neuron computes', 'The role of the bias', 'What sigmoid does'],
      learnAt: [2, 3, 4],
      tips: { 4: 'ReLU, max(0, z), is the most common activation in deep networks today.' },
    },
    {
      names: ['The network', 'Positive', 'Negative', 'Strength', 'Random start'],
      tags: [C, C, C, C, TRY],
      learn: ['Layers and connections', 'Positive vs negative weights', 'Learning means changing weights'],
      learnAt: [0, 2, 4],
      tips: { 4: 'Click any connection to select it, then turn it with the slider.' },
    },
    {
      names: ['Inputs', 'To hidden', 'tanh', 'To output', 'Prediction'],
      tags: [C, T, T, T, R],
      learn: ['Data flows left to right', 'Hidden activations', 'The final prediction'],
      learnAt: [1, 2, 4],
      tips: { 2: 'Hover any neuron to see its exact calculation.' },
    },
    {
      names: ['Prediction', 'Error', 'Loss', 'Loss curve', 'Minimum'],
      tags: [C, T, T, C, S],
      learn: ['Error vs loss', 'The loss curve', 'What training aims for'],
      learnAt: [1, 3, 4],
      tips: { 3: 'For classification, cross-entropy loss is used instead of squared error. The training lesson uses it.' },
    },
    {
      names: ['Random weights', 'Measure loss', 'Gradient', 'One step', 'Repeat', 'Learned'],
      tags: [PR, T, T, T, T, R],
      learn: ['Gradient descent', 'The learning rate', 'Reading a loss curve'],
      learnAt: [2, 4, 5],
      tips: { 2: 'Backpropagation is the chain rule from calculus, applied layer by layer.' },
    },
  ],
  'big-o': [
    {
      names: ['O(n)', 'O(1)', 'O(n log n)', 'O(n²)', 'Growth curves'],
      tags: [C, C, C, PR, R],
      learn: ['Why we count steps', 'The four common classes', 'Growth matters more than constants'],
      learnAt: [0, 3, 4],
      tips: { 4: 'Big-O usually describes the worst case. Average-case behaviour can be better.' },
    },
    {
      names: ['Array', 'Jump', '1 step', 'Double n', 'Flat line'],
      tags: [C, T, T, T, R],
      learn: ['What constant time means', 'Examples of O(1)'],
      learnAt: [2, 4],
      tips: { 1: 'Hash map lookups are O(1) on average, which is why dictionaries are so fast.' },
    },
    {
      names: ['Array', 'Scan', 'n steps', 'Double n', 'Straight line'],
      tags: [C, T, T, T, R],
      learn: ['Linear scans', 'How O(n) scales'],
      learnAt: [2, 3],
      tips: { 3: 'Reading input is already O(n), so many problems can’t be solved faster than linear time.' },
    },
    {
      names: ['Split', 'Merge', 'Count', 'Double n', 'Gentle curve'],
      tags: [C, T, T, T, R],
      learn: ['Divide and conquer', 'Why there are log n levels', 'Why it beats n²'],
      learnAt: [0, 2, 4],
      tips: { 0: 'Python’s sorted() uses Timsort, which is O(n log n).' },
    },
    {
      names: ['Pairs', 'Nested loops', 'n² steps', 'Double n', 'Steep curve'],
      tags: [C, T, T, PR, R],
      learn: ['Spot nested loops', 'How n² explodes'],
      learnAt: [1, 3],
      tips: { 3: 'A hash set can often turn an O(n²) pair search into O(n).' },
    },
    {
      names: ['Lanes', 'Go!', 'Fast finishers', 'Left behind', 'Bigger n'],
      tags: [C, TRY, C, PR, TRY],
      learn: ['Compare all four classes', 'See why big n matters'],
      learnAt: [2, 4],
      tips: { 0: 'Click a lane to bet on which one finishes last.' },
    },
  ],
};
