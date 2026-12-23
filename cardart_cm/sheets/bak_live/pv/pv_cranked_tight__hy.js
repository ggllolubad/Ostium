'use strict';
// Cranked Tight. OBJECT (still life): the cranequin floats alone, tilted 8 deg, standing tall.
// Chain: the crank swung out at the right (flat forged arm, turned wooden grip) -> the rack wound right through the
// gear-case (its toothed tail standing far out of the top, the last tooth at the case, the pawl dropped into it, a glint
// of strain there) -> the claw's two hooks jammed up under the case, the bowstring caught in their bowls and dragged up
// into a hard V from the prod tips off the lower corners (Span; tight). The cord loop runs up taut out of the top to the
// stock's pegs off-frame (the pull has to be held against something).
// 3D: the case's face turned to the right toward us; its body runs back to the left; the rack runs along the case's left
// side (held by two forged straps), teeth on its inner edge toward the pinion inside.
// Anchors: everything in the rack's frame P(a, b) (a up the rack, b across); the claw's bowls measured from claw(); the
// string runs tip -> bowl -> bowl -> tip.
// Layers: cord loop -> string -> rack -> claw -> case body -> straps over the rack -> case face -> crank -> grip -> pawl.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cranked_tight', { land: [640, 200] });
  P.inkDefs(C);
  const c = [600, 262], R = 116, t = 8 * Math.PI / 180, ax = [Math.sin(t), -Math.cos(t)], nx = [-ax[1], ax[0]];   // ax up the rack, nx to the right
  const RX = -R * 0.86;   // the rack's line, across from the case's centre
  const Pt = (a, b) => [c[0] + ax[0] * a + nx[0] * (b + RX), c[1] + ax[1] * a + nx[1] * (b + RX)];
  // cord loop: two hemp cords from the case's back, up out of the top (taut)
  S.rope(C, [Pt(40, -20), Pt(200, -44), Pt(400, -58)], 10, { col: '#b8a074', dark: '#4e3a20', lite: '#e6d6a8' });
  S.rope(C, [Pt(30, 36), Pt(200, 60), Pt(400, 74)], 10, { col: '#b8a074', dark: '#4e3a20', lite: '#e6d6a8' });
  // the claw under the case, then the string through its bowls to the prod tips off the lower corners
  const rk0 = Pt(-R * 1.05, 0), down = [-ax[0], -ax[1]];
  const tipL = [-30, 660], tipR = [1150, 650];
  // the claw's bowls are known before drawing (claw(): neck + 32k along, w/2 - 4k across): the string goes under it
  const ck = 1.5, cw = 108, cn = 30, bw = [-1, 1].map(sg => { const nn = [-down[1], down[0]]; return [rk0[0] + down[0] * (cn + 32 * ck) + nn[0] * sg * (cw / 2 - 4 * ck), rk0[1] + down[1] * (cn + 32 * ck) + nn[1] * sg * (cw / 2 - 4 * ck)]; }).sort((a, b) => a[0] - b[0]);
  A.xstring(C, [tipL, [bw[0][0] + 6, bw[0][1] + 6], [bw[1][0] - 6, bw[1][1] + 6], tipR], 1.25);
  // the rack: a flat forged bar, from the claw's neck up through the case's straps and out of the top
  const rk1 = Pt(440, 0);
  A.fbar(C, [rk0, Pt(0, 0), rk1], 30, { pal: A.PAL.iron, t: 7, dents: 4, seed: 9 });
  { const a = Pt(-R * 0.55, 15), b = Pt(440, 15), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nt = Math.floor(L / 21);   // teeth on the inner (right) edge
    for (let i = 0; i < nt; i++) { const p = A.lerp2(a, b, (i + 0.5) / nt), q = (s, w) => [p[0] + ax[0] * s + nx[0] * w, p[1] + ax[1] * s + nx[1] * w];
      C.raw(`<path d="M${f(q(-8, 0)[0])},${f(q(-8, 0)[1])}L${f(q(-3, 12)[0])},${f(q(-3, 12)[1])}L${f(q(4, 12)[0])},${f(q(4, 12)[1])}L${f(q(8, 0)[0])},${f(q(8, 0)[1])}Z" fill="#6e747a" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f(q(-3, 12)[0])},${f(q(-3, 12)[1])}L${f(q(4, 12)[0])},${f(q(4, 12)[1])}" stroke="#dfe4e8" stroke-width="1.6"/>`); } }
  const Cl = A.claw(C, rk0, down, cw, { k: ck, neck: cn });
  A.xstring(C, [[bw[0][0] + 6, bw[0][1] + 6], [bw[1][0] - 6, bw[1][1] + 6]], 1.25);   // the string's middle lies over the crossbar, in the bowls
  // the case
  const D = A.drum(C, c, R, { sq: 0.62, bv: [-0.62, 0.1], rot: 8 });
  // two forged straps across the rack, riveted to the case's side
  for (const a of [-R * 0.55, R * 0.5]) { A.fbar(C, [Pt(a, -26), Pt(a + 2, 0), Pt(a, 32)], 20, { pal: A.PAL.iron, t: 5, dents: 1 }); A.rivet(C, Pt(a, -18), 4.5); A.rivet(C, Pt(a, 24), 4.5); }
  // the crank: axle boss on the face, a flat forged arm cranked out to the right, a turned wooden grip standing toward us
  const hub = D.E(0, 0), g = [c[0] + 250, c[1] - 52];
  A.fbar(C, [hub, A.lerp2(hub, g, 0.45), [g[0] - 6, g[1] + 4]], [30, 24, 20], { pal: A.PAL.iron, t: 8, dents: 3, seed: 4 });
  C.raw(`<ellipse cx="${f(hub[0])}" cy="${f(hub[1])}" rx="${f(R * 0.2)}" ry="${f(R * 0.26)}" fill="#3a3e42" stroke="${INK}" stroke-width="2.6"/>`); A.rivet(C, hub, 11, '#5a5f64');
  AL.tube(C, [[g[0] - 4, g[1] + 6], [g[0] + 20, g[1] - 12], [g[0] + 46, g[1] - 30], [g[0] + 74, g[1] - 52]], 30, 36, { col: '#7a5634', dark: '#2a1a0e', lite: '#d8b080', spec: '#f8e0c0', lx: 1, w: 2.6 });
  // the pawl: a forged dog pinned on the case's side, its nose dropped into the last tooth at the upper strap
  A.fbar(C, [Pt(R * 0.72, 62), Pt(R * 0.92, 46), Pt(R * 1.06, 24)], [24, 20, 13], { pal: A.PAL.iron, t: 6, seed: 12 }); A.rivet(C, Pt(R * 0.72, 62), 7);
  // strain at the last tooth: a hard white glint and a short bright crack of light, soft glow behind
  { const q = Pt(R * 1.08, 18); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="20" fill="#fff4d8" opacity="0.22"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="9" fill="#fff4d8" opacity="0.35"/><path d="M${f(q[0] - 7)},${f(q[1] + 3)}Q${f(q[0])},${f(q[1] - 2)} ${f(q[0] + 8)},${f(q[1] - 5)}" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round" fill="none"/>`); }
  A.log('pv_cranked_tight', `bowls ${Cl.bowls.map(p => p.map(Math.round))} vs ${bw.map(p => p.map(Math.round))} hub ${hub.map(Math.round)}`);
  return C.svg();
};
