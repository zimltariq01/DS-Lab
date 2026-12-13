// Chapter 10: Machine Learning: trees, forests, regularisation and PCA. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';
const TRY = 'try it';

export default {
  id: 'machine-learning',
  num: 10,
  title: { en: 'Machine Learning', ur: 'Machine Learning' },
  blurb: {
    en: 'Beyond lines and neighbours: decision trees, random forests, ridge and lasso, and PCA.',
    ur: 'Lines aur parosiyon se aage: decision trees, random forests, ridge aur lasso, aur PCA.',
  },
  diagram: 'ml',
  takeaways: [
    {
      en: 'A **decision tree** asks yes/no questions, choosing each split to reduce **Gini impurity**.',
      ur: '**Decision tree** haan/na sawal poochta hai, har split **Gini impurity** kam karne ke liye chunta hai.',
    },
    {
      en: 'Deep trees memorise; limit the depth or the leaf size to fight overfitting.',
      ur: 'Gehre trees ratt lete hain; overfitting se larne ke liye depth ya leaf ka size mehdood karein.',
    },
    {
      en: 'A **random forest** averages many trees grown on **bootstrap** samples: steadier and usually more accurate.',
      ur: '**Random forest** **bootstrap** samples par uge bohat se trees ka average leta hai: zyada mustehkam aur aam tor par zyada durust.',
    },
    {
      en: '**Ridge** shrinks all coefficients; **lasso** sets some exactly to zero and so selects features.',
      ur: '**Ridge** saare coefficients chhote karta hai; **lasso** kuch ko bilkul zero kar ke features chunta hai.',
    },
    {
      en: '**PCA** finds the directions of greatest variance so you can keep fewer dimensions and lose little.',
      ur: '**PCA** sab se zyada variance wali simtein dhoondta hai taake aap kam dimensions rakh kar kam khoyein.',
    },
  ],
  lessons: [
    {
      variant: 'split',
      title: { en: 'Decision tree: one split', ur: 'Decision tree: ek split' },
      summary: { en: 'Find the single question that best separates pass from fail.', ur: 'Woh ek sawal dhoondein jo pass aur fail ko sab se acha alag kare.' },
      why: {
        en: 'Banks like trees for loan decisions because each rule can be read aloud: “if income below X and missed payments above Y, decline”. Regulators can check it.',
        ur: 'Banks loan ke faislon ke liye trees pasand karte hain kyunke har usool parh kar sunaya ja sakta hai: “agar aamdani X se kam aur missed payments Y se zyada, to inkaar”. Regulators isay jaanch sakte hain.',
      },
      intro: [
        {
          en: 'A **decision tree** splits the data with simple questions like “hours ≤ 3.75?”. To pick the best question it measures how mixed each side is, using **Gini impurity**: 0 for a pure side, 0.5 for a 50/50 mix.',
          ur: '**Decision tree** data ko saada sawalon se baantta hai jaise “hours ≤ 3.75?”. Behtareen sawal chunne ke liye yeh dekhta hai ke har taraf kitna mila jula hai, **Gini impurity** se: khalis taraf ke liye 0, 50/50 mix ke liye 0.5.',
        },
        {
          en: 'It tries every threshold on every feature and keeps the one with the lowest weighted Gini.',
          ur: 'Yeh har feature ki har hadd azmaata hai aur sab se kam weighted Gini wali rakhta hai.',
        },
      ],
      steps: [
        {
          en: 'Our 26 students by hours and attendance, coloured pass or fail.',
          ur: 'Hamare 26 students ghanton aur haazri ke hisaab se, pass ya fail ke rang mein.',
        },
        {
          en: 'Try a cut: hours ≤ 2. Everything left of the line goes one way, the rest the other.',
          ur: 'Ek kaat azmayein: hours ≤ 2. Line ke baayen sab ek taraf, baqi doosri taraf.',
        },
        {
          en: '**Gini impurity** of each side: 1 − p(pass)² − p(fail)². The left side is pure; the right is still very mixed.',
          ur: 'Har taraf ki **Gini impurity**: 1 − p(pass)² − p(fail)². Baayan hissa khalis hai; daayan abhi bohat mila jula.',
        },
        {
          en: 'Weight each side by its size and add: one score for the whole split. Lower is better.',
          ur: 'Har taraf ko us ke size se weight dein aur jorein: poore split ka ek score. Kam behtar hai.',
        },
        {
          en: 'Scan every threshold: the curve shows the score for each one. The tree keeps the lowest, hours ≤ 3.75.',
          ur: 'Har hadd scan karein: curve har ek ka score dikhata hai. Tree sab se kam wali rakhta hai, hours ≤ 3.75.',
        },
      ],
      question: {
        q: { en: 'A group has 5 pass and 5 fail. Its Gini impurity is…', ur: 'Ek group mein 5 pass aur 5 fail hain. Is ki Gini impurity…' },
        options: [
          { en: '0', ur: '0' },
          { en: '0.25', ur: '0.25' },
          { en: '0.5', ur: '0.5' },
          { en: '1', ur: '1' },
        ],
        answer: 2,
        why: {
          en: '1 − 0.5² − 0.5² = 0.5, the most mixed a two-class group can be.',
          ur: '1 − 0.5² − 0.5² = 0.5, do classes wala group is se zyada mila jula nahi ho sakta.',
        },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\n\ndef gini(y):\n    p = y.mean()\n    return 1 - p**2 - (1 - p)**2' },
        { s: [2, 3], c: '\nleft, right = y[hours <= 2], y[hours > 2]\nscore = (len(left) * gini(left) + len(right) * gini(right)) / len(y)' },
        {
          s: [4],
          c: '\nfrom sklearn.tree import DecisionTreeClassifier\nstump = DecisionTreeClassifier(max_depth=1).fit(X, y)\nprint(stump.tree_.feature[0], stump.tree_.threshold[0])',
        },
      ],
      codeR: [
        { s: [0, 1], c: 'gini <- function(y) { p <- mean(y); 1 - p^2 - (1 - p)^2 }' },
        { s: [2, 3], c: '\nleft <- y[hours <= 2]; right <- y[hours > 2]\n(length(left) * gini(left) + length(right) * gini(right)) / length(y)' },
        {
          s: [4],
          c: '\nlibrary(rpart)\nstump <- rpart(pass ~ hours + attendance, data = df, method = "class",\n               control = rpart.control(maxdepth = 1, minsplit = 2))',
        },
      ],
      meta: {
        names: [
          { en: 'Data', ur: 'Data' },
          { en: 'A cut', ur: 'Ek kaat' },
          { en: 'Gini', ur: 'Gini' },
          { en: 'Weighted', ur: 'Weighted' },
          { en: 'Best split', ur: 'Behtareen split' },
        ],
        tags: [C, T, T, T, S],
        learn: [
          { en: 'Gini impurity', ur: 'Gini impurity' },
          { en: 'Score a split', ur: 'Split ka score' },
          { en: 'Search for the best split', ur: 'Behtareen split ki talaash' },
        ],
        learnAt: [2, 3, 4],
        tips: {
          2: {
            en: 'Entropy is a popular alternative to Gini. They almost always pick the same splits.',
            ur: 'Entropy Gini ka mashhoor mutabadil hai. Dono taqreeban hamesha ek jaise splits chunte hain.',
          },
        },
      },
    },
    {
      variant: 'depth',
      title: { en: 'Growing a tree', ur: 'Tree ugaana' },
      summary: { en: 'More splits fit the training data better, up to a point.', ur: 'Zyada splits training data ko behtar fit karte hain, ek hadd tak.' },
      why: {
        en: 'An unlimited tree will memorise every quirk of last year’s customers. Setting max depth or minimum leaf size is the everyday way practitioners stop that.',
        ur: 'Be-hadd tree pichle saal ke customers ki har ajeeb baat ratt lega. Max depth ya minimum leaf size set karna practitioners ka rozana ka tareeqa hai.',
      },
      intro: [
        {
          en: 'After the first split, the tree splits each side again, and again. Each extra level carves the plane into smaller boxes, each with its own answer.',
          ur: 'Pehle split ke baad tree har taraf ko phir baantta hai, aur phir. Har naya level plane ko chhote dabbon mein kaatta hai, har ek ka apna jawab.',
        },
        {
          en: 'Here we use 100 generated points with a wavy true boundary and some flipped labels (noise). 70 train the tree, 30 test it.',
          ur: 'Yahan hum 100 generated points use karte hain jin ki asal boundary lehraati hai aur kuch labels ulte hain (noise). 70 tree ko train karte hain, 30 test.',
        },
      ],
      steps: [
        {
          en: 'Training points (filled) and test points (hollow). The true boundary is wavy, and some labels are noise.',
          ur: 'Training points (bhare) aur test points (khaali). Asal boundary lehraati hai, aur kuch labels noise hain.',
        },
        { en: 'Depth 1: one split, two boxes. Too simple.', ur: 'Depth 1: ek split, do dabbe. Bohat saada.' },
        {
          en: 'Depth 3: up to eight boxes that follow the wave. Test accuracy peaks around here.',
          ur: 'Depth 3: aath tak dabbe jo lehar ke saath chalte hain. Test accuracy taqreeban yahin sab se oonchi.',
        },
        {
          en: 'No depth limit: the tree keeps splitting until every box is pure, carving tiny islands around noisy points. 100% on training data, worse on test.',
          ur: 'Depth ki koi hadd nahi: tree tab tak baantta hai jab tak har dabba khalis na ho, noise wale points ke gird chhote jazeere bana kar. Training par 100%, test par bura.',
        },
        {
          en: 'Accuracy against depth: training keeps rising, test peaks then falls. Choose depth with **validation** data.',
          ur: 'Depth ke muqablay accuracy: training barhti rehti hai, test pehle barh kar girti hai. Depth **validation** data se chunein.',
        },
      ],
      question: {
        q: {
          en: 'A tree is 100% accurate on training data but much worse on test data. What should you try?',
          ur: 'Tree training par 100% magar test par kahin bura hai. Kya azmana chahiye?',
        },
        options: [
          { en: 'Make it deeper', ur: 'Aur gehra karein' },
          { en: 'Limit max depth or raise the minimum leaf size', ur: 'Max depth mehdood karein ya minimum leaf size barhayein' },
          { en: 'Remove the test set', ur: 'Test set hata dein' },
          { en: 'Scale the features', ur: 'Features scale karein' },
        ],
        answer: 1,
        why: {
          en: 'It is overfitting. Constraining the tree stops it from carving boxes around single noisy points.',
          ur: 'Yeh overfitting hai. Tree ko mehdood karne se yeh akelay noise points ke gird dabbe nahi banata.',
        },
      },
      code: [
        {
          s: [0],
          c: 'from sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import train_test_split\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=2)',
        },
        {
          s: [1, 2, 3],
          c: '\nfor depth in [1, 3, None]:\n    t = DecisionTreeClassifier(max_depth=depth).fit(X_tr, y_tr)\n    print(depth, t.score(X_tr, y_tr), t.score(X_te, y_te))',
        },
        {
          s: [4],
          c: '\nfrom sklearn.model_selection import cross_val_score\nbest = max(range(1, 10), key=lambda d: cross_val_score(\n    DecisionTreeClassifier(max_depth=d), X_tr, y_tr, cv=5).mean())',
        },
      ],
      codeR: [
        { s: [0], c: 'library(rpart)\nidx <- sample(nrow(df), 0.7 * nrow(df))\ntrain <- df[idx, ]; test <- df[-idx, ]' },
        {
          s: [1, 2, 3],
          c: '\nfor (d in c(1, 3, 30)) {\n  t <- rpart(y ~ ., train, method = "class", control = rpart.control(maxdepth = d, cp = 0, minsplit = 2))\n  print(mean(predict(t, test, type = "class") == test$y))\n}',
        },
        { s: [4], c: '\nprintcp(t)     # cross-validated error for each tree size' },
      ],
      meta: {
        names: [
          { en: 'Data', ur: 'Data' },
          { en: 'Depth 1', ur: 'Depth 1' },
          { en: 'Depth 3', ur: 'Depth 3' },
          { en: 'Unlimited', ur: 'Be-hadd' },
          { en: 'Pick depth', ur: 'Depth chunein' },
        ],
        tags: [C, T, S, PR, R],
        learn: [
          { en: 'How trees grow', ur: 'Trees kaise ugte hain' },
          { en: 'Trees overfit', ur: 'Trees overfit karte hain' },
          { en: 'Tune depth with validation', ur: 'Validation se depth tune karna' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          3: {
            en: 'Trees do not need feature scaling, and they handle mixed numeric and category columns well.',
            ur: 'Trees ko feature scaling nahi chahiye, aur yeh numeric aur category columns ko achi tarah sambhalte hain.',
          },
        },
      },
    },
    {
      variant: 'forest',
      title: { en: 'Random forests', ur: 'Random forests' },
      summary: { en: 'Many different trees, one vote.', ur: 'Bohat se mukhtalif trees, ek vote.' },
      why: {
        en: 'Random forests are a go-to model for tabular data in credit scoring, crop-yield prediction and churn. They work well out of the box with little tuning.',
        ur: 'Random forests credit scoring, fasal ki paidawar aur churn jaise table data ke liye pehli pasand hain. Yeh baghair zyada tuning ke achay chalte hain.',
      },
      intro: [
        {
          en: 'One deep tree is jumpy: change a few training points and it changes a lot. A **random forest** grows many trees, each on a **bootstrap** sample (rows drawn with replacement) and each trying random features at every split.',
          ur: 'Ek gehra tree be-qaraar hota hai: chand training points badlein to bohat badal jaata hai. **Random forest** bohat se trees ugaata hai, har ek **bootstrap** sample par (rows dobara chunne ki ijazat ke saath) aur har split par random features azmaate hue.',
        },
        {
          en: 'Their mistakes are different, so when they **vote**, many errors cancel. This idea, averaging many models, is called **bagging**.',
          ur: 'Un ki ghaltiyan mukhtalif hoti hain, is liye jab yeh **vote** karte hain to bohat si ghaltiyan khatam ho jaati hain. Bohat se models ka average lene ka yeh idea **bagging** kehlata hai.',
        },
      ],
      steps: [
        { en: 'One unlimited tree on the training data: jagged boxes and islands.', ur: 'Training data par ek be-hadd tree: bikhre dabbe aur jazeere.' },
        {
          en: 'A **bootstrap** sample: draw 70 rows with replacement. Bigger dots were drawn twice or more; faded dots were left out.',
          ur: '**Bootstrap** sample: 70 rows dobara chunne ki ijazat ke saath. Baray dots do ya zyada dafa chune gaye; dhundle dots reh gaye.',
        },
        {
          en: 'Each tree sees its own sample, so each one draws a different boundary. Use Try it to flip through them.',
          ur: 'Har tree apna sample dekhta hai, is liye har ek mukhtalif boundary kheenchta hai. Try it se inhein palat kar dekhein.',
        },
        {
          en: 'Let 50 trees **vote**: the colour shows the share voting pass. The boundary is smoother and the islands fade.',
          ur: '50 trees ko **vote** karne dein: rang batata hai kitne pass ko vote de rahe hain. Boundary hamwaar hai aur jazeere dhundle.',
        },
        {
          en: 'Compare on the test points: the forest beats the single deep tree.',
          ur: 'Test points par muqabla karein: forest akelay gehre tree ko hara deta hai.',
        },
      ],
      question: {
        q: { en: 'Why does a random forest use bootstrap samples?', ur: 'Random forest bootstrap samples kyun use karta hai?' },
        options: [
          { en: 'To make the data bigger', ur: 'Data bara karne ke liye' },
          { en: 'So each tree is different and their errors partly cancel', ur: 'Taake har tree mukhtalif ho aur un ki ghaltiyan kuch had tak khatam hon' },
          { en: 'To remove outliers', ur: 'Outliers hataane ke liye' },
          { en: 'Because trees need scaled data', ur: 'Kyunke trees ko scaled data chahiye' },
        ],
        answer: 1,
        why: {
          en: 'Identical trees would make identical mistakes. Different samples (and random features) give diverse trees whose average is steadier.',
          ur: 'Ek jaise trees ek jaisi ghaltiyan karte. Mukhtalif samples (aur random features) mukhtalif trees dete hain jin ka average zyada mustehkam hai.',
        },
      },
      code: [
        { s: [0], c: 'from sklearn.tree import DecisionTreeClassifier\nDecisionTreeClassifier().fit(X_tr, y_tr).score(X_te, y_te)' },
        { s: [1, 2], c: '\nimport numpy as np\nidx = np.random.default_rng(0).integers(0, len(X_tr), len(X_tr))   # a bootstrap sample' },
        {
          s: [3, 4],
          c: '\nfrom sklearn.ensemble import RandomForestClassifier\nforest = RandomForestClassifier(n_estimators=50, max_features=1, random_state=3)\nforest.fit(X_tr, y_tr).score(X_te, y_te)',
        },
      ],
      codeR: [
        { s: [0], c: 'library(rpart)\ntree <- rpart(y ~ ., train, method = "class", control = rpart.control(cp = 0, minsplit = 2))' },
        { s: [1, 2], c: '\nidx <- sample(nrow(train), replace = TRUE)          # a bootstrap sample' },
        {
          s: [3, 4],
          c: '\nlibrary(randomForest)\nforest <- randomForest(factor(y) ~ ., data = train, ntree = 50, mtry = 1)\nmean(predict(forest, test) == test$y)',
        },
      ],
      meta: {
        names: [
          { en: 'One tree', ur: 'Ek tree' },
          { en: 'Bootstrap', ur: 'Bootstrap' },
          { en: 'Many trees', ur: 'Kai trees' },
          { en: 'The vote', ur: 'Vote' },
          { en: 'Compare', ur: 'Muqabla' },
        ],
        tags: [PR, T, TRY, S, R],
        learn: [
          { en: 'Bootstrap sampling', ur: 'Bootstrap sampling' },
          { en: 'Bagging and voting', ur: 'Bagging aur voting' },
          { en: 'Why forests beat one tree', ur: 'Forest ek tree se behtar kyun' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          1: {
            en: 'About a third of rows are left out of each bootstrap sample. They give a free test score called the out-of-bag error.',
            ur: 'Har bootstrap sample se taqreeban ek tihaai rows reh jaati hain. Woh muft test score dete hain jise out-of-bag error kehte hain.',
          },
          4: {
            en: 'Gradient boosting (XGBoost, LightGBM) builds trees one after another, each fixing the last one’s errors. It often wins on tabular data.',
            ur: 'Gradient boosting (XGBoost, LightGBM) trees ek ke baad ek banata hai, har ek pichle ki ghaltiyan theek karta hai. Table data par aksar yahi jeetta hai.',
          },
        },
      },
    },
    {
      variant: 'regularize',
      title: { en: 'Ridge and lasso', ur: 'Ridge aur lasso' },
      summary: {
        en: 'Penalise big coefficients; lasso even throws useless features away.',
        ur: 'Baray coefficients par saza; lasso to bekaar features phenk bhi deta hai.',
      },
      why: {
        en: 'With dozens of columns, some are pure noise. Regularisation keeps a pricing or risk model from leaning on them, and lasso tells you which ones to drop.',
        ur: 'Darjanon columns mein kuch sirf noise hote hain. Regularisation qeemat ya risk model ko un par tikne se rokti hai, aur lasso batata hai kaun se girane hain.',
      },
      intro: [
        {
          en: 'Our made-up houses have 7 features. Price really depends on size, rooms, age and distance to the main road; the other three (plot-number digit, owner’s birth month, gate colour) are noise on purpose.',
          ur: 'Hamare farzi gharon ke 7 features hain. Qeemat asal mein size, kamron, umar aur main road ke faaslay par munhasir hai; baqi teen (plot number ka hindsa, maalik ka birth month, gate ka rang) jaan boojh kar noise hain.',
        },
        {
          en: '**Regularisation** adds a penalty to the loss. **Ridge** uses λ·Σw² and shrinks every coefficient; **lasso** uses λ·Σ|w| and pushes some to exactly zero. Features are standardised first so the penalty is fair.',
          ur: '**Regularisation** loss mein saza jorti hai. **Ridge** λ·Σw² use karta hai aur har coefficient chhota karta hai; **lasso** λ·Σ|w| use karta hai aur kuch ko bilkul zero kar deta hai. Pehle features standardise hote hain taake saza munsifana ho.',
        },
      ],
      steps: [
        {
          en: 'Plain least squares: every feature gets a coefficient, even the noise ones. Bars show standardised coefficients.',
          ur: 'Saada least squares: har feature ko coefficient milta hai, noise walon ko bhi. Bars standardised coefficients dikhate hain.',
        },
        { en: '**Ridge** with a small λ: all bars shrink a little.', ur: 'Chhote λ ke saath **ridge**: saare bars thore chhote.' },
        {
          en: 'Ridge with a big λ: everything shrinks towards zero, but nothing is exactly zero. Rooms, which overlaps with size, even grows.',
          ur: 'Baray λ ke saath ridge: sab zero ki taraf sikurta hai, magar koi bilkul zero nahi. Kamre, jo size se milte julte hain, ulta barh jaate hain.',
        },
        {
          en: '**Lasso**: by λ ≈ 0.06 the three noise features are exactly zero. So is rooms, because size already says the same thing.',
          ur: '**Lasso**: λ ≈ 0.06 tak teeno noise features bilkul zero. Kamre bhi, kyunke size pehle hi wahi baat batata hai.',
        },
        {
          en: 'Push λ further and only the strongest features survive. Choose λ with cross-validation.',
          ur: 'λ aur barhayein to sirf sab se taqatwar features bachte hain. λ cross-validation se chunein.',
        },
      ],
      question: {
        q: { en: 'Which method can set a coefficient exactly to zero?', ur: 'Kaun sa tareeqa coefficient ko bilkul zero kar sakta hai?' },
        options: [
          { en: 'Ridge (L2)', ur: 'Ridge (L2)' },
          { en: 'Lasso (L1)', ur: 'Lasso (L1)' },
          { en: 'Plain least squares', ur: 'Saada least squares' },
          { en: 'None of them', ur: 'Koi nahi' },
        ],
        answer: 1,
        why: {
          en: 'The L1 penalty has a sharp corner at zero, so small coefficients get snapped to exactly 0. Ridge only shrinks.',
          ur: 'L1 saza ka zero par tez kona hota hai, is liye chhote coefficients bilkul 0 ho jaate hain. Ridge sirf chhota karta hai.',
        },
      },
      code: [
        {
          s: [0],
          c: 'from sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LinearRegression, Ridge, Lasso\nXs = StandardScaler().fit_transform(X)\nLinearRegression().fit(Xs, y).coef_',
        },
        { s: [1, 2], c: '\nRidge(alpha=0.1 * len(y)).fit(Xs, y).coef_      # shrinks, never exactly 0' },
        {
          s: [3, 4],
          c: '\nLasso(alpha=0.06).fit(Xs, y).coef_               # some exactly 0\nfrom sklearn.linear_model import LassoCV\nLassoCV(cv=5).fit(Xs, y).alpha_                  # λ by cross-validation',
        },
      ],
      codeR: [
        { s: [0], c: 'library(glmnet)\nXs <- scale(X)\ncoef(lm(y ~ Xs))' },
        { s: [1, 2], c: '\ncoef(glmnet(Xs, y, alpha = 0, lambda = 0.2))     # ridge' },
        { s: [3, 4], c: '\ncoef(glmnet(Xs, y, alpha = 1, lambda = 0.06))    # lasso: some exactly 0\ncv.glmnet(Xs, y, alpha = 1)$lambda.min' },
      ],
      meta: {
        names: [
          { en: 'No penalty', ur: 'Saza nahi' },
          { en: 'Small ridge', ur: 'Chhota ridge' },
          { en: 'Big ridge', ur: 'Bara ridge' },
          { en: 'Lasso', ur: 'Lasso' },
          { en: 'Strong lasso', ur: 'Taqatwar lasso' },
        ],
        tags: [PR, T, T, S, TRY],
        learn: [
          { en: 'The penalty idea', ur: 'Saza ka idea' },
          { en: 'Ridge shrinks', ur: 'Ridge sikorta hai' },
          { en: 'Lasso selects features', ur: 'Lasso features chunta hai' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          3: {
            en: 'When two features carry the same information, lasso tends to keep one and drop the other; ridge splits the weight between them.',
            ur: 'Jab do features ek hi maloomat rakhte hon, lasso aam tor par ek rakhta aur doosra girata hai; ridge wazan dono mein baant deta hai.',
          },
        },
      },
    },
    {
      variant: 'pca',
      title: { en: 'PCA: fewer dimensions', ur: 'PCA: kam dimensions' },
      summary: { en: 'Find the direction that keeps the most information.', ur: 'Woh simt dhoondein jo sab se zyada maloomat rakhe.' },
      why: {
        en: 'Genetics data has thousands of columns, images millions of pixels. PCA compresses them so models train faster and humans can plot them.',
        ur: 'Genetics data mein hazaron columns hote hain, tasveeron mein lakhon pixels. PCA inhein daba deta hai taake models tez train hon aur insaan inhein plot kar sakein.',
      },
      intro: [
        {
          en: 'Matric and Inter marks move together: students good at one are usually good at the other. So two columns carry almost one column’s worth of information.',
          ur: 'Matric aur Inter ke marks saath chalte hain: jo ek mein achay hain woh aam tor par doosre mein bhi. Is liye do columns taqreeban ek column jitni maloomat rakhte hain.',
        },
        {
          en: '**PCA** (principal component analysis) finds the direction along which the points spread the most, the first **principal component**, then the next one at right angles, and so on. Keep the first few and drop the rest.',
          ur: '**PCA** (principal component analysis) woh simt dhoondta hai jis mein points sab se zyada phailte hain, pehla **principal component**, phir us ke samkon par agla, waghaira. Pehle chand rakhein aur baqi chhor dein.',
        },
      ],
      steps: [
        {
          en: 'Thirty made-up students: Matric % against Inter %. A clear diagonal cloud.',
          ur: 'Tees farzi students: Matric % ke muqablay Inter %. Saaf tirchha badal.',
        },
        {
          en: 'Centre the data and pick a direction. Project every point onto it: the spread of the shadows is the **variance** along that direction. Rotate it in Try it.',
          ur: 'Data ko markaz par laayein aur ek simt chunein. Har point ko us par project karein: saayon ka phailao us simt mein **variance** hai. Try it mein ghumaayein.',
        },
        {
          en: 'The direction with the most variance is **PC1**. **PC2** is at right angles. They are the eigenvectors of the covariance matrix.',
          ur: 'Sab se zyada variance wali simt **PC1** hai. **PC2** samkon par hai. Yeh covariance matrix ke eigenvectors hain.',
        },
        {
          en: 'Keep only PC1: each student becomes one number, their position along the line. The small gaps to the line are the information we lose.',
          ur: 'Sirf PC1 rakhein: har student ek number ban jaata hai, line par us ki jagah. Line tak chhote faaslay woh maloomat hain jo hum khote hain.',
        },
        {
          en: '**Explained variance**: PC1 keeps about 96% here. With six subjects, two components keep about 87%.',
          ur: '**Explained variance**: yahan PC1 taqreeban 96% rakhta hai. Chhe subjects mein do components taqreeban 87% rakhte hain.',
        },
      ],
      question: {
        q: { en: 'PC1 explains 96% of the variance. What does that mean?', ur: 'PC1 96% variance samjhata hai. Is ka matlab?' },
        options: [
          { en: '96% of students are on the line', ur: '96% students line par hain' },
          { en: 'One number per student keeps 96% of the spread of the two columns', ur: 'Har student ka ek number dono columns ke phailao ka 96% rakhta hai' },
          { en: 'The model is 96% accurate', ur: 'Model 96% durust hai' },
          { en: 'PC2 is wrong', ur: 'PC2 ghalat hai' },
        ],
        answer: 1,
        why: {
          en: 'Explained variance is the share of the total spread that lies along that component.',
          ur: 'Explained variance kul phailao ka woh hissa hai jo us component ke saath hai.',
        },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\n\nX = np.column_stack([matric, inter])\nXc = X - X.mean(axis=0)' },
        { s: [2], c: '\nvals, vecs = np.linalg.eigh(np.cov(Xc.T))     # eigenvalues, eigenvectors' },
        {
          s: [3, 4],
          c: '\nfrom sklearn.decomposition import PCA\npca = PCA(n_components=1).fit(X)\nz = pca.transform(X)                            # one number per student\nprint(pca.explained_variance_ratio_)',
        },
      ],
      codeR: [
        { s: [0, 1], c: 'X <- cbind(matric, inter)' },
        { s: [2], c: '\neigen(cov(X))' },
        {
          s: [3, 4],
          c: '\np <- prcomp(X)                 # use scale. = TRUE for different units\nhead(p$x[, 1])                 # PC1 scores\nsummary(p)$importance',
        },
      ],
      meta: {
        names: [
          { en: 'Correlated', ur: 'Mutaliq' },
          { en: 'Variance along', ur: 'Simt mein variance' },
          { en: 'PC1 and PC2', ur: 'PC1 aur PC2' },
          { en: 'Project', ur: 'Project' },
          { en: 'Explained', ur: 'Explained' },
        ],
        tags: [C, TRY, T, T, R],
        learn: [
          { en: 'Variance along a direction', ur: 'Simt mein variance' },
          { en: 'Principal components', ur: 'Principal components' },
          { en: 'Explained variance', ur: 'Explained variance' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          2: {
            en: 'Always standardise first if the columns use different units, or the biggest-unit column will grab PC1.',
            ur: 'Agar columns ki units mukhtalif hon to pehle standardise zaroor karein, warna sab se bari unit wala column PC1 le lega.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'A split leaves 8 pass / 0 fail on the left. The left Gini is…', ur: 'Split ke baad baayen 8 pass / 0 fail. Baayen ki Gini…' },
      options: [
        { en: '0', ur: '0' },
        { en: '0.5', ur: '0.5' },
        { en: '1', ur: '1' },
        { en: '8', ur: '8' },
      ],
      answer: 0,
      why: { en: 'A pure group: 1 − 1² − 0² = 0.', ur: 'Khalis group: 1 − 1² − 0² = 0.' },
    },
    {
      q: { en: 'What makes the trees in a random forest different from each other?', ur: 'Random forest ke trees ek doosre se mukhtalif kyun hote hain?' },
      options: [
        { en: 'Different bootstrap samples and random features per split', ur: 'Mukhtalif bootstrap samples aur har split par random features' },
        { en: 'Different loss functions', ur: 'Mukhtalif loss functions' },
        { en: 'Different test sets', ur: 'Mukhtalif test sets' },
        { en: 'They are identical', ur: 'Yeh ek jaise hain' },
      ],
      answer: 0,
      why: {
        en: 'Both sources of randomness make the trees diverse, which is what makes voting help.',
        ur: 'Dono qism ki randomness trees ko mukhtalif banati hai, isi se vote faida deta hai.',
      },
    },
    {
      q: { en: 'You raise λ in ridge regression. The coefficients…', ur: 'Ridge regression mein λ barhaate hain. Coefficients…' },
      options: [
        { en: 'grow', ur: 'barhte hain' },
        { en: 'shrink towards zero', ur: 'zero ki taraf sikurte hain' },
        { en: 'become exactly zero one by one', ur: 'ek ek kar ke bilkul zero hote hain' },
        { en: 'do not change', ur: 'nahi badalte' },
      ],
      answer: 1,
      why: {
        en: 'Ridge shrinks all coefficients smoothly; exact zeros are the lasso’s trademark.',
        ur: 'Ridge saare coefficients aahista sikorta hai; bilkul zero lasso ki pehchaan hai.',
      },
    },
    {
      q: {
        en: 'PCA is run on height in cm and weight in tonnes without scaling. PC1 will mostly follow…',
        ur: 'PCA height (cm) aur weight (tonnes) par baghair scaling chalta hai. PC1 zyada tar kis ke saath hoga?',
      },
      options: [
        { en: 'weight', ur: 'weight' },
        { en: 'height', ur: 'height' },
        { en: 'both equally', ur: 'dono barabar' },
        { en: 'neither', ur: 'koi nahi' },
      ],
      answer: 1,
      why: {
        en: 'Height in cm has a far larger variance than weight in tonnes, so it dominates unscaled PCA.',
        ur: 'cm mein height ka variance tonnes mein weight se kahin zyada hai, is liye baghair scaling PCA par haavi hai.',
      },
    },
    {
      q: { en: 'Which is a sign of an overfit decision tree?', ur: 'Overfit decision tree ki nishani kya hai?' },
      options: [
        { en: 'Low train and low test accuracy', ur: 'Train aur test dono accuracy kam' },
        { en: 'Tiny leaves with one or two points each, perfect training accuracy', ur: 'Ek ya do points wale chhote leaves, perfect training accuracy' },
        { en: 'Depth 1', ur: 'Depth 1' },
        { en: 'Equal train and test accuracy', ur: 'Train aur test accuracy barabar' },
      ],
      answer: 1,
      why: { en: 'Leaves built around single points memorise noise.', ur: 'Akelay points ke gird bane leaves noise ratt lete hain.' },
    },
  ],
};
