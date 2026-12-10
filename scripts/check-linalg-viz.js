#!/usr/bin/env node
/* Numerics self-check for assets/js/linalg-viz.js (window.LinAlg.mat).
 *
 * The linear-algebra pages factor, invert and decompose matrices with this
 * file; a wrong LU pivot or Jacobi rotation silently teaches the wrong
 * decomposition. Loads the files into a minimal Node sandbox
 * (check-stats-viz.js pattern: Guide stub + guide-math for eigSym) and
 * asserts closed forms on hand-verifiable matrices, with reconstructions
 * (PA=LU, A=QR, A=USV', AV=lambda V) computed by an independent multiply.
 * Near-singular case (CLAUDE.md, Part 19): kappa=1e8 as
 * R(0.6) diag(1,1e-8) R(-0.4)'; eig(A'A) squares kappa to 1e16 (~machine
 * eps) and loses sigma2, while one-sided Jacobi SVD must still recover it.
 *
 * Run: node scripts/check-linalg-viz.js
 * Accumulates failures, printing each (label, expected, actual), exits 1. */
'use strict';

const fs = require('fs');
const path = require('path');
function load(win, file) { new Function('window', fs.readFileSync(path.join(__dirname, '..', file), 'utf8'))(win); }
const windowObj = {};
windowObj.Guide = {
  seededRandom: function (seed) { let s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; },
  themeColors: function () { return { accent: '#2b5fff', accent2: '#d6006c', text: '#201e1d', divider: '#ccc', font: 'sans-serif', mono: 'monospace', series: [] }; }
};
load(windowObj, 'assets/js/guide-math.js');
load(windowObj, 'assets/js/linalg-viz.js');
const M = windowObj.LinAlg && windowObj.LinAlg.mat;
if (!M) { console.error('check-linalg-viz: linalg-viz.js did not export window.LinAlg.mat'); process.exit(1); }

let failures = 0, checks = 0;
function close(a, b, tol, label) { checks++; if (!(isFinite(a) && Math.abs(a - b) <= tol)) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ' (±' + tol + '), got ' + a); } }
function eq(a, b, label) { checks++; if (a !== b) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ', got ' + a); } }
function truthy(c, label) { checks++; if (!c) { failures++; console.error('  FAIL ' + label); } }
function section(n) { console.log('· ' + n); }
// Independent oracle ops (never borrowed from the layer under test).
function mm(A, B) { return A.map(function (r) { return B[0].map(function (_, j) { return r.reduce(function (s, x, k) { return s + x * B[k][j]; }, 0); }); }); }
function tr(A) { return A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); }); }
function fro(A) { return Math.sqrt(A.reduce(function (s, r) { return s + r.reduce(function (t, x) { return t + x * x; }, 0); }, 0)); }
function err(A, B) { return fro(A.map(function (r, i) { return r.map(function (x, j) { return x - B[i][j]; }); })); }
function eye(n) { return Array.from({ length: n }, function (_, i) { return Array.from({ length: n }, function (_, j) { return i === j ? 1 : 0; }); }); }
function closeMat(A, B, tol, label) { close(err(A, B), 0, tol, label); }
function rot(t) { return [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]]; }

section('LU / det / inverse / solve (2x2 hand values)');
{
  const A = [[2, 1], [5, 3]], lu = M.lu(A);
  closeMat(mm(lu.P, A), mm(lu.L, lu.U), 1e-12, 'PA = LU');
  truthy(!lu.singular, 'LU nonsingular flag clear');
  closeMat(lu.L, [[1, 0], [0.4, 1]], 1e-12, 'L of [[2,1],[5,3]]');
  closeMat(lu.U, [[5, 3], [0, -0.2]], 1e-12, 'U of [[2,1],[5,3]] (pivoted)');
  close(M.det(A), 1, 1e-12, 'det [[2,1],[5,3]] = 1'); close(M.det([[4, 7], [2, 6]]), 10, 1e-12, 'det [[4,7],[2,6]] = 10');
  closeMat(M.inverse([[4, 7], [2, 6]]), [[0.6, -0.7], [-0.2, 0.4]], 1e-12, 'inverse [[4,7],[2,6]]');
  closeMat(M.inverse([[2, 1], [5, 3]]), [[3, -1], [-5, 2]], 1e-12, 'inverse [[2,1],[5,3]]');
  const x = M.solve([[4, 7], [2, 6]], [3, 5]);
  [-1.7, 1.4].forEach(function (w, i) { close(x[i], w, 1e-12, 'solve x[' + i + ']'); });
  truthy(M.lu([[1, 2], [2, 4]]).singular, 'singular flagged for rank-1 input');
  eq(M.inverse([[1, 2], [2, 4]]), null, 'inverse returns null when singular');
}

section('QR (3x2, thin/full Q per layer contract)');
{
  const A = [[1, 0], [1, 1], [0, 1]], q = M.qr(A);
  closeMat(mm(q.Q, q.R), A, 1e-12, 'A = Q R reconstruction');
  closeMat(mm(tr(q.Q), q.Q), eye(q.Q[0].length), 1e-12, "Q'Q = I orthogonality");
  [[1, 0], [2, 0], [2, 1]].forEach(function (ij) { close(q.R[ij[0]][ij[1]], 0, 1e-12, 'R below diagonal [' + ij + '] = 0'); });
  truthy(q.R[0][0] !== 0, 'R[0][0] nonzero');
}

section('SVD closed forms + reconstructions (independent multiply)');
function svdCheck(A, S, label) {
  const s = M.svd(A);
  eq(s.S.length, S.length, label + ': S length');
  S.forEach(function (v, i) { close(s.S[i], v, 1e-12, label + ' S[' + i + '] = ' + v); });
  const D = eye(s.S.length).map(function (r, i) { return r.map(function (_, j) { return i === j ? s.S[i] : 0; }); });
  closeMat(mm(mm(s.U, D), tr(s.V)), A, 1e-12, label + ': A = U S V\' reconstruction');
  closeMat(mm(tr(s.U), s.U), eye(s.S.length), 1e-12, label + ": U'U = I");
  closeMat(mm(tr(s.V), s.V), eye(s.S.length), 1e-12, label + ": V'V = I");
  return s;
}
svdCheck([[3, 0], [0, -2]], [3, 2], 'diag(3,-2)');
svdCheck([[3, 1], [1, 3]], [4, 2], '[[3,1],[1,3]]');
svdCheck([[0, -2], [2, 0]], [2, 2], 'scaled rotation');
{
  const A = [[1, 2], [3, 4], [5, 6]], s = M.svd(A);
  const D = [[s.S[0], 0], [0, s.S[1]]];
  closeMat(mm(mm(s.U, D), tr(s.V)), A, 1e-12, 'rectangular 3x2: A = U S V\'');
  closeMat(mm(tr(s.U), s.U), eye(2), 1e-12, "rectangular 3x2: U'U = I");
  closeMat(mm(tr(s.V), s.V), eye(2), 1e-12, "rectangular 3x2: V'V = I");
  close(M.rank(A), 2, 0, 'rank of 3x2 full-rank matrix = 2');
  close(M.cond([[3, 0], [0, -2]]), 1.5, 1e-12, 'cond diag(3,-2) = 3/2');
}

section('pseudoinverse (rank-deficient + rectangular, Moore-Penrose identities)');
{
  const A = [[1, 2], [2, 4]];
  closeMat(M.pinv(A), [[0.04, 0.08], [0.08, 0.16]], 1e-12, 'pinv of rank-1 [[1,2],[2,4]] = A/25');
  closeMat(mm(mm(A, M.pinv(A)), A), A, 1e-12, 'A pinv(A) A = A');
  eq(M.rank(A), 1, 'rank of [[1,2],[2,4]] = 1');
  closeMat(M.pinv([[2, 0], [0, 0]]), [[0.5, 0], [0, 0]], 1e-12, 'pinv diag(2,0)');
  closeMat(M.pinv([[1], [2]]), [[0.2, 0.4]], 1e-12, 'pinv of column [1;2] = [1/5, 2/5]');
  const Pm = M.pinv([[1, 0], [1, 1], [0, 1]]);
  closeMat(mm(mm([[1, 0], [1, 1], [0, 1]], Pm), [[1, 0], [1, 1], [0, 1]]), [[1, 0], [1, 1], [0, 1]], 1e-12, 'rectangular A pinv(A) A = A');
}

section('eigen: symmetric known + 2x2 closed form (residuals A v = lambda v)');
function eigCheck(A, vals, label) {
  const e = M.eigSym(A);
  vals.forEach(function (v, i) { close(e.values[i], v, 1e-10, label + ' value[' + i + ']'); });
  e.values.forEach(function (lam, j) {
    const v = e.vectors.map(function (r) { return r[j]; });
    const Av = A.map(function (r) { return r.reduce(function (s, x, k) { return s + x * v[k]; }, 0); });
    v.forEach(function (x, i) { close(Av[i], lam * x, 1e-10, label + ' A v = lambda v, col ' + j + ' row ' + i); });
  });
}
eigCheck([[2, 1], [1, 2]], [3, 1], 'eigSym [[2,1],[1,2]]');
eigCheck([[3, 1, 0], [1, 3, 0], [0, 0, 5]], [5, 4, 2], 'eigSym block diag 3x3');
eigCheck([[5, 0, 0], [0, 2, 0], [0, 0, -1]], [5, 2, -1], 'eigSym diagonal 3x3');
{
  const e = M.eig2x2([[4, 1], [2, 3]]);
  [5, 2].forEach(function (w, i) { close(e.values[i].re, w, 1e-12, 'eig2x2 lambda[' + i + ']'); });
  close(e.values[0].im, 0, 1e-12, 'eig2x2 imaginary part 0');
  const v = e.vectors[0];
  close(4 * v[0] + v[1], 5 * v[0], 1e-12, 'eig2x2 eigenvector residual row 0');
  close(2 * v[0] + 3 * v[1], 5 * v[1], 1e-12, 'eig2x2 eigenvector residual row 1');
  const rc = M.eig2x2([[0, 1], [-1, 0]]);
  close(rc.values[0].re, 0, 1e-12, 'eig2x2 rotation re=0'); close(Math.abs(rc.values[0].im), 1, 1e-12, 'eig2x2 rotation |im|=1');
}

section('near-singular SVD (Part 19): kappa=1e8 survives one-sided Jacobi');
{
  const eps = 1e-8;
  const A = mm(mm(rot(0.6), [[1, 0], [0, eps]]), tr(rot(-0.4)));
  const s = M.svd(A);
  close(s.S[0], 1, 1e-12, 'sigma1 = 1');
  truthy(Math.abs(s.S[1] - eps) / eps < 1e-6, 'sigma2 = 1e-8 recovered to rel err < 1e-6');
  close(M.cond(A), 1e8, 1e8 * 1e-6, 'cond(A) = 1e8 to rel err < 1e-6');
  const D = [[s.S[0], 0], [0, s.S[1]]];
  closeMat(mm(mm(s.U, D), tr(s.V)), A, 1e-12, 'near-singular A = U S V\' reconstruction');
}

section('least squares via QR (exact line)');
{
  const x = M.lstsq([[1, 0], [1, 1], [1, 2]], [1, 3, 5]);
  [1, 2].forEach(function (w, i) { close(x[i], w, 1e-12, 'lstsq x[' + i + ']'); });
}

console.log('');
if (failures) { console.error('check-linalg-viz: ' + failures + ' of ' + checks + ' checks FAILED'); process.exit(1); }
console.log('check-linalg-viz: all ' + checks + ' checks passed');
