'use strict';
// Patient Hunter. Stance SIT (2/2): full figure, small in a big dark, mirrored. clean_the_lock was a waist crop of hands at
// work; here his hands are still and his eyes are out on the dark.
// Chain: the Pursuivant sits on a crate in the dark -> his spanned, loaded bow lies along his thighs under his resting
// hands (turned on its side, so the prod stands up past his knees), bolt in the groove -> a shuttered lantern at his
// feet throws a small warm pool on the floor and up his front -> head up, eyes in the brim's shadow on the dark at the
// left -> far off in it, small faint pairs of foe eyes.
// 3D: the crate under him, its front toward us; the coat's back skirt hangs down over its front edge (the rig's back
// skirt, drawn after the crate); feet flat on the floor, knees ~90.
// Anchors: knees and feet measured (shin joints, lowest shin points); the bow from the measured near hip to past the
// knees; fists reached onto the stock and fore-end; the lantern beside the measured near foot.
// Layers: dark -> floor -> light pool -> crate -> figure -> bow -> bolt -> fists over -> lantern -> eyes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_patient_hunter', { land: [600, 420] });
  P.inkDefs(C);
  const s = 0.8, o = { at: [770, 392], scale: s, mirror: true, hide: ['crossbow'], skip: [A.RUN.pavise, A.RUN.guige, 1, 8, 14] }, base = { thigh_f: -70, shin_f: 70, thigh_n: -96, shin_n: 96, torso: -4, head: -6 };
  const R0 = A.hero(C, base, o), pv = R0.J('pelvis'), lo = b => R0.pts(b).reduce((a, q) => q[1] > a[1] ? q : a), fn = lo('shin_n'), ff0 = lo('shin_f');
  const FL = fn[1] - 4, kn = R0.J('shin_n'), kf = R0.J('shin_f');
  // the dark: everything outside the lantern's reach sinks
  C.def(`<radialGradient id="dk" gradientUnits="userSpaceOnUse" cx="${f(fn[0] - 40)}" cy="${f(FL - 170)}" r="600"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.45" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0.82"/></radialGradient>`);
  S.floorFade(C, FL - 50, { col: '#2a221c', op: 0.9, band: 90 });
  // ---- the crate: front face toward us, top and right side going back; planks, iron corner plates with rivets
  const cx0 = pv[0] - 104, cx1 = pv[0] + 128, cy0 = pv[1] + 14, dz = [30, -18];
  const front = [[cx0, cy0], [cx1, cy0], [cx1, FL + 6], [cx0, FL + 6]], top = [[cx0, cy0], [cx0 + dz[0], cy0 + dz[1]], [cx1 + dz[0], cy0 + dz[1]], [cx1, cy0]], side = [[cx1, cy0], [cx1 + dz[0], cy0 + dz[1]], [cx1 + dz[0], FL + 6 + dz[1]], [cx1, FL + 6]];
  const Dp = a => 'M' + a.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
  C.raw(`<ellipse cx="${f((cx0 + cx1) / 2 + 10)}" cy="${f(FL + 6)}" rx="${f((cx1 - cx0) / 2 + 30)}" ry="9" fill="#000" opacity="0.5"/>`);
  C.raw(`<path d="${Dp(side)}" fill="#2e2014" stroke="${INK}" stroke-width="2.6"/><path d="${Dp(top)}" fill="#7a5a3a" stroke="${INK}" stroke-width="2.6"/><path d="${Dp(front)}" fill="#5a4028" stroke="${INK}" stroke-width="3"/>`);
  for (let y = cy0 + 30; y < FL; y += 30) C.raw(`<path d="M${cx0 + 2},${y}L${cx1 - 2},${y}" stroke="#24160a" stroke-width="2.4"/><path d="M${cx0 + 4},${y + 3}L${cx1 - 4},${y + 3}" stroke="#8a6644" stroke-width="1.2" opacity="0.6"/>`);
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(cx0 + 10 + i * 16)},${f(cy0 + 8 + (i % 3) * 22)}q14,2 26,0" stroke="#2a1a0e" stroke-width="1" fill="none" opacity="0.6"/>`);
  for (const [x, y, sx, sy] of [[cx0, cy0, 1, 1], [cx1, cy0, -1, 1], [cx0, FL + 6, 1, -1], [cx1, FL + 6, -1, -1]]) { C.raw(`<path d="M${x},${y}L${x + sx * 22},${y}L${x + sx * 22},${y + sy * 7}L${x + sx * 7},${y + sy * 7}L${x + sx * 7},${y + sy * 22}L${x},${y + sy * 22}Z" fill="#3a3e42" stroke="${INK}" stroke-width="1.8"/>`); A.rivet(C, [x + sx * 4, y + sy * 4], 2.8); A.rivet(C, [x + sx * 15, y + sy * 4], 2.4); A.rivet(C, [x + sx * 4, y + sy * 15], 2.4); }
  // his coat's back skirt lies over the crate's top behind him and falls over its front edge in a couple of folds,
  // stopping well short of the floor (the crate shows below it)
  { const hp = pv, pts = [[hp[0] - 30, hp[1] - 20], [hp[0] + 70, hp[1] - 8], [hp[0] + 100, cy0 + 4], [hp[0] + 96, cy0 + 70], [hp[0] + 70, cy0 + 82], [hp[0] + 44, cy0 + 74], [hp[0] + 18, cy0 + 86], [hp[0] - 10, cy0 + 72], [hp[0] - 34, cy0 + 4]];
    C.raw(`<path d="${K.smooth(pts, true, 0.5)}" fill="#2c241e" stroke="${INK}" stroke-width="3"/><path d="M${f(hp[0] + 96)},${f(cy0 + 4)}Q${f(hp[0] + 40)},${f(cy0 - 2)} ${f(hp[0] - 30)},${f(cy0 + 4)}" stroke="#8a7a64" stroke-width="2.4" fill="none" opacity="0.7"/>`);
    for (const dx of [28, 60]) C.raw(`<path d="M${f(hp[0] + dx)},${f(cy0 + 8)}q6,30 -2,66" stroke="#120e0a" stroke-width="3" fill="none" opacity="0.8"/><path d="M${f(hp[0] + dx + 6)},${f(cy0 + 10)}q6,30 -2,62" stroke="#6a5a48" stroke-width="1.6" fill="none" opacity="0.6"/>`); }
  // ---- him, the bow along his thighs, his hands resting on it
  const butt = [pv[0] - 6, pv[1] - 30], nose = [Math.min(kn[0], kf[0]) - 130, kn[1] - 30];
  const rn = A.reach(C, base, 'n', A.lerp2(butt, nose, 0.22), o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const rf = A.reach(C, rn.pose, 'f', A.lerp2(butt, nose, 0.4), o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  const X = A.xbow(C, butt, nose, { k: 1.02, cant: 0.62, bend: 34, side: 1, seed: 6 });
  const bu = X.u, L2 = 1.9 * 101.28 * s, nk = X.nutP, tip2 = [nk[0] + bu[0] * L2, nk[1] + bu[1] * L2];
  A.bolt(C, [tip2[0], tip2[1] - 4], bu, L2, { w: 8, halo: 2, vane: '#e2d4ae' });
  R.over(['hand_n']); R.over(['hand_f']);
  // ---- the lantern at his feet: an iron box, horn panes glowing, the shutter half open toward the dark
  const lb = [fn[0] - 92, FL + 2], lw = 34, lh = 52;
  C.raw(`<ellipse cx="${f(lb[0] - 30)}" cy="${f(FL + 4)}" rx="150" ry="22" fill="#e8a040" opacity="0.18" filter="url(#fig)"/><ellipse cx="${f(lb[0] - 10)}" cy="${f(FL + 2)}" rx="60" ry="10" fill="#f0b050" opacity="0.22"/>`);
  C.raw(`<rect x="${f(lb[0] - lw / 2)}" y="${f(lb[1] - lh)}" width="${lw}" height="${lh}" fill="#f2c070" stroke="${INK}" stroke-width="2.6"/><rect x="${f(lb[0] - lw / 2 + 5)}" y="${f(lb[1] - lh + 6)}" width="${lw - 10}" height="${lh - 12}" fill="#ffe2a0" opacity="0.9"/>`);
  P.at(C, [lb[0] + 2, lb[1] - 14], 0, 0.7, C2 => AL_fire(C2));
  for (const x of [lb[0] - lw / 2, lb[0] + lw / 2]) A.fbar(C, [[x, lb[1] + 2], [x, lb[1] - lh - 2]], 5, { pal: A.PAL.iron, t: 0 });
  A.fbar(C, [[lb[0] - lw / 2 - 3, lb[1] - lh], [lb[0] + lw / 2 + 3, lb[1] - lh]], 6, { pal: A.PAL.iron, t: 2 });
  C.raw(`<path d="M${f(lb[0] - lw / 2 - 2)},${f(lb[1] - lh)}L${f(lb[0])},${f(lb[1] - lh - 18)}L${f(lb[0] + lw / 2 + 2)},${f(lb[1] - lh)}Z" fill="#3a3e42" stroke="${INK}" stroke-width="2.2"/><circle cx="${f(lb[0])}" cy="${f(lb[1] - lh - 24)}" r="6" fill="none" stroke="${INK}" stroke-width="3.4"/>`);
  C.raw(`<path d="M${f(lb[0] - lw / 2)},${f(lb[1] - lh + 4)}L${f(lb[0] - lw / 2 - 20)},${f(lb[1] - lh + 12)}L${f(lb[0] - lw / 2 - 20)},${f(lb[1] - 4)}L${f(lb[0] - lw / 2)},${f(lb[1] - 2)}Z" fill="#2a2d30" stroke="${INK}" stroke-width="2"/>`);   // the shutter, swung half open
  // the dark over it all except the lantern's reach, then the eyes far off in it
  C.raw(`<rect x="0" y="0" width="1120" height="612" fill="url(#dk)"/>`);
  K.eyes(C, [[120, 330, 0.42, 0.55], [205, 352, 0.38, 0.45], [62, 360, 0.34, 0.4]]);
  A.log('pv_patient_hunter', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} FL ${FL.toFixed(0)} kn ${kn.map(Math.round)} fn ${fn.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
function AL_fire(C2) { const AL = require('../parts_al'); AL.fireO(C2, [0, 0], 14, 26); }
