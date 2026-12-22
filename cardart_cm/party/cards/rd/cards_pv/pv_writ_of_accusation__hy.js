'use strict';
// Writ of Accusation (pv-b2, 2026-12-22). A house door in a lane at night, one lantern. He has come up to it from the left and drives a dagger through the head of a written, sealed writ into the oak -> and on the same boards, thrown by his own lantern, stands the shadow of the one it names: hood, lifted claw, though nobody is in the lane.
// The writ is being posted, so it faces out. Anchor: the dagger in the writ. Layers: wall, door, lantern -> the shadow -> him -> writ, dagger -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), W = require('../parts_bw'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_writ_of_accusation', { land: [560, 220] }), lit = '#ffd89a'; Z.nightDoor(C, { door: [420, 960, 26], lamp: [96, 118] });
  Z.hoodShade(C, [786, 640], 1.1, { face: 1, op: 0.88 });
  const s = 1.06, d = [560, 176], R = Z.him(C, { torso: 6, head: -2 }, { at: [266, 520], scale: s }, { f: [d[0] - 58, d[1] - 6], n: [486, 336] }, { lit }); R.put(); PV.log('woa', JSON.stringify(R.J('upperarm_f')));
  const g = [d[0] + 2, d[1] - 6], w = 190, h = 330;
  C.raw(`<path d="M${g[0] - 82},${g[1] + 4}h200l18,340h-200Z" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  { const n = C.body.length; PV.writ(C, g, w, h, { lean: -3, at: 0.5, seed: 12, rows: 0, bow: 12 }); const q = C.body.splice(n).filter(e => !/stroke="#2e1808"/.test(e)); C.body.push(...q); }
  const a = -3 / 57.2958, M = (u, v) => { const x = (u - 0.5) * w, y = v * h - 8, b = 12 * Math.sin(Math.PI * v) * (1 - 0.4 * u); return [g[0] + (x + b) * Math.cos(a) - y * Math.sin(a), g[1] + (x + b) * Math.sin(a) + y * Math.cos(a)]; };
  Z.nameRow(C, M, 0.13, 0.24, { h: 0.032, n: 9, w: 4.6, seed: 21, step: 0.062 }); Z.script(C, M, { rows: 9, u0: 0.12, u1: 0.9, v0: 0.29, v1: 0.92, h: 0.017, step: 0.0165, w: 2.4, seed: 8, col: '#24140c' });
  // the dagger, driven in: hilt back toward his fist
  const fs = R.fistAt('f'), p = [g[0] + 6, g[1] + 16], l = Math.hypot(p[0] - fs[0], p[1] - fs[1]), u = [(p[0] - fs[0]) / l, (p[1] - fs[1]) / l], n = [-u[1], u[0]], Q = (x, y) => [fs[0] + u[0] * x + n[0] * y, fs[1] + u[1] * x + n[1] * y];
  C.raw(`<path d="M${[Q(30, -8), Q(l, -5), Q(l, 5), Q(30, 8)].map(e => e.map(f).join(',')).join('L')}Z" fill="#c4ccd4" stroke="${INK}" stroke-width="4.6"/>`); X.line(C, [Q(30, -2), Q(l, -1)], 3, '#ffffff'); X.line(C, [Q(28, -27), Q(27, 0), Q(28, 27)], 15, INK); X.line(C, [Q(28, -26), Q(27, 0), Q(28, 26)], 9, '#b08c44'); X.line(C, [Q(-34, 0), Q(26, 0)], 17, INK); X.line(C, [Q(-34, 0), Q(26, 0)], 11, '#5a3826'); C.raw(`<circle cx="${f(Q(-40, 0)[0])}" cy="${f(Q(-40, 0)[1])}" r="11" fill="#c8a050" stroke="${INK}" stroke-width="4.6"/>`);
  for (const [x, y] of [[20, -14], [26, 6], [8, 22], [-12, 16]]) X.line(C, [[p[0] + x * 0.3, p[1] + y * 0.3], [p[0] + x, p[1] + y]], 2.6, '#6a4c24', 0.8);
  R.over(['hand_f']); R.over(['forearm_n', 'hand_n']);
  return C.svg();
};
