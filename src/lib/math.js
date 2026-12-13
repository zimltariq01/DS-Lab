// All the maths behind DS Lab, in plain JavaScript. No libraries, no backend.

/* ---------- Random numbers you can repeat ---------- */

// mulberry32: a tiny seeded random generator, so diagrams look the same on every visit.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Normal distribution via Box-Muller.
export function gauss(rand) {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const round = (v, d = 2) => {
  const f = 10 ** d;
  return Math.round(v * f) / f;
};

// Readable rounding for any unit: about 3 significant figures.
export const sig = (v) => {
  const a = Math.abs(v);
  if (a >= 100) return Math.round(v);
  if (a >= 10) return round(v, 1);
  if (a >= 1) return round(v, 2);
  return round(v, 3);
};

/* ---------- Linear regression ---------- */

export function mean(xs) {
  return xs.reduce((s, x) => s + x, 0) / (xs.length || 1);
}

// Ordinary least squares for y = m x + b.
export function linearFit(points) {
  const n = points.length;
  if (n < 2) return { m: 0, b: points[0]?.y ?? 0 };
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  let num = 0;
  let den = 0;
  for (const p of points) {
    num += (p.x - mx) * (p.y - my);
    den += (p.x - mx) ** 2;
  }
  const m = den === 0 ? 0 : num / den;
  return { m, b: my - m * mx };
}

export const predict = (line, x) => line.m * x + line.b;

export function residuals(points, line) {
  return points.map((p) => p.y - predict(line, p.x));
}

export function sse(points, line) {
  return residuals(points, line).reduce((s, r) => s + r * r, 0);
}

export function mse(points, line) {
  return sse(points, line) / (points.length || 1);
}

export function rSquared(points, line) {
  const my = mean(points.map((p) => p.y));
  const sst = points.reduce((s, p) => s + (p.y - my) ** 2, 0);
  if (sst === 0) return 1;
  return 1 - sse(points, line) / sst;
}

export function lerpLine(a, b, t) {
  return { m: a.m + (b.m - a.m) * t, b: a.b + (b.b - a.b) * t };
}

// Points scattered around a line, inside a 0..10 box.
export function noisyLine(seed, n = 9, m = 0.6, b = 2, noise = 0.9) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const x = 0.8 + (i * 8.4) / (n - 1) + (r() - 0.5) * 0.4;
    const y = clamp(m * x + b + gauss(r) * noise, 0.3, 9.7);
    pts.push({ id: i, x: round(x, 2), y: round(y, 2) });
  }
  return pts;
}

/* ---------- K-Means ---------- */

export const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

export function makeBlobs(seed = 7, perBlob = 12) {
  const r = rng(seed);
  // Three blob centres placed apart, nudged by the seed.
  const centres = [
    { x: 2.6 + r() * 1.2, y: 2.6 + r() * 1.5 },
    { x: 7.2 + r() * 1.0, y: 3.0 + r() * 1.4 },
    { x: 4.4 + r() * 1.6, y: 7.2 + r() * 1.0 },
  ];
  const pts = [];
  centres.forEach((c, g) => {
    for (let i = 0; i < perBlob; i++) {
      pts.push({
        id: pts.length,
        group: g,
        x: clamp(c.x + gauss(r) * 0.85, 0.3, 9.7),
        y: clamp(c.y + gauss(r) * 0.85, 0.3, 9.7),
      });
    }
  });
  return { points: pts, centres };
}

export function nearest(p, centroids) {
  let best = 0;
  let bestD = Infinity;
  centroids.forEach((c, i) => {
    const d = dist2(p, c);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

export function assign(points, centroids) {
  return points.map((p) => nearest(p, centroids));
}

export function updateCentroids(points, labels, centroids) {
  return centroids.map((c, k) => {
    const mine = points.filter((_, i) => labels[i] === k);
    if (!mine.length) return c; // an empty cluster keeps its place
    return { x: mean(mine.map((p) => p.x)), y: mean(mine.map((p) => p.y)) };
  });
}

export function inertia(points, labels, centroids) {
  return points.reduce((s, p, i) => s + dist2(p, centroids[labels[i]]), 0);
}

// Deliberately "naive" start: K points picked by the seed, so the algorithm
// has real work to do and you can watch it improve.
export function initCentroids(points, k, seed = 3) {
  const r = rng(seed * 97 + k);
  const idx = new Set();
  while (idx.size < Math.min(k, points.length)) idx.add(Math.floor(r() * points.length));
  return [...idx].map((i) => ({ x: points[i].x, y: points[i].y }));
}

// Every intermediate state of K-Means:
// { phase: 'init' | 'assign' | 'update' | 'done', centroids, labels, iter, changed }
export function kmeansHistory(points, k, seed = 3, maxIter = 12) {
  let centroids = initCentroids(points, k, seed);
  let labels = null;
  const hist = [{ phase: 'init', centroids, labels: null, iter: 0, changed: points.length }];
  for (let iter = 1; iter <= maxIter; iter++) {
    const next = assign(points, centroids);
    const changed = labels ? next.filter((l, i) => l !== labels[i]).length : points.length;
    labels = next;
    if (changed === 0 && iter > 1) {
      hist.push({ phase: 'done', centroids, labels, iter, changed: 0 });
      break;
    }
    hist.push({ phase: 'assign', centroids, labels, iter, changed });
    centroids = updateCentroids(points, labels, centroids);
    hist.push({ phase: 'update', centroids, labels, iter, changed });
  }
  if (hist[hist.length - 1].phase !== 'done') {
    const last = hist[hist.length - 1];
    hist.push({ ...last, phase: 'done' });
  }
  return hist;
}

export function kmeans(points, k, seed = 3) {
  const h = kmeansHistory(points, k, seed, 30);
  return h[h.length - 1];
}

/* ---------- Tiny neural network ---------- */

export const sigmoid = (z) => 1 / (1 + Math.exp(-z));
export const tanh = Math.tanh;

// A single neuron: weighted sum, plus bias, then sigmoid.
export function neuron(inputs, weights, bias) {
  const products = inputs.map((x, i) => x * weights[i]);
  const z = products.reduce((s, v) => s + v, 0) + bias;
  return { products, z, out: sigmoid(z) };
}

// A 2 -> H -> 1 network: tanh hidden layer, sigmoid output.
export function makeNet(hidden = 3, seed = 11) {
  const r = rng(seed);
  const w = () => (r() * 2 - 1) * 1.2;
  return {
    hidden,
    W1: Array.from({ length: hidden }, () => [w(), w()]),
    b1: Array.from({ length: hidden }, () => w() * 0.3),
    W2: Array.from({ length: hidden }, () => w()),
    b2: 0,
  };
}

export function cloneNet(n) {
  return { hidden: n.hidden, W1: n.W1.map((r) => [...r]), b1: [...n.b1], W2: [...n.W2], b2: n.b2 };
}

export function forward(net, x) {
  const z1 = net.W1.map((row, j) => row[0] * x[0] + row[1] * x[1] + net.b1[j]);
  const h = z1.map(tanh);
  const z2 = h.reduce((s, v, j) => s + v * net.W2[j], 0) + net.b2;
  return { z1, h, z2, y: sigmoid(z2) };
}

// Binary cross-entropy averaged over the data.
export function netLoss(net, data) {
  let s = 0;
  for (const d of data) {
    const y = clamp(forward(net, d.x).y, 1e-7, 1 - 1e-7);
    s += -(d.t * Math.log(y) + (1 - d.t) * Math.log(1 - y));
  }
  return s / data.length;
}

// One step of full-batch gradient descent. Returns a new net.
export function trainStep(net, data, lr = 0.5) {
  const H = net.hidden;
  const gW1 = Array.from({ length: H }, () => [0, 0]);
  const gb1 = new Array(H).fill(0);
  const gW2 = new Array(H).fill(0);
  let gb2 = 0;
  for (const d of data) {
    const f = forward(net, d.x);
    const dz2 = f.y - d.t; // sigmoid + cross-entropy gradient
    gb2 += dz2;
    for (let j = 0; j < H; j++) {
      gW2[j] += dz2 * f.h[j];
      const dz1 = dz2 * net.W2[j] * (1 - f.h[j] ** 2);
      gb1[j] += dz1;
      gW1[j][0] += dz1 * d.x[0];
      gW1[j][1] += dz1 * d.x[1];
    }
  }
  const n = data.length;
  const out = cloneNet(net);
  for (let j = 0; j < H; j++) {
    out.W2[j] -= (lr * gW2[j]) / n;
    out.b1[j] -= (lr * gb1[j]) / n;
    out.W1[j][0] -= (lr * gW1[j][0]) / n;
    out.W1[j][1] -= (lr * gW1[j][1]) / n;
  }
  out.b2 -= (lr * gb2) / n;
  return out;
}

export function accuracy(net, data) {
  const ok = data.filter((d) => (forward(net, d.x).y > 0.5 ? 1 : 0) === d.t).length;
  return ok / data.length;
}

// Two classes in a checkerboard of four corners (XOR): a straight line can't
// split them, so the hidden layer has to do some work.
export function xorData(seed = 5, per = 10) {
  const r = rng(seed);
  const corners = [
    { c: [-0.55, -0.55], t: 0 },
    { c: [0.55, 0.55], t: 0 },
    { c: [-0.55, 0.55], t: 1 },
    { c: [0.55, -0.55], t: 1 },
  ];
  const data = [];
  for (const k of corners) {
    for (let i = 0; i < per; i++) {
      data.push({
        x: [clamp(k.c[0] + gauss(r) * 0.17, -0.95, 0.95), clamp(k.c[1] + gauss(r) * 0.17, -0.95, 0.95)],
        t: k.t,
      });
    }
  }
  return data;
}

/* ---------- Big-O ---------- */

export const COMPLEXITIES = [
  { id: 'o1', label: 'O(1)', name: 'constant', f: () => 1 },
  { id: 'ologn', label: 'O(log n)', name: 'logarithmic', f: (n) => Math.max(1, Math.ceil(Math.log2(n))) },
  { id: 'on', label: 'O(n)', name: 'linear', f: (n) => n },
  { id: 'onlogn', label: 'O(n log n)', name: 'linearithmic', f: (n) => Math.max(1, Math.round(n * Math.log2(Math.max(n, 2)))) },
  { id: 'on2', label: 'O(n²)', name: 'quadratic', f: (n) => n * n },
];

export const complexity = (id) => COMPLEXITIES.find((c) => c.id === id);

export function formatNum(v) {
  if (v >= 1e9) return round(v / 1e9, 1) + 'B';
  if (v >= 1e6) return round(v / 1e6, 1) + 'M';
  if (v >= 1e4) return round(v / 1e3, 1) + 'k';
  return Math.round(v).toLocaleString();
}

/* ---------- Logistic regression ---------- */

// p(class 1 | x) for weights w = [w1, w2, ...] and bias b.
export function logistic(w, b, x) {
  let z = b;
  for (let i = 0; i < w.length; i++) z += w[i] * x[i];
  return sigmoid(z);
}

// Mean log loss (binary cross-entropy) for data [{ x: [...], t: 0 | 1 }].
export function logLoss(w, b, data) {
  let s = 0;
  for (const d of data) {
    const p = clamp(logistic(w, b, d.x), 1e-7, 1 - 1e-7);
    s += -(d.t * Math.log(p) + (1 - d.t) * Math.log(1 - p));
  }
  return s / (data.length || 1);
}

// One full-batch gradient-descent step. Returns { w, b }.
export function logisticStep(w, b, data, lr = 0.5) {
  const gw = new Array(w.length).fill(0);
  let gb = 0;
  for (const d of data) {
    const err = logistic(w, b, d.x) - d.t; // dL/dz for sigmoid + log loss
    for (let i = 0; i < w.length; i++) gw[i] += err * d.x[i];
    gb += err;
  }
  const n = data.length || 1;
  return { w: w.map((wi, i) => wi - (lr * gw[i]) / n), b: b - (lr * gb) / n };
}

export function trainLogistic(data, { w = null, b = 0, lr = 0.5, epochs = 200 } = {}) {
  let m = { w: w ?? new Array(data[0]?.x.length ?? 1).fill(0), b };
  for (let e = 0; e < epochs; e++) m = logisticStep(m.w, m.b, data, lr);
  return m;
}

export function classifyAccuracy(predict, data) {
  if (!data.length) return 0;
  return data.filter((d) => predict(d.x) === d.t).length / data.length;
}

// Standardise columns to mean 0, sd 1. Returns { data, mu, sd, apply }.
export function standardize(rows) {
  const k = rows[0]?.length ?? 0;
  const mu = Array.from({ length: k }, (_, j) => mean(rows.map((r) => r[j])));
  const sd = Array.from({ length: k }, (_, j) => Math.sqrt(mean(rows.map((r) => (r[j] - mu[j]) ** 2))) || 1);
  const apply = (r) => r.map((v, j) => (v - mu[j]) / sd[j]);
  return { data: rows.map(apply), mu, sd, apply };
}

/* ---------- k-nearest neighbours ---------- */

// train: [{ x: [a, b], t }]. Distance is Euclidean on the given coordinates.
export function knnNeighbours(train, q, k) {
  return train
    .map((d, i) => ({ i, t: d.t, d: Math.hypot(d.x[0] - q[0], d.x[1] - q[1]) }))
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .slice(0, Math.max(1, Math.min(k, train.length)));
}

// Majority vote among the k nearest. Ties go to the class of the single nearest point.
export function knnPredict(train, q, k) {
  const nb = knnNeighbours(train, q, k);
  const votes = {};
  for (const n of nb) votes[n.t] = (votes[n.t] || 0) + 1;
  const top = Math.max(...Object.values(votes));
  const leaders = Object.keys(votes).filter((c) => votes[c] === top);
  const label = leaders.length === 1 ? Number(leaders[0]) : nb[0].t;
  return { label, votes, neighbours: nb };
}

/* ---------- Model evaluation ---------- */

// Shuffle indexes with a seed and cut off a test set.
export function trainTestSplit(n, testFrac = 0.25, seed = 1) {
  const idx = Array.from({ length: n }, (_, i) => i);
  const r = rng(seed);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const nTest = Math.max(1, Math.min(n - 2, Math.round(n * testFrac)));
  return { test: idx.slice(0, nTest).sort((a, b) => a - b), train: idx.slice(nTest).sort((a, b) => a - b) };
}

// Solve A x = b by Gaussian elimination with partial pivoting.
export function solve(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const piv = M[c][c] || 1e-12;
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / piv;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / (M[r][r] || 1e-12);
  }
  return x;
}

// Least-squares polynomial of the given degree. x is rescaled to [-1, 1]
// internally so high degrees stay numerically sane. A tiny ridge keeps it solvable.
export function polyFit(points, degree, ridge = 1e-9) {
  const xs = points.map((p) => p.x);
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  const c = (lo + hi) / 2;
  const h = (hi - lo) / 2 || 1;
  const d = Math.min(degree, Math.max(0, points.length - 1));
  const feats = (x) => Array.from({ length: d + 1 }, (_, k) => ((x - c) / h) ** k);
  const X = points.map((p) => feats(p.x));
  const A = Array.from({ length: d + 1 }, (_, i) => Array.from({ length: d + 1 }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? ridge : 0)));
  const bv = Array.from({ length: d + 1 }, (_, i) => X.reduce((s, r, n) => s + r[i] * points[n].y, 0));
  const coef = solve(A, bv);
  const f = (x) => feats(x).reduce((s, v, k) => s + v * coef[k], 0);
  return { coef, degree: d, predict: f };
}

export function mseOf(predictFn, points) {
  if (!points.length) return 0;
  return points.reduce((s, p) => s + (p.y - predictFn(p.x)) ** 2, 0) / points.length;
}

// Confusion matrix for binary labels (1 = positive).
export function confusion(actual, predicted) {
  const cm = { tp: 0, fp: 0, tn: 0, fn: 0 };
  actual.forEach((a, i) => {
    const p = predicted[i];
    if (a === 1 && p === 1) cm.tp++;
    else if (a === 0 && p === 1) cm.fp++;
    else if (a === 0 && p === 0) cm.tn++;
    else cm.fn++;
  });
  return cm;
}

export const precision = (cm) => (cm.tp + cm.fp === 0 ? 0 : cm.tp / (cm.tp + cm.fp));
export const recall = (cm) => (cm.tp + cm.fn === 0 ? 0 : cm.tp / (cm.tp + cm.fn));
export const accuracyOf = (cm) => {
  const n = cm.tp + cm.fp + cm.tn + cm.fn;
  return n === 0 ? 0 : (cm.tp + cm.tn) / n;
};
export const f1 = (cm) => {
  const p = precision(cm);
  const r = recall(cm);
  return p + r === 0 ? 0 : (2 * p * r) / (p + r);
};

/* ---------- Simple linear regression by gradient descent (playground) ---------- */

export function linearGDStep(line, points, lr = 0.01) {
  const n = points.length || 1;
  let gm = 0;
  let gb = 0;
  for (const p of points) {
    const e = line.m * p.x + line.b - p.y;
    gm += e * p.x;
    gb += e;
  }
  return { m: line.m - (lr * 2 * gm) / n, b: line.b - (lr * 2 * gb) / n };
}

/* ---------- Data preparation ---------- */

export function median(xs) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Population standard deviation.
export function std(xs) {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
}

// Fill nulls with a value worked out from the known entries ('mean' or 'median').
export function impute(xs, how = 'mean') {
  const known = xs.filter((v) => v != null);
  const fill = how === 'median' ? median(known) : mean(known);
  return { values: xs.map((v) => (v == null ? fill : v)), fill };
}

export function minMaxScale(xs) {
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  return xs.map((x) => (hi === lo ? 0 : (x - lo) / (hi - lo)));
}

export function zScore(xs) {
  const m = mean(xs);
  const s = std(xs) || 1;
  return xs.map((x) => (x - m) / s);
}

// One column of categories -> one 0/1 column per category.
export function oneHot(values, categories = [...new Set(values)]) {
  return values.map((v) => categories.map((c) => (c === v ? 1 : 0)));
}

// Least squares for many features: rows of X (no intercept column needed, one is added).
// ridge > 0 adds λ·I to the normal equations, without penalising the intercept.
export function lstsq(X, y, ridge = 0) {
  const n = X.length;
  const k = (X[0]?.length ?? 0) + 1;
  const row = (r) => [1, ...r];
  const A = Array.from({ length: k }, () => new Array(k).fill(0));
  const bv = new Array(k).fill(0);
  X.forEach((r, i) => {
    const f = row(r);
    for (let a = 0; a < k; a++) {
      bv[a] += f[a] * y[i];
      for (let b = 0; b < k; b++) A[a][b] += f[a] * f[b];
    }
  });
  for (let a = 1; a < k; a++) A[a][a] += ridge * n;
  A[0][0] += 1e-12;
  const coef = solve(A, bv);
  return { b: coef[0], w: coef.slice(1), predict: (r) => row(r).reduce((s, v, j) => s + v * coef[j], 0) };
}

/* ---------- Regularisation ---------- */

// Standardise the columns of X (mean 0, sd 1). Returns the scaled rows and an apply function.
export function scaleColumns(X) {
  const { data, mu, sd, apply } = standardize(X);
  return { X: data, mu, sd, apply };
}

// Ridge on standardised features: minimise (1/n)·Σ(y − ŷ)² + λ·Σw².
export function ridgeFit(X, y, lambda) {
  return lstsq(X, y, lambda);
}

const soft = (z, g) => (z > g ? z - g : z < -g ? z + g : 0);

// Lasso by coordinate descent: minimise (1/2n)·Σ(y − ŷ)² + λ·Σ|w|.
// X should be standardised. The intercept is the mean of y and is not penalised.
export function lassoFit(X, y, lambda, iters = 300) {
  const n = X.length;
  const k = X[0]?.length ?? 0;
  const my = mean(y);
  const mx = Array.from({ length: k }, (_, j) => mean(X.map((r) => r[j])));
  const Xc = X.map((r) => r.map((v, j) => v - mx[j]));
  const yc = y.map((v) => v - my);
  const w = new Array(k).fill(0);
  const z = Array.from({ length: k }, (_, j) => Xc.reduce((s, r) => s + r[j] ** 2, 0) / n || 1);
  const res = [...yc];
  for (let it = 0; it < iters; it++) {
    let moved = 0;
    for (let j = 0; j < k; j++) {
      let rho = 0;
      for (let i = 0; i < n; i++) rho += Xc[i][j] * (res[i] + Xc[i][j] * w[j]);
      rho /= n;
      const nw = soft(rho, lambda) / z[j];
      const d = nw - w[j];
      if (d !== 0) {
        for (let i = 0; i < n; i++) res[i] -= Xc[i][j] * d;
        w[j] = nw;
        moved = Math.max(moved, Math.abs(d));
      }
    }
    if (moved < 1e-9) break;
  }
  const b = my - w.reduce((s, v, j) => s + v * mx[j], 0);
  return { b, w, predict: (r) => b + r.reduce((s, v, j) => s + v * w[j], 0) };
}

// Polynomial features x, x², …, x^d of x rescaled to [-1, 1] over [lo, hi].
export function polyFeatures(x, degree, lo, hi) {
  const c = (lo + hi) / 2;
  const h = (hi - lo) / 2 || 1;
  const u = (x - c) / h;
  return Array.from({ length: degree }, (_, k) => u ** (k + 1));
}

// Split 0..n-1 into k shuffled folds.
export function kFold(n, k = 5, seed = 1) {
  const idx = Array.from({ length: n }, (_, i) => i);
  const r = rng(seed);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return Array.from({ length: k }, (_, f) => idx.filter((_, i) => i % k === f).sort((a, b) => a - b));
}

/* ---------- Decision trees and random forests ---------- */

// Gini impurity of a list of 0/1 labels: 1 − p₀² − p₁².
export function gini(labels) {
  if (!labels.length) return 0;
  const p = labels.reduce((s, t) => s + t, 0) / labels.length;
  return 1 - p * p - (1 - p) * (1 - p);
}

// Best single split of data [{ x: [..], t }] over the given features.
// Returns { feature, thr, score } (score = weighted Gini) or null.
export function bestSplit(data, features = [0, 1], minLeaf = 1) {
  let best = null;
  for (const f of features) {
    const vals = [...new Set(data.map((d) => d.x[f]))].sort((a, b) => a - b);
    for (let i = 0; i < vals.length - 1; i++) {
      const thr = (vals[i] + vals[i + 1]) / 2;
      const L = data.filter((d) => d.x[f] <= thr).map((d) => d.t);
      const R = data.filter((d) => d.x[f] > thr).map((d) => d.t);
      if (L.length < minLeaf || R.length < minLeaf) continue;
      const score = (L.length * gini(L) + R.length * gini(R)) / data.length;
      if (!best || score < best.score - 1e-12) best = { feature: f, thr, score };
    }
  }
  return best;
}

// Grow a classification tree. Options: maxDepth, minLeaf, mtry (features tried per split), rand.
export function buildTree(data, opts = {}, depth = 0) {
  const { maxDepth = Infinity, minLeaf = 1, mtry = null, rand = Math.random } = opts;
  const n1 = data.reduce((s, d) => s + d.t, 0);
  const node = { leaf: true, n: data.length, n1, p: data.length ? n1 / data.length : 0, depth, gini: gini(data.map((d) => d.t)) };
  if (depth >= maxDepth || node.gini === 0 || data.length < 2 * minLeaf) return node;
  const k = data[0].x.length;
  let feats = Array.from({ length: k }, (_, i) => i);
  if (mtry && mtry < k) {
    feats = [...feats].sort(() => rand() - 0.5).slice(0, mtry);
  }
  const sp = bestSplit(data, feats, minLeaf);
  if (!sp || sp.score >= node.gini - 1e-12) return node;
  return {
    ...node,
    leaf: false,
    feature: sp.feature,
    thr: sp.thr,
    left: buildTree(
      data.filter((d) => d.x[sp.feature] <= sp.thr),
      opts,
      depth + 1
    ),
    right: buildTree(
      data.filter((d) => d.x[sp.feature] > sp.thr),
      opts,
      depth + 1
    ),
  };
}

// Probability of class 1 for point x.
export function treeProba(tree, x) {
  let n = tree;
  while (!n.leaf) n = x[n.feature] <= n.thr ? n.left : n.right;
  return n.p;
}

export const treePredict = (tree, x) => (treeProba(tree, x) >= 0.5 ? 1 : 0);

export function treeDepth(tree) {
  return tree.leaf ? 0 : 1 + Math.max(treeDepth(tree.left), treeDepth(tree.right));
}

export function treeLeaves(tree) {
  return tree.leaf ? 1 : treeLeaves(tree.left) + treeLeaves(tree.right);
}

// Rectangles of the feature space, one per leaf: [{ x0, x1, y0, y1, p, n }].
export function treeRegions(tree, box) {
  if (tree.leaf) return [{ ...box, p: tree.p, n: tree.n }];
  const { feature: f, thr } = tree;
  const lb = f === 0 ? { ...box, x1: Math.min(box.x1, thr) } : { ...box, y1: Math.min(box.y1, thr) };
  const rb = f === 0 ? { ...box, x0: Math.max(box.x0, thr) } : { ...box, y0: Math.max(box.y0, thr) };
  return [...treeRegions(tree.left, lb), ...treeRegions(tree.right, rb)];
}

// Sample n indexes with replacement.
export function bootstrap(n, rand) {
  return Array.from({ length: n }, () => Math.floor(rand() * n));
}

// A random forest: each tree sees a bootstrap sample and tries mtry random features per split.
export function randomForest(data, { nTrees = 25, maxDepth = Infinity, minLeaf = 1, mtry = 1, seed = 1 } = {}) {
  const rand = rng(seed);
  return Array.from({ length: nTrees }, () => {
    const idx = bootstrap(data.length, rand);
    return {
      idx,
      tree: buildTree(
        idx.map((i) => data[i]),
        { maxDepth, minLeaf, mtry, rand }
      ),
    };
  });
}

// Share of trees voting class 1.
export function forestProba(forest, x) {
  if (!forest.length) return 0;
  return forest.reduce((s, f) => s + treePredict(f.tree, x), 0) / forest.length;
}

// A regression tree on one feature (points { x, y }), splitting to reduce squared error.
export function regTree1D(points, maxDepth = 3, depth = 0) {
  const my = mean(points.map((p) => p.y));
  if (depth >= maxDepth || points.length < 2) return { leaf: true, v: my };
  const xs = [...new Set(points.map((p) => p.x))].sort((a, b) => a - b);
  let best = null;
  for (let i = 0; i < xs.length - 1; i++) {
    const thr = (xs[i] + xs[i + 1]) / 2;
    const L = points.filter((p) => p.x <= thr);
    const R = points.filter((p) => p.x > thr);
    const sseOf = (P) => {
      const m = mean(P.map((p) => p.y));
      return P.reduce((s, p) => s + (p.y - m) ** 2, 0);
    };
    const sc = sseOf(L) + sseOf(R);
    if (!best || sc < best.sc) best = { thr, sc, L, R };
  }
  if (!best) return { leaf: true, v: my };
  return { leaf: false, thr: best.thr, left: regTree1D(best.L, maxDepth, depth + 1), right: regTree1D(best.R, maxDepth, depth + 1) };
}

export function regTreePredict(t, x) {
  while (!t.leaf) t = x <= t.thr ? t.left : t.right;
  return t.v;
}

// Two classes in a 10 × 10 box split by a wavy line, with some labels flipped as noise.
export function noisyClasses(seed = 4, n = 100, noise = 0.1) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const a = 0.4 + r() * 9.2;
    const b = 0.4 + r() * 9.2;
    let t = b > 5 + 2.2 * Math.sin(a / 1.4) ? 1 : 0;
    if (r() < noise) t = 1 - t;
    return { x: [round(a, 2), round(b, 2)], t };
  });
}

/* ---------- PCA ---------- */

export function covMatrix(rows) {
  const k = rows[0]?.length ?? 0;
  const mu = Array.from({ length: k }, (_, j) => mean(rows.map((r) => r[j])));
  const n = rows.length;
  return Array.from({ length: k }, (_, a) =>
    Array.from({ length: k }, (_, b) => rows.reduce((s, r) => s + (r[a] - mu[a]) * (r[b] - mu[b]), 0) / Math.max(1, n - 1))
  );
}

// Eigen-decomposition of a symmetric matrix (Jacobi rotations).
// Returns { values, vectors } sorted from largest to smallest; vectors[i] is the i-th eigenvector.
export function eigSym(S) {
  const n = S.length;
  const A = S.map((r) => [...r]);
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] ** 2;
    if (off < 1e-20) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-15) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = A[k][p];
          const akq = A[k][q];
          A[k][p] = c * akp - s * akq;
          A[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k];
          const aqk = A[q][k];
          A[p][k] = c * apk - s * aqk;
          A[q][k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k][p];
          const vkq = V[k][q];
          V[k][p] = c * vkp - s * vkq;
          V[k][q] = s * vkp + c * vkq;
        }
      }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => A[b][b] - A[a][a]);
  return {
    values: order.map((i) => A[i][i]),
    vectors: order.map((i) => {
      const v = V.map((r) => r[i]);
      // make the largest entry positive so arrows point a stable way
      const big = v.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);
      return big < 0 ? v.map((x) => -x) : v;
    }),
  };
}

// PCA of rows. scale: standardise each column first.
export function pca(rows, { scale = false } = {}) {
  const k = rows[0]?.length ?? 0;
  const mu = Array.from({ length: k }, (_, j) => mean(rows.map((r) => r[j])));
  const sd = Array.from({ length: k }, (_, j) => (scale ? std(rows.map((r) => r[j])) || 1 : 1));
  const Z = rows.map((r) => r.map((v, j) => (v - mu[j]) / sd[j]));
  const { values, vectors } = eigSym(covMatrix(Z));
  const total = values.reduce((s, v) => s + Math.max(0, v), 0) || 1;
  const project = (r, m = k) => vectors.slice(0, m).map((v) => r.reduce((s, x, j) => s + ((x - mu[j]) / sd[j]) * v[j], 0));
  return { mu, sd, values, vectors, explained: values.map((v) => Math.max(0, v) / total), project };
}

// Variance of the points' projections onto the unit direction at `angle` (radians).
export function varianceAlong(points, angle) {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  const proj = points.map((p) => (p.x - mx) * ux + (p.y - my) * uy);
  return proj.reduce((s, v) => s + v * v, 0) / Math.max(1, points.length - 1);
}

/* ---------- Probability ---------- */

// Running share of successes after each of n trials with success chance p.
export function runningShare(n, p = 0.5, seed = 1) {
  const r = rng(seed);
  let hits = 0;
  const out = [];
  const flips = [];
  for (let i = 0; i < n; i++) {
    const h = r() < p ? 1 : 0;
    hits += h;
    flips.push(h);
    out.push(hits / (i + 1));
  }
  return { share: out, flips };
}

// Bayes for a yes/no test: P(condition | positive).
export function bayesPosterior(prior, sensitivity, falsePositive) {
  const num = prior * sensitivity;
  const den = num + (1 - prior) * falsePositive;
  return den === 0 ? 0 : num / den;
}

// Naive Bayes for word presence. words: [{ spam, ham }] counts; nSpam, nHam: message counts.
// Uses add-one smoothing. Returns P(spam | these words are present).
export function naiveBayesSpam(words, nSpam, nHam) {
  let logOdds = Math.log(nSpam / nHam);
  for (const w of words) logOdds += Math.log((w.spam + 1) / (nSpam + 2)) - Math.log((w.ham + 1) / (nHam + 2));
  return { logOdds, p: 1 / (1 + Math.exp(-logOdds)) };
}

/* ---------- Statistics ---------- */

// Counts of xs in `bins` equal-width bins over [lo, hi]. Returns [{ x0, x1, n }].
export function histogram(xs, lo, hi, bins = 10) {
  const w = (hi - lo) / bins;
  const out = Array.from({ length: bins }, (_, i) => ({ x0: lo + i * w, x1: lo + (i + 1) * w, n: 0 }));
  for (const x of xs) {
    const i = Math.min(bins - 1, Math.max(0, Math.floor((x - lo) / w)));
    out[i].n++;
  }
  return out;
}

export const normalPdf = (x, mu = 0, sd = 1) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

// Sample standard deviation (divides by n − 1).
export function sampleSd(xs) {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, xs.length - 1));
}

// Means of `reps` random samples (with replacement) of size n from pop.
export function sampleMeans(pop, n, reps, seed = 1) {
  const r = rng(seed);
  return Array.from({ length: reps }, () => {
    let s = 0;
    for (let i = 0; i < n; i++) s += pop[Math.floor(r() * pop.length)];
    return s / n;
  });
}

// Permutation test for a difference in means. Returns { observed, diffs, p } (two-sided).
export function permutationTest(a, b, reps = 1000, seed = 1) {
  const r = rng(seed);
  const observed = mean(a) - mean(b);
  const all = [...a, ...b];
  const diffs = [];
  let extreme = 0;
  for (let k = 0; k < reps; k++) {
    const sh = [...all];
    for (let i = sh.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [sh[i], sh[j]] = [sh[j], sh[i]];
    }
    const d = mean(sh.slice(0, a.length)) - mean(sh.slice(a.length));
    diffs.push(d);
    if (Math.abs(d) >= Math.abs(observed) - 1e-12) extreme++;
  }
  return { observed, diffs, p: extreme / reps };
}

// Dot product and 2 × 2 matrix helpers for the linear algebra lesson.
export const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
export const matVec = (M, v) => M.map((row) => dot(row, v));
export const det2 = (M) => M[0][0] * M[1][1] - M[0][1] * M[1][0];

/* ---------- Deep learning ---------- */

// 2-D convolution (valid padding, stride 1) of img (rows of numbers) with kernel k.
export function conv2d(img, k) {
  const n = k.length;
  const H = img.length - n + 1;
  const W = img[0].length - n + 1;
  return Array.from({ length: H }, (_, i) =>
    Array.from({ length: W }, (_, j) => {
      let s = 0;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) s += img[i + a][j + b] * k[a][b];
      return s;
    })
  );
}

export const relu = (m) => m.map((r) => r.map((v) => Math.max(0, v)));

// Max or average pooling with a size × size window and the same stride.
export function pool2d(m, size = 2, kind = 'max') {
  const H = Math.floor(m.length / size);
  const W = Math.floor(m[0].length / size);
  return Array.from({ length: H }, (_, i) =>
    Array.from({ length: W }, (_, j) => {
      const vals = [];
      for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) vals.push(m[i * size + a][j * size + b]);
      return kind === 'max' ? Math.max(...vals) : mean(vals);
    })
  );
}

export function softmax(z) {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

// Optimiser paths on a 2-D loss. grad(p) -> [gx, gy]. Returns the list of points visited.
export function optimise(grad, start, { method = 'sgd', lr = 0.1, steps = 60, beta = 0.9, beta2 = 0.999, eps = 1e-8 } = {}) {
  let p = [...start];
  let v = [0, 0];
  let s = [0, 0];
  const path = [[...p]];
  for (let t = 1; t <= steps; t++) {
    const g = grad(p);
    if (method === 'momentum') {
      v = v.map((vi, i) => beta * vi + g[i]);
      p = p.map((pi, i) => pi - lr * v[i]);
    } else if (method === 'adam') {
      v = v.map((vi, i) => beta * vi + (1 - beta) * g[i]);
      s = s.map((si, i) => beta2 * si + (1 - beta2) * g[i] * g[i]);
      p = p.map((pi, i) => pi - (lr * (v[i] / (1 - beta ** t))) / (Math.sqrt(s[i] / (1 - beta2 ** t)) + eps));
    } else {
      p = p.map((pi, i) => pi - lr * g[i]);
    }
    if (!p.every(Number.isFinite) || Math.abs(p[0]) > 1e6) break;
    path.push([...p]);
  }
  return path;
}

// A tiny 2-input, one-hidden-layer (tanh), sigmoid-output network trained with
// full-batch gradient descent and optional dropout on the hidden layer.
// Returns { history: [{ epoch, train, val }], predict } with log loss recorded every `every` epochs.
export function trainMlp(train, val, { hidden = 24, epochs = 400, lr = 0.5, dropout = 0, seed = 1, every = 10 } = {}) {
  const r = rng(seed);
  const W1 = Array.from({ length: hidden }, () => [gauss(r) * 0.9, gauss(r) * 0.9]);
  const b1 = Array.from({ length: hidden }, () => gauss(r) * 0.5);
  const W2 = Array.from({ length: hidden }, () => gauss(r) * 0.5);
  let b2 = 0;
  const fwd = (x, mask) => {
    const h = W1.map((w, j) => (mask && !mask[j] ? 0 : Math.tanh(w[0] * x[0] + w[1] * x[1] + b1[j]) * (mask ? 1 / (1 - dropout) : 1)));
    const z = h.reduce((s, v, j) => s + v * W2[j], 0) + b2;
    return { h, p: 1 / (1 + Math.exp(-z)) };
  };
  const loss = (data) =>
    mean(
      data.map((d) => {
        const p = Math.min(1 - 1e-7, Math.max(1e-7, fwd(d.x).p));
        return -(d.t * Math.log(p) + (1 - d.t) * Math.log(1 - p));
      })
    );
  const history = [];
  for (let e = 0; e < epochs; e++) {
    const gW1 = W1.map(() => [0, 0]);
    const gb1 = new Array(hidden).fill(0);
    const gW2 = new Array(hidden).fill(0);
    let gb2 = 0;
    for (const d of train) {
      const mask = dropout > 0 ? Array.from({ length: hidden }, () => r() >= dropout) : null;
      const { h, p } = fwd(d.x, mask);
      const dz = p - d.t;
      gb2 += dz;
      for (let j = 0; j < hidden; j++) {
        gW2[j] += dz * h[j];
        if (mask && !mask[j]) continue;
        const scale = mask ? 1 / (1 - dropout) : 1;
        const hj = h[j] / scale;
        const dh = dz * W2[j] * (1 - hj * hj) * scale;
        gW1[j][0] += dh * d.x[0];
        gW1[j][1] += dh * d.x[1];
        gb1[j] += dh;
      }
    }
    const n = train.length;
    for (let j = 0; j < hidden; j++) {
      W1[j][0] -= (lr * gW1[j][0]) / n;
      W1[j][1] -= (lr * gW1[j][1]) / n;
      b1[j] -= (lr * gb1[j]) / n;
      W2[j] -= (lr * gW2[j]) / n;
    }
    b2 -= (lr * gb2) / n;
    if (e % every === 0 || e === epochs - 1) history.push({ epoch: e + 1, train: loss(train), val: loss(val) });
  }
  return { history, predict: (x) => fwd(x).p };
}
