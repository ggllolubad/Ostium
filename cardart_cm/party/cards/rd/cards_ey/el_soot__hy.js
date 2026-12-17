'use strict';
// Soot (exhaust set, Elementalist; Volatile that grows with the exhausted pile).
// Chain: what has burnt has left soot -> the Elementalist's thumb is black with it -> he drags the thumb down a foe's
// chest, leaving a broad black smear, powdery at its edges, a little of it sifting off -> under the soot his attuned
// ink (water, as the attuned cards draw it) shows wet and glossy in the smear's middle: the foe is made Volatile.
// Anchor: his near thumb's tip (the rig's own measured fingertip, R.tipOf('thumb')), solved onto a point of the foe's
// chest; the foe is placed first from its measured chest; the smear runs from above down to the thumb's tip and is
// clipped to the foe's own outline.
// Layers: foe -> the smear's powder halo -> the smear -> the ink through it -> sifting soot -> hero -> soot on his thumb.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), EL = require('../parts_el'), Y = require('../parts_ey'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('el_soot', { land: [700, 300], course: 'water' }); P.inkDefs(C); Y.defs(C);
  const o = { hide: ['sign', 'book', 'upperarm_f', 'forearm_f', 'hand_f'] }, sc = 1.5, at = [430, 560];
  // the foe: big, close, its chest where the smear goes
  const F = hy.foe(C, 'stand', { at: [830, 680], h: 560 });
  const T = [F.chest[0] - 4, F.chest[1] + 70], S0 = [T[0] - 10, T[1] - 160];
  let pose = { torso: 16, head: 12, hand_n: 40 };
  const rp = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.tipOf('thumb'), T, { sh: [-150, 40], el: [0, 70], step: 3 }); pose = rp.pose;
  // the smear, clipped to the foe: a powdery grey halo, the black body of soot thick where the thumb pressed hardest
  const path = [S0, [S0[0] + 9, S0[1] + 45], [T[0] - 6, T[1] - 60], [T[0] + 2, T[1] - 18], T], r = C.r;
  EL.inFoe(C, F, () => {
    // the soot: where the thumb first pressed, a broad blot; then the drag, a thumb wide, skipping where it lifted;
    // a grey film of loose soot round it all
    C.raw(`<path d="${Y.D(CK.blob(r, [S0[0] + 2, S0[1] + 10], 26, 12, 0.4, 1.15), true)}" fill="#5e5854" opacity="0.45" filter="url(#eyb2)"/>`);
    C.raw(CK.drybrush(r, path, 54, '#6a6460', { dry: 0.95, op: 0.45, body: false, bristles: 12, profile: t => 0.9 - 0.3 * t }));
    C.raw(`<path d="${Y.D(CK.blob(r, [S0[0] + 2, S0[1] + 12], 18, 11, 0.35, 1.2), true)}" fill="#1e1a18" opacity="0.92"/>`);
    C.raw(CK.drybrush(r, path, 36, '#1e1a18', { dry: 0.7, op: 0.95, bristles: 18, profile: t => 1 - 0.35 * t }));
    C.raw(CK.drybrush(r, path.map(q => [q[0] - 9, q[1]]), 12, '#4a4542', { dry: 0.95, op: 0.55, body: false, bristles: 5 }));
    // the ink, wet in the smear's middle: two glossy streaks along it, the lower one running
    EL.inkStroke(C, [Y.lerp(S0, T, 0.18), Y.lerp(S0, T, 0.3), Y.lerp(S0, T, 0.42)].map(q => [q[0] + 3, q[1]]), 7, 'water', { drips: 0, pool: false });
    EL.inkStroke(C, [Y.lerp(S0, T, 0.55), Y.lerp(S0, T, 0.7), Y.lerp(S0, T, 0.88)].map(q => [q[0] + 2, q[1]]), 9, 'water', { drips: 1, pool: true });
    // soot dust round it
    let s2 = ''; for (let k = 0; k < 60; k++) { const q = Y.lerp(S0, T, r()), d = (r() - 0.5) * 70; s2 += `<circle cx="${f(q[0] + d)}" cy="${f(q[1] + (r() - 0.5) * 10)}" r="${f(0.6 + r() * 1.6)}" fill="${r() < 0.5 ? '#0c0a0a' : '#5a5450'}" opacity="${f(0.4 + r() * 0.4)}"/>`; } C.raw(s2);
  });
  // a little soot sifting off below his thumb
  { let s2 = ''; for (let k = 0; k < 26; k++) { const y = T[1] + 14 + Math.pow(r(), 0.8) * 120, x = T[0] - 6 + (r() - 0.5) * 18 * (1 + (y - T[1]) / 80); s2 += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.7 + r() * 1.3)}" fill="#1a1616" opacity="${f(0.7 - (y - T[1]) / 260)}"/>`; } C.raw(s2); }
  const R = EL.hero(C, pose, at, sc, o); R.put();
  // his thumb, black with soot: a dark film over its tip and pad, powdery at its edge
  { const t = R.tipOf('thumb'), pm = R.palm(), u = [t[0] - pm[0], t[1] - pm[1]], L = Math.hypot(u[0], u[1]), d = [u[0] / L, u[1] / L], c = [t[0] - d[0] * 9, t[1] - d[1] * 9];
    C.raw(`<path d="${Y.D(CK.blob(r, c, 9, 9, 0.35, 0.8, Math.atan2(d[1], d[0])), true)}" fill="#141010" opacity="0.85"/><path d="${Y.D(CK.blob(r, [c[0] - d[0] * 8, c[1] - d[1] * 8], 7, 8, 0.4, 0.8), true)}" fill="#2a2624" opacity="0.5"/>`); }
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ d: Math.round(rp.d), T, chest: F.chest })); for (const q of [T, S0, F.chest]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
