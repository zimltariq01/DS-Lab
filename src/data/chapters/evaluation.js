// Chapter 6: Model Evaluation. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';

export default {
  id: 'evaluation',
  num: 6,
  title: { en: 'Model Evaluation', ur: 'Model Evaluation' },
  blurb: {
    en: 'Is the model actually good? Train/test splits, overfitting, the confusion matrix, precision and recall.',
    ur: 'Kya model waqai acha hai? Train/test split, overfitting, confusion matrix, precision aur recall.',
  },
  diagram: 'evaluation',
  takeaways: [
    {
      en: 'Judge a model on **test data** it never saw during training.',
      ur: 'Model ko us **test data** par parkhein jo us ne training mein kabhi nahi dekha.',
    },
    {
      en: '**Underfitting**: too simple, both errors high. **Overfitting**: too flexible, train error low but test error high.',
      ur: '**Underfitting**: bohat saada, dono errors zyada. **Overfitting**: bohat lachakdaar, train error kam magar test error zyada.',
    },
    { en: 'A **confusion matrix** counts TP, FP, TN and FN.', ur: '**Confusion matrix** TP, FP, TN aur FN ginta hai.' },
    {
      en: '**Precision**: of the alerts raised, how many were right. **Recall**: of the real cases, how many were caught.',
      ur: '**Precision**: jo alerts diye un mein kitne sahi. **Recall**: asal cases mein se kitne pakre.',
    },
    {
      en: 'Moving the threshold trades precision for recall; pick based on which mistake costs more.',
      ur: 'Hadd khiskane se precision aur recall ka sauda hota hai; faisla is par karein ke kaun si ghalti zyada mehngi hai.',
    },
  ],
  lessons: [
    {
      variant: 'split',
      title: { en: 'Train / test split', ur: 'Train / test split' },
      summary: { en: 'Hold some data back so you can grade the model honestly.', ur: 'Kuch data alag rakhein taake model ko imaandari se grade kar sakein.' },
      why: {
        en: 'If students see the exact board paper in advance, their marks say nothing about what they learned. Testing a model on its training data is the same leak.',
        ur: 'Agar students board ka paper pehle hi dekh lein to un ke marks yeh nahi batate ke unhon ne kya seekha. Model ko training data par test karna bhi yahi leak hai.',
      },
      intro: [
        {
          en: 'A model always looks good on the data it learned from. The real question is how it does on **new** data.',
          ur: 'Model us data par hamesha acha lagta hai jis se us ne seekha. Asal sawal yeh hai ke **naye** data par kaisa karta hai.',
        },
        {
          en: 'So before training we shuffle and set aside a **test set** (often 20–30%). The model trains on the rest, and the test set is used once, at the end, as a fair exam.',
          ur: 'Is liye training se pehle hum data shuffle kar ke ek **test set** (aksar 20–30%) alag rakh dete hain. Model baqi par train hota hai, aur test set aakhir mein ek dafa, imaandar imtihan ki tarah use hota hai.',
        },
      ],
      steps: [
        { en: 'All 26 students: study hours against marks.', ur: 'Saare 26 students: parhai ke ghantay aur marks.' },
        {
          en: 'Shuffle and hold back a quarter as the **test set** (hollow orange). The model is not allowed to see them.',
          ur: 'Shuffle kar ke ek chauthai ko **test set** (khaali orange) ke tor par alag rakhein. Model inhein nahi dekh sakta.',
        },
        { en: 'Fit the line using the **training** students only.', ur: 'Line sirf **training** students se fit karein.' },
        {
          en: 'Training error: how far the line is from the students it learned from.',
          ur: 'Training error: line un students se kitni door hai jin se us ne seekha.',
        },
        {
          en: '**Test error**: how far it is from students it has never seen. This is the number to report.',
          ur: '**Test error**: line un students se kitni door hai jo us ne kabhi nahi dekhe. Report yahi number karna hai.',
        },
      ],
      question: {
        q: { en: 'Why do we keep a separate **test set**?', ur: 'Hum alag **test set** kyun rakhte hain?' },
        options: [
          { en: 'To make training faster', ur: 'Training tez karne ke liye' },
          { en: 'To estimate how the model will do on new, unseen data', ur: 'Andaza lagane ke liye ke model naye, an-dekhe data par kaisa karega' },
          { en: 'Because the model needs less data', ur: 'Kyunke model ko kam data chahiye' },
          { en: 'To remove outliers', ur: 'Outliers hatane ke liye' },
        ],
        answer: 1,
        why: {
          en: 'Training error is optimistic because the model has seen those points. Unseen test data gives an honest estimate.',
          ur: 'Training error khush-fehmi wala hota hai kyunke model ne woh points dekhe hain. An-dekha test data imaandar andaza deta hai.',
        },
      },
      code: [
        {
          s: [0, 1],
          c: 'import numpy as np\nfrom sklearn.model_selection import train_test_split\n\nX_tr, X_te, y_tr, y_te = train_test_split(hours, marks, test_size=0.25, random_state=3)',
        },
        { s: [2], c: '\nm, b = np.polyfit(X_tr, y_tr, deg=1)     # fit on training data only' },
        {
          s: [3, 4],
          c: '\nmse = lambda X, y: np.mean((y - (m * X + b)) ** 2)\nprint("train MSE", mse(X_tr, y_tr))\nprint("test  MSE", mse(X_te, y_te))        # the honest number',
        },
      ],
      meta: {
        names: [
          { en: 'All data', ur: 'Saara data' },
          { en: 'Split', ur: 'Split' },
          { en: 'Fit on train', ur: 'Train par fit' },
          { en: 'Train error', ur: 'Train error' },
          { en: 'Test error', ur: 'Test error' },
        ],
        tags: [C, T, T, T, R],
        learn: [
          { en: 'Why training error is optimistic', ur: 'Training error khush-fehmi kyun' },
          { en: 'How to split data', ur: 'Data kaise split karein' },
          { en: 'Report the test error', ur: 'Test error report karein' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          1: {
            en: 'Fix the random seed (random_state) so your split, and your results, can be repeated.',
            ur: 'Random seed (random_state) fix karein taake split aur natijay dohraaye ja sakein.',
          },
          4: {
            en: 'Never tune settings on the test set. Use a separate validation set (or cross-validation) for that.',
            ur: 'Settings kabhi test set par tune na karein. Us ke liye alag validation set (ya cross-validation) use karein.',
          },
        },
      },
    },
    {
      variant: 'fit',
      title: { en: 'Underfitting vs overfitting', ur: 'Underfitting vs overfitting' },
      summary: {
        en: 'Too simple misses the pattern, too flexible memorises the noise.',
        ur: 'Bohat saada pattern miss karta hai, bohat lachakdaar noise ratt leta hai.',
      },
      why: {
        en: 'A smog forecast that memorises last winter’s exact readings will fail this winter. Forecasters want the pattern (cold, still air brings smog), not the noise.',
        ur: 'Jo smog forecast pichli sardiyon ki exact readings ratt le woh is sardi fail hoga. Forecasters ko pattern chahiye (thandi, ruki hawa smog laati hai), noise nahi.',
      },
      intro: [
        {
          en: 'Here we predict AQI from temperature with a **polynomial** curve. The **degree** sets how bendy the curve can be: degree 0 is a flat line, degree 9 can wiggle a lot.',
          ur: 'Yahan hum darja hararat se AQI ek **polynomial** curve se predict karte hain. **Degree** batati hai curve kitna mur sakta hai: degree 0 flat line hai, degree 9 bohat lehra sakta hai.',
        },
        {
          en: '**Underfitting**: the model is too simple, so both training and test error are high. **Overfitting**: it is so flexible it bends through the training points, so training error is tiny but test error explodes.',
          ur: '**Underfitting**: model bohat saada hai, is liye training aur test dono error zyada. **Overfitting**: yeh itna lachakdaar hai ke training points se guzarne ke liye mur jaata hai, is liye training error bohat kam magar test error phat jaata hai.',
        },
      ],
      steps: [
        {
          en: 'Air quality against temperature, split into training (filled) and test (hollow) days.',
          ur: 'Darja hararat ke muqablay mein hawa ka maiyaar, training (bhare) aur test (khaali) dinon mein bata hua.',
        },
        {
          en: 'Degree 0: a flat line at the average. It ignores temperature completely. **Underfitting**.',
          ur: 'Degree 0: average par flat line. Yeh darja hararat ko bilkul ignore karti hai. **Underfitting**.',
        },
        {
          en: 'Degree 2: a gentle curve that follows the trend. Both errors are low and close together.',
          ur: 'Degree 2: halka sa curve jo trend ke saath chalta hai. Dono errors kam aur ek doosre ke qareeb.',
        },
        {
          en: 'Degree 9: the curve twists to pass near every training day. Training error drops, test error shoots up. **Overfitting**.',
          ur: 'Degree 9: curve har training din ke qareeb se guzarne ke liye bal khaata hai. Training error girta hai, test error upar jaata hai. **Overfitting**.',
        },
        {
          en: 'Plot both errors against degree. Training error only falls; test error is U-shaped. The bottom of the U is the sweet spot.',
          ur: 'Dono errors ko degree ke muqablay plot karein. Training error sirf girta hai; test error U shakal ka hai. U ki tah behtareen jagah hai.',
        },
      ],
      question: {
        q: {
          en: 'Training error is tiny but test error is huge. The model is probably…',
          ur: 'Training error bohat kam magar test error bohat zyada hai. Model shayad…',
        },
        options: [
          { en: 'Underfitting', ur: 'Underfit kar raha hai' },
          { en: 'Overfitting', ur: 'Overfit kar raha hai' },
          { en: 'Perfect', ur: 'Perfect hai' },
          { en: 'Using too little data for testing, nothing else', ur: 'Sirf test ke liye kam data, aur kuch nahi' },
        ],
        answer: 1,
        why: {
          en: 'A big gap between training and test error is the classic sign of overfitting: it memorised the training data.',
          ur: 'Training aur test error mein bara farq overfitting ki pehchaan hai: model ne training data ratt liya.',
        },
      },
      code: [
        { s: [0], c: 'import numpy as np\n# temp_tr, aqi_tr = training days; temp_te, aqi_te = test days' },
        {
          s: [1, 2, 3, 4],
          c: '\nfor degree in range(0, 10):\n    coefs = np.polyfit(temp_tr, aqi_tr, deg=degree)\n    train_mse = np.mean((np.polyval(coefs, temp_tr) - aqi_tr) ** 2)\n    test_mse = np.mean((np.polyval(coefs, temp_te) - aqi_te) ** 2)\n    print(degree, round(train_mse), round(test_mse))',
        },
      ],
      meta: {
        names: [
          { en: 'Data', ur: 'Data' },
          { en: 'Too simple', ur: 'Bohat saada' },
          { en: 'Just right', ur: 'Theek theek' },
          { en: 'Too wiggly', ur: 'Bohat lehrata' },
          { en: 'Error curves', ur: 'Error curves' },
        ],
        tags: [C, PR, S, PR, R],
        learn: [
          { en: 'Spot underfitting', ur: 'Underfitting pehchanna' },
          { en: 'Spot overfitting', ur: 'Overfitting pehchanna' },
          { en: 'Read train vs test error curves', ur: 'Train vs test error curves parhna' },
        ],
        learnAt: [1, 3, 4],
        tips: {
          3: {
            en: 'More data, simpler models and regularisation (penalising big coefficients) all fight overfitting.',
            ur: 'Zyada data, saada models aur regularisation (baray coefficients par saza) sab overfitting se larte hain.',
          },
        },
      },
    },
    {
      variant: 'confusion',
      title: { en: 'The confusion matrix', ur: 'Confusion matrix' },
      summary: { en: 'Four kinds of right and wrong for a yes/no model.', ur: 'Haan/na model ke sahi aur ghalat ki chaar qismein.' },
      why: {
        en: 'A city that issues smog alerts can be wrong in two very different ways: a false alarm closes schools for nothing, a missed smog day leaves children breathing bad air. Accuracy alone hides which one happened.',
        ur: 'Jo shehar smog alert deta hai woh do bilkul mukhtalif tareeqon se ghalat ho sakta hai: ghalat alarm bila wajah school band karwata hai, miss hua smog din bachon ko kharab hawa mein saans lene deta hai. Sirf accuracy yeh chhupa deti hai ke kaun si ghalti hui.',
      },
      intro: [
        {
          en: 'Our toy rule: **raise a smog alert when the temperature is below a threshold** (cold, still air traps smoke). The truth: a day is a real smog day if AQI is above 200.',
          ur: 'Hamara saada usool: **jab darja hararat ek hadd se kam ho to smog alert do** (thandi, ruki hawa dhuan rok leti hai). Sach: din asal smog din hai agar AQI 200 se zyada ho.',
        },
        {
          en: 'Every day lands in one of four boxes: **TP** (alert, and it was smoggy), **FP** (false alarm), **TN** (no alert, clear day) and **FN** (missed smog day). Together they form the **confusion matrix**.',
          ur: 'Har din chaar khaanon mein se ek mein jaata hai: **TP** (alert diya aur smog thi), **FP** (ghalat alarm), **TN** (alert nahi, saaf din) aur **FN** (smog din miss). Mil kar yeh **confusion matrix** banate hain.',
        },
      ],
      steps: [
        {
          en: 'Each dot is a month: temperature across, AQI up. Above the dashed line (AQI 200) is a real smog day.',
          ur: 'Har dot ek mahina hai: darja hararat left-right, AQI upar. Dashed line (AQI 200) ke upar asal smog din hai.',
        },
        {
          en: 'Our rule raises an alert for everything left of the orange line (colder than the threshold).',
          ur: 'Hamara usool orange line ke baayen (hadd se thanda) har din par alert deta hai.',
        },
        {
          en: 'Now colour each day by outcome. Top-left TP, top-right FN, bottom-left FP, bottom-right TN.',
          ur: 'Ab har din ko natije ke hisaab se rang dein. Upar-baayen TP, upar-daayen FN, neeche-baayen FP, neeche-daayen TN.',
        },
        { en: 'Count them into a 2 × 2 table: the **confusion matrix**.', ur: 'Inhein 2 × 2 table mein ginein: **confusion matrix**.' },
        {
          en: '**Accuracy** = (TP + TN) ÷ all days. Useful, but it treats a false alarm and a missed smog day as equally bad.',
          ur: '**Accuracy** = (TP + TN) ÷ saare din. Mufeed hai, magar yeh ghalat alarm aur miss hue smog din ko barabar bura samajhti hai.',
        },
      ],
      question: {
        q: { en: 'The model says “no alert” but it was a smog day. That is a…', ur: 'Model “alert nahi” kehta hai magar din smog wala tha. Yeh hai…' },
        options: [
          { en: 'True positive', ur: 'True positive' },
          { en: 'False positive', ur: 'False positive' },
          { en: 'True negative', ur: 'True negative' },
          { en: 'False negative', ur: 'False negative' },
        ],
        answer: 3,
        why: {
          en: 'The model said negative (no alert) and was wrong: a false negative, the missed smog day.',
          ur: 'Model ne negative (alert nahi) kaha aur ghalat tha: false negative, yaani miss hua smog din.',
        },
        wrong: {
          1: { en: 'A false positive is the opposite: an alert on a clear day.', ur: 'False positive ulta hai: saaf din par alert.' },
        },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\n\nsmog = (aqi > 200).astype(int)           # the truth\nalert = (temp < 22).astype(int)          # our rule' },
        {
          s: [2, 3],
          c: '\nfrom sklearn.metrics import confusion_matrix\ntn, fp, fn, tp = confusion_matrix(smog, alert).ravel()\nprint("TP", tp, "FP", fp, "TN", tn, "FN", fn)',
        },
        { s: [4], c: '\naccuracy = (tp + tn) / len(smog)' },
      ],
      meta: {
        names: [
          { en: 'Days', ur: 'Din' },
          { en: 'The rule', ur: 'Usool' },
          { en: 'Four outcomes', ur: 'Chaar natijay' },
          { en: 'The matrix', ur: 'Matrix' },
          { en: 'Accuracy', ur: 'Accuracy' },
        ],
        tags: [C, T, T, T, R],
        learn: [
          { en: 'TP, FP, TN and FN', ur: 'TP, FP, TN aur FN' },
          { en: 'Build a confusion matrix', ur: 'Confusion matrix banana' },
          { en: 'Accuracy from the matrix', ur: 'Matrix se accuracy' },
        ],
        learnAt: [2, 3, 4],
        tips: {
          2: {
            en: '“Positive” just means the class we are looking for (smog), not that it is good news.',
            ur: '“Positive” ka matlab sirf woh class hai jo hum dhoond rahe hain (smog), achi khabar nahi.',
          },
        },
      },
    },
    {
      variant: 'precision',
      title: { en: 'Precision and recall', ur: 'Precision aur recall' },
      summary: {
        en: 'Trust your alerts, or catch every case? Usually you trade one for the other.',
        ur: 'Apne alerts par bharosa, ya har case pakarna? Aam tor par ek ke badle doosra.',
      },
      why: {
        en: 'A TB screening camp wants **high recall** (miss nobody, a follow-up test is cheap). A bank’s fraud blocker wants **high precision** (every false block angers a real customer).',
        ur: 'TB screening camp **zyada recall** chahta hai (koi miss na ho, agla test sasta hai). Bank ka fraud blocker **zyada precision** chahta hai (har ghalat block asal customer ko naraz karta hai).',
      },
      intro: [
        {
          en: '**Precision** = TP ÷ (TP + FP): when we raise an alert, how often is it right? **Recall** = TP ÷ (TP + FN): of all real smog days, how many did we catch?',
          ur: '**Precision** = TP ÷ (TP + FP): jab hum alert dete hain to kitni dafa sahi hota hai? **Recall** = TP ÷ (TP + FN): saare asal smog dinon mein se kitne pakre?',
        },
        {
          en: 'Moving the threshold trades one for the other. **F1** combines them into one number when you need a single score.',
          ur: 'Hadd khiskane se ek ke badle doosra milta hai. Jab ek hi score chahiye to **F1** dono ko ek number mein mila deta hai.',
        },
      ],
      steps: [
        {
          en: '**Precision** looks only at the days we raised an alert (left of the line): how many were truly smoggy?',
          ur: '**Precision** sirf un dinon ko dekhta hai jin par alert diya (line ke baayen): un mein kitne waqai smog wale thay?',
        },
        {
          en: '**Recall** looks only at the real smog days (above the dashed line): how many did we catch?',
          ur: '**Recall** sirf asal smog dinon ko dekhta hai (dashed line ke upar): un mein se kitne pakre?',
        },
        {
          en: 'Slide the threshold up: more alerts, recall rises, but false alarms creep in and precision falls.',
          ur: 'Hadd upar khiskayein: zyada alerts, recall barhta hai, magar ghalat alarm aane lagte hain aur precision girta hai.',
        },
        {
          en: 'Every threshold gives one point on the **precision–recall curve**. You choose where to sit on it.',
          ur: 'Har hadd **precision–recall curve** par ek point deti hai. Us par kahan baithna hai yeh aap chunte hain.',
        },
        {
          en: '**F1** balances both. For a health alert, many teams accept lower precision to get higher recall.',
          ur: '**F1** dono ka tawazun hai. Sehat ke alert mein bohat si teams zyada recall ke liye kam precision qabool karti hain.',
        },
      ],
      question: {
        q: {
          en: 'A model raises 10 alerts; 8 were real smog days. What is its **precision**?',
          ur: 'Model 10 alerts deta hai; 8 asal smog din thay. Is ka **precision** kya hai?',
        },
        options: [
          { en: '0.2', ur: '0.2' },
          { en: '0.8', ur: '0.8' },
          { en: '10', ur: '10' },
          { en: 'Cannot tell without recall', ur: 'Recall ke baghair nahi bata sakte' },
        ],
        answer: 1,
        why: { en: 'Precision = TP ÷ (TP + FP) = 8 ÷ 10 = 0.8.', ur: 'Precision = TP ÷ (TP + FP) = 8 ÷ 10 = 0.8.' },
      },
      code: [
        {
          s: [0, 1],
          c: 'from sklearn.metrics import precision_score, recall_score, f1_score\n\nalert = (temp < 24).astype(int)\nprint("precision", precision_score(smog, alert))\nprint("recall   ", recall_score(smog, alert))',
        },
        {
          s: [2, 3],
          c: '\nfor threshold in range(12, 34, 2):\n    a = (temp < threshold).astype(int)\n    print(threshold, precision_score(smog, a, zero_division=0), recall_score(smog, a))',
        },
        { s: [4], c: '\nprint("F1", f1_score(smog, alert))' },
      ],
      meta: {
        names: [
          { en: 'Precision', ur: 'Precision' },
          { en: 'Recall', ur: 'Recall' },
          { en: 'The trade-off', ur: 'Sauda' },
          { en: 'PR curve', ur: 'PR curve' },
          { en: 'F1 and choice', ur: 'F1 aur faisla' },
        ],
        tags: [C, C, PR, T, S],
        learn: [
          { en: 'What precision measures', ur: 'Precision kya naapta hai' },
          { en: 'What recall measures', ur: 'Recall kya naapta hai' },
          { en: 'The threshold trade-off', ur: 'Hadd ka sauda' },
        ],
        learnAt: [0, 1, 3],
        tips: {
          2: {
            en: 'With only 24 months of data a single day moves these numbers a lot. Real systems use years of daily readings.',
            ur: 'Sirf 24 mahinon ke data mein ek din in numbers ko bohat hila deta hai. Asal systems saalon ki rozana readings use karte hain.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: {
        en: 'Which error should you report as the model’s real performance?',
        ur: 'Model ki asal karkardagi ke tor par kaun sa error report karna chahiye?',
      },
      options: [
        { en: 'Training error', ur: 'Training error' },
        { en: 'Test error on held-out data', ur: 'Alag rakhe data par test error' },
        { en: 'The smallest error you saw', ur: 'Sab se chhota error jo dekha' },
        { en: 'The error at epoch 1', ur: 'Epoch 1 ka error' },
      ],
      answer: 1,
      why: {
        en: 'Only unseen data shows how the model will do in the real world.',
        ur: 'Sirf an-dekha data dikhata hai ke model asal duniya mein kaisa karega.',
      },
    },
    {
      q: { en: 'Both training and test error are high. What is the likely problem?', ur: 'Training aur test dono error zyada hain. Masla kya ho sakta hai?' },
      options: [
        { en: 'Overfitting', ur: 'Overfitting' },
        { en: 'Underfitting', ur: 'Underfitting' },
        { en: 'Data leakage', ur: 'Data leakage' },
        { en: 'Nothing, that is normal', ur: 'Kuch nahi, yeh aam baat hai' },
      ],
      answer: 1,
      why: {
        en: 'If the model cannot even fit the training data, it is too simple: underfitting.',
        ur: 'Agar model training data bhi fit nahi kar sakta to woh bohat saada hai: underfitting.',
      },
    },
    {
      q: { en: 'TP = 6, FP = 2, TN = 14, FN = 2. What is the accuracy?', ur: 'TP = 6, FP = 2, TN = 14, FN = 2. Accuracy kya hai?' },
      options: [
        { en: '0.6', ur: '0.6' },
        { en: '0.75', ur: '0.75' },
        { en: '0.83', ur: '0.83' },
        { en: '0.9', ur: '0.9' },
      ],
      answer: 2,
      why: { en: '(6 + 14) ÷ 24 = 20 ÷ 24 ≈ 0.83.', ur: '(6 + 14) ÷ 24 = 20 ÷ 24 ≈ 0.83.' },
    },
    {
      q: { en: 'Same numbers: TP = 6, FN = 2. What is the recall?', ur: 'Wahi numbers: TP = 6, FN = 2. Recall kya hai?' },
      options: [
        { en: '0.25', ur: '0.25' },
        { en: '0.5', ur: '0.5' },
        { en: '0.75', ur: '0.75' },
        { en: '1', ur: '1' },
      ],
      answer: 2,
      why: { en: 'Recall = TP ÷ (TP + FN) = 6 ÷ 8 = 0.75.', ur: 'Recall = TP ÷ (TP + FN) = 6 ÷ 8 = 0.75.' },
    },
    {
      q: {
        en: 'Only 5% of days are smog days. A model that always says “no smog” has 95% accuracy. Why is it useless?',
        ur: 'Sirf 5% din smog wale hain. Jo model hamesha “smog nahi” kahe us ki accuracy 95% hai. Yeh bekaar kyun hai?',
      },
      options: [
        { en: 'Its recall is 0: it never catches a smog day', ur: 'Is ka recall 0 hai: yeh kabhi smog din nahi pakarta' },
        { en: '95% is too low', ur: '95% bohat kam hai' },
        { en: 'Its precision is 1', ur: 'Is ka precision 1 hai' },
        { en: 'It is not useless', ur: 'Yeh bekaar nahi' },
      ],
      answer: 0,
      why: {
        en: 'With rare positives, accuracy can look great while recall is zero. That is the accuracy paradox.',
        ur: 'Jab positives kam hon to accuracy zabardast lag sakti hai jab ke recall zero ho. Isay accuracy paradox kehte hain.',
      },
    },
  ],
};
