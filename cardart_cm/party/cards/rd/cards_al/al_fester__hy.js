'use strict';
// Blowfly (al_fester). Chain: close, from the waist, the alchemist cradles a stoneware jar in his far fist, its mouth
// tipped toward the foe, and has just pulled its bung with his near fist -> the blowflies pour out of the mouth in a
// droning stream -> they settle thick on the festering wound in the foe's chest, which has swollen green and runs
// (Apply Toxin; then double it).
// Anchors: the jar sits in the measured far fist (a point low on its body), its traced mouth (trace/al__fl_brinejar.json)
// tipped toward the foe's measured chest; the near fist is solved to a point just off the mouth and holds the bung;
// the stream starts at the mouth's centre and ends on the wound; the wound is on the foe's measured chest (clipped).
// Layers: foe -> wound and its runs (clipped) -> flies on the wound -> eyes -> the alchemist -> jar -> its dark mouth ->
// far fist over the jar -> bung -> near fist over it -> the stream of flies -> the big fly in front.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_fester', { land: [820, 280] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const F = hy.foe(C, 'doubled', { at: [900, 640], h: 500 }), wound = A.lerp2(F.chest, F.front, 0.3);
  // the festering wound: a swollen green-yellow sore with a dark rim, weeping down the cloak
  const PUS = { body: '#9aa830', core: '#f0ec9a', shade: '#3a4410' };
  A.onFoe(C, F, () => { const b = CK.blob(r, wound, 34, 12, 0.4, 0.8), b2 = CK.blob(r, [wound[0] - 3, wound[1] - 3], 20, 10, 0.4, 0.8);
    C.raw(`<path d="${A.DL(CK.catmull(b.concat([b[0]]), 3), true)}" fill="#3a4410" stroke="${INK}" stroke-width="2.2"/><path d="${A.DL(CK.catmull(b2.concat([b2[0]]), 3), true)}" fill="#a8b438"/><ellipse cx="${f(wound[0] - 8)}" cy="${f(wound[1] - 8)}" rx="7" ry="4" fill="#f0ec9a" opacity="0.9"/>`);
    for (let k = 0; k < 3; k++) A.run(C, [wound[0] - 18 + k * 16, wound[1] + 22], 50 + r() * 60, 3.4 + r() * 2, PUS); });
  for (const [dx, dy, a, k] of [[-20, -16, -30, 0.55], [14, -26, 20, 0.5], [22, 8, 70, 0.58], [-30, 14, 150, 0.5], [2, 22, 100, 0.45]]) A.fly(C, [wound[0] + dx, wound[1] + dy], a, k, { blur: false });
  A.foeEyes(C, F);
  // the alchemist from the waist, the jar cradled in his far fist at his chest
  const scale = 1.25, at = [250, 640], base = { torso: 4, head: 6 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const bf = A.reach(C, base, 'f', [414, 404], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const R0 = A.hero(C, bf.pose, o), ff = R0.fist('f');
  const id = 'fl_brinejar', gI = [470, 820], mI = A.cen(A.traced('fl_brinejar', 'mouth')), toW = A.ang(ff, wound) - 32;
  const H = A.hold(C, id, gI, mI, ff, toW, Math.hypot(mI[0] - gI[0], mI[1] - gI[1]) * 0.15, { skip: true }), mouth = A.tracedAt('fl_brinejar', 'mouth', H), mc = A.cen(mouth);
  const bn = A.reach(C, bf.pose, 'n', [mc[0] - 36, mc[1] - 40], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s);
  C.raw(`<path d="${A.DL(mouth, true)}" fill="#120c08" stroke="${INK}" stroke-width="2"/>`);
  R.over(['hand_f']);
  // the bung, just pulled, in his near fist: a tapered plug of cork, its wet end toward the mouth
  A.inImg(C, [0, 0], nf, A.ang(nf, mc) - 90, 1, C2 => { C2.cel(poly([[-9, 8], [-12, 34], [12, 34], [9, 8]]), '#b08a5a', { w: 2.4, tone: 0.2, hatch: 0.2, rough: false }); C2.raw(`<ellipse cx="0" cy="34" rx="12" ry="3.4" fill="#6a4a2a" stroke="${INK}" stroke-width="1.8"/><path d="M-6,14l-2,16M2,12l1,18" stroke="#7a5a34" stroke-width="1" opacity="0.7"/>`); });
  R.over(['hand_n']);
  // the stream of flies: out of the mouth, wavering, thickest near the jar and thinning toward the wound; each fly its
  // own size and heading, and a soft drone-haze along the way
  const path = [mc, [mc[0] + 80, mc[1] - 70], [A.lerp2(mc, wound, 0.6)[0], A.lerp2(mc, wound, 0.6)[1] - 24], [wound[0] - 74, wound[1] + 10]], PP = CK.catmull(path, 10), N = CK.normals(PP);
  S.smoke(C, path, 30, { col: '#6a6a50', shade: '#24241a', op: 0.22 });
  for (let i = 0; i < 16; i++) { const t = Math.pow((i + 0.5) / 16, 1.3), j = Math.round(t * (PP.length - 1)), sp = (26 + 50 * t) * (r() - 0.5) * 2, q = [PP[j][0] + N[j][0] * sp, PP[j][1] + N[j][1] * sp], d = PP[Math.min(PP.length - 1, j + 1)], a = Math.atan2(d[1] - PP[j][1], d[0] - PP[j][0]) * 180 / Math.PI + (r() - 0.5) * 70; A.fly(C, q, a, 0.42 + r() * 0.28); }
  // two nearer ones, drawn by the same fly as the swarm (only bigger, being nearer the eye): one leaving the jar's mouth,
  // one between him and the foe, banking down toward the wound with its wings a blur
  A.fly(C, [mc[0] + 54, mc[1] - 46], A.ang(mc, [mc[0] + 80, mc[1] - 70]) - 10, 0.95);
  const big = [A.lerp2(mc, wound, 0.56)[0], A.lerp2(mc, wound, 0.56)[1] + 34]; A.fly(C, big, A.ang(big, wound) + 6, 1.25);
  require('fs').appendFileSync(dbg, `fester bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} ff ${ff.map(Math.round)} nf ${nf.map(Math.round)} mouth ${mc.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
