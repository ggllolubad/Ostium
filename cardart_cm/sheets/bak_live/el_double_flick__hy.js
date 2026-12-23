'use strict';
// Firesteel (repair 2026-12-21). A hayloft at dusk: the foe has come up the ladder and stands waist-deep in the hatch, both fists on the ladder -> from the hay above it he rakes a great curled firesteel down a flint ->
// two sparks fly off the stroke, one of his course, one of the next -> each drops on a shoulder of its own and goes off; the foe cannot let go of the ladder.
// Anchor: the stroke; the two shoulders. Layers: loft, hay -> foe in the hatch -> ladder, fists -> hits -> sparks -> hay, him -> flint, steel, fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_double_flick', { land: [620, 300], course }), nx = M.NEXT[course], cl = M.CC[course][3], c = E.hayLoft(C, {}), sh = (p, k) => p;
  E.hay(C, [[-30, 470], [-20, 330], [60, 270], [180, 256], [300, 300], [380, 380], [440, 470], [440, 480], [-30, 480]], { seed: 3, bright: 0.7 }); E.hay(C, [[960, 420], [990, 340], [1060, 290], [1140, 280], [1140, 440], [960, 440]], { seed: 6, bright: 0.65, n: 260 });
  // the foe, waist-deep in the hatch: cut by the near edge of the opening
  const z = 2.95, hp = c.P(1.07, -0.92, z), k = c.s(z) * 2.5 / 490, near = c.P(0, 0, c.hatch[2])[1], id = 'ht' + C.id_(); C.def(`<clipPath id="${id}"><path d="M-10,-10H1130V${near}H-10Z"/></clipPath>`);
  const lx = [hp[0] - 104, hp[0] + 104], ly = hp[1] - 300 * k; let F; PV.halo(C, [hp[0], hp[1] - 330 * k], 280, 0.45, '#c89a68'); C.raw(`<g clip-path="url(#${id})">`); F = E.stand(C, hp, k, { bend: [0, 0, 4, 8, 2], dy: [0, 0, 0, 0, 4], face: -1, head: 14, L: [hp[0] - 160, 200], lit: '#ffc890', eyes: 'wide', seed: 5, glow: 0.3, hem: false, shadow: false });
  C.raw('</g>');
  const o1 = F.at(22.4, 1.0), o2 = F.at(22.4, -1.0), a = course === 'void' ? [o1[0] + 26, o1[1] + 50] : [o1[0] - 10, o1[1] + 6], b = nx === 'void' ? [o2[0] - 46, o2[1] + 56] : [o2[0] + 8, o2[1] + 4]; C.raw(`<g clip-path="url(#${id})">`); M.take(C, course, F, { c: [a[0] + 34, a[1] + 76], r: 36 }, {}); M.take(C, nx, F, { c: [b[0] - 34, b[1] + 76], r: 36 }, { seed: 9 });
  for (const s of [0, 1]) PV.sleeve(C, [hp[0] + (s ? 74 : -66) * k, hp[1] - 232 * k], [hp[0] + (s ? 130 : -124) * k, hp[1] - 160 * k], [lx[s], ly + 92], 0.98 * k, { col: F.col, rim: F.rim, op: 0.9, hand: null, drop: 0 }); C.raw('</g>');
  for (const x of lx) A.tube(C, [[x, ly + 20], [x, near + 6]], 22, 24, { col: '#9a7044', dark: '#2a170a', lite: '#e8bc80', w: 3.4 }); A.tube(C, [[lx[0] - 12, near - 34], [lx[1] + 12, near - 34]], 16, 16, { col: '#9a7044', dark: '#2a170a', lite: '#e8bc80', w: 3 }); for (const x of lx) PV.gripFist(C, [x, ly + 92], [0, 1], 0.95 * k, { col: '#0c0807', rim: '#e0a868', op: 0.8 });
  c.face([[c.hatch[0] - 0.1, 0.02, c.hatch[2]], [c.hatch[1] + 0.1, 0.02, c.hatch[2]], [c.hatch[1] + 0.1, -0.12, c.hatch[2]], [c.hatch[0] - 0.1, -0.12, c.hatch[2]]], '#8a6440');
  C.raw(`<g clip-path="url(#${id})">`); M.hit(C, course, a, 42, { dir: [0.5, 1], seed: 4, avoid: F.eyesAt.map(e => [...e, 34]) }); M.hit(C, nx, b, 42, { dir: [0.3, 1], seed: 7, avoid: F.eyesAt.map(e => [...e, 34]) }); C.raw('</g>'); E.eyes(C, F, k);
  // him on the hay
  const S = [512, 258], R = M.mage(C, { torso: 14, head: -8 }, { at: [150, 590], scale: 1.36, course, legs: null, bag: false }, { n: { to: [S[0] - 62, S[1] - 42], grip: -56, bend: 1, len: 1.2 }, f: { to: [S[0] - 30, S[1] + 96], grip: 10, bend: 1, len: 1.2 } }); R.farArm(); R.draw({ far: false, near: false }); E.hay(C, [[-30, 640], [-30, 500], [40, 470], [140, 486], [260, 470], [360, 512], [430, 560], [470, 640]], { seed: 9 });
  E.flint(C, [S[0] - 4, S[1] + 62], -70, 48, { seed: 4 }); R.top('f', ['hand']); E4.steelC(C, [S[0] - 62, S[1] - 42], [S[0] - 12, S[1] - 9], 42); R.top('n'); R.eye(); R.veins('n'); R.veins('f', nx, 0.9, 0.5);
  const P0 = [S[0] + 8, S[1] + 6]; PV.halo(C, P0, 50, 1, '#ffffff'); for (const [q, cs, sd, lift] of [[a, course, 3, -34], [b, nx, 5, -150]]) { const way = PV.curve([P0, [(P0[0] * 2 + q[0]) / 3, Math.min(P0[1], q[1]) + lift], [(P0[0] + q[0] * 3) / 4, Math.min(P0[1], q[1]) + lift * 0.7], q], 60); PV.arcStreak(C, way.slice(2, cs === 'void' ? 37 : 52), 2, 9, { col: M.CC[cs][1], op: 0.8 }); const g = way[33], h = way[36]; M.grain(C, cs, g, 15, { dir: [h[0] - g[0], h[1] - g[1]], tail: 5, seed: sd }); }
  for (let i = 0; i < 8; i++) { const t = (-80 + i * 24) * Math.PI / 180, l = 26 + (i % 3) * 14; C.raw(`<path d="${M.taper([[P0[0] + Math.cos(t) * 8, P0[1] + Math.sin(t) * 8], [P0[0] + Math.cos(t) * l, P0[1] + Math.sin(t) * l]], 5, 0.6)}" fill="#fffbe8"/>`); }
  return C.svg();
};
module.exports.courses = true;
