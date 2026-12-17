'use strict';
// Knock Off the Scale (exhaust set; Bulwark, clears Weld Burns). Chain: his door stands on its foot beside him, two old
// scrap plates welded across its face, their seams crusted with grey forge scale -> he raps his upright forearm plate
// hard against the door's edge (a knock where they meet) -> the jolt runs through the door and the scale cracks off the
// seams in grey flakes that drop down the face: the old burns knocked away.
// Anchor: the door's own face polygon (rig 'door' drawn alone, polygon 1), measured. The arm was solved in a probe
// (upperarm_n -68, forearm_n -16, hand_n -30) so the forearm stands upright against the face's left edge.
// Layers: glow -> the door (rig door alone) -> its plates and seams -> him (far arm hidden: it does not exist without
// the door; mace hidden) -> the knock -> flakes falling.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D;
module.exports = () => {
  const C = hy.card('bw_knock_off_the_scale', { land: [700, 360] }); P.inkDefs(C); const r = C.r;
  const s = 1.55, oB = { at: [372, 640], scale: s, rot: 0 };
  const B = X.fig(C, 'bulwark', {}, Object.assign({ only: ['door'] }, oB)), face = X.polysOf(B, 'bulwark', ['door'])[1];
  // bilinear point on the face: u across (left->right), v down (top->bottom)
  const [q0, q1, q2, q3] = face, FP = (u, v) => X.lerp(X.lerp(q0, q1, u), X.lerp(q3, q2, u), v);
  const o = { at: [345, 640], scale: s, hide: ['upperarm_f', 'forearm_f', 'hand_f', 'door', 'mace'] };
  const R = X.fig(C, 'bulwark', { torso: 6, head: 4, upperarm_n: -68, forearm_n: -16, hand_n: -30 }, o);
  C.glow(FP(0.5, 0.25)[0], FP(0.5, 0.25)[1], 320, '#e8dcc0', 0.35);
  B.draw();
  // two old patches welded across the face: cooled iron, dull blue-grey, a lumpy weld bead round each edge crusted with scale
  const patches = [[[0.1, 0.075], [0.9, 0.06], [0.92, 0.2], [0.08, 0.215]], [[0.16, 0.33], [0.86, 0.32], [0.9, 0.44], [0.12, 0.45]]];
  const seams = [];
  for (const pq of patches) {
    const pg = pq.map(([u, v]) => FP(u, v)).map((q, i) => [q[0] + (r() - 0.5) * 8, q[1] + (r() - 0.5) * 8]);
    C.raw(`<path d="${D(pg, true)}" fill="#33353b" stroke="#121012" stroke-width="4" stroke-linejoin="round"/>`);
    C.raw(`<path d="${D([pg[0], pg[1], X.lerp(pg[1], pg[2], 0.3), X.lerp(pg[0], pg[3], 0.3)], true)}" fill="#4a4d55" opacity="0.6"/>`);
    // hammer dents and a temper stain: the blue and straw a cooled weld leaves
    const c = X.cen(pg);
    for (const q of pg) { const c2 = X.lerp(c, q, 0.8); C.raw(`<circle cx="${f(c2[0])}" cy="${f(c2[1])}" r="6" fill="#2a2a30" stroke="#0e0c0e" stroke-width="2"/><circle cx="${f(c2[0] - 1.5)}" cy="${f(c2[1] - 1.5)}" r="2" fill="#9a9ca4"/>`); }
    for (const [du, dv] of [[-50, -8], [6, 10], [44, -6]]) C.raw(`<path d="M${f(c[0] + du - 12)},${f(c[1] + dv)} q12,-6 24,0" fill="none" stroke="#24262c" stroke-width="2.4" opacity="0.8"/>`);
    // the weld bead round the edge: a ridged run of grey metal (the rope's lay reads as the bead's ripples)
    const ring = []; for (let i = 0; i < 4; i++) { const a = pg[i], b = pg[(i + 1) % 4]; for (let k = 0; k < 8; k++) ring.push(X.lerp(a, b, k / 8)); } ring.push(ring[0], ring[1]);
    S.rope(C, ring, 11, { col: '#6c6a68', dark: '#242226', lite: '#b4b2ae', res: 7 });
    for (const q of ring) seams.push(q);
  }
  // the scale on the seams: pale grey crust, cracked, some of it lifting
  for (const p of seams) if (r() < 0.6) { const q = [p[0] + (r() - 0.5) * 8, p[1] + (r() - 0.5) * 6]; C.raw(`<path d="${D(CK.blob(r, q, 5 + r() * 4, 6, 0.6, 0.6, r() * 3), true)}" fill="#a4a6aa" stroke="#2a2a2e" stroke-width="1.3"/>`); }
  // him, his forearm plate upright against the door's edge
  R.draw();
  const fa = R.pts('forearm_n'), fx = Math.max(...fa.map(q => q[0])), hitP = [Math.min(fx, q0[0] + 6), X.cen(fa)[1] - 6];
  P.inkDefs(C);
  X.knock(C, hitP, [1, -0.15], 64, { sp: 70, col: '#f2ead6', fleck: '#8a8c92' });
  // the scale knocked off: flakes leaving the seams, the rest dropping down the face (thin curled chips, lit on one edge)
  const flake = (p, k, a) => { const w = k * (0.8 + r() * 0.6), h = k * (0.35 + r() * 0.25), pts = [[-w, -h * 0.4], [-w * 0.2, -h], [w, -h * 0.3], [w * 0.6, h], [-w * 0.5, h * 0.8]].map(([x, y]) => [p[0] + x * Math.cos(a) - y * Math.sin(a), p[1] + x * Math.sin(a) + y * Math.cos(a)]);
    C.raw(`<path d="${D(pts, true)}" fill="#8c8f95" stroke="#1e1e22" stroke-width="1.6" stroke-linejoin="round"/><path d="M${f(pts[0][0])},${f(pts[0][1])}L${f(pts[1][0])},${f(pts[1][1])}L${f(pts[2][0])},${f(pts[2][1])}" fill="none" stroke="#d8dade" stroke-width="1.6" opacity="0.9"/>`); };
  const hot = seams.filter((p, i) => i % 3 === 0);
  for (const p of hot) { const k = 5 + r() * 4, out = [p[0] + 8 + r() * 26, p[1] + 4 + r() * 10]; flake(out, k, r() * 3); }
  for (let i = 0; i < 60; i++) { const src = hot[Math.floor(r() * hot.length)], drop = 30 + r() * 300, p = [src[0] + 12 + r() * 40 + drop * (0.1 + r() * 0.5), src[1] + drop]; if (p[1] > 640) continue; flake(p, 6 + r() * 8, r() * 6); }
  // dust of scale trailing in the fall
  for (let i = 0; i < 40; i++) { const src = hot[Math.floor(r() * hot.length)], p = [src[0] + r() * 60, src[1] + 20 + r() * 300]; C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1 + r() * 1.4)}" fill="#a4a6ac" opacity="0.7"/>`); }
  console.error('  knock scale: hit', hitP.map(Math.round), 'face', JSON.stringify(face.map(q => q.map(Math.round))));
  C._R = R; return C.svg();
};
