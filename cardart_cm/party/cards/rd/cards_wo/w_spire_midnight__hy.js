'use strict';
// Midnight (WD, 2026-12-23). The hall behind the great dial. Both hands have come to stand at twelve -> the green night outside falls through the glass in curtains -> four foes who were rushing the Vessel stand held in it, each where it was, hoar on them and small green lightning over the cloth. He is seen from behind, both palms lifted to the dial.
// Anchor: the two hands at twelve over his head. Layers: hall, wheels, dial -> hands -> falling light -> far foes, near foes -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), A5 = require('../parts_al5'), M = require('../parts_ve4'), V4 = require('../parts_ve4a'), H = require('../parts_wo2'), I = require('../parts_wo3'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_spire_midnight', { land: [560, 232], course: 'frost' }), lit = '#b4ffd8', c = [560, 246], R = 218;
  const S = D.dialHall(C, { c, R }), at3 = (x, y, z) => [c[0] + x + z * 0.1, c[1] - y - z * 0.1];
  D.dialHand(C, at3, 0, R * 0.95, 13, { kind: 'slim', dark: 1, z0: 0, z1: 4, tail: 0.12 }); D.dialHand(C, at3, 0, R * 0.6, 21, { kind: 'leaf', z0: 4, z1: 9, tail: 0.1 }).hub(17, 2);
  const F = [[318, 528, 238, 1, 4], [796, 530, 238, -1, 6], [136, 594, 306, 1, 8], [986, 596, 306, -1, 5]];
  S.fall([[480, 50, 318, 84, 532, 0.6], [640, 50, 796, 84, 534, 0.6], [410, 50, 136, 112, 600, 0.6], [710, 50, 986, 112, 600, 0.6]]);
  // the weapon arm with its rim carried right up into the shoulder
  const armed = (C2, M2, sh, el, wr, k, a, o, full) => { if (!full) return H.armed(C2, M2, sh, el, wr, k, a, o); const fa = A5.foeArm; A5.foeArm = (c, m, p, q, w, kk, oo) => fa(c, m, p, q, w, kk, { ...oo, fade: 0.05 }); try { H.armed(C2, M2, sh, el, wr, k, a, o); } finally { A5.foeArm = fa; } };
  const foe = ([x, y, h, face, sd], bend, head, wp, ar) => { const k = h / 1.8, m = -face, z = q => [x - q[0] * k * m, y - q[1] * k], kk = h / 610; C.raw(`<ellipse cx="${x}" cy="${y + 2}" rx="${h * 0.42}" ry="${h * 0.06}" fill="#8cffc4" opacity="0.5" ${G.blur(C, 7)}/>`); G.shade(C, x, y + 2, h * 0.26, h * 0.028, 0.7, '#02060a'); armed(C, { rim: lit }, z(wp[0]), z(wp[1]), z(wp[2]), kk, face > 0 ? 180 - wp[3] : wp[3], { L: h * 0.25, lw: 3, ...wp[4] }, h > 280);
    const Mm = A5.foeTall(C, [x, y], h, { k: kk, face, bend: bend.map(e => -e * k * m), head, L: c, lit, rimW: 3.6, glow: 0.1, eyes: 'wide', seed: sd, shadow: false, armN: [z(ar[0]), z(ar[1]), { hand: ar[2] || 'open', flip: face < 0, lw: 3 }] }); D.crawl(C, Mm, Mm.at(20, 0.2 * face), { seed: sd, n: 4, w: 1.7 * kk / 0.5, col: '#20c880', lite: '#d8ffe8', reach: kk }); D.hoarFoe(C, Mm, kk, { seed: sd, arms: [[z(ar[0]), z(ar[1])], [z(wp[1]), z(wp[2])]] }); return Mm; };
  foe(F[0], [-0.1, -0.04, 0, 0.04, 0.08], 4, [[-0.2, 1.36], [-0.42, 1.28], [-0.36, 1.6], -92, { side: 1 }], [[0.28, 1.12], [0.48, 1.24]]);
  foe(F[1], [-0.1, -0.04, 0.02, 0.08, 0.12], 8, [[-0.2, 1.36], [-0.42, 1.3], [-0.34, 1.62], -90, { side: -1 }], [[0.3, 1.02], [0.5, 1.06]]);
  foe(F[2], [-0.08, -0.04, 0.02, 0.08, 0.14], 8, [[-0.2, 1.36], [-0.44, 1.2], [-0.42, 1.52], -92, { side: 1 }], [[0.3, 0.98], [0.46, 1.16]]);
  foe(F[3], [-0.1, -0.02, 0.02, 0.1, 0.18], 12, [[-0.2, 1.36], [-0.46, 1.16], [-0.48, 1.36], -80, { kind: 'spear', L: 70, back: 236 }], [[0.3, 1.02], [0.44, 1.2]]);
  const s = 0.53, hp = [560, 434], B = M.monkBack(C, { at: hp, scale: s, turn: 0, lit: { dx: 0, dy: 5, rim: lit } }, { n: { to: [462, 300], open: true, view: 'back', point: -100, flip: true, spread: 0.4, bend: -1 }, f: { to: [658, 300], open: true, view: 'back', point: -80, spread: 0.4, bend: 1 } });
  C.raw(`<ellipse cx="560" cy="602" rx="150" ry="16" fill="#02060a" opacity="0.7" ${G.blur(C, 5)}/>`); V4.bright(C, 1.12, () => B.draw(), [0.96, 1.06, 1]);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
