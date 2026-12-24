'use strict';
// Clouded Eye (EA, 2026-12-22). On the cap of a windmill in sea fog at dawn. He leans out over the rail, both fists on it; the eye turned to the fog is white as milk -> and in the fog, where nobody else could see a thing, four foes show by
// the four courses they carry, each glowing where it stands. The version's own course is the nearest. Layers: fog -> foes, far to near, each with a bank of fog over its foot -> sail -> him -> roof, rail -> fists.
const E9 = require('../parts_el9'), { K, A, PV, M, E5, E6, hy, f, smooth, G, foe7, him7, V3, len, fogDawn, millRoof } = require('../parts_el7');
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_clouded_eye_saw', { land: [800, 330], course }), cl = M.CC[course][3], i0 = M.COURSES.indexOf(course), CS = [0, 1, 3, 4].map(k => M.COURSES[(i0 + k) % 6]), fg = fogDawn(C);
  const put = (cs, p, k, face, o, [bx, r]) => { const c1 = M.CC[cs][3]; M.light(C, cs, [p[0], p[1] - 230 * k], 210 * k, 0.8); const F = foe7(C, null, [], Object.assign({ p, k, face, lit: c1, L: [p[0] + face * 60 * k, p[1] - 220 * k], glow: 0.5, eyes: 'open', shadow: false }, o)); if (o.go) o.go(F); const h = F.at(18, bx);
    if (cs === 'water' || cs === 'toxin') { V3.soaked(C, M, cs, F, [h[0], h[1] + 8 * k], r * k * 1.3, { seed: 5 }); if (cs === 'water') E9.splash(C, [h[0], h[1] + 4 * k], r * k * 1.05, -90, 4, q => !F.keep(40 * k).some(e => len(e, q) < e[2])); else V3.soaked(C, M, cs, F, [h[0] + 14 * k, h[1] + 74 * k], r * k * 0.8, { seed: 8 }); } else { T18(C, cs, F, h, r * k, () => E6.take6(C, cs, F, { c: [h[0], h[1] + r * k * 1.1], r: r * k * 0.9 }, { seed: 6 }), { bolt: false, burn: 1 }); E6.hit6(C, cs, h, r * k, { dir: [0, -1], seed: 4, avoid: F.keep(40 * k) }); } PV.halo(C, h, 60 * k, 0.3, c1); F.eyes(); return F; };
  put(CS[3], [1052, 420], 0.4, -1, { bend: [0, 0, 2, 6, 8], head: 6, seed: 8, near: { sh: [4, -290], el: [-52, -230], wr: [-60, -146], hand: 'open' }, far: { sh: [40, -288], el: [92, -220], wr: [86, -136], hand: 'open' } }, [0.1, 58]); fg.bank(412, 76, '#c8c0b8', 0.92, 8);
  put(CS[2], [560, 456], 0.46, 1, { bend: [0, 0, 0, 4, 6], head: 4, seed: 6, near: { sh: [2, -290], el: [-46, -216], wr: [-50, -132], hand: 'open' }, far: { sh: [30, -288], el: [86, -226], wr: [100, -146], hand: 'open' } }, [0.1, 56]); fg.bank(456, 80, '#c0b8b2', 0.92, 12);
  put(CS[1], [906, 500], 0.58, -1, { bend: [0, 0, 2, 8, 12], head: 4, seed: 9, far: { sh: [40, -288], el: [98, -222], wr: [94, -136], hand: 'open' }, go: F => F.axe([0, -288], [-62, -236], [-78, -320], -98, 92, 56, -1, 72) }, [0.1, 56]); fg.bank(506, 90, '#b4aeaa', 0.94, 5);
  put(CS[0], [722, 588], 0.76, -1, { bend: [0, 0, 2, 6, 8], head: 6, seed: 5, near: { sh: [4, -288], el: [-58, -224], wr: [-96, -156], hand: 'open' }, far: { sh: [40, -288], el: [94, -218], wr: [96, -132], hand: 'fist' }, go: F => F.sword([40, -288], [94, -218], [96, -132], 80, 150, 10) }, [0.1, 58]); fg.bank(588, 96, '#a6a2a2', 0.95, 3); fg.bank(620, 70, '#96949a', 0.9, 14);
  millRoof(C, 'back');
  const m = him7(C, null, [], { torso: 22, head: -10 }, { p: [150, 884], k: 1.3, course, bag: false }, () => ({ n: { to: [322, 440], grip: 0, bend: 1 }, f: { to: [430, 440], grip: 0, bend: 1, len: 1.1 } }));
  C.raw('<path d="M268,520L300,528L352,556L340,572L262,572Z" fill="#2a211b"/>'); m.draw({ near: false }); millRoof(C, 'roof'); millRoof(C, 'rail'); m.top('f', ['hand']); m.top('n'); m.veins('n');
  // the clouded eye: no iris left in it, only milk, and the fog drawn to it
  const e = m.H([351, 231]); PV.halo(C, e, 74, 0.9, '#f4f8ff'); C.raw(`<g transform="translate(${G(e[0])},${G(e[1])}) rotate(8) scale(1.4)"><path d="M-13,1Q-2,-10 13,-1Q3,9 -13,1Z" fill="#fbfdff" stroke="#3a3436" stroke-width="2.4"/><ellipse cx="2" cy="-1" rx="5" ry="4.6" fill="#dfe6ee" opacity="0.9"/><path d="M-3,-3Q3,-6 7,-1M-1,2Q4,3 7,0" stroke="#ffffff" stroke-width="1.6" fill="none"/></g>`); PV.halo(C, e, 26, 0.8, '#ffffff');
  return C.svg();
});
module.exports.courses = true;
