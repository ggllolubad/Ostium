'use strict';
// Decant (B+ pass 2026-12-22). A still-room by day. He tips a big stoneware ewer, his fist closed in its handle -> a thin run falls through a cloth
// tied over a wide glass jar on the bench -> the mud stays behind on the cloth, clear brine drips and gathers under it, lit by the window.
// Layers: room, window -> him -> bench -> jar, cloth -> pour -> ewer -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), BW = require('../parts_bw'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_decant', { land: [420, 400] }); { const sh = A.shelf; let n = 0; A.shelf = (...a) => n++ ? sh(...a) : 0; try { A2.stillRoom(C); } finally { A.shelf = sh; } }   // the upper shelf only: the lower one's jars stood in the ewer's handle
  const r = PV.rng11(5);
  const X = new (require('../kit').Card)('x', { back: false }), Z = { c: [604, 252], a: 55, k: 1.02 }, E0 = A2.ewer(X, Z.c, Z.a, Z.k), o = { at: [926, 640], scale: 1.42, mirror: true, hide: ['flask'] }, gw = (() => { const a0 = E0.T(0, 60), b0 = E0.T(0, 100); return Math.atan2(b0[1] - a0[1], b0[0] - a0[0]) * 57.3; })(), R = M4.man(C, { torso: 8, head: 10 }, { ...o, fore: [1, 1.3], lit: { dx: -5, dy: 3, rim: '#fff0c8' } }, { f: { to: E0.grip, elbow: -1, grip: gw + 90 }, n: { to: [676, 352], hand: 'under', turn: 6 } }); PV.log('al_decant', `gw ${gw} grip ${E0.grip.map(Math.round)} T ${[[0, 0], [50, 0], [0, 100], [50, 100], [-50, 100]].map(e => E0.T(...e).map(Math.round)).join(' | ')}`); R.put();
  BW.plankBench(C, 500, 584, { L: [300, 300], lit: '#fff0c8' });
  const J = [E0.lip[0] - 8, 566], j = A2.strainJar(C, J, 104, 196, { level: 0.42 });
  for (const [t, z] of [[0.16, 4], [0.5, 5], [0.86, 4.4]]) A.gobs(C, [[j.drip[0] + 2, j.drip[1] + 8 + (j.surf[1] - j.drip[1] - 10) * t, z, 1.57, 1.7]], { body: '#cfe8ea', lite: '#ffffff', deep: '#2e5058' });
  A2.pourRun(C, E0.lip, [j.top[0] + 4, j.top[1] - 4], 9, { body: '#a89468', lite: '#f4ecc8', deep: '#3a2c14', seed: 4, sag: -10, brk: 0.94 });
  A2.ewer(C, Z.c, Z.a, Z.k); R.put({ arms: true });
  return C.svg();
};
