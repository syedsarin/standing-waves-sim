// Standalone numerical check of the physics used in index.html.
// Not shipped to users -- just a dev-time sanity check.

function waveSpeed(T_newton, mu_gpm){
  const mu_kgpm = Math.max(mu_gpm, 0.001) / 1000;
  return Math.sqrt(Math.max(T_newton, 0.001) / mu_kgpm);
}
function wavelength(L_m, n){ return (2 * L_m) / Math.max(n, 1); }
function frequency(v, lambda){ return v / Math.max(lambda, 1e-9); }

function assertClose(a, b, tol, msg){
  if (Math.abs(a - b) > tol){
    console.error('FAIL:', msg, 'got', a, 'expected', b);
    process.exitCode = 1;
  } else {
    console.log('ok  :', msg, '(', a.toFixed(6), '~=', b.toFixed(6), ')');
  }
}

// --- test case 1: known values ---
// T=12N, mu=2 g/m -> v = sqrt(12/0.002) = sqrt(6000) = 77.4597 m/s
const v = waveSpeed(12, 2);
assertClose(v, Math.sqrt(6000), 1e-6, 'wave speed sqrt(T/mu)');

// L=1.2, n=2 -> lambda = 2*1.2/2 = 1.2 m
const L = 1.2, n = 2;
const lambda = wavelength(L, n);
assertClose(lambda, 1.2, 1e-9, 'wavelength 2L/n');

const f = frequency(v, lambda);
assertClose(f, v / 1.2, 1e-9, 'frequency v/lambda');

const omega = 2 * Math.PI * f;
const k = 2 * Math.PI / lambda;

// --- test case 2: component decomposition must reconstruct resultant ---
const A = 0.08;
function y_resultant(x, t){ return A * Math.sin(k * x) * Math.cos(omega * t); }
function y_right(x, t){ return (A / 2) * Math.sin(k * x - omega * t); }
function y_left(x, t){ return (A / 2) * Math.sin(k * x + omega * t); }

for (const x of [0, 0.13, 0.3, 0.6, 0.91, 1.2]){
  for (const t of [0, 0.001, 0.037, 0.25, 1.3]){
    const sum = y_right(x, t) + y_left(x, t);
    assertClose(sum, y_resultant(x, t), 1e-9, `components sum = resultant @x=${x},t=${t}`);
  }
}

// --- test case 3: node positions truly stationary for all t ---
function nodePositions(L, n){
  const arr = [];
  for (let m = 0; m <= n; m++) arr.push(m * L / n);
  return arr;
}
const nodes = nodePositions(L, n);
console.log('nodes:', nodes);
for (const nx of nodes){
  for (const t of [0, 0.1, 0.5, 1.0, 3.33]){
    assertClose(y_resultant(nx, t), 0, 1e-9, `node at x=${nx} stays at 0, t=${t}`);
  }
}

// --- test case 4: antinodes hit +-A exactly when cos(omega t) = +-1 ---
function antinodePositions(L, n){
  const arr = [];
  for (let m = 0; m < n; m++) arr.push((2 * m + 1) * L / (2 * n));
  return arr;
}
const antis = antinodePositions(L, n);
console.log('antinodes:', antis);
for (const ax of antis){
  const peak = y_resultant(ax, 0); // t=0 -> cos=1
  assertClose(Math.abs(peak), A, 1e-9, `antinode at x=${ax} reaches full amplitude A`);
}

// --- test case 5: changing T must NOT move node/antinode positions (the "Aha" claim) ---
const nodesBefore = nodePositions(L, n).join(',');
const T2 = 45; // different tension
const v2 = waveSpeed(T2, 2);
const lambda2 = wavelength(L, n); // depends only on L, n -- unaffected by T
const nodesAfter = nodePositions(L, n).join(',');
assertClose(lambda2, lambda, 1e-9, 'lambda unaffected by tension change');
if (nodesBefore !== nodesAfter){
  console.error('FAIL: node positions changed with tension (they must not)');
  process.exitCode = 1;
} else {
  console.log('ok  : node positions identical after tension change ->', nodesAfter);
}
const f2 = frequency(v2, lambda2);
console.log('frequency changed from', f.toFixed(3), 'Hz to', f2.toFixed(3), 'Hz as T: 12N -> 45N (expected, this is the point)');

console.log(process.exitCode ? '\n--- SOME TESTS FAILED ---' : '\n--- ALL TESTS PASSED ---');
