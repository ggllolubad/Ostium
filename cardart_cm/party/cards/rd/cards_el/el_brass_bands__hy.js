'use strict';
// Astrolabe. Standing, head tipped back, the far arm raised high in front of him with the astrolabe held up by its
// ring in his fist; the near hand holds his open book at his breast. Seen from the knees up.
// Chain: night; two bright stars stand close together low in the sky (a conjunction) -> the elementalist hangs his
// astrolabe from his raised fist and sights along its rule -> the line of sight runs from his eye down the rule to the
// pair: he has them (raise the Conjunction cap; Focus).
// Anchors: his eye is the measured eye point; the astrolabe is held by its ring (image point) in his measured far fist and
// turned (solved) until its rule's own line (measured from the cut-out's rule ends) runs back through his eye; the
// stars lie on that same line, further out.
// Layers: stars and their light; the line of sight; hero; astrolabe; his fist over the cord.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_brass_bands', C = hy.card(id, { land: [900, 90], course: 'lightning' });
  P.inkDefs(C);
  // the rule's line in the cut-out: from its lower end through the pivot to its upper end
  const pvI = [383, 660], rA = [45, 770], rB = [720, 545], ringI = [383, 226], a0 = Math.atan2(rB[1] - rA[1], rB[0] - rA[0]) * 180 / Math.PI;
  const s = 0.176, c = (pvI[1] - ringI[1]) * s;
  // he holds it up by its ring in his raised far fist (the cord left out), turned so its rule points from his eye up to
  // the stars: the arm and the turn are solved together so the rule's line runs back through his eye, the disc stands
  // clear of his face (pivot at least 104 px out along the line) and the line climbs 12..40 degrees
  const o = { hide: ['sign', 'book'] }, sc = 1.55, at = [290, 610];
  const base = Object.assign({ torso: -6, head: -16, thigh_n: -8, shin_n: 8, thigh_f: 10, shin_f: 4, hand_f: 10 }, EL.HANG);
  let pose, th = 0, best = 1e9;
  for (let ua = -180; ua <= -90; ua += 3) for (let fa = 0; fa <= 72; fa += 4) { const p = Object.assign({}, base, { upperarm_f: ua, forearm_f: fa }), R0 = EL.hero(C, p, at, sc, o), g0 = R0.grip(), e0 = R0.eye();
    for (let t = -28; t <= 6; t += 0.5) { const r = t * Math.PI / 180, pv0 = [g0[0] - Math.sin(r) * c, g0[1] + Math.cos(r) * c], an = (a0 + t) * Math.PI / 180, e = Math.abs((pv0[0] - e0[0]) * Math.sin(an) - (pv0[1] - e0[1]) * Math.cos(an)), d = (pv0[0] - e0[0]) * Math.cos(an) + (pv0[1] - e0[1]) * Math.sin(an);
      if (d > 122 && e < best) { best = e; th = t; pose = p; } } }
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), eye = R.eye();
  const pv = P.pinAt(ringI, g, th, s, pvI), u = [Math.cos((a0 + th) * Math.PI / 180), Math.sin((a0 + th) * Math.PI / 180)];
  console.warn('astrolabe turned ' + th + ' deg; rule misses the eye by ' + best.toFixed(1) + ' px');
  const S1 = [eye[0] + u[0] * 560, eye[1] + u[1] * 560], S2 = [S1[0] + 34, S1[1] - 16];
  // the conjunction: two stars close together on the line of sight, far out; a few dim ones about them
  for (const [q, r] of [[[S1[0] - 180, S1[1] - 70], 1.6], [[S1[0] + 140, S1[1] - 110], 1.8], [[S1[0] + 60, S1[1] + 120], 1.4], [[S1[0] - 330, S1[1] - 40], 1.5], [[S1[0] + 230, S1[1] + 30], 1.3]]) { C.glow(q[0], q[1], 16, '#dfe8ff', 0.5); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${r}" fill="#f0f4ff"/>`); }
  C.glow(S1[0] + 10, S1[1] - 6, 120, '#ffe8a8', 0.7);
  for (const [q, r, col] of [[S1, 6, '#fff2c0'], [S2, 4.6, '#d8e6ff']]) { C.glow(q[0], q[1], 46, col, 1); C.glow(q[0], q[1], 18, '#ffffff', 1); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${r}" fill="#ffffff" stroke="${col}" stroke-width="2"/>`); }
  // the line of sight: a faint shaft of the stars' light down onto the rule and on to his eye
  { const a = [S1[0] - u[0] * 30, S1[1] - u[1] * 30], b = [eye[0] + u[0] * 12, eye[1] + u[1] * 12], gid = 'ls' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"><stop offset="0" stop-color="#fff2c0" stop-opacity="0.45"/><stop offset="1" stop-color="#fff2c0" stop-opacity="0.05"/></linearGradient>`);
    C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="url(#${gid})" stroke-width="3" stroke-dasharray="14 9"/>`); }
  R.put();
  // the astrolabe held up by its ring in his fist, turned to the line (the cord above the ring left out)
  EL.glow(C, pv, 90, 'lightning', 0.45);
  EL.pinPart(C, id, ringI, g, th, s, [[0, 168], [768, 168], [768, 1044], [0, 1044]]);
  const rb = P.pinAt(ringI, g, th, s, rB), ra = P.pinAt(ringI, g, th, s, rA);
  C.raw(`<path d="M${f(ra[0])},${f(ra[1] - 2)}L${f(rb[0])},${f(rb[1] - 2)}" stroke="#fff6d0" stroke-width="2" opacity="0.7"/>`); C.glow(rb[0], rb[1], 24, '#fff4c8', 0.8);
  R.over(['hand_f']);
  return C.svg();
};
