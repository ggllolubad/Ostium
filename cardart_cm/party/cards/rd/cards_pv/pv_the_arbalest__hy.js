'use strict';
// The Arbalest. Stance HAUL (new): stooped over his pack, knees bent, both fists lifting a long heavy bow. Mirrored, no foe.
// Chain: the Pursuivant (his own bow out of the picture) stoops over his open leather pack -> hauls out a second, far
// heavier crossbow in both fists: a much longer tiller, a thick steel prod, an iron stirrup, the windlass's pulley
// blocks bolted at its butt -> its oilcloth wrapping (dark waxed cloth, glossy, creased) sliding off the prod end and
// hanging down back into the pack's mouth.
// 3D: the bow lifted diagonally before him, butt up in his fists at chest height, nose down toward the pack; turned so
// the prod shows across it (cant 0.7).
// Anchors: the bow's frame T(a, b) from xbow(); both fists reached onto the stock near the butt; the oilcloth from the
// measured prod tips down into the pack's measured mouth.
// Layers: floor -> pack back -> figure -> bow -> pulleys -> oilcloth -> pack front + flap -> fists over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_the_arbalest', { land: [470, 260] });
  P.inkDefs(C);
  S.floorFade(C, 470, { col: '#3e3226', op: 0.85, band: 90 });
  const butt = [752, 286], nose = [360, 372], s = 0.82, o = { at: [840, 372], scale: s, mirror: true, hide: ['crossbow'] }, base = { torso: 30, head: 16, thigh_f: -30, shin_f: 40, thigh_n: -10, shin_n: 30 };
  const L = Math.hypot(nose[0] - butt[0], nose[1] - butt[1]), u = [(nose[0] - butt[0]) / L, (nose[1] - butt[1]) / L], T = (a, b = 0) => [butt[0] + u[0] * a - u[1] * b, butt[1] + u[1] * a + u[0] * b];
  // the pack: a leather bag on the floor, its mouth open toward the bow, the back wall first
  const pk = [330, 598], mouth = [[220, 500], [430, 488]];
  C.raw(`<ellipse cx="${pk[0]}" cy="${pk[1] + 4}" rx="140" ry="16" fill="#000" opacity="0.45"/>`);
  C.raw(`<path d="M${mouth[0][0]},${mouth[0][1]}Q325,${mouth[0][1] - 34} ${mouth[1][0]},${mouth[1][1]}L${mouth[1][0] - 8},${mouth[1][1] + 20}Q325,482 ${mouth[0][0] + 10},${mouth[0][1] + 18}Z" fill="#1a100a" stroke="${INK}" stroke-width="2.6"/>`);
  const rn = A.reach(C, base, 'n', T(34), o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const rf = A.reach(C, rn.pose, 'f', T(150), o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  // ---- the arbalest: a longer, thicker bow than his own (k 1.45), the stirrup big
  const X = A.xbow(C, butt, nose, { k: 1.45, cant: 0.72, bend: 30, loosed: true, side: -1, seed: 9 });
  // the windlass's pulley blocks bolted either side of the butt: iron cheeks round a sheave, a hook below
  for (const sg of [-1, 1]) { const c = T(26, sg * 30); A.drum(C, c, 15, { sq: 0.7, bv: [-0.4, 0.2], rivets: 5 }); A.rivet(C, c, 4.5, '#6a7076'); A.fbar(C, [T(10, sg * 18), T(42, sg * 18)], 8, { pal: A.PAL.iron, t: 2 }); }
  // ---- the oilcloth: draped over the prod end, sliding off it and hanging down into the pack's mouth; waxed sheen
  const tA = X.tipA, tB = X.tipB, lowTip = tA[1] > tB[1] ? tA : tB, hiTip = tA[1] > tB[1] ? tB : tA;
  const ex = [lowTip[0] + 4, lowTip[1] + 6];
  const Am = T(L * 0.64), Nm = T(L * 0.92), ad = (p, d) => [p[0] + d[0], p[1] + d[1]];
  const cl = [ad(Am, [-6, -30]), ad(Am, [34, 4]), ad(Am, [40, 60]), ad(ex, [44, 10]), ad(ex, [30, 40]), [400, 512], [330, 524], [262, 504], ad(ex, [-56, 4]), ad(Nm, [8, 44]), ad(Nm, [-4, 4]), ad(Am, [-70, -40])];
  const cd = K.smooth(cl, true, 0.5), gid = 'oc' + C.id_();
  C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5e5c3a"/><stop offset="0.5" stop-color="#383a20"/><stop offset="1" stop-color="#1c1c10"/></linearGradient>`);
  C.raw(`<path d="${cd}" fill="url(#${gid})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  { const cid = 'occ' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${cd}"/></clipPath>`); let g = `<g clip-path="url(#${cid})">`;
    const folds = [[ad(Am, [0, -10]), [340, 514]], [ad(Am, [-40, -24]), [292, 508]], [ad(Am, [26, 20]), ad(ex, [20, 30])], [ad(Nm, [6, 20]), ad(ex, [-30, 4])]];
    for (const [a2, b2] of folds) g += `<path d="M${f(a2[0])},${f(a2[1])}Q${f((a2[0] + b2[0]) / 2 + 14)},${f((a2[1] + b2[1]) / 2 - 8)} ${f(b2[0])},${f(b2[1])}" stroke="#0e0e06" stroke-width="6" fill="none" opacity="0.65"/><path d="M${f(a2[0] + 7)},${f(a2[1] - 3)}Q${f((a2[0] + b2[0]) / 2 + 22)},${f((a2[1] + b2[1]) / 2 - 12)} ${f(b2[0] + 7)},${f(b2[1] - 3)}" stroke="#d8d8b0" stroke-width="2.6" fill="none" opacity="0.6"/>`;
    g += '</g>'; C.raw(g); }
  // its peeled-back edge: a lit hem along the top where it is sliding off the steel
  C.raw(`<path d="M${[ad(Am, [-6, -30]), ad(Am, [-70, -40]), ad(Nm, [-4, 4])].map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#c8c8a0" stroke-width="2.4" fill="none" opacity="0.7"/>`);
  // a cord that bound the bundle, slipped loose
  S.rope(C, [T(L * 0.56, -22), T(L * 0.58, 6), [T(L * 0.58, 6)[0] + 6, T(L * 0.58, 6)[1] + 46], [T(L * 0.56, 0)[0] - 6, T(L * 0.56, 0)[1] + 84]], 5, { col: '#b8a074', dark: '#4e3a20', lite: '#e6d6a8' });
  // ---- the pack's front: thick leather, a stitched seam, creases, the flap thrown back with its strap and buckle
  C.raw(`<path d="M${mouth[0][0] + 10},${mouth[0][1] + 18}Q325,482 ${mouth[1][0] - 8},${mouth[1][1] + 20}Q470,540 452,${pk[1]}L206,${pk[1] + 2}Q192,540 ${mouth[0][0] + 10},${mouth[0][1] + 18}Z" fill="#6a4428" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<path d="M224,534Q325,514 440,526" stroke="#e8c8a0" stroke-width="1.6" stroke-dasharray="5 4" fill="none" opacity="0.8"/><path d="M236,556l60,22M330,548l14,44M400,552q16,14 30,40" stroke="#2a180a" stroke-width="2.4" fill="none" opacity="0.7"/>`);
  C.raw(`<path d="M${mouth[1][0] - 6},${mouth[1][1] + 4}Q492,450 532,500Q522,548 482,566Q462,526 ${mouth[1][0] - 8},${mouth[1][1] + 20}Z" fill="#7a5032" stroke="${INK}" stroke-width="2.6"/>`);   // flap thrown back
  A.fbar(C, [[500, 508], [512, 566], [508, 604]], 11, { pal: { base: '#5a3a22', dark: '#24140a', lite: '#9a7050', edge: '#c8a070' }, t: 2 });
  C.raw(`<rect x="500" y="552" width="20" height="16" rx="3" fill="none" stroke="#3a3020" stroke-width="5"/><rect x="500" y="552" width="20" height="16" rx="3" fill="none" stroke="#c8a050" stroke-width="2.6"/>`);
  R.over(['hand_n']); R.over(['hand_f']);
  A.log('pv_the_arbalest', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} L ${L.toFixed(0)} tips ${X.tipA.map(Math.round)} ${X.tipB.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
