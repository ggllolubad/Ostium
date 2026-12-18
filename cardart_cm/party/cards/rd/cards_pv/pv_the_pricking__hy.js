'use strict';
// The Pricking. OBJECT (still life, extreme close): a needle straight down onto a scrap of vellum.
// Chain: a scrap of pale, skin-coloured vellum lies on the dark, seen three-quarter from above (near edge wide, far edge
// narrow), its corners curling up, its shadow under it -> on it a dark witch-mark, a mole-like blotch -> the pricker's
// long needle comes down out of the frame top from a turned bone handle (cropped), its steel lit along one edge, its
// point just in the mark -> a bead of blood swelling at the point, a highlight on it; the needle's thin shadow on the
// vellum. No figure (Pricker's Needle is the action card).
// Layers: shadow -> vellum + curls -> pores -> mark -> needle shadow -> needle -> handle -> blood bead.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_the_pricking', { land: [380, 200] });
  P.inkDefs(C);
  C.def(`<filter id="psoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>`);
  let z = 7; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  // the vellum: far edge narrow at y 360, near edge wide at y 560; two corners curl up
  const fl = [250, 300], fr = [890, 288], nr = [1070, 600], nl = [60, 616];
  const V = (u, v) => { const t = A.lerp2(fl, fr, u), b = A.lerp2(nl, nr, u); return A.lerp2(t, b, v); };
  const edge = []; for (let i = 0; i <= 12; i++) edge.push(V(i / 12, 0)); for (let i = 0; i <= 10; i++) edge.push(V(1, i / 10)); for (let i = 12; i >= 0; i--) edge.push(V(i / 12, 1)); for (let i = 10; i >= 0; i--) edge.push(V(0, i / 10));
  const ed = edge.map(p => [p[0] + (rnd() - 0.5) * 4, p[1] + (rnd() - 0.5) * 3]);
  C.raw(`<path d="${K.smooth(ed, true, 0.4)}" fill="#000" opacity="0.5" transform="translate(16,18)" filter="url(#psoft)"/>`);
  const gid = 'vg' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2dcc4"/><stop offset="0.6" stop-color="#e0c2a2"/><stop offset="1" stop-color="#b8967a"/></linearGradient>`);
  C.raw(`<path d="${K.smooth(ed, true, 0.4)}" fill="url(#${gid})" stroke="${INK}" stroke-width="3"/>`);
  // pores and faint veins of the skin
  for (let i = 0; i < 70; i++) { const p = V(0.05 + rnd() * 0.9, 0.08 + rnd() * 0.84); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.8 + rnd() * 1.4)}" fill="#8a6a54" opacity="0.4"/>`); }
  for (let i = 0; i < 4; i++) { const p = V(0.1 + rnd() * 0.8, 0.2 + rnd() * 0.6); C.raw(`<path d="M${f(p[0])},${f(p[1])}q${f(30 + rnd() * 40)},${f(-6 + rnd() * 12)} ${f(70 + rnd() * 50)},${f(-4 + rnd() * 10)}" stroke="#c89a8a" stroke-width="1.2" fill="none" opacity="0.6"/>`); }
  // the curled corners: the near-left and far-right lift and roll, their undersides darker
  for (const [p0, p1] of [[V(0, 0.82), V(0.14, 1)]]) { const AL2 = AL; AL2.tube(C, [p0, A.lerp2(p0, p1, 0.5), p1], 16, 10, { col: '#d8b898', dark: '#7a5a44', lite: '#f8e8d4', spec: '#ffffff', lx: -1, w: 2.4 }); }   // corners curled into rolled lips
  // the far-right corner curls up a little: a soft shaded roll along it, no lifted flap
  { const c0 = V(0.88, 0), c1 = V(1, 0.14); C.raw(`<path d="M${f(c0[0])},${f(c0[1])}Q${f((c0[0] + c1[0]) / 2 + 14)},${f((c0[1] + c1[1]) / 2 - 14)} ${f(c1[0])},${f(c1[1])}" stroke="#8a6a52" stroke-width="12" fill="none" opacity="0.55" filter="url(#psoft)"/><path d="M${f(c0[0])},${f(c0[1])}Q${f((c0[0] + c1[0]) / 2 + 10)},${f((c0[1] + c1[1]) / 2 - 10)} ${f(c1[0])},${f(c1[1])}" stroke="#fbeedc" stroke-width="2.4" fill="none" opacity="0.8"/>`); }
  // the witch-mark: a dark irregular blotch with a darker heart
  const mk = V(0.5, 0.5), blot = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, r = 40 + rnd() * 16; return [mk[0] + Math.cos(a) * r * 1.3, mk[1] + Math.sin(a) * r * 0.55]; });
  C.raw(`<path d="${K.smooth(blot, true, 0.6)}" fill="#6a3a24" opacity="0.85"/><ellipse cx="${f(mk[0] + 4)}" cy="${f(mk[1] + 1)}" rx="28" ry="12" fill="#3a1a10" opacity="0.8"/>`);
  // ---- the needle: its shadow on the vellum first (light from upper left: the shadow runs off to the right and back)
  const tip = [mk[0] + 2, mk[1] - 2], topP = [tip[0] - 22, 120];
  C.raw(`<path d="M${f(tip[0])},${f(tip[1])}L${f(tip[0] + 260)},${f(tip[1] - 64)}" stroke="#4a2a1a" stroke-width="4" opacity="0.35" filter="url(#rsoft)"/>`);
  C.def(`<filter id="rsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>`);
  { const d = [tip[0] - topP[0], tip[1] - topP[1]], l = Math.hypot(d[0], d[1]), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], Q = (a, w) => [topP[0] + u[0] * a + n[0] * w, topP[1] + u[1] * a + n[1] * w];
    C.raw(`<path d="M${[Q(0, -7), Q(l * 0.8, -4.5), Q(l, 0), Q(l * 0.8, 4.5), Q(0, 7)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#7a8088" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${f(Q(4, -3)[0])},${f(Q(4, -3)[1])}L${f(Q(l * 0.92, -1)[0])},${f(Q(l * 0.92, -1)[1])}" stroke="#f0f4f6" stroke-width="2" opacity="0.9"/>`); }
  // the turned bone handle, cropped by the frame top
  AL.lathe(C, [topP[0], topP[1] + 4], [[0, 8], [8, 14], [20, 22], [34, 18], [50, 28], [76, 30], [96, 24], [112, 30], [150, 32], [200, 32]], { e: 0.25, col: '#e4d8bc', dark: '#7a6a50', lite: '#fffaf0', spec: '#ffffff', w: 2.6 });
  // the bead of blood at the point, and a tiny one on the vellum beside it
  C.raw(`<circle cx="${f(tip[0] + 1)}" cy="${f(tip[1] + 2)}" r="7.5" fill="#8a120c" stroke="#3a0604" stroke-width="1.6"/><circle cx="${f(tip[0] - 2)}" cy="${f(tip[1] - 1)}" r="2.4" fill="#ffffff" opacity="0.9"/>`);
  P.bloodDrop(C, [tip[0] + 18, tip[1] + 6], 3.4);
  return C.svg();
};
