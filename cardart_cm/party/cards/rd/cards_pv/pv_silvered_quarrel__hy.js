'use strict';
// Silvered Quarrel. Chain: the Pursuivant (knees up, lower left) shoots upward from the cheek, just loosed -> a bolt
// with a bright silver head -> has struck the ward: a curved, see-through dome of pale light standing in front of a
// hooded caster on a stone ledge at the upper right (arms raised, holding it up) -> the ward breaks from the silver
// point: a spiderweb of cracks runs out over the dome, pieces of it fly off and fade, its glowing rim broken; the
// silver head, gleaming, is through it and driving on at the caster (target loses all Ward).
// 3D: the ward is a shallow dome a stride in front of the caster, its convex face toward the shooter; we see it from
// the side and a little in front (the camera's 35 deg): an upright ellipse, rx 0.45 of its height. The bolt's line is
// measured: the bow is aimed (two passes) at the dome's middle; the impact is where the line meets the dome's near face.
// Layers: stone ledge -> caster -> dome's far half (faint) -> bolt -> dome's near face, glow rim, cracks -> shards ->
// glint on the head -> figure.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), HX = require('../parts_hx'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_silvered_quarrel', { land: [820, 200] });
  P.inkDefs(C);
  const s = 0.8, base = { torso: -6, thigh_f: -10, shin_f: 8 }, o = { at: [205, 508], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, base, o), hj = R0.J('head'), cheek = [hj[0] + 22 * s, hj[1] - 40 * s];
  // the ledge: a block of stone rising from below the frame at the right, its lit top face
  S.slab(C, 730, 1150, 408, 440, { col: '#6a645a', inset: 40 });
  const F = hy.foe(C, 'raise', { at: [975, 430], h: 380, weapon: 'none' });
  AL.foeEyes && 0;
  // the ward: a shell of light, part of a sphere round the caster (centre at its chest, radius Rd), the cap facing the
  // shooter, 62 deg each way from his line. We see it from the side: its front surface makes an arc bending round the
  // caster, and its rim (the cap's edge) shows as a narrow upright ellipse behind that arc.
  const cc = [F.chest[0] + 6, F.chest[1] - 30], Rd = 150, half = 74 * Math.PI / 180;
  const aimAt = deg => A.aim(C, base, o, { butt: cheek, deg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  const aimPt = [cc[0] - Rd, cc[1] + 6];
  let Q = aimAt(-14); Q = aimAt(Math.round(Math.atan2(aimPt[1] - Q.B.boltTip[1], aimPt[0] - Q.B.boltTip[0]) * 1800 / Math.PI) / 10);
  const B = Q.B, u0 = [aimPt[0] - B.boltTip[0], aimPt[1] - B.boltTip[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  // the hit: where the bolt's line first meets the sphere's front
  const w = [B.boltTip[0] - cc[0], B.boltTip[1] - cc[1]], bq = w[0] * u[0] + w[1] * u[1], cq = w[0] * w[0] + w[1] * w[1] - Rd * Rd, tq = -bq - Math.sqrt(Math.max(0, bq * bq - cq));
  const imp = [B.boltTip[0] + u[0] * tq, B.boltTip[1] + u[1] * tq];
  // the shell's outline on the card: the front arc (left of the caster, from above its head round to below its chest)
  // and the rim's near half closing it; the rim ellipse: centre cc - Rd cos(half) (toward the shooter? no: the cap faces
  // him, so its rim lies back toward the caster), half-height Rd sin(half), half-width foreshortened to 0.3 of that
  const rimC = [cc[0] - Rd * Math.cos(half), cc[1]], rimRy = Rd * Math.sin(half), rimRx = rimRy * 0.22;
  const arcPts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI - half + 2 * half * i / 30; arcPts.push([cc[0] + Math.cos(a) * Rd, cc[1] + Math.sin(a) * Rd]); }
  const rimNear = [], rimFar = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + Math.PI * i / 20; rimNear.push([rimC[0] + Math.cos(a) * rimRx, rimC[1] + Math.sin(a) * rimRy]); rimFar.push([rimC[0] - Math.cos(a) * rimRx, rimC[1] + Math.sin(a) * rimRy]); }
  const shell = [...arcPts.slice().reverse(), ...rimNear];   // top of the arc down the front, then the rim back up
  const Dp = (pts, z = true) => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  // the far part of the rim, behind the caster's front, faint
  C.raw(`<path d="${Dp(rimFar, false)}" stroke="#d8f0f6" stroke-width="3" fill="none" opacity="0.35"/>`);
  // the bolt, whole (the shell over it is see-through), its silver head through the hole
  const L = 1.6 * 101.28 * s, tip = [imp[0] + u[0] * 44, imp[1] + u[1] * 44];
  A.bolt(C, tip, u, L, { head: 'silver', w: 9, halo: 2.5, vane: '#e2d4ae' });
  // the shell's body: faint in the middle, brightening toward its silhouette (the light runs through more of it there)
  const gid = 'wg' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${f(cc[0] + 30)}" cy="${f(cc[1])}" r="${f(Rd * 1.05)}"><stop offset="0.6" stop-color="#e8f6fa" stop-opacity="0.03"/><stop offset="0.88" stop-color="#d8eef4" stop-opacity="0.12"/><stop offset="1" stop-color="#f4fcff" stop-opacity="0.55"/></radialGradient>`);
  C.raw(`<path d="${Dp(shell)}" fill="url(#${gid})"/>`);
  // its edges: the front silhouette and the rim glow, broken away round the hit
  const nearIdx = arcPts.reduce((b, q, i) => Math.hypot(q[0] - imp[0], q[1] - imp[1]) < Math.hypot(arcPts[b][0] - imp[0], arcPts[b][1] - imp[1]) ? i : b, 0);
  const segs = [arcPts.slice(0, Math.max(1, nearIdx - 3)), arcPts.slice(Math.min(arcPts.length - 1, nearIdx + 4))];
  for (const sg of segs) for (const [wd, col, op] of [[10, '#bfe2ee', 0.25], [3.5, '#e8f8fc', 0.85], [1.4, '#ffffff', 0.95]]) C.raw(`<path d="${Dp(sg, false)}" stroke="${col}" stroke-width="${wd}" fill="none" stroke-linecap="round" opacity="${op}"/>`);
  for (const [wd, col, op] of [[8, '#bfe2ee', 0.12], [2.2, '#e8f8fc', 0.45]]) C.raw(`<path d="${Dp(rimNear, false)}" stroke="${col}" stroke-width="${wd}" fill="none" opacity="${op}"/>`);
  // the cracks: irregular, branching from the hit, each a wandering line that forks; no rings, no symmetry
  const cid = 'wc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Dp(shell)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  let z = 11; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const crack = (p, a, len, wd, depth) => { const pts = [p]; let q = p, aa = a; const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) { aa += (rnd() - 0.5) * 0.9; const st = len / n * (0.6 + rnd() * 0.8); q = [q[0] + Math.cos(aa) * st, q[1] + Math.sin(aa) * st]; pts.push(q);
      if (depth > 0 && rnd() < 0.45) crack(q, aa + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.6), len * 0.45, wd * 0.7, depth - 1); }
    C.raw(`<path d="${Dp(pts, false)}" stroke="#3a5a68" stroke-width="${f(wd + 1.6)}" fill="none" opacity="0.35" stroke-linejoin="round"/><path d="${Dp(pts, false)}" stroke="#ffffff" stroke-width="${f(wd)}" fill="none" opacity="0.95" stroke-linejoin="round"/>`); };
  const angs = [-2.3, -1.5, -0.95, 0.35, 1.0, 1.9, 2.6, 3.4];
  angs.forEach((a, i) => crack(imp, a + (rnd() - 0.5) * 0.35, 70 + rnd() * 120, 1.8 - (i % 3) * 0.3, 2));
  C.raw('</g>');
  // the ragged hole the head punched, the dark through it, its broken edge bright
  { const hole = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = (i % 3 === 0 ? 20 : i % 2 ? 9 : 14) + rnd() * 6; hole.push([imp[0] + Math.cos(a) * r * 0.6, imp[1] + Math.sin(a) * r]); }
    C.raw(`<path d="${Dp(hole)}" fill="#1a1412" opacity="0.5"/><path d="${Dp(hole)}" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.9" stroke-linejoin="round"/>`); }
  // the bolt's rear, outside the shell, drawn again over it
  A.bolt(C, tip, u, L, { head: 'silver', w: 9, halo: 2.5, vane: '#e2d4ae', keep: [46, L + 6] });
  A.trailBack(C, [tip[0] - u[0] * (L + 16), tip[1] - u[1] * (L + 16)], u, 140, { n: 4, spread: 9, op: 0.45 });
  // pieces of it flung off the hole, out toward the shooter and the sides, fading as they fly
  for (let i = 0; i < 13; i++) { const a = Math.atan2(-u[1], -u[0]) + (rnd() - 0.5) * 3.2, d = 24 + rnd() * 140, p = [imp[0] + Math.cos(a) * d * 0.9, imp[1] + Math.sin(a) * d];
    AL.glassShard(C, p, rnd() * 360, 8 + rnd() * 11, { tint: '#e6f4f8', dark: '#6a8a98', op: Math.max(0.12, 0.75 - d / 190), v: i }); }
  HX.glint(C, [tip[0] - u[0] * 8, tip[1] - u[1] * 8], 34, Math.atan2(u[1], u[0]) * 180 / Math.PI - 30);
  Q.R.put();
  A.log('pv_silvered_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} slide ${Q.slide} imp ${imp.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
