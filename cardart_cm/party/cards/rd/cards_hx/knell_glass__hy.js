'use strict';
// Obsidian (hx-N 2026-12-22). A lava field at evening, fire in its cracks, steam standing out of it. She holds up a slab of black volcanic glass, its whole edge flaked, to the foe that comes at her with its axe up -> in the black it sees itself, and the one behind it running it through -> and behind it, that is just what the other does.
// Anchor: the slab and what it shows. Layers: field -> foe behind, its sword -> foe struck, wound -> her -> slab -> fingers over its edge.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), Z7 = require('../parts_hx7'), N8 = require('../parts_hx8'), N = require('../parts_hx9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('knell_glass', { land: [450, 300] }), lit = '#ffc090'; N.lavaField(C, { vents: [[40, 430, 190], [676, 420, 250], [1090, 420, 170]] });
  // the pair: A with its axe up, B behind it with the sword; face -1 comes at her from the right, 1 is the same seen in the glass
  const pair = (x, y, k, face, o = {}) => { const s = -face, foe = (dx, seed, head, lean, fn) => { const X0 = x + dx * k * s, q = (u, v) => [X0 + u * k * s, y - v * k], M = Y.foe(C, [[X0, y], [X0 + s, y - 122 * k], [X0 - lean * 0.4 * k * s, y - 240 * k], [X0 - (8 + lean) * k * s, y - 340 * k], [X0 - (28 + lean * 1.2) * k * s, y - 408 * k]], k, face, { L: [560, 420], lit, eyes: 'wide', rimW: 4 * Math.min(1, k + 0.3), alw: 3.6 * Math.min(1, k + 0.3), seed, head, ...o }); fn(M, q); return q; };
    const dg = a => (face < 0 ? a : 180 - a), sw = k / 0.76;
    foe(o.dx || 312, 8, 4, 14, (M, q) => { M.arm(q(50, 312), q(112, 214), q(94, 112), 'open', face < 0); M.sword(q(-50, 314), q(-96, 240), q(-132, 292), dg(176), 124 * sw, 9 * sw); });
    const qa = foe(0, 5, -8, -4, (M, q) => { const e = q(-104, 396), a = dg(264), u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], b = [e[0] - u[0] * 52 * k, e[1] - u[1] * 52 * k]; M.arm(q(48, 312), q(20, 226), b, null); M.axe(q(-52, 316), q(-140, 316), e, a, 84 * sw, 60 * sw, face < 0 ? -1 : 1, 96 * k); M.grip(b, a); { const c = q(-2, 299); C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(15 * k)}" ry="${f(24 * k)}" fill="${M.col}"/>`); } });
    const w = qa(66, 296); Z7.gash(C, [w[0] + 5 * k * s, w[1] - 20 * k], [w[0] - 4 * k * s, w[1] + 24 * k], 9 * k); H.bloodRun(C, [[w[0], w[1] + 12 * k], [w[0] + 3 * k * s, w[1] + 60 * k], [w[0] - 2 * s * k, w[1] + 110 * k]], 5.5 * k); U.drops(C, w, [w[0] + 40 * k * s, w[1] - 34 * k], 6, { seed: 4, r0: 4 * k, spread: 26 * k, sag: 16 * k }); };
  pair(752, 588, 0.76, -1);
  const s = 0.98, o = { at: [186, 388], scale: s, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 4, head: -6, skirt: 20 }, o, { n: [330, 366], f: [360, 206], feet: { n: [132, 562], f: [252, 560] } }); Z.shade(C, 142, 582, 80, 11); Z.shade(C, 264, 580, 80, 11); N8.her(C, R, s, { dx: -6, dy: 4, rim: lit }, { k: 1.15 });
  const q = [[362, 176], [428, 128], [520, 118], [574, 160], [592, 270], [574, 384], [520, 446], [430, 462], [352, 424], [336, 300]];
  N.obsidian(C, q, () => N8.silvered(C, () => pair(462, 446, 0.47, 1, { shadow: false, dx: 192 }), { k: 0.42, tone: [0.17, 0.15, 0.23], blur: 0.5 }));
  Z.overTop(C, [352, 226], 14, 0.62, 1); Z.overTop(C, [342, 360], 0, 0.62, 1);
  return C.svg();
};
