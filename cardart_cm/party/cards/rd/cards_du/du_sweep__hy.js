'use strict';
// Sweep (batch du-F, 2026-12-22). A salt marsh at sunset. He goes down on his front leg and brings the long blade round flat at the height of a knee -> every reed in its way is a stump, the whole band of plumes hangs in the air -> one foe has jumped, too late: the blade is through its shins; the other throws itself back.
// Anchor: the level blade. Layers: marsh -> standing reeds -> far foe, near foe -> swish -> him -> blade -> flying plumes -> stumps.
const K = require('../r2kit'), LV = require('../parts_lvd'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), W = require('../parts_bw'), T = require('../parts_du6'), { hy } = K;
module.exports = () => { const C = hy.card('du_sweep', { land: [700, 460] }), L = [640, 300], lit = '#ffc878', r = PV.rng11(6); T.saltMarsh(C, { sun: [560, 296] });
  for (let i = 0; i < 13; i++) T.plainReed(C, 1064 + i * 9 + r() * 8, 580 + r() * 20, 230 + r() * 130, 6 + r() * 26, { cut: false, seed: i + 3 });
  const F0 = B2.F0(C, { L, lit, glow: 0.2 });
  T.ell(C, 752, 588, 96, 9, '#000', 0.5, 'filter="url(#soft)"');
  // the far one has kept its feet and throws itself back out of the way
  const A2 = Y.foe(C, [[976, 582], [986, 500], [1000, 410], [1010, 318], [1006, 262]], 0.82, -1, { L, lit, eyes: 'wide', seed: 9, head: -8, rimW: 3.8, glow: 0.16 }); A2.arm([986, 334], [926, 366], [896, 300], 'open'); A2.sword([1026, 330], [1086, 296], [1084, 212], -84, 140, 9);
  // the near one
  BM.foeLeg(C, F0, [790, 400], [778, 462], [816, 530], 146, 0.92); BM.foeLeg(C, F0, [742, 396], [682, 440], [706, 528], 158, 0.92);
  const A1 = Y.foe(C, [[768, 440], [772, 380], [770, 318], [756, 236], [740, 184]], 0.86, -1, { L, lit, eyes: 'wide', seed: 5, head: 12, rimW: 4, glow: 0.16, shadow: false }); A1.arm([752, 256], [676, 236], [628, 168], 'open'); A1.sword([786, 262], [850, 214], [846, 132], -78, 150, 10);
  const arc = Array.from({ length: 17 }, (_, i) => { const t = (196 - i * 12.6) * U.D2; return [470 + Math.cos(t) * 440, 500 + Math.sin(t) * 62]; }); B2.trail(C, arc, 34, { op: 0.7, side: -1, pw: 0.8 });
  const o = { at: [226, 420], scale: 0.96, rot: 2, hide: ['rapier', 'dagger'] }, g = [400, 482], a = 1; U.feetShadow(C, [80, 340], 600, 1);
  const R = U.fit(C, 'duelist', { torso: 52, head: -30, cape: 40, sash: 40 }, o, { n: g, f: [130, 260], feet: { n: [336, 566], f: [60, 572] }, heel: { f: 30 } });
  T.steel(C, g, a, 372, { w: 10, part: 'blade', wet: [0.74, 0.98] }); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit }); T.steel(C, g, a, 100, { k: 1.3, part: 'hilt' }); R.top(['hand_n']); LV.armGlow(C, R, 'f', { col: '#ffc878' });
  BM.cut(C, [[674, 474], [694, 480], [716, 474]], 15, [[8, 34, 6]], { seed: 4 });
  T.bloodArc(C, [726, 474], -14, 130, 50, { seed: 5, n: 4, w: 3.4 });
  for (const [x, y, an, l, L2] of [[500, 420, -58, 40, 70], [516, 326, -80, 44, 78], [572, 410, -36, 36, 66], [586, 300, -106, 42, 78], [622, 366, -66, 36, 60], [508, 214, -52, 42, 74], [470, 176, -100, 38, 70], [566, 186, -70, 30, 54], [470, 120, -20, 34, 62]]) T.flyReed(C, [x, y], an, l, L2, x);
  for (let i = 0, x = 392; x < 1130; i++) { x += 12 + r() * r() * 60; T.plainReed(C, x, 608 + r() * 20, 44 + r() * 26, (r() - 0.5) * 22, { seed: i }); }
  return C.svg(); };
