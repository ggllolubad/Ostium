'use strict';
// Lined Up. SIGHTS (new): his own view, down his own bow.
// Chain: a bill's hook, from the left edge, on a Billman's arm -> round a foe's neck -> it is dragged forward and sideways off its
// feet, onto the line -> three more stand exactly on that line behind -> the bolt lies in the groove under all of it, spanned.
// 3D: eye just behind and above the stock. The line of flight goes to the vanishing point V; the stock is a long box drawn by
// projection PR(x across, d along (0 = the butt by us, 1 = the nose), h up). The prod is across its nose, bowed back toward us, so
// its tips are lower and nearer. String from its tips back to the nut. The bill head is hero_billman.js's own (Hookman) outline.
// The bill comes from the upper left over their heads, edge-on; only its hook crosses the dragged foe, round the back of the neck.
// Layers: floor, lit lane -> foes far to near, on V's line -> bill -> dragged foe -> hook, cloth -> arm -> prod -> stock -> bolt ->
// string, nut -> fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_lined_up', { land: [560, 230] }), r = A.rng11(21), V = [560, 236];
  S.floorFade(C, 270, { col: '#36291f', op: 0.94, band: 90 }); A.halo(C, [560, 210], 420, 0.55, '#c07a40');
  // the floor's joints run to the same point as the bolt
  for (let i = -9; i <= 9; i++) C.raw(`<path d="M${f(V[0] + i * 26)},${330}L${f(V[0] + i * 190)},612" stroke="#120c08" stroke-width="2" opacity="0.35"/>`); for (const y of [336, 352, 376, 412, 466]) C.raw(`<path d="M0,${y}H1120" stroke="#120c08" stroke-width="2" opacity="0.22"/>`);
  // the bolt's own line on the floor: a lit lane from the nose of the bow, under all three
  C.raw(`<path d="M592,470L506,296L462,296L528,470Z" fill="#ffc880" opacity="0.3" filter="url(#soft2)"/>`); A.halo(C, [508, 226], 190, 0.6, '#f0a050');
  // ---- the three on the line, one behind another: each a little to one side so their eyes show, chests on V
  Object.assign(hy.FOE_POSES, { pv_l1: { lean: 2, head: 4 }, pv_l2: { lean: -3, head: -8 }, pv_l3: { lean: 4, head: 10 } });
  for (const [ps, dx, y, h, rm] of [['pv_l3', -86, 306, 142, '#d09050'], ['pv_l2', -50, 338, 190, '#dc9a58'], ['pv_l1', -2, 388, 262, '#f0b068']]) { C.raw(`<ellipse cx="${V[0] + dx}" cy="${y}" rx="${h * 0.24}" ry="${h * 0.04}" fill="#000" opacity="0.5" filter="url(#soft)"/>`); A.blackFoe(C, ps, { at: [V[0] + dx, y], h }, { rim: rm, op: 0.85, lw: 2.8 }); }
  // ---- the dragged foe: neck hauled toward the left, trunk following, feet off their line behind it, one toe scraping
  const nk = [664, 208], HA = Math.atan2(20, -300), hu = [Math.cos(HA), Math.sin(HA)];
  hy.FOE_POSES.pv_yank = { lean: 40, head: -6 };
  { const h = 432, m = hy.foe(C, 'pv_yank', { at: [0, 0], h, measure: true }), at = [nk[0] - m.collar[0], nk[1] - m.collar[1] + 6]; C.raw(`<ellipse cx="${f(at[0] + 14)}" cy="502" rx="110" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
    // the trailing foot and the kicked-out hem
    C.raw(`<path d="${K.smooth([[at[0] + 10, at[1] - 60], [at[0] + 66, at[1] - 66], [at[0] + 112, at[1] - 20], [at[0] + 168, at[1] - 10], [at[0] + 176, at[1] + 10], [at[0] + 120, at[1] + 12], [at[0] + 60, at[1] + 2]], true, 0.7)}" fill="#0a0605" stroke="#e8a868" stroke-width="3.4" stroke-opacity="0.85"/>`);
    const F = A.blackFoe(C, 'pv_yank', { at, h }, { rim: '#e8a868' }); A.log('pv_lined_up', 'at ' + at.map(Math.round) + ' collar ' + F.collar.map(Math.round) + ' head ' + F.head.map(Math.round));
    for (const [q, o] of [[[[F.collar[0] + 26, F.collar[1] + 30], [at[0] - 40, at[1] - 190], [at[0] - 6, at[1] - 10]], 0.4], [[[F.collar[0] + 60, F.collar[1] + 60], [at[0] + 24, at[1] - 170], [at[0] + 44, at[1] - 14]], 0.3]]) C.raw(`<path d="${K.smooth(q, false, 0.8)}" stroke="#d8985a" stroke-width="2.4" fill="none" opacity="${o}"/>`);
    // one arm flung out behind for balance
    A.sleeve(C, [F.collar[0] + 86, F.collar[1] + 92], [F.collar[0] + 196, F.collar[1] + 66], [F.collar[0] + 268, F.collar[1] - 20], 0.78, { col: '#0a0605', rim: '#e8a868', op: 0.85, hand: 'open', drop: 14 });
    for (let i = 0; i < 14; i++) C.raw(`<path d="M${f(at[0] + 110 + r() * 90)},${f(at[1] + 8 + r() * 10)}l${f(10 + r() * 24)},${f(-2 - r() * 10)}" stroke="#a88a68" stroke-width="${f(1.4 + r() * 2)}" opacity="0.5" stroke-linecap="round"/>`);
    // ---- the bill: the haft comes in from the upper left, clear over the heads on the line; its blade is turned edge-on, away
    // behind the hood; only the hook shows its curve: down behind the nape, round, and its point back into the collar
    const hs = [-30, 16], so = [676, 118], hx = [so[0] - hs[0], so[1] - hs[1]], hl = Math.hypot(...hx), e1 = [hx[0] / hl, hx[1] / hl], e2 = [-e1[1], e1[0]], B = ([a, b]) => [so[0] + e1[0] * a + e2[0] * b, so[1] + e1[1] * a + e2[1] * b], Dp = q => 'M' + q.map(p => B(p).map(f)).join('L') + 'Z';
    C.cel(Dp([[30, -4], [70, -7], [112, -4], [122, 0], [112, 4], [70, 6], [30, 4]]), '#8c949a', { w: 2.6, tone: 0.16, hatch: 0, rough: false }); C.raw(`<path d="M${B([36, -2]).map(f)}L${B([116, -1]).map(f)}" stroke="#ffffff" stroke-width="2"/>`); C.cel(Dp([[112, -3], [176, 0], [112, 3]]), '#a4acb2', { w: 2.2, tone: 0.1, hatch: 0, rough: false });
    A.fbar(C, [hs, A.lerp2(hs, B([-40, 0]), 0.5), B([-6, 0])], [22, 20, 17], { pal: A.PAL.wood, t: 5, grain: 9, seed: 4 });
    for (const y of [-6, 6]) C.cel(Dp([[-70, y - 2], [2, y - 2.5], [2, y + 2.5], [-70, y + 2]]), '#5a6066', { w: 1.6, tone: 0.2, hatch: 0, rough: false }); C.cel(Dp([[-10, -10], [44, -8], [44, 8], [-10, 10]]), '#4a4e54', { w: 2.6, tone: 0.24, hatch: 0, rough: false }); for (const x of [0, 18, 36]) A.rivet(C, B([x, 0]), 3, '#8a8a86');
    // the hooked foe again over the haft and socket; then the hook, over its nape
    if (F.cloak) F.dress(C, { col: '#0a0605', rim: '#e8a868', lw: 3.4, op: 0.85 }); else C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="#0a0605" stroke="#e8a868" stroke-width="3.4" stroke-opacity="0.85"/>`); require('../parts_al').foeEyes(C, F);
    { const cl = A.curve([[708, 124], [744, 138], [764, 172], [756, 212], [726, 238], [690, 236]], 30), U = [], V = []; cl.forEach((p, i) => { const a = cl[Math.max(0, i - 1)], b = cl[Math.min(30, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], t = i / 30, w = 12.5 * Math.pow(1 - t, 0.62) + 0.6; U.push([p[0] + n[0] * w, p[1] + n[1] * w]); V.push([p[0] - n[0] * w, p[1] - n[1] * w]); }); const d = 'M' + U.concat(V.slice().reverse()).map(p => p.map(f)).join('L') + 'Z';
      // cloth: the collar gathered into the hook's mouth, puckers running into it, a fold standing up over its inner edge
      C.def(`<clipPath id="fb"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`); C.raw('<g clip-path="url(#fb)">');
      for (const q of [[[640, 268], [672, 256], [704, 240]], [[672, 300], [694, 274], [716, 246]], [[722, 306], [728, 278], [732, 248]]]) C.raw(`<path d="${K.smooth(q, false, 0.8)}" stroke="#000" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${K.smooth(q, false, 0.8)}" stroke="#d8985a" stroke-width="2.4" fill="none" opacity="0.65" stroke-linecap="round" transform="translate(-1,-4)"/>`);
      C.raw('</g>'); C.raw(`<path d="${d}" fill="#000" opacity="0.6" filter="url(#soft)" transform="translate(-5,9)"/>`); C.def('<linearGradient id="hk" gradientUnits="userSpaceOnUse" x1="700" y1="120" x2="750" y2="240"><stop offset="0" stop-color="#6a7278"/><stop offset="0.45" stop-color="#c8d0d6"/><stop offset="1" stop-color="#8a9298"/></linearGradient>'); C.raw(`<path d="${d}" fill="url(#hk)" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="${K.smooth(V.slice(2, 27).map((p, i) => A.lerp2(p, U[i + 2], 0.24)), false, 0.8)}" stroke="#ffffff" stroke-width="2.8" fill="none" opacity="0.9" stroke-linecap="round"/>`);
      C.raw(`<path d="${K.smooth([[680, 250], [682, 230], [698, 224], [712, 230], [708, 244], [694, 252]], true, 0.8)}" fill="#0a0605"/><path d="M714,228Q704,238 706,250" stroke="#d8985a" stroke-width="2.6" fill="none" opacity="0.8" stroke-linecap="round"/>`); }   // the cloth it has bitten, bunched up over the point
    // the arm that hauls it: rear fist on the haft, elbow at the frame's edge
    const g0 = A.lerp2(hs, so, 0.3), M = A.limb(C, 'billman_hookman', 'n', [g0[0], g0[1] + 2], -24, 1.15, { hide: ['bill'], up: true }); M.draw(); }
  // ---- the bow
  const PR = (x, d, h = 0) => { const z = 1 / (1 + 3.6 * d); return [V[0] + x * z, V[1] + (436 - h) * z]; }, DP = q => 'M' + q.map(p => p.map(f)).join('L') + 'Z';
  // prod: across the nose, bent back; steel, tapering, foreshortened; the string's loops on its nocks
  { const N = 24, top = [], bot = [], c = i => { const t = i / N * 2 - 1, d = 0.66 - 0.3 * Math.pow(Math.abs(t), 1.8); return [t * 1080 * (1 - 0.06 * t * t), d, 26 - 22 * Math.abs(t)]; }; for (let i = 0; i <= N; i++) { const [x, d, h] = c(i), t = Math.abs(i / N * 2 - 1), k = 58 - 26 * t; top.push(PR(x, d, h + k)); bot.push(PR(x, d, h - k * 0.35)); } C.raw(`<path d="${K.smooth(top.map(p => [p[0], p[1] + 60]), false, 0.8)}" stroke="#000" stroke-width="30" fill="none" opacity="0.35" filter="url(#soft)"/>`); C.def('<linearGradient id="pd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4dce2"/><stop offset="0.4" stop-color="#7c848c"/><stop offset="1" stop-color="#24282c"/></linearGradient>'); C.raw(`<path d="${K.smooth([...top, ...bot.slice().reverse()], true, 0.5)}" fill="url(#pd)" stroke="${INK}" stroke-width="3.4"/><path d="${K.smooth(top.slice(1, -1).map(p => [p[0], p[1] + 4]), false, 0.8)}" stroke="#f6fafc" stroke-width="2.6" fill="none" opacity="0.8"/>`); for (let i = 0; i < 14; i++) { const p = top[2 + Math.floor(r() * 20)]; C.raw(`<path d="M${f(p[0])},${f(p[1] + 9 + r() * 8)}h${f(6 + r() * 16)}" stroke="#2a2e32" stroke-width="1.4" opacity="0.6"/>`); }
    // stock: a long tapering box: top face, near sides, edges worn bright
    const w = 78, sd = 62; C.def('<linearGradient id="tk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2e1a"/><stop offset="0.3" stop-color="#9a6e44"/><stop offset="0.7" stop-color="#7a5232"/><stop offset="1" stop-color="#2e1a0e"/></linearGradient>');
    for (const sg of [-1, 1]) C.raw(`<path d="${DP([PR(sg * w, -0.08, 0), PR(sg * w * 0.86, 0.72, 0), PR(sg * w * 0.86, 0.72, -sd), PR(sg * w * 1.05, -0.08, -sd * 1.6)])}" fill="${sg < 0 ? '#3a2414' : '#20120a'}" stroke="${INK}" stroke-width="3"/>`);
    C.raw(`<path d="${DP([PR(-w, -0.08), PR(-w * 0.86, 0.72), PR(w * 0.86, 0.72), PR(w, -0.08)])}" fill="url(#tk)" stroke="${INK}" stroke-width="3.4"/>`); for (let i = 0; i < 20; i++) { const x = (r() - 0.5) * 140, d = r() * 0.4; C.raw(`<path d="M${PR(x, d).map(f)}L${PR(x * 0.97, d + 0.06 + r() * 0.2).map(f)}" stroke="${r() < 0.6 ? '#2e1a0c' : '#d0a070'}" stroke-width="1.5" opacity="0.5"/>`); } for (const sg of [-1, 1]) C.raw(`<path d="M${PR(sg * (w - 3), -0.06).map(f)}L${PR(sg * w * 0.84, 0.7).map(f)}" stroke="#f0c896" stroke-width="2" opacity="0.6"/>`);
    // hemp bridle over the nose, iron band
    for (let i = 0; i < 7; i++) { const x = -86 + i * 28; C.raw(`<path d="M${PR(x, 0.56, 6).map(f)}L${PR(-x * 0.7 + 10, 0.72, 40).map(f)}" stroke="#1e1408" stroke-width="8"/><path d="M${PR(x, 0.56, 6).map(f)}L${PR(-x * 0.7 + 10, 0.72, 40).map(f)}" stroke="#c0a874" stroke-width="5"/>`); } C.cel(DP([PR(-w, 0.3, 3), PR(-w * 0.99, 0.35, 3), PR(w * 0.99, 0.35, 3), PR(w, 0.3, 3)]), '#4e545a', { w: 2.4, tone: 0.2, hatch: 0, rough: false });
    // groove, and the bolt in it: shaft running away, vanes near us, head past the nose
    C.raw(`<path d="${DP([PR(-13, 0.1), PR(-12, 0.72), PR(12, 0.72), PR(13, 0.1)])}" fill="#140a04"/>`);
    // nut: a horn drum in its socket, two claws holding the string
    const nt = PR(0, 0.085, 10); C.raw(`<path d="${DP([PR(-44, 0.03), PR(-44, 0.13), PR(44, 0.13), PR(44, 0.03)])}" fill="#0e0704" stroke="${INK}" stroke-width="2"/>`);
    const b0 = 0.11, vane = (x0, x1, h1, c2) => C.cel(DP([PR(x0, b0 + 0.015, 16), PR(x1, b0 + 0.03, h1), PR(x1 * 0.94, b0 + 0.13, h1), PR(x0, b0 + 0.25, 16)]), c2, { w: 2.6, tone: 0.14, hatch: 0.1, rough: false }); vane(-9, -52, 34, '#b8a478'); vane(9, 52, 34, '#e0d0a4');
    C.def('<linearGradient id="sf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a4424"/><stop offset="0.45" stop-color="#ecc88a"/><stop offset="1" stop-color="#5a381c"/></linearGradient>'); C.raw(`<path d="${DP([PR(-14, b0, 18), PR(-14, 0.8, 22), PR(14, 0.8, 22), PR(14, b0, 18)])}" fill="url(#sf)" stroke="${INK}" stroke-width="2.6"/>`); vane(0, 3, 74, '#cdbb8c'); C.cel(DP([PR(-20, 0.8, 22), PR(-22, 0.88, 24), PR(0, 1.16, 30), PR(22, 0.88, 24), PR(20, 0.8, 22)]), '#c0c8ce', { w: 2.6, tone: 0.1, hatch: 0, rough: false }); C.raw(`<path d="M${PR(0, 0.86, 24).map(f)}L${PR(0, 1.14, 30).map(f)}" stroke="#ffffff" stroke-width="2"/>`);
    // string, from each nock back to the nut, taut, and round its claws
    for (const sg of [-1, 1]) { const a = top[sg < 0 ? 0 : N], b = PR(sg * 30, 0.075, 26); C.raw(`<circle cx="${f(a[0])}" cy="${f(a[1] + 8)}" r="9" fill="#cbbd98" stroke="${INK}" stroke-width="3"/>`); A.xstring(C, [[a[0], a[1] + 8], b], 1.25); } A.xstring(C, [PR(-32, 0.075, 26), PR(32, 0.075, 26)], 1.35);
    C.raw(`<path d="${DP([PR(-42, 0.02, 4), PR(-42, 0.065, 30), PR(42, 0.065, 30), PR(42, 0.02, 4)])}" fill="#d8ccb0" stroke="${INK}" stroke-width="3"/><path d="M${PR(-36, 0.06, 28).map(f)}L${PR(36, 0.06, 28).map(f)}" stroke="#fff8e6" stroke-width="3"/>`); for (const sg of [-1, 1]) C.cel(DP([PR(sg * 36, 0.05, 28), PR(sg * 36, 0.082, 46), PR(sg * 14, 0.082, 46), PR(sg * 14, 0.05, 28)]), '#c4b694', { w: 2.4, tone: 0.16, hatch: 0, rough: false }); }
  // ---- his fist closed on the stock behind the nut, the arm coming in from the lower right
  // (the rig's elbow cop stands out as a spike at this crop: masked off softly)
  C.def('<mask id="ecop" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/><path d="M800,470L980,470L980,640L842,640L800,600Z" fill="#000" filter="url(#soft)"/></mask>'); C.raw('<g mask="url(#ecop)">'); A.limb(C, 'pursuivant', 'n', [628, 592], -158, 2.0, { mirror: true, hide: ['crossbow'] }).draw(); C.raw('</g>');
  return C.svg();
};
