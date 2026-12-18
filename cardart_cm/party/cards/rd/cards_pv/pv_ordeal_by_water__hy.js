'use strict';
// Ordeal by Water. Stance DUNK (new): leaning over a stone font, near fist hauling a bound foe up out of it by the hood,
// far fist braced on the rim. Mirrored, him at the right.
// Chain: the Pursuivant hauls the bound, hooded foe up out of the font by the scruff of its hood -> black water pours off
// its hood and sleeves in sheets and drops back into the basin, ringing the surface -> its wrists are roped behind its
// back (it Confesses to Water).
// 3D: the font between them, a lathe-turned stone basin on a stem, its water's face seen a little from above; the foe
// bent over it from the left, its head hauled up above the water; he leans in over the right side of the rim.
// Anchors: the foe measured (head, hood crown, chest); his near fist reached onto the hood's back; the pours start on
// the hood's lower edge and the measured sleeve, and end on the water's surface ellipse.
// Layers: floor -> font back -> water -> foe -> bound arms + rope -> pours and drops -> font front rim -> him -> fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), FX = require('../fx_common'), { hy, f, INK } = K;
hy.FOE_POSES.pv_ordeal = { lean: 32, head: 46, squash: 0.92, F: [[-30, -330], [-10, -240]] };
module.exports = () => {
  const C = hy.card('pv_ordeal_by_water', { land: [600, 320] });
  P.inkDefs(C);
  S.floorFade(C, 470, { col: '#3e3226', op: 0.85, band: 90 });
  const fc = [640, 604], H = 214, rr = 100, wy = fc[1] - H + 8;
  C.raw(`<ellipse cx="${fc[0]}" cy="${fc[1] + 2}" rx="80" ry="10" fill="#000" opacity="0.5"/>`);
  // the font: stone, a broad foot, a stem, a deep bowl with a thick rim
  AL.lathe(C, fc, [[0, 62], [16, 56], [26, 34], [124, 30], [142, 52], [180, 88], [H - 6, rr], [H, rr]], { e: 0.24, col: '#7a7670', dark: '#2e2c2a', lite: '#b8b2a8', spec: '#e8e4dc', top: 'inside', inside: '#0a0a0c', w: 3 });
  // the black water inside the rim, rings spreading where the pours land
  C.raw(`<ellipse cx="${fc[0]}" cy="${wy}" rx="${rr - 12}" ry="${(rr - 12) * 0.24}" fill="#08090c"/>`);
  for (const [dx, r] of [[-30, 14], [-30, 26], [-30, 40], [10, 16], [10, 30]]) C.raw(`<ellipse cx="${fc[0] + dx}" cy="${wy}" rx="${r}" ry="${r * 0.24}" fill="none" stroke="#8aa0b4" stroke-width="1.6" opacity="${f(0.7 - r / 80)}"/>`);
  // the foe, hauled up over it
  const F = hy.foe(C, 'pv_ordeal', { at: [420, 604], h: 470, flip: true });
  // its arms bound behind its back: from the shoulders by the hood along the top of its bent back to the rump (the
  // upper-left bend of its shape), the forearms crossed there, rope round both wrists, the knot, its end hanging down the
  // back side; drawn in the foe's own dark cloth with a soft fold and a thin rim on the lit side only
  const ol = []; F.outline.forEach((q, i) => { const r = F.outline[(i + 1) % F.outline.length], n = Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / 4); for (let j = 0; j < n; j++) ol.push(A.lerp2(q, r, j / n)); });   // densified
  const top = x => ol.filter(q => Math.abs(q[0] - x) < 14).reduce((a, q) => (q[1] < a[1] ? q : a), [x, 1e9]);
  const rump = ol.reduce((a, q) => (-0.62 * q[0] - 0.78 * q[1] > -0.62 * a[0] - 0.78 * a[1] ? q : a)), sh0 = top(F.head[0] - 70);
  const DK = require('../../dyn_kit'), cloth = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1), clothD = DK.mix(cloth, '#000000', 0.35);
  const W = [rump[0] + 22, rump[1] + 22];
  const arm = (sh, el, wr, r0, r1, col, rim) => { const pts = [sh, el, wr], Lf = [], Rt = [];
    for (let i = 0; i < pts.length; i++) { const a2 = pts[Math.max(0, i - 1)], b2 = pts[Math.min(2, i + 1)], d = [b2[0] - a2[0], b2[1] - a2[1]], l = Math.hypot(d[0], d[1]), n = [-d[1] / l, d[0] / l], r = [r0, (r0 + r1) / 2 + 2, r1][i]; Lf.push([pts[i][0] + n[0] * r, pts[i][1] + n[1] * r]); Rt.push([pts[i][0] - n[0] * r, pts[i][1] - n[1] * r]); }
    const dd = K.smooth([...Lf, ...Rt.reverse()], true, 0.5);
    C.raw(`<path d="${dd}" fill="${col}" stroke="#000" stroke-opacity="0.5" stroke-width="1.6"/>`);
    C.raw(`<path d="${K.smooth([A.lerp2(sh, el, 0.3), el, A.lerp2(el, wr, 0.6)], false, 0.5)}" stroke="#000" stroke-width="3" opacity="0.35" fill="none"/>`);   // a soft fold
    if (rim) C.raw(`<path d="${K.smooth(Lf, false, 0.5)}" stroke="${C.pal[3]}" stroke-width="2" opacity="0.55" fill="none"/>`);
    // the sleeve end at the wrist, a fist poking out of it
    C.raw(`<circle cx="${f(wr[0])}" cy="${f(wr[1])}" r="${f(r1 + 1)}" fill="${col}" stroke="#000" stroke-opacity="0.5" stroke-width="1.4"/>`); };
  const k2 = 470 / 600;
  const mx = (sh0[0] + W[0]) / 2, tm = top(mx);
  arm([sh0[0] + 6, sh0[1] + 20], [mx + 6, tm[1] + 22], [W[0] - 8, W[1] + 10], 17 * k2, 11 * k2, clothD, false);
  arm([sh0[0] - 4, sh0[1] + 16], [mx - 2, tm[1] + 13], [W[0] + 10, W[1] - 2], 18 * k2, 12 * k2, cloth, true);
  for (let i = 0; i < 4; i++) { const c = [W[0] - 6 + i * 5, W[1] - 4 + i * 3]; S.rope(C, [[c[0] - 4, c[1] - 18], [c[0] + 2, c[1]], [c[0] - 2, c[1] + 18]], 6, { col: '#b8a074', dark: '#4e3a20', lite: '#e6d6a8' }); }
  S.knot(C, [W[0] - 16, W[1] + 4], 7, 0.5, { col: '#b8a074', dark: '#4e3a20' });
  S.rope(C, [[W[0] - 18, W[1] + 8], [W[0] - 34, W[1] + 50], [W[0] - 40, W[1] + 96]], 5, { col: '#b8a074', dark: '#4e3a20', lite: '#e6d6a8' });
  const wr = W;
  // water pouring off the hood's lower edge and its hanging sleeve, back into the basin; beads breaking off
  const hb = [F.head[0] + 18, F.head[1] + 54], WC = { body: '#6a8298', core: '#e4eef8', shade: '#2a3a4c', edge: '#0c141e' };   // the font's dark water, lit at its core
  FX.pourDrops(C, [hb, [hb[0] + 6, (hb[1] + wy) / 2], [hb[0] + 2, wy - 2]], { w0: 30, wMax: 34, breakAt: 0.85, nb: 5, col: WC });
  FX.pourDrops(C, [[F.top[0] - 8, F.top[1] + 18], [F.top[0] - 4, (F.top[1] + wy) / 2], [F.top[0] - 10, wy - 2]], { w0: 20, wMax: 24, breakAt: 0.8, nb: 4, col: WC });
  { const el = [W[0] - 26, W[1] + 10]; FX.pourDrops(C, [[el[0], el[1] + 4], [el[0] - 14, el[1] + 80], [el[0] - 20, 598]], { w0: 10, wMax: 14, breakAt: 0.5, nb: 4, col: WC }); C.raw(`<ellipse cx="${f(el[0] - 4)}" cy="602" rx="34" ry="6" fill="#6a8094" opacity="0.5"/>`); }   // and off its bound sleeve onto the floor
  for (const [x, y, r] of [[hb[0] - 26, hb[1] + 10, 4], [hb[0] + 30, hb[1] + 22, 3.4], [hb[0] - 14, hb[1] + 46, 5], [F.top[0] + 14, F.top[1] + 40, 3.6]]) AL.clearBead(C, [x, y], r, [0, 1], { col: { body: '#9ab0c4', core: '#ffffff', shade: '#3a5068', edge: '#10202e' } });
  // ---- him, leaning in over the right side of the rim
  const s = 0.8, o = { at: [820, 362], scale: s, mirror: true, hide: ['crossbow'] }, base = { torso: 30, head: 12 };
  const crown = ol.filter(q => Math.abs(q[0] - (F.head[0] + 10)) < 16).reduce((a, q) => (q[1] < a[1] ? q : a), [0, 1e9]), scruff = [crown[0], crown[1] + 6];
  const rn = A.reach(C, base, 'n', scruff, o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const rim = [fc[0] + rr - 18, wy - 10], rf = A.reach(C, rn.pose, 'f', [rim[0], rim[1] - 8], o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  // the hood bunched in his fist: a few folds pulled up into it
  { const nf = R.fist('n'); for (const [dx, dy] of [[-14, 16], [0, 20], [12, 14]]) C.raw(`<path d="M${f(nf[0] + dx)},${f(nf[1] + dy)}q${-dx * 0.4},${-8} ${-dx * 0.2},${-16}" stroke="${C.pal[3]}" stroke-width="2" fill="none" opacity="0.5"/>`); }
  R.over(['hand_n']); R.over(['hand_f']);
  { const ff = R.fist('f'); C.raw(`<ellipse cx="${f(ff[0] - 4)}" cy="${f(rim[1] + 6)}" rx="20" ry="5" fill="#000" opacity="0.4"/>`); }   // contact shadow where his fist grips the rim
  A.log('pv_ordeal_by_water', `rump ${rump.map(Math.round)} sh0 ${sh0.map(Math.round)} ff ${R.fist('f').map(Math.round)} rim ${rim.map(Math.round)} rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} head ${F.head.map(Math.round)} scruff ${scruff.map(Math.round)} wy ${wy}`);
  return C.svg();
};
