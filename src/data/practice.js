// Practice bank: mixed questions from every chapter, with answers and explanations.
// Ids are stable (progress is stored by id). `code` (optional) is shown under the question.
const q = (id, ch, question, options, answer, why, code) => ({ id, ch, q: question, options, answer, why, code });
const o = (en, ur = en) => ({ en, ur });

export const PRACTICE = [
  // 1 Regression
  q(
    'p-reg-1',
    'regression',
    o('A line is ŷ = 2x + 5. What does it predict for x = 10?', 'Line ŷ = 2x + 5 hai. x = 10 par kya batati hai?'),
    [o('20'), o('25'), o('15'), o('30')],
    1,
    o('2 × 10 + 5 = 25.')
  ),
  q(
    'p-reg-2',
    'regression',
    o('Residuals of a fit are 3, −1, −2. What is the MSE?', 'Ek fit ke residuals 3, −1, −2 hain. MSE kya hai?'),
    [o('0'), o('2'), o('14/3 ≈ 4.67'), o('6')],
    2,
    o('(9 + 1 + 4) / 3 = 14/3.')
  ),
  q(
    'p-reg-3',
    'regression',
    o('R² = 0.81 means…', 'R² = 0.81 ka matlab…'),
    [
      o('81% of points lie on the line', '81% points line par hain'),
      o('the line explains 81% of the variance in y', 'line y ke variance ka 81% samjhati hai'),
      o('the slope is 0.81', 'slope 0.81 hai'),
      o('81% accuracy', '81% accuracy'),
    ],
    1,
    o('R² compares the line’s squared error to the spread around the mean.', 'R² line ke squared error ka mean ke ird gird phailao se muqabla karta hai.')
  ),
  // 2 Clustering
  q(
    'p-clu-1',
    'clustering',
    o('Two points (1, 2) and (3, 6) form a cluster. Where is its centroid?', 'Do points (1, 2) aur (3, 6) ek cluster hain. Centroid kahan hai?'),
    [o('(2, 4)'), o('(4, 8)'), o('(1, 6)'), o('(3, 2)')],
    0,
    o('Average each coordinate: ((1+3)/2, (2+6)/2).', 'Har coordinate ka average: ((1+3)/2, (2+6)/2).')
  ),
  q(
    'p-clu-2',
    'clustering',
    o('Why run K-Means several times with different starts?', 'K-Means ko mukhtalif shuruaat se kai dafa kyun chalayein?'),
    [
      o('It is random and can get stuck in a poor local answer', 'Yeh random hai aur bure maqami jawab mein phans sakta hai'),
      o('To increase K', 'K barhaane ke liye'),
      o('It never converges otherwise', 'Warna kabhi converge nahi hota'),
      o('To label the data', 'Data ko label karne ke liye'),
    ],
    0,
    o('Keep the run with the lowest inertia (n_init in scikit-learn).', 'Sab se kam inertia wala run rakhein (scikit-learn mein n_init).')
  ),
  q(
    'p-clu-3',
    'clustering',
    o('What does this print?', 'Yeh kya print karta hai?'),
    [o('The cluster number of each row', 'Har row ka cluster number'), o('The centroids', 'Centroids'), o('Inertia', 'Inertia'), o('An error', 'Error')],
    0,
    o('fit_predict returns one label per row.', 'fit_predict har row ka ek label deta hai.'),
    'from sklearn.cluster import KMeans\nprint(KMeans(n_clusters=3, n_init=10).fit_predict(X))'
  ),
  // 3 Neural network
  q(
    'p-nn-1',
    'neural-network',
    o(
      'A neuron has weights (2, −1), bias 1 and inputs (3, 4). Its value before activation is…',
      'Neuron ke weights (2, −1), bias 1 aur inputs (3, 4). Activation se pehle value…'
    ),
    [o('3'), o('11'), o('−1'), o('7')],
    0,
    o('2·3 + (−1)·4 + 1 = 3.')
  ),
  q(
    'p-nn-2',
    'neural-network',
    o('The loss goes up and down wildly and never settles. First thing to try?', 'Loss bohat upar neeche hota hai aur kabhi nahi tehharta. Pehle kya karein?'),
    [
      o('Lower the learning rate', 'Learning rate kam karein'),
      o('Add more epochs', 'Zyada epochs'),
      o('Remove the bias', 'Bias hata dein'),
      o('Use more hidden layers', 'Zyada hidden layers'),
    ],
    0,
    o('Steps that are too big overshoot the minimum.', 'Bohat bare qadam minimum se aage nikal jaate hain.')
  ),
  q('p-nn-3', 'neural-network', o('sigmoid(0) equals…', 'sigmoid(0) barabar hai…'), [o('0'), o('0.5'), o('1'), o('−1')], 1, o('1 / (1 + e⁰) = 1/2.')),
  // 4 Big-O
  q(
    'p-bo-1',
    'big-o',
    o(
      'Binary search on a sorted list of 1,024 items needs at most about how many comparisons?',
      '1,024 items ki tarteeb wali list par binary search ko zyada se zyada taqreeban kitne muqablay?'
    ),
    [o('10–11'), o('32'), o('512'), o('1,024')],
    0,
    o('log₂ 1024 = 10, plus one final check.', 'log₂ 1024 = 10, aur ek aakhri check.')
  ),
  q(
    'p-bo-2',
    'big-o',
    o('What is the time complexity?', 'Time complexity kya hai?'),
    [o('O(n)'), o('O(n²)'), o('O(log n)'), o('O(1)')],
    1,
    o('Two nested loops over n items.', 'n items par do andar-baahar loops.'),
    'for a in items:\n    for b in items:\n        if a + b == target: return True'
  ),
  q(
    'p-bo-3',
    'big-o',
    o(
      'Which is the fastest way to check whether an id is in a big collection, many times?',
      'Bare collection mein id hai ya nahi, kai dafa check karne ka tez tareen tareeqa?'
    ),
    [
      o('Python list with `in`', 'Python list aur `in`'),
      o('Python set with `in`', 'Python set aur `in`'),
      o('Sort the list every time', 'Har dafa list sort karein'),
      o('A for loop', 'For loop'),
    ],
    1,
    o('Sets are hash tables: O(1) average lookup; lists are O(n).', 'Sets hash tables hain: average O(1); lists O(n).')
  ),
  // 5 Classification
  q(
    'p-cls-1',
    'classification',
    o(
      'Logistic regression outputs 0.73 for a student. With threshold 0.5 the prediction is…',
      'Logistic regression ek student ke liye 0.73 deta hai. Threshold 0.5 par prediction…'
    ),
    [o('pass'), o('fail'), o('73 marks', '73 marks'), o('unknown', 'na-maloom')],
    0,
    o('0.73 ≥ 0.5, so the positive class.', '0.73 ≥ 0.5, to positive class.')
  ),
  q(
    'p-cls-2',
    'classification',
    o('k-NN with k = 5: neighbours are pass, fail, pass, pass, fail. Prediction?', 'k-NN, k = 5: neighbours pass, fail, pass, pass, fail. Prediction?'),
    [o('pass'), o('fail'), o('tie', 'barabar'), o('needs k = 6', 'k = 6 chahiye')],
    0,
    o('3 votes to 2.', '3 votes ke muqable 2.')
  ),
  q(
    'p-cls-3',
    'classification',
    o('Why use an odd k in two-class k-NN?', 'Do class wale k-NN mein taaq k kyun?'),
    [
      o('To avoid tied votes', 'Barabar votes se bachne ke liye'),
      o('It is faster', 'Tez hai'),
      o('Even k is not allowed', 'Juft k mana hai'),
      o('To scale features', 'Features scale karne ke liye'),
    ],
    0,
    o('With two classes an odd number of votes cannot split evenly.', 'Do classes ke saath taaq votes barabar nahi bat sakte.')
  ),
  // 6 Evaluation
  q(
    'p-ev-1',
    'evaluation',
    o('TP = 40, FP = 10, FN = 20. Precision and recall?', 'TP = 40, FP = 10, FN = 20. Precision aur recall?'),
    [o('0.8 and 0.67', '0.8 aur 0.67'), o('0.67 and 0.8', '0.67 aur 0.8'), o('0.8 and 0.8', '0.8 aur 0.8'), o('0.5 and 0.5', '0.5 aur 0.5')],
    0,
    o('Precision 40/50 = 0.8; recall 40/60 ≈ 0.67.')
  ),
  q(
    'p-ev-2',
    'evaluation',
    o(
      '99% of transactions are genuine. A model that always says “genuine” has accuracy…',
      '99% transactions asli hain. Hamesha “asli” kehne wale model ki accuracy…'
    ),
    [o('50%'), o('99%'), o('1%'), o('0%')],
    1,
    o('High accuracy, zero fraud caught: look at recall for rare classes.', 'Zyada accuracy, ek bhi fraud nahi pakra: nadir classes ke liye recall dekhein.')
  ),
  q(
    'p-ev-3',
    'evaluation',
    o('5-fold cross-validation trains how many models?', '5-fold cross-validation kitne models train karta hai?'),
    [o('1'), o('4'), o('5'), o('25')],
    2,
    o('One per fold, each tested on the fold it did not see.', 'Har fold ka ek, har ek us fold par test jo usne nahi dekha.')
  ),
  // 7 Python & R
  q(
    'p-py-1',
    'python-r',
    o('What does this print?', 'Yeh kya print karta hai?'),
    [o('[2 4 6]'), o('[1, 2, 3, 1, 2, 3]'), o('12'), o('Error')],
    0,
    o('NumPy multiplies element by element (vectorised).', 'NumPy element ba element zarb karta hai (vectorised).'),
    'import numpy as np\nprint(np.array([1, 2, 3]) * 2)'
  ),
  q(
    'p-py-2',
    'python-r',
    o('What does this R code return?', 'Yeh R code kya deta hai?'),
    [
      o('One row per city with its mean marks', 'Har shehar ki ek row, mean marks ke saath'),
      o('The whole table sorted', 'Poora table sorted'),
      o('A single number', 'Ek number'),
      o('A plot', 'Plot'),
    ],
    0,
    o('group_by + summarise = split–apply–combine.'),
    'df |> group_by(city) |> summarise(avg = mean(marks))'
  ),
  q(
    'p-py-3',
    'python-r',
    o('In R, x <- c(10, 20, 30). What is x[2]?', 'R mein x <- c(10, 20, 30). x[2] kya hai?'),
    [o('10'), o('20'), o('30'), o('Error')],
    1,
    o('R counts from 1, so x[2] is the second item.', 'R 1 se ginta hai, to x[2] doosra item.')
  ),
  q(
    'p-py-4',
    'python-r',
    o('Which pandas line keeps only students with marks ≥ 50?', 'Kaun si pandas line sirf ≥ 50 marks wale students rakhti hai?'),
    [o('df[df["marks"] >= 50]'), o('df["marks"] >= 50'), o('df.marks.mean() >= 50'), o('df.groupby("marks")')],
    0,
    o(
      'A boolean mask inside [] filters rows; on its own it is just True/False values.',
      '[] ke andar boolean mask rows filter karta hai; akela sirf True/False hai.'
    )
  ),
  // 8 Data prep
  q(
    'p-dp-1',
    'data-prep',
    o(
      'Attendance values: 80, 85, 90, 900 (typo). Which fill value is safer for a missing entry?',
      'Haazri: 80, 85, 90, 900 (typo). Missing entry ke liye kaun si fill value mehfooz?'
    ),
    [o('mean = 288.75'), o('median = 87.5'), o('0'), o('900')],
    1,
    o('The median ignores the extreme typo.', 'Median shadeed typo ko nazar andaaz karta hai.')
  ),
  q(
    'p-dp-2',
    'data-prep',
    o('Min-max scale 30 when min = 10 and max = 60.', 'min = 10 aur max = 60 par 30 ko min-max scale karein.'),
    [o('0.3'), o('0.4'), o('0.5'), o('20')],
    1,
    o('(30 − 10) / (60 − 10) = 20/50 = 0.4.')
  ),
  q(
    'p-dp-3',
    'data-prep',
    o('A “city” column with 3 values goes into linear regression. Best encoding?', '3 values wala “city” column linear regression mein. Behtareen encoding?'),
    [
      o('Lahore=0, Karachi=1, Islamabad=2'),
      o('One-hot (dummy) columns', 'One-hot (dummy) columns'),
      o('Drop it', 'Hata dein'),
      o('Alphabetical rank', 'Abjad ki tarteeb'),
    ],
    1,
    o('Integer codes invent an order and equal spacing.', 'Integer codes farzi tarteeb aur barabar faasle bana dete hain.')
  ),
  // 9 Statistics
  q(
    'p-st-1',
    'statistics',
    o('Population sd is 20. The standard error of the mean of n = 100 is…', 'Aabadi ka sd 20 hai. n = 100 ke mean ka standard error…'),
    [o('20'), o('2'), o('0.2'), o('200')],
    1,
    o('σ/√n = 20/10 = 2.')
  ),
  q(
    'p-st-2',
    'statistics',
    o(
      'A disease affects 1%. A test catches 90% of cases and has 5% false positives. You test positive. Chance you have it?',
      'Bimari 1% ko hai. Test 90% cases pakarta hai aur 5% false positive. Aap positive aaye. Bimari ka imkaan?'
    ),
    [o('About 15%', 'Taqreeban 15%'), o('90%'), o('95%'), o('50%')],
    0,
    o('0.9·0.01 / (0.9·0.01 + 0.05·0.99) = 0.009 / 0.0585 ≈ 0.15.')
  ),
  q(
    'p-st-3',
    'statistics',
    o('p = 0.03 means…', 'p = 0.03 ka matlab…'),
    [
      o('3% chance the null hypothesis is true', '3% imkaan null hypothesis sach hai'),
      o('If there were no effect, data this extreme would appear about 3% of the time', 'Agar asar na ho to itna shadeed data taqreeban 3% dafa aata'),
      o('The effect is 3%', 'Asar 3% hai'),
      o('97% accuracy', '97% accuracy'),
    ],
    1,
    o('A p-value is computed assuming the null is true.', 'p-value null ko sach maan kar nikalti hai.')
  ),
  q(
    'p-st-4',
    'statistics',
    o('Dot product of (1, 2, 3) and (4, 0, −1)?', '(1, 2, 3) aur (4, 0, −1) ka dot product?'),
    [o('1'), o('4'), o('−3'), o('7')],
    0,
    o('4 + 0 − 3 = 1.')
  ),
  // 10 ML
  q(
    'p-ml-1',
    'machine-learning',
    o('A node has 8 pass and 2 fail students. Its Gini impurity?', 'Node mein 8 pass aur 2 fail. Gini impurity?'),
    [o('0.2'), o('0.32'), o('0.5'), o('0.8')],
    1,
    o('1 − (0.8² + 0.2²) = 1 − 0.68 = 0.32.')
  ),
  q(
    'p-ml-2',
    'machine-learning',
    o('Which model can set some coefficients exactly to zero?', 'Kaun sa model kuch coefficients bilkul sifr kar sakta hai?'),
    [o('Ridge'), o('Lasso'), o('Ordinary least squares'), o('k-NN')],
    1,
    o('The L1 penalty’s corner at zero pushes weak weights to exactly 0.', 'L1 penalty ka sifr par kona kamzor weights ko bilkul 0 kar deta hai.')
  ),
  q(
    'p-ml-3',
    'machine-learning',
    o('PC1 explains 60% and PC2 27% of the variance. Keeping both keeps…', 'PC1 60% aur PC2 27% variance samjhate hain. Dono rakhne se…'),
    [o('87% of the variance', 'variance ka 87%'), o('33%'), o('60%'), o('100%')],
    0,
    o('Explained variance adds up across components.', 'Explained variance components mein jurta hai.')
  ),
  q(
    'p-ml-4',
    'machine-learning',
    o('A random forest gets its variety from…', 'Random forest ka tanawwu kahan se aata hai?'),
    [
      o('bootstrap samples and random feature choices', 'bootstrap samples aur random feature intikhaab'),
      o('different loss functions', 'mukhtalif loss functions'),
      o('scaling', 'scaling'),
      o('more epochs', 'zyada epochs'),
    ],
    0,
    o('Different data and features per tree make their errors less correlated.', 'Har tree ka mukhtalif data aur features un ki ghaltiyan kam jurti hain.')
  ),
  // 11 Deep learning
  q(
    'p-dl-1',
    'deep-learning',
    o('A 3×3 kernel slides over a 12×12 image (no padding, stride 1). Output size?', '3×3 kernel 12×12 tasveer par (padding nahi, stride 1). Output size?'),
    [o('12×12'), o('10×10'), o('9×9'), o('4×4')],
    1,
    o('12 − 3 + 1 = 10 in each direction.', 'Har taraf 12 − 3 + 1 = 10.')
  ),
  q(
    'p-dl-2',
    'deep-learning',
    o('2×2 max pooling on [[1, 5], [3, 2]] gives…', '[[1, 5], [3, 2]] par 2×2 max pooling…'),
    [o('5'), o('11'), o('2.75'), o('1')],
    0,
    o('The largest value in the block.', 'Block ki sab se bari value.')
  ),
  q(
    'p-dl-3',
    'deep-learning',
    o(
      'Training loss keeps falling but validation loss rises from epoch 40. Best fix?',
      'Training loss girta rehta hai magar epoch 40 se validation loss barhta hai. Behtareen hal?'
    ),
    [
      o('Early stopping or dropout', 'Early stopping ya dropout'),
      o('Train longer', 'Zyada der train'),
      o('Raise the learning rate', 'Learning rate barhaayein'),
      o('Remove the validation set', 'Validation set hata dein'),
    ],
    0,
    o('The model is overfitting after epoch 40.', 'Model epoch 40 ke baad overfit ho raha hai.')
  ),
  // 12 SQL
  q(
    'p-sql-1',
    'sql',
    o('What does this return?', 'Yeh kya deta hai?'),
    [
      o('Cities with at least 3 orders and their counts', 'Kam az kam 3 orders wale shehar aur un ki ginti'),
      o('All orders over 3', '3 se upar tamaam orders'),
      o('An error', 'Error'),
      o('The 3 biggest cities', '3 sab se bare shehar'),
    ],
    0,
    o('HAVING filters the groups after COUNT.', 'HAVING COUNT ke baad groups filter karta hai.'),
    'SELECT city, COUNT(*) FROM orders\nGROUP BY city\nHAVING COUNT(*) >= 3;'
  ),
  q(
    'p-sql-2',
    'sql',
    o(
      'customers has 6 rows, orders 12; every order has a valid customer and 2 customers have no orders. Rows from customers LEFT JOIN orders?',
      'customers 6 rows, orders 12; har order ka sahi customer, 2 customers ke koi order nahi. customers LEFT JOIN orders se rows?'
    ),
    [o('12'), o('14'), o('6'), o('18')],
    1,
    o('12 matched rows + 2 customers kept with NULLs.', '12 mili rows + 2 customers NULL ke saath.')
  ),
  q(
    'p-sql-3',
    'sql',
    o('Which finds students with no marks recorded?', 'Kaun sa baghair marks wale students dhoondta hai?'),
    [o('WHERE marks = NULL'), o('WHERE marks IS NULL'), o('WHERE marks = 0'), o("WHERE marks = ''")],
    1,
    o('Nothing equals NULL, not even NULL; use IS NULL.', 'Koi cheez NULL ke barabar nahi, NULL bhi nahi; IS NULL istemaal karein.')
  ),
  q(
    'p-sql-4',
    'sql',
    o(
      'pandas equivalent of `SELECT name FROM students WHERE marks > 80 ORDER BY marks DESC`?',
      '`SELECT name FROM students WHERE marks > 80 ORDER BY marks DESC` ka pandas?'
    ),
    [
      o('df[df.marks > 80].sort_values("marks", ascending=False)["name"]'),
      o('df.groupby("marks")["name"]'),
      o('df["name"].sort_values()'),
      o('df[df.marks > 80].name.mean()'),
    ],
    0,
    o('Filter, sort, then select the column.', 'Filter, sort, phir column chunein.')
  ),
  // 13 Big data
  q(
    'p-bd-1',
    'big-data',
    o('Amdahl: 90% parallel, 10 workers. Speed-up?', 'Amdahl: 90% parallel, 10 workers. Tezi?'),
    [o('10×'), o('≈ 5.3×'), o('9×'), o('≈ 1.1×')],
    1,
    o('1 / (0.1 + 0.09) = 1/0.19 ≈ 5.26.')
  ),
  q(
    'p-bd-2',
    'big-data',
    o(
      'In MapReduce word count, which phase sends all “chai” pairs to one machine?',
      'MapReduce word count mein kaun sa marhala tamaam “chai” jore ek machine par bhejta hai?'
    ),
    [o('Map'), o('Shuffle'), o('Reduce'), o('Combine')],
    1,
    o('The shuffle groups by key across the network.', 'Shuffle network ke paar key se group karta hai.')
  ),
  q(
    'p-bd-3',
    'big-data',
    o(
      'Machines fail with probability 0.02. With 3 replicas, chance a block is lost (independent failures)?',
      'Machines 0.02 imkaan se kharab. 3 replicas par block khone ka imkaan (alag kharabiyan)?'
    ),
    [o('0.06'), o('0.0004'), o('0.000008'), o('0.02')],
    2,
    o('0.02³ = 8 × 10⁻⁶.')
  ),
  // 14 Visualisation
  q(
    'p-viz-1',
    'visualization',
    o('Bars for 50 and 60 drawn on an axis starting at 40. Lie factor?', '50 aur 60 ke bars, axis 40 se. Lie factor?'),
    [o('1'), o('5'), o('2'), o('10')],
    1,
    o('Drawn 10 vs 20 = +100%; data +20%; 100/20 = 5.', 'Bane 10 vs 20 = +100%; data +20%; 100/20 = 5.')
  ),
  q(
    'p-viz-2',
    'visualization',
    o('Best chart for the relationship between study hours and marks?', 'Parhai ke ghante aur marks ke taaluq ka behtareen chart?'),
    [o('Scatter plot'), o('Pie chart'), o('Stacked bar'), o('Single KPI tile')],
    0,
    o('Two numeric variables: one dot per student.', 'Do numeric variables: har student ka ek dot.')
  ),
  q(
    'p-viz-3',
    'visualization',
    o('In ggplot2, which layer draws the bars?', 'ggplot2 mein kaun si layer bars banati hai?'),
    [o('aes()'), o('geom_col()'), o('theme()'), o('ggplot()')],
    1,
    o('geoms draw marks; aes maps columns to x, y, colour.', 'geoms nishaan banate hain; aes columns ko x, y, rang se jorta hai.'),
    'ggplot(spend, aes(category, share)) + geom_col()'
  ),
  // 15 Ethics
  q(
    'p-eth-1',
    'ethics',
    o(
      'A table’s smallest group of identical (age band, area, gender) has 4 rows. The table is…',
      'Table ka sab se chhota ek jaisa (umar band, ilaqa, jins) group 4 rows ka. Table…'
    ),
    [o('4-anonymous'), o('1-anonymous'), o('fully anonymous', 'mukammal gumnaam'), o('differentially private')],
    0,
    o('k = size of the smallest group.', 'k = sab se chhote group ka size.')
  ),
  q(
    'p-eth-2',
    'ethics',
    o('With ε = 0.2, the Laplace noise on a count is typically about…', 'ε = 0.2 par count ka Laplace shor aam tor par…'),
    [o('0.2'), o('5'), o('20'), o('1')],
    1,
    o('Mean absolute noise = 1/ε = 5.', 'Average mutlaq shor = 1/ε = 5.')
  ),
  q(
    'p-eth-3',
    'ethics',
    o('Which is the right way to store passwords?', 'Passwords rakhne ka sahi tareeqa?'),
    [
      o('Plain text in a locked table', 'Lock table mein plain text'),
      o('SHA-256 without salt', 'Baghair salt SHA-256'),
      o('bcrypt or Argon2 with a per-user salt', 'Har user ke salt ke saath bcrypt ya Argon2'),
      o('Base64 encoding'),
    ],
    2,
    o(
      'Slow, salted hashes resist rainbow tables and brute force; Base64 is not encryption.',
      'Sust, salted hashes rainbow tables aur brute force ka muqabla karte hain; Base64 encryption nahi.'
    )
  ),
];
