'use strict';
// Brine Splash (repair 2026-12-21). A grey shore. He has filled a wooden bucket from the sea and, turning from the hips with both hands on it,
// slings the lot -> a broad sheet of brine with a torn edge slaps the big foe full in the breast and breaks to spray that wets the two beside it.
// Salt crusted white on the bucket's staves. (Water to the target and its neighbours.)
// Drawn left to right; he is near us at the right, facing left. Layers: sea, sand -> the two neighbours -> big foe -> sheet -> him, bucket, fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_brine_splash', { land: [420, 240] }), L = [560, 60], lit = '#dceae4', r = PV.rng11(6);
  PV.shore(C, { seed: 14, sky: ['#33464e', '#a8bcb8'], sea: ['#4e7c84', '#1e3a40'] });
  const N1 = { spine: [[96, 566], [92, 490], [92, 408], [80, 346], [64, 318]], k: 0.64, face: 1, head: -8, L, lit, eyes: 'wide', seed: 4, glow: 0.24, near: { el: [128, 384], wr: [128, 306], hand: 'open', sh: [92, 376] }, far: { el: [40, 420], wr: [30, 480], hand: 'open', sh: [70, 376] } };
  const N2 = { spine: [[500, 880], [510, 780], [514, 680], [506, 600], [490, 562]], k: 0.92, face: 1, head: 34, L, lit, eyes: 'shut', seed: 9, glow: 0.24, near: { el: [610, 580], wr: [606, 480], hand: 'open', sh: [536, 624] }, shadow: false };
  PV.cloak(C, N1);
  const F = { spine: [[290, 616], [294, 500], [286, 396], [260, 306], [232, 264]], k: 1.0, face: 1, head: -12, L, lit, eyes: 'wide', seed: 17, glow: 0.26, near: { el: [214, 480], wr: [172, 560], hand: 'open', sh: [264, 366] }, far: { el: [362, 258], wr: [372, 156], hand: 'open', sh: [292, 340] } }; PV.cloak(C, F);
  const hit = [336, 404];
  // him: feet planted wide, hips round, both arms flung after the bucket
  const o = { at: [838, 404], scale: 0.98, mirror: true, hide: ['flask', 'apron'] }, bk = [640, 282], R = A.fig(C, { torso: 22, head: -4, thigh_f: -44, shin_f: 26, thigh_n: 26, shin_n: 14 }, o, { n: [bk[0] + 50, bk[1] + 34], f: [bk[0] + 26, bk[1] - 46] });
   for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] - 10)}" cy="${f(Math.min(604, e[1] + 14))}" rx="58" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  K.lit(C, () => R.draw());
  // the sheet of brine: out of the bucket's mouth, opening as it goes, flat on the breast
  A.seaSheet(C, [[bk[0] - 46, bk[1] - 10], [540, 262], [440, 312], [hit[0] + 4, hit[1] - 4]], 40, 124, { seed: 7 });
  { const sp = smooth([[-34, -84], [0, -100], [30, -80], [40, -30], [34, 30], [30, 84], [4, 104], [-26, 88], [-44, 40], [-50, -20]].map(o => [hit[0] + o[0], hit[1] + o[1]]), true, 0.9); C.raw(`<path d="${sp}" fill="#86bcc8" opacity="0.72"/>`); }
  A.spurts(C, [[[-22, -70], -128, 210, 58, -0.8], [[-4, -84], -100, 150, 50, -0.6], [[14, -84], -76, 220, 54, 0.4], [[30, -70], -48, 130, 40, 0.8], [[-36, -30], -158, 130, 46, -1], [[-34, 60], 132, 130, 48, -0.6], [[-14, 84], 106, 190, 60, 0], [[12, 88], 88, 150, 52, 0.4], [[28, 70], 66, 120, 40, 0.6]].map(([o, a, l, w, c]) => [[hit[0] + o[0], hit[1] + o[1]], a, l, w, c]), { seed: 5, drops: 6, g0: 0.075 }); A.froth(C, [hit[0] - 8, hit[1] - 66], [hit[0] - 4, hit[1] + 78], 60, 560, { seed: 6 }); PV.cloak(C, N2);
  C.g(`translate(${bk[0]},${bk[1]}) rotate(-80)`, C2 => { const v = A.lathe(C2, [0, 66], [[0, 42], [60, 52], [122, 62]], { e: 0.34, col: '#7a6448', dark: '#1e150c', lite: '#dcc8a0', lx: 1, top: 'open', inside: '#16262a', w: 4 }), rr = PV.rng11(3); for (const u of [-0.78, -0.5, -0.18, 0.16, 0.48, 0.78]) C2.raw(`<path d="M${v.at(2, u).map(f)}L${v.at(118, u).map(f)}" stroke="#1a0f06" stroke-width="2.6" opacity="0.7"/>`); for (const h of [20, 90]) C2.raw(`<path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#14120f" stroke-width="15" fill="none"/><path d="M${v.ring(h).map(p => p.map(f).join(',')).join('L')}" stroke="#7a5c44" stroke-width="10" fill="none"/>`);
    // salt: a white crust along the rim and the hoops, thinning to grains
    for (let i = 0; i < 90; i++) { const h = rr() < 0.55 ? 104 + rr() * 16 : [28, 98][Math.floor(rr() * 2)] + rr() * 12, q = v.at(h, -0.95 + rr() * 1.9); C2.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(1.5 + rr() * 5)}" ry="${f(1.2 + rr() * 3)}" fill="#f4f8f4" opacity="${f(0.5 + rr() * 0.45)}"/>`); } });
  R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  // spray to either side, on to the neighbours
  for (const [a, b, h, n] of [[[300, 330], [128, 372], 70, 16], [[380, 350], [520, 470], 60, 14], [[300, 480], [150, 470], 30, 9], [[366, 450], [500, 500], 40, 14]]) { for (let i = 0; i < n; i++) { const t = r(), p = [a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 26, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * h + (r() - 0.5) * 34]; PV.bead(C, p, 3 + r() * 6 * (1 - t * 0.4), [b[0] - a[0], (b[1] - a[1]) + (t - 0.4) * 160]); } }
    PV.wetRuns(C, [300, 520], [[-46, 74, 8], [-18, 104, 10], [12, 84, 9], [34, 60, 7]], 9);
  return C.svg();
};
