// Common Mistakes for chapters 7 to 15. Each one carries a small data-driven
// demo (code + before/after bars + a note) drawn by GenericDemo in src/challenges/Mistakes.jsx.
const m = (id, title, what, fix, demo) => ({ id, title, what, fix, demo });
const note = (en, ur) => ({ en, ur });

export const MISTAKES_V5 = {
  'python-r': [
    m(
      'loop-rows',
      { en: 'Looping over DataFrame rows', ur: 'DataFrame ki rows par loop' },
      {
        en: '`for i, row in df.iterrows()` runs Python code once per row: on a million rows it takes minutes.',
        ur: '`for i, row in df.iterrows()` har row par ek dafa Python chalata hai: das lakh rows par minute lagte hain.',
      },
      {
        en: 'Use column operations: `df["total"] = df["price"] * df["qty"]`.',
        ur: 'Column operations istemaal karein: `df["total"] = df["price"] * df["qty"]`.',
      },
      {
        code: { bad: 'for i, row in df.iterrows():\n    df.loc[i, "total"] = row.price * row.qty', good: 'df["total"] = df["price"] * df["qty"]' },
        bars: { bad: [['1M rows, iterrows (s)', 95]], good: [['1M rows, vectorised (s)', 0.01]] },
        max: 100,
        note: { bad: note('About a minute and a half.', 'Taqreeban dedh minute.'), good: note('About 10 milliseconds.', 'Taqreeban 10 milliseconds.') },
      }
    ),
    m(
      'r-index-1',
      { en: 'Forgetting that R counts from 1', ur: 'Bhool jaana ke R 1 se ginta hai' },
      {
        en: 'Python’s `x[0]` is the first item; in R `x[0]` returns an empty vector and `x[1]` is the first item.',
        ur: 'Python ka `x[0]` pehla item hai; R mein `x[0]` khaali vector deta hai aur `x[1]` pehla item hai.',
      },
      {
        en: 'Python: 0-based, end excluded (`x[0:3]` = 3 items). R: 1-based, end included (`x[1:3]` = 3 items).',
        ur: 'Python: 0 se, aakhir shamil nahi (`x[0:3]` = 3 items). R: 1 se, aakhir shamil (`x[1:3]` = 3 items).',
      },
      {
        code: { bad: 'x <- c(72, 88, 45)\nx[0]        # numeric(0)', good: 'x <- c(72, 88, 45)\nx[1]        # 72' },
        bars: { bad: [['items returned', 0]], good: [['items returned', 1]] },
        max: 1,
        note: {
          bad: note('An empty result, and no error to warn you.', 'Khaali nateeja, aur koi error warning nahi.'),
          good: note('The first mark, as intended.', 'Pehla mark, jaise chaha.'),
        },
      }
    ),
    m(
      'chained-assign',
      { en: 'Editing a copy in pandas', ur: 'pandas mein copy ko badalna' },
      {
        en: '`df[df.city == "Lahore"]["rent"] = 0` changes a temporary copy; the original table is untouched (pandas warns with SettingWithCopyWarning).',
        ur: '`df[df.city == "Lahore"]["rent"] = 0` ek aarzi copy badalta hai; asal table wahi rehta hai (pandas SettingWithCopyWarning deta hai).',
      },
      { en: 'Select and assign in one step with `.loc[rows, column]`.', ur: 'Ek qadam mein `.loc[rows, column]` se chunein aur assign karein.' },
      {
        code: { bad: 'df[df.city == "Lahore"]["rent"] = 0', good: 'df.loc[df.city == "Lahore", "rent"] = 0' },
        bars: { bad: [['Lahore rows changed', 0]], good: [['Lahore rows changed', 6]] },
        max: 6,
        note: { bad: note('Nothing changed in df.', 'df mein kuch nahi badla.'), good: note('All 6 Lahore rows updated.', 'Lahore ki tamaam 6 rows update.') },
      }
    ),
  ],
  'data-prep': [
    m(
      'fill-before-split',
      { en: 'Scaling before the train/test split', ur: 'Train/test split se pehle scaling' },
      {
        en: 'Fitting the scaler (or imputer) on all rows lets test-set statistics leak into training, so test scores look better than reality.',
        ur: 'Scaler (ya imputer) ko tamaam rows par fit karna test set ki statistics training mein leak karta hai, to test scores haqeeqat se behtar lagte hain.',
      },
      {
        en: 'Split first, then `fit` on train and only `transform` the test set (a Pipeline does this for you).',
        ur: 'Pehle split, phir train par `fit` aur test par sirf `transform` (Pipeline yeh khud karta hai).',
      },
      {
        code: {
          bad: 'X = StandardScaler().fit_transform(X)\nX_tr, X_te = train_test_split(X)',
          good: 'X_tr, X_te = train_test_split(X)\nsc = StandardScaler().fit(X_tr)\nX_tr, X_te = sc.transform(X_tr), sc.transform(X_te)',
        },
        bars: {
          bad: [
            ['reported test accuracy', 0.91],
            ['real accuracy later', 0.84],
          ],
          good: [
            ['reported test accuracy', 0.85],
            ['real accuracy later', 0.84],
          ],
        },
        max: 1,
        fmt: 'pct',
        note: {
          bad: note('An optimistic number that will not hold.', 'Khush-fehm number jo qaim nahi rahega.'),
          good: note('The test score predicts real use.', 'Test score asal istemaal ki sahi peshgoi.'),
        },
      }
    ),
    m(
      'drop-all-na',
      { en: 'Dropping every row with any gap', ur: 'Har adhoori row gira dena' },
      {
        en: '`df.dropna()` removes a row if any column is missing. With 10 columns each 5% missing, about 40% of rows vanish.',
        ur: '`df.dropna()` row hata deta hai agar koi bhi column missing ho. 10 columns, har ek 5% missing, to taqreeban 40% rows ghaib.',
      },
      {
        en: 'Look at where data is missing; drop only rows missing what you need, or impute.',
        ur: 'Dekhein data kahan missing hai; sirf woh rows giraayein jin mein zaroori cheez missing ho, ya impute karein.',
      },
      {
        code: { bad: 'df = df.dropna()', good: 'df = df.dropna(subset=["marks"])\ndf["attendance"] = df["attendance"].fillna(df["attendance"].median())' },
        bars: { bad: [['rows kept of 1,000', 599]], good: [['rows kept of 1,000', 950]] },
        max: 1000,
        note: {
          bad: note('1 − 0.95¹⁰ ≈ 40% of rows lost.', '1 − 0.95¹⁰ ≈ 40% rows gayin.'),
          good: note('Only rows without the target are dropped.', 'Sirf target ke baghair rows giri.'),
        },
      }
    ),
    m(
      'id-as-feature',
      { en: 'Using an ID as a feature', ur: 'ID ko feature banana' },
      {
        en: 'Roll numbers, phone numbers and order ids are labels, not quantities. A model will happily find fake patterns in them.',
        ur: 'Roll numbers, phone numbers aur order ids labels hain, miqdaar nahi. Model un mein khushi se jhoote patterns dhoond leta hai.',
      },
      {
        en: 'Drop identifiers before training, or one-hot them only if the category truly matters.',
        ur: 'Training se pehle identifiers hata dein, ya sirf tab one-hot karein jab category waqai aham ho.',
      },
      {
        bars: {
          bad: [
            ['train accuracy', 1.0],
            ['test accuracy', 0.55],
          ],
          good: [
            ['train accuracy', 0.86],
            ['test accuracy', 0.83],
          ],
        },
        max: 1,
        fmt: 'pct',
        note: {
          bad: note('A deep tree memorised roll numbers.', 'Gehre tree ne roll numbers rat liye.'),
          good: note('Without the id, train and test agree.', 'ID ke baghair train aur test mutafiq.'),
        },
      }
    ),
  ],
  statistics: [
    m(
      'mean-skewed',
      { en: 'Reporting the mean of skewed data', ur: 'Tirchhay data ka mean batana' },
      {
        en: 'A few very high incomes pull the mean far above what a typical household earns.',
        ur: 'Chand bohat zyada aamdaniyan mean ko aam ghar ki kamai se bohat upar kheench leti hain.',
      },
      { en: 'Report the median (and maybe quartiles) for skewed data.', ur: 'Tirchhay data ke liye median (aur shayad quartiles) batayein.' },
      {
        bars: { bad: [['mean income (k)', 73]], good: [['median income (k)', 61]] },
        max: 100,
        note: {
          bad: note('The “average” household earns less than this.', '“Average” ghar is se kam kamata hai.'),
          good: note('Half earn less, half earn more.', 'Aadhe kam, aadhe zyada kamate hain.'),
        },
      }
    ),
    m(
      'corr-cause',
      { en: 'Treating correlation as cause', ur: 'Correlation ko sabab samajhna' },
      {
        en: 'Ice-cream sales and drowning both rise in summer (r ≈ 0.9). Ice cream does not cause drowning; heat drives both.',
        ur: 'Garmi mein ice-cream ki sales aur doobne ke waqiat dono barhte hain (r ≈ 0.9). Ice cream doobne ka sabab nahi; garmi dono ko chalati hai.',
      },
      {
        en: 'Look for a confounder; only an experiment or careful causal method can show cause.',
        ur: 'Confounder dhoondein; sirf tajurba ya ehtiyaat wala causal tareeqa sabab dikha sakta hai.',
      },
      {
        bars: { bad: [['correlation, all months', 0.9]], good: [['correlation within summer', 0.05]] },
        max: 1,
        note: {
          bad: note('Strong, but misleading.', 'Mazboot, magar gumraah kun.'),
          good: note('Hold temperature fixed and it disappears.', 'Temperature barabar rakhein to ghaib.'),
        },
      }
    ),
    m(
      'p-not-effect',
      { en: 'Reading p as the size of the effect', ur: 'p ko asar ka size samajhna' },
      {
        en: 'With 1,000,000 students, a 0.1-mark difference gives p < 0.001. Significant does not mean important.',
        ur: '10 lakh students ke saath 0.1 mark ka farq p < 0.001 deta hai. Significant ka matlab aham nahi.',
      },
      { en: 'Always report the effect size with a confidence interval next to p.', ur: 'Hamesha p ke saath effect size aur confidence interval batayein.' },
      {
        bars: { bad: [['p-value', 0.0005]], good: [['difference in marks', 0.1]] },
        max: 1,
        note: {
          bad: note('“Highly significant!”', '“Bohat significant!”'),
          good: note('A tenth of a mark: nobody would notice.', 'Mark ka daswaan hissa: kisi ko pata bhi na chale.'),
        },
      }
    ),
  ],
  'machine-learning': [
    m(
      'unpruned-tree',
      { en: 'Leaving a tree unlimited', ur: 'Tree ko be-had chhorna' },
      {
        en: 'The default decision tree grows until every leaf is pure: 100% on train, much worse on test.',
        ur: 'Default decision tree tab tak barhta hai jab tak har patta khaalis na ho: train par 100%, test par kahin bura.',
      },
      {
        en: 'Set max_depth or min_samples_leaf with cross-validation, or use a random forest.',
        ur: 'max_depth ya min_samples_leaf cross-validation se set karein, ya random forest istemaal karein.',
      },
      {
        code: { bad: 'DecisionTreeClassifier()', good: 'DecisionTreeClassifier(max_depth=3)' },
        bars: {
          bad: [
            ['train', 1.0],
            ['test', 0.77],
          ],
          good: [
            ['train', 0.84],
            ['test', 0.83],
          ],
        },
        max: 1,
        fmt: 'pct',
        note: { bad: note('Memorised the noise.', 'Shor rat liya.'), good: note('Smaller gap, better on new data.', 'Kam farq, naye data par behtar.') },
      }
    ),
    m(
      'unscaled-ridge',
      { en: 'Regularising unscaled features', ur: 'Be-scale features ko regularise karna' },
      {
        en: 'Ridge and lasso punish big weights. A feature in small units (rupees) needs a small weight and escapes; one in big units gets crushed.',
        ur: 'Ridge aur lasso bare weights ki saza dete hain. Chhoti units (rupay) wale feature ko chhota weight chahiye aur bach jaata hai; bari units wala kuchla jaata hai.',
      },
      { en: 'Standardise features before ridge, lasso, KNN, SVM or PCA.', ur: 'Ridge, lasso, KNN, SVM ya PCA se pehle features standardise karein.' },
      {
        bars: {
          bad: [
            ['size weight kept', 0.2],
            ['noise weight kept', 0.9],
          ],
          good: [
            ['size weight kept', 0.95],
            ['noise weight kept', 0.0],
          ],
        },
        max: 1,
        fmt: 'pct',
        note: {
          bad: note('The penalty hit the wrong feature.', 'Saza ghalat feature ko mili.'),
          good: note('After scaling, lasso removes the noise.', 'Scaling ke baad lasso shor hataata hai.'),
        },
      }
    ),
    m(
      'pca-unscaled',
      { en: 'PCA on raw units', ur: 'Kachchi units par PCA' },
      {
        en: 'PCA finds directions of largest variance. If income is in rupees and age in years, PC1 is just “income”.',
        ur: 'PCA sab se zyada variance ki simtein dhoondta hai. Agar aamdani rupay mein aur umar saalon mein ho to PC1 sirf “aamdani” hai.',
      },
      { en: 'Use `scale = TRUE` in R or StandardScaler before PCA in Python.', ur: 'R mein `scale = TRUE` ya Python mein PCA se pehle StandardScaler.' },
      {
        bars: {
          bad: [
            ['PC1 share: income', 0.99],
            ['PC1 share: age', 0.01],
          ],
          good: [
            ['PC1 share: income', 0.55],
            ['PC1 share: age', 0.45],
          ],
        },
        max: 1,
        fmt: 'pct',
        note: {
          bad: note('One column took over.', 'Ek column ne qabza kar liya.'),
          good: note('Both features contribute.', 'Dono features hissa daalte hain.'),
        },
      }
    ),
  ],
  'deep-learning': [
    m(
      'no-val-curve',
      { en: 'Training for a fixed huge number of epochs', ur: 'Tay shuda bohat zyada epochs tak training' },
      {
        en: 'Validation loss starts rising long before training ends: the final model is overfitted.',
        ur: 'Training khatam hone se kaafi pehle validation loss barhne lagta hai: aakhri model overfit hai.',
      },
      {
        en: 'Watch validation loss and use early stopping, keeping the best epoch.',
        ur: 'Validation loss dekhein aur early stopping lagayein, behtareen epoch rakhein.',
      },
      {
        code: {
          bad: 'model.fit(X, y, epochs=1500)',
          good: 'model.fit(X, y, epochs=1500, validation_split=0.2,\n          callbacks=[EarlyStopping(patience=20, restore_best_weights=True)])',
        },
        bars: { bad: [['final val loss', 1.09]], good: [['final val loss', 0.36]] },
        max: 1.2,
        note: {
          bad: note('The last epoch is far from the best.', 'Aakhri epoch behtareen se bohat door.'),
          good: note('Stopped near the lowest validation loss.', 'Sab se kam validation loss ke qareeb ruka.'),
        },
      }
    ),
    m(
      'unnormalised-pixels',
      { en: 'Feeding raw 0–255 pixels', ur: 'Kachche 0–255 pixels dena' },
      {
        en: 'Large input values make the first layer’s outputs huge, gradients explode or saturate, and training stalls.',
        ur: 'Bari input values pehli layer ke outputs bohat bare karti hain, gradients phat jaate ya saturate hote hain, aur training ruk jaati hai.',
      },
      { en: 'Divide by 255 (or standardise) before training.', ur: 'Training se pehle 255 se taqseem karein (ya standardise).' },
      {
        code: { bad: 'model.fit(X_train, y_train)', good: 'model.fit(X_train / 255.0, y_train)' },
        bars: { bad: [['accuracy after 5 epochs', 0.11]], good: [['accuracy after 5 epochs', 0.97]] },
        max: 1,
        fmt: 'pct',
        note: {
          bad: note('Stuck near random guessing (10 classes).', 'Andaaze ke qareeb phansa hua (10 classes).'),
          good: note('Learns quickly.', 'Jaldi seekhta hai.'),
        },
      }
    ),
    m(
      'dropout-at-test',
      { en: 'Leaving dropout on at prediction time', ur: 'Prediction par dropout chalu chhorna' },
      {
        en: 'Dropout should only switch neurons off while training. Left on at test time, predictions become random and worse.',
        ur: 'Dropout sirf training mein neurons band kare. Test par chalu rahe to predictions random aur buri.',
      },
      {
        en: 'Call `model.eval()` in PyTorch (Keras handles it in predict).',
        ur: 'PyTorch mein `model.eval()` chalayein (Keras predict mein khud sambhalta hai).',
      },
      {
        code: { bad: 'preds = model(X_test)          # still in train mode', good: 'model.eval()\nwith torch.no_grad():\n    preds = model(X_test)' },
        bars: { bad: [['test accuracy', 0.81]], good: [['test accuracy', 0.88]] },
        max: 1,
        fmt: 'pct',
        note: { bad: note('Different answers every run.', 'Har dafa mukhtalif jawab.'), good: note('Stable and better.', 'Mustaqil aur behtar.') },
      }
    ),
  ],
  sql: [
    m(
      'where-aggregate',
      { en: 'Putting an aggregate in WHERE', ur: 'WHERE mein aggregate likhna' },
      {
        en: '`WHERE COUNT(*) > 3` is an error: WHERE runs before groups exist.',
        ur: '`WHERE COUNT(*) > 3` error hai: WHERE groups banne se pehle chalta hai.',
      },
      { en: 'Filter groups with HAVING.', ur: 'Groups ko HAVING se filter karein.' },
      {
        code: {
          bad: 'SELECT city, COUNT(*) FROM orders\nWHERE COUNT(*) > 3 GROUP BY city;',
          good: 'SELECT city, COUNT(*) FROM orders\nGROUP BY city HAVING COUNT(*) > 3;',
        },
        bars: { bad: [['rows returned', 0]], good: [['rows returned', 2]] },
        max: 4,
        note: { bad: note('Error: misuse of aggregate.', 'Error: aggregate ka ghalat istemaal.'), good: note('Lahore and Karachi.', 'Lahore aur Karachi.') },
      }
    ),
    m(
      'null-equals',
      { en: 'Comparing with = NULL', ur: '= NULL se muqabla' },
      {
        en: 'NULL means unknown, so `marks = NULL` is never true and returns no rows.',
        ur: 'NULL ka matlab na-maloom, is liye `marks = NULL` kabhi sach nahi aur koi row nahi deta.',
      },
      { en: 'Use `IS NULL` / `IS NOT NULL`.', ur: '`IS NULL` / `IS NOT NULL` istemaal karein.' },
      {
        code: { bad: 'SELECT * FROM students WHERE marks = NULL;', good: 'SELECT * FROM students WHERE marks IS NULL;' },
        bars: { bad: [['students found', 0]], good: [['students found', 3]] },
        max: 4,
        note: { bad: note('Silently empty.', 'Khamoshi se khaali.'), good: note('The 3 students without marks.', 'Baghair marks wale 3 students.') },
      }
    ),
    m(
      'select-star',
      { en: 'SELECT * on a huge table', ur: 'Bare table par SELECT *' },
      {
        en: 'Pulling every column and row into pandas to use two columns wastes memory and network time.',
        ur: 'Do columns ke liye har column aur row pandas mein laana memory aur network ka waqt zaaya karta hai.',
      },
      {
        en: 'Select only needed columns and filter/aggregate in the database.',
        ur: 'Sirf zaroori columns chunein aur database mein hi filter/aggregate karein.',
      },
      {
        code: {
          bad: 'df = pd.read_sql("SELECT * FROM orders", con)\ndf.groupby("city").amount.sum()',
          good: 'pd.read_sql("SELECT city, SUM(amount) FROM orders GROUP BY city", con)',
        },
        bars: { bad: [['MB transferred', 850]], good: [['MB transferred', 0.01]] },
        max: 900,
        note: { bad: note('850 MB to get four numbers.', 'Chaar numbers ke liye 850 MB.'), good: note('Four rows come back.', 'Chaar rows wapas aati hain.') },
      }
    ),
  ],
  'big-data': [
    m(
      'collect-all',
      { en: 'Collecting everything to the driver', ur: 'Sab kuch driver par collect karna' },
      {
        en: '`df.collect()` or `toPandas()` on a 200 GB Spark table tries to fit it all into one machine’s memory and crashes.',
        ur: '200 GB Spark table par `df.collect()` ya `toPandas()` sab ek machine ki memory mein daalne ki koshish karta hai aur crash.',
      },
      {
        en: 'Aggregate or sample in Spark first; collect only the small result.',
        ur: 'Pehle Spark mein aggregate ya sample karein; sirf chhota nateeja collect karein.',
      },
      {
        code: { bad: 'pdf = sdf.toPandas()', good: 'pdf = sdf.groupBy("city").sum("amount").toPandas()' },
        bars: { bad: [['GB sent to one machine', 200]], good: [['GB sent to one machine', 0.001]] },
        max: 200,
        note: { bad: note('Out of memory.', 'Memory khatam.'), good: note('A few rows arrive.', 'Chand rows aati hain.') },
      }
    ),
    m(
      'many-small-files',
      { en: 'Millions of tiny files', ur: 'Lakhon chhoti files' },
      {
        en: 'Each file costs a task and metadata lookups. 1 million 10 KB files are far slower to read than 80 files of 128 MB holding the same data.',
        ur: 'Har file ek task aur metadata lookups leti hai. 10 KB ki 10 lakh files usi data wali 128 MB ki 80 files se kahin sust parhti hain.',
      },
      {
        en: 'Compact into files of about 128 MB–1 GB (e.g. `repartition` before writing).',
        ur: 'Taqreeban 128 MB–1 GB ki files mein jorein (maslan likhne se pehle `repartition`).',
      },
      {
        bars: { bad: [['read time (min)', 42]], good: [['read time (min)', 2]] },
        max: 45,
        note: {
          bad: note('Time spent opening files, not reading data.', 'Waqt files kholne mein, data parhne mein nahi.'),
          good: note('Same 10 GB, few large files.', 'Wahi 10 GB, chand bari files.'),
        },
      }
    ),
    m(
      'udf-everywhere',
      { en: 'Python UDFs for simple column maths', ur: 'Saade column hisaab ke liye Python UDFs' },
      {
        en: 'A Python UDF ships every row from the JVM to Python and back. Built-in functions run inside Spark’s optimised engine.',
        ur: 'Python UDF har row JVM se Python aur wapas bhejta hai. Built-in functions Spark ke behtar engine ke andar chalte hain.',
      },
      {
        en: 'Prefer `pyspark.sql.functions`; if you need Python, use a vectorised pandas UDF.',
        ur: '`pyspark.sql.functions` ko tarjeeh dein; Python chahiye to vectorised pandas UDF.',
      },
      {
        code: {
          bad: '@udf("double")\ndef taxed(x): return x * 1.17\nsdf.withColumn("t", taxed("amount"))',
          good: 'from pyspark.sql import functions as F\nsdf.withColumn("t", F.col("amount") * 1.17)',
        },
        bars: { bad: [['runtime (s)', 120]], good: [['runtime (s)', 9]] },
        max: 130,
        note: { bad: note('Serialisation dominates.', 'Serialisation haavi.'), good: note('Runs inside the engine.', 'Engine ke andar chalta hai.') },
      }
    ),
  ],
  visualization: [
    m(
      'rainbow-scale',
      { en: 'A rainbow colour scale for ordered values', ur: 'Tarteeb wali values ke liye rainbow rang' },
      {
        en: 'Rainbow palettes have bright bands that look like boundaries and are unreadable for colour-blind viewers (about 1 in 12 men).',
        ur: 'Rainbow palettes mein chamakdaar pattiyan hadood jaisi lagti hain aur rang-andhe logon (taqreeban 12 mein se 1 mard) ke liye na-qabil-e-parh.',
      },
      {
        en: 'Use a single-hue or perceptually uniform scale (viridis) for ordered data.',
        ur: 'Tarteeb wale data ke liye ek rang ya perceptually uniform scale (viridis) istemaal karein.',
      },
      {
        bars: { bad: [['readers who rank 5 shades correctly', 0.55]], good: [['readers who rank 5 shades correctly', 0.92]] },
        max: 1,
        fmt: 'pct',
        note: {
          bad: note('Order of rainbow hues is not obvious.', 'Rainbow rangon ki tarteeb wazeh nahi.'),
          good: note('Light to dark reads as low to high.', 'Halka se gehra, kam se zyada parha jaata hai.'),
        },
      }
    ),
    m(
      'dual-axis',
      { en: 'Two y-axes on one chart', ur: 'Ek chart par do y-axis' },
      {
        en: 'With two y-axes you can make any two lines cross or align just by rescaling one axis.',
        ur: 'Do y-axis ke saath sirf ek axis ka scale badal kar koi bhi do lines milaayi ya kaati ja sakti hain.',
      },
      {
        en: 'Use two small charts side by side, or index both series to 100 at the start.',
        ur: 'Do chhote charts saath saath, ya dono series ko shuru mein 100 par index karein.',
      },
      {
        bars: { bad: [['apparent correlation', 0.95]], good: [['real correlation', 0.3]] },
        max: 1,
        note: {
          bad: note('The axes were tuned to make the lines track.', 'Axis is tarah set kiye ke lines saath chalein.'),
          good: note('Indexed to 100, the weak link shows.', '100 par index se kamzor taaluq dikhta hai.'),
        },
      }
    ),
    m(
      'too-many-kpis',
      { en: 'A dashboard with 30 tiles', ur: '30 tiles wala dashboard' },
      {
        en: 'When everything is highlighted nothing is. Viewers spend seconds on a dashboard and miss the one number that matters.',
        ur: 'Jab sab kuch numaya ho to kuch numaya nahi. Dekhne wale dashboard par chand second dete hain aur aham number miss kar dete hain.',
      },
      { en: 'Pick 3–5 KPIs tied to decisions; move detail to drill-down pages.', ur: 'Faislon se jure 3–5 KPIs chunein; tafseel drill-down pages par.' },
      {
        bars: { bad: [['viewers who found the key KPI in 10 s', 0.35]], good: [['viewers who found the key KPI in 10 s', 0.9]] },
        max: 1,
        fmt: 'pct',
        note: { bad: note('Lost in the noise.', 'Shor mein gum.'), good: note('Top-left, with a target.', 'Upar baayen, target ke saath.') },
      }
    ),
  ],
  ethics: [
    m(
      'drop-sensitive',
      { en: '“We removed gender, so it is fair”', ur: '“Humne gender hata diya, to munsif hai”' },
      {
        en: 'Other columns (job title, area, shopping habits) can predict the removed attribute, so the bias comes back through proxies.',
        ur: 'Doosre columns (ohda, ilaqa, khareedari ki aadat) hataaye gaye attribute ki peshgoi kar sakte hain, is liye bias proxies se wapas aa jaata hai.',
      },
      {
        en: 'Keep the attribute for auditing, measure error rates per group, and test for proxies.',
        ur: 'Audit ke liye attribute rakhein, har group ke error rates naapein, aur proxies test karein.',
      },
      {
        bars: { bad: [['gap in approval rate', 0.21]], good: [['gap after audit and fix', 0.04]] },
        max: 0.3,
        fmt: 'pct',
        note: {
          bad: note('The gap survived removal of the column.', 'Column hatne ke baad bhi farq baqi.'),
          good: note('Measured and corrected per group.', 'Har group ke liye naapa aur theek kiya.'),
        },
      }
    ),
    m(
      'hash-is-anon',
      { en: 'Hashing CNIC numbers and calling it anonymous', ur: 'CNIC hash kar ke gumnaam kehna' },
      {
        en: 'A 13-digit ID has only 10¹³ possibilities; an attacker can hash them all and reverse every value.',
        ur: '13 hindson ki ID ke sirf 10¹³ imkaanaat; hamla awar sab hash kar ke har value ulat sakta hai.',
      },
      {
        en: 'Use a secret keyed hash (HMAC) or random tokens, and still apply k-anonymity to other columns.',
        ur: 'Khufiya key wala hash (HMAC) ya random tokens istemaal karein, aur baaqi columns par k-anonymity bhi.',
      },
      {
        code: {
          bad: 'df["id"] = df["cnic"].map(lambda c: sha256(c.encode()).hexdigest())',
          good: 'df["id"] = df["cnic"].map(lambda c: hmac.new(SECRET, c.encode(), sha256).hexdigest())',
        },
        bars: { bad: [['IDs an attacker can reverse', 1.0]], good: [['IDs an attacker can reverse', 0.0]] },
        max: 1,
        fmt: 'pct',
        note: {
          bad: note('Every ID can be brute-forced.', 'Har ID brute-force ho sakti hai.'),
          good: note('Without the key, guessing is useless.', 'Key ke baghair andaaza bekaar.'),
        },
      }
    ),
    m(
      'keep-everything',
      { en: 'Collecting “just in case”', ur: '“Shayad kaam aaye” ke liye jama karna' },
      {
        en: 'Every extra column (exact location, contacts, photos) is more to leak and more to misuse, and often not needed.',
        ur: 'Har izaafi column (theek location, contacts, photos) leak aur ghalat istemaal ke liye zyada maal hai, aur aksar zaroori nahi.',
      },
      {
        en: 'Data minimisation: collect what the purpose needs, delete it when done.',
        ur: 'Data minimisation: maqsad ke liye zaroori jama karein, kaam ke baad mita dein.',
      },
      {
        bars: { bad: [['sensitive fields exposed in a breach', 14]], good: [['sensitive fields exposed in a breach', 3]] },
        max: 15,
        note: {
          bad: note('A breach leaks everything you kept.', 'Breach har woh cheez leak karta hai jo aap ne rakhi.'),
          good: note('Less kept, less lost.', 'Kam rakha, kam gaya.'),
        },
      }
    ),
  ],
};
