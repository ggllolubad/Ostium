'use strict';
// Fire Pot. Chain: the alchemist has lobbed it underarm with his near hand, that arm still up along the throw -> the
// black pot of pitch is in the air, turning, belly first, the lit rag stuffed in its mouth streaming flame back along
// its flight -> it is a hand's breadth from the chest of the foe, which has thrown its arms up against it, lit orange
// down its front by the fire coming at it (Deal 3, Apply 2 Fire).
// Anchors: the rag and its flame sit in the pot's traced mouth (trace/fl_firepot.json); the line of the lob starts at
// the rig's measured near fist and ends at the pot; the firelight on the foe is the foe's own front outline, clipped
// inside it.
// Layers: foe -> firelight on its front (clipped) -> the lob's line -> speed strokes -> flame off the rag -> pot ->
// rag -> the alchemist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_firepot', { land: [700, 290] });
  P.inkDefs(C);
  const F = hy.foe(C, 'cower', { at: [948, 612], h: 486 });
  // the pot in the air, mouth trailing up and back, belly leading down toward the foe's chest
  const id = 'fl_firepot', s = 0.185, a = -58, ip = [434, 640], cp = [F.front[0] - 186, F.front[1] - 70], H = { at: A.at(ip, cp, a, s) };
  const mouth = A.tracedAt(id, 'mouth', H), mc = A.cen(mouth);
  // the firelight it throws on the foe: its front edge lit, inside its own outline
  A.onFoe(C, F, () => { C.raw(`<path d="${smooth(F.outline.slice(0, 8), false, 0.75)}" fill="none" stroke="#ff9a3a" stroke-width="26" opacity="0.3" filter="url(#soft)"/><path d="${smooth(F.outline.slice(0, 8), false, 0.75)}" fill="none" stroke="#ffc878" stroke-width="7" opacity="0.5"/>`); });
  A.foeEyes(C, F, 0.9);
  // the alchemist who lobbed it: weight back, the near arm up along the throw, the far arm down behind him
  const hs = 0.86, hat = [176, 598 - 262 * hs], hb = { torso: -8, head: -8, thigh_f: -18, shin_f: 14, thigh_n: 14, shin_n: 4, upperarm_f: 150, forearm_f: 30 }, ho = { at: hat, scale: hs, hide: ['flask'], hand: 'hand_n' };
  const hbest = A.reach(C, hb, 'n', [hat[0] + 150, hat[1] - 226], ho, { ua: [-180, 180, 4], fa: [-150, 40, 4] });
  const RH = A.hero(C, hbest.pose, ho), fist = RH.fist('n');
  P.ground(C, hat[0] + 10, 140, 600, 0.45);
  // the lob: up from his hand and over, down to the pot
  P.dry(C, A.arc([fist[0] + 24, fist[1] - 20], [mc[0] - 24, mc[1] - 10], 118, 9), 6, C.pal[3], { dry: 1, body: false, op: 0.45, bristles: 3 });
  A.trail(C, [cp[0] - 30, cp[1] - 16], [1, 0.42], { n: 5, len: 150, spread: 150, w: 6, op: 0.4 });
  C.glow(cp[0], cp[1], 210, '#ff8a30', 0.45);
  // the flame off the rag, torn back along the flight
  C.raw(`<g transform="rotate(-66 ${f(mc[0])} ${f(mc[1])})">`); A.fire(C, [mc[0], mc[1] + 8], 62, 170, { n: 3, smoke: 0.45, drift: -0.12, embers: 10 }); C.raw('</g>');
  A.pin(C, id, ip, cp, a, s);
  // the rag stuffed in its mouth: a twisted wad of cloth standing out of the traced mouth, charred at its end
  P.at(C, mc, a, s * 5.2, C2 => { C2.cel(smooth([[-30, 6], [-27, -8], [-14, -20], [0, -26], [15, -19], [27, -9], [30, 6], [12, 10], [-10, 10]], true, 0.7), '#cdbb98', { w: 2.6, shadow: poly([[-36, -2], [36, -2], [36, 14], [-36, 14]]), hatch: 0.3, light: poly([[-22, -12], [6, -24], [10, -16], [-18, -6]]), rough: false });
    for (const [x0, x1] of [[-18, -8], [0, 6], [14, 20]]) C2.line(`M${x0},6Q${(x0 + x1) / 2},-8 ${x1},-18`, { w: 2, col: '#5a4a38', op: 0.75 });
    C2.raw(`<path d="${smooth([[-12, -19], [0, -27], [14, -20], [6, -17], [-4, -18]], true, 0.7)}" fill="#2a1c12" opacity="0.85"/>`); });
  // a gob of burning pitch shaken out of it, falling behind
  A.bead(C, [mc[0] - 44, mc[1] + 70], 5.5, [-0.3, 1], A.TAR); A.fire(C, [mc[0] - 44, mc[1] + 66], 14, 34, { n: 1, smoke: 0, drift: -0.3, embers: 1, bare: true });
  RH.put();
  return C.svg();
};
