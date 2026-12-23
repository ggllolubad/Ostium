'use strict';
// Bright Margin (EA, 2026-12-22). A singers' gallery, tall candles burning. A foe has laid its hand on the open choir book -> the painted border of that page has come alive, each of its four sides in another course -> all four climb off the page
// up the foe's sleeve. He has his finger on the edge of the page and looks up at it. The version's own course is the one that has climbed farthest.
// Layers: church -> foe -> him -> desk, book -> living border -> foe's arm on the page -> courses on the arm -> his arm, hand.
const { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, G, foe7, him7, lerp, mix, clip, shadow, V3, rng, tendril, choirGallery, choirMargin } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_bright_margin', { land: [700, 440], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), CS = [0, 1, 3, 4].map(k => M.COURSES[(i0 + k) % 6]);
  choirGallery(C);
  const base = { lit: cl, L: [640, 460], glow: 0.36, eyes: 'wide' }, FP = [944, 712], fk = 1.36, U = p => [(p[0] - FP[0]) / fk, (p[1] - FP[1]) / fk];
  const F = foe7(C, null, [], { ...base, p: FP, k: fk, hd: 0.57, bend: [0, 0, 0, 8, 12], face: -1, head: 14, seed: 5, far: { sh: [56, -290], el: [112, -206], wr: [96, -120], hand: 'fist' } });
  const pg = 16, hk = 0.5, H0 = E4.handPoint(C, [0, 0], pg, hk, { course }), tip = [290, 486], wr1 = [tip[0] - H0.tip[0], tip[1] - H0.tip[1]];
  const m = him7(C, null, [], { torso: 10, head: -12 }, { p: [176, 780], k: 1.14, course, bag: false }, () => ({ n: { to: [wr1[0], wr1[1]], open: true, bend: 1, len: 1.05 }, f: { to: [372, 436], grip: 20, bend: 1, len: 1.2 } }));
  m.draw({ near: false }); m.eye();
  // the desk of the gallery's front, the book on it
  C.raw(`<path d="M-10,452L1130,452V640H-10Z" fill="${`#5c4230`}" stroke="#0c0705" stroke-width="5"/>`); for (const y of [486, 534, 590]) C.raw(`<path d="M-10,${y}Q560,${y + 5} 1130,${y - 2}" stroke="#2a1a10" stroke-width="2.4" fill="none" opacity="0.7"/>`); C.raw(`<path d="M-10,456H1130" stroke="#c89a68" stroke-width="3" opacity="0.6"/>`);
  shadow(C, 566, 596, 330, 22, 0.7); const T = E6.grimoire(C, [566, 412], [566, 590], 268), lf = choirMargin(C, T, -1, { seed: 5 }), rt = choirMargin(C, T, 1, { seed: 9 });
  M.light(C, course, [700, 470], 200, 0.6);
  // the four sides of the foe's page: right side = the version's course, then foot, top, gutter
  const S = rt.sides, own = [[1, 1], [3, 2], [0, 3], [2, 0]]; for (const [s, k] of own) if (s && s !== 2 && (CS[k] === 'toxin' || CS[k] === 'water')) E4.living(C, S[s], 11, CS[k], { seed: 4 + s, k: 0.8 }); else E5.flow(C, CS[k], [{ q: S[s].filter((_, i) => i % 4 === 0), W: s === 0 ? [3, 5, 5, 3] : [5, 7, 7, 5] }], { up: -80, k: 0.55, lively: 0.9, seed: 4 + s });
  // the shoots of the other three stay in the border: each one curl lifted off it
  for (const [k, q, sd, cu] of [[3, [[598, 470], [614, 458], [626, 440]], 3, 1], [2, [[652, 566], [664, 548], [684, 540]], 5, -1], [1, [[668, 402], [682, 420], [702, 424]], 7, 1]]) tendril(C, CS[k], q, 3.4, { seed: sd, leaf: 8, curl: cu });
  // its arm down on the page, and the one thick vine off the right margin that winds up it: the turns behind the arm first
  const sh = [886, 330], el = [858, 452], wr = [742, 484], AX = PV.curve([[800, 470], [834, 460], [858, 440], [872, 392], [884, 344], [896, 306]], 60), hz = t => (t < 0.35 ? 27 : 33) * (1 - Math.max(0, t - 0.82) * 1.4), hx = t => { const i = Math.min(59, Math.floor(t * 60)), a = AX[i], b = AX[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = Math.cos(t * 15.4 + 0.2) * (hz(t) + 7); return [a[0] - (b[1] - a[1]) / l * o, a[1] + (b[0] - a[0]) / l * o]; }, turn = (t0, t1) => Array.from({ length: 9 }, (_, i) => hx(t0 + (t1 - t0) * i / 8)), T0 = Math.PI / 15.4, o0 = -0.2 / 15.4;
  M.light(C, course, [850, 400], 130, 0.75); for (const i of [1, 3]) tendril(C, CS[0], turn(o0 + T0 * i - 0.01, o0 + T0 * (i + 1) + 0.01), 4.6, { seed: 9 + i, leaf: 22, fat: 0.4, every: 24, tail: false });
  F.arm(U(sh), U(el), U(wr), 'open');
  for (const [w, o] of [[6, 0.35], [2.6, 0.95]]) C.raw(`<path d="${smooth([[858, 326], [844, 380], [829, 440], [788, 455], [746, 461]], false)}" stroke="${mix(cl, '#ffffff', 0.3)}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${o}"/>`);
  tendril(C, CS[0], [[838, 566], [842, 536], [834, 512], ...turn(0.004, o0 + T0)], 5.8, { seed: 9, leaf: 24, fat: 0.4, every: 26, tail: false });
  tendril(C, CS[0], turn(o0 + T0 * 2 - 0.01, o0 + T0 * 3 + 0.01), 5.2, { seed: 11, leaf: 23, fat: 0.4, every: 26, tail: false });
  tendril(C, CS[0], turn(o0 + T0 * 4 - 0.01, 0.985), 4.6, { seed: 13, leaf: 21, fat: 0.4, every: 24, curl: -1 });
  // the course alive on it, small, at a few leaves
  for (const [t, z] of [[o0 + T0 * 0.5, 22], [o0 + T0 * 2.5, 25], [o0 + T0 * 4.45, 28]]) { const p = hx(t); if (course === 'lightning') M.arc(C, [p[0] - z, p[1] + z * 0.3], [p[0] + z, p[1] - z * 0.7], { w: 4, w1: 1.4, s: 0.2, seed: Math.round(t * 90), br: 3, deep: 0, depth: 4 }); else if (course === 'water' || course === 'toxin') V3.drip(C, [p, [p[0] - 1, p[1] + z * 0.7], [p[0] - 2, p[1] + z * 1.5]], 6, rng(Math.round(t * 99)), { col: M.CC[course][0], dp: '#0c2436', lt: '#f4ffff', lw: 2 }); else M.lick(C, course, p, z, { seed: Math.round(t * 50) + 3 }); }
  F.eyes();
  // his finger on the edge of the page
  const H = E4.handPoint(C, wr1, pg, hk, { course }), Sl = E6.sleeve6(C, m.el_n, wr1, pg, 30 * hk, { col: '#6c6455', lite: '#b8ac94' }); m.top('n', ['sleeve']); Sl.back(); H.draw(); Sl.front(); m.top('n', ['sleeve']);
  return C.svg();
};
module.exports.courses = true;
