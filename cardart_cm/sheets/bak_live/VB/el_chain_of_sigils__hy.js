'use strict';
// Wildfire (EA, 2026-12-22). A reaped hillside in a hard wind. He has put the lit brand to the root of a dry hedge -> the course runs along the hedge before the wind, away from us and up the slope, stack by stack and foe by foe:
// two stacks and two foes have caught, it is just reaching the third. Layers: hill -> stacks, far to near -> hedge -> running course -> foes, far to near -> him -> brand -> straw.
const E9 = require('../parts_el9'), { M, E6, V3, hy, foe7, him7, crystals, rift, catchOn, strawStack, fadeIn, rimeStraw, solid, stubbleHill, dryHedge, brand } = require('../parts_el7');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_chain_of_sigils', { land: [640, 420], course }), cl = M.CC[course][3], c = stubbleHill(C), at = (px, z) => (px - 700) * z / 560, P = (px, z) => c.P(at(px, z), 0, z);
  const st = [[905, 8.2, 2.1], [668, 6.5, 2.1], [404, 5.1, 2.0]].map(([x, z, h]) => ({ p: P(x, z), h: h * c.s(z) }));
  const SK = st.map((q, i) => strawStack(C, q.p[0], q.p[1], q.h, { seed: 5 + i * 3, lx: 1, lean: [0.03, -0.05, 0.07][i], wide: [0.68, 0.6, 0.7][i], form: [2, 1, 0][i], burnt: i === 2 && course === 'fire' ? 0.55 : 0 }));
  const L = [[222, 3.4], [420, 4.3], [640, 5.2], [860, 6.3], [1010, 7.0], [1150, 7.6]].map(([x, z]) => [...P(x, z), 0.8 * c.s(z)]); dryHedge(C, L, { seed: 6 });
  // the stacks that have caught
  st.slice(1).forEach((q, i) => { const S = SK[i + 1]; if (course === 'frost') return rimeStraw(C, S, q.h, { seed: 5 + i }); if (course === 'lightning') return E6.hit6(C, course, S.P(0, 0.62), q.h * 0.3, { dir: [1, -0.4], seed: 5 + i });
    if (course === 'fire' && i) { E6.take6(C, course, { outline: S.o }, { c: S.P(0.1, 0.34), r: q.h * 0.26 }, { seed: 6, k: 0.7 }); E6.hit6(C, course, S.P(0.16, 0.66), q.h * 0.34, { dir: [1, -0.4], seed: 9 }); for (const [u, v, z] of [[-0.62, 0.3, 0.16], [-0.3, 0.72, 0.2], [-0.8, 0.06, 0.18]]) M.lick(C, course, S.P(u, v), q.h * z, { seed: Math.round(v * 20) }); return; }
    const go = () => catchOn(C, course, S.o, [q.p[0] + 5, q.p[1] - q.h * 0.46], q.h * 0.36, { seed: 3 + i }); if (course === 'water') fadeIn(C, [q.p[0] - q.h * 0.62, 0], [q.p[0] - q.h * 0.1, 0], go); else go(); });
  const ft = [[1010, 6.3], [780, 5.25], [530, 4.15]].map(([x, z]) => ({ z, x: at(x, z), p: P(x, z), k: c.s(z) * 1.8 / 490 }));
  const path = [...L.slice(0, 4), [L[4][0] - 30, L[4][1]]].map(q => [q[0], q[1] - 5]);
  if (course === 'frost') crystals(C, path.map((p, i) => [...p, L[i][2] * 1.05])); else if (course === 'water') E9.surge9(C, path.map((p, i) => [p[0], p[1], L[i][2]])); else if (['void', 'toxin', 'lightning'].includes(course)) E9.along9(C, course, path.map((p, i) => [p[0], p[1], L[i][2]])); else fadeIn(C, [path[0][0] - 6, 0], [path[0][0] + (course === 'water' ? 90 : 1), 0], () => M.sweep(C, course, path, { h: 96, w: 40, seed: 6, part: course === 'toxin' ? ft.map(q => [q.p[0], q.p[1], 80 * q.k]) : undefined }));
  const base = { lit: cl, glow: 0.3, face: -1, eyes: 'wide' };
  // the third sees it coming; the second reels, axe up; the first is thrown over by it
  const F3 = foe7(C, c, [ft[0].x, ft[0].z], { ...base, L: [860, 420], bend: [0, 4, 10, 20, 26], head: 0, seed: 9, near: { sh: [6, -290], el: [-66, -246], wr: [-84, -328], hand: 'open' }, far: { sh: [44, -286], el: [102, -218], wr: [110, -132], hand: 'open' } });
  const F2 = foe7(C, c, [ft[1].x, ft[1].z], { ...base, L: [640, 420], bend: [-10, 2, 16, 38, 52], dy: [0, 0, 4, 10, 16], head: -8, seed: 7, far: { sh: [60, -282], el: [128, -222], wr: [150, -140], hand: 'open' } }); F2.axe([12, -282], [-52, -240], [-66, -324], -92, 96, 58, -1, 74);
  const F1 = foe7(C, c, [ft[2].x, ft[2].z], { ...base, L: [380, 460], bend: [-36, -6, 26, 62, 82], dy: [0, 2, 10, 22, 30], head: -12, seed: 5, near: { sh: [56, -262], el: [-8, -304], wr: [-8, -388], hand: 'open' }, far: { sh: [92, -258], el: [162, -210], wr: [208, -140], hand: 'open' } });
  for (const [F, i, o, r, s] of [[F2, 12, 0.6, 34, 6], [F1, 12, 0.6, 44, 4]]) { const h = F.at(i, o); solid(C, F, () => { T18(C, course, F, h, r, () => E6.take6(C, course, F, { c: F.at(5, 0.1), r: r * 0.9 }, { seed: s + 3 }), { bolt: false, burn: 1, seed: s }); E6.hit6(C, course, h, r, { dir: [1, -0.3], seed: s, avoid: F.keep(34) }); }); F.eyes(); }
  // him, up-wind of it: the brand in his fist, its burning end down in the hedge's root
  const m = him7(C, c, [at(112, 3.3), 3.3], { torso: 8, head: 4 }, { course, legs: { n: -70, f: 60 }, hipY: 284, tall: 2.16 }, (a, s) => ({ n: { to: [a[0] + 150 * s, a[1] - 92 * s], grip: 58, bend: 1, len: 1 }, f: { to: [a[0] + 84 * s, a[1] - 60 * s], grip: 60, bend: 1 } })); m.shadow(m.p[0], m.p[1] + 2, 150); m.draw(); m.eye(); m.veins('n');
  const tu = [Math.cos(58 * Math.PI / 180), Math.sin(58 * Math.PI / 180)]; E9.torch9(C, course, [m.wr_n[0] + tu[0] * 34, m.wr_n[1] + tu[1] * 34], 58, 122, { seed: 5, wind: course === 'toxin' ? 82 : -62, z: course === 'toxin' ? 1.25 : 1 }); m.top('n', ['hand']); E9.straws9(C, 15, { avoid: [[40, 220, 250, 590], [460, 290, 670, 550], [710, 290, 870, 490], [970, 290, 1060, 460]] });
  return C.svg();
};
module.exports.courses = true;
