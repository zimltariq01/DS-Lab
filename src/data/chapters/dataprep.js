// Chapter 8: Data Preparation. Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';

export default {
  id: 'data-prep',
  num: 8,
  title: { en: 'Data Preparation', ur: 'Data ki tayyari' },
  blurb: {
    en: 'Real data is messy. Fill missing values, scale features, encode categories and build better features.',
    ur: 'Asal data bikhra hua hota hai. Missing values bharein, features scale karein, categories encode karein aur behtar features banayein.',
  },
  diagram: 'prep',
  takeaways: [
    {
      en: 'Dropping rows with **missing values** throws data away; **imputation** fills them instead.',
      ur: '**Missing values** wali rows girane se data zaya hota hai; **imputation** unhein bhar deti hai.',
    },
    {
      en: 'The **median** is robust to typos and outliers; the mean is not.',
      ur: '**Median** typos aur outliers se kam mutasir hota hai; mean nahi.',
    },
    {
      en: 'Distance-based models need **standardisation** (or min-max scaling) so every feature counts fairly.',
      ur: 'Faaslay par chalne wale models ko **standardisation** (ya min-max scaling) chahiye taake har feature barabar gina jaye.',
    },
    {
      en: 'Categories with no order need **one-hot encoding**, not 0, 1, 2 codes.',
      ur: 'Jin categories mein koi tarteeb na ho unhein **one-hot encoding** chahiye, 0, 1, 2 codes nahi.',
    },
    {
      en: 'Good **feature engineering** (like putting months on a clock) can beat a fancier model.',
      ur: 'Achi **feature engineering** (jaise mahinon ko ghari par rakhna) ek fancy model ko bhi hara sakti hai.',
    },
  ],
  lessons: [
    {
      variant: 'missing',
      title: { en: 'Missing values', ur: 'Missing values' },
      summary: {
        en: 'Drop the gaps, or fill them with the mean or the median?',
        ur: 'Khaali jagahein hata dein, ya mean ya median se bhar dein?',
      },
      why: {
        en: 'Hospital records, census forms and survey sheets almost always have blank boxes. How you fill them can quietly change every number you report later.',
        ur: 'Hospital records, census forms aur survey sheets mein taqreeban hamesha khaali khaane hote hain. Unhein kaise bharte hain yeh baad ke har number ko chupke se badal sakta hai.',
      },
      intro: [
        {
          en: 'Our class register lost the attendance of 5 students. Their marks are still there, so throwing the whole row away wastes good information.',
          ur: 'Hamari class ke register mein 5 students ki haazri ghum ho gayi. Un ke marks maujood hain, is liye poori row phenk dena achi maloomat zaya karna hai.',
        },
        {
          en: 'The usual fix is **imputation**: fill each gap with a typical value, often the **mean** or the **median** of the known values.',
          ur: 'Aam hal **imputation** hai: har khaali jagah ko ek aam value se bharein, aksar maloom values ka **mean** ya **median**.',
        },
      ],
      steps: [
        {
          en: 'Attendance against marks. 5 students have no attendance recorded: they wait in the grey **?** strip on the left.',
          ur: 'Haazri aur marks. 5 students ki haazri darj nahi: woh baayen taraf grey **?** patti mein hain.',
        },
        {
          en: 'Option 1: drop those rows. Simple, but we just threw away a fifth of the class, marks and all.',
          ur: 'Pehla tareeqa: woh rows gira dein. Aasaan, magar humne class ka paanchwan hissa marks samait phenk diya.',
        },
        {
          en: 'Option 2: fill each gap with the **mean** attendance of the other students. Everyone keeps their row.',
          ur: 'Doosra tareeqa: har khaali jagah ko baqi students ki **mean** haazri se bharein. Sab ki row bach jaati hai.',
        },
        {
          en: 'Now a typo: one register says 900% instead of 90%. The mean jumps past 100% and every filled value becomes impossible.',
          ur: 'Ab ek typo: ek register mein 90% ki jagah 900% likha hai. Mean 100% se upar chala jaata hai aur har bhari hui value na-mumkin ho jaati hai.',
        },
        {
          en: 'The **median** (the middle value) hardly moves, so it is a safer fill. Also keep a was_missing flag: the gap itself can be a clue.',
          ur: '**Median** (beech wali value) mushkil se hilta hai, is liye bharne ke liye zyada mehfooz hai. Saath mein was_missing ka nishaan bhi rakhein: khaali hona khud ek suraagh ho sakta hai.',
        },
      ],
      question: {
        q: {
          en: 'A column has a few huge typos. Which fill value is the safest?',
          ur: 'Ek column mein chand bohat baray typos hain. Bharne ke liye sab se mehfooz value kaun si hai?',
        },
        options: [
          { en: 'The mean', ur: 'Mean' },
          { en: 'The median', ur: 'Median' },
          { en: 'The maximum', ur: 'Maximum' },
          { en: 'Zero', ur: 'Zero' },
        ],
        answer: 1,
        why: {
          en: 'The median only cares about the middle of the sorted values, so a few extreme typos barely move it.',
          ur: 'Median sirf tarteeb wali values ke beech ko dekhta hai, is liye chand bohat baray typos usay mushkil se hilate hain.',
        },
        wrong: {
          0: { en: 'One value of 900 drags the mean far up.', ur: '900 ki ek value mean ko bohat upar kheench leti hai.' },
          3: {
            en: 'Zero attendance is a real (and very different) value, not a neutral fill.',
            ur: 'Zero haazri ek asal (aur bohat mukhtalif) value hai, neutral bharai nahi.',
          },
        },
      },
      code: [
        {
          s: [0, 1],
          c: 'import pandas as pd\n\ndf = pd.read_csv("class.csv")              # hours, attendance, marks\nprint(df["attendance"].isna().sum())       # 5 missing\ndropped = df.dropna()                      # option 1: lose those rows',
        },
        { s: [2, 3], c: '\nfilled = df["attendance"].fillna(df["attendance"].mean())' },
        {
          s: [4],
          c: '\ndf["was_missing"] = df["attendance"].isna().astype(int)\ndf["attendance"] = df["attendance"].fillna(df["attendance"].median())',
        },
      ],
      codeR: [
        {
          s: [0, 1],
          c: 'df <- read.csv("class.csv")              # hours, attendance, marks\nsum(is.na(df$attendance))                # 5 missing\ndropped <- na.omit(df)                   # option 1: lose those rows',
        },
        { s: [2, 3], c: '\nfilled <- ifelse(is.na(df$attendance), mean(df$attendance, na.rm = TRUE), df$attendance)' },
        { s: [4], c: '\ndf$was_missing <- as.integer(is.na(df$attendance))\ndf$attendance[is.na(df$attendance)] <- median(df$attendance, na.rm = TRUE)' },
      ],
      meta: {
        names: [
          { en: 'Gaps', ur: 'Khaali jagahein' },
          { en: 'Drop rows', ur: 'Rows giraana' },
          { en: 'Fill with mean', ur: 'Mean se bharna' },
          { en: 'A typo', ur: 'Ek typo' },
          { en: 'Median + flag', ur: 'Median + nishaan' },
        ],
        tags: [C, T, T, PR, S],
        learn: [
          { en: 'Why dropping rows hurts', ur: 'Rows giraana nuqsan kyun' },
          { en: 'Mean imputation', ur: 'Mean imputation' },
          { en: 'Why the median is robust', ur: 'Median mazboot kyun' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          1: {
            en: 'Dropping is fine when only a handful of rows are missing at random. It is risky when the gaps follow a pattern.',
            ur: 'Jab sirf chand rows ittefaqan missing hon to giraana theek hai. Jab khaali jagahein kisi pattern par hon to khatarnaak hai.',
          },
          4: {
            en: 'Compute the fill value on the training set only, then reuse it on the test set.',
            ur: 'Bharne wali value sirf training set se nikaalein, phir wahi test set par use karein.',
          },
        },
      },
    },
    {
      variant: 'scaling',
      title: { en: 'Feature scaling', ur: 'Feature scaling' },
      summary: {
        en: 'Put features on the same footing so distances are fair.',
        ur: 'Features ko barabar paimaane par laayein taake faaslay munsifana hon.',
      },
      why: {
        en: 'A loan model that mixes salary (lakhs of rupees) with age (tens of years) would let salary drown out age completely in any distance or gradient step, unless the features are scaled.',
        ur: 'Jo loan model tankhwah (lakhon rupay) aur umar (dasiyon saal) ko milaye, us mein scaling ke baghair har faaslay ya gradient step mein tankhwah umar ko bilkul dabaa degi.',
      },
      intro: [
        {
          en: 'Study hours run from 0 to 8, attendance from 40 to 100. A difference of 1 hour of study is huge; 1% of attendance is tiny. But a distance formula only sees the raw numbers.',
          ur: 'Parhai ke ghantay 0 se 8 tak hain, haazri 40 se 100 tak. Parhai mein 1 ghante ka farq bohat bara hai; haazri mein 1% bohat chhota. Magar distance ka formula sirf kachay numbers dekhta hai.',
        },
        {
          en: '**Min-max scaling** maps each feature to 0–1. **Standardisation** (the z-score) subtracts the mean and divides by the standard deviation. Either way, both features get a fair say.',
          ur: '**Min-max scaling** har feature ko 0–1 mein laati hai. **Standardisation** (z-score) mean ghata kar standard deviation se taqseem karti hai. Dono tareeqon se har feature ko barabar haq milta hai.',
        },
      ],
      steps: [
        {
          en: 'Hours against attendance, each axis with its own range. The orange star is a new student; we look for the 3 nearest classmates (**k-NN**).',
          ur: 'Ghantay aur haazri, har axis ki apni range. Orange sitara naya student hai; hum 3 sab se qareebi class fellows dhoondte hain (**k-NN**).',
        },
        {
          en: 'This is what the distance formula really sees: equal units on both axes. Hours collapse into a thin sliver, so attendance alone picks the neighbours.',
          ur: 'Distance ka formula asal mein yeh dekhta hai: dono axis par barabar units. Ghantay ek patli lakeer mein simat jaate hain, is liye sirf haazri parosi chunti hai.',
        },
        {
          en: '**Min-max scaling**: (x − min) ÷ (max − min). Both features now run from 0 to 1 and the neighbours change.',
          ur: '**Min-max scaling**: (x − min) ÷ (max − min). Ab dono features 0 se 1 tak hain aur parosi badal jaate hain.',
        },
        {
          en: '**Standardisation**: (x − mean) ÷ sd. Each feature has mean 0 and sd 1, so 1 unit means “one typical step” on both axes.',
          ur: '**Standardisation**: (x − mean) ÷ sd. Har feature ka mean 0 aur sd 1 hai, is liye 1 unit dono axis par “ek aam qadam” hai.',
        },
        {
          en: 'Compare the votes. Scale before anything that uses distances or gradients: k-NN, K-Means, PCA, neural networks.',
          ur: 'Votes ka muqabla karein. Jo bhi cheez faaslay ya gradients use karti hai us se pehle scale karein: k-NN, K-Means, PCA, neural networks.',
        },
      ],
      question: {
        q: {
          en: 'Hours go from 0 to 8 and attendance from 40 to 100. Without scaling, which feature dominates a k-NN distance?',
          ur: 'Ghantay 0 se 8 aur haazri 40 se 100 tak hain. Scaling ke baghair k-NN distance par kaun sa feature haavi hoga?',
        },
        options: [
          { en: 'Hours', ur: 'Ghantay' },
          { en: 'Attendance', ur: 'Haazri' },
          { en: 'Both equally', ur: 'Dono barabar' },
          { en: 'Neither, k-NN ignores units', ur: 'Koi nahi, k-NN units ko ignore karta hai' },
        ],
        answer: 1,
        why: {
          en: 'Attendance differences are measured in tens, hours in ones, so attendance makes up almost all of the distance.',
          ur: 'Haazri ke farq dasiyon mein hain aur ghanton ke ikaiyon mein, is liye distance taqreeban saara haazri se banta hai.',
        },
      },
      code: [
        {
          s: [0, 1],
          c: 'import numpy as np\n\nX = np.column_stack([hours, attendance])\nd = np.sqrt(((X - new) ** 2).sum(axis=1))      # raw units: attendance wins',
        },
        {
          s: [2],
          c: '\nfrom sklearn.preprocessing import MinMaxScaler, StandardScaler\nX_mm = MinMaxScaler().fit_transform(X)          # each column in [0, 1]',
        },
        {
          s: [3, 4],
          c: '\nscaler = StandardScaler().fit(X_train)          # fit on training data only\nX_z = scaler.transform(X)                       # mean 0, sd 1',
        },
      ],
      codeR: [
        { s: [0, 1], c: 'X <- cbind(hours, attendance)\nd <- sqrt(rowSums((X - matrix(new, nrow(X), 2, byrow = TRUE))^2))   # raw units' },
        { s: [2], c: '\nmin_max <- function(x) (x - min(x)) / (max(x) - min(x))\nX_mm <- apply(X, 2, min_max)' },
        { s: [3, 4], c: '\nX_z <- scale(X)                          # mean 0, sd 1 per column' },
      ],
      meta: {
        names: [
          { en: 'Two scales', ur: 'Do paimaane' },
          { en: 'What distance sees', ur: 'Distance kya dekhta hai' },
          { en: 'Min-max', ur: 'Min-max' },
          { en: 'Z-score', ur: 'Z-score' },
          { en: 'Compare', ur: 'Muqabla' },
        ],
        tags: [C, PR, T, T, R],
        learn: [
          { en: 'Why raw units mislead', ur: 'Kachay units gumraah kyun karte hain' },
          { en: 'Min-max scaling', ur: 'Min-max scaling' },
          { en: 'Standardisation', ur: 'Standardisation' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          3: {
            en: 'Tree models (chapter 10) do not need scaling: they only compare a feature with a threshold.',
            ur: 'Tree models (chapter 10) ko scaling nahi chahiye: woh sirf feature ko ek hadd se compare karte hain.',
          },
        },
      },
    },
    {
      variant: 'encoding',
      title: { en: 'Encoding categories', ur: 'Categories ki encoding' },
      summary: { en: 'Turn words like city names into numbers, the right way.', ur: 'Shehar ke naam jaise alfaaz ko sahi tareeqe se numbers banayein.' },
      why: {
        en: 'Delivery apps, banks and property portals all have columns like city, brand or payment method. Encode them badly and the model invents an order that does not exist.',
        ur: 'Delivery apps, banks aur property portals sab mein shehar, brand ya payment method jaise columns hote hain. Ghalat encode karein to model aisi tarteeb bana leta hai jo maujood hi nahi.',
      },
      intro: [
        {
          en: 'Our made-up flats come from Islamabad, Karachi and Lahore. Rent grows with size, plus a fixed extra per city. Models need numbers, so how do we turn a city into one?',
          ur: 'Hamare farzi flats Islamabad, Karachi aur Lahore se hain. Kiraya size ke saath barhta hai, aur har shehar ka apna izafa hai. Models ko numbers chahiye, to shehar ko number kaise banayein?',
        },
        {
          en: '**Label encoding** gives each city a code (0, 1, 2). **One-hot encoding** gives each city its own 0/1 column. Only one of them respects that cities have no order.',
          ur: '**Label encoding** har shehar ko ek code (0, 1, 2) deti hai. **One-hot encoding** har shehar ko apna 0/1 column deti hai. Sirf ek tareeqa maanta hai ke shehron ki koi tarteeb nahi.',
        },
      ],
      steps: [
        {
          en: 'Rent against flat size, coloured by city. City is a category: a name, not a quantity.',
          ur: 'Flat ke size ke muqablay kiraya, shehar ke rang mein. Shehar ek category hai: naam, miqdaar nahi.',
        },
        {
          en: '**Label encoding**: Islamabad = 0, Karachi = 1, Lahore = 2. The model now believes Karachi sits “between” the other two.',
          ur: '**Label encoding**: Islamabad = 0, Karachi = 1, Lahore = 2. Ab model samajhta hai ke Karachi baqi do ke “darmiyan” hai.',
        },
        {
          en: 'A linear model must add the same step for every +1 in the code, so the three city lines are evenly spaced and miss the real clouds.',
          ur: 'Linear model ko code mein har +1 par ek jaisa qadam lagana parta hai, is liye teeno shehron ki lines barabar faaslay par hain aur asal badlon ko miss karti hain.',
        },
        {
          en: '**One-hot encoding**: a 0/1 column per city (we drop one to avoid duplication). No order, no fake distances.',
          ur: '**One-hot encoding**: har shehar ka 0/1 column (ek gira dete hain taake dohraav na ho). Koi tarteeb nahi, koi farzi faaslay nahi.',
        },
        {
          en: 'Now each city gets its own level and the error drops sharply, with exactly the same linear model.',
          ur: 'Ab har shehar ko apni satah milti hai aur error kaafi gir jaata hai, bilkul usi linear model ke saath.',
        },
      ],
      question: {
        q: {
          en: 'Why is label encoding (0, 1, 2) a problem for a column like city?',
          ur: 'Shehar jaise column ke liye label encoding (0, 1, 2) masla kyun hai?',
        },
        options: [
          { en: 'It uses too many columns', ur: 'Yeh bohat zyada columns use karti hai' },
          { en: 'It invents an order and equal gaps between cities', ur: 'Yeh shehron mein farzi tarteeb aur barabar faaslay bana deti hai' },
          { en: 'Models cannot read integers', ur: 'Models integers nahi parh sakte' },
          { en: 'It deletes rows', ur: 'Yeh rows mita deti hai' },
        ],
        answer: 1,
        why: {
          en: 'With codes, a linear model treats Lahore (2) as “twice” Karachi (1). Cities have no such order; one-hot avoids it.',
          ur: 'Codes ke saath linear model Lahore (2) ko Karachi (1) ka “dugna” samajhta hai. Shehron mein aisi koi tarteeb nahi; one-hot is se bachati hai.',
        },
      },
      code: [
        { s: [0, 1], c: 'import pandas as pd\n\ndf["city_code"] = df["city"].astype("category").cat.codes   # 0, 1, 2' },
        {
          s: [2],
          c: '\nfrom sklearn.linear_model import LinearRegression\nbad = LinearRegression().fit(df[["size", "city_code"]], df["rent"])',
        },
        {
          s: [3, 4],
          c: '\nX = pd.get_dummies(df[["size", "city"]], drop_first=True)    # one 0/1 column per city\ngood = LinearRegression().fit(X, df["rent"])',
        },
      ],
      codeR: [
        { s: [0, 1], c: 'df$city_code <- as.integer(factor(df$city)) - 1   # 0, 1, 2' },
        { s: [2], c: '\nbad <- lm(rent ~ size + city_code, data = df)' },
        {
          s: [3, 4],
          c: '\ndf$city <- factor(df$city)\ngood <- lm(rent ~ size + city, data = df)        # R makes the dummy columns for you\nhead(model.matrix(good))',
        },
      ],
      meta: {
        names: [
          { en: 'A category', ur: 'Ek category' },
          { en: 'Label codes', ur: 'Label codes' },
          { en: 'Forced order', ur: 'Zabardasti tarteeb' },
          { en: 'One-hot', ur: 'One-hot' },
          { en: 'Better fit', ur: 'Behtar fit' },
        ],
        tags: [C, T, PR, S, R],
        learn: [
          { en: 'Label vs one-hot encoding', ur: 'Label vs one-hot encoding' },
          { en: 'Why codes invent an order', ur: 'Codes tarteeb kyun banate hain' },
          { en: 'Drop one dummy column', ur: 'Ek dummy column giraana' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          1: {
            en: 'Label codes are fine when the categories really are ordered, like small < medium < large.',
            ur: 'Label codes tab theek hain jab categories mein waqai tarteeb ho, jaise chhota < darmiyana < bara.',
          },
          3: {
            en: 'With an intercept, keep k − 1 dummy columns. All k are perfectly redundant (the “dummy trap”).',
            ur: 'Intercept ke saath k − 1 dummy columns rakhein. Saare k bilkul faaltu dohraav hain (“dummy trap”).',
          },
        },
      },
    },
    {
      variant: 'features',
      title: { en: 'Feature engineering', ur: 'Feature engineering' },
      summary: { en: 'Give the model better inputs: put the months on a clock.', ur: 'Model ko behtar input dein: mahinon ko ghari par rakhein.' },
      why: {
        en: 'Electricity demand, mango sales and smog all follow the calendar. Encoding time well is often the single biggest win in a forecasting project.',
        ur: 'Bijli ki maang, aam ki farokht aur smog sab calendar ke mutabiq chalte hain. Waqt ko achi tarah encode karna aksar forecasting project ki sab se bari jeet hoti hai.',
      },
      intro: [
        {
          en: 'AQI follows the seasons: bad in winter, clean in the monsoon. But month numbers are a poor input: to a model, 12 (December) and 1 (January) look as far apart as possible.',
          ur: 'AQI mausam ke saath chalta hai: sardi mein kharab, monsoon mein saaf. Magar mahinon ke number acha input nahi: model ke liye 12 (December) aur 1 (January) sab se door lagte hain.',
        },
        {
          en: '**Feature engineering** means building new inputs that make the pattern easy. Here: place each month on a clock and use the **sin** and **cos** of its angle.',
          ur: '**Feature engineering** ka matlab hai naye input banana jo pattern ko aasaan kar dein. Yahan: har mahine ko ghari par rakhein aur us ke angle ka **sin** aur **cos** use karein.',
        },
      ],
      steps: [
        { en: 'AQI by month number (1 = Jan … 12 = Dec), two made-up years.', ur: 'Mahine ke number ke hisaab se AQI (1 = Jan … 12 = Dec), do farzi saal.' },
        {
          en: 'A straight line in month number explains almost nothing (R² near 0). The model cannot see that December and January are neighbours.',
          ur: 'Mahine ke number par seedhi line taqreeban kuch nahi samjhaati (R² zero ke qareeb). Model nahi dekh sakta ke December aur January parosi hain.',
        },
        {
          en: 'Put the months on a clock. Two new columns, sin(angle) and cos(angle), and December now sits right next to January.',
          ur: 'Mahinon ko ghari par rakhein. Do naye columns, sin(angle) aur cos(angle), aur ab December bilkul January ke saath hai.',
        },
        {
          en: 'Fit the same linear model on the new columns: out comes a smooth seasonal curve.',
          ur: 'Naye columns par wahi linear model fit karein: ek hamwaar mausami curve nikalta hai.',
        },
        {
          en: 'Same algorithm, better features, far higher R². Thinking about the inputs often beats reaching for a bigger model.',
          ur: 'Wahi algorithm, behtar features, kahin zyada R². Input par sochna aksar bara model uthaane se behtar hota hai.',
        },
      ],
      question: {
        q: {
          en: 'Why do sin and cos of the month angle work better than the month number?',
          ur: 'Mahine ke angle ka sin aur cos mahine ke number se behtar kyun kaam karta hai?',
        },
        options: [
          { en: 'They make the numbers bigger', ur: 'Yeh numbers ko bara kar dete hain' },
          {
            en: 'They put December next to January, matching the yearly cycle',
            ur: 'Yeh December ko January ke saath rakhte hain, saalana chakkar ke mutabiq',
          },
          { en: 'They remove outliers', ur: 'Yeh outliers hataate hain' },
          { en: 'They turn regression into classification', ur: 'Yeh regression ko classification bana dete hain' },
        ],
        answer: 1,
        why: {
          en: 'On a circle the last month wraps round to the first, so the model can learn a smooth repeating pattern.',
          ur: 'Daire par aakhri mahina ghoom kar pehle se mil jaata hai, is liye model ek hamwaar dohraata pattern seekh sakta hai.',
        },
      },
      code: [
        {
          s: [0, 1],
          c: 'import numpy as np\n\nfrom sklearn.linear_model import LinearRegression\nLinearRegression().fit(month.reshape(-1, 1), aqi)    # R² near 0',
        },
        { s: [2], c: '\nangle = 2 * np.pi * (month - 1) / 12\nX = np.column_stack([np.sin(angle), np.cos(angle)])' },
        { s: [3, 4], c: '\nmodel = LinearRegression().fit(X, aqi)\nprint("R²", model.score(X, aqi))                        # much higher' },
      ],
      codeR: [
        { s: [0, 1], c: 'summary(lm(aqi ~ month))$r.squared          # near 0' },
        { s: [2], c: '\nangle <- 2 * pi * (month - 1) / 12\ns <- sin(angle); co <- cos(angle)' },
        { s: [3, 4], c: '\nmodel <- lm(aqi ~ s + co)\nsummary(model)$r.squared                    # much higher' },
      ],
      meta: {
        names: [
          { en: 'By month', ur: 'Mahine ke hisaab se' },
          { en: 'A bad input', ur: 'Bura input' },
          { en: 'The clock', ur: 'Ghari' },
          { en: 'Seasonal fit', ur: 'Mausami fit' },
          { en: 'Better features', ur: 'Behtar features' },
        ],
        tags: [C, PR, S, T, R],
        learn: [
          { en: 'Why raw inputs can hide patterns', ur: 'Kachay input pattern kyun chhupate hain' },
          { en: 'Cyclic sin/cos features', ur: 'Chakkar wale sin/cos features' },
          { en: 'Features vs model size', ur: 'Features vs model ka size' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          2: {
            en: 'The same trick works for hour of day, day of week and wind direction.',
            ur: 'Yahi tareeqa din ke ghante, hafte ke din aur hawa ki simt ke liye bhi chalta hai.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'What does imputation do?', ur: 'Imputation kya karti hai?' },
      options: [
        { en: 'Deletes rows with gaps', ur: 'Khaali jagah wali rows mitaati hai' },
        { en: 'Fills missing values with estimates', ur: 'Missing values ko andazon se bharti hai' },
        { en: 'Scales features to 0–1', ur: 'Features ko 0–1 mein scale karti hai' },
        { en: 'Encodes categories', ur: 'Categories encode karti hai' },
      ],
      answer: 1,
      why: {
        en: 'Imputation keeps the row and fills the gap with a typical value.',
        ur: 'Imputation row rakhti hai aur khaali jagah ko aam value se bharti hai.',
      },
    },
    {
      q: { en: 'Values 2, 3, 3, 4, 100. Mean and median?', ur: 'Values 2, 3, 3, 4, 100. Mean aur median?' },
      options: [
        { en: 'Mean 22.4, median 3', ur: 'Mean 22.4, median 3' },
        { en: 'Mean 3, median 22.4', ur: 'Mean 3, median 22.4' },
        { en: 'Both 3', ur: 'Dono 3' },
        { en: 'Both 22.4', ur: 'Dono 22.4' },
      ],
      answer: 0,
      why: {
        en: 'Mean = 112 ÷ 5 = 22.4; the middle sorted value is 3. The outlier only moves the mean.',
        ur: 'Mean = 112 ÷ 5 = 22.4; tarteeb mein beech ki value 3 hai. Outlier sirf mean ko hilata hai.',
      },
    },
    {
      q: {
        en: 'Attendance has mean 75 and sd 10. What is the z-score of 95?',
        ur: 'Haazri ka mean 75 aur sd 10 hai. 95 ka z-score kya hai?',
      },
      options: [
        { en: '0.95', ur: '0.95' },
        { en: '2', ur: '2' },
        { en: '20', ur: '20' },
        { en: '−2', ur: '−2' },
      ],
      answer: 1,
      why: { en: '(95 − 75) ÷ 10 = 2: two standard deviations above the mean.', ur: '(95 − 75) ÷ 10 = 2: mean se do standard deviation upar.' },
    },
    {
      q: {
        en: 'A colour column has red, green and blue. How many one-hot columns do you keep with an intercept?',
        ur: 'Rang ke column mein laal, hara aur neela hai. Intercept ke saath kitne one-hot columns rakhein?',
      },
      options: [
        { en: '1', ur: '1' },
        { en: '2', ur: '2' },
        { en: '3', ur: '3' },
        { en: '6', ur: '6' },
      ],
      answer: 1,
      why: {
        en: 'k − 1 = 2. The third is implied when the other two are 0 (avoiding the dummy trap).',
        ur: 'k − 1 = 2. Teesra khud samajh aata hai jab baqi do 0 hon (dummy trap se bachaav).',
      },
    },
    {
      q: { en: 'Which model does NOT need feature scaling?', ur: 'Kis model ko feature scaling ki zaroorat NAHI?' },
      options: [
        { en: 'k-NN', ur: 'k-NN' },
        { en: 'K-Means', ur: 'K-Means' },
        { en: 'A decision tree', ur: 'Decision tree' },
        { en: 'A neural network', ur: 'Neural network' },
      ],
      answer: 2,
      why: {
        en: 'A tree only asks “is x above this threshold?”, which does not depend on the units.',
        ur: 'Tree sirf poochta hai “kya x is hadd se upar hai?”, jo units par munhasir nahi.',
      },
    },
  ],
};
