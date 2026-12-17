'use strict';
// Wax Tablet. Standing, head bowed over the open tablet he carries at his waist on his near palm; the far fist above it
// with the stylus, cutting. Seen from the knees up.
// Chain: the elementalist carries his open wax tablet -> he cuts the ward rune into the wax with his stylus, once for
// each Conjunction made: three already cut in a row, the fourth being cut now, a curl of wax lifting off the point ->
// each cut rune glows, and their light stands off him as a pale ward (every hero gains Ward for each Conjunction, up to
// four; Block).
// Anchors: the tablet's lower edge rests on his measured palm (the tablet is built from that point); the runes sit in the
// right leaf's own wax panel, spaced along it; the stylus runs along his far fist's own axis (aimed by the hand's turn)
// and its point is on the fourth rune's last stroke (the fist solved onto that); the wax curl lifts off that point.
// Layers: the ward's light behind him; hero; tablet (frames, wax, old writing, hinges, runes); his fingers over its lower
// edge; stylus; his fist over it; wax curl.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_sigils_on_the_skin', C = hy.card(id, { land: [520, 260], course: 'water' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'] }, sc = 1.42, at = [400, 548];
  let pose = { torso: 8, head: 26, thigh_n: -8, shin_n: 8, thigh_f: 10, shin_f: 4, hand_n: 70 };
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), [at[0] + 120, at[1] - 70], { sh: [-60, 20], el: [40, 140] }).pose;
  const pm = EL.hero(C, pose, at, sc, o).palm();
  // the tablet: two leaves side by side in one frame each, standing on his palm by the middle of its lower edge, leaning
  // back a little (its top edge narrower), turned a few degrees
  const W = 236, Hh = 150, rot = -5 * Math.PI / 180, base = [pm[0] + 4, pm[1] + 16];
  const T = (x, y) => { const k = 1 - 0.07 * (y / Hh), xx = x * k, yy = -y; return [base[0] + xx * Math.cos(rot) - yy * Math.sin(rot), base[1] + xx * Math.sin(rot) + yy * Math.cos(rot)]; };   // x across from the middle, y up from the lower edge
  const leaf = (x0, x1) => ({ out: [T(x0, 0), T(x1, 0), T(x1, Hh), T(x0, Hh)], wax: [T(x0 + 13, 13), T(x1 - 13, 13), T(x1 - 13, Hh - 13), T(x0 + 13, Hh - 13)], at: (u, v) => T(x0 + 13 + (x1 - x0 - 26) * u, 13 + (Hh - 26) * v) });
  const L = leaf(-W / 2, -4), Rr = leaf(4, W / 2);
  // the stylus point: on the right leaf, the fourth rune's place; the fist solved so the stylus held in it ends there
  const runeAt = [[0.27, 0.74], [0.73, 0.74], [0.27, 0.27], [0.73, 0.27]].map(([u, v]) => Rr.at(u, v)), rs = 44, tipP = [runeAt[3][0] + 6, runeAt[3][1] - rs * 0.12], Ls = 112, sa = 102;
  const gT = [tipP[0] - Math.cos(sa * Math.PI / 180) * Ls, tipP[1] - Math.sin(sa * Math.PI / 180) * Ls];
  // the reach and the hand's turn move each other (the grip swings round the wrist), so they are solved in turn
  for (let it = 0; it < 4; it++) { pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), gT, { sh: [-175, 10], el: [-10, 72], step: 3 }).pose;
    const g0 = EL.hero(C, pose, at, sc, o).grip(); pose = EL.aimFar(C, pose, at, sc, Math.atan2(tipP[1] - g0[1], tipP[0] - g0[0]) * 180 / Math.PI, Object.assign({ hmin: -180, hmax: 180 }, o)); }
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), ax = R.gripAxis(25);
  // the ward: a pale light standing off him all round, brightest at the tablet
  C.glow(base[0] - 30, base[1] - 150, 300, '#d8ecff', 0.45);
  R.put();
  C.glow(base[0], base[1] - Hh / 2, 170, '#e8f4ff', 0.5);
  // the leaves: wooden frames, lit along the top, shade at the foot; the wax dark and soft-sheened, old writing scratched
  // pale in the left leaf; cord hinges in the gap
  for (const lf of [L, Rr]) { C.cel(poly(lf.out), '#7a5230', { w: 4, tone: 0.3, hatch: 0.1, shadow: poly([lf.out[0], lf.out[1], T(0, 0)].length ? [T(-W, 0), T(W, 0), T(W, 26), T(-W, 26)] : []), light: poly([lf.out[3], lf.out[2], T(W, Hh - 10), T(-W, Hh - 10)]) });
    C.cel(poly(lf.wax), '#2a2622', { w: 2.6, tone: 0.1, hatch: 0 });
    C.raw(`<path d="M${f(lf.wax[3][0] + 8)},${f(lf.wax[3][1] + 10)}L${f(lf.wax[2][0] - 10)},${f(lf.wax[2][1] + 8)}" stroke="#6a645c" stroke-width="3" opacity="0.5"/>`); }
  for (let k = 0; k < 6; k++) { const v = 0.84 - k * 0.14, a = L.at(0.08, v), b = L.at(0.9 - 0.12 * (k % 2), v), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f(m[0] - 20)},${f(m[1] - 5)} ${f(m[0])},${f(m[1])}T${f(b[0])},${f(b[1])}" fill="none" stroke="#a89a84" stroke-width="1.6" opacity="0.6"/>`); }
  for (const v of [0.22, 0.78]) { const q = T(0, Hh * v); C.raw(`<path d="M${f(q[0] - 9)},${f(q[1] + 5)}Q${f(q[0])},${f(q[1] - 9)} ${f(q[0] + 9)},${f(q[1] + 5)}" fill="none" stroke="#140a06" stroke-width="6" stroke-linecap="round"/><path d="M${f(q[0] - 9)},${f(q[1] + 5)}Q${f(q[0])},${f(q[1] - 9)} ${f(q[0] + 9)},${f(q[1] + 5)}" fill="none" stroke="#b89a6a" stroke-width="3" stroke-linecap="round"/>`); }
  // the ward runes cut in the wax: three done and glowing from their grooves, the fourth part cut under the point
  runeAt.forEach((q, i) => { EL.glow(C, q, i === 3 ? 70 : 46, 'frost', i === 3 ? 0.95 : 0.6);
    EL.runeCut(C, 'ward', q, rs, { a: rot * 180 / Math.PI, groove: '#0c0a08', lip: i === 3 ? '#ffffff' : '#dff0ff', wall: '#4a4440', w: 5.5 });
    C.raw(`<g opacity="${i === 3 ? 0.9 : 0.55}">`); for (const st of EL.runePts('ward', q, rs, { a: rot * 180 / Math.PI })) C.raw(`<path d="${CK.pathD(st, false)}" fill="none" stroke="#cfe8ff" stroke-width="1.6"/>`); C.raw('</g>'); });
  // the uncut end of the fourth rune's last stroke (from the point on), still smooth wax: covered back over
  R.over(['hand_n']);
  // the stylus: a bone stylus through his fist along its axis, its point on the wax, its flat eraser end up behind his fist
  const tA = [g[0] - ax[0] * 30, g[1] - ax[1] * 30], tB = [tipP[0], tipP[1]], nn = [-ax[1], ax[0]];
  C.cel(poly([[tA[0] + nn[0] * 6, tA[1] + nn[1] * 6], [tB[0] + nn[0] * 1.5, tB[1] + nn[1] * 1.5], [tB[0] - nn[0] * 1.5, tB[1] - nn[1] * 1.5], [tA[0] - nn[0] * 6, tA[1] - nn[1] * 6]]), '#e2d6b8', { w: 3, tone: 0.3, hatch: 0, rough: false });
  C.cel(poly([[tA[0] + nn[0] * 9, tA[1] + nn[1] * 9], [tA[0] - nn[0] * 9, tA[1] - nn[1] * 9], [tA[0] - nn[0] * 7 - ax[0] * 12, tA[1] - nn[1] * 7 - ax[1] * 12], [tA[0] + nn[0] * 7 - ax[0] * 12, tA[1] + nn[1] * 7 - ax[1] * 12]]), '#d8caa8', { w: 3, tone: 0.3, hatch: 0, rough: false });
  R.over(['hand_f']);
  // a curl of wax shaved up off the point
  { const q = [tipP[0] + 3, tipP[1] + 1], A = [], B = []; for (let i = 0; i <= 10; i++) { const t = i / 10, an = Math.PI * (0.95 - 0.8 * t), rr = 9 + t * 5, w = 3.2 * Math.sin(Math.PI * t) + 0.4; const c = [q[0] + 10 + Math.cos(an) * rr, q[1] - 6 - Math.sin(an) * rr]; A.push([c[0] + Math.cos(an) * w, c[1] - Math.sin(an) * w]); B.push([c[0] - Math.cos(an) * w, c[1] + Math.sin(an) * w]); }
    C.raw(`<path d="${CK.pathD([...A, ...B.reverse()], true)}" fill="#4a443c" stroke="#0e0c0a" stroke-width="1.6"/><path d="${CK.pathD(A.slice(2, 8), false)}" fill="none" stroke="#8a847a" stroke-width="1.2"/>`); }
  C.glow(tipP[0], tipP[1], 30, '#ffffff', 0.8);
  return C.svg();
};
