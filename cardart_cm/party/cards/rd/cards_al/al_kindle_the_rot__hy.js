'use strict';
// Brimstone (repair 2026-12-21). A village lane at night. He has the foe by the shoulder and grinds a great crusted lump of brimstone into it
// -> at the contact it burns low and sulphur-blue, and the blue fire runs down through the green rot in the cloth -> where it eats in it turns
// orange. The foe wrenches itself away, one hand on his wrist's side, the other flung out.
// Layers: lane -> him -> foe -> rot, char, fire (on the cloth) -> lump -> his fist over it.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f } = K;
const BLUE = ['#1c2c8a', '#3a6ae0', '#9cc8ff', '#f0f8ff'];
module.exports = () => {
  const C = hy.card('al_kindle_the_rot', { land: [560, 300] }), L = [560, 250];
  PV.village(C, { gy: 440, seed: 9, gap: [470, 640], lit: 0.45, moon: null }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#06080e" opacity="0.4"/>');
  const F = { spine: [[812, 660], [806, 540], [792, 420], [806, 306], [836, 246]], k: 1.16, face: -1, head: 4, L, lit: '#a8c4ff', eyes: 'wide', seed: 8, glow: 0.3, near: { el: [694, 482], wr: [612, 474], hand: 'open', sh: [770, 392] }, far: { el: [986, 330], wr: [1052, 218], hand: 'open', sh: [880, 330] } }, M = PV.cloakAt(C, F);
  const hit = [684, 306], o = { at: [292, 520], scale: 1.42, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 24, head: -14, thigh_n: 10, thigh_f: -26 }, o, { n: [hit[0] - 70, hit[1] - 4], f: [480, 500] });
   PV.halo(C, hit, 300, 0.5, '#4a78e0'); K.lit(C, () => R.draw());
  PV.cloak(C, F);
  // the rot in the cloth, and the fire running along it
  const run = [[716, 330], [742, 392], [776, 446], [764, 516], [812, 566]];
  A.clipTo(C, M.outline, () => { A.rotPatch(C, [[724, 350, 44], [764, 400, 38], [740, 446, 34], [796, 470, 40], [758, 520, 42], [830, 540, 46], [868, 480, 30], [800, 596, 40], [880, 590, 30]], { seed: 3 }); for (const [x, y, w] of [[716, 346, 46], [752, 420, 40], [770, 500, 44], [816, 570, 50]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.8}" fill="#050304" opacity="0.7" filter="url(#soft)"/>`); });
  const V = ['#3a2c80', '#8a5aa8', '#ffc08a', '#fff3e0'], O = ['#a8561a', '#e2872c', '#ffd27a', '#fff3cc']; PV.halo(C, [712, 340], 150, 0.8, '#4a7cf0'); PV.halo(C, [800, 560], 160, 0.6, '#ff8a30');
  A.fireAlong(C, [[704, 340], [742, 392], [752, 452], [784, 510], [812, 566], [826, 620]], 170, 46, 30, { seed: 6, lean: 12, cols: [BLUE, BLUE, BLUE, V, O, O], grow: 1.1 });
  // the lump: big, crusted, its struck face burning; then his fist round its back
  A.sulphur(C, [hit[0] - 10, hit[1] - 2], 74, 12); { const r = PV.rng11(8); for (let i = 0; i < 16; i++) C.raw(`<circle cx="${f(hit[0] - 40 + r() * 70)}" cy="${f(hit[1] + 66 + r() * 130)}" r="${f(1.6 + r() * 4)}" fill="${r() < 0.6 ? '#d8b83a' : '#8a6a18'}" stroke="#1a1206" stroke-width="1.4"/>`); }; PV.flames(C, [[8, -2, -68, 60, 20], [22, 16, -40, 46, 18], [14, 34, -20, 40, 15], [-4, -34, -86, 44, 16], [30, 40, 12, 34, 13]].map(([x, y, a, l, w], i) => ({ b: [hit[0] + x, hit[1] + y], a, L: l, w, s: 8, ph: i })), { cols: BLUE, glow: 0.4 });
  R.top(['hand_n']);
  for (const [x, y, z, u] of [[640, 250, 3, [-1, -1]], [668, 214, 3.4, [-0.3, -1]], [740, 236, 3, [0.6, -1]], [620, 386, 2.6, [-1, 0.6]]]) C.raw(`<circle cx="${x}" cy="${y}" r="${z}" fill="#dcecff"/><path d="M${x},${y}l${-u[0] * 16},${-u[1] * 16}" stroke="#6a9cf0" stroke-width="2" opacity="0.7"/>`);
  return C.svg();
};
