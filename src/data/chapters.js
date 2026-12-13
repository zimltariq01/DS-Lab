// All course content lives here. Each lesson names a diagram + variant;
// the diagram reads the current step and draws accordingly.

import classification from './chapters/classification.js';
import evaluation from './chapters/evaluation.js';
import pythonr from './chapters/pythonr.js';
import dataprep from './chapters/dataprep.js';
import statistics from './chapters/statistics.js';
import ml from './chapters/ml.js';
import deep from './chapters/deep.js';
import sql from './chapters/sql.js';
import bigdata from './chapters/bigdata.js';
import viz from './chapters/viz.js';
import ethics from './chapters/ethics.js';
import { DEPTH } from './extras/depth.js';

export const chapters = [
  {
    id: 'regression',
    num: 1,
    title: 'Regression',
    blurb: 'Fit a line through messy data, measure how wrong it is, and find the best one.',
    diagram: 'regression',
    lessons: [
      {
        variant: 'line',
        title: 'What is a line fit?',
        summary: 'Slope, intercept, and drawing a line through a cloud of points.',
        intro: [
          'Regression is about **predicting a number**. Here each dot is a house in a Lahore-style housing society: x is its size in marla, y is its price in crore rupees. If we can draw one straight line that follows the dots, we can predict the price of a house we have never seen.',
          'A straight line needs only two numbers: the **slope m** (how steep it is) and the **intercept b** (where it crosses the y-axis). Together: `y = m·x + b`.',
        ],
        steps: [
          'Here is our data: twelve houses with a clear upward trend. Bigger house, higher price. You can **drag any point**.',
          'Any line is a guess. This one is a poor guess: it barely rises while the data clearly climbs.',
          'The **slope** is rise ÷ run. Move 3 to the right along the line and see how far it moves up. That ratio is m.',
          'The **intercept** b is where the line hits x = 0. It lifts or lowers the whole line without tilting it.',
          'The dashed line is the **best possible** fit. Use the sliders to get your line on top of it and compare the error numbers.',
        ],
        question: {
          q: 'In `y = m·x + b`, what does changing **b** do to the line?',
          options: ['Makes it steeper', 'Moves it up or down without tilting it', 'Bends it into a curve', 'Nothing at all'],
          answer: 1,
          why: 'b is the intercept: it shifts the whole line vertically. The slope m controls the tilt.',
        },
      },
      {
        variant: 'error',
        title: 'Measuring error',
        summary: 'Residuals, squares, and mean squared error.',
        intro: [
          'To pick the best line we need a score for “how wrong” a line is. Our data: daily study hours (x) and final marks (y) for a class of 26 students. For each student, the **residual** is the vertical gap between their dot and the line: actual marks minus predicted marks.',
          'Some gaps are positive and some negative, so we **square** them (making all of them positive and punishing big misses more) and take the average. That is the **mean squared error (MSE)**.',
        ],
        steps: [
          'Start with a line, any line. The question is: how good is it?',
          'Pick one point. The **residual** is the vertical distance from the point to the line. That is how wrong this prediction is.',
          'Every point has its own residual. Some points sit above the line, some below.',
          'Square each residual. Geometrically that is a real **square**: a miss twice as big costs four times as much.',
          'Add up the squares and divide by the number of points. That single number, the **MSE**, scores the line. Smaller is better.',
        ],
        question: {
          q: 'Why do we **square** the residuals instead of just adding them up?',
          options: [
            'Squaring makes the numbers smaller',
            'So positive and negative misses don’t cancel out, and big misses count more',
            'Because lines are made of squares',
            'It is only to make the maths look harder',
          ],
          answer: 1,
          why: 'Without squaring, a +3 miss and a −3 miss would cancel to zero. Squaring makes every miss positive and penalises large errors heavily.',
        },
      },
      {
        variant: 'least',
        title: 'Least squares',
        summary: 'The line with the smallest total squared error.',
        intro: [
          '**Least squares** means: out of every possible line, pick the one with the smallest sum of squared residuals. Here x is the petrol price per litre and y is a local bus fare.',
          'You could search by nudging the line again and again, but for a straight line there is a direct formula: `m = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²`, and `b = ȳ − m·x̄`. Our code computes this in plain JavaScript on every drag.',
        ],
        steps: [
          'Start from a bad line. Its squared errors are huge.',
          'Nudge the line towards the data. The squares shrink and the MSE drops.',
          'Keep going: every nudge in the right direction reduces the total area of the squares.',
          'Almost there. Small changes now make only tiny improvements.',
          'This is the **least-squares line**: no other straight line has a smaller MSE. Drag a point and it re-solves instantly.',
        ],
        question: {
          q: 'What does the least-squares line minimise?',
          options: [
            'The number of points above the line',
            'The sum of the squared vertical distances to the line',
            'The slope of the line',
            'The distance between the first and last point',
          ],
          answer: 1,
          why: 'Least squares chooses m and b so that the sum of squared residuals (the total area of the squares) is as small as possible.',
        },
      },
      {
        variant: 'outlier',
        title: 'Outliers',
        summary: 'Why one weird point can drag the whole line.',
        intro: [
          'An **outlier** is a point far away from the rest: a typo, a sensor glitch, or a genuinely unusual case.',
          'Because least squares squares every error, one far-away point produces a **huge** square, and the line tilts towards it to shrink that square. That makes regression sensitive to outliers.',
        ],
        steps: [
          'Clean data, clean fit: T20 innings, balls faced against runs scored. The line follows the trend nicely.',
          'Now one innings arrives far from the rest: 54 balls for just 10 runs. That is an **outlier**.',
          'The fitted line **tilts** towards it. The dashed line is where it used to be.',
          'Look at the squares. The outlier’s square is enormous, and it alone can make up a big share of the total error.',
          'Fixes: check the data for mistakes, remove points you can justify removing, or use a **robust** loss that does not square big errors.',
        ],
        question: {
          q: 'Why does a single outlier move a least-squares line so much?',
          options: [
            'Because its error is squared, so it dominates the total',
            'Because outliers are always at x = 0',
            'Because the line must pass through every point',
            'It doesn’t: outliers are ignored automatically',
          ],
          answer: 0,
          why: 'A point 5 units away contributes 25 to the sum, while a point 1 unit away contributes 1. The line tilts to shrink that big square.',
        },
      },
      {
        variant: 'r2',
        title: 'How good is the fit? (R²)',
        summary: 'Compare your line against just guessing the average.',
        intro: [
          'MSE depends on the units of y, so it is hard to say whether 2.3 is “good”. **R²** gives a score from 0 to 1 instead. Our data: monthly temperature (x) and air quality index (y). Colder months bring worse smog.',
          'The idea: compare your line to the laziest possible model, a flat line at the **mean** of y. `R² = 1 − (error of your line ÷ error of the mean line)`.',
        ],
        steps: [
          'The laziest model ignores temperature and always predicts the **average** AQI. That is the flat teal line.',
          'Its squared errors are the **total variation** in the data. That is everything there is to explain.',
          'Now the regression line. Its residuals are much shorter.',
          'The squares left over are the variation the line **could not** explain. R² is the share it did explain.',
          'R² near 1: the line explains almost everything. Near 0: no better than guessing the mean. Try scattering the points.',
        ],
        question: {
          q: 'A model has **R² = 0**. What does that mean?',
          options: ['It is perfect', 'It does no better than always predicting the mean', 'It has zero slope, so it must be wrong', 'The data has no points'],
          answer: 1,
          why: 'R² compares against the mean line. R² = 0 means your model leaves exactly as much error as the mean, so it explains nothing extra.',
        },
      },
    ],
    quiz: [
      {
        q: 'A line fit predicts y = 2x + 1. What does it predict for x = 3?',
        options: ['5', '6', '7', '9'],
        answer: 2,
        why: '2 × 3 + 1 = 7.',
      },
      {
        q: 'Three residuals are +2, −1 and −1. What is their mean squared error?',
        options: ['0', '2', '4/3', '6'],
        answer: 1,
        why: 'Squares: 4, 1, 1. Sum 6, divided by 3 points = 2. (Their plain sum is 0, which is why we square.)',
      },
      {
        q: 'You add one extreme outlier to clean data. What usually happens to the least-squares line?',
        options: ['Nothing', 'It tilts or shifts towards the outlier', 'It becomes a curve', 'It passes exactly through the outlier'],
        answer: 1,
        why: 'The outlier’s squared error is huge, so the best line moves towards it to reduce the total.',
      },
      {
        q: 'Which R² describes the best fit?',
        options: ['0.12', '0.50', '0.95', '−0.3'],
        answer: 2,
        why: 'Closer to 1 means the line explains more of the variation in y.',
      },
    ],
  },

  {
    id: 'clustering',
    num: 2,
    title: 'Clustering',
    blurb: 'Find groups in data with no labels, one K-Means step at a time.',
    diagram: 'clustering',
    lessons: [
      {
        variant: 'intro',
        title: 'What is clustering?',
        summary: 'Finding groups when nobody tells you the answer.',
        intro: [
          'In regression we had the answers (prices) to learn from. In **clustering** we have no labels at all, only points. The goal is to find natural **groups** of points that sit close together.',
          'Shops use it to find customer types, biologists to group cells, and maps to group nearby places. It is called **unsupervised** learning because nobody supervises with correct answers.',
        ],
        steps: [
          'Here are 36 points. Nobody has told us what they are. No colours, no labels.',
          'But your eye immediately sees **clumps**: areas where points crowd together.',
          'Clustering gives each clump a label. Points in the same cluster are close to each other and far from the others.',
          'The catch: a computer has no eyes. In the next lessons we teach it a recipe, **K-Means**, to find these groups using only distances.',
        ],
        question: {
          q: 'Why is clustering called **unsupervised** learning?',
          options: [
            'It runs without a computer',
            'The data has no labels or correct answers to learn from',
            'It always uses exactly 3 groups',
            'Nobody checks the results',
          ],
          answer: 1,
          why: 'Supervised learning learns from labelled examples. Clustering finds structure using only the inputs.',
        },
      },
      {
        variant: 'k',
        title: 'Picking K',
        summary: 'How many clusters should we look for?',
        intro: [
          'K-Means needs one decision from you up front: **K**, the number of clusters to find.',
          'Too small a K merges real groups together. Too large a K splits real groups apart. A common trick is the **elbow method**: plot the spread inside the clusters for each K and look for the bend.',
        ],
        steps: [
          'The same kind of data. Before running anything we must choose **K**. Use the slider below.',
          'K-Means starts by dropping K **centroids** (the diamonds) at random points.',
          'Every point joins the closest centroid. With a random start this is messy.',
          'After running K-Means to the end, here are the K clusters it settles on. Try K = 2 and K = 5.',
          'The **elbow chart** shows spread (inertia) for K = 1 to 6. It drops fast, then flattens. The bend is a good K.',
        ],
        question: {
          q: 'You run K-Means with K = 6 on data that really has 3 groups. What happens?',
          options: [
            'It finds exactly 3 groups anyway',
            'Some real groups get split into several clusters',
            'The algorithm crashes',
            'All points end up in one cluster',
          ],
          answer: 1,
          why: 'K-Means always returns K clusters. If K is larger than the real number of groups, it splits groups to make up the count.',
        },
      },
      {
        variant: 'assign',
        title: 'Assign points',
        summary: 'Every point joins its nearest centroid.',
        intro: [
          'K-Means repeats two simple steps. The first is the **assign step**: every point looks at every centroid and joins the **nearest** one.',
          '“Nearest” usually means straight-line (Euclidean) distance: `√((x₁−x₂)² + (y₁−y₂)²)`.',
        ],
        steps: [
          'We have three centroids placed at random. No point belongs to anything yet.',
          'Take one point. Measure its distance to **every** centroid.',
          'The shortest line wins. The point takes that centroid’s colour.',
          'Do the same for every point. Now the data is split into K groups.',
          'Each point is connected to its centroid. Notice that some groupings look wrong. The next step fixes that.',
        ],
        question: {
          q: 'In the assign step, a point joins…',
          options: ['The centroid with the most points', 'The nearest centroid', 'A random centroid', 'The centroid it joined last time, always'],
          answer: 1,
          why: 'Each point is assigned to whichever centroid is closest to it.',
        },
      },
      {
        variant: 'move',
        title: 'Move centroids',
        summary: 'Each centroid moves to the average of its points.',
        intro: [
          'The second step is the **update step**: each centroid moves to the **mean** (average position) of the points assigned to it.',
          'That puts each centroid in the middle of its group. After the move, some points may now be closer to a different centroid, so we assign again.',
        ],
        steps: [
          'Points have been assigned, but the centroids are still sitting where they were randomly placed.',
          'For each colour, find the **average** x and average y of its points. The dashed circles mark those means.',
          'Move each centroid to its mean. The dashed rings show where they were.',
          'Now re-assign. Some points find a new nearest centroid and **switch colour**.',
          'Repeat assign → move again and again. Here is where it ends up.',
        ],
        question: {
          q: 'Where does a centroid move in the update step?',
          options: ['To the point furthest away', 'To the mean (average) of the points assigned to it', 'To the centre of the whole chart', 'It stays put'],
          answer: 1,
          why: 'The update step sets each centroid to the average position of its cluster’s points.',
        },
      },
      {
        variant: 'converge',
        title: 'Converge',
        summary: 'Repeat until nothing changes.',
        intro: [
          'K-Means is just the loop: **assign → move → assign → move…** It stops when an assign step changes nothing. That is called **convergence**.',
          'Press **Next** to run one step at a time, or **Play** to watch it run. Each round the clusters get tighter and fewer points switch.',
        ],
        steps: [
          'Random start: K centroids dropped on random points.',
          'Round 1, assign: every point joins its nearest centroid.',
          'Round 1, update: centroids jump to the mean of their points.',
          'Round 2, assign: a few points switch to a closer centroid.',
          'Round 2, update: centroids shift again, by less this time.',
          'Round 3: fewer and fewer points switch. The spread keeps dropping.',
          'Round 4: the centroids barely move.',
          'Nothing changes any more. K-Means has **converged**. Try a new K or new data and step through again.',
        ],
        question: {
          q: 'When does K-Means stop?',
          options: [
            'After exactly 10 rounds',
            'When an assign step changes no point’s cluster',
            'When every cluster has the same number of points',
            'When the centroids reach the corners',
          ],
          answer: 1,
          why: 'If no point switches cluster, the centroids won’t move either. The algorithm has converged.',
        },
      },
    ],
    quiz: [
      {
        q: 'What are the two steps K-Means repeats?',
        options: ['Split and merge', 'Assign points to the nearest centroid, then move centroids to the mean', 'Sort and search', 'Predict and label'],
        answer: 1,
        why: 'Assign, then update. Repeat until nothing changes.',
      },
      {
        q: 'Points (1, 1) and (3, 3) belong to one cluster. Where does its centroid go?',
        options: ['(1, 1)', '(2, 2)', '(3, 3)', '(4, 4)'],
        answer: 1,
        why: 'The mean of x is (1+3)/2 = 2 and the mean of y is 2.',
      },
      {
        q: 'Which method helps choose K?',
        options: ['The elbow method', 'Least squares', 'Binary search', 'Backpropagation'],
        answer: 0,
        why: 'Plot within-cluster spread for several K and look for the bend (“elbow”) where adding clusters stops helping much.',
      },
      {
        q: 'Run K-Means twice from different random starts. What can happen?',
        options: ['Always exactly the same clusters', 'You can get different clusters', 'The second run is always worse', 'It refuses to run twice'],
        answer: 1,
        why: 'K-Means can get stuck in different local solutions depending on the start. That’s why libraries run it several times and keep the best.',
      },
    ],
  },

  {
    id: 'neural-network',
    num: 3,
    title: 'Neural Network',
    blurb: 'Build a neuron, wire up a tiny network, and watch it learn with a live loss curve.',
    diagram: 'neural',
    lessons: [
      {
        variant: 'neuron',
        title: 'A single neuron',
        summary: 'Multiply, add, squash.',
        intro: [
          'A **neuron** is a tiny calculator. It takes some numbers in, multiplies each by a **weight**, adds them up with a **bias**, and squashes the total through an **activation function**.',
          'Here we use the **sigmoid**, which squashes any number into the range 0 to 1, handy for “how likely is this?” outputs.',
        ],
        steps: [
          'Two **inputs** arrive: x1 and x2. They could be anything: pixel values, house sizes, test scores.',
          'Each connection has a **weight**. Orange is positive, teal is negative; thicker means stronger.',
          'Multiply each input by its weight. A big weight makes that input matter more.',
          'Add the products together and add the **bias** b. This total is called **z**.',
          'Pass z through the **sigmoid**. Big positive z → close to 1. Big negative z → close to 0.',
          'That number is the neuron’s **output**. Now move the sliders and watch every number update.',
        ],
        question: {
          q: 'A neuron has inputs (1, 2), weights (0.5, 1) and bias 0. What is z before the activation?',
          options: ['1.5', '2.5', '3', '0.5'],
          answer: 1,
          why: '1×0.5 + 2×1 + 0 = 2.5.',
        },
      },
      {
        variant: 'weights',
        title: 'Weights',
        summary: 'The knobs a network learns.',
        intro: [
          'Put several neurons side by side and you get a **layer**. Stack layers and you get a **network**. This one has 2 inputs, a hidden layer of 3 neurons, and 1 output.',
          'Every line is a **weight**. When a network “learns”, all it does is adjust these numbers. The structure stays the same.',
        ],
        steps: [
          'A tiny network: 2 inputs → 3 hidden neurons → 1 output. Every line is a weight.',
          'The **orange** lines are positive weights: they push the next neuron up.',
          'The **teal** lines are negative weights: they push the next neuron down.',
          'Thickness shows **strength**. These are the actual values of the output weights.',
          'Weights start out **random**. Change one with the slider and the output changes. Training is choosing good values for all of them.',
        ],
        question: {
          q: 'What does a network change when it learns?',
          options: ['The number of layers', 'Its weights (and biases)', 'The input data', 'The activation function'],
          answer: 1,
          why: 'Learning means adjusting the weights and biases. The architecture is fixed.',
        },
      },
      {
        variant: 'forward',
        title: 'The forward pass',
        summary: 'Data flows from input to output.',
        intro: [
          'Running a network on an input is called the **forward pass**. Values flow left to right, one layer at a time.',
          'Each hidden neuron does exactly what our single neuron did: weighted sum, plus bias, then an activation. Here the hidden layer uses **tanh** (squashes to −1…1) and the output uses sigmoid.',
        ],
        steps: [
          'Feed in two input values. They light up on the left.',
          'Signals travel along every weight into the **hidden layer**.',
          'Each hidden neuron sums its inputs and applies **tanh**. Brighter means a stronger activation.',
          'The hidden values travel on to the **output** neuron.',
          'The output applies sigmoid and gives the **prediction ŷ**. One forward pass, done.',
        ],
        question: {
          q: 'In a forward pass, values move…',
          options: ['From output back to input', 'From input through the hidden layers to the output', 'Randomly between neurons', 'Only within one layer'],
          answer: 1,
          why: 'Forward means input → hidden → output. (Backward, during training, sends gradients the other way.)',
        },
      },
      {
        variant: 'loss',
        title: 'Loss',
        summary: 'One number that says how wrong the network is.',
        intro: [
          'To improve, the network needs to know **how wrong** it is. The **loss** turns all the mistakes into one number. Lower is better.',
          'Here the model is a single weight: `ŷ = w·x`. We use mean squared error, just like regression. Plotting loss for every w gives a bowl-shaped **loss curve**.',
        ],
        steps: [
          'One example: the dashed bar is the **target**, the orange bar is the model’s **prediction**.',
          'The gap between them is the **error**.',
          'Square the errors of every example and average them. That is the **loss**.',
          'Plot the loss for every possible w and you get this curve. The dot is your current w.',
          'Training wants to reach the **lowest point** of the curve. Slide w to find it.',
        ],
        question: {
          q: 'What does a lower loss mean?',
          options: ['The model is more wrong', 'The model’s predictions are closer to the targets', 'The model is smaller', 'Training has failed'],
          answer: 1,
          why: 'Loss measures error, so lower loss = predictions closer to the true answers.',
        },
      },
      {
        variant: 'train',
        title: 'Training',
        summary: 'Gradient descent: walk downhill on the loss.',
        intro: [
          'Training repeats one move over and over: compute the loss, work out which direction each weight should move to make it smaller (the **gradient**, via **backpropagation**), and take a small step that way.',
          'The size of the step is the **learning rate**. Too small and training crawls; too big and it overshoots. Below, a 2-4-1 network learns an XOR pattern that no straight line can split.',
        ],
        steps: [
          'The network starts with **random weights**. The background shows what it predicts everywhere. It’s mostly wrong.',
          'The **loss** measures how wrong. It’s high.',
          'Backpropagation works out the **gradient**: for every weight, which way reduces the loss.',
          'Take one small step: every weight moves a little downhill. The loss drops slightly.',
          'Repeat, many times. Watch the boundary bend around the four groups.',
          'The **loss curve** falls quickly, then flattens. The network has learned the pattern.',
        ],
        question: {
          q: 'What happens if the learning rate is far too large?',
          options: [
            'Training becomes perfectly accurate',
            'Steps overshoot the minimum and loss can bounce or blow up',
            'Nothing changes',
            'The network gets more layers',
          ],
          answer: 1,
          why: 'Huge steps jump past the bottom of the loss curve, so the loss can oscillate or diverge instead of settling.',
        },
      },
    ],
    quiz: [
      {
        q: 'What does the sigmoid function do?',
        options: ['Squashes any number into the range 0 to 1', 'Squares its input', 'Sorts the inputs', 'Adds a bias'],
        answer: 0,
        why: 'sigmoid(z) = 1 / (1 + e^−z), which is always between 0 and 1.',
      },
      {
        q: 'A neuron has inputs (2, 3), weights (1, −1) and bias 1. What is z?',
        options: ['−1', '0', '1', '6'],
        answer: 1,
        why: '2×1 + 3×(−1) + 1 = 0.',
      },
      {
        q: 'What is backpropagation used for?',
        options: ['Drawing the network', 'Computing how each weight should change to reduce the loss', 'Choosing K', 'Loading the data'],
        answer: 1,
        why: 'Backprop computes the gradient of the loss with respect to every weight.',
      },
      {
        q: 'During healthy training, the loss curve usually…',
        options: ['Rises steadily', 'Falls quickly then flattens out', 'Stays perfectly flat', 'Jumps between 0 and 1'],
        answer: 1,
        why: 'Early steps fix big mistakes; later steps make smaller improvements, so the curve flattens.',
      },
      {
        q: 'Why does the XOR pattern need a hidden layer?',
        options: [
          'It doesn’t, one neuron is enough',
          'No single straight line can separate the two classes',
          'Hidden layers make training faster',
          'XOR has too many points',
        ],
        answer: 1,
        why: 'A single neuron draws one straight boundary. XOR needs a bent boundary, which the hidden layer provides.',
      },
    ],
  },

  {
    id: 'big-o',
    num: 4,
    title: 'Big-O',
    blurb: 'How running time grows with input size. Watch the bars race.',
    diagram: 'bigo',
    lessons: [
      {
        variant: 'intro',
        title: 'Counting steps',
        summary: 'Why we measure growth, not seconds.',
        intro: [
          'Seconds depend on your laptop. So computer scientists count **steps** instead, and ask: how does the number of steps **grow** as the input size n grows?',
          '**Big-O** describes that growth. It ignores constants and small details and keeps only the part that dominates for big n.',
        ],
        steps: [
          'Looking at every item once takes **n** steps. That is **O(n)**.',
          'Grabbing one item by its position takes 1 step whatever the size: **O(1)**.',
          'Good sorting algorithms take about **n log n** steps.',
          'Comparing every item with every other item takes **n²** steps. Look at that bar.',
          'Plotted against n, the curves fan out. For big inputs the **shape** of growth matters far more than the constants.',
        ],
        question: {
          q: 'Why does Big-O count steps rather than seconds?',
          options: [
            'Seconds are too hard to measure',
            'Steps don’t depend on how fast the computer is',
            'Big-O was invented before clocks',
            'Steps are always smaller numbers',
          ],
          answer: 1,
          why: 'Step counts let us compare algorithms independently of the hardware they run on.',
        },
      },
      {
        variant: 'o1',
        title: 'O(1): constant time',
        summary: 'Same cost no matter how big the input.',
        intro: [
          '**O(1)** means the work does not grow with n. Reading `arr[3]` takes one step whether the array holds 8 items or 8 billion.',
          'Array indexing and dictionary (hash map) lookups are the classic O(1) operations.',
        ],
        steps: [
          'An array of n numbers. We want the item at index 3.',
          'The computer jumps **straight** to that slot. It doesn’t look at anything else.',
          'Total: **1 step**.',
          'Double n. Still **1 step**. The growth factor is ×1.',
          'On a growth chart, O(1) is a **flat line**.',
        ],
        question: {
          q: 'Looking up `arr[500]` in an array of a million items is…',
          options: ['O(1)', 'O(n)', 'O(n²)', 'O(n log n)'],
          answer: 0,
          why: 'Indexing jumps straight to the position: constant time.',
        },
      },
      {
        variant: 'on',
        title: 'O(n): linear time',
        summary: 'Look at every item once.',
        intro: [
          '**O(n)** means the work grows in step with the input. Twice the data, twice the work.',
          'Finding the biggest number in an unsorted list is O(n): you can’t be sure you have the max until you have seen every item.',
        ],
        steps: [
          'An array of n numbers. Find the **biggest** one.',
          'Walk left to right, visiting each item once and remembering the best so far.',
          'We counted exactly **n** steps.',
          'Double n and the steps **double** too (×2).',
          'On the growth chart O(n) is a **straight diagonal** line.',
        ],
        question: {
          q: 'An O(n) algorithm takes 1 second for 1,000 items. Roughly how long for 4,000?',
          options: ['1 second', '2 seconds', '4 seconds', '16 seconds'],
          answer: 2,
          why: 'Linear growth: 4× the input, 4× the time.',
        },
      },
      {
        variant: 'onlogn',
        title: 'O(n log n)',
        summary: 'Split in half, then merge: the sorting sweet spot.',
        intro: [
          '**Merge sort** splits the list in half again and again until every piece has one item. That takes **log₂ n** levels (16 → 8 → 4 → 2 → 1 is 4 levels).',
          'Then it merges pieces back together, touching all **n** items at every level. Total: **n × log n** steps, much better than n² for big inputs.',
        ],
        steps: [
          'An unsorted array, split all the way down into single items (top row).',
          'Merge neighbours into sorted pairs, then fours, then eights… Each row touches all n items.',
          'Count the steps: n per level × log₂ n levels.',
          'Double n and you add just **one** extra level, so steps grow a bit more than ×2.',
          'On the chart, n log n curves up gently: steeper than n, far below n².',
        ],
        question: {
          q: 'Merge sort on 16 items has how many merge levels?',
          options: ['2', '4', '8', '16'],
          answer: 1,
          why: 'log₂ 16 = 4: 16 → 8 → 4 → 2 → 1.',
        },
      },
      {
        variant: 'on2',
        title: 'O(n²): quadratic time',
        summary: 'Every item against every other item.',
        intro: [
          'A loop inside a loop over the same data does **n × n** steps. Checking every pair, the simple bubble sort, and comparing every row with every row are all O(n²).',
          'Fine for 10 items (100 steps). Painful for 100,000 items (10 billion steps).',
        ],
        steps: [
          'An array of n numbers. Check every pair: does any pair add up to a target?',
          'The outer loop picks a, the inner loop tries every b. The grid fills one cell per step.',
          'Count: n rows × n columns = **n²** steps.',
          'Double n and the steps go up **four times** (×4).',
          'On the chart n² shoots upward. This is why nested loops on big data hurt.',
        ],
        question: {
          q: 'An O(n²) algorithm takes 1 second for 1,000 items. Roughly how long for 2,000?',
          options: ['2 seconds', '4 seconds', '1 second', '8 seconds'],
          answer: 1,
          why: 'Double n → (2n)² = 4n². Four times as long.',
        },
      },
      {
        variant: 'race',
        title: 'The race',
        summary: 'All four, same computer, same input.',
        intro: [
          'Put the four algorithms on the same computer (here, a pretend machine doing 2,000 steps per second) with the same input size n, and let them race.',
          'With small n they all finish almost instantly. As n grows, the differences become enormous. That is the whole point of Big-O.',
        ],
        steps: [
          'Four lanes, one per complexity. Each must do f(n) steps.',
          'Go! Each bar fills at the same speed: 2,000 steps per second.',
          'O(1) and O(n) finish almost immediately; O(n log n) is close behind.',
          'O(n²) is still running, far behind the others.',
          'Now raise n to 1,000 and restart. The gap gets dramatically bigger.',
        ],
        question: {
          q: 'For a really large input, which will finish first?',
          options: ['O(n²)', 'O(n log n)', 'They always tie', 'Depends only on the computer'],
          answer: 1,
          why: 'For large n, n log n grows far more slowly than n², whatever the hardware.',
        },
      },
    ],
    quiz: [
      {
        q: 'Which grows fastest as n gets large?',
        options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
        answer: 3,
        why: 'n² outgrows n log n, which outgrows n, which outgrows a constant.',
      },
      {
        q: 'Two nested loops, each over all n items. What is the complexity?',
        options: ['O(n)', 'O(2n)', 'O(n²)', 'O(log n)'],
        answer: 2,
        why: 'n iterations × n iterations = n².',
      },
      {
        q: 'What is the Big-O of `3n + 10` steps?',
        options: ['O(3n + 10)', 'O(n)', 'O(1)', 'O(n²)'],
        answer: 1,
        why: 'Big-O drops constants and lower-order terms, leaving O(n).',
      },
      {
        q: 'Looking up a key in a hash map is typically…',
        options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
        answer: 0,
        why: 'Hash maps jump straight to the right bucket: constant time on average.',
      },
    ],
  },
  classification,
  evaluation,
  pythonr,
  dataprep,
  statistics,
  ml,
  deep,
  sql,
  bigdata,
  viz,
  ethics,
];

// Add "Why it matters", code snippets and takeaways to chapters 1 to 4.
for (const c of chapters) {
  const d = DEPTH[c.id];
  if (!d) continue;
  c.takeaways ??= d.takeaways;
  c.lessons.forEach((l, i) => {
    l.why ??= d.lessons[i]?.why;
    l.code ??= d.lessons[i]?.code;
  });
}

export const getChapter = (id) => chapters.find((c) => c.id === id);
export const totalLessons = chapters.reduce((s, c) => s + c.lessons.length, 0);
