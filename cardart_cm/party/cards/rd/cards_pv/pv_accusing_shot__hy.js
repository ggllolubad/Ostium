'use strict';
// Accusing Shot. Stance DOWNSHOT (new): standing on a stone ledge, cheek shot aimed steeply down at a foe below.
// Figure-left, high ground.
// Chain: the Pursuivant on the ledge looses down at the foe below -> his far fist on the fore-end still clenches his
// writ against the stock (parchment crushed in the fingers, hanging below the bow with its curl, a red seal swinging on
// its ribbon) -> the bolt has broken the foe's ward (a see-through shell round it, bright along its arc): a ragged hole
// where it went through, cracks branching from it, flakes falling -> the bolt sunk in the foe's chest beyond, blood.
// 3D: the ledge's top at his soles (lit top face, front face of coursed stone dropping off the frame); the lower floor
// in front of it fading off; the foe on that floor.
// Anchors: aim() for him; the writ hung from the MEASURED far fist; the bolt on the line from the muzzle to the foe's
// chest; the ward's hole where that line meets its arc.
// Layers: lower floor -> ledge -> foe -> ward -> bolt + blood -> him -> writ -> far fist over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_accusing_shot', { land: [780, 430] });
  P.inkDefs(C);
  S.floorFade(C, 500, { col: '#3e3226', op: 0.88, band: 80 });
  // the ledge: a stone block, its top at his soles, its front face of coursed stone off the bottom of the frame
  const s = 0.6, o = { at: [220, 252], scale: s, bow: 'loosed' }, LT = 252 + 304 * s - 4;
  S.slab(C, -20, 400, LT - 14, LT + 6, { col: '#6e6860', inset: 40, bottom: 640 });
  for (let y = LT + 46; y < 612; y += 42) C.raw(`<path d="M0,${y}L396,${y}" stroke="#1e1a16" stroke-width="2.4" opacity="0.8"/>`);
  for (const [x, y0] of [[120, LT + 6], [300, LT + 6], [60, LT + 46], [220, LT + 46], [350, LT + 46], [150, LT + 88], [300, LT + 88], [80, LT + 130], [250, LT + 130]]) C.raw(`<path d="M${x},${y0 + 2}L${x + 2},${y0 + 40}" stroke="#1e1a16" stroke-width="2.4" opacity="0.8"/>`);
  C.raw(`<ellipse cx="420" cy="612" rx="60" ry="14" fill="#000" opacity="0.4"/>`);
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const Q = A.aim(C, {}, o, { butt: [hj[0] + 22 * s, hj[1] - 40 * s], deg: 34, ua: [-180, 180, 6], fa: [-160, 40, 6], bend: [-150, 5], wrist: [-180, 180] });
  const m = Q.B.boltTip;
  // the foe below and its ward
  const F = hy.foe(C, 'recoil', { at: [800, 612], h: 360 });
  const tg = [F.chest[0] - 6, F.chest[1] - 4], u0 = [tg[0] - m[0], tg[1] - m[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  const W = A.wardShell(C, [F.chest[0] + 10, F.chest[1] - 20], 170, Math.atan2(-u[1], -u[0]), [tg[0] - u[0] * 170, tg[1] - u[1] * 170], { seed: 3 });
  const ts = A.crossings(F.outline, m, u), en = [m[0] + u[0] * ts[0], m[1] + u[1] * ts[0]];
  const L = 1.9 * 101.28 * 0.62, tip = [en[0] + u[0] * 40, en[1] + u[1] * 40];
  P.blood(C, [en[0] + 2, en[1] + 4], 10, { runs: 1, run: 44, fleck: 0 });
  A.bolt(C, tip, u, L, { w: 10, keep: [38, L + 5], halo: 3, vane: '#e2d4ae' });
  A.trailBack(C, [tip[0] - u[0] * L, tip[1] - u[1] * L], u, Math.hypot(tip[0] - u[0] * L - m[0], tip[1] - u[1] * L - m[1]) - 20, { n: 3, spread: 7, op: 0.4 });
  // him with the rig's bow hidden; my bow laid along the measured stock line (butt at his cheek, canted so its prod and
  // string show, just loosed)
  const RH = A.hero(C, Q.pose, Object.assign({}, o, { hide: ['crossbow'] })); RH.put();
  const B = Q.B, bl = Math.hypot(B.stir[0] - B.butt[0], B.stir[1] - B.butt[1]), nose = [B.butt[0] + B.dir[0] * bl, B.butt[1] + B.dir[1] * bl];
  const X = A.xbow(C, B.butt, nose, { k: 0.9, cant: 0.62, bend: 22, loosed: true, side: -1, seed: 4 });
  // the writ crushed round the fore-end under his far fist: a crumpled sheet folded round the tiller, its ends sticking
  // out above and below, fold creases, the red seal hanging on its ribbon beneath
  const ff = RH.fist('f'), un = [-B.dir[1], B.dir[0]], W2 = (a, b) => [ff[0] + B.dir[0] * a + un[0] * b, ff[1] + B.dir[1] * a + un[1] * b];
  // a band of parchment wrapped round the fore-end under his fist (its outer face showing rows of ink), one torn end
  // fluttering free above with a curl; no folds or holes
  const band = [W2(-22, -20), W2(22, -18), W2(24, 20), W2(-20, 22)];
  C.raw(`<path d="M${band.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#ece0c4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
  for (let i = 0; i < 4; i++) { const b0 = -14 + i * 9; C.raw(`<path d="M${f(W2(-18, b0)[0])},${f(W2(-18, b0)[1])}L${f(W2(18, b0 + 1)[0])},${f(W2(18, b0 + 1)[1])}" stroke="#4a3a2a" stroke-width="1.6" stroke-dasharray="${5 + i},3" opacity="0.8"/>`); }
  { const e0 = W2(-18, -20), e1 = W2(14, -18), up = [-un[0], -un[1]], tipA = [e0[0] + up[0] * 34 - B.dir[0] * 10, e0[1] + up[1] * 34 - B.dir[1] * 10], tipB = [e1[0] + up[0] * 44 - B.dir[0] * 4, e1[1] + up[1] * 44 - B.dir[1] * 4];
    C.raw(`<path d="M${f(e0[0])},${f(e0[1])}Q${f(e0[0] + up[0] * 20 - 10)},${f(e0[1] + up[1] * 20)} ${f(tipA[0])},${f(tipA[1])}L${f(tipA[0] + 8)},${f(tipA[1] - 4)}L${f(tipB[0] - 6)},${f(tipB[1] + 6)}L${f(tipB[0])},${f(tipB[1])}Q${f(e1[0] + up[0] * 24 + 10)},${f(e1[1] + up[1] * 24)} ${f(e1[0])},${f(e1[1])}Z" fill="#f2e6cc" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
    C.raw(`<path d="M${f(tipA[0])},${f(tipA[1])}q-6,-10 4,-14q8,2 4,10" stroke="${INK}" stroke-width="2" fill="#e8dcc0"/>`);
    for (let i = 0; i < 2; i++) { const q0 = A.lerp2(e0, tipA, 0.4 + i * 0.25), q1 = A.lerp2(e1, tipB, 0.4 + i * 0.25); C.raw(`<path d="M${f(q0[0] + 3)},${f(q0[1])}L${f(q1[0] - 3)},${f(q1[1])}" stroke="#4a3a2a" stroke-width="1.4" stroke-dasharray="4,3" opacity="0.75"/>`); } }
  { const sa = W2(6, 22), se = [sa[0] + 4, sa[1] + 44]; C.raw(`<path d="M${f(sa[0])},${f(sa[1])}Q${f(sa[0] + 8)},${f(sa[1] + 22)} ${f(se[0])},${f(se[1])}" stroke="${INK}" stroke-width="5.5" fill="none"/><path d="M${f(sa[0])},${f(sa[1])}Q${f(sa[0] + 8)},${f(sa[1] + 22)} ${f(se[0])},${f(se[1])}" stroke="#9a2a1a" stroke-width="3.4" fill="none"/><circle cx="${f(se[0])}" cy="${f(se[1] + 9)}" r="11" fill="#a02818" stroke="${INK}" stroke-width="2.2"/><circle cx="${f(se[0])}" cy="${f(se[1] + 9)}" r="5.5" fill="none" stroke="#5a0e0a" stroke-width="1.6"/>`); }
  RH.over(['hand_f']); RH.over(['hand_n']);
  A.log('pv_accusing_shot', `d ${Q.d.toFixed(1)} m ${m.map(Math.round)} en ${en.map(Math.round)} hole ${W.hole.map(Math.round)} ff ${ff.map(Math.round)}`);
  return C.svg();
};
