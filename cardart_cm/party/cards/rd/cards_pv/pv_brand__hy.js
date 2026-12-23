'use strict';
// Brand (urgent2 2026-12-22). A ford below a mill at dusk. The foe has waded over, dripping, sword up -> he drives a glowing iron, a plain flame at its end, into the round shield it throws up -> the wet wood hisses, steam goes up in one white burst, and a burning mark opens outward from the iron.
// Only the shield is burnt. Anchor: the iron on the shield. Layers: mill, water -> foe, sword -> shield, mark -> steam -> him -> iron -> fists. Turned left for right at the end.
const K = require('../r2kit'), P9 = require('../parts_pvz'), A = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_brand', { land: [660, 260] }), L = [640, 250], lit = '#ffc890', b = [662, 262]; Y.millFord(C);
  const M = Y.foe(C, [[880, 566], [872, 480], [866, 396], [860, 322], [850, 278]], 0.72, -1, { L, lit, eyes: 'wide', seed: 5, head: -4, shadow: false }); Y.rings(C, [880, 566], [[150, 4, 0.4], [112, 5, 0.6]], { col: '#ffe0c8' }); C.raw('<path d="M790,560Q880,592 970,560L980,600H780Z" fill="#2c3444" opacity="0.85" filter="url(#soft)"/>'); for (const [x, y, l] of [[820, 470, 40], [858, 500, 52], [900, 440, 60], [930, 500, 40], [880, 360, 34]]) { P9.wetMark(C, [x, y + l * 0.4], 3 + l * 0.03, 0, 90, { seed: x, n: 0 }); X.holyDrop(C, [x + 3, y + l + 10], 3, [0, 1], 1.5); }
  M.sword([890, 334], [962, 330], [978, 244], -112, 178, 10); for (const [x, y] of [[962, 382], [990, 372], [944, 410]]) X.holyDrop(C, [x, y], 5, [0, 1], 1.4);
  M.arm([838, 332], [786, 392], [716, 306], null); A.roundShield(C, [672, 270], 96, 128, -4, { lit: '#ffd0a0', wood: '#6a4a34', boss: false, side: 1, t: 18 }); Y.burnMark(C, b, 52, { sq: 0.78 });
  A.steamJet(C, [[650, 200], [636, 130], [668, 60], [650, -30]], 26, 90, { op: 0.85, licks: [[0.2, 70, -60], [0.45, 80, 70]] });
  const s = 0.95, o = { at: [240, 372], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: 16, head: 0, thigh_f: -22, thigh_n: 20 }, a = [186, 280], at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], g1 = at(0.42), g2 = at(0.17), Qf = A.reach(C, base, 'f', g1, Object.assign({ bend: [-150, 0] }, o)), Qn = A.reach(C, Qf.pose, 'n', g2, Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qn.pose, o), fF = R.fist('f'), fN = R.fist('n'); A.log('pv_brand', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)}`);
  K.lit(C, () => R.put(), { dx: 7, dy: 1, rim: '#ffb878' }); const e = [fN[0] - (fF[0] - fN[0]) * 0.42, fN[1] - (fF[1] - fN[1]) * 0.42]; Y.brandIron(C, e, b, 40, { turn: 0, sq: 0.8 }); P9.bare(C, () => { R.over(['hand_f']); R.over(['hand_n']); });
  C.raw('<path d="M70,588Q220,560 430,590V640H60Z" fill="#2c3444" opacity="0.7" filter="url(#soft)"/>'); Y.rings(C, [250, 600], [[170, 4, 0.4]], { col: '#ffe0c8' }); Y.sparksUp(C, [590, 740, 150, 330], 16);
  A.flipCard(C); return C.svg();
};
