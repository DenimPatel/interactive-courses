#!/usr/bin/env node
/* Numerics self-check for assets/js/serving-sim.js (window.ServingSim).
 *
 * The LLM-serving pages size KV caches, step times and throughputs with this
 * file; a wrong factor of two in kvBytes teaches wrong capacity arithmetic.
 * Loads the browser file into a minimal Node sandbox (check-stats-viz.js
 * pattern) and asserts identities derived independently below. Note:
 * ServingSim exports no speculative-decoding function — the shipped formula
 * E(a,k) = (1-a^(k+1))/(1-a) lives inline in the speculative-decoding page;
 * it is extracted and evaluated here against an independent series sum.
 *
 * Run: node scripts/check-serving-sim.js
 * Accumulates failures, printing each (label, expected, actual), exits 1. */
'use strict';

const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'assets', 'js', 'serving-sim.js');
const windowObj = {};
new Function('window', fs.readFileSync(SRC, 'utf8'))(windowObj);
const S = windowObj.ServingSim;
if (!S) { console.error('check-serving-sim: serving-sim.js did not export window.ServingSim'); process.exit(1); }

let failures = 0, checks = 0;
function close(a, b, tol, label) { checks++; if (!(isFinite(a) && Math.abs(a - b) <= tol)) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ' (±' + tol + '), got ' + a); } }
function eq(a, b, label) { checks++; if (a !== b) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ', got ' + a); } }
function truthy(c, label) { checks++; if (!c) { failures++; console.error('  FAIL ' + label); } }
function section(n) { console.log('· ' + n); }

section('KV-cache bytes: 2 (K,V) x layers x heads x dim x tokens x bytes x batch');
function kvWant(o) {
  const heads = o.mla ? 1 : o.kvHeads, dim = o.mla ? o.latentDim : o.headDim;
  return 2 * o.layers * heads * dim * o.tokens * o.bytesPerElem * o.batch;
}
[
  { layers: 28, kvHeads: 4, headDim: 128, tokens: 8192, bytesPerElem: 2, batch: 8 },
  { mla: true, layers: 61, latentDim: 576, tokens: 4096, bytesPerElem: 2, batch: 1 },
  { layers: 32, kvHeads: 8, headDim: 128, tokens: 4096, bytesPerElem: 1, batch: 1 },
  { layers: 80, kvHeads: 8, headDim: 128, tokens: 131072, bytesPerElem: 2, batch: 32 }
].forEach(function (cfg, i) { eq(S.kvBytes(cfg), kvWant(cfg), 'kvBytes case ' + i); });
eq(S.kvBytes(), kvWant({ layers: 32, kvHeads: 8, headDim: 128, tokens: 4096, bytesPerElem: 2, batch: 1 }), 'kvBytes defaults');
eq(S.kvBytes({ tokens: 100, batch: 4 }) / S.kvBytes({ tokens: 100, batch: 1 }), 4, 'kvBytes linear in batch');
eq(S.kvBytes({ tokens: 200 }) / S.kvBytes({ tokens: 100 }), 2, 'kvBytes linear in tokens');

section('step time: max(memory, compute) + overhead');
function stepWant(o) {
  const wb = o.paramsB * 1e9 * o.bytesPerParam;
  const flops = o.flops == null ? 2 * o.paramsB * 1e9 * o.batch : o.flops;
  const mem = (wb + o.kvBytes) / (o.bwTBs * 1e12) * 1000;
  const comp = flops / (o.peakTFLOPs * 1e12) * 1000;
  return { mem: mem, comp: comp, total: Math.max(mem, comp) + (o.overheadMs || 0), ai: flops / (wb + o.kvBytes) };
}
[
  { paramsB: 8, bytesPerParam: 2, kvBytes: 16e9, bwTBs: 3.35, peakTFLOPs: 990, batch: 1, overheadMs: 0 },
  { paramsB: 70, bytesPerParam: 1, kvBytes: 0, bwTBs: 2, peakTFLOPs: 100, batch: 64, overheadMs: 0 },
  { paramsB: 8, bytesPerParam: 2, kvBytes: 0, bwTBs: 3.35, peakTFLOPs: 990, batch: 1, overheadMs: 2.5 }
].forEach(function (o, i) {
  const got = S.stepTime(o), want = stepWant(o);
  close(got.memMs, want.mem, 1e-9, 'stepTime[' + i + '] memMs');
  close(got.computeMs, want.comp, 1e-9, 'stepTime[' + i + '] computeMs');
  close(got.totalMs, want.total, 1e-9, 'stepTime[' + i + '] totalMs = max + overhead');
  close(got.arithmeticIntensity, want.ai, 1e-9, 'stepTime[' + i + '] AI = flops/bytes');
});
eq(S.stepTime({ paramsB: 8, bytesPerParam: 2, kvBytes: 16e9, bwTBs: 3.35, peakTFLOPs: 990, batch: 1 }).bound, 'memory', 'small batch is memory-bound');
eq(S.stepTime({ paramsB: 70, bytesPerParam: 1, kvBytes: 0, bwTBs: 2, peakTFLOPs: 100, batch: 64 }).bound, 'compute', 'large batch is compute-bound');

section('roofline');
const rl = S.roofline({ peakTFLOPs: 990, bwTBs: 3.35 });
close(rl.ridge, 990 / 3.35, 1e-9, 'ridge = peak/bw');
close(rl.attainable(100), 335, 1e-9, 'attainable below ridge = AI*bw');
close(rl.attainable(1000), 990, 1e-9, 'attainable above ridge = peak');
eq(rl.bound(100), 'memory', 'bound below ridge');
eq(rl.bound(1000), 'compute', 'bound above ridge');

section('speculative decoding: page E(a,k) vs independent geometric series');
const pageSrc = fs.readFileSync(path.join(__dirname, '..', 'ai', 'llm-serving', 'speculative', 'index.html'), 'utf8');
const mE = /function E\(a, k\) \{[^}]*\}/.exec(pageSrc);
truthy(!!mE, 'speculative page defines E(a,k)');
const Epage = mE ? new Function('return ' + mE[0])() : function () { return NaN; };
function Eseries(a, k) { let s = 0, p = 1; for (let i = 0; i <= k; i++) { s += p; p *= a; } return s; }
[[0.8, 4], [0.5, 3], [0, 4], [0.95, 7]].forEach(function (c) {
  close(Epage(c[0], c[1]), Eseries(c[0], c[1]), 1e-12, 'E(' + c[0] + ',' + c[1] + ') = series sum');
});
close(Epage(0.8, 4), 3.3616, 1e-12, 'E(0.8,4) = 3.3616 (glossary anchor)');
truthy(Epage(0.8, 5) > Epage(0.8, 4), 'E grows with draft length k');

section('percentile, goodput, engine run, lognormal');
close(S.percentile([1, 2, 3, 4], 50), 2.5, 0, 'percentile p50 interpolates');
eq(S.percentile([1, 2, 3, 4], 0), 1, 'percentile p0 = min');
eq(S.percentile([1, 2, 3, 4], 100), 4, 'percentile p100 = max');
eq(S.percentile([5], 90), 5, 'percentile of singleton');
const gp = S.goodput({
  0: { ttft: 10, tpot: 5, outputLen: 100, completion: 1000 },
  1: { ttft: 9999, tpot: 5, outputLen: 100, completion: 2000 }
}, { ttftSLO: 500, tpotSLO: 50, horizon: 30000 });
close(gp.fraction, 0.5, 1e-12, 'goodput fraction');
close(gp.tps, 50, 1e-12, 'goodput tps = good tokens / span');
close(gp.rps, 0.5, 1e-12, 'goodput rps');
const pr1 = S.run({ requests: [{ id: 0, arrival: 0, promptLen: 10, outputLen: 5 }], stepMs: 20, horizon: 30000 }).perReq[0];
eq(pr1.prefilled, 10, 'run prefills the prompt');
eq(pr1.decoded, 5, 'run decodes outputLen tokens');
eq(pr1.firstTokenAt, 1, 'run first token after one prefill step');
eq(pr1.completion, 100, 'run completion = 5 decode steps x 20ms');
close(pr1.tpot, 24.75, 1e-12, 'run tpot = (completion-first)/(out-1)');
const lg = S.rng(42); let lsum = 0; const LN = 20000;
for (let i = 0; i < LN; i++) lsum += S.lognormal(lg, 512, 0.7);
truthy(Math.abs(lsum / LN - 512) <= 512 * 0.05, 'lognormal sample mean within 5% of 512');

console.log('');
if (failures) { console.error('check-serving-sim: ' + failures + ' of ' + checks + ' checks FAILED'); process.exit(1); }
console.log('check-serving-sim: all ' + checks + ' checks passed');
