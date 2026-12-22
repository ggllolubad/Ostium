'use strict';
// Pursuivant's Writ (pv-b1, 2026-12-22). A town square at noon. From the steps of the town hall he holds the great writ up by its head and lets it run out: a long sheet in a close hand, its foot still rolling, the seal swinging -> the crowd below turns to look -> everyone there has a face, except the three who have none: black hoods with two lights in them, and the pale wards round them are cracking off.
// Anchor: the writ. Layers: houses, hall, steps -> back of the crowd -> him -> writ, fists -> front of the crowd.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pursuivants_writ', { land: [600, 260] }), lit = '#fff4d8', L = [560, 60]; Z.townSquare(C);
  const man = (x, y, k, col, fo, o = {}) => { const M = Y.foe(C, [[x, y], [x + 2, y - 98 * k], [x + 2, y - 188 * k], [x + 4 * k, y - 262 * k], [x + 12 * k, y - 300 * k]], k, o.face || 1, { L, lit, eyes: 'none', col0: col, seed: Math.round(x + y), rimW: 3, glow: 0.3, head: o.head || 0 }); if (o.arm) M.arm(...o.arm); Z.townFace(C, M, fo); return M; };
  const foe = (x, y, k, o = {}) => { PV.halo(C, [x, y - 240 * k], 190 * k, 0.6, '#7cbcff'); const M = Y.foe(C, [[x, y], [x + 2, y - 98 * k], [x - 2 * k, y - 188 * k], [x - 8 * k, y - 262 * k], [x - 12 * k, y - 300 * k]], k, 1, { L, lit, eyes: 'wide', seed: Math.round(x), rimW: 3.6, head: -8, glow: 0.1 }); for (const a of o.arms || []) M.arm(...a); PV.wardPlates(C, [[x - 96 * k, y - 330 * k, 22 * k], [x + 104 * k, y - 360 * k, 26 * k], [x - 70 * k, y - 430 * k, 20 * k], [x - 64 * k, y - 474 * k, 20 * k], [x + 120 * k, y - 250 * k, 18 * k], [x - 110 * k, y - 210 * k, 19 * k]]); return M; };
  man(60, 500, 0.44, '#5a3c28', { hair: '#7a5a38' }); man(178, 494, 0.42, '#4c5a44', { hair: null, beard: true, skin: '#c89468' }); foe(300, 506, 0.46); man(420, 498, 0.43, '#6a3a30', { hair: '#2a1c14', open: true });
  const s = 0.71, o = { at: [884, 282], scale: s, mirror: true }, g = [648, 128], w = 168, h = 392, R = Z.him(C, { torso: 4, head: 6 }, o, { f: g, n: [786, 140], feet: { n: [930, 474], f: [838, 474] } }, { lit, dx: -5 }); C.raw('<ellipse cx="880" cy="494" rx="110" ry="11" fill="#000" opacity="0.45" filter="url(#soft)"/>'); R.put();
  { const n = C.body.length; g[1] = 144; PV.writ(C, g, w, h, { lean: 4, at: 0.1, seed: 9, rows: 0, bow: 16 }); const q = C.body.splice(n).filter(e => !/stroke="#2e1808"/.test(e)); C.body.push(...q); }
  // the writing: a heading, then close lines in a running hand
  const a = 4 / 57.2958, M = (u, v) => { const x = (u - 0.1) * w, y = v * h - 8, b = 16 * Math.sin(Math.PI * v) * (1 - 0.4 * u); return [g[0] + (x + b) * Math.cos(a) - y * Math.sin(a), g[1] + (x + b) * Math.sin(a) + y * Math.cos(a)]; };
  Z.nameRow(C, M, 0.14, 0.15, { h: 0.024, n: 9, w: 4, seed: 12, step: 0.062 }); Z.script(C, M, { rows: 12, u0: 0.12, u1: 0.9, v0: 0.19, v1: 0.88, h: 0.0125, w: 2.3, step: 0.017, seed: 7, col: '#24140c' });
  R.over(['hand_f']); R.over(['hand_n']);
  foe(96, 676, 0.72, { arms: [[[112, 498], [176, 512], [190, 444], 'open']] }); foe(414, 684, 0.7, { arms: [[[438, 506], [506, 540], [540, 474], 'open']] }); man(262, 690, 0.7, '#7a5634', { hair: '#5a3820', beard: true, open: true }, { arm: [[282, 520], [310, 590], [366, 556], 'point'] });
  return C.svg();
};
