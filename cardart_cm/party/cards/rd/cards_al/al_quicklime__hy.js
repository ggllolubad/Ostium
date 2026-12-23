'use strict';
// Quicklime (repair 2026-12-21). A limestone quarry with a kiln. From a ledge above it he shakes a big burlap sack out, mouth down, both fists on
// its bottom corners -> the lime comes down in a heavy white sift over a foe already soaked and dripping -> where it lies on the wet cloth it
// hisses, throws up steam and glows orange underneath. The foe ducks under its arms.
// Layers: quarry, kiln -> ledge, him -> foe, its wet -> glow, lime on it -> falling lime, steam -> sack -> fists.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), AR = require('../parts_alr'), PV = require('../parts_pv'), F9 = require('../parts_fix9'), Y = require('../parts_fxf'), YY = require('../parts_aly'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_quicklime', { land: [440, 200] }), L = [420, 80], r = PV.rng11(5), lit = '#fff0d0';
  const raw0 = C.raw; C.raw = function (s) { return String(s).includes('stroke="#1c1812" stroke-width="3" fill="none"') ? undefined : raw0.call(C, s); };   // no zigzag cracks in the rock
  const q = A.quarry(C, {}); q.face(498, 1160, 512, 670, 0.98); C.raw = raw0; for (const [x, y, l, b] of [[640, 520, 74, 9], [812, 516, 60, -8], [1002, 522, 80, 7]]) A5.line(C, [[x, y], [x + b, y + l * 0.35], [x + b * 0.4, y + l * 0.7], [x + b * 1.3, y + l]], 3, '#1c1812', 0.6);
  // him on the ledge, both boots well on it; the sack hangs from his fists by its bottom corners, long and limp, its mouth just over the foe
  const cF = [408, 146], cN = [512, 158], o = { at: [676, 258], scale: 0.8, fore: [1, 1.3], mirror: true, hide: ['flask', 'apron'], lit: { dx: -6, dy: 4, rim: lit } }, pose = { torso: 22, head: 2, thigh_f: -24, shin_f: 22, thigh_n: 10, shin_n: 4, foot_n: -12 }, R0 = M4.man(C, pose, o, {}); o.at[1] += 494 - 22 * 0.8 - Math.max(R0.J('foot_n')[1], R0.J('foot_f')[1]);
  let mo; const R = M4.man(C, pose, o, { n: { to: cN, grip: -74 }, f: { to: cF, grip: -106, front: true, elbow: -1 }, both: C2 => { mo = YY.shakenSack(C2, cF, cN, 150, { seed: 4 }); } }); for (const j of ['foot_n', 'foot_f']) { const e = R.J(j); C.raw(`<ellipse cx="${f(e[0] - 8)}" cy="${f(Math.min(496, e[1] + 14))}" rx="46" ry="6" fill="#000" opacity="0.5" filter="url(#soft)"/>`); } R.put();
  const F = { spine: [[424, 836], [428, 730], [418, 630], [396, 556], [378, 516]], k: 1.16, face: -1, head: 16, L, lit, eyes: 'wide', seed: 6, glow: 0.24 }, M = PV.cloakAt(C, F), H = M.H, P1 = (x, y, R1, a) => [...H(x, y), R1, a];
  for (const [x, y, h, s] of [[330, 480, 200, 3], [566, 500, 220, 7], [236, 540, 240, 11]]) PV.steamJet(C, [[x, y], [x - 20, y - h * 0.3], [x + 10, y - h * 0.65], [x - 14, y - h]], 14, 44, { op: 0.26, seed: s });
  // the lime comes down broad and white behind the foe and past it to the ground; the foe stands solid in it
  AR.limeFall(C, [mo.l[0] + 26, mo.l[1] + 2], [mo.r[0] - 26, mo.r[1] + 2], [270, 596], [610, 604], { seed: 5, n: 1500, op: 0.8 });
  const M0 = PV.cloak(C, F); A5.foeArm(C, M0, [356, 550], [262, 540], [196, 434], 1.1, { flip: true }); const MM = PV.cloak(C, F); C.raw('<path d="M428,440L486,482L470,512L436,520L424,480Z" fill="#0c0907"/>'); const nearArm = () => A5.foeArm(C, MM, [444, 560], [530, 490], [410, 398], 1.1, { flip: true, r: [44, 32, 20] });
  // where it lies on the wet cloth it burns: heaps on the hood, both shoulders, down the folds
  A.limeOn(C, [P1(-46, -160, 34, -34), P1(-14, -146, 30, 24), P1(16, -112, 30, 52), P1(-58, -112, 18, -60), [346, 548, 24, -8], [420, 598, 26, 6]], { seed: 5 }); nearArm(); A.limeOn(C, [[500, 458, 34, 36], [458, 424, 32, 38], [420, 400, 18, 40], [498, 520, 18, -40]], { seed: 9 });
  // the front of the fall: it lands on the arm and the hood's back and bursts there in dust
  AR.limeFall(C, [mo.l[0] + 34, mo.l[1] - 4], [mo.r[0] - 24, mo.r[1] - 2], [404, 388], [528, 462], { seed: 9, n: 520, op: 0.9 }); for (const [x, y, s] of [[420, 392, 3], [470, 430, 8], [520, 466, 12]]) for (let i = 0; i < 16; i++) { const a = -2.9 + r() * 2.6, l = 10 + r() * 34; C.raw(`<circle cx="${f(x + Math.cos(a) * l)}" cy="${f(y + Math.sin(a) * l * 0.8)}" r="${f(1 + r() * 2.6)}" fill="#fff" opacity="${f(0.5 + r() * 0.5)}"/>`); void s; }
  A5.line(C, [[538, 454], [560, 474], [565, 494], [552, 522], [524, 554], [502, 580]], 3.4, '#e8c890', 0.9); A5.line(C, [[548, 500], [522, 506], [502, 498]], 3, '#8a7458', 0.8); A5.line(C, [[540, 516], [518, 526], [500, 524]], 2.4, '#8a7458', 0.7); A5.line(C, [[420, 516], [452, 536], [470, 566]], 2.6, '#8a7458', 0.7);
  R.put({ arms: true }); Y.limeDust(C, [mo.l[0] + 4, mo.l[1] + 4], [mo.r[0] - 4, mo.r[1] + 4], 452, { dx: 14, wide: 96, seed: 7 }); for (const [x, y, w, h] of [[470, 440, 70, 26], [420, 408, 44, 22], [524, 466, 50, 22], [486, 416, 54, 24]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fbf6e8" opacity="0.34" ${Y.blur(C, 11)}/>`);
  return C.svg();
};
