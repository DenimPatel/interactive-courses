#!/usr/bin/env node
/* Numerics self-check for assets/js/calc-viz.js (window.CalcViz).
 *
 * The calculus pages differentiate, integrate and trace fields with this file;
 * a wrong central-difference step or RK4 weight silently teaches the wrong
 * derivative. Loads the browser file into a minimal Node sandbox (the
 * check-stats-viz.js loader pattern) and asserts closed-form identities
 * computed independently below.
 *
 * Run: node scripts/check-calc-viz.js
 * Accumulates failures, printing each (label, expected, actual), exits 1. */
'use strict';

const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'assets', 'js', 'calc-viz.js');
const windowObj = {};
new Function('window', fs.readFileSync(SRC, 'utf8'))(windowObj);
const C = windowObj.CalcViz;
if (!C) { console.error('check-calc-viz: calc-viz.js did not export window.CalcViz'); process.exit(1); }

let failures = 0, checks = 0;
function close(a, b, tol, label) { checks++; if (!(isFinite(a) && Math.abs(a - b) <= tol)) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ' (±' + tol + '), got ' + a); } }
function eq(a, b, label) { checks++; if (a !== b) { failures++; console.error('  FAIL ' + label + ': expected ' + b + ', got ' + a); } }
function truthy(c, label) { checks++; if (!c) { failures++; console.error('  FAIL ' + label); } }
function section(n) { console.log('· ' + n); }

section('derivatives (central differences vs closed form)');
[
  [x => x * x, 3, 6, 'd/dx x^2 @3 = 6'],
  [x => x * x * x, 2, 12, 'd/dx x^3 @2 = 12'],
  [Math.sin, 0.7, Math.cos(0.7), 'd/dx sin @0.7 = cos'],
  [Math.cos, 0.5, -Math.sin(0.5), 'd/dx cos @0.5 = -sin'],
  [Math.exp, 1, Math.E, 'd/dx exp @1 = e'],
  [x => 1 / x, 2, -0.25, 'd/dx 1/x @2 = -1/4']
].forEach(function (c) { close(C.numericDeriv(c[0], c[1]), c[2], 1e-6, c[3]); });
close(C.derivative(x => x * x)(2), 4, 1e-6, 'derivative(x^2)(2) = 4');

section('gradient and Hessian');
const g2 = C.numericGrad(p => p[0] * p[0] + 3 * p[1], [2, 5]);
close(g2[0], 4, 1e-6, 'grad(x^2+3y)[0] @[2,5] = 4');
close(g2[1], 3, 1e-6, 'grad(x^2+3y)[1] @[2,5] = 3');
const H2 = C.numericHess(p => p[0] * p[0] * p[1] + p[1] * p[1], [2, 3]);
[[6, 4], [4, 2]].forEach(function (row, i) { row.forEach(function (v, j) { close(H2[i][j], v, 1e-4, 'hess(x^2y+y^2)[' + i + '][' + j + ']'); }); });
close(C.gradient(p => p[0] * p[0])([3])[0], 6, 1e-6, 'gradient(x^2)(3) = 6');

section('tangent, secant, Taylor');
const tan = C.tangentLine(x => x * x, 2);
close(tan.slope, 4, 1e-6, 'tangent slope of x^2 @2 = 4');
close(tan.at(4), 12, 1e-6, 'tangent at(4) = 12');
close(C.secantLine(Math.sin, 0, Math.PI / 2).slope, 2 / Math.PI, 1e-12, 'secant slope sin = 2/pi');
const tce = C.taylorCoeffs(x => x * x, 2, 2, { derivs: [4, 4, 2] });
[4, 4, 1].forEach(function (v, i) { close(tce[i], v, 1e-12, 'taylor coeffs exact[' + i + ']'); });
const tcn = C.taylorCoeffs(Math.exp, 0, 4);
[1, 1, 0.5, 1 / 6, 1 / 24].forEach(function (v, i) { close(tcn[i], v, 5e-3, 'taylor coeffs exp[' + i + ']'); });
eq(C.evalPoly([1, 2, 3], 2), 17, 'evalPoly([1,2,3],2) = 17');

section('Riemann sums');
[
  ['trapezoid', Math.sin, 0, Math.PI, 1000, 2, 1e-4, 'int sin[0,pi]=2 trapezoid'],
  ['mid', Math.exp, 0, 1, 1000, Math.E - 1, 1e-5, 'int exp[0,1]=e-1 midpoint'],
  ['left', x => x, 0, 1, 100, 0.495, 1e-12, 'int x[0,1] left = 0.495'],
  ['right', x => x, 0, 1, 100, 0.505, 1e-12, 'int x[0,1] right = 0.505']
].forEach(function (c) {
  const r = C.riemannSum(c[1], c[2], c[3], c[4], c[0]);
  close(r.sum, c[5], c[6], c[7]);
  eq(r.pieces.length, c[4], c[7] + ': piece count');
});
const pr = C.riemannSum(Math.sin, 0, Math.PI, 50, 'trapezoid');
close(pr.pieces.reduce(function (s, p) { return s + p.area; }, 0), pr.sum, 1e-12, 'Riemann pieces sum to .sum');

section('ODE integration (RK4 vs Euler)');
const rk = C.integrate(function (t, y) { return y; }, 1, 0, 1, 0.01, 'rk4');
const eu = C.integrate(function (t, y) { return y; }, 1, 0, 1, 0.01, 'euler');
const rkErr = Math.abs(rk.values[rk.values.length - 1] - Math.E);
const euErr = Math.abs(eu.values[eu.values.length - 1] - Math.E);
close(rk.values[rk.values.length - 1], Math.E, 1e-6, "RK4 y'=y, y(1)=e");
truthy(euErr < 0.02, 'Euler error < 0.02 at h=0.01');
truthy(rkErr < euErr / 100, 'RK4 error < Euler error / 100');
const decay = C.integrate(function (t, y) { return -y; }, 1, 0, 1, 0.01, 'rk4');
close(decay.values[decay.values.length - 1], Math.exp(-1), 1e-6, "RK4 y'=-y, y(1)=e^-1");

section('contours and streamlines');
const cd = C.contourData(function (x, y) { return x * x + y * y; }, { x: [-1, 1], y: [-1, 1] }, [0.25], { nx: 41, ny: 41 });
truthy(cd.segments.length > 50, 'contour of x^2+y^2 has segments');
let cErr = 0;
cd.segments.forEach(function (s) {
  cErr = Math.max(cErr, Math.abs(s.x0 * s.x0 + s.y0 * s.y0 - 0.25), Math.abs(s.x1 * s.x1 + s.y1 * s.y1 - 0.25));
});
close(cErr, 0, 5e-3, 'contour endpoints lie on level 0.25');
const sl = C.streamline(function (x, y) { return [y, -x]; }, [1, 0], 100, 0.05);
eq(sl[0].x, 1, 'streamline starts at p0 (x)');
eq(sl[0].y, 0, 'streamline starts at p0 (y)');
close(Math.hypot(sl[sl.length - 1].x, sl[sl.length - 1].y), 1, 1e-6, 'rotation streamline keeps radius 1');

section('utilities');
const ls = C.linspace(0, 1, 5);
eq(ls.length, 5, 'linspace length');
eq(ls[0], 0, 'linspace first');
eq(ls[4], 1, 'linspace last');
eq(C.niceStep(10, 5), 2, 'niceStep(10,5) = 2');
eq(C.hexToRgb('#2b5fff')[2], 255, 'hexToRgb blue channel');

console.log('');
if (failures) { console.error('check-calc-viz: ' + failures + ' of ' + checks + ' checks FAILED'); process.exit(1); }
console.log('check-calc-viz: all ' + checks + ' checks passed');
