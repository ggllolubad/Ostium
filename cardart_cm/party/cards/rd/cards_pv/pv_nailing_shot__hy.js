'use strict';
// Nailing Shot. Floor-level camera. Chain: the Pursuivant far off at the left, small, just loosed -> his bolt -> has
// nailed the foe's foot to the floorboards in mid-step: big in the right foreground, the robe's hem and a worn boot, its
// heel lifted for the next step, the bolt driven down through the instep into the plank, splinters thrown up, blood
// welling at the hole (Anchored).
// 3D: the camera is low, near the boards; the planks run away from us to a vanishing point on the horizon behind him.
// The bolt's visible line runs from his muzzle to the hit on the instep (its head is in the plank under the sole).
// Boot: a riding boot in profile facing left (toward him), sole, heel block, the upper with creases, a strap and buckle,
// lit along its top; the toe flat on the boards, the heel lifted.
// Layers: floor (planks, grain, nails, far edge fading) -> him (small) -> far boot (planted, darker) -> hem shadow ->
// near boot -> splinters -> bolt -> blood -> hem over the boots' tops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), X = require('../parts_ex'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_nailing_shot', { land: [560, 220] });
  P.inkDefs(C);
  const VP = [430, 300], yH = 318;
  // ---- floorboards: dark oak planks converging on VP, fading out toward the horizon
  const mk = S.fadeMask(C, yH, 110);
  C.raw(`<g mask="url(#${mk})">`);
  C.raw(`<rect x="0" y="${yH}" width="1120" height="${612 - yH}" fill="#4e3a28"/>`);
  const fl = 'fl' + C.id_(); C.def(`<linearGradient id="${fl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1e14" stop-opacity="0.7"/><stop offset="0.5" stop-color="#6a5038" stop-opacity="0.3"/><stop offset="1" stop-color="#1a120c" stop-opacity="0.5"/></linearGradient>`);
  C.raw(`<rect x="0" y="${yH}" width="1120" height="${612 - yH}" fill="url(#${fl})"/>`);
  const xb = []; for (let i = -14; i <= 14; i++) xb.push(VP[0] + i * 120);
  const at = (x0, t) => [VP[0] + (x0 - VP[0]) * t, VP[1] + (612 + 40 - VP[1]) * t];   // t 0 at VP .. 1 at the card's foot
  xb.forEach((x0, i) => { const a = at(x0, 0.1), b = at(x0, 1.1);
    C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#140c06" stroke-width="3.2"/><path d="M${f(a[0] + 3)},${f(a[1])}L${f(b[0] + 4)},${f(b[1])}" stroke="#9a7a58" stroke-width="1.4" opacity="0.6"/>`);
    // grain inside the plank and two nail heads where it crosses a joist
    for (let g = 0; g < 3; g++) { const xg = x0 + 30 + g * 28, p0 = at(xg, 0.25 + g * 0.1), p1 = at(xg + 6, 1.0); C.raw(`<path d="M${f(p0[0])},${f(p0[1])}Q${f((p0[0] + p1[0]) / 2 + 6)},${f((p0[1] + p1[1]) / 2)} ${f(p1[0])},${f(p1[1])}" stroke="#2e2014" stroke-width="1.1" fill="none" opacity="0.5"/>`); }
    for (const t of [0.55, 0.85]) { const n = at(x0 + 18, t); C.raw(`<ellipse cx="${f(n[0])}" cy="${f(n[1])}" rx="${f(3.4 * t)}" ry="${f(2 * t)}" fill="#2a2420" stroke="#8a8680" stroke-width="0.8"/>`); }
    // a butt joint across the plank now and then
    if (i % 3 === 0) { const t = 0.4 + (i % 5) * 0.08, a2 = at(x0, t), b2 = at(x0 + 120, t); C.raw(`<path d="M${f(a2[0])},${f(a2[1])}L${f(b2[0])},${f(b2[1])}" stroke="#140c06" stroke-width="2"/>`); } });
  C.raw('</g>');
  // ---- him, far off at the left on the boards
  const s = 0.36, o = { at: [210, 312 - 0 * s], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const hit = [700, 470];
  const Q = A.aim(C, {}, o, { butt: [hj[0] + 22 * s, hj[1] - 40 * s], deg: Math.round(Math.atan2(hit[1] - (hj[1] - 40 * s), hit[0] - hj[0]) * 180 / Math.PI), fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  Q.R.put();
  const B = Q.B, u0 = [hit[0] - B.boltTip[0], hit[1] - B.boltTip[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  // ---- a boot in its own frame (x toward the toe = left on the card, y down), 1 unit = 1 px at k = 1
  const boot = (c, ang, k, { dark = 0, lift = true } = {}) => { const T = (x, y) => { const r = ang * Math.PI / 180, X2 = -x * k, Y2 = y * k; return [c[0] + X2 * Math.cos(r) - Y2 * Math.sin(r), c[1] + X2 * Math.sin(r) + Y2 * Math.cos(r)]; };
    const Dp = pp => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    const shade = (col) => dark ? require('../../dyn_kit').mix(col, '#000000', 0.45) : col;
    // the upper: shaft up from the ankle, the vamp to the toe; leather, lit along the top, a shadow side below
    const up = [T(-62, -190), T(12, -190), T(20, -100), T(44, -60), T(120, -44), T(158, -26), T(166, -8), T(150, 0), T(-58, 0), T(-70, -60)];
    const gid = 'bt' + C.id_(), g0 = T(40, -120), g1 = T(40, 0);
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="${shade('#6a4a34')}"/><stop offset="0.6" stop-color="${shade('#3e2a1e')}"/><stop offset="1" stop-color="${shade('#22160e')}"/></linearGradient>`);
    C.raw(`<path d="${K.smooth(up, true, 0.35)}" fill="url(#${gid})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`);
    if (!dark) {
      // creases at the ankle and over the instep, the lit edge along the vamp's top, scuffs at the toe
      for (const [a, b, c2] of [[[-50, -96], [-10, -88], [10, -104]], [[-46, -74], [-8, -66], [16, -84]], [[44, -56], [60, -40], [56, -24]], [[70, -48], [84, -34], [80, -18]]]) C.raw(`<path d="M${f(T(...a)[0])},${f(T(...a)[1])}Q${f(T(...b)[0])},${f(T(...b)[1])} ${f(T(...c2)[0])},${f(T(...c2)[1])}" stroke="#120a06" stroke-width="2.2" fill="none" opacity="0.8"/><path d="M${f(T(...a)[0])},${f(T(...a)[1] - 2)}Q${f(T(...b)[0])},${f(T(...b)[1] - 2)} ${f(T(...c2)[0])},${f(T(...c2)[1] - 2)}" stroke="#a07a5a" stroke-width="1.2" fill="none" opacity="0.6"/>`);
      C.raw(`<path d="M${[T(-60, -186), T(10, -186), T(22, -98), T(46, -58), T(118, -42), T(154, -24)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#c8a07a" stroke-width="2.4" fill="none" opacity="0.75" stroke-linejoin="round"/>`);
      // the ankle strap and buckle
      A.fbar(C, [T(-66, -70), T(-20, -64), T(26, -78)], 14 * k, { pal: { base: '#2a1a10', dark: '#0e0806', lite: '#6a4a30', edge: '#8a6a48' }, t: 3 });
      const bk = T(0, -68); C.raw(`<rect x="${f(bk[0] - 9 * k)}" y="${f(bk[1] - 10 * k)}" width="${f(18 * k)}" height="${f(20 * k)}" fill="none" stroke="#8a8680" stroke-width="${f(4 * k)}" transform="rotate(${ang} ${f(bk[0])} ${f(bk[1])})"/>`); }
    // the sole and the heel block: dark, a lit edge on the sole's side
    const sole = [T(-62, 0), T(150, 0), T(166, -6), T(170, 6), T(150, 14), T(-62, 14)];
    C.raw(`<path d="${Dp(sole)}" fill="${shade('#1a120c')}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${f(T(-60, 6)[0])},${f(T(-60, 6)[1])}L${f(T(150, 6)[0])},${f(T(150, 6)[1])}" stroke="#7a6a5a" stroke-width="1.4" opacity="0.7"/>`);
    const heel = [T(-62, 14), T(-10, 14), T(-12, 46), T(-60, 46)];
    C.raw(`<path d="${Dp(heel)}" fill="${shade('#24180e')}" stroke="${INK}" stroke-width="2.6"/>`);
    return { T }; };
  // the far boot, planted, behind and darker; the near boot pinned, heel lifted 18 deg (toe on the boards)
  boot([1050, 566], 0, 1.05, { dark: 1 });
  const k = 1.5, toe = [540, 574], bang = -16;   // the toe's point on the boards; the boot turned up about it
  const b = boot([toe[0] + 166 * k * Math.cos(bang * Math.PI / 180), toe[1] - 166 * k * Math.sin(-bang * Math.PI / 180) + 10], bang, k);
  // the hit: on the instep's top, in the boot's own frame
  const hp = b.T(38, -62), v0 = [hp[0] - B.boltTip[0], hp[1] - B.boltTip[1]], vl = Math.hypot(v0[0], v0[1]), uv = [v0[0] / vl, v0[1] / vl];
  // splinters thrown up from the plank round the boot's sole under the hit, and a chip or two in the air
  
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35, L = 22 + (i % 3) * 10, sb = b.T(30 - (i - 2.5) * 9, 16), base = [sb[0], sb[1] + 2];   // along the sole's foot under the instep, where the head went into the board
    C.raw(`<path d="M${f(base[0] - 4)},${f(base[1])}L${f(base[0] + Math.cos(a) * L)},${f(base[1] + Math.sin(a) * L)}L${f(base[0] + 4)},${f(base[1])}Z" fill="#d6b88c" stroke="#140a06" stroke-width="1.8"/>`); }
  // the bolt standing out of the instep (its front sunk through the foot into the board)
  const L = 190, sink = 36;
  A.bolt(C, [hp[0] + uv[0] * sink, hp[1] + uv[1] * sink], uv, L, { w: 12, keep: [sink + 2, L + 6], halo: 3, vane: '#e2d4ae' });
  A.trailBack(C, [hp[0] - uv[0] * (L - sink + 20), hp[1] - uv[1] * (L - sink + 20)], uv, 150, { n: 4, spread: 9, op: 0.45 });
  P.blood(C, [hp[0] + 6, hp[1] + 4], 15, { runs: 3, run: 52, fleck: 3 });
  // ---- the robe's hem over the boots' tops: the foe's own dark cloth (rim of the card's light), folds, a ragged edge
  { // the hem: the foe's own dark silhouette cloth (as hy.foe draws foes), swinging forward with the step: its front edge
    // slants down-left, its lower edge ragged and irregular (torn, uneven lengths), a few broad soft folds shaded into
    // it (no stripes), the card's light as a rim along its front and lower edges
    const DK = require('../../dyn_kit'), D = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.45);
    let z = 31; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
    const hem = []; for (let i = 0; i <= 40; i++) { const t = i / 40, x = 640 + 490 * t; hem.push([x, 334 + 34 * t + 16 * Math.sin(t * 5.1 + 0.6) + 7 * Math.sin(t * 13.7)]); }
    // a few torn places: short ragged tongues hanging lower, uneven, not a fringe
    for (const [k, dl] of [[7, 16], [8, 24], [9, 10], [21, 14], [22, 20], [31, 12], [32, 18], [33, 8]]) hem[k][1] += dl;
    const front = [[742, -10], [712, 110], [676, 220], [648, 300]];
    const poly = [...front, ...hem, [1130, -10]], Dp = (pp, zz = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (zz ? 'Z' : '');
    C.raw(`<path d="${K.smooth(poly, true, 0.25)}" fill="${D}"/>`);
    const cid = 'nh' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(poly, true, 0.25)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})">`);
    // broad soft folds: a few wide, blurred lighter ridges and darker troughs, irregular in spacing and slant
    for (const [x, w, op, lite, sl] of [[720, 30, 0.16, 1, 40], [830, 90, 0.35, 0, 20], [930, 26, 0.12, 1, 60], [1040, 70, 0.3, 0, 10]]) C.raw(`<path d="M${x + sl},-10Q${x + 10},200 ${x - sl * 0.6},430" stroke="${lite ? C.pal[3] : '#000'}" stroke-width="${w}" fill="none" opacity="${op}" filter="url(#soft)"/>`);
    C.raw('</g>');
    C.raw(`<path d="${K.smooth([...front, ...hem], false, 0.25)}" stroke="${C.pal[3]}" stroke-width="4" fill="none" opacity="0.6" stroke-linejoin="round"/>`);
    // its shadow on the boots and boards
    C.raw(`<path d="${Dp(hem, false)}" transform="translate(-6,16)" stroke="#000" stroke-width="18" fill="none" opacity="0.28" filter="url(#soft)"/>`); }
  A.log('pv_nailing_shot', `d ${Q.d.toFixed(1)} tip ${B.boltTip.map(Math.round)} hp ${hp.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
