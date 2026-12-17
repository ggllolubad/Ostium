'use strict';
// Scroll. Striding in, the free arm flung back. Chain: the elementalist snaps his scroll open by its roller, the sheet
// flying out toward the foes -> the lines written last, nearest the far roller, are still wet: they run on the page and
// over the roller -> the snap throws that ink off the roller's outer edge as separate strings and gouts, each one the end
// of a wet line, each thinning to a thread and breaking into drops -> three of them come down on the three foes, a wet
// blot where each has landed (2 of the attuned course to every foe).
// Anchors: the scroll's roller is in his far fist; the wet lines lie on the page's own written lines and the strings
// root on the far roller's own outer edge (trace/el__el_scatter_ink.json: lines w0..w6, edge, outer); three strings end
// on measured points of the foes' breasts. Layers: foes; hero; scroll; his fist over the roller; the blots (in the
// foes); the wet lines and their runs on the page; the strings and drops.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_scatter_ink', C = hy.card(id, { land: [800, 300], course: 'water' });
  P.inkDefs(C);
  // the line of foes, nearest first drawn last
  const F3 = hy.foe(C, 'stand', { at: [1056, 598], h: 400, back: true });
  const F2 = hy.foe(C, 'stand', { at: [940, 602], h: 384, back: true });
  const F1 = hy.foe(C, 'stand', { at: [778, 608], h: 396 });
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, pose = EL.aimFar(C, { torso: 18, head: -10, upperarm_f: -78, forearm_f: 4, upperarm_n: 50, forearm_n: 30, hand_n: 20, thigh_n: -48, shin_n: 54, thigh_f: 38, shin_f: 8 }, [172, 500], 1.0, -100, o);
  const R = EL.hero(C, pose, [172, 500], 1.0, o), ax = R.gripAxis(0), g = R.grip();
  // the scroll by its left roller, the roller through his fist, the sheet out to the right
  const gI = [205, 720], tI = [70, 330], s = 0.27, a = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - Math.atan2(tI[1] - gI[1], tI[0] - gI[0]) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q);
  P.ground(C, 232, 150, 600);
  R.put();
  // the snap: strokes off the sheet's far edge
  for (const q of [[1300, 420], [1300, 620], [1280, 820]]) { const p = T(q); P.dry(C, [[p[0] - 30, p[1] - 30], [p[0] + 10, p[1]], [p[0] - 20, p[1] + 34]], 6, C.pal[3], { dry: 1, op: 0.5, bristles: 3, body: false }); }
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // ---- the ink. Everything is measured on the scroll's own image: the written lines, the line where the sheet runs
  // onto the far roller, and the roller's outer edge.
  const S = require('../surf'), CK = require('../../card_kit'), TR = S.feats('el__' + id).lines, IC = EL.INKC.water;
  const outerAt = (p, d) => { let best = null; for (let k = 0; k < TR.outer.length - 1; k++) { const a = TR.outer[k], b = TR.outer[k + 1], ex = b[0] - a[0], ey = b[1] - a[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-6) continue; const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den, u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den; if (t > 0 && u >= -0.02 && u <= 1.02 && (!best || t < best.t)) best = { t, q: [p[0] + d[0] * t, p[1] + d[1] * t] }; } return best && best.q; };
  // the snap's direction on the card: square off the far roller, away from the sheet
  const o0 = T(TR.outer[0]), o1 = T(TR.outer[TR.outer.length - 1]), rl = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]), snap = [(o1[1] - o0[1]) / rl, -(o1[0] - o0[0]) / rl];
  // each wet line: the last part of a written line, carried on in its own direction over the roller to the roller's
  // outer edge (the five lines above the seal). [line, where its wet part starts, unused]
  const outerY = y => { const L = TR.outer; for (let k = 0; k < L.length - 1; k++) if ((L[k][1] - y) * (L[k + 1][1] - y) <= 0) { const u = (y - L[k][1]) / (L[k + 1][1] - L[k][1]); return [L[k][0] + (L[k + 1][0] - L[k][0]) * u, y]; } return L[L.length - 1]; };
  const wet = [[0, 0.6, null], [1, 0.86, null], [2, 0.48, null], [3, 0.8, null], [4, 0.66, null]].map(([i, k, ry]) => { const L = TR['w' + i], n = L.length, k0 = Math.round(n * k), e = L[n - 1], b = L[n - 9], dl = Math.hypot(e[0] - b[0], e[1] - b[1]), d = [(e[0] - b[0]) / dl, (e[1] - b[1]) / dl], rootI = ry ? outerY(ry) : outerAt(e, d);
    const mid = ry ? [[e[0] + d[0] * 60, e[1] + d[1] * 60 + 14], [(e[0] + rootI[0]) / 2 + 30, (e[1] + rootI[1]) / 2 + 10]] : [[(e[0] + rootI[0]) / 2, (e[1] + rootI[1]) / 2 + 5]];
    return { page: L.slice(k0).filter((q, j) => j % 3 === 0).concat([e]).map(T), over: mid.map(T), root: T(rootI) }; });
  const lands = [EL.onFoe(F1, 0.62, 0.2), EL.onFoe(F2, 0.62, 0.22), EL.onFoe(F3, 0.66, 0.2)];
  [[F1, 21], [F2, 17], [F3, 16]].forEach(([F, r], i) => EL.inFoe(C, F, () => EL.inkBlot(C, [lands[i][0] + 4, lands[i][1] + 5], r, 'water', { runs: 2 - (i % 2), a: -30 + i * 25 })));
  // the page still wet at its far end: the ink soaking out round each wet line, the line itself fattening toward the
  // edge and carried over the roller, a run or two creeping down the page from it
  for (const w of wet) C.raw(`<path d="${CK.pathD(CK.catmull(w.page.concat(w.over, [w.root]), 6), false)}" fill="none" stroke="${IC.body}" stroke-width="18" stroke-linecap="round" opacity="0.2" filter="url(#soft)"/>`);
  wet.forEach((w, i) => { if (i === 1 || i === 3) return; const q = w.page[Math.floor(w.page.length * [0.5, 0, 0.3, 0, 0.72][i])]; EL.run(C, [q[0], q[1] + 1], [22, 0, 34, 0, 13][i], [2.3, 0, 2.9, 0, 1.8][i], 'water'); });
  const rw = [10, 6.5, 9, 11.5, 8];   // each string's half-width where it leaves the roller
  wet.forEach((w, i) => EL.ribbon(C, w.page.concat(w.over, [w.root]), t => (1.3 + 1.2 * t + (rw[i] * 0.7 - 2.5) * Math.pow(t, 7)) * Math.min(1, 0.25 + t / 0.1), 'water', { seed: 3 + i, ends: 'none', streaks: 2, edge: 1.0, res: 6 }));
  // the strings: every one leaves the roller along the snap (each thrown a little higher or flatter) and falls in its
  // own arc. Three come down on the three foes, the further the foe the higher the string; the second is a small gout
  // thrown high that breaks up in the air, the fourth a heavy one that breaks up short of the line. Drop sizes are in px, all different.
  const arc = (root, end, tilt) => { const k = tilt * Math.PI / 180; return EL.fallPath(root, end, [snap[0] * Math.cos(k) - snap[1] * Math.sin(k), snap[0] * Math.sin(k) + snap[1] * Math.cos(k)], 10); };
  const plan = [
    { to: lands[2], tilt: 4, brk: 0.7, neck: 0.15, beads: [[0.3, 0.36], [0.5, 0.24]], drops: [[0.77, 3], [0.84, 7.5], [0.91, 2.2], [0.97, 4.6]], bit: 0.725 },
    { to: [wet[1].root[0] + 150, wet[1].root[1] - 96], tilt: -20, brk: 0.5, neck: 0.34, beads: [[0.4, 0.5]], drops: [[0.64, 5.5], [0.8, 2.2], [0.97, 3.6]], bit: 0.55 },
    { to: lands[1], tilt: -10, brk: 0.66, neck: 0.2, beads: [[0.38, 0.3], [0.58, 0.42]], drops: [[0.79, 6], [0.87, 2.4], [0.955, 8.5]], bit: 0.745 },
    { to: [wet[3].root[0] + 96, wet[3].root[1] + 30], tilt: 14, brk: 0.56, neck: 0.4, beads: [[0.46, 0.46]], drops: [[0.7, 9], [0.84, 3], [1, 5.4]], bit: 0 },
    { to: lands[0], tilt: 8, brk: 0.68, neck: 0.24, beads: [[0.44, 0.44]], drops: [[0.77, 3.4], [0.88, 7], [0.96, 2.4]], bit: 0 },
  ];
  plan.forEach((pl, i) => EL.strand(C, arc(wet[i].root, pl.to, pl.tilt), rw[i], 'water', Object.assign({ seed: 2 + i * 3, px: true, thread: 2.1 }, pl)));
  return C.svg();
};
