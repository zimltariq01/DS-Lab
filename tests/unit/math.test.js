import { describe, expect, it } from 'vitest';
import * as M from '../../src/lib/math.js';

const line = (m, b) => ({ m, b });
const onLine = [1, 2, 3, 4, 5].map((x, i) => ({ id: i, x, y: 2 * x + 1 }));

describe('random numbers', () => {
  it('rng is repeatable and in [0, 1)', () => {
    const a = M.rng(42);
    const b = M.rng(42);
    const xs = Array.from({ length: 100 }, () => a());
    expect(xs).toEqual(Array.from({ length: 100 }, () => b()));
    expect(xs.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(M.rng(1)()).not.toBe(M.rng(2)());
  });
  it('gauss has mean about 0 and sd about 1', () => {
    const r = M.rng(7);
    const xs = Array.from({ length: 5000 }, () => M.gauss(r));
    const mu = M.mean(xs);
    const sd = Math.sqrt(M.mean(xs.map((x) => (x - mu) ** 2)));
    expect(Math.abs(mu)).toBeLessThan(0.05);
    expect(Math.abs(sd - 1)).toBeLessThan(0.05);
  });
});

describe('small helpers', () => {
  it('clamp', () => {
    expect(M.clamp(5, 0, 3)).toBe(3);
    expect(M.clamp(-1, 0, 3)).toBe(0);
    expect(M.clamp(2, 0, 3)).toBe(2);
  });
  it('round and sig', () => {
    expect(M.round(3.14159)).toBe(3.14);
    expect(M.round(3.14159, 3)).toBe(3.142);
    expect(M.sig(1234.5)).toBe(1235);
    expect(M.sig(12.345)).toBe(12.3);
    expect(M.sig(1.2345)).toBe(1.23);
    expect(M.sig(0.012345)).toBe(0.012);
  });
  it('mean handles empty input', () => {
    expect(M.mean([1, 2, 3])).toBe(2);
    expect(M.mean([])).toBe(0);
  });
  it('formatNum', () => {
    expect(M.formatNum(2.5e9)).toBe('2.5B');
    expect(M.formatNum(3.2e6)).toBe('3.2M');
    expect(M.formatNum(12345)).toBe('12.3k');
    expect(M.formatNum(999)).toBe('999');
  });
});

describe('linear regression', () => {
  it('linearFit recovers an exact line', () => {
    const f = M.linearFit(onLine);
    expect(f.m).toBeCloseTo(2);
    expect(f.b).toBeCloseTo(1);
  });
  it('linearFit handles one point and vertical data', () => {
    expect(M.linearFit([{ x: 1, y: 4 }])).toEqual({ m: 0, b: 4 });
    expect(
      M.linearFit([
        { x: 1, y: 1 },
        { x: 1, y: 3 },
      ]).m
    ).toBe(0);
  });
  it('predict, residuals, sse, mse', () => {
    const l = line(1, 0);
    const pts = [
      { x: 1, y: 2 },
      { x: 2, y: 1 },
    ];
    expect(M.predict(l, 3)).toBe(3);
    expect(M.residuals(pts, l)).toEqual([1, -1]);
    expect(M.sse(pts, l)).toBe(2);
    expect(M.mse(pts, l)).toBe(1);
  });
  it('rSquared is 1 for a perfect fit and 0 for the mean line', () => {
    expect(M.rSquared(onLine, line(2, 1))).toBeCloseTo(1);
    expect(M.rSquared(onLine, line(0, 7))).toBeCloseTo(0);
    expect(
      M.rSquared(
        [
          { x: 1, y: 2 },
          { x: 2, y: 2 },
        ],
        line(0, 2)
      )
    ).toBe(1);
  });
  it('the least-squares line beats nearby lines', () => {
    const pts = M.noisyLine(3);
    const best = M.linearFit(pts);
    const e = M.mse(pts, best);
    expect(M.mse(pts, line(best.m + 0.05, best.b))).toBeGreaterThan(e);
    expect(M.mse(pts, line(best.m, best.b - 0.1))).toBeGreaterThan(e);
  });
  it('lerpLine', () => {
    expect(M.lerpLine(line(0, 0), line(2, 4), 0.5)).toEqual(line(1, 2));
  });
  it('noisyLine is seeded and stays in the box', () => {
    const a = M.noisyLine(5, 12);
    expect(a).toEqual(M.noisyLine(5, 12));
    expect(a).toHaveLength(12);
    expect(a.every((p) => p.y >= 0.3 && p.y <= 9.7)).toBe(true);
  });
  it('linearGDStep lowers the error and converges', () => {
    let l = line(0, 0);
    const start = M.mse(onLine, l);
    l = M.linearGDStep(l, onLine, 0.01);
    expect(M.mse(onLine, l)).toBeLessThan(start);
    for (let i = 0; i < 20000; i++) l = M.linearGDStep(l, onLine, 0.02);
    expect(l.m).toBeCloseTo(2, 2);
    expect(l.b).toBeCloseTo(1, 1);
  });
});

describe('K-Means', () => {
  const { points } = M.makeBlobs(7);
  it('dist2 and nearest', () => {
    expect(M.dist2({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(25);
    expect(
      M.nearest({ x: 1, y: 1 }, [
        { x: 5, y: 5 },
        { x: 0, y: 0 },
      ])
    ).toBe(1);
  });
  it('makeBlobs gives 3 groups of 12', () => {
    expect(points).toHaveLength(36);
    expect(new Set(points.map((p) => p.group)).size).toBe(3);
  });
  it('assign and updateCentroids', () => {
    const c = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
    ];
    const pts = [
      { x: 1, y: 1 },
      { x: 0, y: 2 },
      { x: 9, y: 9 },
    ];
    const labels = M.assign(pts, c);
    expect(labels).toEqual([0, 0, 1]);
    const next = M.updateCentroids(pts, labels, c);
    expect(next[0]).toEqual({ x: 0.5, y: 1.5 });
    expect(next[1]).toEqual({ x: 9, y: 9 });
    // an empty cluster keeps its place
    expect(M.updateCentroids(pts, [0, 0, 0], c)[1]).toEqual(c[1]);
  });
  it('inertia is the sum of squared distances', () => {
    expect(
      M.inertia(
        [
          { x: 1, y: 0 },
          { x: 0, y: 2 },
        ],
        [0, 0],
        [{ x: 0, y: 0 }]
      )
    ).toBe(5);
  });
  it('initCentroids picks k distinct data points', () => {
    const c = M.initCentroids(points, 3, 3);
    expect(c).toHaveLength(3);
    expect(new Set(c.map((p) => p.x + ',' + p.y)).size).toBe(3);
  });
  it('kmeansHistory never increases inertia and ends with done', () => {
    const h = M.kmeansHistory(points, 3, 3);
    expect(h[0].phase).toBe('init');
    expect(h[h.length - 1].phase).toBe('done');
    const values = h.filter((s) => s.labels).map((s) => M.inertia(points, s.labels, s.centroids));
    for (let i = 1; i < values.length; i++) expect(values[i]).toBeLessThanOrEqual(values[i - 1] + 1e-9);
  });
  it('kmeans finds the three blobs', () => {
    const r = M.kmeans(points, 3, 1);
    const groups = new Set();
    for (let k = 0; k < 3; k++) {
      const g = points.filter((_, i) => r.labels[i] === k).map((p) => p.group);
      groups.add(g[0]);
      expect(new Set(g).size).toBe(1);
    }
    expect(groups.size).toBe(3);
  });
});

describe('neural network', () => {
  it('sigmoid and tanh', () => {
    expect(M.sigmoid(0)).toBe(0.5);
    expect(M.sigmoid(10)).toBeGreaterThan(0.99);
    expect(M.tanh(0)).toBe(0);
  });
  it('neuron', () => {
    const n = M.neuron([1, 2], [0.5, -1], 1);
    expect(n.products).toEqual([0.5, -2]);
    expect(n.z).toBe(-0.5);
    expect(n.out).toBeCloseTo(M.sigmoid(-0.5));
  });
  it('makeNet, cloneNet and forward', () => {
    const net = M.makeNet(3, 11);
    expect(net.W1).toHaveLength(3);
    const copy = M.cloneNet(net);
    copy.W1[0][0] = 99;
    expect(net.W1[0][0]).not.toBe(99);
    const f = M.forward(net, [0.2, -0.3]);
    expect(f.h).toHaveLength(3);
    expect(f.y).toBeGreaterThan(0);
    expect(f.y).toBeLessThan(1);
  });
  it('xorData is balanced and inside the box', () => {
    const d = M.xorData(5, 10);
    expect(d).toHaveLength(40);
    expect(d.filter((x) => x.t === 1)).toHaveLength(20);
    expect(d.every((x) => Math.abs(x.x[0]) < 1 && Math.abs(x.x[1]) < 1)).toBe(true);
  });
  it('trainStep lowers netLoss and learns XOR', () => {
    const data = M.xorData(5, 10);
    let net = M.makeNet(4, 11);
    const start = M.netLoss(net, data);
    net = M.trainStep(net, data, 0.5);
    expect(M.netLoss(net, data)).toBeLessThan(start);
    for (let i = 0; i < 600; i++) net = M.trainStep(net, data, 1);
    expect(M.accuracy(net, data)).toBe(1);
  });
});

describe('Big-O helpers', () => {
  it('complexities grow in the right order', () => {
    const n = 1024;
    const steps = ['o1', 'ologn', 'on', 'onlogn', 'on2'].map((id) => M.complexity(id).f(n));
    expect(steps).toEqual([1, 10, 1024, 10240, 1048576]);
    expect(M.COMPLEXITIES).toHaveLength(5);
  });
});

describe('logistic regression', () => {
  const data = [0.5, 1, 1.5, 2, 3, 4, 5, 6].map((x, i) => ({ x: [x], t: i >= 4 ? 1 : 0 }));
  it('logistic gives 0.5 on the boundary', () => {
    expect(M.logistic([2], -4, [2])).toBe(0.5);
  });
  it('logLoss is ln 2 for an undecided model', () => {
    expect(M.logLoss([0], 0, data)).toBeCloseTo(Math.LN2);
  });
  it('logisticStep and trainLogistic reduce the loss and separate the data', () => {
    const s = M.logisticStep([0], 0, data, 0.5);
    expect(M.logLoss(s.w, s.b, data)).toBeLessThan(Math.LN2);
    const m = M.trainLogistic(data, { lr: 1, epochs: 2000 });
    const acc = M.classifyAccuracy((x) => (M.logistic(m.w, m.b, x) >= 0.5 ? 1 : 0), data);
    expect(acc).toBe(1);
    const boundary = -m.b / m.w[0];
    expect(boundary).toBeGreaterThan(2);
    expect(boundary).toBeLessThan(3);
  });
  it('classifyAccuracy handles empty data', () => {
    expect(M.classifyAccuracy(() => 1, [])).toBe(0);
  });
  it('standardize gives mean 0 and sd 1', () => {
    const s = M.standardize([
      [1, 10],
      [2, 20],
      [3, 30],
    ]);
    expect(s.mu).toEqual([2, 20]);
    expect(M.mean(s.data.map((r) => r[0]))).toBeCloseTo(0);
    expect(Math.sqrt(M.mean(s.data.map((r) => r[1] ** 2)))).toBeCloseTo(1);
    expect(s.apply([2, 20])).toEqual([0, 0]);
  });
});

describe('k-nearest neighbours', () => {
  const train = [
    { x: [0, 0], t: 0 },
    { x: [0, 1], t: 0 },
    { x: [5, 5], t: 1 },
    { x: [5, 6], t: 1 },
    { x: [6, 5], t: 1 },
  ];
  it('knnNeighbours sorts by distance', () => {
    const nb = M.knnNeighbours(train, [0, 0.2], 2);
    expect(nb.map((n) => n.i)).toEqual([0, 1]);
    expect(M.knnNeighbours(train, [0, 0], 99)).toHaveLength(5);
  });
  it('knnPredict votes', () => {
    expect(M.knnPredict(train, [0.5, 0.5], 3).label).toBe(0);
    expect(M.knnPredict(train, [4, 4], 3).label).toBe(1);
    expect(M.knnPredict(train, [2.6, 2.6], 5).votes).toEqual({ 0: 2, 1: 3 });
  });
  it('ties go to the single nearest point', () => {
    expect(M.knnPredict(train, [1, 1], 4).label).toBe(0);
  });
});

describe('evaluation', () => {
  it('trainTestSplit is a seeded partition', () => {
    const s = M.trainTestSplit(20, 0.25, 3);
    expect(s.test).toHaveLength(5);
    expect([...s.train, ...s.test].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i));
    expect(M.trainTestSplit(20, 0.25, 3)).toEqual(s);
  });
  it('solve', () => {
    const x = M.solve(
      [
        [2, 1],
        [1, 3],
      ],
      [5, 10]
    );
    expect(x[0]).toBeCloseTo(1);
    expect(x[1]).toBeCloseTo(3);
  });
  it('polyFit fits a parabola exactly and mseOf measures it', () => {
    const pts = [-2, -1, 0, 1, 2, 3].map((x) => ({ x, y: x * x - 2 * x + 1 }));
    const f = M.polyFit(pts, 2);
    expect(f.degree).toBe(2);
    expect(f.predict(4)).toBeCloseTo(9);
    expect(M.mseOf(f.predict, pts)).toBeCloseTo(0);
    expect(M.mseOf(() => 0, [])).toBe(0);
    // degree is capped by the number of points
    expect(M.polyFit(pts.slice(0, 2), 5).degree).toBe(1);
  });
  it('confusion, precision, recall, accuracy, f1', () => {
    const cm = M.confusion([1, 1, 0, 0, 1], [1, 0, 1, 0, 1]);
    expect(cm).toEqual({ tp: 2, fp: 1, tn: 1, fn: 1 });
    expect(M.precision(cm)).toBeCloseTo(2 / 3);
    expect(M.recall(cm)).toBeCloseTo(2 / 3);
    expect(M.accuracyOf(cm)).toBeCloseTo(3 / 5);
    expect(M.f1(cm)).toBeCloseTo(2 / 3);
    const none = { tp: 0, fp: 0, tn: 0, fn: 0 };
    expect([M.precision(none), M.recall(none), M.accuracyOf(none), M.f1(none)]).toEqual([0, 0, 0, 0]);
  });
});

/* ---------- v5: data prep, regularisation, trees, PCA, probability, stats, deep learning ---------- */

describe('data prep helpers', () => {
  it('median and std', () => {
    expect(M.median([3, 1, 2])).toBe(2);
    expect(M.median([4, 1, 3, 2])).toBe(2.5);
    expect(M.median([])).toBe(0);
    expect(M.std([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2, 10);
  });
  it('impute fills nulls with mean or median', () => {
    expect(M.impute([1, null, 3], 'mean')).toEqual({ values: [1, 2, 3], fill: 2 });
    const r = M.impute([1, 2, 100, null], 'median');
    expect(r.fill).toBe(2);
    expect(r.values[3]).toBe(2);
  });
  it('minMaxScale and zScore', () => {
    expect(M.minMaxScale([10, 20, 30])).toEqual([0, 0.5, 1]);
    expect(M.minMaxScale([5, 5])).toEqual([0, 0]);
    const z = M.zScore([1, 2, 3, 4, 5]);
    expect(M.mean(z)).toBeCloseTo(0, 10);
    expect(M.std(z)).toBeCloseTo(1, 10);
  });
  it('oneHot makes one 0/1 column per category', () => {
    expect(M.oneHot(['a', 'b', 'a'])).toEqual([
      [1, 0],
      [0, 1],
      [1, 0],
    ]);
    expect(M.oneHot(['b'], ['a', 'b', 'c'])).toEqual([[0, 1, 0]]);
  });
});

describe('least squares and regularisation', () => {
  const X = [
    [1, 0],
    [2, 1],
    [3, 0],
    [4, 1],
    [5, 3],
  ];
  const y = X.map(([a, b]) => 1 + 2 * a - 3 * b);
  it('lstsq recovers an exact plane', () => {
    const f = M.lstsq(X, y);
    expect(f.b).toBeCloseTo(1, 6);
    expect(f.w[0]).toBeCloseTo(2, 6);
    expect(f.w[1]).toBeCloseTo(-3, 6);
    expect(f.predict([10, 2])).toBeCloseTo(15, 5);
  });
  it('scaleColumns gives mean 0 per column', () => {
    const s = M.scaleColumns(X);
    expect(M.mean(s.X.map((r) => r[0]))).toBeCloseTo(0, 10);
    expect(s.apply([3, 1]).length).toBe(2);
  });
  it('ridge shrinks weights as lambda grows', () => {
    const Xs = M.scaleColumns(X).X;
    const norm = (w) => Math.hypot(...w);
    expect(norm(M.ridgeFit(Xs, y, 10).w)).toBeLessThan(norm(M.ridgeFit(Xs, y, 0).w));
  });
  it('lasso sets weights to exactly zero for big lambda', () => {
    const Xs = M.scaleColumns(X).X;
    const small = M.lassoFit(Xs, y, 0.001);
    expect(Math.abs(small.w[0])).toBeGreaterThan(1);
    const big = M.lassoFit(Xs, y, 100);
    expect(big.w).toEqual([0, 0]);
    expect(big.b).toBeCloseTo(M.mean(y), 10);
  });
  it('polyFeatures maps the range to [-1, 1]', () => {
    expect(M.polyFeatures(10, 3, 0, 10)).toEqual([1, 1, 1]);
    expect(M.polyFeatures(0, 2, 0, 10)).toEqual([-1, 1]);
  });
  it('kFold covers every index exactly once', () => {
    const folds = M.kFold(23, 5, 3);
    expect(folds.length).toBe(5);
    const all = folds.flat().sort((a, b) => a - b);
    expect(all).toEqual(Array.from({ length: 23 }, (_, i) => i));
  });
});

describe('decision trees and forests', () => {
  const data = [
    { x: [1, 1], t: 0 },
    { x: [2, 1], t: 0 },
    { x: [3, 2], t: 0 },
    { x: [6, 1], t: 1 },
    { x: [7, 2], t: 1 },
    { x: [8, 1], t: 1 },
  ];
  it('gini', () => {
    expect(M.gini([0, 0, 0])).toBe(0);
    expect(M.gini([0, 1])).toBe(0.5);
    expect(M.gini([])).toBe(0);
  });
  it('bestSplit finds the clean cut', () => {
    const s = M.bestSplit(data);
    expect(s.feature).toBe(0);
    expect(s.thr).toBe(4.5);
    expect(s.score).toBe(0);
  });
  it('buildTree, predict, depth, leaves and regions', () => {
    const tree = M.buildTree(data);
    expect(M.treeDepth(tree)).toBe(1);
    expect(M.treeLeaves(tree)).toBe(2);
    expect(M.treePredict(tree, [2, 5])).toBe(0);
    expect(M.treePredict(tree, [9, 0])).toBe(1);
    expect(M.treeProba(tree, [9, 0])).toBe(1);
    const regs = M.treeRegions(tree, { x0: 0, x1: 10, y0: 0, y1: 10 });
    expect(regs.map((r) => [r.x0, r.x1, r.p])).toEqual([
      [0, 4.5, 0],
      [4.5, 10, 1],
    ]);
  });
  it('a deeper tree fits noisy training data better', () => {
    const noisy = M.noisyClasses(4, 100, 0.1);
    expect(noisy.length).toBe(100);
    const acc = (t) => noisy.filter((d) => M.treePredict(t, d.x) === d.t).length / noisy.length;
    expect(acc(M.buildTree(noisy, { maxDepth: 12 }))).toBeGreaterThan(acc(M.buildTree(noisy, { maxDepth: 1 })));
    expect(M.treeDepth(M.buildTree(noisy, { maxDepth: 2 }))).toBeLessThanOrEqual(2);
  });
  it('bootstrap and randomForest', () => {
    const idx = M.bootstrap(50, M.rng(1));
    expect(idx.length).toBe(50);
    expect(idx.every((i) => i >= 0 && i < 50)).toBe(true);
    const forest = M.randomForest(data, { nTrees: 15, seed: 2 });
    expect(forest.length).toBe(15);
    expect(M.forestProba(forest, [8, 1])).toBeGreaterThan(0.5);
    expect(M.forestProba(forest, [1, 1])).toBeLessThan(0.5);
    expect(M.forestProba([], [1, 1])).toBe(0);
  });
  it('regression tree predicts step means', () => {
    const pts = [1, 2, 3, 7, 8, 9].map((x) => ({ x, y: x < 5 ? 10 : 20 }));
    const t = M.regTree1D(pts, 2);
    expect(M.regTreePredict(t, 2)).toBe(10);
    expect(M.regTreePredict(t, 8.5)).toBe(20);
  });
});

describe('PCA', () => {
  const rows = [
    [2, 1],
    [4, 2],
    [6, 3.1],
    [8, 3.9],
    [10, 5],
  ];
  it('covMatrix is symmetric', () => {
    const S = M.covMatrix(rows);
    expect(S[0][1]).toBeCloseTo(S[1][0], 12);
    expect(S[0][0]).toBeCloseTo(10, 10);
  });
  it('eigSym on a known matrix', () => {
    const { values, vectors } = M.eigSym([
      [2, 1],
      [1, 2],
    ]);
    expect(values[0]).toBeCloseTo(3, 8);
    expect(values[1]).toBeCloseTo(1, 8);
    expect(Math.abs(vectors[0][0])).toBeCloseTo(Math.SQRT1_2, 6);
  });
  it('pca: first component explains nearly everything for a line', () => {
    const p = M.pca(rows);
    expect(p.explained[0]).toBeGreaterThan(0.99);
    expect(p.explained.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    expect(p.project(rows[2], 1).length).toBe(1);
    const s = M.pca(rows, { scale: true });
    expect(s.sd[0]).toBeGreaterThan(1);
  });
  it('varianceAlong is largest along the cloud', () => {
    const pts = rows.map(([x, y]) => ({ x, y }));
    expect(M.varianceAlong(pts, Math.atan2(1, 2))).toBeGreaterThan(M.varianceAlong(pts, Math.atan2(-2, 1)));
  });
});

describe('probability', () => {
  it('runningShare settles near p', () => {
    const { share, flips } = M.runningShare(4000, 0.3, 5);
    expect(flips.length).toBe(4000);
    expect(Math.abs(share.at(-1) - 0.3)).toBeLessThan(0.03);
  });
  it('bayesPosterior: rare disease, good test', () => {
    expect(M.bayesPosterior(0.01, 0.99, 0.05)).toBeCloseTo(0.0099 / (0.0099 + 0.0495), 10);
    expect(M.bayesPosterior(0, 1, 0)).toBe(0);
  });
  it('naiveBayesSpam: spammy words push p up', () => {
    const spammy = M.naiveBayesSpam([{ spam: 40, ham: 2 }], 50, 50);
    const hammy = M.naiveBayesSpam([{ spam: 2, ham: 40 }], 50, 50);
    expect(spammy.p).toBeGreaterThan(0.9);
    expect(hammy.p).toBeLessThan(0.1);
    expect(M.naiveBayesSpam([], 50, 50).p).toBeCloseTo(0.5, 10);
  });
});

describe('statistics', () => {
  it('histogram counts every value, clamping the ends', () => {
    const h = M.histogram([0, 1, 1.5, 9.99, 10, 12], 0, 10, 5);
    expect(h.length).toBe(5);
    expect(h.reduce((s, b) => s + b.n, 0)).toBe(6);
    expect(h[0].n).toBe(3);
    expect(h[4].n).toBe(3);
  });
  it('normalPdf and sampleSd', () => {
    expect(M.normalPdf(0)).toBeCloseTo(1 / Math.sqrt(2 * Math.PI), 10);
    expect(M.sampleSd([1, 2, 3, 4])).toBeCloseTo(Math.sqrt(5 / 3), 10);
  });
  it('sampleMeans narrow as n grows', () => {
    const pop = Array.from({ length: 500 }, (_, i) => i % 50);
    const sdSmall = M.std(M.sampleMeans(pop, 4, 400, 2));
    const sdBig = M.std(M.sampleMeans(pop, 64, 400, 2));
    expect(sdBig).toBeLessThan(sdSmall / 2);
  });
  it('permutationTest: big gap gives small p, no gap gives large p', () => {
    const a = [10, 11, 12, 13, 14, 15];
    expect(M.permutationTest(a, [1, 2, 3, 4, 5, 6], 500).p).toBeLessThan(0.02);
    expect(M.permutationTest(a, [...a], 500).p).toBe(1);
  });
});

describe('linear algebra helpers', () => {
  it('dot, matVec and det2', () => {
    expect(M.dot([1, 2, 3], [4, 5, 6])).toBe(32);
    expect(
      M.matVec(
        [
          [1, 2],
          [3, 4],
        ],
        [1, 1]
      )
    ).toEqual([3, 7]);
    expect(
      M.det2([
        [1, 2],
        [3, 4],
      ])
    ).toBe(-2);
  });
});

describe('deep learning helpers', () => {
  it('relu zeroes negatives', () => {
    expect(
      M.relu([
        [-1, 2],
        [0, -3],
      ])
    ).toEqual([
      [0, 2],
      [0, 0],
    ]);
  });
  it('conv2d with an edge kernel', () => {
    const img = [
      [0, 0, 1, 1],
      [0, 0, 1, 1],
      [0, 0, 1, 1],
    ];
    const out = M.conv2d(img, [
      [-1, 1],
      [-1, 1],
    ]);
    expect(out).toEqual([
      [0, 2, 0],
      [0, 2, 0],
    ]);
  });
  it('pool2d max and average', () => {
    const m = [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
    ];
    expect(M.pool2d(m, 2, 'max')).toEqual([[6, 8]]);
    expect(M.pool2d(m, 2, 'avg')).toEqual([[3.5, 5.5]]);
  });
  it('softmax sums to 1 and is shift invariant', () => {
    const s = M.softmax([1, 2, 3]);
    expect(s.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    M.softmax([1001, 1002, 1003]).forEach((v, i) => expect(v).toBeCloseTo(s[i], 12));
  });
  it('optimise: all methods head to the minimum of a bowl', () => {
    const grad = ([x, y]) => [2 * x, 2 * y];
    for (const method of ['sgd', 'momentum', 'adam']) {
      const path = M.optimise(grad, [3, -2], { method, lr: method === 'adam' ? 0.3 : 0.1, steps: 200 });
      const [x, y] = path.at(-1);
      expect(Math.hypot(x, y)).toBeLessThan(0.1);
    }
    const blown = M.optimise(grad, [3, -2], { lr: 1.5, steps: 200 });
    expect(blown.length).toBeLessThan(201);
  });
  it('trainMlp lowers training loss', () => {
    const data = M.xorData(5, 10);
    const { history, predict } = M.trainMlp(data, data, { epochs: 300, every: 50 });
    expect(history.at(-1).train).toBeLessThan(history[0].train);
    expect(typeof predict([0, 0])).toBe('number');
  });
});
