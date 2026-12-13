// Chapter 5: Classification. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';
const TRY = 'try it';

export default {
  id: 'classification',
  num: 5,
  title: { en: 'Classification', ur: 'Classification' },
  blurb: {
    en: 'Sort things into classes: logistic regression draws a boundary, k-NN asks the neighbours.',
    ur: 'Cheezon ko classes mein baantein: logistic regression boundary kheenchti hai, k-NN parosiyon se poochta hai.',
  },
  diagram: 'classification',
  takeaways: [
    {
      en: 'Classification predicts a **class** (pass or fail), not a number.',
      ur: 'Classification ek **class** (pass ya fail) predict karti hai, number nahi.',
    },
    {
      en: 'Logistic regression squashes a straight-line score with the **sigmoid** to get a probability.',
      ur: 'Logistic regression seedhi line ke score ko **sigmoid** se daba kar probability banati hai.',
    },
    { en: 'The **decision boundary** is where the probability is exactly 0.5.', ur: '**Decision boundary** woh jagah hai jahan probability theek 0.5 ho.' },
    {
      en: 'k-NN predicts by a **vote of the k nearest** examples; scale features first.',
      ur: 'k-NN **k sab se qareebi** misaalon ke vote se predict karta hai; pehle features ko scale karein.',
    },
    {
      en: 'Small k overfits, huge k underfits: pick k on **validation** data.',
      ur: 'Chhota k overfit karta hai, bohat bara k underfit: k ko **validation** data par chunein.',
    },
  ],
  lessons: [
    {
      variant: 'sigmoid',
      title: { en: 'From a line to a probability', ur: 'Line se probability tak' },
      summary: { en: 'Logistic regression and the S-shaped sigmoid.', ur: 'Logistic regression aur S jaisa sigmoid.' },
      why: {
        en: 'A teacher in Multan wants an early warning: which students are likely to fail the board exam? “Pass or fail” is a class, and a probability like 0.8 tells her how worried to be.',
        ur: 'Multan ki ek teacher pehle se jaanna chahti hain: kaun se students board exam mein fail ho sakte hain? “Pass ya fail” ek class hai, aur 0.8 jaisi probability batati hai ke kitni fikr karni chahiye.',
      },
      intro: [
        {
          en: 'So far we predicted numbers. Often the answer is a **class** instead: pass or fail, spam or not, smog day or clear day. That is **classification**.',
          ur: 'Ab tak hum numbers predict kar rahe thay. Aksar jawab ek **class** hota hai: pass ya fail, spam ya nahi, smog wala din ya saaf din. Isay **classification** kehte hain.',
        },
        {
          en: '**Logistic regression** keeps the straight-line score `z = w·x + b` but passes it through the **sigmoid**, so the output is a probability between 0 and 1. Above 0.5 we say “pass”.',
          ur: '**Logistic regression** seedhi line ka score `z = w·x + b` rakhti hai magar usay **sigmoid** se guzaarti hai, taake output 0 aur 1 ke darmiyan probability ho. 0.5 se upar hum “pass” kehte hain.',
        },
      ],
      steps: [
        {
          en: 'Each dot is a student. Daily study hours go across; the dot sits at **1** if they passed and **0** if they failed.',
          ur: 'Har dot ek student hai. Rozana parhai ke ghantay left se right; pass ho to dot **1** par, fail ho to **0** par.',
        },
        {
          en: 'A straight regression line is a poor fit: at 8 hours it predicts more than 1, and a “probability” above 1 makes no sense.',
          ur: 'Seedhi regression line yahan kamzor hai: 8 ghanton par yeh 1 se zyada batati hai, aur 1 se zyada “probability” ka koi matlab nahi.',
        },
        {
          en: 'Squash the line’s score with the **sigmoid**. Now every output sits between 0 and 1, rising in an S-shape.',
          ur: 'Line ke score ko **sigmoid** se dabayein. Ab har output 0 aur 1 ke darmiyan hai, S ki shakal mein upar jaata hua.',
        },
        {
          en: 'Read a probability: pick a number of hours and the curve says how likely a pass is.',
          ur: 'Probability parhein: ghanton ki koi tadaad chunein aur curve batata hai pass hone ka kitna imkaan hai.',
        },
        {
          en: 'Draw the line at p = 0.5. That point is the **decision boundary**: to its right we predict pass, to its left fail.',
          ur: 'p = 0.5 par line kheenchein. Yeh nuqta **decision boundary** hai: is ke daayen pass, baayen fail predict hota hai.',
        },
      ],
      question: {
        q: { en: 'Why does logistic regression use the **sigmoid**?', ur: 'Logistic regression **sigmoid** kyun use karti hai?' },
        options: [
          { en: 'To make the line straighter', ur: 'Line ko aur seedha karne ke liye' },
          { en: 'To turn any score into a probability between 0 and 1', ur: 'Har score ko 0 aur 1 ke darmiyan probability banane ke liye' },
          { en: 'To remove outliers', ur: 'Outliers hatane ke liye' },
          { en: 'To choose k', ur: 'k chunne ke liye' },
        ],
        answer: 1,
        why: {
          en: 'The sigmoid maps any number to the range 0 to 1, so the output can be read as a probability.',
          ur: 'Sigmoid har number ko 0 se 1 ke darmiyan le aata hai, is liye output ko probability ki tarah parha ja sakta hai.',
        },
        wrong: {
          0: {
            en: 'The sigmoid actually bends the output into an S. Its job is the range, not straightness.',
            ur: 'Sigmoid output ko S ki shakal mein morta hai. Is ka kaam range hai, seedha karna nahi.',
          },
          2: { en: 'Outliers are a data problem; the sigmoid does not remove them.', ur: 'Outliers data ka masla hain; sigmoid inhein nahi hatata.' },
          3: { en: 'k belongs to k-NN, the next lessons.', ur: 'k, k-NN ka hissa hai, aglay lessons mein.' },
        },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\n\nhours = np.array([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7])\npassed = np.array([0, 0, 0, 0, 1, 0, 1, 1, 1, 1])' },
        { s: [2], c: '\ndef sigmoid(z):\n    return 1 / (1 + np.exp(-z))' },
        {
          s: [2, 3],
          c: '\nw, b = 0.0, 0.0\nfor _ in range(4000):              # gradient descent\n    p = sigmoid(w * hours + b)\n    w -= 0.5 * np.mean((p - passed) * hours)\n    b -= 0.5 * np.mean(p - passed)\n\nprint(sigmoid(w * 4.5 + b))         # p(pass) after 4.5 hours',
        },
        { s: [4], c: '\nboundary = -b / w                    # where p = 0.5\nprint("predict pass above", round(boundary, 2), "hours")' },
      ],
      meta: {
        names: [
          { en: 'Pass or fail', ur: 'Pass ya fail' },
          { en: 'Line fails', ur: 'Line nakaam' },
          { en: 'Sigmoid', ur: 'Sigmoid' },
          { en: 'Read p', ur: 'p parhein' },
          { en: 'Boundary', ur: 'Boundary' },
        ],
        tags: [C, PR, S, T, R],
        learn: [
          { en: 'Classes vs numbers', ur: 'Classes vs numbers' },
          { en: 'Why a plain line fails', ur: 'Saada line kyun nakaam hai' },
          { en: 'Probability from the sigmoid', ur: 'Sigmoid se probability' },
          { en: 'The 0.5 decision boundary', ur: '0.5 wali decision boundary' },
        ],
        learnAt: [0, 1, 3, 4],
        tips: {
          2: {
            en: 'The same sigmoid sat at the output of the neural network in Chapter 3. Logistic regression is a one-neuron network.',
            ur: 'Yahi sigmoid Chapter 3 ke neural network ke output par tha. Logistic regression ek neuron wala network hai.',
          },
          4: {
            en: '0.5 is a choice, not a law. Chapter 6 shows why a smog alert might use a different cut-off.',
            ur: '0.5 ek faisla hai, qanoon nahi. Chapter 6 dikhata hai ke smog alert mein alag hadd kyun ho sakti hai.',
          },
        },
      },
    },
    {
      variant: 'boundary',
      title: { en: 'The decision boundary', ur: 'Decision boundary' },
      summary: {
        en: 'Two features, one straight boundary, learned by gradient descent.',
        ur: 'Do features, ek seedhi boundary, gradient descent se seekhi hui.',
      },
      why: {
        en: 'Universities shortlist using more than one number, such as marks and an entry test. A boundary in two dimensions is exactly that kind of rule, learned from past students instead of guessed.',
        ur: 'Universities shortlist karte waqt ek se zyada number dekhti hain, jaise marks aur entry test. Do dimensions mein boundary bilkul aisa hi usool hai, jo andaze ke bajaye pichle students se seekha jaata hai.',
      },
      intro: [
        {
          en: 'With two features (study hours and attendance) each student is a point on a plane. Logistic regression now learns **two weights** and a bias.',
          ur: 'Do features (parhai ke ghantay aur haazri) ke saath har student ek plane par point hai. Logistic regression ab **do weights** aur ek bias seekhti hai.',
        },
        {
          en: 'Where the score `z = w1·x1 + w2·x2 + b` is zero, the probability is 0.5. Those points form a straight line: the **decision boundary**. Training moves that line until it separates the classes as well as a straight line can.',
          ur: 'Jahan score `z = w1·x1 + w2·x2 + b` zero ho, wahan probability 0.5 hai. Yeh points ek seedhi line banate hain: **decision boundary**. Training is line ko tab tak khiskati hai jab tak classes ko jitna seedhi line kar sakti hai utna alag na kar de.',
        },
      ],
      steps: [
        {
          en: 'Two features now: study hours across, attendance up. Teal passed, orange failed.',
          ur: 'Ab do features: parhai ke ghantay left-right, haazri upar-neeche. Teal pass, orange fail.',
        },
        {
          en: 'Random weights give a random boundary. It splits the students badly and the **log loss** is high.',
          ur: 'Random weights se random boundary banti hai. Yeh students ko bura baantti hai aur **log loss** zyada hai.',
        },
        {
          en: '**Gradient descent** nudges both weights and the bias, epoch by epoch. Watch the line swing into place.',
          ur: '**Gradient descent** dono weights aur bias ko har epoch thora khiskata hai. Line ko apni jagah par aata dekhein.',
        },
        {
          en: 'Behind the line is a whole map of probabilities: deeper colour means the model is more sure.',
          ur: 'Line ke peechay probabilities ka poora naqsha hai: gehra rang matlab model zyada pur-yaqeen.',
        },
        {
          en: 'Trained. A few students sit on the wrong side (circled): a straight line cannot be perfect on real, messy data.',
          ur: 'Train ho gaya. Kuch students ghalat taraf hain (daire mein): asal be-tarteeb data par seedhi line perfect nahi ho sakti.',
        },
      ],
      question: {
        q: {
          en: 'On the decision boundary of logistic regression, the predicted probability is…',
          ur: 'Logistic regression ki decision boundary par predicted probability…',
        },
        options: [
          { en: '0', ur: '0' },
          { en: '0.5', ur: '0.5' },
          { en: '1', ur: '1' },
          { en: 'It depends on the learning rate', ur: 'Learning rate par munhasir hai' },
        ],
        answer: 1,
        why: {
          en: 'The boundary is where z = 0, and sigmoid(0) = 0.5. One side is more likely pass, the other more likely fail.',
          ur: 'Boundary woh hai jahan z = 0, aur sigmoid(0) = 0.5. Ek taraf pass ka imkaan zyada, doosri taraf fail ka.',
        },
      },
      code: [
        {
          s: [0],
          c: 'import numpy as np\n\nX = np.array([[2.5, 85], [1.0, 62], [6.0, 97], [3.0, 52]])  # hours, attendance\ny = np.array([1, 0, 1, 0])\nX = (X - X.mean(axis=0)) / X.std(axis=0)                       # standardise',
        },
        { s: [1], c: '\nrng = np.random.default_rng(0)\nw, b = rng.normal(size=2), 0.0' },
        {
          s: [2, 3],
          c: '\nfor epoch in range(400):\n    p = 1 / (1 + np.exp(-(X @ w + b)))\n    w -= 0.5 * X.T @ (p - y) / len(y)\n    b -= 0.5 * np.mean(p - y)',
        },
        { s: [4], c: '\npred = (1 / (1 + np.exp(-(X @ w + b))) >= 0.5).astype(int)\nprint("accuracy", np.mean(pred == y))' },
      ],
      meta: {
        names: [
          { en: 'Two features', ur: 'Do features' },
          { en: 'Random line', ur: 'Random line' },
          { en: 'Train', ur: 'Train' },
          { en: 'Probability map', ur: 'Probability map' },
          { en: 'Result', ur: 'Natija' },
        ],
        tags: [C, PR, T, C, R],
        learn: [
          { en: 'Points in feature space', ur: 'Feature space mein points' },
          { en: 'Training moves the boundary', ur: 'Training boundary ko khiskati hai' },
          { en: 'Why some points stay wrong', ur: 'Kuch points ghalat kyun rehte hain' },
        ],
        learnAt: [0, 2, 4],
        tips: {
          2: {
            en: 'We standardise features first (mean 0, spread 1) so one big-number feature does not dominate the steps.',
            ur: 'Hum pehle features ko standardise karte hain (mean 0, phailao 1) taake bara number wala feature qadmon par haavi na ho.',
          },
          4: {
            en: 'To bend the boundary you can add features like hours², or use a neural network as in Chapter 3.',
            ur: 'Boundary morne ke liye hours² jaise features daal sakte hain, ya Chapter 3 jaisa neural network use karein.',
          },
        },
      },
    },
    {
      variant: 'knn',
      title: { en: 'k-nearest neighbours', ur: 'k-nearest neighbours' },
      summary: { en: 'Predict by asking the k most similar examples.', ur: 'k sab se milti julti misaalon se pooch kar predict karein.' },
      why: {
        en: 'Apps that suggest “people like you also bought…” on Daraz-style shops use the same idea: find the most similar customers and copy what they did.',
        ur: 'Daraz jaisi dukaanon par “aap jaise logon ne yeh bhi khareeda…” wale suggestions isi idea par chalte hain: sab se milte julte customers dhoondo aur jo unhon ne kiya woh dohrao.',
      },
      intro: [
        {
          en: '**k-NN** has no line and no weights. To classify a new student it finds the **k closest** students in the data and lets them vote.',
          ur: '**k-NN** mein na koi line hai na weights. Naye student ko classify karne ke liye yeh data mein **k sab se qareebi** students dhoondta hai aur unka vote leta hai.',
        },
        {
          en: '“Close” means distance, so both features must be on a similar scale. Here hours (0–8) and attendance (40–100%) are each stretched to 0–1 before measuring.',
          ur: '“Qareeb” ka matlab faasla hai, is liye dono features ka scale milta julta hona chahiye. Yahan ghantay (0–8) aur haazri (40–100%) dono ko naapne se pehle 0–1 par laaya gaya hai.',
        },
      ],
      steps: [
        {
          en: 'A new student (grey) arrives. We know their hours and attendance, not their result.',
          ur: 'Ek naya student (grey) aata hai. Humein us ke ghantay aur haazri maloom hain, natija nahi.',
        },
        {
          en: 'Measure the distance from the new student to **every** student we already know.',
          ur: 'Naye student se **har** pehle se maloom student tak faasla naapein.',
        },
        {
          en: 'Keep only the **k nearest** (here k = 5). The dashed ring reaches the k-th neighbour.',
          ur: 'Sirf **k sab se qareebi** rakhein (yahan k = 5). Dashed daira k-th parosi tak jaata hai.',
        },
        {
          en: 'The neighbours **vote**. The majority class becomes the prediction.',
          ur: 'Parosi **vote** karte hain. Jis class ke zyada vote, wahi prediction.',
        },
        {
          en: 'Do that for every spot on the map and you see k-NN’s whole decision map. Drag the grey student around.',
          ur: 'Map ki har jagah ke liye yahi karein to k-NN ka poora decision map nazar aata hai. Grey student ko idhar udhar le jayen.',
        },
      ],
      question: {
        q: { en: 'How does k-NN classify a new point?', ur: 'k-NN naye point ko kaise classify karta hai?' },
        options: [
          { en: 'It draws the best straight line', ur: 'Behtareen seedhi line kheench kar' },
          { en: 'It takes a majority vote of the k closest training points', ur: 'k sab se qareebi training points ke majority vote se' },
          { en: 'It averages all the points', ur: 'Saare points ka average le kar' },
          { en: 'It picks a random class', ur: 'Random class chun kar' },
        ],
        answer: 1,
        why: {
          en: 'k-NN stores the data and, for each new point, lets its k nearest neighbours vote.',
          ur: 'k-NN data yaad rakhta hai aur har naye point ke liye us ke k qareebi parosiyon se vote leta hai.',
        },
      },
      code: [
        {
          s: [0],
          c: 'import numpy as np\n\nX = np.array([[2.5, 85], [1.0, 62], [6.0, 97], [3.0, 52], [4.0, 72]])\ny = np.array([1, 0, 1, 0, 1])\nnew = np.array([3.4, 76])',
        },
        {
          s: [1],
          c: '\nscale = np.array([8, 60]); shift = np.array([0, 40])\nXs, ns = (X - shift) / scale, (new - shift) / scale\ndist = np.sqrt(((Xs - ns) ** 2).sum(axis=1))',
        },
        { s: [2, 3], c: '\nk = 3\nnearest = np.argsort(dist)[:k]\nvote = np.bincount(y[nearest]).argmax()\nprint("prediction:", "pass" if vote else "fail")' },
        {
          s: [4],
          c: '\n# scikit-learn does the same in two lines:\n# from sklearn.neighbors import KNeighborsClassifier\n# KNeighborsClassifier(n_neighbors=3).fit(Xs, y).predict([ns])',
        },
      ],
      meta: {
        names: [
          { en: 'New student', ur: 'Naya student' },
          { en: 'Distances', ur: 'Faaslay' },
          { en: 'k nearest', ur: 'k qareebi' },
          { en: 'Vote', ur: 'Vote' },
          { en: 'Whole map', ur: 'Poora map' },
        ],
        tags: [C, T, T, T, TRY],
        learn: [
          { en: 'Distance as similarity', ur: 'Faasla yaani mushabehat' },
          { en: 'The k-nearest vote', ur: 'k-qareebi vote' },
          { en: 'k-NN’s decision map', ur: 'k-NN ka decision map' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          1: {
            en: 'Without scaling, attendance (a range of 60) would swamp hours (a range of 8) in every distance.',
            ur: 'Scale ke baghair haazri (60 ki range) har faaslay mein ghanton (8 ki range) ko daba deti.',
          },
          3: { en: 'Use an odd k for two classes so a vote cannot tie.', ur: 'Do classes ke liye taaq (odd) k lein taake vote barabar na ho.' },
        },
      },
    },
    {
      variant: 'choosek',
      title: { en: 'Choosing k', ur: 'k chunna' },
      summary: {
        en: 'Too small overfits, too big underfits. Let validation data decide.',
        ur: 'Bohat chhota overfit, bohat bara underfit. Faisla validation data kare.',
      },
      why: {
        en: 'A cricket selector who copies the one most similar player (k = 1) can be fooled by a lucky innings; asking the whole squad (k = all) ignores the player entirely. Good choices sit in between.',
        ur: 'Jo selector sirf ek sab se milte julte khiladi (k = 1) ko dekhe woh ek qismat wali innings se dhoka kha sakta hai; poori team se poochna (k = sab) khiladi ko bilkul ignore kar deta hai. Acha faisla beech mein hai.',
      },
      intro: [
        {
          en: 'k is a **hyperparameter**: you choose it, the algorithm does not learn it. k = 1 copies the single nearest example, noise and all. A very large k ends up predicting the majority class everywhere.',
          ur: 'k ek **hyperparameter** hai: isay aap chunte hain, algorithm nahi seekhta. k = 1 sab se qareebi ek misaal ki nakal karta hai, ghaltiyon samet. Bohat bara k har jagah majority class predict karne lagta hai.',
        },
        {
          en: 'To choose fairly we hold back some students as **validation** data (hollow dots), try several k, and keep the one that scores best on them.',
          ur: 'Insaaf se chunne ke liye hum kuch students ko **validation** data (khaali dots) ke tor par alag rakhte hain, kai k try karte hain, aur jo un par sab se acha score kare woh rakhte hain.',
        },
      ],
      steps: [
        {
          en: 'k = 1: the map follows every single training student. The boundary is jagged.',
          ur: 'k = 1: map har ek training student ke peechay chalta hai. Boundary daant daar hai.',
        },
        {
          en: 'One unusual student (lots of attendance, few hours, failed) makes a little **island** around themselves. That is overfitting.',
          ur: 'Ek anokha student (zyada haazri, kam ghantay, fail) apne gird ek chhota **jazeera** bana leta hai. Yeh overfitting hai.',
        },
        {
          en: 'k = 7 smooths the map: one odd student is outvoted by the neighbours.',
          ur: 'k = 7 map ko hamwaar karta hai: ek anokha student parosiyon ke vote se haar jaata hai.',
        },
        {
          en: 'k = all training points: every spot gets the same answer, the majority class. That is underfitting.',
          ur: 'k = saare training points: har jagah ek hi jawab, majority class. Yeh underfitting hai.',
        },
        {
          en: 'Score each k on the validation students. The tallest bar is the k to keep.',
          ur: 'Har k ko validation students par parkhein. Sab se ooncha bar wala k rakhein.',
        },
      ],
      question: {
        q: { en: 'With k = 1, k-NN tends to…', ur: 'k = 1 ke saath k-NN aksar…' },
        options: [
          { en: 'Underfit: it predicts the same class everywhere', ur: 'Underfit: har jagah ek hi class' },
          { en: 'Overfit: it copies noise in the training data', ur: 'Overfit: training data ki ghaltiyon ki nakal' },
          { en: 'Ignore the training data', ur: 'Training data ko ignore' },
          { en: 'Always get 100% on new data', ur: 'Naye data par hamesha 100%' },
        ],
        answer: 1,
        why: {
          en: 'With k = 1 every training point decides its own neighbourhood, including mistakes and odd cases, so the model memorises noise.',
          ur: 'k = 1 mein har training point apne ilaqay ka faisla khud karta hai, ghaltiyon aur anokhe cases samet, is liye model noise ratt leta hai.',
        },
      },
      code: [
        {
          s: [0, 1, 2, 3],
          c: 'from sklearn.model_selection import train_test_split\nfrom sklearn.neighbors import KNeighborsClassifier\n\nX_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.3, random_state=7)',
        },
        {
          s: [4],
          c: '\nscores = {}\nfor k in [1, 3, 5, 7, 9, 11, 13, 15]:\n    model = KNeighborsClassifier(n_neighbors=k).fit(X_tr, y_tr)\n    scores[k] = model.score(X_val, y_val)\n\nbest_k = max(scores, key=scores.get)\nprint(scores, "best k =", best_k)',
        },
      ],
      meta: {
        names: [
          { en: 'k = 1', ur: 'k = 1' },
          { en: 'Islands', ur: 'Jazeeray' },
          { en: 'k = 7', ur: 'k = 7' },
          { en: 'k = all', ur: 'k = sab' },
          { en: 'Validate', ur: 'Validate' },
        ],
        tags: [C, PR, S, PR, S],
        learn: [
          { en: 'k as a hyperparameter', ur: 'k ek hyperparameter' },
          { en: 'Overfitting vs underfitting in k-NN', ur: 'k-NN mein overfitting vs underfitting' },
          { en: 'Choosing k with validation data', ur: 'Validation data se k chunna' },
        ],
        learnAt: [0, 3, 4],
        tips: {
          4: {
            en: 'With little data, cross-validation (rotating which students are held back) gives a steadier answer.',
            ur: 'Kam data ho to cross-validation (baari baari students ko alag rakhna) zyada mustaqil jawab deta hai.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'Which of these is a **classification** task?', ur: 'In mein se **classification** ka kaam kaun sa hai?' },
      options: [
        { en: 'Predicting a house price in crore', ur: 'Ghar ki qeemat crore mein predict karna' },
        { en: 'Predicting whether tomorrow is a smog-alert day', ur: 'Predict karna ke kal smog alert ka din hoga ya nahi' },
        { en: 'Predicting tomorrow’s temperature', ur: 'Kal ka darja hararat predict karna' },
        { en: 'Predicting runs in an innings', ur: 'Innings ke runs predict karna' },
      ],
      answer: 1,
      why: {
        en: 'Smog alert or not is a yes/no class. The others are numbers, so they are regression.',
        ur: 'Smog alert ya nahi ek haan/na class hai. Baqi sab numbers hain, yaani regression.',
      },
    },
    {
      q: {
        en: 'A logistic model gives z = 0 for a student. What probability of passing does it predict?',
        ur: 'Logistic model ek student ke liye z = 0 deta hai. Pass hone ki kitni probability predict hogi?',
      },
      options: [
        { en: '0', ur: '0' },
        { en: '0.5', ur: '0.5' },
        { en: '1', ur: '1' },
        { en: '−1', ur: '−1' },
      ],
      answer: 1,
      why: {
        en: 'sigmoid(0) = 1 / (1 + 1) = 0.5, so the student sits right on the decision boundary.',
        ur: 'sigmoid(0) = 1 / (1 + 1) = 0.5, yaani student bilkul decision boundary par hai.',
      },
    },
    {
      q: {
        en: 'Before k-NN, why scale features like hours (0–8) and attendance (40–100)?',
        ur: 'k-NN se pehle ghantay (0–8) aur haazri (40–100) jaise features scale kyun karein?',
      },
      options: [
        { en: 'So the feature with the bigger range does not dominate the distance', ur: 'Taake bari range wala feature faaslay par haavi na ho' },
        { en: 'Scaling makes k smaller', ur: 'Scale karne se k chhota hota hai' },
        { en: 'k-NN only works on whole numbers', ur: 'k-NN sirf poore numbers par chalta hai' },
        { en: 'It is not needed', ur: 'Zaroorat nahi' },
      ],
      answer: 0,
      why: {
        en: 'Distances add squared differences. A 60-point range in attendance would swamp an 8-hour range unless both are put on the same scale.',
        ur: 'Faaslay mein farq ke squares jama hote hain. Haazri ki 60 ki range ghanton ki 8 ki range ko daba degi jab tak dono ek scale par na hon.',
      },
    },
    {
      q: {
        en: 'You set k equal to the whole training set. What does k-NN predict for any new point?',
        ur: 'Aap k ko poore training set ke barabar kar dete hain. k-NN har naye point ke liye kya predict karega?',
      },
      options: [
        { en: 'The class of the nearest point', ur: 'Sab se qareebi point ki class' },
        { en: 'The majority class of the training set', ur: 'Training set ki majority class' },
        { en: 'A random class', ur: 'Random class' },
        { en: 'It cannot predict', ur: 'Predict nahi kar sakta' },
      ],
      answer: 1,
      why: {
        en: 'Every point votes every time, so the answer is always the most common class: underfitting.',
        ur: 'Har dafa har point vote karta hai, is liye jawab hamesha sab se aam class: underfitting.',
      },
    },
    {
      q: { en: 'How should you choose k?', ur: 'k kaise chunna chahiye?' },
      options: [
        { en: 'Always use k = 1', ur: 'Hamesha k = 1' },
        { en: 'Pick the k with the best accuracy on the training data', ur: 'Training data par sab se achi accuracy wala k' },
        { en: 'Pick the k with the best accuracy on held-out validation data', ur: 'Alag rakhe gaye validation data par sab se achi accuracy wala k' },
        { en: 'Use the number of features', ur: 'Features ki tadaad' },
      ],
      answer: 2,
      why: {
        en: 'On training data k = 1 always looks perfect. Only data the model has not seen gives an honest score.',
        ur: 'Training data par k = 1 hamesha perfect lagta hai. Sirf woh data jo model ne nahi dekha imaandar score deta hai.',
      },
    },
  ],
};
