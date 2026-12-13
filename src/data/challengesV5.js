// Break It challenges for chapters 7 to 15 (interactive parts in src/challenges/BreakItV5.jsx).
const b = (id, chapter, title, goal, explain) => ({ id, chapter, title, goal, explain });

export const BREAK_IT_V5 = [
  b(
    'loop-wins',
    'python-r',
    { en: 'Make the loop win', ur: 'Loop ko jitayein' },
    {
      en: 'Find an array size where a plain Python **for** loop beats `np.sum`.',
      ur: 'Aisa array size dhoondein jahan saada Python **for** loop `np.sum` ko hara de.',
    },
    {
      en: 'Vectorised code pays a small fixed cost to start, then runs each item in fast C. For a handful of numbers the start-up cost dominates; from a few hundred items on, NumPy wins by about 50×. Optimise where the data is big.',
      ur: 'Vectorised code shuru mein chhoti fixed qeemat deta hai, phir har item tez C mein chalata hai. Chand numbers par shuruati qeemat haavi hoti hai; chand sau items ke baad NumPy taqreeban 50 guna jeetta hai. Wahan behtar karein jahan data bara ho.',
    }
  ),
  b(
    'na-disagree',
    'python-r',
    { en: 'Two languages, two answers', ur: 'Do zabaanein, do jawab' },
    { en: 'Make pandas and R report different means for the **same** marks.', ur: '**Ek hi** marks par pandas aur R se mukhtalif mean dilwayein.' },
    {
      en: 'pandas skips missing values by default (skipna=True); R propagates NA unless you pass na.rm = TRUE. Neither is wrong, but you must know which rule your tool follows and say how many values were missing.',
      ur: 'pandas default mein missing values chhor deta hai (skipna=True); R NA aage barhata hai jab tak na.rm = TRUE na dein. Koi ghalat nahi, magar aap ko pata hona chahiye aap ka tool kaunsa usool maanta hai aur kitni values missing thi.',
    }
  ),
  b(
    'mean-hijack',
    'data-prep',
    { en: 'Hijack the mean', ur: 'Mean ko aghwa karein' },
    {
      en: 'Change **one** attendance value so that mean imputation fills in more than **100%**.',
      ur: '**Ek** haazri value badlein taake mean imputation **100%** se zyada bhare.',
    },
    {
      en: 'The mean uses every value, so one typo drags it anywhere. The median only cares about the middle of the sorted list. Clean impossible values first, and prefer the median for skewed or dirty columns.',
      ur: 'Mean har value istemaal karta hai, is liye ek typo usay kahin bhi kheench leta hai. Median sirf tarteeb wali list ke beech ko dekhta hai. Pehle na-mumkin values saaf karein, aur tirchhay ya gande columns ke liye median behtar hai.',
    }
  ),
  b(
    'label-order',
    'data-prep',
    { en: 'The order of made-up codes', ur: 'Farzi codes ki tarteeb' },
    {
      en: 'Pick city codes (0, 1, 2) that make label encoding at least **10×** worse than one-hot.',
      ur: 'Aise city codes (0, 1, 2) chunein jo label encoding ko one-hot se kam az kam **10 guna** bura banayein.',
    },
    {
      en: 'Label codes tell a linear model that city 2 is “twice” city 1. The order is arbitrary, yet it changes the fit. One-hot gives every city its own weight and does not care about order.',
      ur: 'Label codes linear model ko batate hain ke shehar 2 shehar 1 ka “do guna” hai. Tarteeb farzi hai, phir bhi fit badal deti hai. One-hot har shehar ko apna weight deta hai aur tarteeb ki parwah nahi karta.',
    }
  ),
  b(
    'tiny-sample',
    'statistics',
    { en: 'The unlucky sample', ur: 'Bad-qismat sample' },
    {
      en: 'Find a sample whose mean income is at least **40%** away from the true mean.',
      ur: 'Aisa sample dhoondein jis ki mean aamdani asal mean se kam az kam **40%** door ho.',
    },
    {
      en: 'The standard error of a mean is σ/√n. With n = 2 or 3 from a skewed population, one rich household can double the estimate. Report sample sizes and confidence intervals, not just a single mean.',
      ur: 'Mean ka standard error σ/√n hai. Tirchhi aabadi se n = 2 ya 3 par ek ameer ghar andaaza do guna kar sakta hai. Sirf ek mean nahi, sample size aur confidence intervals batayein.',
    }
  ),
  b(
    'p-hack',
    'statistics',
    { en: 'Find a fake discovery', ur: 'Jhooti daryaft dhoondein' },
    { en: 'Every pair of groups is pure noise. Get a **p < 0.05** anyway.', ur: 'Har group jora khaalis shor hai. Phir bhi **p < 0.05** layein.' },
    {
      en: 'At α = 0.05, one test in twenty is “significant” by chance. Run 20 tests and you expect one false alarm. Correct for multiple comparisons (for example Bonferroni: use α / number of tests) and pre-register what you will test.',
      ur: 'α = 0.05 par bees mein se ek test ittefaq se “significant” hota hai. 20 tests chalayein to ek jhooti khabar mutawaqqa hai. Multiple comparisons ke liye correct karein (maslan Bonferroni: α / tests ki tadaad) aur pehle se likh dein kya test karenge.',
    }
  ),
  b(
    'deep-tree',
    'machine-learning',
    { en: 'Grow a memoriser', ur: 'Ratta maarne wala tree' },
    {
      en: 'Make the tree score **100%** on training data while test accuracy is **80%** or lower.',
      ur: 'Tree ko training par **100%** dilwayein jabke test **80%** ya kam ho.',
    },
    {
      en: 'A deep enough tree can carve a leaf for every training point, noise included. Limit max_depth or min_samples_leaf, prune, or average many trees (random forest).',
      ur: 'Kaafi gehra tree har training point ka patta bana sakta hai, shor samait. max_depth ya min_samples_leaf mehdood karein, prune karein, ya kai trees ka average lein (random forest).',
    }
  ),
  b(
    'lasso-kill',
    'machine-learning',
    { en: 'Over-regularise', ur: 'Hadd se zyada regularise' },
    {
      en: 'Raise λ until lasso throws away a **real** feature (age or road).',
      ur: 'λ barhaayein jab tak lasso koi **asal** feature (age ya road) na phenk de.',
    },
    {
      en: 'Lasso zeroes small weights first, which removes noise, but a large λ also removes useful features and the model underfits. Tune λ with cross-validation.',
      ur: 'Lasso pehle chhote weights sifr karta hai, jo shor hataata hai, magar bara λ kaam ke features bhi hata deta hai aur model underfit hota hai. λ cross-validation se tune karein.',
    }
  ),
  b(
    'diverge',
    'deep-learning',
    { en: 'Blow up the optimiser', ur: 'Optimiser ko phaar dein' },
    {
      en: 'Choose a learning rate so that plain gradient descent ends **higher** than it started.',
      ur: 'Aisa learning rate chunein ke saada gradient descent shuru se **ooncha** khatam ho.',
    },
    {
      en: 'On the steep y-direction the curvature is 2, so any learning rate above 2 / 2 = 1 overshoots further every step. Lower the rate, use a schedule, or use Adam, which scales steps per direction.',
      ur: 'Dhalwaan y-taraf curvature 2 hai, is liye 2 / 2 = 1 se zyada koi bhi learning rate har qadam aur aage nikal jaata hai. Rate kam karein, schedule lagayein, ya Adam jo har taraf qadam scale karta hai.',
    }
  ),
  b(
    'vanish',
    'deep-learning',
    { en: 'Make the gradient vanish', ur: 'Gradient ghaib karein' },
    {
      en: 'Stack layers until the gradient reaching layer 1 is below **0.000001**.',
      ur: 'Layers itni barhaayein ke layer 1 tak gradient **0.000001** se kam ho.',
    },
    {
      en: 'Backpropagation multiplies one slope per layer. A sigmoid’s slope is at most 0.25, so 10 layers give at most 0.25¹⁰ ≈ 10⁻⁶. ReLU, careful initialisation, batch normalisation and skip connections keep deep nets trainable.',
      ur: 'Backpropagation har layer ka ek slope zarb karta hai. Sigmoid ka slope zyada se zyada 0.25 hai, is liye 10 layers zyada se zyada 0.25¹⁰ ≈ 10⁻⁶ deti hain. ReLU, sahi initialisation, batch normalisation aur skip connections gehre nets ko trainable rakhte hain.',
    }
  ),
  b(
    'join-explode',
    'sql',
    { en: 'Explode a join', ur: 'Join ko phula dein' },
    {
      en: 'Add duplicate customer rows until the join returns at least **twice** as many rows as there are orders.',
      ur: 'Dohri customer rows jorein jab tak join orders se kam az kam **do guna** rows na de.',
    },
    {
      en: 'A join pairs every matching row on both sides. If the key is not unique, rows multiply and SUMs are inflated. Check uniqueness (SELECT id, COUNT(*) … HAVING COUNT(*) > 1) before joining.',
      ur: 'Join dono taraf ki har milti row ka jora banata hai. Agar key unique na ho to rows zarb hoti hain aur SUM phool jaate hain. Join se pehle uniqueness check karein (SELECT id, COUNT(*) … HAVING COUNT(*) > 1).',
    }
  ),
  b(
    'index-useless',
    'sql',
    { en: 'Make the index useless', ur: 'Index ko bekaar karein' },
    { en: 'Make the index plan **slower** than a full table scan.', ur: 'Index plan ko full table scan se **sust** banayein.' },
    {
      en: 'An index finds the first match in about log₂ n steps but then needs one random read per matching row. When a query matches more than a few percent of the table, reading it in order is cheaper, and query planners choose a scan.',
      ur: 'Index pehla milaap taqreeban log₂ n qadmon mein dhoondta hai magar phir har mili row ke liye ek random read chahiye. Jab query table ke chand fees se zyada rows mile, tarteeb se parhna sasta hai, aur query planners scan chunte hain.',
    }
  ),
  b(
    'skew-break',
    'big-data',
    { en: 'Overload one worker', ur: 'Ek worker par bojh' },
    { en: 'Push the imbalance (slowest ÷ average) to at least **2.4×**.', ur: 'Imbalance (sab se sust ÷ average) ko kam az kam **2.4×** tak le jaayein.' },
    {
      en: 'Hash partitioning sends every row of a key to one worker. When one key is huge, that worker becomes the bottleneck. Salting, finer keys or skew-aware joins spread the load.',
      ur: 'Hash partitioning ek key ki har row ek worker ko bhejti hai. Jab ek key bohat bari ho, woh worker rukawat ban jaata hai. Salting, bareek keys ya skew-aware joins bojh phailate hain.',
    }
  ),
  b(
    'amdahl-wall',
    'big-data',
    { en: 'Waste a cluster', ur: 'Cluster zaaya karein' },
    {
      en: 'Use at least **128** workers and still be less than **2×** faster.',
      ur: 'Kam az kam **128** workers lagayein aur phir bhi **2 guna** se kam tez rahein.',
    },
    {
      en: 'Serial work never shrinks, and coordination grows with every worker. Past a point, more machines make the job slower. Measure speed-up as you scale instead of assuming it.',
      ur: 'Serial kaam kabhi kam nahi hota, aur har worker ke saath coordination barhti hai. Ek had ke baad zyada machines kaam sust karti hain. Farz karne ke bajaye barhaate hue tezi naapein.',
    }
  ),
  b(
    'lie-big',
    'visualization',
    { en: 'Lie with an axis', ur: 'Axis se jhoot' },
    { en: 'Cut the axis until the **lie factor** reaches **20**.', ur: 'Axis kaatein jab tak **lie factor** **20** na ho.' },
    {
      en: 'Bars encode values by length, so a cut axis changes the ratio of lengths. Start bar charts at zero; if small differences matter, plot the difference itself.',
      ur: 'Bars values ko lambai se dikhate hain, is liye kata axis lambaiyon ki nisbat badal deta hai. Bar charts zero se shuru karein; agar chhote farq aham hain to farq khud plot karein.',
    }
  ),
  b(
    'simpson-flip',
    'visualization',
    { en: 'Create Simpson’s paradox', ur: 'Simpson ka paradox banayein' },
    {
      en: 'Change centre A’s mix of students until A **loses overall** while still winning both groups.',
      ur: 'Centre A ke students ka mix badlein jab tak A dono groups jeet kar bhi **kul mein haar** na jaye.',
    },
    {
      en: 'An overall rate is a weighted average of group rates. Give A mostly hard-exam students and its total sinks, even though it beats B within each exam. Always compare within groups or standardise the mix.',
      ur: 'Kul rate group rates ka weighted average hai. A ko zyada tar mushkil imtihan wale students dein to us ka total girta hai, halaanke woh har imtihan mein B ko harata hai. Hamesha groups ke andar muqabla karein ya mix barabar karein.',
    }
  ),
  b(
    'unfair-threshold',
    'ethics',
    { en: 'A neutral-looking unfair rule', ur: 'Ghair-janibdar dikhne wala na-insaaf usool' },
    {
      en: 'With one threshold for everyone, make group B miss at least **30 points** more repayers than group A.',
      ur: 'Sab ke liye ek threshold se group B ko group A se kam az kam **30 points** zyada wapas karne wale rad karwayein.',
    },
    {
      en: 'When a group’s scores are pushed down by thin or biased data, the same cut-off rejects more of its qualified people. Audit error rates per group and fix the data or the decision rule.',
      ur: 'Jab kisi group ke scores kam ya biased data se neeche hon, wahi cut-off us ke zyada qabil logon ko rad karta hai. Har group ke error rates ka audit karein aur data ya faisle ka usool theek karein.',
    }
  ),
  b(
    'reidentify',
    'ethics',
    { en: 'Re-identify someone', ur: 'Kisi ko dobara pehchanein' },
    {
      en: 'Generalise at least one column but still leave a person who can be **singled out** (k = 1).',
      ur: 'Kam az kam ek column generalise karein magar phir bhi ek shakhs ko **alag** pehchana ja sake (k = 1).',
    },
    {
      en: 'Coarsening one quasi-identifier is not enough while the others stay exact. Compute k after every change and generalise until every group has at least k people.',
      ur: 'Ek quasi-identifier mota karna kaafi nahi jab baaqi theek hon. Har tabdeeli ke baad k nikalein aur tab tak generalise karein jab tak har group mein kam az kam k log na hon.',
    }
  ),
];
