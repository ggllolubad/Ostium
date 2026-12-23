'use strict';
// Firesteel (repair 2026-12-21; foe, sparks and loft redrawn by EG 2026-12-23; EK, 23 Dec: rafters on posts, longer ladder, arms solid). A hayloft at dusk: the foe has come up the ladder and stands waist-deep in the hatch, both fists on the ladder -> from the hay above it he rakes a great curled firesteel down a flint ->
// two streams of sparks fly off the stroke, one of his course, one of the next -> each comes down on a shoulder of its own and takes there; it cannot let go.
// Anchor: the stroke; the two shoulders. Layers: loft, hay -> foe in the hatch -> ladder, fists -> hits -> hay, him -> flint, steel, fists -> sparks.
const X = require('../parts_el23'), { K, A, PV, M, E3, E4, E9, hy, f, foe10, lerp } = X;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N28 = require('../parts_el28'), N9 = require('../parts_el29'); // VD, 23 Dec: strands and hits by course
const N31 = require('../parts_el31'); // WA, 23 Dec: streams and hits in one body
module.exports = (course = 'fire') => {
  const C = hy.card('el_double_flick', { land: [620, 300], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = X.hatch23(C, X.loft19(C)), S = [512, 258];
  E3.hay(C, [[-30, 470], [-20, 330], [60, 270], [180, 256], [300, 300], [380, 380], [440, 470], [440, 480], [-30, 480]], { seed: 3, bright: 0.7 }); E3.hay(C, [[960, 420], [990, 340], [1060, 290], [1140, 280], [1140, 440], [960, 440]], { seed: 6, bright: 0.65, n: 260 });
  // the foe, waist-deep in the hatch: cut by the near edge of the opening
  const z = 2.95, hp = c.P(1.07, -0.62, z), k = c.s(z) * 2.0 / 490, near = c.P(0, 0, c.hatch[2])[1], id = 'ht' + C.id_(), cut = fn => { C.raw(`<g clip-path="url(#${id})">`); fn(); C.raw('</g>'); }; C.def(`<clipPath id="${id}"><path d="M-10,-10H1130V${near}H-10Z"/></clipPath>`);
  const lx = [hp[0] - 80, hp[0] + 80], ly = hp[1] - 300 * k; let F; PV.halo(C, [hp[0], hp[1] - 330 * k], 280, 0.45, '#c89a68');
  cut(() => { F = foe10(C, null, [], { p: hp, k, hd: 0.66, L: [hp[0] - 160, 200], lit: '#ffc890', glow: 0.34, face: -1, head: 8, seed: 5, bend: [0, 0, 2, 8, 12], eyes: 'wide', hem: false, shadow: false}); });
  const o1 = F.at(21, 0.95), o2 = F.at(21, -0.95), L1 = o1[0] < o2[0] ? o1 : o2, L2 = o1[0] < o2[0] ? o2 : o1, a = [L1[0] + 6, L1[1] + 12], b = [L2[0] - 8, L2[1] + 16];
  // VD, 23 Dec: his own strand goes low into the breast; the other flies high in torn pieces and comes down from above on the NEAR shoulder; nothing passes round or behind the head
  const A0 = [F.eyesAt[0][0] * 0.5 + F.eyesAt[1][0] * 0.5 + 26, L1[1] + 62], B0 = [L1[0] - 7, L1[1] + 6]; a[0] = A0[0]; a[1] = A0[1]; b[0] = B0[0]; b[1] = B0[1];
  cut(() => F.solid(() => { const wet = () => (C._foes = C._foes || []).push(F.outline); if (course !== 'water') wet(); else T18(C, course, F, a, 42, () => X.take10(C, course, F, [a[0] + 16, a[1] + 84], 34, { seed: 5 }), { bolt: false, burn: 1 }); if (nx !== 'none') wet(); else T18(C, nx, F, b, 42, () => X.take10(C, nx, F, [b[0] - 14, b[1] + 84], 34, { seed: 9 }), { bolt: false, burn: 1, drift: -0.2 }); }));
  // the ladder's head and the fist on its near rail
  { const W = { col: '#9a7044', dark: '#2a170a', lite: '#e8bc80', w: 3.4 }; for (const x of lx) A.tube(C, [[x, ly - 96], [x, near + 6]], 21, 23, W); for (const y of [near - 20, near - 74]) A.tube(C, [[lx[0] - 12, y], [lx[1] + 12, y]], 15, 15, { ...W, w: 3 }); for (const s of [0, 1]) { const g = [lx[s], ly + 92], d = s ? 1 : -1; cut(() => PV.sleeve(C, F.q(8 + d * 50, -278), F.q(8 + d * 142, -214), [g[0], g[1] - 2], 0.68, { col: F.col, rim: F.rim, op: 0.9, hand: null, drop: 0 })); E9.fist9(C, g, -90, 16, '#e0a868', { side: d < 0 ? 1 : -1 }); } }
  c.kerb(); // the near side of the thick rim round the opening
  // him on the hay
  const R = M.mage(C, { torso: 14, head: -8 }, { at: [150, 590], scale: 1.36, course, legs: null, bag: false, lit: { solid: 1, rim: cl } }, { n: { to: [S[0] - 62, S[1] - 42], grip: -56, bend: 1, len: 1.2 }, f: { to: [S[0] - 30, S[1] + 96], grip: 10, bend: 1, len: 1.2 } }); R.farArm(); R.draw({ far: false, near: false }); E3.hay(C, [[-30, 640], [-30, 500], [40, 470], [140, 486], [260, 470], [360, 512], [430, 560], [470, 640]], { seed: 9 });
  E3.flint(C, [S[0] - 4, S[1] + 62], -70, 48, { seed: 4 }); R.top('f', ['hand']); E4.steelC(C, [S[0] - 62, S[1] - 42], [S[0] - 12, S[1] - 9], 42); R.top('n'); R.eye(); R.veins('n'); R.veins('f', nx, 0.9, 0.5);
  // the two streams off the stroke: his own low and straight, the other high over the hood
  const P0 = [S[0] + 8, S[1] + 6], ways = [[course, a, [[P0[0] + 62, P0[1] + 26], [P0[0] + 138, P0[1] + 98], [a[0] - 74, a[1] - 14]], 5], [nx, b, [[P0[0] + 56, P0[1] - 88], [P0[0] + 138, P0[1] - 104], [b[0] - 18, b[1] - 112]], 9]];
  const NS = [[b[0] + 34, b[1] - 34], [b[0] + 8, b[1] - 32], [b[0] - 26, b[1] - 6], [b[0] - 62, b[1] + 24], [b[0] - 74, b[1] + 44], [b[0] - 60, b[1] + 58], [b[0] + 4, b[1] + 62], [b[0] + 60, b[1] + 62], [b[0] + 66, b[1] - 20]];   // robe and near sleeve together: what lands on the shoulder is not cut off at the sleeve
  // WA, 23 Dec: both streams run unbroken from the spark to where they land (they were loose slugs with air between), stream and hit are one
  for (const [cs, q, mid, sd] of course === 'void' ? ways.slice().reverse() : ways) { const hi = q === b; N31.throw31(C, cs, [P0, ...mid, q], { seed: sd, w: hi ? 9 : 10, R: hi ? 27 : 33, g: hi ? -98 : -116, on: fn => cut(() => A.clipTo(C, hi ? NS : F.outline, fn)) }); } F.eyes();
  PV.halo(C, P0, 50, 1, '#ffffff'); for (let i = 0; i < 8; i++) { const t = (-80 + i * 24) * Math.PI / 180, l = 26 + (i % 3) * 14; C.raw(`<path d="${M.taper([[P0[0] + Math.cos(t) * 8, P0[1] + Math.sin(t) * 8], [P0[0] + Math.cos(t) * l, P0[1] + Math.sin(t) * l]], 5, 0.6)}" fill="#fffbe8"/>`); }
  return C.svg();
};
module.exports.courses = true;
