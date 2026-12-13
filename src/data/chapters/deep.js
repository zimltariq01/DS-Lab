// Chapter 11: Deep Learning. Builds on chapter 3 (one small network). Text is written as { en, ur } pairs side by side.
const C = 'concept';
const T = 'technique';
const PR = 'problem';
const S = 'solution';
const R = 'recap';
const TRY = 'try it';

export default {
  id: 'deep-learning',
  num: 11,
  title: { en: 'Deep Learning', ur: 'Deep Learning' },
  blurb: {
    en: 'How deep networks see images and train well: convolutions, pooling, smarter optimisers and dropout.',
    ur: 'Gehre networks tasveerein kaise dekhte aur achi tarah train hote hain: convolutions, pooling, behtar optimisers aur dropout.',
  },
  diagram: 'deep',
  takeaways: [
    {
      en: 'A **convolution** slides a small **kernel** over an image; the same few weights detect a pattern anywhere.',
      ur: '**Convolution** ek chhote **kernel** ko tasveer par khiskata hai; wahi chand weights pattern ko kahin bhi pakar lete hain.',
    },
    {
      en: '**ReLU** keeps positives, **pooling** shrinks the map; stacking these builds a **CNN**.',
      ur: '**ReLU** musbat rakhta hai, **pooling** map chhota karti hai; inhein tah ba tah rakh kar **CNN** banta hai.',
    },
    {
      en: '**Momentum** and **Adam** reach the minimum faster and more smoothly than plain gradient descent.',
      ur: '**Momentum** aur **Adam** saada gradient descent se tez aur hamwaar tareeqe se minimum tak pohanchte hain.',
    },
    {
      en: '**Dropout** randomly switches neurons off in training, so the network cannot rely on any one of them.',
      ur: '**Dropout** training mein neurons ko random band karta hai, taake network kisi ek par bharosa na kare.',
    },
    {
      en: 'Watch validation loss: when it rises while training loss falls, the network is overfitting.',
      ur: 'Validation loss dekhein: jab yeh barhe aur training loss gire, network overfit kar raha hai.',
    },
  ],
  lessons: [
    {
      variant: 'conv',
      title: { en: 'Convolution', ur: 'Convolution' },
      summary: { en: 'A tiny filter slides across an image to find edges.', ur: 'Ek chhota filter tasveer par khisak kar kinare dhoondta hai.' },
      why: {
        en: 'Number-plate readers on the Motorway, X-ray screening and phone face unlock all start with convolutions finding edges and corners.',
        ur: 'Motorway par number plate parhne wale, X-ray screening aur phone ka face unlock sab convolutions se kinare aur kone dhoond kar shuru hote hain.',
      },
      intro: [
        {
          en: 'An image is a grid of numbers (0 = white, 1 = dark). A dense layer would need one weight per pixel per neuron. A **convolution** instead uses a small **kernel**, here 3 × 3, and slides it over the whole image.',
          ur: 'Tasveer numbers ka grid hai (0 = safaid, 1 = gehra). Dense layer ko har neuron ke liye har pixel ka weight chahiye. **Convolution** iske bajaye ek chhota **kernel**, yahan 3 × 3, poori tasveer par khiskata hai.',
        },
        {
          en: 'At each position: multiply the 9 pixels by the 9 kernel weights and add them up. The result is one pixel of the **feature map**.',
          ur: 'Har jagah: 9 pixels ko 9 kernel weights se zarb dein aur jorein. Natija **feature map** ka ek pixel hai.',
        },
      ],
      steps: [
        {
          en: 'A 12 × 12 image of a handwritten 7 (made by hand for this lesson).',
          ur: 'Haath se likhe 7 ki 12 × 12 tasveer (is lesson ke liye haath se bani).',
        },
        {
          en: 'A 3 × 3 **kernel** for vertical edges: positive on the left, negative on the right.',
          ur: 'Khare kinaron ke liye 3 × 3 **kernel**: baayen musbat, daayen manfi.',
        },
        {
          en: 'Lay it on one patch, multiply pixel by weight and add: one number. Big where dark meets light from left to right.',
          ur: 'Isay ek tukre par rakhein, pixel ko weight se zarb de kar jorein: ek number. Jahan baayen se daayen gehra roshan se mile wahan bara.',
        },
        {
          en: 'Slide it everywhere: the **feature map** lights up along the vertical edges of the stroke.',
          ur: 'Har jagah khiskayein: **feature map** stroke ke khare kinaron par roshan hota hai.',
        },
        {
          en: 'Other kernels find other things: horizontal edges, blur. A CNN learns its kernels from data instead of us choosing them.',
          ur: 'Doosre kernels doosri cheezein dhoondte hain: lete kinare, blur. CNN apne kernels hamare chunne ke bajaye data se seekhta hai.',
        },
      ],
      question: {
        q: {
          en: 'A 3 × 3 kernel on a 12 × 12 image (no padding, stride 1) gives a feature map of size…',
          ur: '12 × 12 tasveer par 3 × 3 kernel (padding nahi, stride 1) ka feature map kitna bara?',
        },
        options: [
          { en: '12 × 12', ur: '12 × 12' },
          { en: '10 × 10', ur: '10 × 10' },
          { en: '9 × 9', ur: '9 × 9' },
          { en: '4 × 4', ur: '4 × 4' },
        ],
        answer: 1,
        why: { en: '12 − 3 + 1 = 10 positions in each direction.', ur: 'Har simt mein 12 − 3 + 1 = 10 jagahein.' },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\n\nkernel = np.array([[1, 0, -1],\n                   [1, 0, -1],\n                   [1, 0, -1]])' },
        { s: [2, 3], c: '\nout = np.zeros((10, 10))\nfor i in range(10):\n    for j in range(10):\n        out[i, j] = (img[i:i+3, j:j+3] * kernel).sum()' },
        { s: [4], c: '\nimport torch.nn as nn\nconv = nn.Conv2d(in_channels=1, out_channels=8, kernel_size=3)   # 8 learned kernels' },
      ],
      codeR: [
        { s: [0, 1], c: 'kernel <- matrix(c(1, 1, 1, 0, 0, 0, -1, -1, -1), nrow = 3)' },
        { s: [2, 3], c: '\nout <- matrix(0, 10, 10)\nfor (i in 1:10) for (j in 1:10)\n  out[i, j] <- sum(img[i:(i + 2), j:(j + 2)] * kernel)' },
        { s: [4], c: '\nlibrary(keras)\nlayer_conv_2d(filters = 8, kernel_size = c(3, 3), input_shape = c(12, 12, 1))' },
      ],
      meta: {
        names: [
          { en: 'Image', ur: 'Tasveer' },
          { en: 'Kernel', ur: 'Kernel' },
          { en: 'One patch', ur: 'Ek tukra' },
          { en: 'Feature map', ur: 'Feature map' },
          { en: 'Other kernels', ur: 'Doosre kernels' },
        ],
        tags: [C, C, T, T, TRY],
        learn: [
          { en: 'Images as numbers', ur: 'Tasveer bataur numbers' },
          { en: 'How a convolution is computed', ur: 'Convolution kaise nikalti hai' },
          { en: 'Kernels detect features', ur: 'Kernels features pakarte hain' },
        ],
        learnAt: [0, 2, 4],
        tips: {
          3: {
            en: 'The same 9 weights are used at every position (weight sharing). That is why CNNs need far fewer parameters than dense nets.',
            ur: 'Wahi 9 weights har jagah use hote hain (weight sharing). Isi liye CNNs ko dense nets se kahin kam parameters chahiye.',
          },
        },
      },
    },
    {
      variant: 'pool',
      title: { en: 'ReLU, pooling and the CNN', ur: 'ReLU, pooling aur CNN' },
      summary: { en: 'Keep the strong signals, shrink the map, stack the layers.', ur: 'Taqatwar signals rakhein, map chhota karein, layers tah ba tah.' },
      why: {
        en: 'Crop-disease apps that farmers use from a single phone photo run a stack of exactly these layers, small enough to fit on the phone.',
        ur: 'Kisaan jo fasal ki beemari wali apps ek phone photo se use karte hain, woh bilkul inhi layers ka dher chalati hain, itna chhota ke phone mein aa jaye.',
      },
      intro: [
        {
          en: 'After a convolution, **ReLU** sets negative values to 0: only “this pattern is here” survives. **Max pooling** then keeps the largest value in each 2 × 2 block, halving width and height.',
          ur: 'Convolution ke baad **ReLU** manfi values ko 0 kar deta hai: sirf “yeh pattern yahan hai” bachta hai. Phir **max pooling** har 2 × 2 block ki sab se bari value rakhti hai, choraai aur unchaai aadhi.',
        },
        {
          en: 'Stack conv → ReLU → pool a few times, then a dense layer and **softmax** turn the features into class probabilities. That is a **CNN** (convolutional neural network).',
          ur: 'Conv → ReLU → pool ko chand dafa tah ba tah rakhein, phir dense layer aur **softmax** features ko class probabilities mein badalte hain. Yeh **CNN** (convolutional neural network) hai.',
        },
      ],
      steps: [
        {
          en: 'The 10 × 10 feature map from the vertical-edge kernel: orange positive, teal negative.',
          ur: 'Khare kinare wale kernel ka 10 × 10 feature map: orange musbat, teal manfi.',
        },
        { en: '**ReLU**: every negative becomes 0.', ur: '**ReLU**: har manfi 0 ban jaata hai.' },
        {
          en: '**Max pooling** 2 × 2: keep the biggest of each block. 10 × 10 becomes 5 × 5.',
          ur: '2 × 2 **max pooling**: har block ka sab se bara rakhein. 10 × 10 se 5 × 5.',
        },
        {
          en: 'Stack the blocks: conv, ReLU, pool, again, then flatten into a dense layer. The parameter count stays small.',
          ur: 'Blocks tah ba tah: conv, ReLU, pool, dobara, phir flatten kar ke dense layer. Parameters ki ginti chhoti rehti hai.',
        },
        {
          en: '**Softmax** turns the final scores into probabilities that add up to 1: here “7” wins.',
          ur: '**Softmax** aakhri scores ko probabilities banata hai jin ka jor 1 hai: yahan “7” jeetta hai.',
        },
      ],
      question: {
        q: { en: 'Max pooling 2 × 2 on a 10 × 10 map gives…', ur: '10 × 10 map par 2 × 2 max pooling se…' },
        options: [
          { en: '10 × 10', ur: '10 × 10' },
          { en: '8 × 8', ur: '8 × 8' },
          { en: '5 × 5', ur: '5 × 5' },
          { en: '20 × 20', ur: '20 × 20' },
        ],
        answer: 2,
        why: { en: 'Each 2 × 2 block becomes one value, so each side halves.', ur: 'Har 2 × 2 block ek value banta hai, is liye har taraf aadhi.' },
      },
      code: [
        { s: [0, 1], c: 'import numpy as np\nfmap = np.maximum(fmap, 0)                  # ReLU' },
        { s: [2], c: '\npooled = fmap.reshape(5, 2, 5, 2).max(axis=(1, 3))   # 2 × 2 max pool' },
        {
          s: [3, 4],
          c: '\nimport torch.nn as nn\ncnn = nn.Sequential(\n    nn.Conv2d(1, 8, 3), nn.ReLU(), nn.MaxPool2d(2),\n    nn.Conv2d(8, 16, 3), nn.ReLU(), nn.MaxPool2d(2),\n    nn.Flatten(), nn.LazyLinear(10))     # softmax is inside the loss',
        },
      ],
      codeR: [
        { s: [0, 1], c: 'fmap <- pmax(fmap, 0)                         # ReLU' },
        { s: [2], c: '\npooled <- matrix(0, 5, 5)\nfor (i in 1:5) for (j in 1:5)\n  pooled[i, j] <- max(fmap[(2*i - 1):(2*i), (2*j - 1):(2*j)])' },
        {
          s: [3, 4],
          c: '\nlibrary(keras)\nmodel <- keras_model_sequential() |>\n  layer_conv_2d(8, c(3, 3), activation = "relu") |> layer_max_pooling_2d() |>\n  layer_conv_2d(16, c(3, 3), activation = "relu") |> layer_max_pooling_2d() |>\n  layer_flatten() |> layer_dense(10, activation = "softmax")',
        },
      ],
      meta: {
        names: [
          { en: 'Feature map', ur: 'Feature map' },
          { en: 'ReLU', ur: 'ReLU' },
          { en: 'Max pool', ur: 'Max pool' },
          { en: 'Stack', ur: 'Tah ba tah' },
          { en: 'Softmax', ur: 'Softmax' },
        ],
        tags: [C, T, T, C, R],
        learn: [
          { en: 'What ReLU does', ur: 'ReLU kya karta hai' },
          { en: 'Why we pool', ur: 'Pooling kyun' },
          { en: 'The CNN recipe', ur: 'CNN ki tarkeeb' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          2: {
            en: 'Pooling also makes the network a little tolerant of small shifts: a 7 moved one pixel still gives similar pooled values.',
            ur: 'Pooling network ko chhote khiskaav ke liye bhi bardasht wala banati hai: ek pixel khiska 7 bhi milti julti pooled values deta hai.',
          },
        },
      },
    },
    {
      variant: 'optim',
      title: { en: 'Optimisers: momentum and Adam', ur: 'Optimisers: momentum aur Adam' },
      summary: { en: 'Smarter steps down a stretched loss valley.', ur: 'Lambi khinchi loss waadi mein behtar qadam.' },
      why: {
        en: 'Large language and image models would take months longer to train with plain gradient descent. Adam is the default optimiser in most deep-learning projects.',
        ur: 'Baray language aur image models saada gradient descent se mahinon zyada mein train hote. Zyada tar deep-learning projects mein Adam default optimiser hai.',
      },
      intro: [
        {
          en: 'Real loss surfaces are often long, narrow valleys: steep across, gentle along. Plain gradient descent bounces from wall to wall and crawls along the floor.',
          ur: 'Asal loss surfaces aksar lambi, tang waadiyan hoti hain: aar paar dhalwan tez, lambai mein halki. Saada gradient descent deewar se deewar takraata aur farsh par rengta hai.',
        },
        {
          en: '**Momentum** keeps a running velocity, so zig-zags cancel and progress along the valley adds up. **Adam** also scales each direction by its recent gradient size, taking big steps where the slope is gentle.',
          ur: '**Momentum** chalti hui raftaar rakhta hai, is liye zig-zag khatam aur waadi ke saath pesh raft jama hoti hai. **Adam** har simt ko us ke haaliya gradient size se scale bhi karta hai, halki dhalwan par baray qadam.',
        },
      ],
      steps: [
        {
          en: 'A stretched bowl: contour lines of the loss. The minimum is the centre.',
          ur: 'Khincha hua piyala: loss ki contour lines. Minimum markaz mein hai.',
        },
        {
          en: 'Plain gradient descent: big bounces across the valley, slow progress along it.',
          ur: 'Saada gradient descent: waadi ke aar paar baray uchhal, lambai mein dheemi pesh raft.',
        },
        {
          en: '**Momentum**: velocity builds along the valley and the bounces damp out.',
          ur: '**Momentum**: waadi ke saath raftaar banti hai aur uchhal tham jaate hain.',
        },
        {
          en: '**Adam**: per-direction step sizes, a fairly direct path to the minimum.',
          ur: '**Adam**: har simt ka apna qadam, minimum tak kaafi seedha raasta.',
        },
        {
          en: 'Compare the loss after 60 steps. Raise the learning rate in Try it: plain GD soon diverges.',
          ur: '60 qadam baad loss ka muqabla karein. Try it mein learning rate barhayein: saada GD jaldi bhatak jaata hai.',
        },
      ],
      question: {
        q: { en: 'What does momentum add to gradient descent?', ur: 'Momentum gradient descent mein kya jorta hai?' },
        options: [
          { en: 'A random jump each step', ur: 'Har qadam random chhalang' },
          { en: 'A running average of past gradients (velocity)', ur: 'Pichle gradients ka chalta average (raftaar)' },
          { en: 'A bigger dataset', ur: 'Bara dataset' },
          { en: 'More layers', ur: 'Zyada layers' },
        ],
        answer: 1,
        why: {
          en: 'The velocity remembers past directions: consistent ones add up, alternating ones cancel.',
          ur: 'Raftaar pichli simtein yaad rakhti hai: mustaqil simtein jama, badalti simtein khatam.',
        },
      },
      code: [
        {
          s: [0, 1],
          c: 'import numpy as np\ngrad = lambda p: np.array([0.02 * p[0], 2.0 * p[1]])  # loss = 0.01x² + y²\np = np.array([-9.0, 2.5])\nfor _ in range(60):\n    p -= 0.9 * grad(p)',
        },
        { s: [2], c: '\nv = np.zeros(2)\nfor _ in range(60):\n    v = 0.9 * v + grad(p)\n    p -= 0.2 * v' },
        { s: [3, 4], c: '\nimport torch\nopt = torch.optim.Adam(model.parameters(), lr=1e-3)\nloss.backward(); opt.step(); opt.zero_grad()' },
      ],
      codeR: [
        { s: [0, 1], c: 'grad <- function(p) c(0.02 * p[1], 2 * p[2])\np <- c(-9, 2.5)\nfor (k in 1:60) p <- p - 0.9 * grad(p)' },
        { s: [2], c: '\nv <- c(0, 0)\nfor (k in 1:60) { v <- 0.9 * v + grad(p); p <- p - 0.2 * v }' },
        { s: [3, 4], c: '\nlibrary(keras)\nmodel |> compile(optimizer = optimizer_adam(learning_rate = 1e-3), loss = "binary_crossentropy")' },
      ],
      meta: {
        names: [
          { en: 'The valley', ur: 'Waadi' },
          { en: 'Plain GD', ur: 'Saada GD' },
          { en: 'Momentum', ur: 'Momentum' },
          { en: 'Adam', ur: 'Adam' },
          { en: 'Compare', ur: 'Muqabla' },
        ],
        tags: [C, PR, S, S, TRY],
        learn: [
          { en: 'Why plain GD zig-zags', ur: 'Saada GD zig-zag kyun' },
          { en: 'Momentum', ur: 'Momentum' },
          { en: 'Adam', ur: 'Adam' },
        ],
        learnAt: [1, 2, 3],
        tips: {
          1: {
            en: 'In practice we use mini-batches (stochastic gradient descent): each step uses a random slice of the data, adding a little noise.',
            ur: 'Amal mein hum mini-batches (stochastic gradient descent) use karte hain: har qadam data ka random hissa leta hai, thora noise jorte hue.',
          },
        },
      },
    },
    {
      variant: 'dropout',
      title: { en: 'Overfitting and dropout', ur: 'Overfitting aur dropout' },
      summary: { en: 'Switch neurons off at random so the network generalises.', ur: 'Neurons random band karein taake network aam ho sake.' },
      why: {
        en: 'Big networks have enough capacity to memorise every training example. Dropout, early stopping and more data are the standard ways teams keep them honest.',
        ur: 'Baray networks mein har training misaal ratt lene ki salahiyat hoti hai. Dropout, early stopping aur zyada data teams ke aam tareeqe hain unhein imaandar rakhne ke.',
      },
      intro: [
        {
          en: 'We train a network with 40 hidden neurons on the noisy two-class points from chapter 10 (70 train, 30 validation). With so many neurons it can memorise the noise.',
          ur: 'Hum 40 hidden neurons wala network chapter 10 ke noise wale do-class points par train karte hain (70 train, 30 validation). Itne neurons ke saath yeh noise ratt sakta hai.',
        },
        {
          en: '**Dropout** switches off each hidden neuron with probability p on every training step. No neuron can rely on a specific partner, so the network learns sturdier patterns. At test time all neurons are used.',
          ur: '**Dropout** har training step par har hidden neuron ko p imkaan se band karta hai. Koi neuron kisi khaas saathi par bharosa nahi kar sakta, is liye network mazboot patterns seekhta hai. Test par saare neurons use hote hain.',
        },
      ],
      steps: [
        { en: 'The network: 2 inputs, 40 hidden neurons (8 drawn here), 1 output.', ur: 'Network: 2 inputs, 40 hidden neurons (yahan 8 dikhaye), 1 output.' },
        {
          en: 'Train without dropout: training loss keeps falling, but **validation loss** turns and climbs. Overfitting.',
          ur: 'Dropout ke baghair train karein: training loss girta rehta hai, magar **validation loss** mur kar barhta hai. Overfitting.',
        },
        {
          en: 'With **dropout** each step trains a different thinned network: some neurons are greyed out at random.',
          ur: '**Dropout** ke saath har step ek mukhtalif patla network train karta hai: kuch neurons random grey hain.',
        },
        {
          en: 'Training loss stays higher, but validation loss stays low and flat. A better model for new data.',
          ur: 'Training loss zyada rehta hai, magar validation loss kam aur seedha. Naye data ke liye behtar model.',
        },
        {
          en: 'Another simple fix: **early stopping**, stop at the epoch where validation loss is lowest.',
          ur: 'Ek aur saada hal: **early stopping**, us epoch par ruk jaayein jahan validation loss sab se kam ho.',
        },
      ],
      question: {
        q: {
          en: 'Training loss falls but validation loss rises. Which would help?',
          ur: 'Training loss girta hai magar validation loss barhta hai. Kya madad karega?',
        },
        options: [
          { en: 'Train for longer', ur: 'Zyada der train karein' },
          { en: 'Add dropout or stop earlier', ur: 'Dropout jorein ya pehle ruk jaayein' },
          { en: 'Add more neurons', ur: 'Zyada neurons jorein' },
          { en: 'Remove the validation set', ur: 'Validation set hata dein' },
        ],
        answer: 1,
        why: {
          en: 'The network is overfitting; dropout and early stopping both reduce it.',
          ur: 'Network overfit kar raha hai; dropout aur early stopping dono isay kam karte hain.',
        },
      },
      code: [
        { s: [0, 1], c: 'import torch.nn as nn\nnet = nn.Sequential(nn.Linear(2, 40), nn.Tanh(), nn.Linear(40, 1))' },
        {
          s: [2, 3],
          c: '\nnet = nn.Sequential(nn.Linear(2, 40), nn.Tanh(), nn.Dropout(p=0.5), nn.Linear(40, 1))\nnet.train()   # dropout on\nnet.eval()    # dropout off for predictions',
        },
        { s: [4], c: '\nbest = min(range(len(val_loss)), key=val_loss.__getitem__)   # early stopping epoch' },
      ],
      codeR: [
        {
          s: [0, 1],
          c: 'library(keras)\nmodel <- keras_model_sequential() |>\n  layer_dense(40, activation = "tanh", input_shape = 2) |>\n  layer_dense(1, activation = "sigmoid")',
        },
        {
          s: [2, 3],
          c: '\nmodel <- keras_model_sequential() |>\n  layer_dense(40, activation = "tanh", input_shape = 2) |>\n  layer_dropout(rate = 0.5) |>\n  layer_dense(1, activation = "sigmoid")',
        },
        { s: [4], c: '\nfit(model, x, y, validation_split = 0.3,\n    callbacks = list(callback_early_stopping(patience = 20, restore_best_weights = TRUE)))' },
      ],
      meta: {
        names: [
          { en: 'Network', ur: 'Network' },
          { en: 'Overfit', ur: 'Overfit' },
          { en: 'Dropout', ur: 'Dropout' },
          { en: 'Better val', ur: 'Behtar val' },
          { en: 'Early stop', ur: 'Early stop' },
        ],
        tags: [C, PR, S, S, T],
        learn: [
          { en: 'Read train vs validation loss', ur: 'Train vs validation loss parhna' },
          { en: 'How dropout works', ur: 'Dropout kaise kaam karta hai' },
          { en: 'Early stopping', ur: 'Early stopping' },
        ],
        learnAt: [1, 2, 4],
        tips: {
          2: {
            en: 'During training, kept neurons are scaled up by 1/(1 − p) so the expected signal matches test time.',
            ur: 'Training mein bache neurons 1/(1 − p) se barhaaye jaate hain taake signal test ke barabar rahe.',
          },
        },
      },
    },
  ],
  quiz: [
    {
      q: { en: 'Why do CNNs need far fewer weights than dense layers on images?', ur: 'Tasveeron par CNNs ko dense layers se kahin kam weights kyun chahiye?' },
      options: [
        { en: 'They ignore most pixels', ur: 'Yeh zyada tar pixels ignore karte hain' },
        { en: 'The same small kernel is shared across all positions', ur: 'Wahi chhota kernel har jagah share hota hai' },
        { en: 'They only work on black-and-white images', ur: 'Yeh sirf black-and-white tasveeron par chalte hain' },
        { en: 'They have no biases', ur: 'In mein biases nahi' },
      ],
      answer: 1,
      why: {
        en: 'Weight sharing: one 3 × 3 kernel (9 weights) scans the entire image.',
        ur: 'Weight sharing: ek 3 × 3 kernel (9 weights) poori tasveer scan karta hai.',
      },
    },
    {
      q: { en: 'ReLU of [−2, 0.5, 3, −0.1] is…', ur: '[−2, 0.5, 3, −0.1] ka ReLU…' },
      options: [
        { en: '[0, 0.5, 3, 0]', ur: '[0, 0.5, 3, 0]' },
        { en: '[2, 0.5, 3, 0.1]', ur: '[2, 0.5, 3, 0.1]' },
        { en: '[−2, 0, 3, 0]', ur: '[−2, 0, 3, 0]' },
        { en: '[0, 1, 1, 0]', ur: '[0, 1, 1, 0]' },
      ],
      answer: 0,
      why: { en: 'ReLU(x) = max(0, x).', ur: 'ReLU(x) = max(0, x).' },
    },
    {
      q: { en: 'Softmax outputs always…', ur: 'Softmax ke outputs hamesha…' },
      options: [
        { en: 'add up to 1', ur: 'jor kar 1 hote hain' },
        { en: 'are 0 or 1', ur: '0 ya 1 hote hain' },
        { en: 'are negative', ur: 'manfi hote hain' },
        { en: 'equal the inputs', ur: 'inputs ke barabar hote hain' },
      ],
      answer: 0,
      why: {
        en: 'Softmax exponentiates and normalises, giving a probability for each class.',
        ur: 'Softmax exponent le kar normalise karta hai, har class ki probability deta hai.',
      },
    },
    {
      q: { en: 'Which optimiser adapts the step size for each parameter separately?', ur: 'Kaun sa optimiser har parameter ka qadam alag adapt karta hai?' },
      options: [
        { en: 'Plain gradient descent', ur: 'Saada gradient descent' },
        { en: 'Momentum', ur: 'Momentum' },
        { en: 'Adam', ur: 'Adam' },
        { en: 'None', ur: 'Koi nahi' },
      ],
      answer: 2,
      why: {
        en: 'Adam divides by a running average of squared gradients for each parameter.',
        ur: 'Adam har parameter ke liye squared gradients ke chalte average se taqseem karta hai.',
      },
    },
    {
      q: { en: 'Dropout is used…', ur: 'Dropout use hota hai…' },
      options: [
        { en: 'only when making predictions', ur: 'sirf predictions banate waqt' },
        { en: 'only during training', ur: 'sirf training ke dauran' },
        { en: 'to delete data rows', ur: 'data rows mitaane ke liye' },
        { en: 'to speed up inference', ur: 'inference tez karne ke liye' },
      ],
      answer: 1,
      why: {
        en: 'Neurons are dropped while training; at prediction time the full network is used.',
        ur: 'Neurons training mein band hote hain; prediction par poora network use hota hai.',
      },
    },
  ],
};
