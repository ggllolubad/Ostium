'use strict';
// Brine Splash (repair 2026-12-21). A grey shore. He has filled a wooden bucket from the sea and, turning from the hips with both hands on it,
// slings the lot -> a broad sheet of brine with a torn edge slaps the big foe full in the breast and breaks to spray that wets the two beside it.
// Salt crusted white on the bucket's staves. (Water to the target and its neighbours.)
// Drawn left to right; he is near us at the right, facing left. Layers: sea, sand -> the two neighbours -> big foe -> sheet -> him, bucket, fists.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_brine_splash', { land: [420, 240] }), L = [560, 60], lit = '#dceae4', r = PV.rng11(6);
  PV.shore(C, { seed: 14, sky: ['#33464e', '#a8bcb8'], sea: ['#4e7c84', '#1e3a40'] });
  const N1 = { spine: [[96, 566], [92, 490], [92, 408], [80, 346], [64, 318]], k: 0.64, face: 1, head: -8, L, lit, eyes: 'wide', seed: 4, glow: 0.24, near: { el: [128, 384], wr: [128, 306], hand: 'open', sh: [92, 376] }, far: { el: [40, 420], wr: [30, 480], hand: 'open', sh: [70, 376] } };
  const N2 = { spine: [[500, 880], [510, 780], [514, 680], [506, 600], [490, 562]], k: 0.92, face: 1, head: 34, L, lit, eyes: 'shut', seed: 9, glow: 0.24, shadow: false };
  PV.cloak(C, N1);
  const F = { spine: [[290, 616], [294, 500], [286, 396], [260, 306], [232, 264]], k: 1.0, face: 1, head: -12, L, lit, eyes: 'wide', seed: 17, glow: 0.26 }, MF = PV.cloak(C, F); A5.foeArm(C, MF, [300, 344], [374, 286], [384, 176], 1.0, {}); PV.cloak(C, F); A5.foeArm(C, MF, [254, 368], [204, 466], [166, 546], 1.0, { flip: true });
  const hit = [336, 404];
  const bucketMouth = () => { const a = -98 / 57.2958; return (u, v) => { const x = 62 * u, y = -56 - 21 * v; return [bk[0] + x * Math.cos(a) - y * Math.sin(a), bk[1] + x * Math.sin(a) + y * Math.cos(a)]; }; };   // u along the mouth (-1 its lower lip), v toward its far side
  // him: feet planted wide, hips round, both arms flung after the bucket
  const o = { at: [838, 404], scale: 0.98, mirror: true, hide: ['apron'] }, bk = [640, 282], R = M4.man(C, { torso: 22, head: -4, thigh_f: -44, shin_f: 26, thigh_n: 26, shin_n: 14 }, o, { n: { to: [bk[0] + 48, bk[1] + 30], hand: 'clasp', span: 1.5, turn: 0 }, f: { to: [bk[0] + 18, bk[1] - 50], hand: 'clasp', span: 1.3, front: true, turn: 20 }, both: C2 => bucket(C2) });
  for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] - 10)}" cy="${f(Math.min(604, e[1] + 14))}" rx="58" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  const bucket = C => {
  C.g(`translate(${bk[0]},${bk[1]}) rotate(-98)`, C2 => { const v = A.lathe(C2, [0, 66], [[0, 42], [60, 52], [122, 62]], { e: 0.34, col: '#7a6448', dark: '#1e150c', lite: '#dcc8a0', lx: 1, top: 'open', inside: '#16262a', w: 4 }), rr = PV.rng11(3); for (const u of [-0.78, -0.5, -0.18, 0.16, 0.48, 0.78]) C2.raw(`<path d="M${v.at(2, u).map(f)}L${v.at(118, u).map(f)}" stroke="#1a0f06" stroke-width="2.6" opacity="0.7"/>`); for (const h of [20, 90]) C2.raw(`<path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#14120f" stroke-width="15" fill="none"/><path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#7a5c44" stroke-width="10" fill="none"/>`);
    // salt: a white crust along the rim and the hoops, thinning to grains
    for (let i = 0; i < 260; i++) { const h = rr() < 0.55 ? 104 + rr() * 16 : [28, 98][Math.floor(rr() * 2)] + rr() * 12, q = v.at(h, -0.95 + rr() * 1.9); C2.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(0.7 + rr() * rr() * 3)}" ry="${f(0.6 + rr() * 1.3)}" fill="#f4f8f4" opacity="${f(0.5 + rr() * 0.45)}"/>`); } });
  };
  // the sheet of brine: out of the bucket's mouth, opening as it goes, flat on the breast
  const WC = { body: '#7fb0bc', lite: '#f2fdfd', deep: '#204a58' }, fl = (a, b, sd, len = 40, ex = {}) => A.flung(C, a, b, Object.assign({ seed: sd, len, drops: 60, op: 0.9, streaks: 7, slits: 1, ew: 2.6 }, WC, ex));
  // it stands in the dark mouth, comes up over the lower lip and leaves from there
  const MO = bucketMouth(), mid = MO(0, 0.1), lowL = MO(-0.98, 0.1), up = MO(0.42, 0.35);
  // it breaks on the breast: a torn fan back over the shoulder, a short one down, the rest running off the robe, which stays whole and dark behind it
  fl([[hit[0] + 70, hit[1] - 122], [340, 288], [284, 282], [220, 300]], [[hit[0] + 66, hit[1] - 40], [330, 356], [280, 336], [226, 344]], 12, 44); fl([[hit[0] + 40, hit[1] - 60], [346, 392], [316, 424]], [[hit[0] + 74, hit[1] - 34], [380, 414], [350, 462]], 15, 34);
  A.foamEdge(C, [[hit[0] + 62, hit[1] - 128], [hit[0] + 34, hit[1] - 90], [hit[0] + 28, hit[1] - 48], [hit[0] + 50, hit[1] - 14]], [3, 12, 15, 4], { seed: 6, n: 110, spread: 30 });
  for (const [x, y, L2, w0] of [[300, 440, 110, 3.4], [326, 462, 76, 2.8], [264, 360, 96, 3], [350, 470, 90, 3.2], [286, 380, 60, 2.4]]) A.runTo(C, [[x, y], [x + 3, y + L2 * 0.5], [x + 1, y + L2]], 2.4, w0, { col: '#6e9ca6', rim: '#16333c', lite: '#e8f8fa', lw: 1.4, seed: x });
  A.gobs(C, [[190, 300, 9, 3.3, 1.5], [146, 330, 6, 3, 1.5], [230, 262, 6, 3.6, 1.4], [120, 396, 8, 2.6, 1.4], [450, 420, 7, 0.7, 1.4], [480, 460, 8, 0.8, 1.4], [440, 200, 6, -2.6, 1.4], [510, 190, 5, -2.4, 1.4], [420, 470, 5, 1.1, 1.4]], WC); PV.cloak(C, N2);
  R.put();
  // spray to either side, on to the neighbours
  for (const [a, b, h, n] of [[[300, 330], [128, 372], 70, 16], [[380, 350], [520, 470], 60, 14], [[300, 480], [150, 470], 30, 9], [[366, 450], [500, 500], 40, 14]]) { for (let i = 0; i < n; i++) { const t = 0.34 + 0.66 * r(), p = [a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 26, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * h + (r() - 0.5) * 34]; PV.bead(C, p, 3 + r() * 6 * (1 - t * 0.4), [b[0] - a[0], (b[1] - a[1]) + (t - 0.4) * 160]); } }
  { const id = 'bm' + C.id_(), el = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.2832; return MO(Math.cos(a) * 0.93, Math.sin(a) * 0.88); }); C.def(`<clipPath id="${id}"><path d="${A5.PL(el)}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><path d="${smooth([MO(-1.2, -1.2), MO(-1.2, 1.2), MO(0.1, 1.1), MO(0.42, 0.4), MO(0.34, -0.4), MO(0.05, -1.1)], true, 0.7)}" fill="${WC.body}" stroke="${WC.deep}" stroke-width="3"/><path d="M${MO(0.3, -0.3).map(f)}Q${MO(-0.1, 0.4).map(f)} ${MO(-0.6, 0.5).map(f)}" stroke="#f2fdfd" stroke-width="4" fill="none" opacity="0.8"/></g>`); }
  fl([up, [bk[0] - 104, bk[1] - 30], [500, 226], [408, 268]], [[lowL[0] + 4, lowL[1] + 6], [lowL[0] - 46, lowL[1] + 26], [512, 356], [420, 380]], 7, 60);
  A.foamEdge(C, [MO(0.36, 0.6), [bk[0] - 104, bk[1] - 32], [500, 224], [414, 262]], [2, 7, 12, 5], { seed: 5, n: 70, spread: 18 });
  A.gobs(C, [[lowL[0] - 6, lowL[1] + 44, 6, 1.4, 1.6], [lowL[0] + 6, lowL[1] + 76, 4.4, 1.5, 1.6], [lowL[0] - 34, lowL[1] + 66, 5, 1.7, 1.5]], WC);
  return C.svg();
};
