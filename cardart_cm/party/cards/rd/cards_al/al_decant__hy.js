'use strict';
// Decant (B+ pass 2026-12-22). A still-room by day. He tips a big stoneware ewer, his fist closed in its handle -> a thin run falls through a cloth
// tied over a wide glass jar on the bench -> the mud stays behind on the cloth, clear brine drips and gathers under it, lit by the window.
// Layers: room, window -> him -> bench -> jar, cloth -> pour -> ewer -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), BW = require('../parts_bw'), A2 = require('../parts_al2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_decant', { land: [420, 400] }); A2.stillRoom(C); const r = PV.rng11(5);
  const X = new (require('../kit').Card)('x', { back: false }), Z = { c: [604, 252], a: 55, k: 1.02 }, E0 = A2.ewer(X, Z.c, Z.a, Z.k), o = { at: [926, 640], scale: 1.42, mirror: true, hide: ['flask'] }, R = A.fig(C, { torso: 8, head: 10 }, o, { f: E0.grip, n: E0.T(26, 104), flip: 'f' }); PV.log('al_decant', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} grip ${E0.grip.map(Math.round)} lip ${E0.lip.map(Math.round)}`); K.lit(C, () => R.draw(), { dx: -8, dy: 3, rim: '#fff0c8' });
  BW.plankBench(C, 500, 584, { L: [300, 300], lit: '#fff0c8' });
  const J = [E0.lip[0] - 8, 566], j = A2.strainJar(C, J, 104, 196, { level: 0.42 });
  for (const [t, z] of [[0.16, 4], [0.5, 5], [0.86, 4.4]]) A.gobs(C, [[j.drip[0] + 2, j.drip[1] + 8 + (j.surf[1] - j.drip[1] - 10) * t, z, 1.57, 1.7]], { body: '#cfe8ea', lite: '#ffffff', deep: '#2e5058' });
  A2.pourRun(C, E0.lip, [j.top[0] + 4, j.top[1] - 4], 9, { body: '#a89468', lite: '#f4ecc8', deep: '#3a2c14', seed: 4, sag: -10, brk: 0.94 });
  A2.ewer(C, Z.c, Z.a, Z.k); R.top(['hand_n']); R.top(['hand_f']);
  return C.svg();
};
