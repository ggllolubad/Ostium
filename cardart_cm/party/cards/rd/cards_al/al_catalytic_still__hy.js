'use strict';
// Catalytic Still (repair 2026-12-21): a still life in his workshop. A copper still stands on a little brick furnace; the fire boils it; the
// steam goes up into the head, over the swan neck and down through the cooling jacket, which drips; his gloved fist holds a flask up under the
// spout and it is filling with white steam. (Brew a Steam Flask.)
// Layers: wall, shelves -> bench -> furnace -> pot, head -> neck, jacket -> steam -> flask -> his arm -> his fist over the flask's neck.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_catalytic_still', { land: [300, 400] }), CU = { col: '#b0643a', dark: '#2c1008', lite: '#f4b888', spec: '#fff0d8', lx: -1 };
  A.workshop(C, { L: [270, 430], shelves: [[590, 1100, 176, 1.05]], by: 488, bf: 548 });
  const T = A.firebox(C, [262, 520], 300, 150);
  // the pot: a squat boiler, riveted, then the round head the steam gathers in
  const pot = A.lathe(C, [262, 362], [[0, 88], [22, 112], [60, 122], [96, 104], [120, 62], [134, 44]], Object.assign({ e: 0.2, bounce: '#ff9a40', kb: 0.6 }, CU)); A.seam(C, pot, 62, { nr: 11, rr: 5 }); A.seam(C, pot, 10, { nr: 0 });
  const head = A.lathe(C, [262, 238], [[0, 44], [8, 52], [16, 40], [34, 60], [62, 66], [90, 46], [108, 20]], Object.assign({ e: 0.2 }, CU)); A.seam(C, head, 20, { nr: 0 });
  // the neck: up out of the head, over, and long down to the spout, narrowing
  const neck = [[266, 142], [280, 104], [330, 80], [404, 92], [500, 136], [600, 186], [690, 228], [738, 252], [775, 284], [784, 342]];
  A.tube(C, neck, 44, 17, Object.assign({ w: 3.4 }, CU));
  // the water jacket round the middle of the run: a fat sleeve with collars, a wet rag over it, dripping
  const J = [[428, 104], [500, 137], [580, 176]]; A.tube(C, J, 76, 70, { col: '#7a6a58', dark: '#1c140e', lite: '#d8c8a8', w: 3.6 });
  for (const [p, t] of [[J[0], 80], [J[2], 76]]) { const u = [0.905, 0.425], n = [-u[1], u[0]]; A.tube(C, [[p[0] - n[0] * t / 2, p[1] - n[1] * t / 2], [p[0] + n[0] * t / 2, p[1] + n[1] * t / 2]], 17, 17, Object.assign({ w: 3 }, CU)); }
  for (const [a, b, l] of [[0.1, 0.34, 12], [0.4, 0.52, 20], [0.6, 0.9, 13]]) { const e = t => [J[0][0] + (J[2][0] - J[0][0]) * t - 16, J[0][1] + (J[2][1] - J[0][1]) * t + 35], p = e(a), q = e(b), m = e((a + b) / 2); C.raw(`<path d="M${p.map(f)}L${q.map(f)}Q${f(m[0] + 8)},${f(m[1] + 6)} ${f(m[0] + 2)},${f(m[1] + l)}Q${f(m[0] - 3)},${f(m[1] + l + 5)} ${f(m[0] - 7)},${f(m[1] + l - 1)}Q${f(m[0] - 8)},${f(m[1] + 5)} ${p.map(f)}Z" fill="#a8c8d6" opacity="0.85"/><path d="M${p.map(f)}L${q.map(f)}" stroke="#f4fbfd" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`); } for (const [x, y, z] of [[486, 236, 5], [486, 330, 6.5], [546, 262, 4], [489, 446, 5.5]]) PV.bead(C, [x, y], z, [0, 1]);
  C.raw('<ellipse cx="520" cy="506" rx="62" ry="9" fill="#a8c4d0" opacity="0.4"/><ellipse cx="508" cy="503" rx="30" ry="4" fill="#eaf4f8" opacity="0.6"/>');
  // his arm, coming in from the right; the flask under the spout
  const m = [758, 306], base = [m[0] + 14, m[1] + 206], prof = [[0, 52], [16, 78], [54, 92], [92, 76], [122, 34], [146, 21], [198, 19], [206, 27]], grip = [m[0] + 6, m[1] + 48];
  const lit = '#ffe0b4', R = M4.man(C, { torso: 14, head: 4 }, { at: [1066, 560], scale: 1.5, mirror: true, fore: [1, 1.3], hide: ['flask', 'still'], lit: { dx: -6, dy: 4, rim: lit } }, { n: {}, f: { to: [m[0] + 48, m[1] + 62], hand: 'clasp', span: 1.2, front: true } });
  R.put(); C.raw('<ellipse cx="772" cy="516" rx="96" ry="11" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  PV.halo(C, [768, 440], 150, 0.5, '#f0e8d8');
  A.glassVessel(C, base, 4, prof, { tint: '#dfe8e8', far: '#3c4a4c', rimDark: '#1c2628', lite: '#ffffff', w: 4, inside: (C2, L) => { const r = PV.rng11(6); C2.raw('<rect x="-100" y="-30" width="200" height="60" fill="#9ab4c0" opacity="0.8"/>'); for (let i = 0; i < 46; i++) { const t = r(), y = -8 - t * 170, w = 78 * (1 - t * 0.75); C2.raw(`<ellipse cx="${f((r() - 0.5) * 2 * w * 0.8)}" cy="${f(y)}" rx="${f(14 + (1 - t) * 26)}" ry="${f(10 + (1 - t) * 16)}" fill="${r() < 0.7 ? '#f4f8fa' : '#b4c8d2'}" opacity="${f(0.25 + r() * 0.3)}" filter="url(#soft)"/>`); }
    for (const [x, y, q] of [[-40, -40, 22], [10, -58, 28], [44, -34, 18], [-14, -92, 20], [20, -108, 14]]) C2.raw(`<path d="M${x - q},${y}a${q},${q * 0.8} 0 1 1 ${q * 1.7},${q * 0.35}" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.6" stroke-linecap="round" filter="url(#soft)"/>`); } });
  // the jet from the spout into its mouth, and what escapes round it
  PV.steamJet(C, [[752, 304], [722, 282], [694, 240], [700, 196]], 8, 26, { op: 0.42, seed: 9 }); PV.steamJet(C, [[782, 304], [806, 276], [822, 226]], 7, 22, { op: 0.34, seed: 12 });
  R.put({ arms: 'f' });
  return C.svg();
};
