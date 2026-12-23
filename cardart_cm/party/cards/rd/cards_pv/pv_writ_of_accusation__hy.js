'use strict';
// Writ of Accusation (pv-b2, 2026-12-22). A house door in a lane at night, one lantern. He has come up to it from the left and drives a dagger through the head of a written, sealed writ into the oak -> and on the same boards, thrown by his own lantern, stands the shadow of the one it names: hood, lifted claw, though nobody is in the lane.
// The writ is being posted, so it faces out. Anchor: the dagger in the writ. Layers: wall, door, lantern -> the shadow -> him -> writ, dagger -> fists.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), X = require('../parts_x1'), W = require('../parts_bw'), Z = require('../parts_pv3'), PR = require('../parts_pvr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_writ_of_accusation', { land: [560, 220] }), lit = '#ffd89a'; Z.nightDoor(C, { door: [420, 960, 26], lamp: [96, 118] });
  Z.hoodShade(C, [786, 640], 1.1, { face: 1, op: 0.88 });
  const s = 1.06, d = [560, 176], R = Z.him(C, { torso: 6, head: -2 }, { at: [266, 520], scale: s }, { f: [d[0] - 58, d[1] - 6], n: [478, 344] }, { lit }); R.put(); C.raw('<ellipse cx="381" cy="335" rx="17" ry="9" transform="rotate(24 381 335)" fill="#4a3626" opacity="0.9" filter="url(#soft)"/>'); PV.log('woa', JSON.stringify(R.J('upperarm_f')));
  const g = [d[0] + 2, d[1] - 6], w = 190, h = 330;
  C.raw(`<path d="M${g[0] - 82},${g[1] + 4}h200l18,340h-200Z" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  { const n = C.body.length; PV.writ(C, g, w, h, { lean: -3, at: 0.5, seed: 12, rows: 0, bow: 12 }); const q = C.body.splice(n).filter(e => !/stroke="#2e1808"/.test(e)); C.body.push(...q); }
  const a = -3 / 57.2958, M = (u, v) => { const x = (u - 0.5) * w, y = v * h - 8, b = 12 * Math.sin(Math.PI * v) * (1 - 0.4 * u); return [g[0] + (x + b) * Math.cos(a) - y * Math.sin(a), g[1] + (x + b) * Math.sin(a) + y * Math.cos(a)]; };
  Z.nameRow(C, M, 0.13, 0.24, { h: 0.032, n: 9, w: 4.6, seed: 21, step: 0.062 }); Z.script(C, M, { rows: 9, u0: 0.12, u1: 0.9, v0: 0.29, v1: 0.92, h: 0.017, step: 0.0165, w: 2.4, seed: 8, col: '#24140c' });
  // the dagger, driven in: hilt back toward his fist
  // the dagger, driven slantwise into the oak: its hilt stands out toward us and his fist, the blade goes away from us into the boards, so only a short piece of it shows before the slit
  const fs = R.fistAt('f'), ga = 38, tt = ga / 57.2958, u = [Math.cos(tt), Math.sin(tt)], n = [-u[1], u[0]], Q = (x, y) => [fs[0] + u[0] * x + n[0] * y, fs[1] + u[1] * x + n[1] * y], p = Q(72, 0), pl = q => 'M' + q.map(e => e.map(f).join(',')).join('L') + 'Z';
  C.raw(`<path d="${pl([Q(30, 14), Q(66, 24), Q(120, 44), Q(110, 20), Q(76, 4)])}" fill="#000" opacity="0.42" filter="url(#soft)"/>`); // the hilt's shadow on the sheet
  for (const [a, l] of [[-64, 26], [-20, 34], [24, 30], [70, 24], [150, 20]]) { const g2 = (ga + a) / 57.2958; X.line(C, [[p[0] + Math.cos(g2) * 7, p[1] + Math.sin(g2) * 7], [p[0] + Math.cos(g2 + 0.12) * l * 0.6, p[1] + Math.sin(g2 + 0.12) * l * 0.6], [p[0] + Math.cos(g2) * l, p[1] + Math.sin(g2) * l]], 2.6, '#6a4c24', 0.8); }
  C.raw(`<path d="${smooth([Q(66, -15), Q(74, -5), Q(76, 6), Q(68, 15), Q(63, 5), Q(62, -6)], true, 0.8)}" fill="#140a05"/>`);
  C.raw(`<path d="${pl([Q(34, -11), Q(70, -8), Q(71, 8), Q(34, 11)])}" fill="#aeb8c2" stroke="${INK}" stroke-width="4.6" stroke-linejoin="round"/>`); C.raw(`<path d="${pl([Q(36, -1), Q(69, 0), Q(69, 6), Q(36, 8)])}" fill="#59636e"/>`); X.line(C, [Q(38, -6), Q(68, -4)], 2.6, '#ffffff');
  X.line(C, [Q(33, -34), Q(29, 0), Q(33, 34)], 17, INK); X.line(C, [Q(33, -33), Q(29, 0), Q(33, 33)], 11, '#b08c44'); X.line(C, [Q(30, -30), Q(26, 0), Q(30, 30)], 2.6, '#f4dc9c', 0.9); X.line(C, [Q(-32, 0), Q(26, 0)], 19, INK); X.line(C, [Q(-32, 0), Q(26, 0)], 13, '#5a3826'); { const c = Q(-40, 0); C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="14" fill="#c8a050" stroke="${INK}" stroke-width="4.6"/><circle cx="${f(c[0] - 3)}" cy="${f(c[1] - 4)}" r="5" fill="#f4dc9c" opacity="0.8"/>`); }
  P9.bare(C, () => { P9.clip(C, 'M462,60H760V330H462Z', () => R.over(['forearm_f'])); R.over(['forearm_n']); }); PR.gloveFist(C, fs, ga, 1.08, { fa: 160 }); PR.gloveFist(C, [488, 338], -94, 0.98, { fa: 172 });
  return C.svg();
};
