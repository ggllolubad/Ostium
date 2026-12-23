'use strict';
// Brimstone (repair 2026-12-21). A village lane at night. He has the foe by the shoulder and grinds a great crusted lump of brimstone into it
// -> at the contact it burns low and sulphur-blue, and the blue fire runs down through the green rot in the cloth -> where it eats in it turns
// orange. The foe wrenches itself away, one hand on his wrist's side, the other flung out.
// Layers: lane -> him -> foe -> rot, char, fire (on the cloth) -> lump -> his fist over it.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), A7 = require('../parts_al7'), { hy, f } = K;
const BLUE = ['#1c2c8a', '#3a6ae0', '#9cc8ff', '#f0f8ff'];
module.exports = () => {
  const C = hy.card('al_kindle_the_rot', { land: [560, 300] }), L = [560, 250];
  PV.village(C, { gy: 440, seed: 9, gap: [470, 640], lit: 1, moon: null }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#06080e" opacity="0.16"/>'); PV.halo(C, [850, 330], 420, 0.6, '#d8a868'); PV.halo(C, [800, 460], 340, 0.5, '#a8b0c0'); PV.steamJet(C, [[1160, 420], [960, 400], [780, 410], [600, 440]], 90, 50, { op: 0.42, seed: 5, col: '#c8b898', cool: '#8a90a0', hot: '#e8d0a0' });
  const F = { spine: [[806, 680], [796, 560], [778, 440], [790, 330], [824, 264]], w: [104, 98, 94, 94, 50], k: 1.18, face: -1, head: 4, L, lit: '#a8c4ff', eyes: 'wide', seed: 8, glow: 0.2, nearTop: true }, M = PV.cloakAt(C, F);
  const hit = [684, 306], o = { at: [292, 520], scale: 1.42, hide: ['flask', 'apron'] }, R = M4.man(C, { torso: 24, head: -14, thigh_n: 10, thigh_f: -26 }, { ...o, fore: [1, 1.3], lit: { dx: 7, dy: 3, rim: '#c4d8ff' } }, { n: { to: [hit[0] - 62, hit[1] + 14], hand: 'clasp', span: 1.5 }, f: { to: [430, 516], hand: 'none' } });
   PV.halo(C, hit, 300, 0.5, '#4a78e0'); R.put();
  { const M0 = PV.cloak(C, F); A5.foeArm(C, M0, [876, 350], [966, 372], [1024, 250], 1.18, { hand: 'open' }); const M1 = PV.cloak(C, F); A5.foeArm(C, M1, [752, 404], [676, 498], [588, 442], 1.18, { hand: 'open', flip: true }); }
  // the rot in the cloth, and the fire running along it
  const run = [[716, 330], [742, 392], [776, 446], [764, 516], [812, 566]];
  A.clipTo(C, M.outline, () => { A.rotPatch(C, [[724, 350, 44], [764, 400, 38], [740, 446, 34], [796, 470, 40], [758, 520, 42], [830, 540, 46], [868, 480, 30], [800, 596, 40], [880, 590, 30]], { seed: 3 }); for (const [x, y, w] of [[716, 346, 46], [752, 420, 40], [770, 500, 44], [816, 570, 50]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.8}" fill="#050304" opacity="0.7" filter="url(#soft)"/>`); });
  // burning sulphur: low, soft, blue all through; a creeping skirt of small round flames along the rot, a taller one here and there
  PV.halo(C, [730, 380], 190, 0.75, '#4a7cf0'); PV.halo(C, [800, 560], 180, 0.6, '#4a7cf0');
  { const r = PV.rng11(6), T = (x, y, a, l, w, b, s) => A2.tongue([x, y], a, l, w, b, s), row = (a, b, h, n, sd) => { const S = [A.ribD([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9], b], [4, 13, 5], 30, 0.35, sd)]; for (let i = 0; i < n; i++) { const t = (i + 0.3 + r() * 0.4) / n; S.push(T(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 4, -92 + (t - 0.5) * 26 + (r() - 0.5) * 26, h * (0.45 + Math.sin(t * 3.1) * 0.4 + r() * 0.35), 10 + r() * 7, (r() - 0.5) * 50, sd + i)); } return S; };
    for (const [a, b, h, n, sd] of [[[704, 396], [806, 424], 62, 7, 3], [[752, 494], [874, 478], 74, 8, 15], [[700, 604], [858, 590], 96, 10, 31]]) A7.blueFire(C, row(a, b, h, n, sd), { seed: sd, at: [(a[0] + b[0]) / 2, a[1] - 10], R: 120, k: 0.55, warp: 15, r: [4, 9, 16], eat: 0.35 }); }
  // the lump: big, crusted, its struck face burning; then his fist round its back
  A.sulphur(C, [hit[0] - 10, hit[1] - 2], 74, 12); { const r = PV.rng11(8); for (let i = 0; i < 16; i++) C.raw(`<circle cx="${f(hit[0] - 40 + r() * 70)}" cy="${f(hit[1] + 66 + r() * 130)}" r="${f(1.6 + r() * 4)}" fill="${r() < 0.6 ? '#e0d898' : '#9a9458'}" stroke="#1a1206" stroke-width="1.4"/>`); };
  { const T = (x, y, a, l, w, b, s) => A2.tongue([hit[0] + x, hit[1] + y], a, l, w, b, s); A7.blueFire(C, [A.ribD([[hit[0] + 18, hit[1] - 54], [hit[0] + 46, hit[1] - 14], [hit[0] + 44, hit[1] + 34], [hit[0] + 20, hit[1] + 58]], [6, 12, 12, 6], 30, 0.3, 4), T(4, -50, -96, 54, 12, 20, 3), T(28, -40, -80, 72, 14, -24, 5), T(46, -14, -70, 62, 13, 22, 7), T(50, 16, -62, 54, 12, -20, 9), T(38, 44, -50, 44, 11, 20, 11)], { seed: 9, warp: 12, r: [4, 9, 16], eat: 0.1, k: 0 }); }
  R.put({ arms: 'n' });
  for (const [x, y, z, u] of [[640, 250, 3, [-1, -1]], [668, 214, 3.4, [-0.3, -1]], [740, 236, 3, [0.6, -1]], [620, 386, 2.6, [-1, 0.6]]]) C.raw(`<circle cx="${x}" cy="${y}" r="${z}" fill="#dcecff"/><path d="M${x},${y}l${-u[0] * 16},${-u[1] * 16}" stroke="#6a9cf0" stroke-width="2" opacity="0.7"/>`);
  return C.svg();
};
