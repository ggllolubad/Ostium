'use strict';
// Flint (repair 2026-12-21; foes, streams and his far arm redrawn by EG 2026-12-23; EK, 23 Dec: his skirt runs out of the frame, third foe clear of lantern and hood, fire that tapers). Down a mine gallery: near us at the right he cracks two big flints together at arm's length -> the course leaps from the stroke to the first foe,
// from it across the gallery to the second, and from that to a third far down the rails. The first bends back with its hands up, the second has a pick, the third runs.
// Anchor: the stroke. Layers, far to near: gallery -> third foe -> leap -> second foe -> leap -> first foe -> leap -> him, flints, fists.
const X = require('../parts_el19'), { K, A, PV, M, E, E9, hy, foe10 } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
module.exports = (course = 'fire') => {
  const C = hy.card('el_chain_of_ink', { land: [430, 300], course }), [c0, c1, c2, cl] = M.CC[course], c = X.mine19(C), S = [556, 262], at = (x, z) => ({ p: c.P(x, 0, z), k: c.s(z) * 1.8 / 490 });
  const o = { L: S, lit: cl, eyes: 'wide', glow: 0.34 }, leap = (q, w, sd) => { if (course === 'fire') { X.dimmed(0.6, () => X.taper19(C, course, q, w * 1.05, { seed: sd, k1: 0.5, licks: 6 })); } else if (course === 'frost') X.iceRush(C, q[0], q[q.length - 1], w * 0.5, w * 0.9, 30, { z: 1.0, seed: sd, haze: 0.5 }); else if (course === 'void') N25.smoke25(C, q.map((p, i) => [p[0], p[1] + (sd === 9 ? [0, -10, 16, 10][i] : 0)]), w * (sd === 9 ? 1.9 : 1.6), w * 0.22, { seed: sd, tail: sd === 12 ? 0.6 : 0.4 }); else X.taper19(C, course, course === 'lightning' ? q : q.map((p, i) => [p[0], p[1] + (i && i < q.length - 1 ? 9 : 0)]), w * (course === 'lightning' ? 1 : 1.25), { seed: sd, k1: 0.45 }); };
  const on = (F, h, r, sd) => { F.solid(() => T18(C, course, F, h, 64 * F.k + 6, () => X.take10(C, course, F, [h[0], h[1] + 92 * F.k], 54 * F.k + 6, { seed: sd }), { bolt: sd === 5, drift: 0.22, seed: sd, burn: sd === 5 ? 2 : 1 })); };
  const hit = (F, h, sd, dir) => { F.solid(() => X.dimmed(course === 'void' ? 0.35 : 1, () => X.hit10(C, course, h, 64 * F.k + 6, { dir, seed: sd, avoid: F.keep(46 * F.k) }))); F.eyes(); };
  // third, far down the rails, running
  const F3 = foe10(C, null, [], { ...o, ...at(-1.33, 5.0), face: -1, head: 10, seed: 3, bend: [16, 6, -4, -14, -20], near: { sh: [-36, -232], el: [-98, -196], wr: [-116, -118], hand: 'open' }, far: { sh: [30, -232], el: [84, -186], wr: [82, -104], hand: 'open' } }), h3 = F3.at(12.5, 0.2); on(F3, h3, 0, 3);
  // second, at the left, a pick in its fist
  const f2 = at(-1.36, 2.5), F2 = foe10(C, null, [], { ...o, ...f2, face: 1, head: -8, seed: 5, bend: [4, 0, -8, -22, -32], dy: [0, 0, 2, 8, 12], back: { arm: [[-52, -232], [-112, -258], [-112, -350]], axe: [-74, 84, 62, 1, 56] } }), h2 = F2.at(12, 0.3);
  leap([F2.at(19, 0.2), [(h2[0] + h3[0]) / 2, h3[1] - 22], [h3[0] - 12, h3[1] - 8], h3], 14, 7); hit(F3, h3, 4, [1, 0.2]); on(F2, h2, 0, 8);
  // first, bent back from the stroke
  const f1 = at(-0.1, 2.75), F1 = foe10(C, null, [], { ...o, ...f1, face: 1, head: -12, seed: 7, bend: [10, 4, -8, -26, -36], dy: [0, 0, 2, 8, 12], far: { sh: [-54, -230], el: [-98, -170], wr: [-84, -92], hand: 'open' }, near: { sh: [-6, -232], el: [64, -254], wr: [80, -340], hand: 'open' } }), h1 = F1.at(17.6, 0.5);
  { const e = F1.at(12, -0.62); leap([e, [(e[0] + h2[0]) / 2, e[1] + 14], [h2[0] + 40, h2[1] + 4], h2], 24, 9); }; F2.front([10, -230], [68, -176], [66, -96], 'open', true); hit(F2, h2, course === 'void' ? 11 : 6, [-1, 0.2]); on(F1, h1, 0, 5);
  F1.solid(() => leap([S, [S[0] - 46, S[1] + 24], [h1[0] + 60, h1[1] - 14], h1], 27, 12)); hit(F1, h1, 9, [-1, 0.3]);
  // him, close at the right: both elbows low, the far one before his breast
  const n = [S[0] + 58, S[1] + 48], fr = [S[0] - 24, S[1] - 58], R = M.mage(C, { torso: 10, head: -4 }, { at: [990, 640], scale: 1.62, mirror: true, course, bag: false, lit: { solid: 1, rim: cl } }, { n: { to: [n[0] + 28, n[1] + 26], grip: 118, bend: 1, len: 1.24 }, f: { to: [fr[0] + 22, fr[1] - 22], grip: 40, bend: -1, len: 1.06 } });
  R.farArm(); R.draw({ far: false, near: false }); E.flint(C, fr, 66, 56, { seed: 3 }); R.top('f', ['hand']); E.flint(C, n, 220, 58, { seed: 5 }); R.top('n', null, true); R.eye(); R.veins('n'); R.veins('f', course, 0.8, 0.7, 1.1);
  M.light(C, course, S, 130, 0.9); PV.halo(C, S, 46, 1, '#ffffff'); for (let i = 0; i < 9; i++) { const a = (150 + i * 28) * Math.PI / 180, l = 34 + (i % 3) * 16; C.raw(`<path d="${M.taper([[S[0] + Math.cos(a) * 12, S[1] + Math.sin(a) * 12], [S[0] + Math.cos(a) * l, S[1] + Math.sin(a) * l]], 6, 0.6)}" fill="#fffbe8"/>`); }
  return C.svg();
};
module.exports.courses = true;
