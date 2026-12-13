// "Why it matters", "Show the code" and chapter takeaways for chapters 1 to 4.
// Merged into chapters.js. Text is { en, ur }; code blocks are
// { s: [steps where this chunk is highlighted] | 'all', c: 'python' }.

export const DEPTH = {
  regression: {
    takeaways: [
      { en: 'A line is just **slope** and **intercept**: y = m·x + b.', ur: 'Line sirf **slope** aur **intercept** hai: y = m·x + b.' },
      {
        en: 'A **residual** is how far a point sits from the line, measured straight up or down.',
        ur: '**Residual** point aur line ka faasla hai, seedha upar ya neeche naapa hua.',
      },
      {
        en: '**MSE** squares the residuals and averages them: big misses cost much more.',
        ur: '**MSE** residuals ka square le kar average karta hai: bari ghalti bohat mehngi parti hai.',
      },
      {
        en: '**Least squares** is the one line with the smallest MSE, and one outlier can tilt it.',
        ur: '**Least squares** sab se kam MSE wali line hai, aur ek outlier usay tirchha kar sakta hai.',
      },
      {
        en: '**R²** says what share of the variation the line explains: 1 is perfect, 0 is no better than the mean.',
        ur: '**R²** batata hai line ne variation ka kitna hissa samjhaya: 1 perfect, 0 average jitna hi.',
      },
    ],
    lessons: [
      {
        why: {
          en: 'A property agent in Lahore quotes a price for a 7 marla house that is not on the market yet. A fitted line turns “houses like this sold for…” into a quick, explainable estimate.',
          ur: 'Lahore ka property agent 7 marla ke us ghar ki qeemat batata hai jo abhi market mein nahi. Fit ki hui line “aise ghar itne mein bikay…” ko tez aur samajh aane wala andaza bana deti hai.',
        },
        code: [
          {
            s: [0],
            c: 'import numpy as np\n\nsize = np.array([3, 5, 5, 7, 8, 10, 10, 12, 14, 16, 18, 20])        # marla\nprice = np.array([0.9, 1.5, 1.7, 2.1, 2.6, 3.0, 3.3, 3.8, 4.4, 5.1, 5.6, 6.4])  # crore',
          },
          { s: [1, 2, 3], c: '\nm, b = 0.1, 1.0                     # a guess: slope and intercept\nguess = m * size + b' },
          {
            s: [4],
            c: '\nm, b = np.polyfit(size, price, 1)   # the best straight line\nprint(f"price = {m:.2f} * size + {b:.2f}")\nprint("7 marla:", m * 7 + b, "crore")',
          },
        ],
      },
      {
        why: {
          en: 'Ride-hailing apps compare their predicted fare with the real one on every trip. Averaging those errors is how a team knows whether a new model is actually better.',
          ur: 'Ride-hailing apps har safar par apna predicted kiraya asal kiraye se milati hain. In errors ka average hi team ko batata hai ke naya model waqai behtar hai ya nahi.',
        },
        code: [
          {
            s: [0],
            c: 'import numpy as np\n\nhours = np.array([1, 2, 2, 3, 4, 5, 6, 7])\nmarks = np.array([35, 42, 50, 55, 61, 70, 78, 85])\npred = 7 * hours + 30                 # any line',
          },
          { s: [1, 2], c: '\nresidual = marks - pred               # + above the line, - below' },
          { s: [3], c: '\nsquared = residual ** 2' },
          { s: [4], c: '\nmse = squared.mean()\nprint("MSE:", round(mse, 1))' },
        ],
      },
      {
        why: {
          en: 'Least squares is behind trend lines in Excel, economic forecasts and sensor calibration. When someone says “the trend is +2% a year”, it is often this exact line.',
          ur: 'Least squares Excel ki trend lines, maashi forecasts aur sensor calibration ke peechay hai. Jab koi kehta hai “trend har saal +2% hai”, to aksar yahi line hoti hai.',
        },
        code: [
          {
            s: [0],
            c: 'import numpy as np\n\npetrol = np.array([150, 180, 210, 230, 250, 270, 290, 310])  # Rs per litre\nfare = np.array([30, 35, 45, 50, 55, 60, 65, 75])            # Rs per ride\nm, b = 0.0, 50.0                                              # bad start',
          },
          {
            s: [1, 2, 3],
            c: '\nfor step in range(5000):              # nudge downhill (gradient descent)\n    err = (m * petrol + b) - fare\n    m -= 1e-6 * (2 * err * petrol).mean()\n    b -= 1e-2 * (2 * err).mean()',
          },
          { s: [4], c: '\n# or solve it exactly in one line:\nm, b = np.polyfit(petrol, fare, 1)\nprint("best MSE:", ((m * petrol + b - fare) ** 2).mean())' },
        ],
      },
      {
        why: {
          en: 'One typo, like 10,000 runs instead of 100, can wreck a whole analysis. Spotting outliers is everyday work for analysts in cricket, banking and health data.',
          ur: 'Ek typo, jaise 100 ki jagah 10,000 runs, poora analysis bigaar sakta hai. Outliers pakarna cricket, banking aur health data ke analysts ka roz ka kaam hai.',
        },
        code: [
          {
            s: [0],
            c: 'import numpy as np\n\nballs = np.array([8, 12, 15, 20, 24, 28, 31, 35, 40, 45])\nruns = np.array([10, 15, 20, 26, 31, 38, 40, 47, 55, 61])\nm0, b0 = np.polyfit(balls, runs, 1)',
          },
          {
            s: [1, 2],
            c: '\nballs2 = np.append(balls, 54)         # the slow innings\nruns2 = np.append(runs, 10)\nm1, b1 = np.polyfit(balls2, runs2, 1)\nprint("slope before", m0, "after", m1)',
          },
          { s: [3], c: '\nres = runs2 - (m1 * balls2 + b1)\nprint("outlier share of error:", res[-1] ** 2 / (res ** 2).sum())' },
          { s: [4], c: '\nfrom sklearn.linear_model import HuberRegressor   # a robust loss\nHuberRegressor().fit(balls2.reshape(-1, 1), runs2)' },
        ],
      },
      {
        why: {
          en: 'Reports love to say “temperature explains 80% of smog”. That 80% is R². Knowing what it means (and what it does not) keeps you from being fooled by a chart.',
          ur: 'Reports kehna pasand karti hain “temperature smog ka 80% samjhata hai”. Yeh 80% R² hai. Iska matlab (aur kya matlab nahi) jaanna aap ko chart se dhoka khaane se bachata hai.',
        },
        code: [
          {
            s: [0, 1],
            c: 'import numpy as np\n\ntemp = np.array([13, 16, 22, 28, 34, 36, 33, 31, 30, 25, 19, 14])\naqi = np.array([310, 260, 180, 140, 120, 110, 95, 90, 130, 220, 330, 350])\nss_total = ((aqi - aqi.mean()) ** 2).sum()      # the lazy model',
          },
          { s: [2, 3], c: '\nm, b = np.polyfit(temp, aqi, 1)\nss_left = ((aqi - (m * temp + b)) ** 2).sum()' },
          { s: [4], c: '\nr2 = 1 - ss_left / ss_total\nprint("R squared:", round(r2, 2))' },
        ],
      },
    ],
  },
  clustering: {
    takeaways: [
      { en: 'Clustering finds groups in data that has **no labels**.', ur: 'Clustering us data mein groups dhoondti hai jis ke **labels nahi** hote.' },
      {
        en: 'K-Means repeats two steps: **assign** each point to the nearest centroid, then **move** each centroid to the mean.',
        ur: 'K-Means do kaam dohraata hai: har point ko qareebi centroid ko **assign** karo, phir centroid ko mean par **move** karo.',
      },
      { en: 'You must choose **K**; the elbow chart helps.', ur: '**K** aap ko khud chunna hai; elbow chart madad karta hai.' },
      {
        en: 'It always converges, but a bad random start can give a worse answer, so run it a few times.',
        ur: 'Yeh hamesha converge karta hai, magar bura random start bura jawab de sakta hai, is liye kuch baar chalayein.',
      },
    ],
    lessons: [
      {
        why: {
          en: 'A mobile network in Karachi groups customers by usage (night gamers, daytime callers, data-only) without anyone labelling them first, then designs a package for each group.',
          ur: 'Karachi ka mobile network customers ko istemal ke hisaab se groups mein baantta hai (raat ke gamers, din ke callers, sirf data wale) baghair kisi label ke, phir har group ke liye package banata hai.',
        },
        code: [
          {
            s: 'all',
            c: 'import numpy as np\n\nrng = np.random.default_rng(0)\ncentres = [(2, 2), (7, 3), (4, 7)]\nX = np.vstack([rng.normal(c, 0.8, size=(12, 2)) for c in centres])\nprint(X.shape)        # 36 points, 2 features, no labels',
          },
        ],
      },
      {
        why: {
          en: 'A delivery company must decide how many warehouses to open in a city. K is that business decision; the elbow chart shows when one more warehouse stops paying off.',
          ur: 'Delivery company ko faisla karna hai ke shehar mein kitne warehouse kholein. K wahi karobari faisla hai; elbow chart dikhata hai ke kab ek aur warehouse ka faida kam ho jaata hai.',
        },
        code: [
          { s: [0, 1, 2, 3], c: 'from sklearn.cluster import KMeans\n\nk = 3\nmodel = KMeans(n_clusters=k, n_init=10).fit(X)\nlabels = model.labels_' },
          {
            s: [4],
            c: '\ninertia = [KMeans(n_clusters=k, n_init=10).fit(X).inertia_ for k in range(1, 7)]\nprint(inertia)        # look for the bend (the elbow)',
          },
        ],
      },
      {
        why: {
          en: 'Sending each order to the nearest rider or each patient to the nearest clinic is the same “closest centroid wins” rule.',
          ur: 'Har order ko qareebi rider ya har mareez ko qareebi clinic bhejna yahi “sab se qareebi centroid jeetta hai” wala usool hai.',
        },
        code: [
          { s: [0], c: 'import numpy as np\n\ncentroids = X[np.random.choice(len(X), 3, replace=False)]' },
          { s: [1], c: '\ndist = np.linalg.norm(X[:, None, :] - centroids[None, :, :], axis=2)   # every point to every centroid' },
          { s: [2, 3, 4], c: '\nlabels = dist.argmin(axis=1)          # the shortest line wins' },
        ],
      },
      {
        why: {
          en: 'The “centre of gravity” of a group is used to place bus stops, ATMs and mobile towers where they serve the most people.',
          ur: 'Group ka “markaz” bus stops, ATMs aur mobile towers aisi jagah lagane ke liye use hota hai jahan zyada log faida uthayein.',
        },
        code: [
          { s: [0, 1, 2], c: 'for j in range(3):\n    centroids[j] = X[labels == j].mean(axis=0)   # move to the mean' },
          { s: [3, 4], c: '\ndist = np.linalg.norm(X[:, None] - centroids[None], axis=2)\nlabels = dist.argmin(axis=1)                    # re-assign' },
        ],
      },
      {
        why: {
          en: 'Image compression, customer segments and grouping news stories all run this loop until it stops changing. Knowing when it has converged tells you when to stop paying for compute.',
          ur: 'Image compression, customer segments aur khabron ki grouping sab yahi loop tab tak chalati hain jab tak tabdeeli ruk na jaye. Converge ka pata ho to compute ka kharcha kab rokna hai maloom hota hai.',
        },
        code: [
          {
            s: 'all',
            c: 'def kmeans(X, k, rounds=100):\n    c = X[np.random.choice(len(X), k, replace=False)]\n    for r in range(rounds):\n        labels = np.linalg.norm(X[:, None] - c[None], axis=2).argmin(axis=1)\n        new = np.array([X[labels == j].mean(axis=0) for j in range(k)])\n        if np.allclose(new, c):        # nothing moved: converged\n            break\n        c = new\n    return c, labels',
          },
        ],
      },
    ],
  },
  'neural-network': {
    takeaways: [
      {
        en: 'A neuron multiplies inputs by **weights**, adds a **bias**, and squashes the total with an activation.',
        ur: 'Neuron inputs ko **weights** se zarb deta hai, **bias** jorta hai, aur total ko activation se dabata hai.',
      },
      {
        en: 'The **forward pass** carries signals from inputs through hidden layers to a prediction.',
        ur: '**Forward pass** signals ko inputs se hidden layers ke zariye prediction tak le jaata hai.',
      },
      { en: 'The **loss** scores how wrong the predictions are.', ur: '**Loss** batata hai predictions kitni ghalat hain.' },
      {
        en: 'Training = **backpropagation** finds the gradient, **gradient descent** takes small steps downhill.',
        ur: 'Training = **backpropagation** gradient dhoondta hai, **gradient descent** neeche ki taraf chhote qadam leta hai.',
      },
    ],
    lessons: [
      {
        why: {
          en: 'A bank’s first fraud check can be a single neuron: amount and time of day go in, a risk score between 0 and 1 comes out.',
          ur: 'Bank ka pehla fraud check ek neuron ho sakta hai: raqam aur waqt andar jaate hain, 0 aur 1 ke darmiyan risk score bahar aata hai.',
        },
        code: [
          { s: [0, 1], c: 'import numpy as np\n\nx = np.array([0.8, 0.3])        # two inputs\nw = np.array([1.5, -2.0])       # one weight each\nb = 0.2' },
          { s: [2, 3], c: '\nz = x @ w + b                   # multiply, add, add bias' },
          { s: [4, 5], c: '\ndef sigmoid(z):\n    return 1 / (1 + np.exp(-z))\n\nprint("output:", sigmoid(z))' },
        ],
      },
      {
        why: {
          en: 'When a model is “trained”, all that changes are these numbers. A large language model is the same idea with billions of weights.',
          ur: 'Jab model “train” hota hai to sirf yahi numbers badalte hain. Bara language model bhi yahi khayal hai, bas arbon weights ke saath.',
        },
        code: [
          {
            s: 'all',
            c: 'import numpy as np\n\nrng = np.random.default_rng(1)\nW1 = rng.normal(size=(2, 3))   # input -> hidden: 6 weights\nb1 = np.zeros(3)\nW2 = rng.normal(size=(3, 1))   # hidden -> output: 3 weights\nb2 = np.zeros(1)\nprint(W2.ravel())               # positive pushes up, negative pushes down',
          },
        ],
      },
      {
        why: {
          en: 'Every time a phone recognises your face, it runs a forward pass: the same multiply, add and squash, many layers deep, in a few milliseconds.',
          ur: 'Har dafa jab phone aap ka chehra pehchanta hai to forward pass chalta hai: wahi zarb, jama aur dabana, kai layers gehra, chand milliseconds mein.',
        },
        code: [
          { s: [0, 1], c: 'x = np.array([0.6, -0.4])' },
          { s: [2], c: '\nh = np.tanh(x @ W1 + b1)        # hidden layer' },
          { s: [3, 4], c: '\ny_hat = 1 / (1 + np.exp(-(h @ W2 + b2)))\nprint("prediction:", y_hat)' },
        ],
      },
      {
        why: {
          en: 'Without a loss there is no learning: it is the single number the computer tries to push down, whether the task is weather forecasts or crop-yield predictions.',
          ur: 'Loss ke baghair seekhna mumkin nahi: yahi woh ek number hai jise computer neeche lane ki koshish karta hai, chahe kaam mausam ka forecast ho ya fasal ki paidawar.',
        },
        code: [
          { s: [0, 1], c: 'y = np.array([1, 0, 1, 1])\ny_hat = np.array([0.8, 0.3, 0.6, 0.9])\nerror = y_hat - y' },
          { s: [2], c: '\nloss = (error ** 2).mean()      # mean squared error' },
          {
            s: [3, 4],
            c:
              '\nx_ = np.array([2.0, -1.0, 1.5, 0.5])   # one input per example' +
              '\nws = np.linspace(-3, 3, 61)\nlosses = [((1 / (1 + np.exp(-w * x_)) - y) ** 2).mean() for w in ws]\nprint("best w:", ws[np.argmin(losses)])',
          },
        ],
      },
      {
        why: {
          en: 'This loop (predict, measure, nudge) is how every modern AI is trained, from photo filters to Urdu speech recognition.',
          ur: 'Yahi loop (predict, naapo, khiskao) har jadeed AI ki training hai, photo filters se le kar Urdu speech recognition tak.',
        },
        code: [
          {
            s: [0, 1],
            c: 'import torch\nfrom torch import nn\n\nmodel = nn.Sequential(nn.Linear(2, 8), nn.Tanh(), nn.Linear(8, 4))\nloss_fn = nn.CrossEntropyLoss()\nopt = torch.optim.SGD(model.parameters(), lr=0.3)',
          },
          {
            s: [2, 3, 4, 5],
            c: '\nfor epoch in range(500):\n    loss = loss_fn(model(X), y)   # forward pass + loss\n    opt.zero_grad()\n    loss.backward()               # backpropagation: the gradient\n    opt.step()                    # one small step downhill',
          },
        ],
      },
    ],
  },
  'big-o': {
    takeaways: [
      {
        en: 'Big-O counts how the number of **steps grows** with the input size n.',
        ur: 'Big-O ginta hai ke input size n ke saath **steps kaise barhte** hain.',
      },
      {
        en: '**O(1)** stays flat, **O(n)** doubles when n doubles, **O(n²)** quadruples.',
        ur: '**O(1)** seedha rehta hai, **O(n)** n double hone par double, **O(n²)** chaar guna.',
      },
      { en: 'Good sorting is **O(n log n)**: a bit more than linear.', ur: 'Achhi sorting **O(n log n)** hai: linear se thora zyada.' },
      {
        en: 'For big data, the **shape** of growth matters more than constant factors.',
        ur: 'Bare data par growth ki **shakal** constants se zyada ahem hai.',
      },
    ],
    lessons: [
      {
        why: {
          en: 'A program that works on 100 rows in class can take hours on the 10 million rows of a real dataset. Big-O lets you predict that before you wait.',
          ur: 'Jo program class mein 100 rows par chalta hai woh asal dataset ki 1 crore rows par ghanton le sakta hai. Big-O intezar se pehle hi yeh bata deta hai.',
        },
        code: [
          { s: [0], c: 'for x in data:          # n steps: O(n)\n    print(x)' },
          { s: [1], c: '\nfirst = data[0]         # 1 step: O(1)' },
          { s: [2], c: '\ndata.sort()             # about n log n steps' },
          { s: [3, 4], c: '\nfor a in data:          # n * n steps: O(n^2)\n    for b in data:\n        compare(a, b)' },
        ],
      },
      {
        why: {
          en: 'Looking up a CNIC in a well-built database feels instant whether it holds a thousand or a hundred million records. That is O(1) thinking.',
          ur: 'Achhe database mein CNIC dhoondna foran hota hai, chahe hazaar records hon ya das crore. Yeh O(1) wali soch hai.',
        },
        code: [
          {
            s: [0, 1, 2, 3],
            c: 'arr = [7, 2, 9, 4, 1, 8]\nprint(arr[3])                 # jump straight to slot 3\n\nphone_book = {"Ali": "0300-1234567"}\nprint(phone_book["Ali"])     # a hash map: also O(1) on average',
          },
          {
            s: [4],
            c: '\nimport timeit\nfor n in [10**3, 10**6]:\n    big = list(range(n))\n    print(n, timeit.timeit(lambda: big[3], number=10000))   # about the same',
          },
        ],
      },
      {
        why: {
          en: 'Finding the highest marks in a results sheet means reading every row once. Double the students, double the time: fine for most jobs.',
          ur: 'Result sheet mein sab se zyada marks dhoondne ke liye har row ek baar parhni parti hai. Students double, waqt double: aksar kaamon ke liye theek.',
        },
        code: [
          {
            s: [0, 1, 2],
            c: 'def biggest(arr):\n    best = arr[0]\n    for x in arr:                 # visit each item once\n        if x > best:\n            best = x\n    return best',
          },
          { s: [3, 4], c: '\n# NumPy does the same O(n) walk, just in fast C code\nimport numpy as np\nnp.max(np.array(arr))' },
        ],
      },
      {
        why: {
          en: 'Sorting is everywhere: ranking a merit list, ordering transactions by date. Merge sort’s n log n is why a million rows sort in a blink.',
          ur: 'Sorting har jagah hai: merit list banana, transactions ko tareekh se lagana. Merge sort ka n log n hi wajah hai ke das lakh rows palak jhapakte sort ho jaati hain.',
        },
        code: [
          {
            s: [0, 1],
            c: 'def merge_sort(a):\n    if len(a) <= 1:\n        return a\n    mid = len(a) // 2\n    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])\n    out = []\n    while left and right:              # merge: touches every item\n        out.append(left.pop(0) if left[0] <= right[0] else right.pop(0))\n    return out + left + right',
          },
          { s: [2, 3, 4], c: '\n# n items per level, log2(n) levels\nimport math\nprint(1000 * math.log2(1000))   # about 10,000 steps' },
        ],
      },
      {
        why: {
          en: 'Comparing every customer with every other customer to find duplicates is n². With 100,000 customers that is 10 billion checks, so real systems use smarter methods.',
          ur: 'Duplicate dhoondne ke liye har customer ko har doosre se milana n² hai. 1 lakh customers par yeh 10 arab checks hain, is liye asal systems zyada aqalmand tareeqe use karte hain.',
        },
        code: [
          {
            s: [0, 1, 2],
            c: 'def has_pair(arr, target):\n    for a in arr:                 # n\n        for b in arr:             # times n\n            if a + b == target:\n                return True\n    return False',
          },
          {
            s: [3, 4],
            c: '\ndef has_pair_fast(arr, target):   # O(n) with a set\n    seen = set()\n    for a in arr:\n        if target - a in seen:\n            return True\n        seen.add(a)\n    return False',
          },
        ],
      },
      {
        why: {
          en: 'Choosing the right algorithm is often worth more than buying a faster computer: no hardware saves an O(n²) loop on a billion rows.',
          ur: 'Sahi algorithm chunna aksar tez computer khareedne se zyada qeemti hai: arab rows par O(n²) loop ko koi hardware nahi bacha sakta.',
        },
        code: [
          {
            s: 'all',
            c: 'import math\n\nfor n in [100, 1000, 100000]:\n    steps = {"O(1)": 1, "O(n)": n, "O(n log n)": n * math.log2(n), "O(n^2)": n * n}\n    secs = {k: round(v / 2000, 2) for k, v in steps.items()}   # 2,000 steps per second\n    print(n, secs)',
          },
        ],
      },
    ],
  },
};
