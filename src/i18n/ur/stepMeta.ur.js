// Roman Urdu for step names, "You'll learn" goals and "Good to know" tips (src/data/stepMeta.js).

export const UR_STEP_META = {
  regression: [
    {
      names: ['Data', 'Andaza', 'Slope', 'Intercept', 'Behtareen fit'],
      learn: ['Line fit kya predict karta hai', 'Slope yaani rise ÷ run', 'Intercept yaani shuru ki unchai', 'Andaze ko behtareen fit se milana'],
      tips: {
        2: 'Slope ki units hoti hain: “y fi x”. 0.3 slope ka matlab har izafi marla qeemat mein 0.3 crore barhata hai.',
        4: 'Seedha jawab dekhne ke liye Khud karein tab mein “Behtareen fit par le jayen” dabayein.',
      },
    },
    {
      names: ['Line', 'Ek residual', 'Saare residuals', 'Square karein', 'MSE'],
      learn: ['Residual kya hai', 'Errors square kyun hote hain', 'MSE line ko score kaise deta hai'],
      tips: { 3: 'Square karne se hisaab smooth bhi ho jaata hai, isi liye behtareen line ka seedha formula hai.' },
    },
    {
      names: ['Buri line', 'Khiskayein', 'Jaari rakhein', 'Taqreeban', 'Least squares'],
      learn: ['Least squares kya kam karta hai', 'Line behtar hone par MSE kaise girta hai', 'Seedha (closed-form) formula'],
      tips: { 4: 'Gradient descent (Chapter 3) formula ke bajaye chhotay chhotay qadam le kar isi line tak pohanchta hai.' },
    },
    {
      names: ['Saaf fit', 'Outlier aaya', 'Line jhuki', 'Bara square', 'Hal'],
      learn: ['Outlier pehchanna', 'Squared error isay kyun barhata hai', 'Outliers se kaise nimtein'],
      tips: { 4: 'Huber loss aur absolute error (L1) bari ghalti par seedha barhte hain, is liye ek outlier kam kheenchta hai.' },
    },
    {
      names: ['Mean line', 'Kul error', 'Behtareen line', 'Bacha error', 'R² score'],
      learn: ['Sirf mean wala baseline', 'R² yaani samjhaya gaya hissa', 'R² ki qeemat parhna'],
      tips: { 4: 'Naye data par R² negative bhi ho sakta hai, agar model mean se bhi bura kare.' },
    },
  ],
  clustering: [
    {
      names: ['Kachay points', 'Jhurmat dekhein', 'Groups ko label', 'Nuskha chahiye'],
      learn: ['Clustering kya karti hai', 'Unsupervised vs supervised'],
      tips: { 3: 'K-Means mashhoor nuskha hai. DBSCAN aur hierarchical clustering bhi aam hain.' },
    },
    {
      names: ['K chunein', 'Centroids rakhein', 'Pehla assign', 'Aakhri clusters', 'Elbow'],
      learn: ['K aap ka faisla kyun hai', 'Chhota aur bara K kya karta hai', 'Elbow method use karna'],
      tips: { 4: 'Silhouette score bhi K values ka muqabla karne ka aam tareeqa hai.' },
    },
    {
      names: ['Centroids', 'Naapein', 'Qareebi jeeta', 'Sab mil gaye', 'Connections'],
      learn: ['Euclidean faasla', 'Assign ka usool', 'Assignments kaisi dikhti hain'],
      tips: { 1: 'Kisi bhi step par diamonds ko drag kar ke centroids khud hilayein.' },
    },
    {
      names: ['Assign hue', 'Mean nikaalein', 'Khiskayein', 'Dobara assign', 'Dohraayein'],
      learn: ['Update ka usool', 'Points cluster kyun badalte hain', 'Assign–update ka loop'],
      tips: { 1: 'Mean woh point hai jo group tak kul squared faasla sab se kam karta hai, isi liye K-Means isay use karta hai.' },
    },
    {
      names: ['Random shuruaat', 'Assign 1', 'Update 1', 'Assign 2', 'Update 2', 'Round 3', 'Round 4', 'Converge'],
      learn: ['K-Means shuru se aakhir tak chalana', 'Phailao girta dekhna', 'Kab rukna hai'],
      tips: { 0: 'K-Means++ behtar shuru ke centroids chunta hai, is liye aksar kam rounds mein converge ho jaata hai.' },
    },
  ],
  'neural-network': [
    {
      names: ['Inputs', 'Weights', 'Zarb', 'Jama + bias', 'Activation', 'Output'],
      learn: ['Neuron kya hisaab karta hai', 'Bias ka kirdaar', 'Sigmoid kya karta hai'],
      tips: { 4: 'ReLU, yaani max(0, z), aaj kal deep networks mein sab se aam activation hai.' },
    },
    {
      names: ['Network', 'Positive', 'Negative', 'Taaqat', 'Random shuruaat'],
      learn: ['Layers aur connections', 'Positive vs negative weights', 'Seekhna matlab weights badalna'],
      tips: { 4: 'Kisi bhi connection par click kar ke usay chunein, phir slider se ghumaayein.' },
    },
    {
      names: ['Inputs', 'Hidden tak', 'tanh', 'Output tak', 'Prediction'],
      learn: ['Data baayen se daayen behta hai', 'Hidden activations', 'Aakhri prediction'],
      tips: { 2: 'Kisi neuron par mouse le jayen to us ka poora hisaab dikhega.' },
    },
    {
      names: ['Prediction', 'Error', 'Loss', 'Loss curve', 'Minimum'],
      learn: ['Error vs loss', 'Loss curve', 'Training ka maqsad'],
      tips: { 3: 'Classification ke liye squared error ki jagah cross-entropy loss use hota hai. Training wala lesson yahi use karta hai.' },
    },
    {
      names: ['Random weights', 'Loss naapein', 'Gradient', 'Ek qadam', 'Dohraayein', 'Seekh liya'],
      learn: ['Gradient descent', 'Learning rate', 'Loss curve parhna'],
      tips: { 2: 'Backpropagation calculus ka chain rule hai, layer ba layer lagaya gaya.' },
    },
  ],
  'big-o': [
    {
      names: ['O(n)', 'O(1)', 'O(n log n)', 'O(n²)', 'Growth curves'],
      learn: ['Hum qadam kyun ginte hain', 'Chaar aam qismein', 'Barhotri constants se zyada ahem'],
      tips: { 4: 'Big-O aam tor par worst case batata hai. Average case behtar ho sakta hai.' },
    },
    {
      names: ['Array', 'Chhalaang', '1 qadam', 'n double', 'Flat line'],
      learn: ['Constant time ka matlab', 'O(1) ki misaalein'],
      tips: { 1: 'Hash map lookups average mein O(1) hain, isi liye dictionaries itni tez hain.' },
    },
    {
      names: ['Array', 'Scan', 'n qadam', 'n double', 'Seedhi line'],
      learn: ['Linear scan', 'O(n) kaise barhta hai'],
      tips: { 3: 'Input parhna khud O(n) hai, is liye bohat se masle linear se tez hal nahi ho sakte.' },
    },
    {
      names: ['Torein', 'Jorein', 'Ginein', 'n double', 'Halka curve'],
      learn: ['Divide and conquer', 'log n levels kyun', 'Yeh n² se kyun behtar'],
      tips: { 0: 'Python ka sorted() Timsort use karta hai, jo O(n log n) hai.' },
    },
    {
      names: ['Joray', 'Nested loops', 'n² qadam', 'n double', 'Dhalwaan curve'],
      learn: ['Nested loops pehchanna', 'n² kaise phatta hai'],
      tips: { 3: 'Hash set aksar O(n²) jori ki talaash ko O(n) bana deta hai.' },
    },
    {
      names: ['Lanes', 'Chalo!', 'Tez finish', 'Peechay reh gaya', 'Bara n'],
      learn: ['Chaaron qismon ka muqabla', 'Bara n kyun ahem hai'],
      tips: { 0: 'Kisi lane par click kar ke shart lagayein ke kaun aakhir mein aayega.' },
    },
  ],
};
