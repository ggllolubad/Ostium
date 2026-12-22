'use strict';
// Find Your Feet (repair 2026-12-21). A rope bridge over a gorge with its middle gone. The duelist has just come down from the jump on the last sound planks: knees
// bent, boots biting, the bridge sagging under him, blade already in guard -> behind him the loosened planks drop into the mist. Anchor: the foot rope under his boots.
// Layers: sky, far cliffs, fall, mist -> far ropes -> planks -> him -> near ropes and hangers -> falling planks.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_find_your_feet', { land: [640, 260] }), r = PV.rng11(7), lit = '#ffe2b0'; U.gorge(C);
  const ft = [[-30, 356], [220, 436], [430, 490], [640, 512], [860, 470], [1150, 352]], c = PV.curve(ft, 160), at = x => c.reduce((b, p) => Math.abs(p[0] - x) < Math.abs(b[0] - x) ? p : b), dv = [36, -46], up = 150, far = q => q.map(p => [p[0] + dv[0], p[1] + dv[1]]), hi = (q, z = up) => q.map(p => [p[0], p[1] - z]);
  U.ropeLine(C, far(ft), 8, { col: '#8a7450' }); U.ropeLine(C, hi(far(ft)), 7, { col: '#8a7450' }); for (let x = 40; x < 1120; x += 92) { const p = at(x); U.ropeLine(C, [[p[0] + dv[0], p[1] + dv[1] - up], [p[0] + dv[0] + 2, p[1] + dv[1]]], 4, { col: '#7a6646', n: 8 }); }
  const pl = [18, 54, 90, 470, 508, 546, 584, 622, 660, 698, 736, 774, 812, 850, 888, 926, 964, 1002, 1040, 1078, 1116]; for (const x of pl) { const p = at(x), q = at(x + 8), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; U.board(C, [p[0] - 8, p[1] + 9 + (x === 470 ? 6 : 0)], [p[0] + dv[0] + 8, p[1] + dv[1] - 6], [(q[0] - p[0]) / l, (q[1] - p[1]) / l], 31, { seed: x, snap: x === 90 }); }
  const o = { at: [632, 330], scale: 0.97, hide: ['rapier', 'dagger'] }, g0 = [772, 236], a = -14, R = U.fit(C, 'duelist', { torso: 16, head: -6, cape: 62, sash: 20 }, o, { n: g0, f: [512, 150], feet: { n: [716, 440], f: [536, 444] }, aimN: a, aimF: -150 });
  C.raw(`<ellipse cx="740" cy="488" rx="78" ry="9" fill="#000" opacity="0.6" filter="url(#soft)"/><ellipse cx="560" cy="490" rx="78" ry="9" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit }); U.rapier(C, g0, a, 250, { k: 1 }); R.top(['hand_n']);
  U.ropeLine(C, ft.slice(2).length ? [[404, 540], [430, 500], [452, 494], ...ft.slice(3)] : ft, 9); U.frayed(C, [402, 544], 110, 34, 11); U.ropeLine(C, [[-30, 356], [70, 392], [116, 420], [134, 470], [128, 528]], 9); U.frayed(C, [128, 530], 95, 34, 11, 5);
  U.ropeLine(C, hi(ft), 9); for (let x = 486; x < 1120; x += 92) { const p = at(x); U.ropeLine(C, [[p[0], p[1] - up], [p[0] + 2, p[1]]], 5, { n: 10 }); } for (const [x, L, k] of [[210, 70, 20], [330, 96, -16]]) { const p = at(x); U.ropeLine(C, [[p[0], p[1] - up], [p[0] + k * 0.4, p[1] - up + L * 0.5], [p[0] + k, p[1] - up + L]], 4.5, { n: 10 }); U.frayed(C, [p[0] + k, p[1] - up + L], 90, 16, 6, x); }
  for (const [x, y, t, w, s, sn] of [[428, 556, 34, 104, 3, true], [316, 520, -58, 100, 5, false], [232, 588, 12, 92, 7, false], [352, 606, 74, 82, 9, true]]) { const e = [Math.cos(t * U.D2), Math.sin(t * U.D2)]; U.board(C, [x - e[0] * w / 2, y - e[1] * w / 2], [x + e[0] * w / 2, y + e[1] * w / 2], [e[1] * 0.8, -e[0] * 0.8], 32, { seed: s, snap: sn }); C.raw(`<path d="M${x - 14},${y - 60}v-54M${x + 12},${y - 66}v-36" stroke="#f0e4c8" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>`); }
  for (let i = 0; i < 16; i++) { const x = 380 + r() * 170, y = 520 + r() * 80, z = 2 + r() * 5; C.raw(`<path d="M${f(x)},${f(y)}l${f(z * 2)},${f(-z)}l${f(z)},${f(z * 1.6)}Z" fill="#b8966a" stroke="#140c06" stroke-width="1.4"/>`); }
  return C.svg();
};
