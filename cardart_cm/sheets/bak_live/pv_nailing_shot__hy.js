'use strict';
// Nailing Shot (redrawn 2026-12-22). Inside a roofed timber bridge, the camera on its boards. He stands in the bright far end and has just loosed -> the quarrel has gone down through the foe's boot in mid-step -> out under the lifted sole and into the plank: splinters, blood, the foot nailed fast. Its cleaver hangs useless above.
// 3D: the boards run away to the far end; the boot in the right foreground, toe down, heel up; the shaft is one straight line from his bow. Layers: bridge -> him -> far boot -> bolt under the sole -> near boot -> bolt above it, blood -> hem, arm, cleaver.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_nailing_shot', { land: [470, 220] }); P.inkDefs(C); G.coveredBridge(C);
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
  boot([1050, 566], 0, 1.05, { dark: 1 });
  const k = 1.5, toe = [556, 566], bang = -17, b0 = [toe[0] + 166 * k * Math.cos(bang * Math.PI / 180), toe[1] - 166 * k * Math.sin(-bang * Math.PI / 180) + 10], fy = 588, s = 0.44, o = { at: [388, 246], scale: s, lit: { dx: 3, dy: 3, rim: '#fff0c8' } };
  // where the shaft goes in: the instep; from there the line back to his bow
  const T0 = (x, y) => { const r = bang * Math.PI / 180, X2 = -x * k, Y2 = y * k; return [b0[0] + X2 * Math.cos(r) - Y2 * Math.sin(r), b0[1] + X2 * Math.sin(r) + Y2 * Math.cos(r)]; }, hp = T0(52, -52), sh = G.man(C, {}, o, {}).J('upperarm_n'), him = G.bowman(C, { torso: 6, head: 8 }, o, { deg: Math.atan2(hp[1] - sh[1], hp[0] - sh[0]) * 180 / Math.PI, span: 1.25 }), m = him.X.muzzle, l = Math.hypot(hp[0] - m[0], hp[1] - m[1]), u = [(hp[0] - m[0]) / l, (hp[1] - m[1]) / l], below = (fy - hp[1]) / u[1], tip = [hp[0] + u[0] * (below + 34), hp[1] + u[1] * (below + 34)], L = below + 146, w = 17, v = ['#f4e8c4', '#cbb282'];
  G.soft(C, 388, 382, 60, 7, 0.55); him.put(); A.arcStreak(C, [[m[0] + u[0] * 10, m[1] + u[1] * 10], [m[0] + u[0] * (l - 130) / 2, m[1] + u[1] * (l - 130) / 2], [hp[0] - u[0] * 124, hp[1] - u[1] * 124]], 1.2, 7, { col: '#fff4d0', op: 0.8 });
  // under the sole: the shaft, the torn board it stands in, splinters
  G.soft(C, 760, fy + 12, 230, 20, 0.8); A.bolt(C, tip, u, L, { w, keep: [32, below + 44] }); { const q = [tip[0] - u[0] * 34, fy]; C.raw(`<ellipse cx="${f(q[0])}" cy="${fy}" rx="30" ry="7" fill="#0c0604"/>`); for (const [dx, a, n, z] of [[-26, -158, 34, 5], [-15, -128, 26, 5], [14, -52, 40, 6], [24, -24, 30, 5], [30, -10, 46, 4], [-30, -172, 48, 4]]) { const r = a * Math.PI / 180; C.raw(`<path d="M${f(q[0] + dx - z)},${fy + 3}L${f(q[0] + dx + Math.cos(r) * n)},${f(fy + Math.sin(r) * n)}L${f(q[0] + dx + z)},${fy + 4}Z" fill="#e0c090" stroke="#140a06" stroke-width="2.4" stroke-linejoin="round"/>`); } }
  for (const [dx, L2, w2] of [[-8, 50, 5], [6, 30, 4]]) { const e = T0(52, 14), t = (e[1] - hp[1]) / u[1], q = [hp[0] + u[0] * t, e[1] + 6]; A.bleed(C, [q[0] + dx, q[1]], L2, w2, dx + 9); }
  boot(b0, bang, k);
  A.bolt(C, tip, u, L, { w, keep: [below + 32, L + 20], vane: v, halo: 2 }); G.bite(C, hp, u, 1, [[4, 66, 6], [-8, 40, 4.4], [14, 34, 3.6]]);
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
  // its arm down from above, the cleaver hanging
  { const c = { col: '#0c0807', rim: '#d8a868', op: 0.95, drop: 0 }; A.sleeve(C, [1010, -90], [1030, 40], [968, 140], 1.7, Object.assign({ hand: null, lw: 4 }, c)); require('../parts_hx').steelCleaver(C, [958, 158], [-0.42, 0.91], -1, 1.5, {}); A.gripFist(C, [966, 140], [-0.42, 0.91], 1.7, c); }
  return C.svg();
};
