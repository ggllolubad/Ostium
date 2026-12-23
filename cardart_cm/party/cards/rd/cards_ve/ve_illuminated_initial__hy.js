'use strict';
// Illuminated Initial. On a painters' scaffold he has set the last stroke to a capital D as tall as a door, and the painted dragon that lived in its bowl springs out of it on to a foe: still flat colour in the letter, living beast where it has it by the shoulder.
// Anchor: the dragon between D and foe. Layers: wall, D -> dragon's far limbs -> foe -> dragon -> near claw -> pots -> him, brush.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_illuminated_initial', { land: [820, 260] }); C6.paintedApse(C, {}); const lit = '#fff0c8';
  const D = C6.capitalD(C, [236, 92, 548, 526]), Q = C6.FR([640, 320], 4, 1.0), o = { f0: 470, f1: 610 };
  { const d = A.ribD([[442, 352], [404, 392], [398, 440], [440, 456], [468, 424], [448, 396], [424, 412]], [24, 22, 17, 13, 10, 7, 3], 60, 0, 3); V.P(C, d, '#c8402c', C6.ST(6)); V.P(C, d, 'none', 'stroke="#ffd0a0" stroke-width="1.6" stroke-dasharray="2 9" stroke-linecap="round"'); }
  C6.drake(C, Q, 'far', o);
  const F = V.foe(C, [868, 560], 480, -1, { bend: [-20, -10, 6, 40, 72], L: [560, 120], lit, eyes: 'wide', seed: 5, head: -18, far: null });
  C6.foeSword(C, F, F.sh(-1), [1036, 286], [1050, 196], -80, 120, 11); F.arm(F.sh(1), [838, 420], [776, 466], 'open');
  C6.drake(C, Q, 'body', o);
  C.raw(`<ellipse cx="423" cy="366" rx="15" ry="14" fill="#c8402c"/>`);
  // where the claws have gone into the cloak
  for (const [x, y, t] of [[824, 288, 24], [836, 380, 14]]) for (const k of [-9, 1, 11]) C6.L(C, [[x + 6, y + k], [x + 26, y + k + 3 + t * 0.2], [x + 44, y + k + t * 0.5]], 3.4, '#c84a30', 0.9);
  for (const [x, k, c, b] of [[34, 1.1, '#c8402c', 1], [612, 1, '#d8a030', 0], [664, 0.86, '#4a8c5c', 0]]) C6.paintPot(C, [x, 562], k, c, b);
  const tip = [276, 262], fi = [204, 314], g = C6.dg(fi, tip), R = M.monk(C, { torso: 4, head: 6 }, { at: [122, 310], scale: 0.79, lit: { dx: -7, rim: lit } }, { n: { to: fi, grip: g, bend: 1, drop: 40 }, f: { to: [226, 392], flat: true, cup: 0.2, point: 6, bend: 1, drop: 40 } });
  V.shade(C, 128, 556, 110, 10, 0.6); V.bright(C, 1.1, () => R.draw());
  C6.paintPot(C, [232, 384], 0.86, '#2c5a9c'); V.bright(C, 1.1, () => R.top('f', ['front']));
  { const Z = C6.FR(fi, g), l = M.len(fi, tip); A.tube(C, [Z(-54, 0), Z(0, 0), Z(l - 34, 0)], 8, 9, { col: '#a8783c', dark: '#2a180a', lite: '#ffe0a8', w: 4 }); V.P(C, V.pl([Z(l - 38, -7), Z(l - 22, -8), Z(l - 22, 8), Z(l - 38, 7)]), '#c8ccd0', C6.ST(3)); V.P(C, C6.S([Z(l - 22, -8), Z(l - 8, -9), Z(l + 6, 0), Z(l - 8, 9), Z(l - 22, 8)]), '#2c5a9c', C6.ST(3.6)); C6.L(C, [Z(l - 18, -3), Z(l - 6, -2)], 3, '#a8d0f4'); }
  V.bright(C, 1.1, () => R.top('n', ['hand']));
  return C.svg(); };
