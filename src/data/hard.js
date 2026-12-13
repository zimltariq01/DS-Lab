// Hard Problems: multi-step problems per chapter with a worked solution revealed on demand.
// `check` (optional): { value, tol } lets the learner type a number and get it marked.
const o = (en, ur = en) => ({ en, ur });
const h = (id, ch, title, problem, check, steps, extra = {}) => ({ id, ch, title, problem, check, steps, ...extra });

export const HARD = [
  // 1 Regression
  h(
    'h-reg-1',
    'regression',
    o('Least squares by hand', 'Haath se least squares'),
    o(
      'Four made-up points: (1, 2), (2, 3), (3, 5), (4, 6). Find the least-squares slope **m** and intercept **b**, then predict y at x = 6. Enter **m**.',
      'Chaar farzi points: (1, 2), (2, 3), (3, 5), (4, 6). Least-squares slope **m** aur intercept **b** nikalein, phir x = 6 par y batayein. **m** likhein.'
    ),
    { value: 1.4, tol: 0.01 },
    [
      o('Means: x̄ = 2.5, ȳ = 4.', 'Means: x̄ = 2.5, ȳ = 4.'),
      o('Deviations x − x̄: −1.5, −0.5, 0.5, 1.5. Deviations y − ȳ: −2, −1, 1, 2.', 'x − x̄: −1.5, −0.5, 0.5, 1.5. y − ȳ: −2, −1, 1, 2.'),
      o('Σ(x − x̄)(y − ȳ) = 3 + 0.5 + 0.5 + 3 = 7. Σ(x − x̄)² = 2.25 + 0.25 + 0.25 + 2.25 = 5.'),
      o('m = 7 / 5 = **1.4**. b = ȳ − m·x̄ = 4 − 3.5 = **0.5**.'),
      o(
        'Prediction at x = 6: 1.4·6 + 0.5 = **8.9**. (That is outside the data range 1–4, so treat it with care.)',
        'x = 6 par: 1.4·6 + 0.5 = **8.9**. (Yeh data ki range 1–4 se bahar hai, ehtiyaat se.)'
      ),
    ],
    { solutionCode: 'import numpy as np\nx = np.array([1, 2, 3, 4]); y = np.array([2, 3, 5, 6])\nm, b = np.polyfit(x, y, 1)   # 1.4, 0.5' }
  ),
  h(
    'h-reg-2',
    'regression',
    o('How good is that line?', 'Woh line kitni achhi hai?'),
    o(
      'For the same four points and the line ŷ = 1.4x + 0.5, compute SSE, SST and **R²**. Enter R².',
      'Unhi chaar points aur line ŷ = 1.4x + 0.5 ke liye SSE, SST aur **R²** nikalein. R² likhein.'
    ),
    { value: 0.98, tol: 0.005 },
    [
      o('Predictions: 1.9, 3.3, 4.7, 6.1. Residuals y − ŷ: 0.1, −0.3, 0.3, −0.1.', 'Predictions: 1.9, 3.3, 4.7, 6.1. Residuals y − ŷ: 0.1, −0.3, 0.3, −0.1.'),
      o('SSE = 0.01 + 0.09 + 0.09 + 0.01 = **0.2**.'),
      o('SST = Σ(y − ȳ)² = 4 + 1 + 1 + 4 = **10**.'),
      o(
        'R² = 1 − SSE/SST = 1 − 0.02 = **0.98**. The line explains 98% of the variation in y.',
        'R² = 1 − SSE/SST = 1 − 0.02 = **0.98**. Line y ke 98% farq ko samjhati hai.'
      ),
    ]
  ),
  // 2 Clustering
  h(
    'h-clu-1',
    'clustering',
    o('K-Means from a bad start', 'Buri shuruaat se K-Means'),
    o(
      'Points A(1,1), B(1,2), C(5,5), D(6,5), E(5,6). K = 2 with starting centroids c₁ = (1,1) and c₂ = (1,2). Run K-Means until it stops. What is the **x-coordinate of c₂ after the first update**?',
      'Points A(1,1), B(1,2), C(5,5), D(6,5), E(5,6). K = 2, shuruati centroids c₁ = (1,1) aur c₂ = (1,2). K-Means rukne tak chalayein. **Pehle update ke baad c₂ ka x-coordinate** kya hai?'
    ),
    { value: 4.25, tol: 0.01 },
    [
      o(
        'Assign: A is at c₁ (distance 0). B is at c₂. C, D and E are all a little closer to c₂ (for C: √25 = 5 vs √32 ≈ 5.66).',
        'Assign: A c₁ par (faasla 0). B c₂ par. C, D aur E sab c₂ ke thore qareeb (C: √25 = 5 vs √32 ≈ 5.66).'
      ),
      o(
        'Update: c₁ = A = (1, 1). c₂ = mean of B, C, D, E = (17/4, 18/4) = **(4.25, 4.5)**.',
        'Update: c₁ = A = (1, 1). c₂ = B, C, D, E ka mean = (17/4, 18/4) = **(4.25, 4.5)**.'
      ),
      o(
        'Assign again: B is now 1 away from c₁ but about 4.1 from c₂, so B moves to cluster 1.',
        'Dobara assign: B ab c₁ se 1 aur c₂ se taqreeban 4.1 door, to B cluster 1 mein.'
      ),
      o(
        'Update: c₁ = (1, 1.5), c₂ = (16/3, 16/3) ≈ (5.33, 5.33). Nothing changes after this: converged.',
        'Update: c₁ = (1, 1.5), c₂ = (16/3, 16/3) ≈ (5.33, 5.33). Is ke baad kuch nahi badalta: converge.'
      ),
    ]
  ),
  h(
    'h-clu-2',
    'clustering',
    o('Inertia of the final clusters', 'Aakhri clusters ka inertia'),
    o(
      'Using the converged clusters from the previous problem (c₁ = (1, 1.5) with A, B; c₂ = (16/3, 16/3) with C, D, E), compute the **inertia** (sum of squared distances to own centroid).',
      'Pichle sawal ke aakhri clusters (c₁ = (1, 1.5) mein A, B; c₂ = (16/3, 16/3) mein C, D, E) se **inertia** nikalein (apne centroid tak squared faaslon ka majmooa).'
    ),
    { value: 1.833, tol: 0.01 },
    [
      o('Cluster 1: A and B are each 0.5 away vertically: 0.25 + 0.25 = 0.5.', 'Cluster 1: A aur B dono 0.5 door: 0.25 + 0.25 = 0.5.'),
      o(
        'Cluster 2: C is (−1/3, −1/3) away → 2/9. D is (2/3, −1/3) → 5/9. E is (−1/3, 2/3) → 5/9. Sum 12/9 ≈ 1.333.',
        'Cluster 2: C (−1/3, −1/3) → 2/9. D (2/3, −1/3) → 5/9. E (−1/3, 2/3) → 5/9. Majmooa 12/9 ≈ 1.333.'
      ),
      o('Inertia = 0.5 + 1.333 = **1.833**.'),
    ]
  ),
  // 3 Neural network
  h(
    'h-nn-1',
    'neural-network',
    o('A forward pass by hand', 'Haath se forward pass'),
    o(
      'Input x = (1, 2). Hidden layer (ReLU): h₁ = relu(1·x₁ − 1·x₂ + 0), h₂ = relu(0.5·x₁ + 0.5·x₂ − 1). Output (linear): ŷ = 2·h₁ + 3·h₂ + 0.5. Find **ŷ**.',
      'Input x = (1, 2). Hidden layer (ReLU): h₁ = relu(1·x₁ − 1·x₂ + 0), h₂ = relu(0.5·x₁ + 0.5·x₂ − 1). Output (linear): ŷ = 2·h₁ + 3·h₂ + 0.5. **ŷ** nikalein.'
    ),
    { value: 2, tol: 0.001 },
    [
      o('h₁ = relu(1 − 2) = relu(−1) = **0**. ReLU switches this neuron off.', 'h₁ = relu(1 − 2) = relu(−1) = **0**. ReLU is neuron ko band kar deta hai.'),
      o('h₂ = relu(0.5 + 1 − 1) = relu(0.5) = **0.5**.'),
      o('ŷ = 2·0 + 3·0.5 + 0.5 = **2.0**.'),
    ],
    {
      solutionCode:
        'import numpy as np\nW1 = np.array([[1, -1], [0.5, 0.5]]); b1 = np.array([0, -1])\nh = np.maximum(0, W1 @ np.array([1, 2]) + b1)   # [0, 0.5]\ny = np.array([2, 3]) @ h + 0.5                    # 2.0',
    }
  ),
  h(
    'h-nn-2',
    'neural-network',
    o('One gradient step', 'Ek gradient qadam'),
    o(
      'Model ŷ = w·x with w = 3. One example: x = 2, y = 10. Loss L = (ŷ − y)². Learning rate 0.05. What is **w after one step**? Does the loss go down?',
      'Model ŷ = w·x, w = 3. Ek misaal: x = 2, y = 10. Loss L = (ŷ − y)². Learning rate 0.05. **Ek qadam ke baad w** kya hai? Kya loss kam hota hai?'
    ),
    { value: 3.8, tol: 0.001 },
    [
      o('ŷ = 6, so the error is 6 − 10 = −4 and L = 16.', 'ŷ = 6, error 6 − 10 = −4 aur L = 16.'),
      o('dL/dw = 2(ŷ − y)·x = 2·(−4)·2 = **−16**.'),
      o('w ← w − lr·gradient = 3 − 0.05·(−16) = **3.8**.'),
      o('New ŷ = 7.6, new loss = 2.4² = 5.76. It fell from 16.', 'Naya ŷ = 7.6, naya loss = 2.4² = 5.76. 16 se gira.'),
    ]
  ),
  // 4 Big-O
  h(
    'h-bo-1',
    'big-o',
    o('Where does the better algorithm win?', 'Behtar algorithm kahan jeetta hai?'),
    o(
      'Algorithm A takes n² steps. Algorithm B takes 50·n·log₂ n steps. Roughly from which **n** is B faster? (Within ±10.)',
      'Algorithm A n² qadam leta hai. Algorithm B 50·n·log₂ n. Taqreeban kis **n** se B tez hai? (±10 ke andar.)'
    ),
    { value: 440, tol: 10 },
    [
      o('B is faster when n² > 50·n·log₂ n, i.e. when n > 50·log₂ n.', 'B tab tez jab n² > 50·n·log₂ n, yaani n > 50·log₂ n.'),
      o(
        'Try n = 256: 50·8 = 400 > 256, so A still wins. n = 512: 50·9 = 450 < 512, B wins.',
        'n = 256: 50·8 = 400 > 256, A jeetta. n = 512: 50·9 = 450 < 512, B jeetta.'
      ),
      o(
        'Narrow down: n = 438 gives 50·8.775 ≈ 438.7 (A), n = 440 gives 50·8.78 ≈ 439 (B). The crossover is about **n ≈ 439**.',
        'Qareeb jaayein: n = 438 par 50·8.775 ≈ 438.7 (A), n = 440 par 50·8.78 ≈ 439 (B). Mod taqreeban **n ≈ 439**.'
      ),
      o(
        'Lesson: constants matter for small inputs; growth rate wins for large ones.',
        'Sabaq: chhote inputs par constants aham; bare par growth rate jeetta hai.'
      ),
    ]
  ),
  h(
    'h-bo-2',
    'big-o',
    o('Two-sum at scale', 'Bare paimaane par two-sum'),
    o(
      'This function checks every pair. For n = 100,000 numbers it does about n²/2 comparisons. At 10⁸ comparisons per second, how many **seconds** does it take in the worst case?',
      'Yeh function har jora check karta hai. n = 100,000 numbers par taqreeban n²/2 muqablay. 10⁸ muqablay fi second par worst case mein kitne **seconds**?'
    ),
    { value: 50, tol: 1 },
    [
      o('n²/2 = 10¹⁰ / 2 = 5 × 10⁹ comparisons.', 'n²/2 = 10¹⁰ / 2 = 5 × 10⁹ muqablay.'),
      o('5 × 10⁹ / 10⁸ = **50 seconds**.'),
      o(
        'With a set you check each number once for its partner: about n = 10⁵ steps, roughly 1 millisecond.',
        'Set ke saath har number ka saathi ek dafa check: taqreeban n = 10⁵ qadam, taqreeban 1 millisecond.'
      ),
    ],
    {
      code: 'def has_pair(nums, target):           # O(n²)\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target: return True\n    return False\n\ndef has_pair_fast(nums, target):      # O(n)\n    seen = set()\n    for v in nums:\n        if target - v in seen: return True\n        seen.add(v)\n    return False',
    }
  ),
  // 5 Classification
  h(
    'h-cls-1',
    'classification',
    o('How many hours for 90%?', '90% ke liye kitne ghante?'),
    o(
      'A logistic model: P(pass) = σ(z), z = −4 + 0.8·hours + 0.02·attendance. A student with 80% attendance wants P(pass) = 0.9. How many **hours** do they need?',
      'Logistic model: P(pass) = σ(z), z = −4 + 0.8·hours + 0.02·attendance. 80% haazri wala student P(pass) = 0.9 chahta hai. Kitne **ghante** chahiye?'
    ),
    { value: 5.75, tol: 0.02 },
    [
      o('σ(z) = 0.9 means z = ln(0.9 / 0.1) = ln 9 ≈ **2.197**.', 'σ(z) = 0.9 ka matlab z = ln(0.9 / 0.1) = ln 9 ≈ **2.197**.'),
      o(
        'Plug in attendance: −4 + 0.02·80 = −2.4, so 0.8·hours = 2.197 + 2.4 = 4.597.',
        'Haazri daalein: −4 + 0.02·80 = −2.4, to 0.8·hours = 2.197 + 2.4 = 4.597.'
      ),
      o('hours = 4.597 / 0.8 ≈ **5.75**.'),
      o('Check: at 3 hours z = 0 and P = 0.5, the decision boundary.', 'Jaanch: 3 ghante par z = 0 aur P = 0.5, decision boundary.'),
    ]
  ),
  h(
    'h-cls-2',
    'classification',
    o('k-NN on scaled features', 'Scaled features par k-NN'),
    o(
      'Scaled training points (hours, attendance): A(0.4, 0.6) pass, B(0.7, 0.4) fail, C(0.5, 0.9) pass, D(0.2, 0.3) fail, E(0.6, 0.55) pass. Query Q = (0.5, 0.5). With k = 3, **how many of the 3 nearest neighbours pass**, and what is predicted?',
      'Scaled training points (hours, attendance): A(0.4, 0.6) pass, B(0.7, 0.4) fail, C(0.5, 0.9) pass, D(0.2, 0.3) fail, E(0.6, 0.55) pass. Query Q = (0.5, 0.5). k = 3 par **3 qareebi neighbours mein kitne pass**, aur prediction kya?'
    ),
    { value: 2, tol: 0 },
    [
      o('Distances from Q: E ≈ 0.112, A ≈ 0.141, B ≈ 0.224, D ≈ 0.361, C = 0.4.', 'Q se faasle: E ≈ 0.112, A ≈ 0.141, B ≈ 0.224, D ≈ 0.361, C = 0.4.'),
      o('The 3 nearest are E (pass), A (pass), B (fail): **2 pass**.', '3 qareeb tareen E (pass), A (pass), B (fail): **2 pass**.'),
      o('Majority vote → **pass**. With k = 5 it is 3 pass vs 2 fail: still pass.', 'Majority vote → **pass**. k = 5 par 3 pass vs 2 fail: phir bhi pass.'),
    ]
  ),
  // 6 Evaluation
  h(
    'h-ev-1',
    'evaluation',
    o('Accuracy hides the story', 'Accuracy kahani chhupati hai'),
    o(
      'Screening 1,000 people, 50 of whom are sick. The model flags 135 people: 40 really sick, 95 healthy. Compute accuracy, precision, recall and **F1**. Enter F1.',
      '1,000 log screen, jin mein 50 beemar. Model 135 ko flag karta hai: 40 waqai beemar, 95 sehatmand. Accuracy, precision, recall aur **F1** nikalein. F1 likhein.'
    ),
    { value: 0.432, tol: 0.005 },
    [
      o('TP = 40, FP = 95, FN = 50 − 40 = 10, TN = 950 − 95 = 855.'),
      o('Accuracy = (40 + 855) / 1000 = **0.895**: looks fine.', 'Accuracy = (40 + 855) / 1000 = **0.895**: theek lagta hai.'),
      o('Precision = 40 / 135 ≈ **0.296**. Recall = 40 / 50 = **0.8**.'),
      o(
        'F1 = 2·P·R / (P + R) = 2·0.296·0.8 / 1.096 ≈ **0.432**. Most flags are false alarms.',
        'F1 = 2·P·R / (P + R) = 2·0.296·0.8 / 1.096 ≈ **0.432**. Zyada tar flags jhoote alarm hain.'
      ),
    ]
  ),
  h(
    'h-ev-2',
    'evaluation',
    o('Report a cross-validation result', 'Cross-validation ka nateeja batayein'),
    o(
      '5-fold CV accuracies: 0.82, 0.78, 0.85, 0.80, 0.75. Give the mean and the **sample standard deviation**. Enter the sd.',
      '5-fold CV accuracies: 0.82, 0.78, 0.85, 0.80, 0.75. Mean aur **sample standard deviation** batayein. sd likhein.'
    ),
    { value: 0.0381, tol: 0.001 },
    [
      o('Mean = 4.00 / 5 = **0.80**.'),
      o('Deviations: 0.02, −0.02, 0.05, 0, −0.05. Squares sum to 0.0058.', 'Deviations: 0.02, −0.02, 0.05, 0, −0.05. Squares ka majmooa 0.0058.'),
      o('Sample variance = 0.0058 / (5 − 1) = 0.00145. sd = √0.00145 ≈ **0.038**.'),
      o(
        'Report: 0.80 ± 0.04 across folds. A single split could have shown anything from 0.75 to 0.85.',
        'Batayein: folds par 0.80 ± 0.04. Ek split 0.75 se 0.85 tak kuch bhi dikha sakta tha.'
      ),
    ]
  ),
  // 7 Python & R
  h(
    'h-py-1',
    'python-r',
    o('Predict the output', 'Output ka andaaza'),
    o('What does this print? Then write the same thing in R with dplyr.', 'Yeh kya print karta hai? Phir yahi R mein dplyr se likhein.'),
    { value: 2, tol: 0 },
    [
      o(
        'Group means: Karachi (45 + 91)/2 = 68, Lahore (72 + 88)/2 = 80, Multan (58 + 66)/2 = 62.',
        'Group means: Karachi (45 + 91)/2 = 68, Lahore (72 + 88)/2 = 80, Multan (58 + 66)/2 = 62.'
      ),
      o('Compared with 65: True, True, False. `.sum()` counts the Trues: **2**.', '65 se muqabla: True, True, False. `.sum()` Trues ginta hai: **2**.'),
      o('R: `df |> group_by(city) |> summarise(m = mean(marks)) |> summarise(sum(m > 65))`.'),
    ],
    {
      code: 'import pandas as pd\ndf = pd.DataFrame({"city": ["Lahore", "Lahore", "Karachi", "Karachi", "Multan", "Multan"],\n                   "marks": [72, 88, 45, 91, 58, 66]})\nprint((df.groupby("city")["marks"].mean() > 65).sum())',
    }
  ),
  h(
    'h-py-2',
    'python-r',
    o('Vectorise it', 'Isay vectorise karein'),
    o(
      'Rewrite the loop without a loop in NumPy and in R, and give the **result**.',
      'Loop ke baghair NumPy aur R mein dobara likhein, aur **nateeja** batayein.'
    ),
    { value: 220, tol: 0 },
    [
      o(
        'The loop adds the squares of the even numbers 2, 4, 6, 8, 10: 4 + 16 + 36 + 64 + 100 = **220**.',
        'Loop juft numbers 2, 4, 6, 8, 10 ke squares jorta hai: 4 + 16 + 36 + 64 + 100 = **220**.'
      ),
      o('NumPy: `x = np.arange(1, 11); (x[x % 2 == 0] ** 2).sum()`.'),
      o(
        'R: `x <- 1:10; sum(x[x %% 2 == 0]^2)`. Note R’s modulo is `%%` and ranges include both ends.',
        'R: `x <- 1:10; sum(x[x %% 2 == 0]^2)`. R ka modulo `%%` hai aur ranges dono siron samait.'
      ),
    ],
    { code: 'total = 0\nfor i in range(1, 11):\n    if i % 2 == 0:\n        total += i ** 2\nprint(total)' }
  ),
  // 8 Data prep
  h(
    'h-dp-1',
    'data-prep',
    o('Distance before and after scaling', 'Scaling se pehle aur baad faasla'),
    o(
      'Hours have mean 4, sd 2. Attendance has mean 75, sd 10. Student A: 6 h, 70%. Student B: 2 h, 80%. Compute the Euclidean distance raw and after z-scoring. Enter the **z-scored distance**.',
      'Ghanton ka mean 4, sd 2. Haazri mean 75, sd 10. Student A: 6 h, 70%. Student B: 2 h, 80%. Kachcha aur z-score ke baad Euclidean faasla nikalein. **z-score wala faasla** likhein.'
    ),
    { value: 2.236, tol: 0.01 },
    [
      o(
        'Raw: √(4² + 10²) = √116 ≈ 10.77. Attendance supplies 100/116 ≈ 86% of the squared distance.',
        'Kachcha: √(4² + 10²) = √116 ≈ 10.77. Haazri squared faasle ka 100/116 ≈ 86% deti hai.'
      ),
      o('z-scores: A = ((6 − 4)/2, (70 − 75)/10) = (1, −0.5). B = (−1, 0.5).'),
      o(
        'Scaled distance: √(2² + 1²) = √5 ≈ **2.236**. Now hours supply 80% of it: the 4-hour gap is the bigger difference in standard units.',
        'Scaled faasla: √(2² + 1²) = √5 ≈ **2.236**. Ab ghante 80% dete hain: standard units mein 4 ghante ka farq bara hai.'
      ),
    ]
  ),
  h(
    'h-dp-2',
    'data-prep',
    o('Clean, then impute', 'Pehle saaf, phir impute'),
    o(
      'Section A marks: 60, 70, missing, 90, 700. The 700 is a typo for 70. Fix the typo, fill the missing value with the median, and give the **mean of the cleaned column**.',
      'Section A ke marks: 60, 70, missing, 90, 700. 700 asal mein 70 ka typo hai. Typo theek karein, missing ko median se bharein, aur **saaf column ka mean** batayein.'
    ),
    { value: 72, tol: 0.01 },
    [
      o(
        'If you imputed first, the mean of 60, 70, 90, 700 is 230: an impossible fill.',
        'Agar pehle impute karte to 60, 70, 90, 700 ka mean 230: na-mumkin value.'
      ),
      o('Fix the typo: 60, 70, 90, 70. Median = (70 + 70)/2 = **70**.'),
      o('Filled column: 60, 70, 70, 90, 70. Mean = 360 / 5 = **72**.'),
    ],
    { solutionCode: 'df.loc[df.marks > 100, "marks"] /= 10\ndf["marks"] = df["marks"].fillna(df["marks"].median())\ndf["marks"].mean()   # 72' }
  ),
  // 9 Statistics
  h(
    'h-st-1',
    'statistics',
    o('A 95% confidence interval', '95% confidence interval'),
    o(
      'A sample of 64 made-up households has mean income 72 (thousand Rs) and sd 48. Build a 95% confidence interval for the mean. Enter the **upper bound**.',
      '64 farzi gharon ke sample ki mean aamdani 72 (hazaar Rs) aur sd 48. Mean ke liye 95% confidence interval banayein. **Upar wali had** likhein.'
    ),
    { value: 83.76, tol: 0.05 },
    [
      o('Standard error = 48 / √64 = 48 / 8 = **6**.'),
      o('95% uses about 1.96 standard errors: 1.96 · 6 = 11.76.', '95% taqreeban 1.96 standard errors: 1.96 · 6 = 11.76.'),
      o('Interval: 72 ± 11.76 = **[60.24, 83.76]**.'),
      o('Quadrupling the sample to 256 would halve the width (√4 = 2).', 'Sample chaar guna (256) karne se chaurai aadhi (√4 = 2).'),
    ]
  ),
  h(
    'h-st-2',
    'statistics',
    o('Is it spam?', 'Kya yeh spam hai?'),
    o(
      '40% of messages are spam. The word “free” appears in 30% of spam and 2% of normal messages. A message contains “free”. What is **P(spam | free)**?',
      '40% messages spam hain. Lafz “free” 30% spam aur 2% normal messages mein. Ek message mein “free” hai. **P(spam | free)** kya hai?'
    ),
    { value: 0.909, tol: 0.005 },
    [
      o(
        'P(free and spam) = 0.3 · 0.4 = 0.12. P(free and normal) = 0.02 · 0.6 = 0.012.',
        'P(free aur spam) = 0.3 · 0.4 = 0.12. P(free aur normal) = 0.02 · 0.6 = 0.012.'
      ),
      o('P(free) = 0.12 + 0.012 = 0.132.'),
      o('P(spam | free) = 0.12 / 0.132 ≈ **0.909**.'),
      o('Naive Bayes multiplies such word likelihoods for every word in the message.', 'Naive Bayes message ke har lafz ki aisi likelihoods zarb karta hai.'),
    ]
  ),
  // 10 ML
  h(
    'h-ml-1',
    'machine-learning',
    o('Score a split with Gini', 'Gini se split ka score'),
    o(
      '10 students: 6 pass, 4 fail. Split “hours ≤ 3” sends 4 students left (1 pass, 3 fail) and 6 right (5 pass, 1 fail). Compute the parent Gini, both child Ginis and the **weighted Gini after the split**.',
      '10 students: 6 pass, 4 fail. Split “hours ≤ 3” 4 ko baayen (1 pass, 3 fail) aur 6 ko daayen (5 pass, 1 fail) bhejta hai. Parent Gini, dono bachon ki Gini aur **split ke baad weighted Gini** nikalein.'
    ),
    { value: 0.317, tol: 0.003 },
    [
      o('Parent: 1 − (0.6² + 0.4²) = 1 − 0.52 = **0.48**.'),
      o(
        'Left: 1 − (0.25² + 0.75²) = 0.375. Right: 1 − ((5/6)² + (1/6)²) = 10/36 ≈ 0.278.',
        'Baayen: 1 − (0.25² + 0.75²) = 0.375. Daayen: 1 − ((5/6)² + (1/6)²) = 10/36 ≈ 0.278.'
      ),
      o(
        'Weighted: 0.4 · 0.375 + 0.6 · 0.278 ≈ **0.317**. Gain = 0.48 − 0.317 ≈ 0.163. The tree picks the split with the biggest gain.',
        'Weighted: 0.4 · 0.375 + 0.6 · 0.278 ≈ **0.317**. Faida = 0.48 − 0.317 ≈ 0.163. Tree sab se zyada faide wala split chunta hai.'
      ),
    ]
  ),
  h(
    'h-ml-2',
    'machine-learning',
    o('Ridge in one dimension', 'Ek dimension mein ridge'),
    o(
      'Fit y = w·x (no intercept) to x = 1, 2, 3 and y = 2, 4, 7. The ridge solution is w = Σxy / (Σx² + λ). Find w for λ = 0 and **λ = 7**. Enter w at λ = 7.',
      'x = 1, 2, 3 aur y = 2, 4, 7 par y = w·x (baghair intercept) fit karein. Ridge ka hal w = Σxy / (Σx² + λ). λ = 0 aur **λ = 7** par w nikalein. λ = 7 wala w likhein.'
    ),
    { value: 1.476, tol: 0.005 },
    [
      o('Σxy = 2 + 8 + 21 = 31. Σx² = 1 + 4 + 9 = 14.'),
      o('λ = 0 (ordinary least squares): w = 31/14 ≈ 2.214.'),
      o(
        'λ = 7: w = 31/21 ≈ **1.476**. The penalty shrinks the weight towards 0; it never reaches 0 exactly (lasso can).',
        'λ = 7: w = 31/21 ≈ **1.476**. Saza weight ko 0 ki taraf sukaarti hai; ridge kabhi bilkul 0 nahi (lasso kar sakta hai).'
      ),
    ]
  ),
  // 11 Deep learning
  h(
    'h-dl-1',
    'deep-learning',
    o('Convolve, ReLU, pool', 'Convolve, ReLU, pool'),
    o(
      'A 4×4 image has every row equal to [0, 0, 0, 9]. Apply the 3×3 vertical-edge kernel with every row [−1, 0, 1] (no padding, stride 1), then ReLU, then 2×2 max pooling. What **single number** comes out?',
      '4×4 tasveer ki har row [0, 0, 0, 9] hai. 3×3 vertical-edge kernel (har row [−1, 0, 1]) lagayein (padding nahi, stride 1), phir ReLU, phir 2×2 max pooling. Kaunsa **ek number** nikalta hai?'
    ),
    { value: 27, tol: 0 },
    [
      o('Output size: (4 − 3 + 1) × (4 − 3 + 1) = 2×2.', 'Output size: (4 − 3 + 1) × (4 − 3 + 1) = 2×2.'),
      o(
        'Left positions cover columns 0–2: each row gives −0 + 0 + 0 = 0. Right positions cover columns 1–3: each row gives −0 + 0 + 9 = 9, times 3 rows = 27.',
        'Baayen jagah columns 0–2: har row −0 + 0 + 0 = 0. Daayen jagah columns 1–3: har row −0 + 0 + 9 = 9, 3 rows = 27.'
      ),
      o(
        'Feature map [[0, 27], [0, 27]]. ReLU keeps it. Max pool → **27**: “there is a vertical edge here”.',
        'Feature map [[0, 27], [0, 27]]. ReLU wahi rakhta hai. Max pool → **27**: “yahan vertical edge hai”.'
      ),
    ]
  ),
  h(
    'h-dl-2',
    'deep-learning',
    o('Count the parameters', 'Parameters ginein'),
    o(
      'A small CNN: Conv2D with 32 filters of size 3×3 on an RGB image (3 channels), padding “same”, then 2×2 pooling on a 20×20 input, then Flatten, then Dense(10). How many **trainable parameters** in total?',
      'Chhota CNN: RGB tasveer (3 channels) par 32 filters 3×3 ka Conv2D, padding “same”, phir 20×20 input par 2×2 pooling, phir Flatten, phir Dense(10). Kul kitne **trainable parameters**?'
    ),
    { value: 32906, tol: 0 },
    [
      o(
        'Conv: each filter has 3·3·3 = 27 weights + 1 bias = 28. 32 filters → **896**.',
        'Conv: har filter 3·3·3 = 27 weights + 1 bias = 28. 32 filters → **896**.'
      ),
      o('Pooling has no parameters. Output 10×10×32 = 3,200 values after flattening.', 'Pooling ke parameters nahi. Flatten ke baad 10×10×32 = 3,200 values.'),
      o('Dense: 3,200·10 weights + 10 biases = **32,010**.'),
      o(
        'Total = 896 + 32,010 = **32,906**. Most parameters sit in the dense layer, which is why CNNs pool before it.',
        'Kul = 896 + 32,010 = **32,906**. Zyada tar parameters dense layer mein, isi liye CNN us se pehle pool karte hain.'
      ),
    ]
  ),
  // 12 SQL
  h(
    'h-sql-1',
    'sql',
    o('Spend per city, big cities only', 'Har shehar ka kharch, sirf bare'),
    o(
      'Using the lesson’s customers and orders tables, write a query for total spend per **customer city**, keeping only cities above Rs 3,000, biggest first. What is the **top total**?',
      'Sabaq ke customers aur orders tables se har **customer ke shehar** ka kul kharch nikalein, sirf Rs 3,000 se upar, sab se bara pehle. **Sab se upar ka total** kya hai?'
    ),
    { value: 4900, tol: 0 },
    [
      o(
        'Join so each order knows its customer’s city; the orphan order 112 drops out of an INNER JOIN.',
        'Join karein taake har order ko customer ka shehar pata ho; yateem order 112 INNER JOIN se nikal jaata hai.'
      ),
      o(
        'Totals: Lahore = Ali 2,400 + Fatima 2,500 = **4,900**; Karachi = Ayesha 3,450 + Sana 1,020 = 4,470; Multan 1,200.',
        'Totals: Lahore = Ali 2,400 + Fatima 2,500 = **4,900**; Karachi = Ayesha 3,450 + Sana 1,020 = 4,470; Multan 1,200.'
      ),
      o('HAVING keeps Lahore and Karachi; ORDER BY puts Lahore first.', 'HAVING Lahore aur Karachi rakhta hai; ORDER BY Lahore ko pehle rakhta hai.'),
    ],
    {
      solutionCode:
        'SELECT c.city, SUM(o.amount) AS spend\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nGROUP BY c.city\nHAVING SUM(o.amount) > 3000\nORDER BY spend DESC;',
    }
  ),
  h(
    'h-sql-2',
    'sql',
    o('How tall is the B-tree?', 'B-tree kitna ooncha hai?'),
    o(
      'A table has 10 million rows. Each B-tree page holds 100 keys. About how many **page reads** does an index lookup need? Compare with a full scan.',
      'Table mein 1 crore rows. B-tree ke har page mein 100 keys. Index lookup ko taqreeban kitne **page reads**? Full scan se muqabla karein.'
    ),
    { value: 4, tol: 0 },
    [
      o('Each level multiplies reach by 100: 100, 10⁴, 10⁶, 10⁸.', 'Har level pohanch 100 guna: 100, 10⁴, 10⁶, 10⁸.'),
      o('10⁶ < 10⁷ ≤ 10⁸, so the tree needs **4 levels**: about 4 page reads.', '10⁶ < 10⁷ ≤ 10⁸, to tree ko **4 levels**: taqreeban 4 page reads.'),
      o(
        'A scan checks 5 million rows on average. Even binary search on sorted ids would need about log₂ 10⁷ ≈ 24 steps; wide pages cut that to 4 disk reads.',
        'Scan average 50 lakh rows check karta hai. Tarteeb wali ids par binary search ko bhi taqreeban log₂ 10⁷ ≈ 24 qadam; chaure pages isay 4 disk reads kar dete hain.'
      ),
    ]
  ),
  // 13 Big data
  h(
    'h-bd-1',
    'big-data',
    o('What a combiner saves', 'Combiner kya bachata hai'),
    o(
      'Three mappers each read 1 million words from a vocabulary of 10,000 different words. How many (word, count) pairs cross the network **without** and with a combiner? Enter the **reduction factor**.',
      'Teen mappers har ek 10,000 mukhtalif words ki vocabulary se 10 lakh words parhte hain. Combiner ke **baghair** aur saath kitne (word, count) jore network par jaate hain? **Kami ka factor** likhein.'
    ),
    { value: 100, tol: 0 },
    [
      o('Without: one pair per word = 3 × 10⁶ pairs.', 'Baghair: har word ka ek jora = 3 × 10⁶ jore.'),
      o(
        'With a combiner each mapper sends at most one pair per distinct word: ≤ 3 × 10⁴ pairs.',
        'Combiner ke saath har mapper har mukhtalif word ka zyada se zyada ek jora: ≤ 3 × 10⁴ jore.'
      ),
      o('Reduction: 3 × 10⁶ / 3 × 10⁴ = **100×** less shuffle traffic.', 'Kami: 3 × 10⁶ / 3 × 10⁴ = **100 guna** kam shuffle traffic.'),
    ]
  ),
  h(
    'h-bd-2',
    'big-data',
    o('Time versus money', 'Waqt aur paisa'),
    o(
      'A job takes 10 hours on one machine and is 95% parallel. Machines cost Rs 100 per hour each. Using Amdahl’s law, find the run time and the **total cost with 16 machines**, and compare with 64 machines.',
      'Ek kaam ek machine par 10 ghante leta hai aur 95% parallel hai. Har machine Rs 100 fi ghanta. Amdahl ke qanoon se 16 machines ke saath waqt aur **kul kharch** nikalein, aur 64 machines se muqabla karein.'
    ),
    { value: 1750, tol: 5 },
    [
      o(
        'Time(n) = 10 · (0.05 + 0.95/n). For n = 16: 10 · (0.05 + 0.0594) ≈ **1.094 h**.',
        'Time(n) = 10 · (0.05 + 0.95/n). n = 16: 10 · (0.05 + 0.0594) ≈ **1.094 h**.'
      ),
      o('Cost = 16 machines × 1.094 h × Rs 100 ≈ **Rs 1,750**.', 'Kharch = 16 machines × 1.094 h × Rs 100 ≈ **Rs 1,750**.'),
      o(
        'n = 64: time ≈ 0.648 h but cost ≈ 64 × 0.648 × 100 ≈ Rs 4,150. 4× the machines saves 27 minutes and costs 2.4× more.',
        'n = 64: waqt ≈ 0.648 h magar kharch ≈ 64 × 0.648 × 100 ≈ Rs 4,150. 4 guna machines 27 minute bachati hain aur 2.4 guna mehngi.'
      ),
    ]
  ),
  // 14 Visualisation
  h(
    'h-viz-1',
    'visualization',
    o('Build Simpson’s paradox', 'Simpson ka paradox banayein'),
    o(
      'Made-up hospital data. X: mild 190/200 recover, severe 240/300. Y: mild 450/500, severe 35/50. Which is better in each group? Compute both overall rates. Enter **Y’s overall recovery rate in %**.',
      'Farzi hospital data. X: halke 190/200 theek, shadeed 240/300. Y: halke 450/500, shadeed 35/50. Har group mein kaun behtar? Dono ke kul rates nikalein. **Y ka kul recovery rate %** likhein.'
    ),
    { value: 88.2, tol: 0.1 },
    [
      o('Mild: X 95% vs Y 90%. Severe: X 80% vs Y 70%. X is better in both.', 'Halke: X 95% vs Y 90%. Shadeed: X 80% vs Y 70%. X dono mein behtar.'),
      o(
        'Overall X = 430/500 = 86%. Overall Y = 485/550 ≈ **88.2%**. Y looks better overall!',
        'Kul X = 430/500 = 86%. Kul Y = 485/550 ≈ **88.2%**. Kul mila kar Y behtar lagta hai!'
      ),
      o(
        'Why: 60% of X’s patients are severe, only 9% of Y’s. Standardised to a 50/50 mix: X 87.5%, Y 80%.',
        'Wajah: X ke 60% mareez shadeed, Y ke sirf 9%. 50/50 mix par: X 87.5%, Y 80%.'
      ),
    ]
  ),
  h(
    'h-viz-2',
    'visualization',
    o('Measure and fix a misleading chart', 'Gumraah chart naapein aur theek karein'),
    o(
      'A bar chart shows sales rising from 120 to 132 with the y-axis starting at 110. Compute the **lie factor**, then describe an honest version.',
      'Bar chart sales ko 120 se 132 dikhata hai, y-axis 110 se. **Lie factor** nikalein, phir imaandar version batayein.'
    ),
    { value: 12, tol: 0.05 },
    [
      o('Drawn lengths: 10 and 22, a +120% change on screen.', 'Bani lambaiyan: 10 aur 22, screen par +120% tabdeeli.'),
      o('Real change: 132/120 − 1 = +10%.', 'Asal tabdeeli: 132/120 − 1 = +10%.'),
      o('Lie factor = 120% / 10% = **12**.'),
      o(
        'Honest: start bars at 0 and label “+10%”, or show a line chart of the trend with clear axis labels.',
        'Imaandar: bars 0 se aur “+10%” label, ya wazeh axis labels ke saath rujhan ka line chart.'
      ),
    ]
  ),
  // 15 Ethics
  h(
    'h-eth-1',
    'ethics',
    o('Reach k = 4', 'k = 4 tak pohanchein'),
    o(
      'Counts of (age band, sector, gender): (20s, G-9, F) 3, (20s, G-9, M) 1, (30s, F-7, F) 4, (30s, F-7, M) 2. What is k now? If gender is removed from the release, what is the **new k**?',
      '(umar band, sector, jins) ki ginti: (20s, G-9, F) 3, (20s, G-9, M) 1, (30s, F-7, F) 4, (30s, F-7, M) 2. Abhi k kya hai? Agar jins release se hata dein to **naya k**?'
    ),
    { value: 4, tol: 0 },
    [
      o(
        'Now k = smallest group = **1**: the one man in his 20s in G-9 is identifiable.',
        'Abhi k = sab se chhota group = **1**: G-9 mein 20s ka akela mard pehchana ja sakta hai.'
      ),
      o(
        'Without gender the groups merge: (20s, G-9) = 3 + 1 = 4, (30s, F-7) = 4 + 2 = 6.',
        'Jins ke baghair groups milte hain: (20s, G-9) = 3 + 1 = 4, (30s, F-7) = 4 + 2 = 6.'
      ),
      o(
        'New k = **4**. Then check l-diversity: each group should hold several different diagnoses.',
        'Naya k = **4**. Phir l-diversity dekhein: har group mein kai mukhtalif tashkhees honi chahiyein.'
      ),
    ]
  ),
  h(
    'h-eth-2',
    'ethics',
    o('How noisy is private?', 'Private kitna shor wala?'),
    o(
      'A count is released with Laplace noise, ε = 0.5 (sensitivity 1). The scale is b = 1/ε. What is the probability that the noise is **larger than 4** in size? (For Laplace, P(|noise| > t) = e^(−t/b).)',
      'Ek count Laplace shor ke saath jaari, ε = 0.5 (sensitivity 1). Scale b = 1/ε. Shor ka size **4 se zyada** hone ka imkaan? (Laplace ke liye P(|noise| > t) = e^(−t/b).)'
    ),
    { value: 0.135, tol: 0.003 },
    [
      o('b = 1 / 0.5 = 2.'),
      o('P(|noise| > 4) = e^(−4/2) = e^(−2) ≈ **0.135**.'),
      o(
        'So about 1 release in 7 is off by more than 4. Raising ε to 2 makes that e^(−8) ≈ 0.0003, but gives less privacy.',
        'Yaani taqreeban 7 mein se 1 release 4 se zyada ghalat. ε ko 2 karne se e^(−8) ≈ 0.0003, magar privacy kam.'
      ),
    ]
  ),
  h(
    'h-eth-3',
    'ethics',
    o('Brute-force a leaked hash', 'Leak hash ko brute-force'),
    o(
      'A password is 8 lowercase letters. An attacker with a leaked bcrypt hash can test 10,000 guesses per second. How many **days** to try every possibility? How does adding 2 digits change it?',
      'Password 8 chhote angrezi huroof ka hai. Leak bcrypt hash wala hamla awar 10,000 andaaze fi second test kar sakta hai. Har imkaan aazmaane mein kitne **din**? 2 hindse jorne se kya farq?'
    ),
    { value: 242, tol: 2 },
    [
      o('Possibilities: 26⁸ ≈ 2.09 × 10¹¹.', 'Imkaanaat: 26⁸ ≈ 2.09 × 10¹¹.'),
      o('Seconds: 2.09 × 10¹¹ / 10⁴ ≈ 2.09 × 10⁷ s. Days: ÷ 86,400 ≈ **242 days**.', 'Seconds: 2.09 × 10¹¹ / 10⁴ ≈ 2.09 × 10⁷ s. Din: ÷ 86,400 ≈ **242 din**.'),
      o(
        'Ten characters from 36 symbols: 36¹⁰ ≈ 3.7 × 10¹⁵, about 11,600 years. With a fast unsalted hash at 10¹⁰ guesses/s the 8-letter password falls in 21 seconds.',
        '36 symbols ke das huroof: 36¹⁰ ≈ 3.7 × 10¹⁵, taqreeban 11,600 saal. Tez be-salt hash (10¹⁰ andaaze/s) par 8 huroof wala password 21 second mein toot jaata hai.'
      ),
    ]
  ),
];
