'use strict';
// Set the Pavise (pv-b2, 2026-12-22). Down in a siege trench, seen from our own side. From the right he has swung the great pavise over and slams its foot into the mud, both fists on its rim -> it stands across the picture with its back to us -> the Duelist is down on one knee in its lee, whole, sword ready -> the bolts meant for him have come through the boards by a hand's breadth and stopped; more go over.
// Anchor: the pavise between the Duelist and the bolts. Layers: sky, castle, bank -> foes on the lip -> him -> pavise, bolts -> fists -> Duelist -> mud.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_set_the_pavise', { land: [500, 330] }), lit = '#fff0cc'; Z.siegeTrench(C);
  for (const [x, k] of [[58, 0.37], [212, 0.34]]) { const M = Y.foe(C, [[x, 264], [x + 2 * k, 264 - 98 * k], [x + 4 * k, 264 - 188 * k], [x + 14 * k, 264 - 262 * k], [x + 26 * k, 264 - 300 * k]], k, 1, { L: [600, 40], lit, eyes: 'slit', seed: x, rimW: 2.6, head: 6 }), bw = PV.bow3(C, { butt: [x + 30 * k, 264 - 268 * k], dir: [0.985, 0.17] }, { s: 0.84 * k, cant: 44, state: 'loosed', span: 1.15 }); bw.back(); bw.front(); const h1 = bw.P(1.0, -8, 0), h2 = bw.P(2.4, -8, 0); M.arm([x + 24 * k, 264 - 236 * k], [x + 100 * k, 264 - 176 * k], h2, null); M.grip(h2, 80, 1.05); M.arm([x - 8 * k, 264 - 236 * k], [x + 26 * k, 264 - 158 * k], h1, null); M.grip(h1, 80, 1.05); }
  const q = [318, 690, 196, 580], s = 0.88, o = { at: [856, 336], scale: s, mirror: true }, R = Z.him(C, { torso: 18, head: 4 }, o, { n: [672, 196], f: [592, 176], feet: { n: [930, 556], f: [776, 562] } }, { lit, dx: -5 }); C.raw('<ellipse cx="860" cy="584" rx="150" ry="14" fill="#000" opacity="0.6" filter="url(#soft)"/>'); R.put();
  Z.paviseBack(C, q, { holes: [[0.26, 0.3, 24, 60], [0.74, 0.4, 36, 52], [0.86, 0.68, 20, 48], [0.14, 0.62, 40, 46]], lean: 8 });
  R.over(['hand_f']); R.over(['hand_n']);
  // bolts going over
  for (const [x, y, a] of [[560, 112, 10], [446, 130, 10]]) { const t = a / 57.3, u = [Math.cos(t), Math.sin(t)]; PV.streak(C, [x - u[0] * 260, y - u[1] * 260], [x - u[0] * 100, y - u[1] * 100], 10, { col: '#fff4d8' }); PV.bolt(C, [x, y], u, 110, { w: 8, vane: '#e8dcb8' }); }
  const D = U.fit(C, 'duelist', { torso: 16, head: -4, cape: 10 }, { at: [452, 446], scale: 0.84, hide: ['dagger'] }, { n: [566, 420], f: [500, 470], feet: { f: [566, 566], n: [352, 574] }, aimN: -34 }); C.raw('<ellipse cx="450" cy="588" rx="170" ry="15" fill="#000" opacity="0.7" filter="url(#soft)"/>'); K.lit(C, () => D.draw(), { dx: 5, dy: 4, rim: lit });
  // mud thrown up where the foot went in
  const r = PV.rng11(6); for (let i = 0; i < 26; i++) { const t = r(), x = 300 + t * 430, h = r() * 70, w = 4 + r() * 11; if (x > 380 && x < 580) continue; X.body(C, smooth([[x - w, 578 - h], [x - w * 0.3, 578 - h - w * 0.8], [x + w * 0.8, 578 - h - w * 0.5], [x + w, 578 - h + w * 0.4], [x, 578 - h + w * 0.7]], true, 0.6), { col: '#4a3624', dark: '#150c06', lite: '#c8a878', w: 3, r: 3 }); }
  return C.svg();
};
