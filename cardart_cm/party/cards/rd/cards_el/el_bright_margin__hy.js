'use strict';
// Bright Margin (EA, 2026-12-22). A singers' gallery, tall candles burning. A foe has laid its hand on the open choir book -> the painted border of that page has come alive, each of its four sides in another course -> all four climb off the page
// up the foe's sleeve. He has his finger on the edge of the page and looks up at it. The version's own course is the one that has climbed farthest.
// Layers: church -> foe -> him -> desk, book -> living border -> foe's arm on the page -> courses on the arm -> his arm, hand.
const { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, G, foe7, him7, lerp, mix, clip, shadow, V3, tendril, choirGallery, choirMargin } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_bright_margin', { land: [700, 440], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), CS = [0, 1, 3, 4].map(k => M.COURSES[(i0 + k) % 6]);
  choirGallery(C);
  const base = { lit: cl, L: [640, 460], glow: 0.36, eyes: 'wide' }, FP = [944, 712], fk = 1.36, U = p => [(p[0] - FP[0]) / fk, (p[1] - FP[1]) / fk];
  const F = foe7(C, null, [], { ...base, p: FP, k: fk, hd: 0.64, bend: [0, 0, 0, 8, 12], face: -1, head: 14, seed: 5, far: { sh: [56, -290], el: [112, -206], wr: [96, -120], hand: 'fist' } });
  const pg = 16, hk = 0.5, H0 = E4.handPoint(C, [0, 0], pg, hk, { course }), tip = [290, 486], wr1 = [tip[0] - H0.tip[0], tip[1] - H0.tip[1]];
  const m = him7(C, null, [], { torso: 10, head: -12 }, { p: [176, 780], k: 1.14, course, bag: false }, () => ({ n: { to: [wr1[0], wr1[1]], open: true, bend: 1, len: 1.05 }, f: { to: [372, 436], grip: 20, bend: 1, len: 1.2 } }));
  m.draw({ near: false }); m.eye();
  // the desk of the gallery's front, the book on it
  C.raw(`<path d="M-10,452L1130,452V640H-10Z" fill="${`#5c4230`}" stroke="#0c0705" stroke-width="5"/>`); for (const y of [486, 534, 590]) C.raw(`<path d="M-10,${y}Q560,${y + 5} 1130,${y - 2}" stroke="#2a1a10" stroke-width="2.4" fill="none" opacity="0.7"/>`); C.raw(`<path d="M-10,456H1130" stroke="#c89a68" stroke-width="3" opacity="0.6"/>`);
  shadow(C, 566, 596, 330, 22, 0.7); const T = E6.grimoire(C, [566, 412], [566, 590], 268), lf = choirMargin(C, T, -1, { seed: 5 }), rt = choirMargin(C, T, 1, { seed: 9 });
  M.light(C, course, [700, 470], 200, 0.6);
  // the four sides of the foe's page: right side = the version's course, then foot, top, gutter
  const S = rt.sides, own = [[1, 1], [3, 2], [0, 3], [2, 0]]; for (const [s, k] of own) if (s && s !== 2 && (CS[k] === 'toxin' || CS[k] === 'water')) E4.living(C, S[s], 11, CS[k], { seed: 4 + s, k: 0.8 }); else E5.flow(C, CS[k], [{ q: S[s].filter((_, i) => i % 4 === 0), W: s === 0 ? [3, 5, 5, 3] : [5, 7, 7, 5] }], { up: -80, k: 0.55, lively: 0.9, seed: 4 + s });
  // its arm down on the page
  const sh = [886, 330], el = [858, 452], wr = [742, 484]; M.light(C, course, [850, 400], 130, 0.75); F.arm(U(sh), U(el), U(wr), 'open'); F.eyes();
  // the four of them going up its sleeve: each from its own side of the margin, the version's own the farthest
  const aw = 34, armO = [[886 - aw, 330], [858 - aw * 0.95, 430], [736, 460], [738, 506], [862, 486], [858 + aw, 462], [886 + aw, 336]], AF = { outline: armO, eyesAt: F.eyesAt }, c4 = CS;   // CS[0] the version's own
  tendril(C, c4[3], [[598, 500], [630, 520], [676, 508], [716, 496], [744, 490]], 4.2, { seed: 3, curl: -1 });
  tendril(C, c4[2], [[700, 566], [736, 548], [752, 512], [782, 494], [812, 470]], 4.4, { seed: 5, curl: -1 });
  tendril(C, c4[1], [[700, 404], [752, 420], [796, 440], [836, 446], [862, 420], [868, 384]], 4.6, { seed: 7 });
  tendril(C, c4[0], [[832, 540], [866, 510], [890, 462], [868, 420], [898, 376], [880, 336], [896, 316]], 5.4, { seed: 9, leaf: 13, curl: -1 });
  for (const [k, p, R, s] of [[3, [756, 482], 15, 4], [2, [808, 474], 17, 6], [1, [858, 424], 20, 3], [0, [886, 350], 27, 5]]) { if (c4[k] === 'water' || c4[k] === 'toxin') V3.soaked(C, M, c4[k], AF, [p[0], p[1] - 2], R * 1.05, { seed: s }); else { E6.take6(C, c4[k], AF, { c: [p[0], p[1] + R * 0.5], r: R }, { seed: s }); E6.hit6(C, c4[k], p, c4[k] === 'lightning' ? R * 0.62 : R, { dir: [0.4, -1], seed: s, avoid: F.keep(40) }); } }
  for (const [w, o] of [[6, 0.35], [2.6, 0.95]]) C.raw(`<path d="${smooth([[853, 326], [838, 380], [822, 436], [784, 452], [744, 459]], false)}" stroke="${mix(cl, '#ffffff', 0.3)}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${o}"/>`);
  F.eyes();
  // his finger on the edge of the page
  const H = E4.handPoint(C, wr1, pg, hk, { course }), Sl = E6.sleeve6(C, m.el_n, wr1, pg, 30 * hk, {}); m.top('n', ['sleeve']); Sl.back(); H.draw(); Sl.front(); m.top('n', ['sleeve']);
  return C.svg();
};
module.exports.courses = true;
