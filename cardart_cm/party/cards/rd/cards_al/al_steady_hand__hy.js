'use strict';
// Steady Hand (repair 2026-12-22: the hand could not be seen). Seen close, in the masons' drawing house. His arm is out dead level, a plumb line pinched between finger and thumb -> the brass bob at its end hangs
// quite still -> its point stands a finger over the very middle of a little bottle's mouth: a hand steady enough to dose it to the drop.
// Anchors: one plumb line through the pinch (asked of the arm): string, bob, the bottle's mouth. Layers: drawing house -> him -> block, bottle -> string and bob, fingers.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_steady_hand', { land: [760, 270] });
  M4.lay(C, () => A5.tracingHouse(C), { wash: ['#0c0a08', 0.26], pool: [760, 300, 360, '#fff0c8', 0.24], dim: 0.55, soften: 1.2 });
  const o = { at: [250, 792], scale: 1.94, lit: { dx: -7, dy: 6 } }, pose = { torso: 2, head: 9 }, S0 = M4.man(C, pose, o, { f: { to: [700, 240] }, n: {} }).f.S, fA = { to: [S0[0] + 352, S0[1] - 128], hand: 'pinch', front: true, turn: 24 }, pp = M4.man(C, pose, o, { f: fA, n: {} }).pinch('f'), X = pp[0];
  const by = 330, bh = 116, tip = by + bh, my = tip + 13, ft = my + 116;
  // the block, dressed stone, the bottle on it
  A2.shadow(C, X + 10, 612, 230, 14, 0.7); A5.poly(C, [[X - 168, ft - 18], [X + 178, ft - 18], [X + 214, ft + 14], [X - 200, ft + 14]], '#b0a68e', 4.6); A5.poly(C, [[X - 200, ft + 14], [X + 214, ft + 14], [X + 214, 640], [X - 200, 640]], '#776e5c', 4.6); for (let i = 0; i < 26; i++) { const x = X - 190 + C.r() * 390, y = ft + 18 + C.r() * 30; A5.line(C, [[x, y], [x + 9, y + 7]], 2, C.r() < 0.5 ? '#4a4338' : '#b8ae96', 0.6); } A5.line(C, [[X - 160, ft - 12], [X, ft - 11], [X + 168, ft - 12]], 2.4, '#efe6cc', 0.5); C.raw(`<ellipse cx="${f(X + 12)}" cy="${f(ft + 1)}" rx="58" ry="8" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  A5.vessel(C, [X, ft], [[0, 36], [7, 42], [58, 42], [76, 34], [88, 18], [106, 16], [112, 21], [116, 21]], { liq: '#7a3a9c', liqLite: '#d8a0f0', level: 52, thick: 4.4 });
  // string and bob go up between finger and thumb
  const R = M4.man(C, pose, o, { f: Object.assign({ held: C2 => { A5.bob(C2, [X, pp[1] - 12], by - pp[1] + 12, bh); } }, fA), n: {} }); PV.halo(C, [X, by + 60], 120, 0.4, '#ffe9a8'); R.put();
  C.raw(`<path d="M${f(X - 9)},${f(my + 1)}q9,3 18,0" stroke="#fff6d8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  return C.svg();
};
