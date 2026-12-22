'use strict';
// Bodkin. Camera from the foe's side. Chain: the Pursuivant, small and far off at the right (mirrored, facing left),
// bow at his cheek, just loosed -> his needle-pointed bodkin bolt -> has burst through the round iron buckler that the
// foe in the foreground (large, seen from behind, facing him) holds up before its face on its raised forearm: we see
// the buckler's back face (its rim, the hollow of the boss, the grip bar in the foe's fist, a strap, the rivet ends) and
// the long square point standing out of it toward us, the iron round the hole torn back in petals, flakes of rust
// flying (loses Block).
// 3D: the foe stands near the camera at the left, its back three-quarters to us; its near arm is raised, forearm up, the
// buckler before its hood, the buckler's face turned to the shooter (its normal toward screen-right), so we see its back
// as a narrow upright ellipse. The bolt's line is measured: the shooter's bow is aimed (two passes, mirrored) at the
// hit point on the buckler; the point comes out of the back along that same line.
// Layers: floor (fades) -> the shooter (small) -> his speed trail -> foe (eyes painted out: we see its back) -> its
// buckler arm -> buckler back face, grip, strap, petals -> the fist on the grip -> point -> rust flakes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_bodkin', { land: [900, 150] });
  P.inkDefs(C);
  S.floorFade(C, 400, { col: '#3e3226', op: 0.85, band: 90 });
  const Fh = 580, Fk = Fh / 600, F = hy.foe(C, 'stand', { at: [400, 730], h: Fh, flip: true });
  const bc = [F.shoulder[0] + 140 * Fk, F.head[1] + 30 * Fk], ry = 100 * Fk, rx = 0.36 * ry;   // the buckler's centre and radii (30 cm across)
  const hit = [bc[0] - rx * 0.05, bc[1] - ry * 0.28];
  const s = 0.38, o = { at: [945, 300], scale: s, mirror: true, bow: 'loosed' };   // far off: his head at the foe's head height (eye-level camera)
  const R0 = A.hero(C, {}, o), hj = R0.J('head'), cheek = [hj[0] - 22 * s, hj[1] - 40 * s];
  const aimAt = deg => A.aim(C, {}, o, { butt: cheek, deg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  let Q = aimAt(182); Q = aimAt(Math.round(Math.atan2(hit[1] - Q.B.boltTip[1], hit[0] - Q.B.boltTip[0]) * 1800 / Math.PI) / 10);
  const B = Q.B, u0 = [hit[0] - B.boltTip[0], hit[1] - B.boltTip[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  Q.R.put();
  A.trailBack(C, [hit[0] - u[0] * 70, hit[1] - u[1] * 70], u, 160, { n: 3, spread: 7, op: 0.45 });
  // paint out the stock eyes: we see the back of its hood
  { const DK = require('../../dyn_kit'), D = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1); if (F.cloak) F.dress(C, { behind: true }); else C.raw(`<ellipse cx="${f(F.head[0] + 6 * Fk)}" cy="${f(F.head[1] - 2)}" rx="${f(26 * Fk)}" ry="${f(14 * Fk)}" fill="${D}"/>`); }
  // ---- its raised arm: from its near (right) shoulder, the elbow out and down, the forearm up to the grip behind the
  // buckler's middle
  const sh = [F.shoulder[0] + 6 * Fk, F.shoulder[1] + 30 * Fk], grip = [bc[0] - rx * 0.2, bc[1] + ry * 0.12], el = [sh[0] + 70 * Fk, sh[1] + 120 * Fk];
  const arm = A.foeArm(C, sh, el, [grip[0] - 4, grip[1] + 22 * Fk], Fk, { hand: 'fist' });
  // ---- the buckler's back face: a dished iron disc seen from behind and edge-on-ish. The rim (lit along its upper right
  // edge), the inside of the dish (dark, lit a little on its left where it curves toward the light), the hollow of the
  // boss, the iron grip bar across it, a leather strap, rivet ends round it
  const E = (t, k = 1) => [bc[0] + Math.cos(t) * rx * k, bc[1] + Math.sin(t) * ry * k], ring = (k, n = 40) => Array.from({ length: n }, (_, i) => E(i / n * Math.PI * 2, k));
  const Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  // its thickness: the front face's rim showing past the right edge (it faces right)
  C.raw(`<path d="${Dp(ring(1).map(p => [p[0] + 9, p[1]]))}" fill="#5a5048" stroke="${INK}" stroke-width="3"/>`);
  const gid = 'bk' + C.id_(); C.def(`<radialGradient id="${gid}" cx="0.35" cy="0.42" r="0.7"><stop offset="0" stop-color="#2a2420"/><stop offset="0.7" stop-color="#3e3630"/><stop offset="1" stop-color="#6a5e52"/></radialGradient>`);
  C.raw(`<path d="${Dp(ring(1))}" fill="url(#${gid})" stroke="${INK}" stroke-width="3.2"/><path d="${Dp(ring(0.86))}" fill="none" stroke="#1a1410" stroke-width="2" opacity="0.8"/>`);
  { const pts = []; for (let i = 0; i <= 16; i++) pts.push(E(-Math.PI * 0.55 + i / 16 * Math.PI * 0.9, 0.97)); C.raw(`<path d="${Dp(pts, false)}" stroke="#c8beb0" stroke-width="2.6" fill="none" opacity="0.8"/>`); }
  for (let i = 0; i < 10; i++) A.rivet(C, E(i / 10 * Math.PI * 2 + 0.2, 0.86), 3.2, '#4a4440');
  // the boss hollow and the grip bar across it (up and down, in line with the forearm), the strap across the arm
  C.raw(`<ellipse cx="${f(bc[0])}" cy="${f(bc[1])}" rx="${f(rx * 0.42)}" ry="${f(ry * 0.36)}" fill="#141010" stroke="#6a5e52" stroke-width="2"/>`);
  A.fbar(C, [[bc[0] - rx * 0.1, bc[1] - ry * 0.45], [bc[0] - rx * 0.2, bc[1] + ry * 0.45]], 10, { pal: A.PAL.iron, t: 4 });
  // the strap: leather across the forearm, near the elbow
  { const fa = arm.at(0.5), nn = arm.n; A.fbar(C, [[fa[0] - nn[0] * 26 * Fk, fa[1] - nn[1] * 26 * Fk], [fa[0] + nn[0] * 26 * Fk, fa[1] + nn[1] * 26 * Fk]], 11, { pal: { base: '#5a3a24', dark: '#1e1208', lite: '#9a6e48', edge: '#c89a70' }, t: 3 }); }
  // ---- the hole: the iron round it torn back toward us in ragged petals, bright at their torn edges
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4, L = 14 + (i % 2) * 7, b0 = [hit[0] + Math.cos(a) * 4, hit[1] + Math.sin(a) * 6], b1 = [hit[0] + Math.cos(a + 0.6) * 4, hit[1] + Math.sin(a + 0.6) * 6], tp = [hit[0] + Math.cos(a + 0.3) * L * 0.8 - 6, hit[1] + Math.sin(a + 0.3) * L * 1.4];
    C.raw(`<path d="${Dp([b0, tp, b1])}" fill="#7a6e62" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${f(b0[0])},${f(b0[1])}L${f(tp[0])},${f(tp[1])}" stroke="#e8e0d4" stroke-width="1.3"/>`); }
  // ---- the point: a long four-sided needle out of the back along the bolt's line, its lit facet and its dark facet
  const Lp = 92, tip = [hit[0] + u[0] * Lp, hit[1] + u[1] * Lp], nn = [-u[1], u[0]];
  C.raw(`<path d="${Dp([[hit[0] + nn[0] * 7, hit[1] + nn[1] * 7], tip, [hit[0] - nn[0] * 7, hit[1] - nn[1] * 7]])}" fill="#8a9096" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="${Dp([hit, tip, [hit[0] - nn[0] * 7, hit[1] - nn[1] * 7]])}" fill="#3a3e42"/><path d="M${f(hit[0] + nn[0] * 4)},${f(hit[1] + nn[1] * 4)}L${f(tip[0] - u[0] * 3)},${f(tip[1] - u[1] * 3)}" stroke="#f0f4f6" stroke-width="2"/>`);
  // flakes of rust and iron flung out of the back along the line
  let z = 7; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 12; i++) { const d = 20 + rnd() * 90, a = Math.atan2(u[1], u[0]) + (rnd() - 0.5) * 1.6, p = [hit[0] + Math.cos(a) * d, hit[1] + Math.sin(a) * d], r = 2 + rnd() * 3.5;
    C.raw(`<path d="M${f(p[0] - r)},${f(p[1])}L${f(p[0])},${f(p[1] - r * 0.7)}L${f(p[0] + r)},${f(p[1] + r * 0.3)}L${f(p[0] - r * 0.2)},${f(p[1] + r * 0.8)}Z" fill="${i % 3 ? '#8a4a24' : '#9aa0a6'}" stroke="${INK}" stroke-width="1" opacity="${f(1 - d / 140)}"/>`); }
  A.log('pv_bodkin', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} hit ${hit.map(Math.round)} tip ${B.boltTip.map(Math.round)} u ${u.map(v => v.toFixed(2))} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
