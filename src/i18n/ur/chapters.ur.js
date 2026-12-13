// Roman Urdu versions of the lesson content in src/data/chapters.js.
// Same shape as the English file; anything left out falls back to English.
// Technical words (slope, intercept, residual, centroid, loss…) stay in English on purpose.

export const UR_CHAPTERS = {
  regression: {
    title: 'Regression',
    blurb: 'Bikhray hue data mein se line guzaarein, dekhein woh kitni ghalat hai, aur sab se behtar line dhoondein.',
    lessons: [
      {
        title: 'Line fit kya hai?',
        summary: 'Slope, intercept, aur points ke baadal mein se line guzaarna.',
        intro: [
          'Regression ka kaam hai **ek number predict karna**. Yahan har dot Lahore jaisi housing society ka ek ghar hai: x us ka size (marla) hai aur y us ki qeemat (crore rupay). Agar hum aisi seedhi line kheench lein jo dots ke saath saath chale, to hum us ghar ki qeemat bhi bata sakte hain jo humne kabhi dekha hi nahi.',
          'Seedhi line ko sirf do numbers chahiye: **slope m** (line kitni dhalwaan hai) aur **intercept b** (line y-axis ko kahan kaatti hai). Dono mila kar: `y = m·x + b`.',
        ],
        steps: [
          'Yeh hamara data hai: baara ghar jo saaf upar ki taraf ja rahe hain. Bara ghar, zyada qeemat. Aap **kisi bhi point ko drag** kar sakte hain.',
          'Har line ek andaza hai. Yeh andaza kamzor hai: data tezi se upar ja raha hai magar line mushkil se uthti hai.',
          '**Slope** matlab rise ÷ run. Line par 3 qadam right jayen aur dekhein woh kitna upar gayi. Yahi nisbat m hai.',
          '**Intercept** b woh jagah hai jahan line x = 0 par hoti hai. Yeh poori line ko upar neeche karta hai, jhukata nahi.',
          'Dashed line **sab se behtar** fit hai. Sliders se apni line us ke upar le aayein aur error ke numbers milayein.',
        ],
        question: {
          q: '`y = m·x + b` mein **b** badalne se line ko kya hota hai?',
          options: ['Line zyada dhalwaan ho jaati hai', 'Line bina jhukay upar ya neeche hoti hai', 'Line mur kar curve ban jaati hai', 'Kuch bhi nahi'],
          why: 'b intercept hai: yeh poori line ko upar neeche khiskata hai. Jhukao slope m se hota hai.',
        },
      },
      {
        title: 'Error naapna',
        summary: 'Residuals, squares, aur mean squared error.',
        intro: [
          'Behtareen line chunne ke liye humein “kitni ghalat” ka score chahiye. Hamara data: 26 students ki class ke rozana parhai ke ghantay (x) aur final marks (y). Har student ke liye **residual** us ke dot aur line ke darmiyan khara faasla hai: asal marks minus predicted marks.',
          'Kuch faaslay positive hain aur kuch negative, is liye hum unhein **square** karte hain (sab positive ho jaate hain aur bari ghaltiyon ki saza zyada hoti hai) aur average lete hain. Yahi **mean squared error (MSE)** hai.',
        ],
        steps: [
          'Koi bhi line le lein. Sawal yeh hai: yeh kitni achi hai?',
          'Ek point chunein. **Residual** point se line tak ka khara faasla hai. Yeh is prediction ki ghalti hai.',
          'Har point ka apna residual hai. Kuch points line ke upar hain, kuch neeche.',
          'Har residual ko square karein. Diagram mein yeh sach mein ek **square** hai: do guna bari ghalti ki qeemat chaar guna.',
          'Saare squares jama karein aur points ki tadaad se taqseem karein. Yahi ek number, **MSE**, line ka score hai. Jitna chhota, utna behtar.',
        ],
        question: {
          q: 'Residuals ko jama karne ke bajaye hum unhein **square** kyun karte hain?',
          options: [
            'Square se numbers chhotay ho jaate hain',
            'Taake positive aur negative ghaltiyan ek doosre ko khatam na karein, aur bari ghaltiyan zyada ginein',
            'Kyunke lines squares se bani hoti hain',
            'Sirf hisaab mushkil dikhane ke liye',
          ],
          why: 'Square ke baghair +3 aur −3 ki ghalti mil kar zero ho jaati. Square har ghalti ko positive banata hai aur bari ghaltiyon ko zyada saza deta hai.',
        },
      },
      {
        title: 'Least squares',
        summary: 'Woh line jis ka kul squared error sab se kam ho.',
        intro: [
          '**Least squares** ka matlab: har mumkin line mein se woh chunein jis ke squared residuals ka jama sab se kam ho. Yahan x petrol ki qeemat fi litre hai aur y local bus ka kiraya.',
          'Aap line ko baar baar thora thora khiska kar bhi dhoond sakte hain, magar seedhi line ke liye seedha formula mojood hai: `m = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²` aur `b = ȳ − m·x̄`. Hamara code har drag par yeh plain JavaScript mein nikaalta hai.',
        ],
        steps: [
          'Ek buri line se shuru karein. Is ke squared errors bohat baray hain.',
          'Line ko data ki taraf thora khiskayein. Squares chhotay hote hain aur MSE girta hai.',
          'Jaari rakhein: sahi simt mein har qadam squares ka kul area kam karta hai.',
          'Taqreeban pohanch gaye. Ab chhoti tabdeeli se bohat thora faida hota hai.',
          'Yeh hai **least-squares line**: kisi aur seedhi line ka MSE is se kam nahi. Koi point drag karein aur yeh foran dobara hal ho jaati hai.',
        ],
        question: {
          q: 'Least-squares line kis cheez ko kam se kam karti hai?',
          options: ['Line ke upar points ki tadaad', 'Line tak khare faaslon ke squares ka jama', 'Line ka slope', 'Pehle aur aakhri point ka faasla'],
          why: 'Least squares m aur b aise chunta hai ke squared residuals ka jama (squares ka kul area) sab se kam ho.',
        },
      },
      {
        title: 'Outliers',
        summary: 'Ek ajeeb point poori line ko kaise kheench leta hai.',
        intro: [
          '**Outlier** woh point hai jo baqi sab se door ho: typing ki ghalti, sensor ki kharabi, ya sach mein koi anokha case.',
          'Least squares har ghalti ko square karta hai, is liye ek door ka point **bohat bara** square banata hai, aur line us square ko chhota karne ke liye us ki taraf jhuk jaati hai. Is wajah se regression outliers se jaldi mutasir hoti hai.',
        ],
        steps: [
          'Saaf data, saaf fit: T20 innings, khelin gayi balls ke muqablay mein banaye gaye runs. Line trend ke saath achi tarah chal rahi hai.',
          'Ab ek innings baqi sab se door aati hai: 54 balls par sirf 10 runs. Yeh ek **outlier** hai.',
          'Fit hui line us ki taraf **jhuk** jaati hai. Dashed line pehle wali jagah hai.',
          'Squares dekhein. Outlier ka square bohat bara hai, aur akela hi kul error ka bara hissa ban sakta hai.',
          'Hal: data mein ghalti check karein, jo points jaiz wajah se hata sakte hain hata dein, ya aisa **robust** loss use karein jo bari ghaltiyon ko square na kare.',
        ],
        question: {
          q: 'Ek akela outlier least-squares line ko itna kyun hilata hai?',
          options: [
            'Kyunke us ki ghalti square hoti hai aur kul jama par chha jaati hai',
            'Kyunke outliers hamesha x = 0 par hote hain',
            'Kyunke line ko har point se guzarna hota hai',
            'Aisa nahi hota: outliers khud ba khud ignore ho jaate hain',
          ],
          why: '5 units door wala point jama mein 25 daalta hai, jab ke 1 unit door wala sirf 1. Line us bare square ko chhota karne ke liye jhuk jaati hai.',
        },
      },
      {
        title: 'Fit kitna acha hai? (R²)',
        summary: 'Apni line ko sirf average ka andaza lagane se milayein.',
        intro: [
          'MSE y ki units par munhasir hai, is liye kehna mushkil hai ke 2.3 “acha” hai ya nahi. **R²** iske bajaye 0 se 1 tak score deta hai. Hamara data: mahana darja hararat (x) aur air quality index (y). Thanday mahinon mein smog zyada hoti hai.',
          'Idea yeh hai: apni line ko sab se susst model se milayein, yaani y ke **mean** par seedhi flat line. `R² = 1 − (aap ki line ka error ÷ mean line ka error)`.',
        ],
        steps: [
          'Sab se susst model darja hararat ko ignore karta hai aur hamesha **average** AQI batata hai. Yeh teal flat line hai.',
          'Is ke squared errors data ki **kul variation** hain. Samjhane ke liye yahi sab kuch hai.',
          'Ab regression line. Is ke residuals kaafi chhotay hain.',
          'Jo squares bach gaye woh variation hai jo line **samjha nahi saki**. R² woh hissa hai jo us ne samjha diya.',
          'R² 1 ke qareeb: line taqreeban sab samjha deti hai. 0 ke qareeb: mean ke andaze se behtar nahi. Points bikher kar dekhein.',
        ],
        question: {
          q: 'Ek model ka **R² = 0** hai. Is ka kya matlab hai?',
          options: [
            'Model bilkul perfect hai',
            'Yeh hamesha mean batane se behtar nahi',
            'Is ka slope zero hai, is liye ghalat hai',
            'Data mein koi point nahi',
          ],
          why: 'R² mean line se muqabla karta hai. R² = 0 ka matlab hai aap ka model utna hi error chhorta hai jitna mean, yaani kuch izafi nahi samjhata.',
        },
      },
    ],
    quiz: [
      {
        q: 'Ek line fit y = 2x + 1 predict karti hai. x = 3 par kya predict karegi?',
        why: '2 × 3 + 1 = 7.',
      },
      {
        q: 'Teen residuals +2, −1 aur −1 hain. In ka mean squared error kya hai?',
        why: 'Squares: 4, 1, 1. Jama 6, teen points se taqseem = 2. (In ka seedha jama 0 hai, isi liye hum square karte hain.)',
      },
      {
        q: 'Saaf data mein aap ek bohat door ka outlier daal dete hain. Least-squares line ko aam tor par kya hota hai?',
        options: ['Kuch nahi', 'Outlier ki taraf jhuk ya khisak jaati hai', 'Curve ban jaati hai', 'Bilkul outlier se guzarti hai'],
        why: 'Outlier ka squared error bohat bara hai, is liye behtareen line kul jama kam karne ke liye us ki taraf jaati hai.',
      },
      {
        q: 'Kaun sa R² sab se acha fit dikhata hai?',
        why: '1 ke jitna qareeb, line y ki variation ka utna zyada hissa samjhati hai.',
      },
    ],
  },

  clustering: {
    title: 'Clustering',
    blurb: 'Baghair labels ke data mein groups dhoondein, K-Means ka ek ek qadam.',
    lessons: [
      {
        title: 'Clustering kya hai?',
        summary: 'Groups dhoondna jab koi jawab nahi batata.',
        intro: [
          'Regression mein humare paas jawab (qeematein) thay seekhne ke liye. **Clustering** mein koi label nahi, sirf points hain. Maqsad hai qudrati **groups** dhoondna, yaani woh points jo paas paas baithay hain.',
          'Dukaanein is se customers ki qismein dhoondti hain, biologist cells ko group karte hain, aur maps qareebi jagahon ko. Isay **unsupervised** learning kehte hain kyunke koi sahi jawab de kar nigrani nahi karta.',
        ],
        steps: [
          'Yeh kuch points hain. Kisi ne nahi bataya yeh kya hain. Na rang, na label.',
          'Magar aap ki aankh foran **jhurmat** dekh leti hai: jagahein jahan points ikatthay hain.',
          'Clustering har jhurmat ko ek label deti hai. Ek cluster ke points aapas mein qareeb aur doosron se door hote hain.',
          'Masla: computer ki aankhein nahi hotin. Aglay lessons mein hum usay ek nuskha sikhayenge, **K-Means**, jo sirf faaslon se yeh groups dhoondta hai.',
        ],
        question: {
          q: 'Clustering ko **unsupervised** learning kyun kehte hain?',
          options: [
            'Yeh computer ke baghair chalti hai',
            'Data mein seekhne ke liye koi label ya sahi jawab nahi',
            'Yeh hamesha 3 groups banati hai',
            'Natijay koi check nahi karta',
          ],
          why: 'Supervised learning label wali misaalon se seekhti hai. Clustering sirf inputs se dhaancha dhoondti hai.',
        },
      },
      {
        title: 'K chunna',
        summary: 'Kitne clusters dhoondne chahiye?',
        intro: [
          'K-Means shuru mein aap se ek faisla maangta hai: **K**, yaani kitne clusters dhoondne hain.',
          'K bohat chhota ho to asal groups mil jaate hain. Bohat bara ho to asal groups toot jaate hain. Aam tareeqa **elbow method** hai: har K ke liye clusters ke andar ka phailao plot karein aur jahan mor aaye woh dekhein.',
        ],
        steps: [
          'Usi qism ka data. Kuch chalane se pehle **K** chunna hai. Neeche slider use karein.',
          'K-Means shuru mein K **centroids** (diamonds) random points par rakhta hai.',
          'Har point sab se qareebi centroid ke saath mil jaata hai. Random shuruaat mein yeh bikhra hua hota hai.',
          'K-Means ko aakhir tak chalane ke baad yeh K clusters bantay hain. K = 2 aur K = 5 try karein.',
          '**Elbow chart** K = 1 se 6 tak phailao (inertia) dikhata hai. Pehle tezi se girta hai, phir seedha ho jaata hai. Mor wali jagah acha K hai.',
        ],
        question: {
          q: 'Asal mein 3 groups wale data par aap K = 6 chalate hain. Kya hoga?',
          options: [
            'Phir bhi bilkul 3 groups milenge',
            'Kuch asal groups kai clusters mein toot jayenge',
            'Algorithm crash ho jayega',
            'Saare points ek cluster mein chalay jayenge',
          ],
          why: 'K-Means hamesha K clusters deta hai. Agar K asal groups se zyada ho to tadaad poori karne ke liye groups ko tor deta hai.',
        },
      },
      {
        title: 'Points assign karna',
        summary: 'Har point apne qareebi centroid se milta hai.',
        intro: [
          'K-Means do aasaan qadam dohraata hai. Pehla **assign step** hai: har point har centroid ko dekhta hai aur **sab se qareebi** ke saath mil jaata hai.',
          '“Qareebi” aam tor par seedhi line ka (Euclidean) faasla hota hai: `√((x₁−x₂)² + (y₁−y₂)²)`.',
        ],
        steps: [
          'Teen centroids random jagah par hain. Abhi koi point kisi ka nahi.',
          'Ek point lein. Us ka **har** centroid tak faasla naapein.',
          'Sab se chhoti line jeetti hai. Point us centroid ka rang le leta hai.',
          'Har point ke saath yahi karein. Ab data K groups mein bant gaya.',
          'Har point apne centroid se juda hai. Dekhein kuch groups ghalat lag rahe hain. Agla qadam isay theek karta hai.',
        ],
        question: {
          q: 'Assign step mein ek point kis ke saath milta hai?',
          options: ['Jis centroid ke paas sab se zyada points hon', 'Sab se qareebi centroid', 'Koi bhi random centroid', 'Hamesha pichli dafa wala centroid'],
          why: 'Har point us centroid ko milta hai jo us ke sab se qareeb ho.',
        },
      },
      {
        title: 'Centroids khiskana',
        summary: 'Har centroid apne points ke average par chala jaata hai.',
        intro: [
          'Doosra qadam **update step** hai: har centroid apne points ke **mean** (average jagah) par chala jaata hai.',
          'Is se har centroid apne group ke beech mein aa jaata hai. Khiskne ke baad kuch points kisi aur centroid ke zyada qareeb ho sakte hain, is liye hum dobara assign karte hain.',
        ],
        steps: [
          'Points assign ho chukay, magar centroids abhi wahin hain jahan random rakhay gaye thay.',
          'Har rang ke points ka **average** x aur average y nikaalein. Dashed circles woh mean dikhate hain.',
          'Har centroid ko us ke mean par le jayen. Dashed rings purani jagah dikhate hain.',
          'Ab dobara assign karein. Kuch points ko naya qareebi centroid milta hai aur woh **rang badal** lete hain.',
          'Assign → move baar baar dohraayein. Aakhir mein yahan pohanchta hai.',
        ],
        question: {
          q: 'Update step mein centroid kahan jaata hai?',
          options: ['Sab se door point par', 'Apne assign kiye gaye points ke mean (average) par', 'Poore chart ke beech mein', 'Wahin rehta hai'],
          why: 'Update step har centroid ko us ke cluster ke points ki average jagah par rakhta hai.',
        },
      },
      {
        title: 'Converge hona',
        summary: 'Tab tak dohraayein jab tak kuch na badle.',
        intro: [
          'K-Means bas yeh loop hai: **assign → move → assign → move…** Yeh tab rukta hai jab assign step kuch na badle. Isay **convergence** kehte hain.',
          'Ek ek qadam ke liye **Next** dabayein, ya chalta dekhne ke liye **Play**. Har round mein clusters tight hote hain aur kam points badalte hain.',
        ],
        steps: [
          'Random shuruaat: K centroids random points par.',
          'Round 1, assign: har point qareebi centroid se milta hai.',
          'Round 1, update: centroids apne points ke mean par chhalaang lagate hain.',
          'Round 2, assign: kuch points zyada qareebi centroid par chalay jaate hain.',
          'Round 2, update: centroids phir khiskte hain, is dafa kam.',
          'Round 3: kam se kam points badalte hain. Phailao girta rehta hai.',
          'Round 4: centroids mushkil se hilte hain.',
          'Ab kuch nahi badalta. K-Means **converge** ho gaya. Naya K ya naya data le kar dobara chalayein.',
        ],
        question: {
          q: 'K-Means kab rukta hai?',
          options: [
            'Theek 10 rounds ke baad',
            'Jab assign step kisi point ka cluster na badle',
            'Jab har cluster mein barabar points hon',
            'Jab centroids konon tak pohanch jayen',
          ],
          why: 'Agar koi point cluster nahi badalta to centroids bhi nahi hilenge. Algorithm converge ho gaya.',
        },
      },
    ],
    quiz: [
      {
        q: 'K-Means kaun se do qadam dohraata hai?',
        options: ['Torna aur jorna', 'Points ko qareebi centroid se milana, phir centroids ko mean par le jaana', 'Sort aur search', 'Predict aur label'],
        why: 'Assign, phir update. Jab tak kuch na badle, dohraayein.',
      },
      {
        q: 'Points (1, 1) aur (3, 3) ek cluster mein hain. Is ka centroid kahan jayega?',
        why: 'x ka mean (1+3)/2 = 2 aur y ka mean bhi 2.',
      },
      {
        q: 'K chunne mein kaun sa tareeqa madad karta hai?',
        why: 'Kai K ke liye cluster ke andar ka phailao plot karein aur woh mor (“elbow”) dhoondein jahan mazeed clusters zyada faida nahi dete.',
      },
      {
        q: 'K-Means ko do mukhtalif random shuruaat se chalayein. Kya ho sakta hai?',
        options: [
          'Hamesha bilkul wahi clusters',
          'Mukhtalif clusters mil sakte hain',
          'Doosri dafa hamesha bura hoga',
          'Yeh do dafa chalne se inkaar karta hai',
        ],
        why: 'K-Means shuruaat ke hisaab se mukhtalif local hal mein phans sakta hai. Isi liye libraries isay kai dafa chala kar behtareen rakhti hain.',
      },
    ],
  },

  'neural-network': {
    title: 'Neural Network',
    blurb: 'Ek neuron banayein, chhota sa network jorein, aur live loss curve ke saath usay seekhta dekhein.',
    lessons: [
      {
        title: 'Ek akela neuron',
        summary: 'Zarb, jama, aur dabana.',
        intro: [
          '**Neuron** ek chhota sa calculator hai. Yeh kuch numbers leta hai, har ek ko ek **weight** se zarb deta hai, sab ko ek **bias** ke saath jama karta hai, aur total ko **activation function** se guzaarta hai.',
          'Yahan hum **sigmoid** use karte hain, jo har number ko 0 aur 1 ke darmiyan dabaa deta hai. “Kitna imkaan hai?” jaise jawab ke liye mufeed.',
        ],
        steps: [
          'Do **inputs** aate hain: x1 aur x2. Yeh kuch bhi ho sakte hain: pixel, ghar ka size, test score.',
          'Har connection ka ek **weight** hai. Orange positive, teal negative; motaa matlab zyada taaqatwar.',
          'Har input ko us ke weight se zarb dein. Bara weight us input ko zyada ahem banata hai.',
          'Products jama karein aur **bias** b bhi jama karein. Is total ko **z** kehte hain.',
          'z ko **sigmoid** se guzaarein. Bara positive z → 1 ke qareeb. Bara negative z → 0 ke qareeb.',
          'Yahi number neuron ka **output** hai. Ab sliders hilayein aur har number badalta dekhein.',
        ],
        question: {
          q: 'Ek neuron ke inputs (1, 2), weights (0.5, 1) aur bias 0 hai. Activation se pehle z kya hai?',
          why: '1×0.5 + 2×1 + 0 = 2.5.',
        },
      },
      {
        title: 'Weights',
        summary: 'Woh knobs jo network seekhta hai.',
        intro: [
          'Kai neurons saath saath rakhein to **layer** banti hai. Layers ek ke upar ek rakhein to **network** banta hai. Is mein 2 inputs, 3 neurons ki hidden layer, aur 1 output hai.',
          'Har line ek **weight** hai. Jab network “seekhta” hai to woh sirf yeh numbers badalta hai. Dhaancha wahi rehta hai.',
        ],
        steps: [
          'Chhota sa network: 2 inputs → 3 hidden neurons → 1 output. Har line ek weight hai.',
          '**Orange** lines positive weights hain: yeh aglay neuron ko upar dhakelti hain.',
          '**Teal** lines negative weights hain: yeh aglay neuron ko neeche dhakelti hain.',
          'Motaai **taaqat** dikhati hai. Yeh output weights ki asal qeematein hain.',
          'Weights shuru mein **random** hote hain. Slider se ek badlein to output badal jaata hai. Training ka matlab hai sab ke liye achi qeematein chunna.',
        ],
        question: {
          q: 'Seekhte waqt network kya badalta hai?',
          options: ['Layers ki tadaad', 'Apne weights (aur biases)', 'Input data', 'Activation function'],
          why: 'Seekhna matlab weights aur biases ko theek karna. Dhaancha wahi rehta hai.',
        },
      },
      {
        title: 'Forward pass',
        summary: 'Data input se output ki taraf behta hai.',
        intro: [
          'Network ko kisi input par chalana **forward pass** kehlata hai. Qeematein baayen se daayen, ek ek layer kar ke chalti hain.',
          'Har hidden neuron wahi karta hai jo akela neuron karta tha: weighted sum, jama bias, phir activation. Yahan hidden layer **tanh** (−1 se 1 tak dabata hai) aur output sigmoid use karta hai.',
        ],
        steps: [
          'Do input qeematein daalein. Yeh baayen taraf roshan hoti hain.',
          'Signals har weight se guzar kar **hidden layer** mein jaate hain.',
          'Har hidden neuron apne inputs jama kar ke **tanh** lagata hai. Zyada roshan matlab zyada taaqatwar activation.',
          'Hidden qeematein aagay **output** neuron tak jaati hain.',
          'Output sigmoid lagata hai aur **prediction ŷ** deta hai. Ek forward pass mukammal.',
        ],
        question: {
          q: 'Forward pass mein qeematein kis taraf chalti hain?',
          options: ['Output se wapas input ki taraf', 'Input se hidden layers ke zariye output tak', 'Neurons ke darmiyan random', 'Sirf ek layer ke andar'],
          why: 'Forward ka matlab input → hidden → output. (Training mein backward, gradients ko ulti taraf bhejta hai.)',
        },
      },
      {
        title: 'Loss',
        summary: 'Ek number jo batata hai network kitna ghalat hai.',
        intro: [
          'Behtar hone ke liye network ko pata hona chahiye ke woh **kitna ghalat** hai. **Loss** saari ghaltiyon ko ek number bana deta hai. Kam behtar hai.',
          'Yahan model sirf ek weight hai: `ŷ = w·x`. Hum regression ki tarah mean squared error use karte hain. Har w ke liye loss plot karein to katori jaisi **loss curve** banti hai.',
        ],
        steps: [
          'Ek misaal: dashed bar **target** hai, orange bar model ki **prediction**.',
          'In ke darmiyan ka farq **error** hai.',
          'Har misaal ka error square kar ke average lein. Yahi **loss** hai.',
          'Har mumkin w ke liye loss plot karein to yeh curve banti hai. Dot aap ka maujooda w hai.',
          'Training curve ke **sab se neechay** point tak pohanchna chahti hai. w ko slide kar ke dhoondein.',
        ],
        question: {
          q: 'Kam loss ka kya matlab hai?',
          options: ['Model zyada ghalat hai', 'Model ki predictions targets ke zyada qareeb hain', 'Model chhota hai', 'Training fail ho gayi'],
          why: 'Loss ghalti naapta hai, is liye kam loss = predictions sahi jawab ke zyada qareeb.',
        },
      },
      {
        title: 'Training',
        summary: 'Gradient descent: loss ki dhalaan par neeche utarna.',
        intro: [
          'Training ek hi harkat baar baar karti hai: loss nikaalo, har weight ko kis taraf jaana chahiye taake loss kam ho (**gradient**, **backpropagation** se) yeh maloom karo, aur us taraf chhota qadam lo.',
          'Qadam ka size **learning rate** hai. Bohat chhota to training rengti hai; bohat bara to aagay nikal jaati hai. Neeche ek 2-4-1 network XOR pattern seekhta hai jise koi seedhi line alag nahi kar sakti.',
        ],
        steps: [
          'Network **random weights** se shuru hota hai. Background dikhata hai ke woh har jagah kya predict karta hai. Zyada tar ghalat.',
          '**Loss** batata hai kitna ghalat. Yeh zyada hai.',
          'Backpropagation **gradient** nikaalta hai: har weight ke liye, kis taraf jaane se loss kam hoga.',
          'Ek chhota qadam lein: har weight thora neeche ki taraf jaata hai. Loss thora girta hai.',
          'Baar baar dohraayein. Boundary ko chaaron groups ke gird murta dekhein.',
          '**Loss curve** pehle tezi se girti hai, phir seedhi ho jaati hai. Network ne pattern seekh liya.',
        ],
        question: {
          q: 'Agar learning rate bohat zyada bara ho to kya hota hai?',
          options: [
            'Training bilkul sahi ho jaati hai',
            'Qadam minimum se aagay nikal jaate hain aur loss uchhal ya phat sakta hai',
            'Kuch nahi badalta',
            'Network mein layers barh jaati hain',
          ],
          why: 'Baray qadam loss curve ki tah se aagay kood jaate hain, is liye loss tikne ke bajaye jhoolta ya phat jaata hai.',
        },
      },
    ],
    quiz: [
      {
        q: 'Sigmoid function kya karta hai?',
        options: ['Har number ko 0 se 1 ke darmiyan dabaa deta hai', 'Input ko square karta hai', 'Inputs ko sort karta hai', 'Bias jama karta hai'],
        why: 'sigmoid(z) = 1 / (1 + e^−z), jo hamesha 0 aur 1 ke darmiyan hota hai.',
      },
      {
        q: 'Ek neuron ke inputs (2, 3), weights (1, −1) aur bias 1 hai. z kya hai?',
        why: '2×1 + 3×(−1) + 1 = 0.',
      },
      {
        q: 'Backpropagation kis kaam aata hai?',
        options: ['Network ki tasveer banane', 'Yeh nikaalne ke har weight loss kam karne ke liye kaise badle', 'K chunne', 'Data load karne'],
        why: 'Backprop har weight ke hisaab se loss ka gradient nikaalta hai.',
      },
      {
        q: 'Sehatmand training mein loss curve aam tor par…',
        options: ['Musalsal upar jaati hai', 'Tezi se girti hai phir seedhi ho jaati hai', 'Bilkul flat rehti hai', '0 aur 1 ke darmiyan uchhalti hai'],
        why: 'Shuru ke qadam bari ghaltiyan theek karte hain; baad wale chhoti behtari laate hain, is liye curve seedhi ho jaati hai.',
      },
      {
        q: 'XOR pattern ko hidden layer kyun chahiye?',
        options: [
          'Nahi chahiye, ek neuron kaafi hai',
          'Koi akeli seedhi line dono classes ko alag nahi kar sakti',
          'Hidden layers training tez karti hain',
          'XOR mein bohat zyada points hain',
        ],
        why: 'Ek neuron ek seedhi boundary banata hai. XOR ko muri hui boundary chahiye, jo hidden layer deti hai.',
      },
    ],
  },

  'big-o': {
    title: 'Big-O',
    blurb: 'Input barhne se chalne ka waqt kaise barhta hai. Bars ki daur dekhein.',
    lessons: [
      {
        title: 'Qadam ginna',
        summary: 'Hum seconds ke bajaye barhotri kyun naapte hain.',
        intro: [
          'Seconds aap ke laptop par munhasir hain. Is liye computer scientists **qadam** ginte hain aur poochte hain: input size n barhne se qadmon ki tadaad kaise **barhti** hai?',
          '**Big-O** isi barhotri ko bayan karta hai. Yeh constants aur chhoti tafseelat chhor deta hai aur sirf woh hissa rakhta hai jo baray n par haavi hota hai.',
        ],
        steps: [
          'Har item ko ek dafa dekhne mein **n** qadam lagte hain. Yeh **O(n)** hai.',
          'Position se ek item uthana size jo bhi ho 1 qadam leta hai: **O(1)**.',
          'Achi sorting algorithms taqreeban **n log n** qadam leti hain.',
          'Har item ko har doosre item se milana **n²** qadam leta hai. Woh bar dekhein.',
          'n ke muqablay plot karein to curves phail jaati hain. Baray inputs ke liye barhotri ki **shakal** constants se kahin zyada ahem hai.',
        ],
        question: {
          q: 'Big-O seconds ke bajaye qadam kyun ginta hai?',
          options: [
            'Seconds naapna bohat mushkil hai',
            'Qadam computer ki raftaar par munhasir nahi',
            'Big-O gharhiyon se pehle bana',
            'Qadam hamesha chhotay number hote hain',
          ],
          why: 'Qadmon ki ginti se hum algorithms ko hardware se aazaad ho kar mila sakte hain.',
        },
      },
      {
        title: 'O(1): constant time',
        summary: 'Input kitna bhi bara ho, qeemat wahi.',
        intro: [
          '**O(1)** ka matlab hai kaam n ke saath nahi barhta. `arr[3]` parhna ek qadam hai chahe array mein 8 items hon ya 8 arab.',
          'Array indexing aur dictionary (hash map) lookups O(1) ki mashhoor misaalein hain.',
        ],
        steps: [
          'n numbers ka array. Humein index 3 wala item chahiye.',
          'Computer **seedha** us khaanay par jaata hai. Kuch aur nahi dekhta.',
          'Kul: **1 qadam**.',
          'n ko double karein. Phir bhi **1 qadam**. Barhotri ×1.',
          'Growth chart par O(1) ek **flat line** hai.',
        ],
        question: {
          q: 'Das lakh items ke array mein `arr[500]` dekhna…',
          why: 'Indexing seedha us position par jaati hai: constant time.',
        },
      },
      {
        title: 'O(n): linear time',
        summary: 'Har item ko ek dafa dekhna.',
        intro: [
          '**O(n)** ka matlab hai kaam input ke saath barabar barhta hai. Do guna data, do guna kaam.',
          'Be-tarteeb list mein sab se bara number dhoondna O(n) hai: jab tak har item na dekh lein, yaqeen nahi ho sakta ke max mil gaya.',
        ],
        steps: [
          'n numbers ka array. **Sab se bara** dhoondein.',
          'Baayen se daayen chalein, har item ek dafa dekhein aur ab tak ka behtareen yaad rakhein.',
          'Humne theek **n** qadam ginay.',
          'n double karein to qadam bhi **double** (×2).',
          'Growth chart par O(n) ek **seedhi tirchi** line hai.',
        ],
        question: {
          q: 'Ek O(n) algorithm 1,000 items par 1 second leta hai. 4,000 par taqreeban kitna?',
          options: ['1 second', '2 seconds', '4 seconds', '16 seconds'],
          why: 'Linear barhotri: 4 guna input, 4 guna waqt.',
        },
      },
      {
        title: 'O(n log n)',
        summary: 'Aadha karo, phir jorro: sorting ka behtareen nuqta.',
        intro: [
          '**Merge sort** list ko baar baar aadha karta hai jab tak har tukray mein ek item na reh jaaye. Is mein **log₂ n** levels lagte hain (16 → 8 → 4 → 2 → 1 yaani 4 levels).',
          'Phir tukron ko wapas jorta hai, har level par saare **n** items ko chhoota hai. Kul: **n × log n** qadam, baray inputs ke liye n² se kahin behtar.',
        ],
        steps: [
          'Be-tarteeb array, akelay items tak toota hua (upar wali row).',
          'Parosiyon ko tarteeb wale joron mein jorein, phir chaar, phir aath… Har row saare n items ko chhooti hai.',
          'Qadam ginein: har level par n × log₂ n levels.',
          'n double karein to sirf **ek** level barhta hai, is liye qadam ×2 se thora zyada barhte hain.',
          'Chart par n log n aahista upar murta hai: n se zyada dhalwaan, n² se bohat neeche.',
        ],
        question: {
          q: '16 items par merge sort ke kitne merge levels hain?',
          why: 'log₂ 16 = 4: 16 → 8 → 4 → 2 → 1.',
        },
      },
      {
        title: 'O(n²): quadratic time',
        summary: 'Har item har doosre item ke muqablay mein.',
        intro: [
          'Ek hi data par loop ke andar loop **n × n** qadam leta hai. Har jori check karna, saada bubble sort, aur har row ko har row se milana, sab O(n²) hain.',
          '10 items ke liye theek (100 qadam). 1,00,000 items ke liye takleef deh (10 arab qadam).',
        ],
        steps: [
          'n numbers ka array. Har jori check karein: kya koi jori target ke barabar jama hoti hai?',
          'Bahar wala loop a chunta hai, andar wala har b try karta hai. Har qadam par grid ka ek khaana bharta hai.',
          'Ginti: n rows × n columns = **n²** qadam.',
          'n double karein to qadam **chaar guna** (×4).',
          'Chart par n² teezi se upar jaata hai. Isi liye baray data par nested loops takleef dete hain.',
        ],
        question: {
          q: 'Ek O(n²) algorithm 1,000 items par 1 second leta hai. 2,000 par taqreeban kitna?',
          options: ['2 seconds', '4 seconds', '1 second', '8 seconds'],
          why: 'n double → (2n)² = 4n². Chaar guna waqt.',
        },
      },
      {
        title: 'Daur',
        summary: 'Chaaron, ek hi computer, ek hi input.',
        intro: [
          'Chaaron algorithms ko ek hi computer par (yahan ek farzi machine jo 2,000 qadam fi second karti hai) ek hi input size n ke saath daurayein.',
          'Chhotay n par sab foran khatam ho jaate hain. n barhta hai to farq bohat bara ho jaata hai. Big-O ka yahi asal nuqta hai.',
        ],
        steps: [
          'Chaar lanes, har complexity ki ek. Har ek ko f(n) qadam karne hain.',
          'Chalo! Har bar ek hi raftaar se bharti hai: 2,000 qadam fi second.',
          'O(1) aur O(n) taqreeban foran khatam; O(n log n) qareeb peechay.',
          'O(n²) abhi tak chal raha hai, sab se bohat peechay.',
          'Ab n ko 1,000 karein aur dobara shuru karein. Farq aur bhi bara ho jaata hai.',
        ],
        question: {
          q: 'Bohat baray input ke liye pehle kaun khatam karega?',
          options: ['O(n²)', 'O(n log n)', 'Hamesha barabar', 'Sirf computer par munhasir'],
          why: 'Baray n par n log n, n² se kahin aahista barhta hai, hardware jo bhi ho.',
        },
      },
    ],
    quiz: [
      {
        q: 'n bara hone par sab se tez kaun barhta hai?',
        why: 'n², n log n se aagay nikalta hai, jo n se, jo constant se.',
      },
      {
        q: 'Do nested loops, dono saare n items par. Complexity kya hai?',
        why: 'n iterations × n iterations = n².',
      },
      {
        q: '`3n + 10` qadmon ka Big-O kya hai?',
        why: 'Big-O constants aur chhotay terms hata deta hai, O(n) bachta hai.',
      },
      {
        q: 'Hash map mein key dhoondna aam tor par…',
        why: 'Hash maps seedha sahi bucket par jaate hain: average mein constant time.',
      },
    ],
  },
};
