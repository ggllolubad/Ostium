'use strict';
// Overdraw. Close crop on the bow at the instant of loosing. Chain: the Pursuivant's fists on the stock at the left edge
// (the rig's arms, the rest of him cropped off) -> the steel prod, bent far past safe: its tips swept back much further
// than a span ever takes them, the string just slipping off the nut and whipping forward -> the strain splits the tiller
// at the prod's lashing: a long crack with a pale fresh face and two lips, a splinter flying off, the hemp bridle
// fraying (a Fouled Bolt: the bow is damaged).
// 3D: seen from above and a little to the side, the bow pointing right and slightly up, so the prod lies across the
// card and shows its bend broadside. Drawn by me (fbar forms) from the measured fists.
// Layers: figure (bow hidden) -> far prod arm -> string -> tiller -> crack, splinter -> bridle -> near prod arm ->
// fists over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), X = require('../parts_ex'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_overdraw', { land: [820, 140] });
  P.inkDefs(C);
  const s = 2.1, o = { at: [10, 600], scale: s, hide: ['crossbow'] };
  const R0 = A.hero(C, {}, o);
  const fn = R0.fist('n'), ff = R0.fist('f');
  const u0 = [ff[0] - fn[0], ff[1] - fn[1]], ul = Math.hypot(...u0), u = [u0[0] / ul, u0[1] / ul], n = [-u[1], u[0]];
  const T = (a, b = 0) => [fn[0] + u[0] * a + n[0] * b, fn[1] + u[1] * a + n[1] * b];
  R0.put();
  const PR = ul + 260, span = 300;
  // the prod: bent far back, its tips swept back toward the butt (a deep C), thick at the middle, tapering
  const arm = sg => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(T(PR - 170 * Math.pow(t, 1.6) - 30 * t, sg * span * Math.sin(t * Math.PI / 2) * (1 - 0.15 * t))); } return pts; };
  const prodF = arm(-1), prodN = arm(1);
  A.fbar(C, prodF, prodF.map((_, i) => 34 - 18 * i / 10), { pal: A.PAL.steel, t: 9, dents: 2, seed: 2 });
  // the string: off the nut, whipping forward straight across between the tips (a blur of its last position behind)
  const tF = prodF[10], tN = prodN[10];
  C.raw(`<path d="M${f(tF[0])},${f(tF[1])}L${f(tN[0])},${f(tN[1])}" stroke="#2e2416" stroke-width="9" stroke-linecap="round"/><path d="M${f(tF[0])},${f(tF[1])}L${f(tN[0])},${f(tN[1])}" stroke="#cbbd98" stroke-width="6" stroke-linecap="round"/>`);
  { const nut = T(ul + 40); for (const [k, op] of [[0.35, 0.35], [0.65, 0.2]]) { const a = A.lerp2(tF, nut, k), b = A.lerp2(tN, nut, k); C.raw(`<path d="M${f(tF[0])},${f(tF[1])}L${f(A.lerp2(a, b, 0.5)[0])},${f(A.lerp2(a, b, 0.5)[1])}L${f(tN[0])},${f(tN[1])}" stroke="#e8dcc4" stroke-width="3" fill="none" opacity="${op}"/>`); } }
  // the tiller from behind the fists to the prod: dark walnut with form and grain
  A.fbar(C, [T(-120), T(ul * 0.5), T(PR + 30)], [64, 60, 54], { pal: A.PAL.wood, t: 16, grain: 8, seed: 4 });
  // the split: from the lashing back along the tiller, two lips with the pale torn wood between, widening at the prod
  { const a = T(PR - 10, -6), b = T(PR - 220, 4), mid = T(PR - 110, -2), nn = n;
    const lipA = [a, T(PR - 60, -12), mid, T(PR - 170, -4), b], lipB = [T(PR - 10, 10), T(PR - 60, 6), T(PR - 110, 6), T(PR - 170, 6), b];
    C.raw(`<path d="M${[...lipA, ...lipB.slice().reverse()].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#e0c08a" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
    C.raw(`<path d="M${lipA.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#1a0e06" stroke-width="2" fill="none"/>`);
    for (let i = 1; i < 8; i++) { const p = A.lerp2(T(PR - 20, 0), b, i / 8); C.raw(`<path d="M${f(p[0])},${f(p[1] - 3)}L${f(p[0] + 8)},${f(p[1] + 3)}" stroke="#8a6a44" stroke-width="1.4"/>`); }
    // the splinter flying off, up and forward, and a few chips
    X.woodChip(C, T(PR + 40, -150), -30, 2.2); X.woodChip(C, T(PR - 40, -110), 20, 1.2); X.woodChip(C, T(PR + 90, -70), 60, 0.9); }
  // the bridle: hemp turns round the tiller's nose, some broken and fraying out
  for (let i = 0; i < 8; i++) { const x = PR - 34 + i * 9, broken = i % 3 === 1, a = T(x, -34), b = T(x + 4, 34);
    if (broken) { C.raw(`<path d="M${f(a[0])},${f(a[1])}l${f(-8)},${f(-22)}M${f(b[0])},${f(b[1])}l${f(6)},${f(20)}" stroke="#cbbd98" stroke-width="3" stroke-linecap="round"/>`); continue; }
    C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#3a3020" stroke-width="7"/><path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#cbbd98" stroke-width="4.6"/>`); }
  A.fbar(C, prodN, prodN.map((_, i) => 34 - 18 * i / 10), { pal: A.PAL.steel, t: 9, dents: 2, seed: 3 });
  // the strain on the steel: a hard glint at the bend of each arm
  const HX = require('../parts_hx'); HX.glint(C, prodN[4], 30, -60); HX.glint(C, prodF[4], 22, 60);
  R0.over(['hand_n', 'hand_f']);
  A.log('pv_overdraw', `fn ${fn.map(Math.round)} ff ${ff.map(Math.round)} prod ${T(PR).map(Math.round)}`);
  return C.svg();
};
