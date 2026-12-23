'use strict';
// Broadhead (repair 2026-12-21). The head is the picture: it has come right through the foe and out toward us, a barbed plate of
// ground steel as wide as the foe's chest at this distance, red along both edges, dripping -> behind it the foe, arched round
// the shaft, bleeding -> far behind, at the left, small, him, the bow still up.
// 3D: a wood at night. He is 15 m back; the foe between; the bolt travels toward us and right, so its shaft thickens and the
// head is much nearer than anything else.
// Layers: wood -> him -> foe -> shaft, blood -> head -> drops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_broadhead', { land: [820, 330] }), s = 0.52, r = A.rng11(12), D = (q, z = true) => 'M' + q.map(p => p.map(f).join(',')).join('L') + (z ? 'Z' : '');
  A.woods(C, { gy: 440, L: [330, 270], seed: 8, near: [[1090, 46]] });
  const o = { at: [150, 326], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { thigh_f: -14, shin_f: 8, thigh_n: 8 }, R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] + 14 * s, hj[1] - 20 * s], deg: 5, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  C.raw('<ellipse cx="160" cy="486" rx="96" ry="10" fill="#000" opacity="0.55" filter="url(#soft)"/>'); A.bowman(C, Q, o, { s, state: 'loosed', cant: 40, span: 1.3 });
  // the foe, arched: hips dragged toward us with the bolt, chest and head thrown back, hands out
  const E = [604, 318], S = [796, 352], T = [1046, 398];
  A.cloak(C, { spine: [[508, 612], [532, 500], [560, 384], [532, 274], [500, 210]], k: 0.86, face: -1, head: -14, L: [300, 240], lit: '#f0c080', seed: 21, eyes: 'wide', glow: 0.3, col0: '#090605', wind: 0.1, far: { el: [430, 240], wr: [380, 160], hand: 'open', flip: true }, near: { el: [452, 414], wr: [522, 384], hand: 'fist' } });
  // where it came out: cloth burst toward us in a few long strips lying back along the shaft; blood pumping under it
  A.pierce(C, E, [0.98, 0.17], 1.75, { runs: [[-6, 78], [8, 122], [20, 50]], lit: '#e8b070', seed: 9 });
  // the shaft, thickening toward us
  { const u = [S[0] - E[0], S[1] - E[1]], l = Math.hypot(...u), n = [-u[1] / l, u[0] / l], a = 9, b = 17, q = (t, k) => { const w = a + (b - a) * t; return [E[0] + u[0] * t + n[0] * w * k, E[1] + u[1] * t + n[1] * w * k]; }, id = 'sf' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(q(0.5, -1)[0])}" y1="${f(q(0.5, -1)[1])}" x2="${f(q(0.5, 1)[0])}" y2="${f(q(0.5, 1)[1])}"><stop offset="0" stop-color="#e2b880"/><stop offset="0.4" stop-color="#a87c4a"/><stop offset="1" stop-color="#4a2e18"/></linearGradient>`);
    C.raw(`<path d="${D([q(0, -1), q(1, -1), q(1, 1), q(0, 1)])}" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`); for (const k of [-0.4, 0.1, 0.5]) C.raw(`<path d="M${q(0.3, k).map(f)}L${q(0.95, k).map(f)}" stroke="#3a2210" stroke-width="1.6" opacity="0.5"/>`);
    // blood carried out along it: a film that thins out toward the head, then runs falling from its underside
    { const g1 = 'fl' + C.id_(), e = q(0.02, 0), e2 = q(0.86, 0); C.def(`<linearGradient id="${g1}" gradientUnits="userSpaceOnUse" x1="${f(e[0])}" y1="${f(e[1])}" x2="${f(e2[0])}" y2="${f(e2[1])}"><stop offset="0" stop-color="#8a130b" stop-opacity="0.96"/><stop offset="0.38" stop-color="#a01a10" stop-opacity="0.85"/><stop offset="0.68" stop-color="#a01a10" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="${D([q(-0.02, -0.95), q(0.86, -0.9), q(0.86, 0.95), q(-0.02, 0.97)])}" fill="url(#${g1})"/><path d="M${q(0.04, 0.62).map(f)}L${q(0.4, 0.66).map(f)}" stroke="#4a0805" stroke-width="7" stroke-linecap="round" opacity="0.45"/><path d="M${q(0.05, -0.5).map(f)}L${q(0.3, -0.5).map(f)}M${q(0.36, -0.52).map(f)}L${q(0.48, -0.52).map(f)}" stroke="#ff9a84" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`); for (let i = 0; i < 9; i++) { const p = q(0.46 + r() * 0.36, (r() - 0.5) * 1.5); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(2 + r() * 4)}" ry="${f(1.4 + r() * 2)}" fill="#96180f" opacity="0.9"/>`); } } for (const [t, L] of [[0.16, 46], [0.38, 84], [0.52, 30]]) A.bleed(C, [q(t, 0.9)[0], q(t, 0.9)[1]], L, 5.6, t * 40); }
  const B = A.broadBlade(C, S, T, 132, { sw: 38, seed: 5 });
  // drips off the barbs and the edge
  const dr = (p, L, w) => A.bleed(C, p, L, w, p[0]); dr([B.barbDn[0] + 3, B.barbDn[1] - 6], 46, 6); dr(B.q(0.2, 0.84), 34, 5); for (const [x, y, k] of [[B.barbDn[0] + 2, B.barbDn[1] + 74, 7], [B.barbDn[0] - 4, B.barbDn[1] + 104, 4.6], [B.q(0.2, 0.84)[0], B.q(0.2, 0.84)[1] + 60, 5.4], [690, 494, 5], [668, 540, 4], [612, 548, 4.4]]) P.bloodDrop(C, [x, y], k);
  { const g1 = A.lerp2(S, T, 0.62); A.halo(C, [g1[0] - 20, g1[1] - 60], 60, 0.35, '#ffffff'); }
  C.raw('<ellipse cx="640" cy="600" rx="120" ry="11" fill="#5a0f0a" opacity="0.85"/><path d="M560,598q70,-8 150,-1" stroke="#e06a54" stroke-width="2" fill="none" opacity="0.6"/>');
  A.log('pv_broadhead', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)}`);
  return C.svg();
};
