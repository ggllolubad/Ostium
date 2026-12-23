'use strict';
// Lash Scars (new picture, 2026-12-22, approved by the owner). A barrack room at evening, one low window at the left with the sun in it. His back plate hangs empty on its stand, its back to us; the light comes flat along the steel -> and finds every old lash mark scored across it: nine long shallow furrows, the oldest
// brown with rust, one or two with a lip still standing. His helm is on the bench beside it, his door leans behind. Anchor: the longest score across the lit shoulder blade. Layers: room, window, bunks -> door -> bench, helm -> stand -> plate -> scores -> straps.
const K = require('../r2kit'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), PV = require('../parts_pv'), Z = require('../parts_bw7'), B5 = require('../parts_bw5'), Z8 = require('../parts_bw8'), Q4 = require('../parts_fix4'), { hy, f } = K, { line, body } = Z;
module.exports = () => {
  const C = hy.card('bw_scourged_back', { land: [430, 250] }), c = E3.cam(C, { v: [560, 220], H: 1.5, F: 520, L: [-2.2, 1.0, 2.4], R: 6.4, warm: '#ffc478', cold: '#120e12', amb: 0.2 }), xl = -3.2, xr = 3.2, zb = 3.6, h = 2.9; A2.BG(C);
  c.tiled([xl, 0, zb], [xr - xl, 0, 0], [0, h, 0], 9, 9, '#a08c74', { seed: 5, vary: 0.12 }); c.tiled([xl, 0, 0.7], [xr - xl, 0, 0], [0, 0, zb - 0.7], 14, 1, '#7a5638', { brick: false, seed: 8, w: 3 }); c.tiled([xl, 0, 0.7], [0, 0, zb - 0.7], [0, h, 0], 6, 9, '#7e705c', { seed: 6, vary: 0.12 }); c.tiled([xr, 0, 0.7], [0, 0, zb - 0.7], [0, h, 0], 6, 9, '#7e705c', { seed: 7, vary: 0.12 }); c.tiled([xl, h, 0.7], [xr - xl, 0, 0], [0, 0, zb - 0.7], 1, 9, '#5a4430', { brick: false, seed: 9, w: 3 }); for (const x of [-2.4, -0.6, 1.2]) c.box(x - 0.1, x + 0.1, h - 0.22, h, 1, zb, '#6a4a30', { w: 3 });
  // the window: low, its sill at a man's knee, the sun just in it
  { const q = g => c.pt([[-2.95 - g, 0.62 - g, zb - 0.02], [-1.95 + g, 0.62 - g, zb - 0.02], [-1.95 + g, 1.52 + g, zb - 0.02], [-2.95 - g, 1.52 + g, zb - 0.02]]), a = q(0); C.raw(`<path d="${Z.PL(q(0.12))}" fill="#c0a27c" stroke="#0e0a08" stroke-width="5"/><path d="${Z.PL(a)}" fill="${Q4.lin(C, [[0, '#d8845c'], [0.5, '#ffb45c'], [1, '#fff0b8']], [0, a[3][1], 0, a[0][1]])}" stroke="#0e0a08" stroke-width="5"/>`); for (let i = 1; i < 4; i++) line(C, [Z.L2(a[0], a[1], i / 4), Z.L2(a[3], a[2], i / 4)], 3.4, '#2c1c12'); for (let i = 1; i < 4; i++) line(C, [Z.L2(a[0], a[3], i / 4), Z.L2(a[1], a[2], i / 4)], 3.4, '#2c1c12'); PV.halo(C, Z.L2(a[0], a[2], 0.5), 280, 0.85, '#ffb860'); C.raw(`<path d="${Z.PL([a[3], a[2], [760, 330], [740, 640], [260, 640]])}" fill="#ffc878" opacity="0.13" ${Z.SOFT}/>`); }
  // two bunks along the back wall, made up
  { const z0 = 2.7, z1 = 3.5; for (const y of [0.5, 1.45]) { c.box(0.5, 2.3, y, y + 0.1, z0, z1, '#7a5638', { w: 3 }); c.box(0.56, 2.24, y + 0.1, y + 0.24, z0 + 0.04, z1, '#a8987c', { w: 3 }); c.box(0.56, 1.0, y + 0.24, y + 0.36, z0 + 0.1, z1 - 0.1, '#c8bca0', { w: 3 }); c.box(1.3, 2.28, y + 0.22, y + 0.3, z0 - 0.02, z1, '#6a3a30', { w: 3 }); } for (const x of [0.46, 2.26]) c.box(x, x + 0.1, 0, 2.1, z0 - 0.05, z0 + 0.05, '#6a4a30', { w: 3 }); }
  // his door, leaning on the wall behind the bench
  C.raw(`<path d="M868,560L1110,548L1130,590L880,600Z" fill="#000" opacity="0.6" ${Z.SOFT}/>`);
  B5.hisDoor(C, [[884, 96], [1076, 78], [1100, 552], [868, 576]], { edge: 'l', th: [-20, 5], kn: 'l', lx: -1, seed: 6 });
  // the bench, his helm on it, face to us
  { const wd = { base: '#7a5638', dark: '#1a0e08', lite: '#b48a5c', edge: '#ffd8a0' }; C.raw(`<ellipse cx="850" cy="604" rx="200" ry="14" fill="#000" opacity="0.6" ${Z.SOFT}/>`); for (const x of [724, 980]) PV.fbar(C, [[x, 486], [x + 1, 540], [x + 2, 604]], 26, { pal: wd, t: 7, grain: 5, seed: x }); PV.fbar(C, [[680, 480], [850, 478], [1030, 481]], 34, { pal: wd, t: 11, grain: 11, seed: 5 }); C.raw(`<ellipse cx="872" cy="468" rx="86" ry="10" fill="#000" opacity="0.7" ${Z.SOFT}/>`);
    const bl = PV.bleed; PV.bleed = () => {}; C.raw('<g transform="translate(858,390) scale(-0.42,0.42)">'); Z8.greatHelm3(C, [0, 0], 1.32, { turn: 24 }); C.raw('</g>'); PV.bleed = bl; }
  // the stand: a cross of two beams for a foot, a post, four braces, a yoke at the shoulders
  const p = [424, 292], wd = { base: '#8a6442', dark: '#1e110a', lite: '#c0966a', edge: '#ffd8a0' }, bar = (q, w, t = 6, s = 4) => PV.fbar(C, q, w, { pal: wd, t, grain: 5, seed: s });
  C.raw(`<ellipse cx="${p[0] + 24}" cy="596" rx="220" ry="18" fill="#000" opacity="0.7" ${Z.SOFT}/>`);
  bar([[p[0] - 176, 566], [p[0], 563], [p[0] + 184, 567]], 28, 10, 5); for (const s of [-1, 1]) bar([[p[0] + s * 96, 556], [p[0] + s * 54, 526], [p[0] + s * 8, 494]], 15, 4, 7);
  bar([[p[0] + 10, 32], [p[0] + 8, 300], [p[0] + 2, 566]], 28, 8, 6);
  // the other beam of the foot comes straight at us
  { const q = [[p[0] - 12, 552], [p[0] + 20, 552], [p[0] + 26, 582], [p[0] - 22, 582]]; body(C, Z.PL(q), { col: '#a07a50', dark: '#24140a', lite: '#ffe0b0', w: 5, r: 6 }); body(C, Z.PL([q[3], q[2], [q[2][0], 604], [q[3][0], 604]]), { col: '#6e4c30', dark: '#1a0d06', lite: '#ffd8a0', w: 5, r: 7 }); for (const [x, R] of [[2, 4], [2, 8]]) C.raw(`<ellipse cx="${p[0] + x}" cy="593" rx="${R * 1.5}" ry="${R}" fill="none" stroke="#2c1a0e" stroke-width="1.6"/>`); }
  body(C, Z.PL([[p[0] - 8, 32], [p[0] + 28, 32], [p[0] + 34, 48], [p[0] - 14, 48]]), { col: '#a07a50', dark: '#24140a', lite: '#ffe0b0', w: 5, r: 6 }); body(C, K.smooth([[p[0] + 10, 4], [p[0] + 27, 12], [p[0] + 31, 24], [p[0] + 24, 38], [p[0] - 4, 38], [p[0] - 11, 24], [p[0] - 7, 12]], true, 0.8), { col: '#94704a', dark: '#24140a', lite: '#ffe0b0', w: 5, r: 7 });
  bar([[p[0] - 176, 92], [p[0] + 8, 86], [p[0] + 192, 90]], 30, 9, 8);
  const B = Q4.backPlate(C, p, 1.0, {});
  [[[[-0.94, 8], [-0.5, -26], [0, -72], [0.54, -108]], 15, 0.3, [[0.34, 1]]], [[[-0.76, 42], [-0.42, 52], [-0.06, 70], [0.34, 90]], 15, 0.85, []], [[[-0.62, -158], [-0.44, -120], [-0.2, -92]], 12, 0.12, [[0.7, -1]]], [[[0.08, -30], [0.36, -8], [0.8, 2]], 13, 0.1, []], [[[-0.84, 104], [-0.62, 88], [-0.42, 84]], 10, 0.6, []], [[[0.44, 74], [0.7, 58], [0.9, 34]], 11, 0.25, [[0.5, 1]]], [[[0.16, -148], [0.36, -146], [0.6, -154]], 9, 0.75, []], [[[-0.62, 192], [-0.3, 180], [0.06, 186]], 11, 0.95, []], [[[0.5, 176], [0.64, 190], [0.74, 200]], 8, 0.4, []]].forEach(([q, w, rust, burr], i) => Q4.lashMark(C, B, q, w * 1.25, { seed: i * 7 + 3, rust, burr }));
  // shoulder straps: over the yoke and down; the left one with its buckle, the right one mended
  { const a = B.X(-0.5, -196), b = B.X(0.49, -196); for (const q of [a, b]) PV.rivet(C, [q[0], q[1] + 12], 7, '#b0a698');
    Q4.leather(C, [[a[0], a[1] + 2], [a[0] - 3, 72], [a[0] - 14, 66], [a[0] - 34, 78], [a[0] - 44, 126], [a[0] - 42, 182]], 24, { buckle: true });
    Q4.leather(C, [[b[0], b[1] + 2], [b[0] + 4, 70], [b[0] + 16, 64], [b[0] + 34, 76], [b[0] + 44, 136], [b[0] + 40, 200], [b[0] + 46, 254]], 24, { mend: [0.52, 0.72], holes: 3 }); }
  // the side straps at the waist, undone
  { const a = B.X(-0.94, 124), b = B.X(0.9, 124); Q4.leather(C, [a, [a[0] - 20, a[1] + 6], [a[0] - 34, a[1] + 34], [a[0] - 36, a[1] + 84]], 22, { buckle: true }); PV.rivet(C, a, 7, '#b0a698'); Q4.leather(C, [b, [b[0] + 20, b[1] + 6], [b[0] + 34, b[1] + 38], [b[0] + 32, b[1] + 104]], 22, { holes: 4 }); PV.rivet(C, b, 7, '#b0a698'); }
  // motes in the light
  { const r = PV.rng11(9); for (let i = 0; i < 40; i++) C.raw(`<circle cx="${f(180 + r() * 520)}" cy="${f(180 + r() * 330)}" r="${f(1 + r() * 1.6)}" fill="#ffe2a8" opacity="${f(0.25 + r() * 0.4)}"/>`); }
  return C.svg();
};
