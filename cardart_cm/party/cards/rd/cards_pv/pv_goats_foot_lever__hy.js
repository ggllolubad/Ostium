'use strict';
// Goat's-Foot Lever (pv-b1, 2026-12-22). The guard's room of a gatehouse by day, the portcullis down on a bright road. A crossbow lies on the bench: the iron goat's-foot sits astride its stock, prongs on the pins, both claws hooked over the string -> he leans back and hauls the handle home with both fists -> the string is drawn right back and the steel bow bends.
// Anchor: the claws on the string. Layers: room -> him -> bench -> bow -> lever -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), G = require('../parts_pvs').G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_goats_foot_lever', { land: [430, 380] }), lit = '#fff0cc'; V.withRaw(C, t => t.replace(/<path d="[^"]*" fill="#d8c498"[^>]*>/, ''), () => require('../parts_pvu').gateRoom2().gateRoom(C));
  // the bow lies flat on the boards: stock along the bench, both limbs level, one toward us, one away
  const s = 1.24, bw = G.bow(C, { butt: [800, 512], dir: [-1, 0] }, { s, frame: V.floorFrame(181, 26), draw: 0.72, span: 1.02, stirrup: 1.1 }), h = [822, 322], root = bw.P(2.02, 74, 0);
  const at = t => [root[0] + (h[0] - root[0]) * t, root[1] + (h[1] - root[1]) * t], ga = Math.atan2(h[1] - root[1], h[0] - root[0]) * 180 / Math.PI, o = { at: [968, 506], scale: 1.16, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, him = x => G.man(C, { torso: 2, head: 14 }, { ...o, ...x }, { f: { to: at(0.62), hand: 'fist', grip: ga, front: true }, n: { to: at(0.9), hand: 'fist', grip: ga } }).put(); him({});
  X.tableTop(C, 434, 660); G.soft(C, 590, 532, 260, 15, 0.7); for (const k of [-1, 1]) { const a = bw.tip(k), b = bw.P(bw.PA, 0, 0); G.soft(C, (a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 + 13, 42, 20, 0.6); }
  V.withRaw(C, t => t.includes('#4c5258') ? '' : t, () => bw.back()); bw.front(); Z.goatsFoot(C, bw, h, { s: 1.05, sa: bw.sA, pin: 1.62 }); him({ only: 'upper', glow: 0 }); C.raw('<circle cx="995" cy="362" r="6" fill="#26211e" filter="url(#soft1)"/>');
  return C.svg();
};
