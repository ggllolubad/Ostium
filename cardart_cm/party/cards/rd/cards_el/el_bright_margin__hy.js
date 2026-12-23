'use strict';
// Bright Margin (EA, 2026-12-22). A singers' gallery, tall candles burning. A foe has laid its hand on the open choir book -> the painted border of that page has come alive, each of its four sides in another course -> all four climb off the page
// up the foe's sleeve. He has his finger on the edge of the page and looks up at it. The version's own course is the one that has climbed farthest.
// Layers: church -> foe -> him -> desk, book -> living border -> foe's arm on the page -> courses on the arm -> his arm, hand.
const E9 = require('../parts_el9'), { K, A, PV, M, E, E4, E5, E6, hy, f, smooth, G, foe7, him7, lerp, mix, clip, shadow, V3, rng, tendril, choirGallery, choirMargin } = require('../parts_el7');
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_bright_margin', { land: [700, 440], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), CS = [0, 1, 3, 4].map(k => M.COURSES[(i0 + k) % 6]);
  choirGallery(C);
  const base = { lit: cl, L: [640, 460], glow: 0.36, eyes: 'wide' }, FP = [944, 712], fk = 1.36, U = p => [(p[0] - FP[0]) / fk, (p[1] - FP[1]) / fk];
  const F = foe7(C, null, [], { ...base, p: FP, k: fk, hd: 0.57, bend: [0, 0, 0, 8, 12], face: -1, head: 14, seed: 5, far: { sh: [56, -290], el: [112, -206], wr: [96, -120], hand: 'fist' } });
  const pg = 16, hk = 0.5, H0 = E4.handPoint(C, [0, 0], pg, hk, { course }), tip = [290, 486], wr1 = [tip[0] - H0.tip[0], tip[1] - H0.tip[1]];
  const m = him7(C, null, [], { torso: 10, head: -12 }, { p: [176, 780], k: 1.14, course, bag: false }, () => ({ n: { to: [wr1[0], wr1[1]], open: true, bend: 1, len: 1.05 }, f: { to: [372, 436], grip: 20, bend: 1, len: 1.2 } }));
  m.draw({ near: false }); m.eye();
  // the desk of the gallery's front, the book on it
  C.raw(`<path d="M-10,452L1130,452V640H-10Z" fill="${`#5c4230`}" stroke="#0c0705" stroke-width="5"/>`); for (const y of [486, 534, 590]) C.raw(`<path d="M-10,${y}Q560,${y + 5} 1130,${y - 2}" stroke="#2a1a10" stroke-width="2.4" fill="none" opacity="0.7"/>`); C.raw(`<path d="M-10,456H1130" stroke="#c89a68" stroke-width="3" opacity="0.6"/>`);
  shadow(C, 566, 596, 330, 22, 0.7); const T = E6.grimoire(C, [566, 412], [566, 590], 268), lf = choirMargin(C, T, -1, { seed: 5, turned: true }), rt = choirMargin(C, T, 1, { seed: 9, turned: true });
  M.light(C, course, [700, 470], 200, 0.6);
  // the four sides of the foe's page: right side = the version's course, then foot, top, gutter
  const S = rt.sides, own = [[1, 1], [3, 2], [0, 3], [2, 0]]; for (const [s, k] of own.filter(v => v[0] !== 2)) if (s && s !== 2 && (CS[k] === 'toxin' || CS[k] === 'water')) E4.living(C, S[s], 11, CS[k], { seed: 4 + s, k: 0.8 }); else if (CS[k] === 'frost') N30.ring30(C, S[s].filter((_, i) => i % 3 === 0), s === 0 ? 5 : 6, { seed: 4 + s, c: [(S[0][0][0] + S[1][0][0]) / 2, (S[0][0][1] + S[3][0][1]) / 2], gaps: [[0.37, 0.4], [0.79, 0.81]], groups: 7, size: 0.95 }); else E5.flow(C, CS[k], [{ q: S[s].filter((_, i) => i % 4 === 0), W: s === 0 ? [3, 5, 5, 3] : [5, 7, 7, 5] }], { up: -80, k: 0.55, lively: 0.9, seed: 4 + s });
  // its arm down on the page, and the one thick vine off the right margin that winds up it: the turns behind the arm first
  const sh = [886, 330], el = [858, 452], wr = [742, 484], AX = PV.curve([[800, 470], [834, 460], [858, 440], [872, 392], [884, 344], [896, 306]], 60), hz = t => (t < 0.35 ? 27 : 33) * (1 - Math.max(0, t - 0.82) * 1.4), hx = t => { const i = Math.min(59, Math.floor(t * 60)), a = AX[i], b = AX[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = Math.cos(t * 15.4 + 0.2) * (hz(t) + 7); return [a[0] - (b[1] - a[1]) / l * o, a[1] + (b[0] - a[0]) / l * o]; }, turn = (t0, t1) => Array.from({ length: 9 }, (_, i) => hx(t0 + (t1 - t0) * i / 8)), T0 = Math.PI / 15.4, o0 = -0.2 / 15.4;
  PV.halo(C, [850, 420], 120, 0.4, cl); F.arm(U(sh), U(el), U(wr), 'open');
  for (const [w, o] of [[6, 0.3], [2.4, 0.8]]) C.raw(`<path d="${smooth([[858, 326], [844, 380], [829, 436], [812, 452], [788, 458], [746, 464]], false)}" stroke="${mix(cl, '#ffffff', 0.3)}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${o}"/>`);
  // the vine off the right margin: up from the page over the forearm, behind the elbow, and slantwise over the upper arm to the shoulder: a plain thorny stem, each crossing one slant line
  const vn = (q, W, lv, sd, th, tp, rt = 1) => E9.vine9(C, course, q, W, { seed: sd, leaves: lv, thorns: th, tip: tp, root: rt });
  const V = [vn([[812, 580], [838, 566], [842, 536], [822, 508], [790, 486], [770, 464], [762, 446]], 5.6, [[0.2, 1, 26], [0.42, -1, 32], [0.68, 1, 29], [0.9, -1, 25], [0.99, 1, 30]], 5, 8, 0.8, 0.25), vn([[884, 452], [872, 436], [848, 414], [830, 398], [821, 386]], 4.6, [[0.02, 1, 28], [0.42, -1, 29], [0.7, 1, 24], [0.97, -1, 29]], 8, 5, 0.85), vn([[904, 386], [890, 368], [870, 346], [857, 326], [856, 300], [866, 282]], 4, [[0.02, 1, 27], [0.36, -1, 27], [0.64, 1, 24], [0.86, -1, 24], [0.99, 1, 20]], 11, 7, 0.35)];
  // the course alive on it, small
  for (const [v, t, z] of [[0, 0.3, 22], [0, 0.74, 24], [1, 0.32, 24], [2, 0.26, 22], [2, 0.8, 24]].filter((_, i) => course !== 'void' || i % 2 === 0)) { const p = V[v].at(t); if (course === 'lightning') M.arc(C, [p[0] - z, p[1] + z * 0.3], [p[0] + z, p[1] - z * 0.7], { w: 3.4, w1: 1.2, s: 0.2, seed: Math.round(t * 90) + v, br: 2, deep: 0, depth: 4 }); else if (course === 'water' || course === 'toxin') V3.drip(C, [p, [p[0] - 1, p[1] + z * 0.6], [p[0] - 2, p[1] + z * 1.2]], 5, rng(Math.round(t * 99)), { col: M.CC[course][0], dp: course === 'toxin' ? '#20380a' : '#0c2436', lt: '#f4ffff', lw: 1.6 }); else if (course === 'void') E9.flux(C, 'void', [p, [p[0] - 5, p[1] - z], [p[0] + 6, p[1] - z * 2.2]], 6.5, { seed: v + 3, drops: 3, w0: 0.7, end: 0.5 }); else M.lick(C, course, p, z * 0.9, { seed: Math.round(t * 50) + 3 }); }
  F.eyes();
  // his finger on the edge of the page
  const H = E4.handPoint(C, wr1, pg, hk, { course }), Sl = E6.sleeve6(C, m.el_n, wr1, pg, 30 * hk, { col: '#6c6455', lite: '#b8ac94' }); m.top('n', ['sleeve']); Sl.back(); H.draw(); Sl.front(); m.top('n', ['sleeve']);
  return C.svg();
}, { keep: ['lick', 'chunk'] });
module.exports.courses = true;
