'use strict';
// Witch's Briar (hx-N 2026-12-22). A walled garden in low gold light, briar roses along the brick. She holds up a big oval glass whose frame and handle are one living briar, thorns, leaves, roses and all -> the foe drives its fist into it -> the glass stars across the face it sees there, and the thorns have opened its knuckles.
// Anchor: fist on glass. Layers: garden, wall briars -> her -> glass (foe turned round in it) -> cracks -> briar frame, handle -> her fists -> foe, its arm, fist, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N8 = require('../parts_hx8'), N = require('../parts_hx9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('briar_mirror', { land: [420, 262] }), lit = '#fff0b8'; N.walledGarden(C);
  N.briarOn(C, [[1130, 470], [1010, 400], [940, 300], [960, 190], [1130, 130]], 8, [[0.3, 25], [0.55, 21], [0.8, 27]], { seed: 5, n: 14 }); N.briarOn(C, [[-10, 440], [60, 330], [30, 210], [130, 130], [300, 118], [420, 134]], 7, [[0.35, 21], [0.6, 25], [0.9, 19]], { seed: 8, n: 15 }); N.briarOn(C, [[640, 470], [600, 360], [650, 220], [780, 128], [900, 118]], 6.5, [[0.75, 20], [0.95, 23]], { seed: 11, n: 12 });
  const s = 1.12, o = { at: [806, 424], scale: s, mirror: true, hide: ['pin', 'poppet'] }, gn = [668, 444], gf = [596, 396], R = U.fit(C, 'hexweaver', { torso: 6, head: -4, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [736, 620], f: [880, 622] } }); N8.her(C, R, s, { dx: 6, dy: 4, rim: lit }, { k: 1.12 });
  const c = [462, 244], rx = 112, ry = 150, P = (a, k = 1) => [c[0] + Math.cos(a * Math.PI / 180) * rx * k, c[1] + Math.sin(a * Math.PI / 180) * ry * k], el = k => Array.from({ length: 36 }, (_, i) => P(i * 10, k)), hit = [392, 262];
  C.raw(`<path d="${smooth(el(1.02), true)}" fill="${Z.lg(C, [[0, '#dce8e4'], [0.5, '#94aeb0'], [1, '#5c7880']], [0, 0, 0.7, 1])}" stroke="${INK}" stroke-width="6"/>`);
  const foe = (x, y, k, face, fn, ex = {}) => { const t = -face, q = (u, v) => [x + u * k * t, y - v * k], M = Y.foe(C, [[x, y], [x + t, y - 122 * k], [x - 6 * t * k, y - 240 * k], [x - 26 * t * k, y - 340 * k], [x - 52 * t * k, y - 408 * k]], k, face, { L: [420, 60], lit, eyes: 'wide', rimW: 4.4, alw: 4, seed: 5, head: 6, shadow: false, ...ex }); fn(M, q); return M; };
  Z.clip(C, smooth(el(1), true), () => { N8.silvered(C, () => foe(596, 612, 0.96, -1, (M, q) => { M.arm(q(-50, 312), q(-120, 246), q(-178, 330), 'fist', true); }), { k: 0.5 }); C.raw(`<path d="M${c[0] - 70},${c[1] + 150}L${c[0] - 26},${c[1] + 150}L${c[0] + 84},${c[1] - 150}L${c[0] + 40},${c[1] - 150}Z" fill="#ffffff" opacity="0.13"/>`); });
  N8.starred(C, el(1), hit, 190, { n: 13, seed: 6 });
  // handle, then the ring: canes laid round each other; one has grown across the glass, where the fist lands
  N.briarOn(C, [[516, 366], [566, 384], [620, 412], [676, 446], [742, 484]], 13, [], { seed: 4, n: 3, leaf: 20 }); N.wrapped(C, [572, 386], [700, 460], 16, 10);
  const ring = (k0, wv, ph) => Array.from({ length: 41 }, (_, i) => P(52 + i * 9, k0 + wv * Math.sin(i * 0.9 + ph))); N.briarOn(C, ring(1.09, 0.035, 0), 10, [], { seed: 3, n: 9, leaf: 26 }); N.briarOn(C, ring(1.1, 0.04, 2.4), 8, [[0.06, 23], [0.3, 0.01], [0.52, 27], [0.66, 22], [0.84, 26]], { seed: 7, n: 9, leaf: 26 });
  N.briarOn(C, [P(196, 1.1), [366, 226], [396, 268], [404, 326], P(112, 1.1)], 6, [], { seed: 12, n: 3, leaf: 19 });
  R.top(['hand_f']); R.top(['hand_n']);
  Z.shade(C, 134, 612, 150, 14); foe(140, 628, 0.98, 1, (M, q) => { M.sword(q(52, 312), q(108, 222), q(88, 132), 112, 124, 10); M.arm(q(-50, 312), q(-140, 250), [hit[0] - 6, hit[1] + 2], 'fist'); });
  // thorns in its knuckles
  for (const [x, y, l, w] of [[14, -14, 74, 5], [22, 4, 104, 6], [4, 16, 58, 4.6]]) { const p = [hit[0] + x, hit[1] + y]; Z.ell(C, p[0], p[1], 7, 5, '#b01810', 1, 'stroke="#2c0604" stroke-width="2.4"'); H.bloodRun(C, [p, [p[0] + 2, p[1] + l * 0.5], [p[0] - 1, p[1] + l]], w); } for (const [x, y, a] of [[30, -20, 150], [40, 2, 180], [28, 20, 215]]) { const Q = Z.frame([hit[0] + x, hit[1] + y], a); Z.body(C, Z.PL([Q(0, -6), Q(24, 0), Q(0, 6)]), { col: '#a8764c', dark: '#3c2010', lite: '#ffe0b0', w: 3, r: 3 }); }
  U.drops(C, [hit[0] + 26, hit[1] - 10], [hit[0] + 74, hit[1] + 34], 7, { seed: 4, r0: 4, spread: 30, sag: 20 });
  return C.svg();
};
