// Glossary terms for chapters 7 to 15 (same shape as glossary.js).
const g = (id, term, ch, match, en, ur) => ({ id, term, ch, match, def: { en, ur } });

export const GLOSSARY_V5 = [
  // Python & R
  g(
    'data-frame',
    'Data frame',
    'python-r',
    ['data frame'],
    'A table in code: named columns of equal length, one row per record (pandas DataFrame, R data.frame / tibble).',
    'Code mein table: barabar lambai ke naam wale columns, har record ki ek row (pandas DataFrame, R data.frame / tibble).'
  ),
  g(
    'vectorised',
    'Vectorised code',
    'python-r',
    ['vectorised', 'vectorized'],
    'One operation applied to a whole array at once, run in fast compiled code instead of a Python loop.',
    'Ek operation poore array par ek saath, Python loop ke bajaye tez compiled code mein.'
  ),
  g(
    'broadcasting',
    'Broadcasting',
    'python-r',
    ['broadcasting'],
    'NumPy stretching a smaller array (like a single number) to match a bigger one so they can be combined.',
    'NumPy ka chhote array (jaise ek number) ko bare ke barabar phaila dena taake dono jur sakein.'
  ),
  g(
    'split-apply-combine',
    'Split–apply–combine',
    'python-r',
    ['split–apply–combine', 'split-apply-combine', 'group-by'],
    'Split rows into groups, apply a summary to each, combine the results into one table (groupby / group_by).',
    'Rows ko groups mein baantein, har ek par khulasa lagayein, nataij ek table mein jorein (groupby / group_by).'
  ),
  g(
    'grammar-of-graphics',
    'Grammar of graphics',
    'python-r',
    ['grammar of graphics', 'geom'],
    'Building a chart from layers: data, aesthetic mappings (x, y, colour) and geoms (points, lines, bars). The idea behind ggplot2.',
    'Chart ko layers se banana: data, mappings (x, y, rang) aur geoms (points, lines, bars). ggplot2 ka bunyadi khayal.'
  ),
  // Data preparation
  g(
    'imputation',
    'Imputation',
    'data-prep',
    ['imputation', 'missing values'],
    'Filling missing values with a sensible guess such as the median, instead of dropping rows.',
    'Missing values ko munasib andaaze (jaise median) se bharna, rows giraane ke bajaye.'
  ),
  g(
    'one-hot',
    'One-hot encoding',
    'data-prep',
    ['one-hot encoding', 'one-hot'],
    'Turning a category into 0/1 columns, one per category, so no fake order is implied.',
    'Category ko 0/1 columns mein badalna, har category ka ek, taake koi farzi tarteeb na bane.'
  ),
  g(
    'label-encoding',
    'Label encoding',
    'data-prep',
    ['label encoding'],
    'Replacing categories with integers 0, 1, 2… Fine for trees, misleading for linear models because it implies an order.',
    'Categories ki jagah 0, 1, 2… Trees ke liye theek, linear models ke liye gumraah kun kyunke tarteeb zahir karta hai.'
  ),
  g(
    'standardisation',
    'Standardisation',
    'data-prep',
    ['standardisation', 'standardization', 'z-score'],
    'Rescaling a feature to mean 0 and standard deviation 1: z = (x − mean) / sd.',
    'Feature ko mean 0 aur standard deviation 1 par laana: z = (x − mean) / sd.'
  ),
  g(
    'min-max',
    'Min-max scaling',
    'data-prep',
    ['min-max scaling'],
    'Rescaling a feature to the range 0–1: (x − min) / (max − min).',
    'Feature ko 0–1 ki range mein laana: (x − min) / (max − min).'
  ),
  g(
    'feature-engineering',
    'Feature engineering',
    'data-prep',
    ['feature engineering'],
    'Creating better inputs from raw data, such as sin/cos of the month or price per square foot.',
    'Kachche data se behtar inputs banana, jaise mahine ka sin/cos ya fi square foot qeemat.'
  ),
  // Statistics
  g(
    'standard-deviation',
    'Standard deviation',
    'statistics',
    ['standard deviation'],
    'The typical distance of values from their mean. The square root of the variance.',
    'Values ka mean se aam faasla. Variance ka square root.'
  ),
  g(
    'standard-error',
    'Standard error',
    'statistics',
    ['standard error'],
    'How much a sample mean wobbles from sample to sample: σ / √n.',
    'Sample mean ek sample se doosre tak kitna hilta hai: σ / √n.'
  ),
  g(
    'clt',
    'Central limit theorem',
    'statistics',
    ['central limit theorem'],
    'Means of large enough samples are roughly normally distributed, whatever the shape of the data.',
    'Kaafi bare samples ke means taqreeban normal taqseem mein hote hain, data ki shakal jo bhi ho.'
  ),
  g(
    'normal',
    'Normal distribution',
    'statistics',
    ['normal distribution', 'normal curve'],
    'The symmetric bell curve described by a mean and a standard deviation.',
    'Mean aur standard deviation se bayan hone wala mutawazin ghanti jaisa curve.'
  ),
  g(
    'p-value',
    'p-value',
    'statistics',
    ['p-value'],
    'If there were really no effect, the chance of seeing a result at least this extreme.',
    'Agar waqai koi asar na ho, to kam az kam itna shadeed nateeja dekhne ka imkaan.'
  ),
  g(
    'null-hypothesis',
    'Null hypothesis',
    'statistics',
    ['null hypothesis'],
    'The boring default: no difference, no effect. A test asks whether the data is surprising under it.',
    'Saada default: koi farq nahi, koi asar nahi. Test poochta hai kya data is ke tehat hairaan kun hai.'
  ),
  g(
    'permutation-test',
    'Permutation test',
    'statistics',
    ['permutation test'],
    'Shuffle the group labels many times to see how big a difference chance alone produces.',
    'Group labels kai dafa shuffle karein taake pata chale sirf ittefaq kitna farq banata hai.'
  ),
  g(
    'bayes',
    'Bayes’ theorem',
    'statistics',
    ['bayes’ theorem', "bayes' theorem", 'conditional probability'],
    'Updates a probability with new evidence: P(A|B) = P(B|A) · P(A) / P(B).',
    'Naye saboot se imkaan update karta hai: P(A|B) = P(B|A) · P(A) / P(B).'
  ),
  g(
    'base-rate',
    'Base rate',
    'statistics',
    ['base rate'],
    'How common something is before any test. Ignoring it makes rare-disease tests look scarier than they are.',
    'Kisi test se pehle cheez kitni aam hai. Isay nazar andaaz karne se nadir bimari ke tests zyada darawne lagte hain.'
  ),
  g(
    'dot-product',
    'Dot product',
    'statistics',
    ['dot product'],
    'Multiply two vectors element by element and add: a · b. Large when they point the same way.',
    'Do vectors ko element ba element zarb kar ke jorein: a · b. Ek simt mein hon to bara.'
  ),
  g(
    'determinant',
    'Determinant',
    'statistics',
    ['determinant'],
    'How much a matrix scales area (in 2D). Zero means it squashes space flat.',
    'Matrix area ko kitna scale karti hai (2D mein). Sifr yaani jagah ko chapta kar deti hai.'
  ),
  // Machine learning
  g(
    'decision-tree',
    'Decision tree',
    'machine-learning',
    ['decision tree'],
    'A model that asks yes/no questions about features, splitting the data until the leaves are mostly one class.',
    'Model jo features par haan/na sawal poochta hai, data baantta hai jab tak patte zyada tar ek class ke na hon.'
  ),
  g(
    'gini',
    'Gini impurity',
    'machine-learning',
    ['gini impurity'],
    'How mixed a group is: 0 when all one class, 0.5 for a 50/50 mix of two classes.',
    'Group kitna mila jula hai: ek class ho to 0, do classes 50/50 ho to 0.5.'
  ),
  g(
    'random-forest',
    'Random forest',
    'machine-learning',
    ['random forest'],
    'Many trees, each trained on a bootstrap sample with random features; they vote.',
    'Kai trees, har ek bootstrap sample aur random features par trained; woh vote karte hain.'
  ),
  g(
    'bagging',
    'Bagging',
    'machine-learning',
    ['bagging', 'bootstrap'],
    'Bootstrap aggregating: train models on resampled copies of the data and average them to reduce variance.',
    'Bootstrap aggregating: data ki dobara nikali copies par models train kar ke average, variance kam karne ke liye.'
  ),
  g(
    'regularisation',
    'Regularisation',
    'machine-learning',
    ['regularisation', 'regularization', 'ridge'],
    'Adding a penalty on large weights to the loss, so the model stays simpler and overfits less.',
    'Loss mein bare weights par saza jorna taake model saada rahe aur kam overfit ho.'
  ),
  g(
    'lasso',
    'Lasso',
    'machine-learning',
    ['lasso'],
    'Regularisation with the sum of absolute weights; it pushes weak features exactly to zero.',
    'Mutlaq weights ke majmooe wali regularisation; kamzor features ko bilkul sifr kar deti hai.'
  ),
  g(
    'pca',
    'PCA',
    'machine-learning',
    ['pca', 'principal component'],
    'Principal component analysis: new axes along the directions of greatest variance, used to compress features.',
    'Principal component analysis: sab se zyada variance ki simt mein naye axes, features dabaane ke liye.'
  ),
  g(
    'explained-variance',
    'Explained variance',
    'machine-learning',
    ['explained variance'],
    'The share of the total spread captured by a principal component.',
    'Kul phailao ka woh hissa jo ek principal component pakarta hai.'
  ),
  // Deep learning
  g(
    'convolution',
    'Convolution',
    'deep-learning',
    ['convolution', 'kernel'],
    'Sliding a small grid of weights (a kernel) over an image and taking a weighted sum at each position.',
    'Weights ki chhoti grid (kernel) ko tasveer par khiskana aur har jagah weighted majmooa lena.'
  ),
  g(
    'feature-map',
    'Feature map',
    'deep-learning',
    ['feature map'],
    'The output grid of a convolution: high where the kernel’s pattern appears.',
    'Convolution ki output grid: jahan kernel ka pattern ho wahan oonchi.'
  ),
  g(
    'cnn',
    'CNN',
    'deep-learning',
    ['cnn'],
    'Convolutional neural network: layers of convolutions and pooling, then a classifier. The standard model for images.',
    'Convolutional neural network: convolutions aur pooling ki layers, phir classifier. Tasveeron ka aam model.'
  ),
  g(
    'relu',
    'ReLU',
    'deep-learning',
    ['relu'],
    'Activation max(0, x): passes positives, zeroes negatives. Fast and avoids vanishing gradients.',
    'Activation max(0, x): musbat guzarta hai, manfi sifr. Tez aur gradients ghaib hone se bachata hai.'
  ),
  g(
    'pooling',
    'Pooling',
    'deep-learning',
    ['pooling', 'max pooling'],
    'Shrinking a feature map by keeping one value (often the max) per small block.',
    'Har chhote block ki ek value (aksar max) rakh kar feature map chhota karna.'
  ),
  g(
    'softmax',
    'Softmax',
    'deep-learning',
    ['softmax'],
    'Turns a list of scores into probabilities that add up to 1.',
    'Scores ki list ko imkaanaat mein badalta hai jin ka majmooa 1 ho.'
  ),
  g(
    'momentum',
    'Momentum',
    'deep-learning',
    ['momentum'],
    'Gradient descent that keeps a running velocity, speeding up along consistent directions.',
    'Gradient descent jo chalti raftaar rakhta hai, mustaqil simt mein tez hota hai.'
  ),
  g(
    'adam',
    'Adam',
    'deep-learning',
    ['adam'],
    'An optimiser with momentum and a per-weight step size from recent gradient sizes. A common default.',
    'Optimiser jis mein momentum aur har weight ka qadam haaliya gradients se. Aam default.'
  ),
  g(
    'dropout',
    'Dropout',
    'deep-learning',
    ['dropout'],
    'Randomly switching off neurons during training so the network cannot rely on any one of them.',
    'Training mein neurons ko random band karna taake network kisi ek par munhasir na ho.'
  ),
  g(
    'early-stopping',
    'Early stopping',
    'deep-learning',
    ['early stopping', 'validation loss'],
    'Stop training when validation loss stops improving and keep the best weights.',
    'Jab validation loss behtar hona ruk jaye to training rokein aur behtareen weights rakhein.'
  ),
  // SQL
  g(
    'sql',
    'SQL',
    'sql',
    ['sql'],
    'Structured Query Language: you describe the table you want; the database finds the fastest way to build it.',
    'Structured Query Language: aap batate hain kaisa table chahiye; database tez tareen tareeqa dhoondta hai.'
  ),
  g(
    'relational-db',
    'Relational database',
    'sql',
    ['relational database'],
    'Data stored as tables that refer to each other through keys.',
    'Tables ki soorat mein data jo keys ke zariye ek doosre se jure hon.'
  ),
  g(
    'primary-key',
    'Primary key',
    'sql',
    ['primary key'],
    'A column whose value is unique and never empty, identifying each row.',
    'Column jis ki value unique aur kabhi khaali nahi, har row ki pehchaan.'
  ),
  g(
    'foreign-key',
    'Foreign key',
    'sql',
    ['foreign key'],
    'A column that points to the primary key of another table, like orders.customer_id → customers.id.',
    'Column jo doosre table ki primary key ki taraf ishara kare, jaise orders.customer_id → customers.id.'
  ),
  g(
    'inner-join',
    'INNER JOIN',
    'sql',
    ['inner join'],
    'Combines rows from two tables where the key matches on both sides; unmatched rows are dropped.',
    'Do tables ki rows jorta hai jahan key dono taraf mile; be-milaap rows gir jaati hain.'
  ),
  g(
    'left-join',
    'LEFT JOIN',
    'sql',
    ['left join'],
    'Keeps every row of the left table, filling NULL where the right table has no match.',
    'Baayen table ki har row rakhta hai, jahan daayen mein milaap na ho wahan NULL.'
  ),
  g('having', 'HAVING', 'sql', ['having'], 'A filter on groups, applied after GROUP BY and aggregates.', 'Groups par filter, GROUP BY aur aggregates ke baad.'),
  g(
    'aggregate',
    'Aggregate',
    'sql',
    ['aggregate'],
    'A function that turns many rows into one value: COUNT, SUM, AVG, MIN, MAX.',
    'Function jo kai rows ko ek value banata hai: COUNT, SUM, AVG, MIN, MAX.'
  ),
  g(
    'db-index',
    'Index',
    'sql',
    ['index', 'b-tree'],
    'A sorted structure (usually a B-tree) that finds rows in about log n steps instead of scanning.',
    'Tarteeb wala dhaancha (aam tor par B-tree) jo scan ke bajaye taqreeban log n qadmon mein rows dhoondta hai.'
  ),
  g('full-scan', 'Full table scan', 'sql', ['full table scan'], 'Reading every row to answer a query: O(n).', 'Query ke jawab ke liye har row parhna: O(n).'),
  // Big data
  g(
    'mapreduce',
    'MapReduce',
    'big-data',
    ['mapreduce'],
    'A pattern for big data: map each record to (key, value) pairs, shuffle by key, reduce each key’s values.',
    'Big data ka tareeqa: har record ko (key, value) mein map, key se shuffle, har key ki values reduce.'
  ),
  g(
    'shuffle',
    'Shuffle',
    'big-data',
    ['shuffle'],
    'Moving data across the network so that all records with the same key meet on one machine.',
    'Network par data le jaana taake ek key ke tamaam records ek machine par milein.'
  ),
  g(
    'partition',
    'Partition',
    'big-data',
    ['partitions', 'hash partitioning'],
    'A slice of a dataset handled by one worker. Hash partitioning picks it from hash(key) mod workers.',
    'Data ka hissa jo ek worker sambhalta hai. Hash partitioning hash(key) mod workers se chunti hai.'
  ),
  g(
    'data-skew',
    'Data skew',
    'big-data',
    ['data skew', 'skew'],
    'When some keys have far more rows than others, overloading the workers that own them.',
    'Jab kuch keys ki rows baaqiyon se kahin zyada hon, un ke workers par bojh.'
  ),
  g(
    'salting',
    'Salting (keys)',
    'big-data',
    ['salting'],
    'Adding a random suffix to a hot key so its rows spread over several workers.',
    'Garam key ke saath random suffix taake us ki rows kai workers par phailein.'
  ),
  g(
    'amdahl',
    'Amdahl’s law',
    'big-data',
    ['amdahl’s law', "amdahl's law"],
    'Speed-up from n workers is at most 1 / ((1 − p) + p/n) when a fraction p of the work is parallel.',
    'n workers se tezi zyada se zyada 1 / ((1 − p) + p/n) jab kaam ka hissa p parallel ho.'
  ),
  g(
    'replication',
    'Replication',
    'big-data',
    ['replication', 'replication factor'],
    'Keeping copies of each block on several machines so a failure does not lose data.',
    'Har block ki copies kai machines par rakhna taake kharabi mein data na khoye.'
  ),
  g(
    'combiner',
    'Combiner',
    'big-data',
    ['combiner'],
    'A mini-reduce on each mapper before the shuffle, cutting network traffic.',
    'Shuffle se pehle har mapper par chhota reduce, network traffic kam karta hai.'
  ),
  // Visualisation
  g(
    'kpi',
    'KPI',
    'visualization',
    ['kpi'],
    'Key performance indicator: one number that tracks a goal, best shown with a target and a trend.',
    'Key performance indicator: ek number jo maqsad track kare, target aur rujhan ke saath behtar.'
  ),
  g(
    'lie-factor',
    'Lie factor',
    'visualization',
    ['lie factor'],
    'Size of an effect in the graphic ÷ size in the data. Honest charts are near 1.',
    'Graphic mein asar ÷ data mein asar. Imaandar charts 1 ke qareeb.'
  ),
  g(
    'simpson',
    'Simpson’s paradox',
    'visualization',
    ['simpson’s paradox', "simpson's paradox"],
    'A trend that holds in every group reverses when the groups are combined, because the group sizes differ.',
    'Har group ka rujhan groups jorne par ulat jaata hai, kyunke groups ke size mukhtalif hain.'
  ),
  g(
    'confounder',
    'Confounder',
    'visualization',
    ['confounder'],
    'A third variable that affects both the groups and the outcome, creating a misleading link.',
    'Teesra variable jo groups aur nateeje dono par asar kare, gumraah kun taaluq banaye.'
  ),
  g(
    'bi',
    'Business Intelligence',
    'visualization',
    ['business intelligence'],
    'Tools and practice for turning company data into dashboards and reports (Power BI, Tableau, Looker Studio).',
    'Company ke data ko dashboards aur reports banane ke tools aur tareeqe (Power BI, Tableau, Looker Studio).'
  ),
  // Ethics
  g(
    'fairness',
    'Fairness',
    'ethics',
    ['fairness'],
    'Whether a model’s benefits and errors fall evenly across groups. Has several competing definitions.',
    'Kya model ke faide aur ghaltiyan groups mein barabar hain. Is ki kai mukhtalif tareefen hain.'
  ),
  g(
    'false-negative',
    'False negative',
    'ethics',
    ['false negative'],
    'A real positive that the model said was negative, like a good borrower who is rejected.',
    'Asal positive jise model ne negative kaha, jaise achha qarzdaar jo rad hua.'
  ),
  g(
    'equal-opportunity',
    'Equal opportunity',
    'ethics',
    ['equal opportunity'],
    'A fairness rule: qualified people in every group should be accepted at the same rate (equal false negative rates).',
    'Fairness ka usool: har group ke qabil log barabar rate se qubool hon (barabar false negative rates).'
  ),
  g(
    'proxy',
    'Proxy variable',
    'ethics',
    ['proxy', 'proxies'],
    'A column that stands in for a sensitive attribute, such as area standing in for ethnicity or income.',
    'Column jo hassas attribute ki jagah le, jaise ilaqa nasl ya aamdani ki jagah.'
  ),
  g(
    'quasi-identifier',
    'Quasi-identifier',
    'ethics',
    ['quasi-identifiers', 'quasi-identifier'],
    'A column that is harmless alone but identifying in combination: age, area, gender, birth date.',
    'Column jo akela be-zarar magar mil kar pehchaan: umar, ilaqa, jins, tareekh-e-paidaish.'
  ),
  g(
    'k-anonymity',
    'k-anonymity',
    'ethics',
    ['k-anonymity', 'k-anonymous'],
    'Every combination of quasi-identifiers appears at least k times, so each person hides among k.',
    'Quasi-identifiers ka har combination kam az kam k dafa, to har shakhs k mein chhupa.'
  ),
  g(
    'l-diversity',
    'l-diversity',
    'ethics',
    ['l-diversity'],
    'Each k-anonymous group also contains at least l different sensitive values.',
    'Har k-anonymous group mein kam az kam l mukhtalif hassas values bhi hon.'
  ),
  g(
    'dp',
    'Differential privacy',
    'ethics',
    ['differential privacy'],
    'A guarantee that a released result barely changes whether or not any one person is in the data, controlled by ε.',
    'Zamanat ke jaari nateeja mushkil se badle chahe koi ek shakhs data mein ho ya na ho, ε se qaboo.'
  ),
  g(
    'laplace',
    'Laplace mechanism',
    'ethics',
    ['laplace mechanism'],
    'Adds Laplace noise with scale sensitivity/ε to a numeric answer to make it differentially private.',
    'Numeric jawab mein sensitivity/ε scale ka Laplace shor milata hai taake differentially private ho.'
  ),
  g(
    'privacy-budget',
    'Privacy budget',
    'ethics',
    ['privacy budget'],
    'The total ε you allow; each query spends some of it.',
    'Kul ε jis ki ijazat ho; har query kuch kharch karti hai.'
  ),
  g(
    'differencing',
    'Differencing attack',
    'ethics',
    ['differencing attack'],
    'Learning about one person by subtracting two aggregate answers that differ only by them.',
    'Do aggregate jawab jo sirf ek shakhs se mukhtalif hon, ghata kar us ke baare mein jaanna.'
  ),
  g(
    'hash',
    'Hash',
    'ethics',
    ['hash'],
    'A one-way function from any text to a fixed-size fingerprint. Easy to compute, infeasible to reverse.',
    'Kisi bhi text se fixed size fingerprint ka ek-taraf function. Banana aasaan, ulat na-mumkin.'
  ),
  g(
    'salt',
    'Salt (passwords)',
    'ethics',
    ['salt', 'salted hashes'],
    'A random value stored per user and mixed into the password before hashing, so equal passwords get different hashes.',
    'Har user ki random value jo hashing se pehle password mein milayi jaye, taake barabar passwords ke hashes mukhtalif hon.'
  ),
  g(
    'rainbow-table',
    'Rainbow table',
    'ethics',
    ['rainbow table'],
    'A precomputed list of hashes of common passwords, used to reverse unsalted hashes instantly.',
    'Aam passwords ke pehle se bane hashes ki list, be-salt hashes foran ulatne ke liye.'
  ),
  g(
    'least-privilege',
    'Least privilege',
    'ethics',
    ['least privilege'],
    'Give each person or service only the access its job needs.',
    'Har shakhs ya service ko sirf utna access jitna kaam ko chahiye.'
  ),
];
