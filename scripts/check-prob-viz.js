#!/usr/bin/env node
/* Numerics self-check for assets/js/prob-viz.js (window.Prob).
 *
 * The probability pages evaluate erf/erfinv tails, incomplete beta/gamma
 * areas and entropy/KL figures with this file; a wrong constant there
 * silently teaches the wrong probability. Loads the browser file into a
 * minimal Node sandbox (check-stats-viz.js pattern) and asserts values
 * known independently: closed forms re-derived in-script, constants from
 * python3 (math.erf/lgamma, statistics.NormalDist), and seeded-stream
 * values reproduced by an independent LCG below (Guide.seededRandom).
 * Units: Prob.info is natural-log (nats) unless {base} is passed.
 *
 * Run: node scripts/check-prob-viz.js
 * Accumulates failures, printing each (label, expected, actual), exits 1. */
'use strict';

const fs = require('fs');
const path = require('path');
function load(win, file) { new Function('window', fs.readFileSync(path.join(__dirname, '..', file), 'utf8'))(win); }
const windowObj = {};
// No unseeded randomness anywhere in this harness: only Prob.rng streams.
windowObj.Guide = {
  seededRandom: function (seed) { let s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; },
  themeColors: function () { return { accent: '#2b5fff', accent2: '#d6006c', text: '#201e1d', divider: '#ccc', font: 'sans-serif', mono: 'monospace', series: [] }; }
};
load(windowObj, 'assets/js/linalg-viz.js');
load(windowObj, 'assets/js/prob-viz.js');
const P = windowObj.Prob, sf = P.sf, info = P.info;
if (!P) { console.error('check-prob-viz: prob-viz.js did not export window.Prob'); process.exit(1); }

let failures = 0, checks = 0;
function close(a, b, tol, label) { checks++; if (!(isFinite(a) && Math.abs(a - b) <= tol)) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ' (±' + tol + '), got ' + a); } }
function eq(a, b, label) { checks++; if (a !== b) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ', got ' + a); } }
function truthy(c, label) { checks++; if (!c) { failures++; console.error('  FAIL ' + label); } }
function section(n) { console.log('· ' + n); }

section('special functions (closed forms + python3 constants)');
close(sf.erf(0.5), 0.5204998778130465, 1e-12, 'erf(0.5)');
close(sf.erf(1), 0.8427007929497149, 1e-12, 'erf(1)');
close(sf.erf(-0.7), -0.6778011938374184, 1e-12, 'erf(-0.7) odd');
close(sf.erf(0), 0, 1e-15, 'erf(0) = 0');
close(sf.erfinv(0.5), 0.47693627620446982, 1e-12, 'erfinv(0.5)');
close(sf.erfinv(0.8), 0.90619380243682335, 1e-12, 'erfinv(0.8)');
close(sf.erfinv(-0.5), -0.47693627620446982, 1e-12, 'erfinv(-0.5)');
close(sf.lgamma(5), Math.log(24), 1e-12, 'lgamma(5) = ln 24');
close(sf.lgamma(0.5), 0.5 * Math.log(Math.PI), 1e-12, 'lgamma(1/2) = (1/2) ln pi');
close(sf.lgamma(1.5), 0.5 * Math.log(Math.PI) - Math.log(2), 1e-12, 'lgamma(3/2)');
close(sf.lbeta(2, 3), -Math.log(12), 1e-12, 'lbeta(2,3) = -ln 12 (B(2,3)=1/12)');
close(sf.logChoose(10, 3), Math.log(120), 1e-12, 'logChoose(10,3) = ln 120');
close(sf.logChoose(5, 2), Math.log(10), 1e-12, 'logChoose(5,2) = ln 10');
// P(1,x)=1-e^-x; P(2,x)=1-e^-x(1+x); I_x(1,1)=x; I_x(2,2)=3x^2-2x^3; I_0.5(2,3)=0.6875
close(sf.regIncGamma(1, 1), 1 - Math.exp(-1), 1e-12, 'P(1,1) = 1-e^-1');
close(sf.regIncGamma(2, 3), 1 - 4 * Math.exp(-3), 1e-12, 'P(2,3) = 1-4e^-3');
close(sf.regIncBeta(1, 1, 0.37), 0.37, 1e-12, 'I_0.37(1,1) = x');
close(sf.regIncBeta(2, 2, 0.3), 3 * 0.09 - 2 * 0.027, 1e-12, 'I_0.3(2,2) = 0.216');
close(sf.regIncBeta(2, 3, 0.5), 0.6875, 1e-12, 'I_0.5(2,3) = 0.6875');

section('entropy / KL (nats; base-2 only where stated)');
close(info.entropy([0.5, 0.5]), Math.log(2), 1e-12, 'H(fair coin) = ln 2 nats');
close(info.entropy([0.5, 0.5], { base: 2 }), 1, 1e-12, 'H(fair coin) = 1 bit');
close(info.entropy([0.25, 0.25, 0.25, 0.25]), Math.log(4), 1e-12, 'H(uniform 4) = ln 4');
close(info.entropy([1, 0, 0]), 0, 1e-12, 'H(point mass) = 0');
close(info.entropy([0.25, 0.25, 0.5]), 1.0397207708399179, 1e-12, 'H([1/4,1/4,1/2]) nats');
close(info.crossEntropy([0.5, 0.5], [0.5, 0.5]), Math.log(2), 1e-12, 'cross-entropy fair||fair = ln 2');
close(info.kl([0.5, 0.5], [0.5, 0.5]), 0, 1e-12, 'KL(p||p) = 0');
close(info.kl([0.5, 0.5], [0.25, 0.75]), 0.14384103622589042, 1e-12, 'KL fair||[.25,.75]');
close(info.js([0.5, 0.5], [0.5, 0.5]), 0, 1e-12, 'JS(p,p) = 0');
close(info.mutualInfo([[0.25, 0.25], [0.25, 0.25]]), 0, 1e-12, 'MI(independent) = 0');
close(info.mutualInfo([[0.5, 0], [0, 0.5]]), Math.log(2), 1e-12, 'MI(perfect) = ln 2');

section('seeded samplers vs closed form (independent LCG oracle)');
function lcg(seed) { let s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// Exact: independent LCG must reproduce the first Exp(2) draw bit-for-bit.
{
  const u1 = lcg(12345)();
  close(P.rng(12345).exp(2), -Math.log(1 - u1) / 2, 1e-15, 'Exp(2) first draw, seed 12345');
  const u6 = lcg(12345)();
  close(P.dist.exponential(2).sample(P.rng(12345)), -Math.log(1 - u6) / 2, 1e-15, 'dist Exp(2) first draw');
  const b = lcg(42); let bits = ''; for (let i = 0; i < 10; i++) bits += b() < 0.3 ? '1' : '0';
  const rb = P.rng(42); let got = ''; for (let i = 0; i < 10; i++) got += rb.bernoulli(0.3);
  eq(got, bits, 'Bernoulli(0.3) first 10, seed 42');
}
// Moment sanity (deterministic seeds, so these are exact reproducible oracles).
{
  const N = 20000, ed = P.dist.exponential(2), re = P.rng(12345);
  let sum = 0; for (let i = 0; i < N; i++) sum += ed.sample(re);
  close(sum / N, 0.4952905858648796, 1e-15, 'Exp(2) seeded mean, seed 12345, N=20000 (exact oracle pin)');
  truthy(Math.abs(sum / N - 0.5) < 5 * 0.5 / Math.sqrt(N), 'Exp(2) mean within 5 SE of 1/2');
  const bd = P.dist.bernoulli(0.3), rb7 = P.rng(7);
  let cnt = 0; for (let i = 0; i < N; i++) cnt += bd.sample(rb7);
  eq(cnt, 5943, 'Bernoulli(0.3) seeded count, seed 7, N=20000');
  truthy(cnt / N > 0.28 && cnt / N < 0.32, 'Bernoulli frequency near p=0.3');
}

section('Kalman gain identity (scalar, hand-computed)');
{
  const kf = P.filters.kalman({ F: [[1]], H: [[1]], Q: [[0]], R: [[1]], x0: [0], P0: [[4]] });
  kf.update(2);
  close(kf.x[0], 1.6, 1e-12, 'K = P/(P+R) = 4/5 -> x = 1.6');
  close(kf.P[0][0], 0.8, 1e-12, 'posterior P = (1-K)P = 0.8');
  const kf2 = P.filters.kalman({ F: [[1]], H: [[1]], Q: [[0.25]], R: [[1]], x0: [0], P0: [[4]] });
  kf2.predict();
  close(kf2.x[0], 0, 1e-12, 'predict mean stays 0');
  close(kf2.P[0][0], 4.25, 1e-12, 'predicted P = 4 + Q = 4.25');
  close(kf2.logLikelihood(3), -0.5 * (Math.log(2 * Math.PI) + Math.log(5.25) + 9 / 5.25), 1e-12, 'innovation log-likelihood (S=5.25)');
  kf2.update(3);
  close(kf2.x[0], 17 / 7, 1e-12, 'predict+update x = 17/7');
  close(kf2.P[0][0], 17 / 21, 1e-12, 'predict+update P = 17/21');
}

section('Metropolis stationary mean (target N(2, sigma=2), seeded)');
{
  const mc = P.mcmc.metropolis(function (x) { return -0.5 * Math.pow((x - 2) / 2, 2); }, { rng: P.rng(99), x0: 0, step: 1.5 });
  for (let i = 0; i < 8500; i++) mc.step();
  const xs = mc.samples.slice(500), m = xs.reduce(function (s, v) { return s + v; }, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / xs.length);
  close(mc.samples[0], -0.12482658670656538, 1e-12, 'first seeded proposal chain value');
  close(m, 1.916482223122471, 1e-12, 'seeded post-burn-in mean (exact oracle pin)');
  truthy(Math.abs(m - 2) < 0.25, 'stationary mean within 0.25 of target mean 2');
  truthy(Math.abs(sd - 2) < 0.35, 'stationary sd within 0.35 of target sd 2');
  truthy(mc.rate > 0.3 && mc.rate < 0.95, 'acceptance rate in (0.3, 0.95)');
}

console.log('');
if (failures) { console.error('check-prob-viz: ' + failures + ' of ' + checks + ' checks FAILED'); process.exit(1); }
console.log('check-prob-viz: all ' + checks + ' checks passed');
