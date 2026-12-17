'use strict';
// Pour It Out (Alchemist; takes every Bad Batch out, Toxin per card). Chain: the spoiled batches, two cracked flasks of
// them -> he upends both, one in each fist, over the foe crouched under him -> the green comes out in two ropes ->
// it breaks over the foe's hood and runs down it, the foe's arms up too late. He stands facing left, over it.
// Anchor: the foe's hood crown (measured); the flask mouths are set above it and the fists solved to the flasks.
// Layers: glow -> foe -> both flasks (under the fingers) -> him -> the two pours -> the drench on the hood.
const K = require('../r2kit'), S = require('../surf'), P = require('../r2parts'), A = require('../parts_al'), U = require('../parts_cu'), { hy, f } = K;
const TOX = { body: '#7f9e2a', core: '#eef4c8', shade: '#2e3e10', foam: '#c8dc7a' };
module.exports = () => {
  const C = hy.card('al_pour_it_out', { land: [470, 260] });
  const F = hy.foe(C, 'cower', { at: [440, 612], h: 400, flip: true });
  const ys = F.outline.map(q => q[1]), top = F.outline[ys.indexOf(Math.min(...ys))];
  const o = { at: [745, 398], scale: 0.92, hide: ['flask'], mirror: true };
  const base = { torso: 10, head: 14, thigh_n: 8, thigh_f: -6 };
  const k = 1.05;
  // the two flasks, upended above the hood; the fists hold them round the belly
  let m1 = [top[0] + 112, top[1] - 62], m2 = [top[0] + 30, top[1] - 74];
  const belly = (m, a) => { const r = a * Math.PI / 180, q = [0, 76 * k]; return [m[0] + q[0] * Math.cos(r) - q[1] * Math.sin(r), m[1] + q[0] * Math.sin(r) + q[1] * Math.cos(r)]; };
  const a1 = 200, a2 = 214, g1 = [top[0] + 118, top[1] - 96], g2 = [top[0] + 50, top[1] - 112];
  const Bn = U.reachS(C, 'alchemist', base, o, 'n', g1, { ua: [-200, 0, 4], fa: [-150, 20, 4] });
  const Bf = U.reachS(C, 'alchemist', Bn.pose, o, 'f', g2, { ua: [-200, 60, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, Bf.pose, o);
  // the flasks sit in the fists as solved: each mouth set back from its fist along the flask's own axis
  const mouthAt = (fz, a) => { const b = belly([0, 0], a); return [fz[0] - b[0] * 0.3, fz[1] - b[1] * 0.3]; };   // held by the neck
  m1 = mouthAt(R.fist('n'), a1); m2 = mouthAt(R.fist('f'), a2);
  C.glow(top[0], top[1], 240, '#b8d060', 0.3);
  P.ground(C, 440, 220); P.ground(C, 745, 200);
  A.flask(C, m2, k, { liq: '#5c7418', level: m2[1] - 160 * k, tint: '#e4f0e8', cork: false, a: a2 });
  A.flask(C, m1, k, { liq: '#5c7418', level: m1[1] - 160 * k, tint: '#e4f0e8', cork: false, a: a1 });
  for (const [m, a] of [[m1, a1], [m2, a2]]) { const c0 = belly(m, a).map((v, i) => v + (belly(m, a)[i] - m[i]) * 0.15), r = a * Math.PI / 180, ax = [Math.cos(r), Math.sin(r)];
    U.crack(C, U.jag(C, [c0[0] - ax[0] * 26 * k - 4, c0[1] - ax[1] * 26 * k + 10], [c0[0] + ax[0] * 22 * k + 6, c0[1] + ax[1] * 22 * k - 16], 5, 5), { w: 2.6, branch: 2 }); }
  R.put();
  // the two pours, from the mouths onto the hood, and the spoiled green running down it
  const PO = { body: TOX.body, core: TOX.core, shade: TOX.shade, drops: 2, tongues: 2, end: 0.9 };
  A.pour(C, [m1, [m1[0] - 8, m1[1] + 18], [m1[0] - 14, (m1[1] + top[1]) / 2 + 8], [top[0] + 44, top[1] + 4], [top[0] + 40, top[1] + 22]], 9, 15, PO);
  A.pour(C, [m2, [m2[0] - 6, m2[1] + 16], [m2[0] - 10, (m2[1] + top[1]) / 2 + 4], [top[0] + 2, top[1] - 10], [top[0] - 2, top[1] + 8]], 9, 16, PO);
  A.drench(C, F, [top[0] + 14, top[1] + 4], 180, { runs: 6, drips: 2, film: 0.3, col: TOX });
  console.error('  pour: top', top.map(Math.round), 'head', F.head.map(Math.round), 'g1', g1.map(Math.round), Bn.d.toFixed(1), 'g2', g2.map(Math.round), Bf.d.toFixed(1), JSON.stringify(Bf.pose), 'fists', R.fist('n').map(Math.round), R.fist('f').map(Math.round), 'sh', R.J('upperarm_n').map(Math.round), R.J('upperarm_f').map(Math.round));
  return C.svg();
};
