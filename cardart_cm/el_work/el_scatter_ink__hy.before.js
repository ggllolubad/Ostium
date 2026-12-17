'use strict';
// Scroll. Striding in, the free arm flung back. Chain: the elementalist snaps his scroll open by its roller, the sheet flying out toward the foes -> the
// lines just written on it are still wet, and the snap throws the ink off the page's far edge in one broad torn sheet -> it fans out over
// the whole line -> every foe is spattered with water ink where it lands (2 of the attuned course to every foe).
// Anchors: the scroll's roller is in his far fist; the sheet is rooted along the scroll's own far edge (image points) and fans toward
// measured points of the three foes. Layers: foes; hero; scroll; his fist over the roller; per foe: its stain (in the foe), the
// ink on the page, the slung sheet.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_scatter_ink', C = hy.card(id, { land: [800, 300], course: 'water' });
  P.inkDefs(C);
  // the line of foes, nearest first drawn last
  const F3 = hy.foe(C, 'stand', { at: [1046, 598], h: 400, back: true });
  const F2 = hy.foe(C, 'stand', { at: [930, 602], h: 370, back: true });
  const F1 = hy.foe(C, 'recoil', { at: [800, 608], h: 420 });
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, pose = EL.aimFar(C, { torso: 18, head: -10, upperarm_f: -78, forearm_f: 4, upperarm_n: 50, forearm_n: 30, hand_n: 20, thigh_n: -48, shin_n: 54, thigh_f: 38, shin_f: 8 }, [190, 500], 1.0, -100, o);
  const R = EL.hero(C, pose, [190, 500], 1.0, o), ax = R.gripAxis(0), g = R.grip();
  // the scroll by its left roller, the roller through his fist, the sheet out to the right
  const gI = [205, 720], tI = [70, 330], s = 0.27, a = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - Math.atan2(tI[1] - gI[1], tI[0] - gI[0]) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q);
  P.ground(C, 250, 150, 600);
  R.put();
  // the snap: strokes off the sheet's far edge
  for (const q of [[1300, 420], [1300, 620], [1280, 820]]) { const p = T(q); P.dry(C, [[p[0] - 30, p[1] - 30], [p[0] + 10, p[1]], [p[0] - 20, p[1] + 34]], 6, C.pal[3], { dry: 1, op: 0.5, bristles: 3, body: false }); }
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the snap throws the page's wet ink off its far edge as ONE broad sheet: rooted along the whole edge (two points of
  // the scroll's own image), fanning out wide and thin toward the line of foes, torn into ragged tongues along its
  // leading edge, breaking into drops; where the first of it has landed, each foe's breast carries a wet blot
  const CK = require('../../card_kit'), IC = EL.INKC.water, e0 = T([1262, 318]), e1 = T([1300, 690]), c = [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2];
  const lands = [EL.onFoe(F1, 0.58, 0.3), EL.onFoe(F2, 0.64, 0.34), EL.onFoe(F3, 0.68, 0.3)], angs = lands.map(q => Math.atan2(q[1] - c[1], q[0] - c[0])), a0 = Math.min(...angs) - 0.2, a1 = Math.max(...angs) + 0.16;
  [[F1, 22], [F2, 18], [F3, 16]].forEach(([F, r], i) => EL.inFoe(C, F, () => EL.inkBlot(C, [lands[i][0] + 5, lands[i][1] + 7], r, 'water', { runs: 2 - (i % 2), a: -30 + i * 25 })));
  for (const [q, w] of [[[1040, 300], 12], [[1080, 470], 15], [[1100, 640], 11]]) { const p0 = T(q), p1 = T([1284, q[1] + 20]); P.dry(C, [p0, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 3], p1], w, IC.body, { dry: 0.7, op: 0.95, bristles: 5 }); }   // the ink still wet on the page, dragged to the edge
  // the sheet's reach at each angle: longest up and out over the line (clear air), short toward the first foe so its
  // hood and eyes stay clear; its leading edge torn into rounded tongues of uneven length with deep notches between
  const A0 = -1.0, A1 = Math.min(0.85, Math.max(...angs) + 0.1), Rr = a => 112 + 112 * Math.exp(-(((a + 0.4) / 0.55) ** 2)), hs = [0.6, 1, 0.45, 0.9, 0.7, 1, 0.5, 0.85], lead = [];
  hs.forEach((h, k) => { const a = A0 + (A1 - A0) * k / (hs.length - 1), R = Rr(a) * (0.7 + 0.3 * h); lead.push([c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]);
    if (k < hs.length - 1) { const am = a + (A1 - A0) / (hs.length - 1) * 0.5, Rm = Rr(am) * (0.76 + 0.1 * Math.min(h, hs[k + 1])); lead.push([c[0] + Math.cos(am) * Rm, c[1] + Math.sin(am) * Rm]); } });
  const sheetP = [e0, [e0[0] + Math.cos(A0) * 44, e0[1] + Math.sin(A0) * 44], ...lead, [e1[0] + Math.cos(A1) * 40, e1[1] + Math.sin(A1) * 40], e1];
  const sheet = CK.pathD(sheetP, true), gid = 'fs' + C.id_(), cid = 'fc2' + C.id_(), mid = -0.36;
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(c[0])}" y1="${f(c[1])}" x2="${f(c[0] + Math.cos(mid) * 200)}" y2="${f(c[1] + Math.sin(mid) * 200)}"><stop offset="0" stop-color="${IC.body}"/><stop offset="0.5" stop-color="#3f7ec0" stop-opacity="0.95"/><stop offset="1" stop-color="#a8cdea" stop-opacity="0.8"/></linearGradient><clipPath id="${cid}"><path d="${sheet}"/></clipPath>`);
  C.raw(`<path d="${sheet}" fill="url(#${gid})" stroke="${IC.dark}" stroke-width="2.2" stroke-linejoin="round"/><g clip-path="url(#${cid})">`);
  for (let k = 0; k < 9; k++) { const a = A0 + (A1 - A0) * (k + 0.5) / 9, r0 = 26 + (k % 3) * 12, r1 = Rr(a) * (0.55 + 0.3 * ((k * 5) % 7) / 7);
    C.raw(CK.drybrush(C.r, [[c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0], [c[0] + Math.cos(a + 0.05) * (r0 + r1) / 2, c[1] + Math.sin(a + 0.05) * (r0 + r1) / 2], [c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1]], k % 2 ? 7 : 4.5, k % 2 ? IC.dark : '#e4f0fa', { dry: 0.8, op: k % 2 ? 0.38 : 0.8, body: false, bristles: 3, profile: t => Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) })); }
  C.raw('</g>');
  // the drops it breaks into: toward each foe one heavy drop and a small one on the line from the sheet's edge to its
  // blot; a few strays off the tongues, every size different
  lands.forEach((h, i) => { const a = Math.max(A0 + 0.1, Math.min(A1 - 0.06, angs[i] - [0, 0.38, 0.26][i])), q = [c[0] + Math.cos(a) * (Rr(a) + 10), c[1] + Math.sin(a) * (Rr(a) + 10)], dv = [h[0] - q[0], h[1] - q[1]];
    EL.drop(C, [q[0] + dv[0] * 0.34, q[1] + dv[1] * 0.34], [9, 8, 7][i], 'water', [dv[0], dv[1] + 30]); EL.drop(C, [q[0] + dv[0] * 0.7 + 6, q[1] + dv[1] * 0.7], [4, 4.6, 3.2][i], 'water', [dv[0], dv[1] + 40]); });
  [[0.06, 20, 4], [0.24, 30, 2.6], [0.42, 16, 5.4], [0.6, 30, 3], [0.8, 18, 3.8], [0.95, 14, 2.4]].forEach(([t, d, r]) => { const a = A0 + (A1 - A0) * t; EL.drop(C, [c[0] + Math.cos(a) * (Rr(a) + d), c[1] + Math.sin(a) * (Rr(a) + d)], r, 'water', [Math.cos(a), Math.sin(a) + 0.5]); });
  return C.svg();
};
