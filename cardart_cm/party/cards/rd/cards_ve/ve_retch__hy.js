'use strict';
// Libation. On top of a burial mound under the full moon he tips a wide silver dish over the flat stone; what he pours parts on it in three and runs down the grass to three foes, and climbs them.
// Anchor: the dish and the stone. Layers: night, mound -> stone -> the fall -> runs -> foes, what climbs them -> him, dish, hands.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_retch', { land: [540, 330] }), G = FX1.mound(C, {}), lit = '#e8f4ff', TX = ['#2c5a0c', '#78c028', '#e0ff8c'];
  const st = [566, 332]; H.tableStone(C, st, 82);
  H.courseStream(C, [[546, 331], [522, 352], [470, 392], [400, 430], [330, 470], [268, 526], [206, 566]], [5, 6, 10, 14, 13, 18, 26], 'toxin', { seed: 4, sq: 0.6 });
  H.courseStream(C, [[572, 332], [577, 356], [592, 388], [588, 424], [616, 460], [640, 500], [650, 560]], [5, 7, 12, 12, 17, 26, 40], 'toxin', { seed: 7, sq: 0.6 });
  H.courseStream(C, [[598, 330], [622, 352], G.at(690, 0.06), G.at(750, 0.12), G.at(822, 0.14), G.at(880, 0.3), G.at(906, 0.5)], [5, 6, 10, 12, 13, 18, 26], 'toxin', { seed: 10, sq: 0.6 });
  const foe = (x, y, h, face, seed, o) => { V.shade(C, x, y + 2, 90, 11, 0.6); C.raw(`<ellipse cx="${x}" cy="${y}" rx="96" ry="15" fill="#78c028" opacity="0.8" filter="url(#soft)"/>`); const F = B.foe(C, [x, y], h, face, Object.assign({ L: [560, 300], lit: '#c8e88c', eyes: 'wide', seed, far: null }, o)); return F; };
  const F1 = foe(166, 592, 316, 1, 5, { bend: [-6, -2, -2, -10, -22], head: -10 }); C6.foeSword(C, F1, F1.sh(-1), [74, 430], [50, 352], -98, 118, 9); FX1.openArm(C, F1, F1.sh(1), [226, 426], [262, 366], 0.52, { turn: -10 });
  const F3 = foe(944, 588, 330, -1, 8, { bend: [2, 0, 4, 18, 36], head: -16 }); V.axe(C, F3, F3.sh(-1), [1044, 452], [1078, 384], -60, 58, 52, -1, 42, 11); FX1.openArm(C, F3, F3.sh(1), [886, 384], [866, 318], 0.52, { turn: 6, flip: true });
  B.noWash(C, () => { H.courseClimb(C, F1, 600, 430, TX, { seed: 3 }); H.courseClimb(C, F3, 596, 424, TX, { seed: 6 }); });
  // the third, nearest us, from behind, climbing into it
  const F2 = B.foe(C, [668, 880], 410, 1, { rear: true, bend: [0, 0, 0, -6, -12], head: 0, L: [600, 380], lit: '#c8f07c', eyes: 'none', seed: 11, far: null, shadow: false }); C6.foeSword(C, F2, F2.sh(1), [796, 590], [812, 506], -72, 128, 10); FX1.openArm(C, F2, F2.sh(-1), [544, 592], [528, 516], 0.64, { turn: 6, flip: true });
  const sc = 0.5, dc = [520, 168], lt = { dx: 5, rim: lit }, R = M.monk(C, { torso: 9, head: 14 }, { at: [416, G.y(416) - 316 * sc + 6], scale: sc, lit: lt }, { n: { to: [492, 186], flat: true, point: 8, cup: 0.2, bend: 1, drop: 40, len: 1.1 }, f: { to: [532, 168], grip: 26, bend: 1, drop: 12, len: 1.1 } });
  PV.halo(C, [440, 170], 190, 0.35, '#cfe0f4'); R.shadow(416, G.y(416) + 4, 120); FX1.crisp(C, () => R.draw(), { k: 1.22, w: 3 });
  const D = FX1.dish(C, dc, 62, 24);
  H.hooked(C, D.Q(8, -17), 24, 0.52, { col: '#b69378' });
  // the fall: a sheet at the lip, drawn together, torn before it lands
  const l = D.lip; H.courseStream(C, [[l[0] - 8, l[1] - 5], [l[0] + 5, l[1] + 10], [l[0] + 8, l[1] + 44], [l[0] + 3, l[1] + 84], [l[0] + 7, st[1] - 22], [l[0] + 4, st[1] - 4]], [14, 9, 5.6, 4.4, 4, 7], 'toxin', { seed: 13, beads: 7, tear: 5 });
  H.torn(C, () => C.raw(`<ellipse cx="${st[0] + 8}" cy="${st[1] - 1}" rx="62" ry="8" fill="#8cd434"/><ellipse cx="${st[0] + 6}" cy="${st[1] - 2}" rx="38" ry="5" fill="#f0ffb8"/>`), { k: 14, blur: 0.8 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
