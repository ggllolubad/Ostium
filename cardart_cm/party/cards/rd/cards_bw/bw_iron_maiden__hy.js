'use strict';
// Iron Maiden (live repair, round 2, 2026-12-22). A bare dungeon wall lit from a high window at the right: a cast maiden of dark iron, crowned and braided, stands open, long spikes lining both leaves and its back, some wet -> the
// Bulwark puts his weight behind the right leaf, both hands hooked on its edge, and heaves it shut on an armed foe that has been driven in -> it fights: one hand shoves back at the leaf, the other has its axe up.
// Anchor: the maiden's opening. Layers: room, window -> box -> foe -> left leaf -> him -> right leaf -> his fingers, the foe's arms over the edges.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), X = require('../parts_x1'), PG = require('../parts_grip'), D5 = require('../parts_du5'), F3 = require('../parts_fix3'), F5 = require('../parts_fix5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_iron_maiden', { land: [820, 200] }), L = [968, 40], lit = '#f0d8a4';
  W.dungeon(C, { L, chains: [] });
  // the window: high, deep, round-headed, five bars; its light falls across the wall
  { const [x, y] = [988, 66], arch = (w, t, b) => `M${x - w},${b}V${t + w}A${w},${w} 0 0 1 ${x + w},${t + w}V${b}Z`; PV.halo(C, [x, y], 330, 0.5, '#ffe8bc'); C.raw(`<path d="${arch(58, -22, 132)}" fill="#3a322a" stroke="${INK}" stroke-width="6"/><path d="${arch(42, -6, 122)}" fill="#fff0cc" stroke="${INK}" stroke-width="4"/>`); for (const b of [-28, -14, 0, 14, 28]) PV.fbar(C, [[x + b, y - 72], [x + b, y + 56]], 6, { t: 2 }); C.raw(`<path d="M${x - 42},40L${x - 42},122L420,640L760,640Z" fill="#fff0cc" opacity="0.1" filter="url(#soft)"/>`); }
  const M = F5.ironMaiden5(C, [400, 356], 1.0, { L, lit, wet: [106, 115, 118, 203, 212, 218] });
  M.box();
  const T = Y.foe(C, [[372, 578], [378, 500], [392, 430], [404, 366], [404, 326]], 0.82, 1, { head: 8, L, lit, eyes: 'open', seed: 6, glow: 0.2, shadow: false });
  M.left();
  const e = t => M.edgeR(t), o = { at: [934, 364], scale: 0.98, mirror: true, feet: { n: [1050, 550], f: [860, 553] } }, R = W.him(C, { torso: 27, head: -10 }, o, { n: { to: [e(0.52)[0] + 20, e(0.52)[1] + 2], len: 1.5, bend: 1 }, f: { to: [e(0.16)[0] + 20, e(0.16)[1] + 3], len: 1.5, bend: 1 } });
  R.shadow(598); C.raw('<g style="filter:brightness(0.74)">'); R.top('f', ['upper', 'fore'], true); C.raw('</g>'); R.draw({ far: false, near: false }); R.top('n', ['upper', 'fore'], true); M.right(); PG.overEdge(C, [e(0.52)[0] + 12, e(0.52)[1]], 180, 0.98); PG.overEdge(C, [e(0.16)[0] + 12, e(0.16)[1]], 180, 0.9);
  D5.limb5(C, T, [446, 388], [524, 424], [e(0.34)[0] - 40, e(0.34)[1] + 6], 0.82); PV.foeHand(C, [e(0.34)[0] - 40, e(0.34)[1] + 6], [0.8, -0.6], 0.82, { type: 'open', col: '#0c0908', rim: lit, op: 0.85 });
  // its axe, up in its other fist
  { const w = [226, 356], u = [Math.cos(-1.42), Math.sin(-1.42)]; D5.limb5(C, T, [360, 392], [286, 446], w, 0.82); W.battleAxe(C, [w[0] - u[0] * 60, w[1] - u[1] * 60], [w[0] + u[0] * 120, w[1] + u[1] * 120], { sd: -1, W: 62 }); T.grip(w, -81); }
  return C.svg();
};
