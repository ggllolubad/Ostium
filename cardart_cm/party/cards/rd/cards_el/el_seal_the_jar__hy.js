'use strict';
// Sealing Wax. Waist up, the far arm out level, the near arm hanging.
// Chain: a stroke of toxin ink lies wet across the foe's breast -> black wax has been dripped on the middle of it ->
// the elementalist has pressed his seal into the wax with the stamp in his fist and is lifting it straight back off: a
// domed black seal with a pressed rim and the toxin rune standing in it -> under the wax the ink stays wet and glossy
// (it does not fall this round).
// Anchor: the stamp in his far fist. The seal lies on the stamp's own axis, a hand's breadth beyond its face; the foe is
// placed FROM the seal (EL.foeOn), so the seal is on its breast; the ink stroke runs from the foe's measured front edge
// to its back and is clipped to its cloak.
// Layers: foe; ink stroke and its runs (inside the foe's outline); the seal; the hero; the stamp; his fist over it.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_seal_the_jar', C = hy.card(id, { land: [640, 300], course: 'toxin' });
  P.inkDefs(C);
  const base = Object.assign({ torso: 10, head: -4, upperarm_f: -84, forearm_f: 6, hand_f: 0, thigh_n: -20, shin_n: 22, thigh_f: 18 }, EL.HANG);
  const sc = 1.7, at = [90, 660], o = { hide: ['sign', 'book'], hand: 'hand_f' }, pose = EL.aimFar(C, base, at, sc, -162, o, 0);
  const R = EL.hero(C, pose, at, sc, o);
  const g = R.grip(), ax = R.gripAxis(0), d = [-ax[0], -ax[1]], s = 0.2 * sc / 1.1, gI = [300, 262], faceI = [136, 786], L = Math.hypot(faceI[0] - gI[0], faceI[1] - gI[1]) * s;
  const face = [g[0] + d[0] * L, g[1] + d[1] * L], sr = 44;
  // the seal: on the stamp's line, just beyond its lifted face; the foe stands so that point is on its breast
  const c = [face[0] + d[0] * 104, face[1] + d[1] * 104];
  const F = EL.foeOn(C, 'stand', c, 0.44, { h: 560 });
  // the toxin ink across the breast, front edge to back, wet; then the wax on its middle
  const a0 = EL.onFoeY(F, c[1] - 30, 0.06), a1 = EL.onFoeY(F, c[1] + 34, 0.95);
  EL.glow(C, c, 120, 'toxin', 0.7);
  EL.inFoe(C, F, () => EL.inkStroke(C, [a0, [c[0] - 40, c[1] - 10], [c[0] + 30, c[1] + 12], a1], 40, 'toxin', { drips: 2 }));
  EL.waxSeal(C, c, sr, { col: '#24202a', dark: '#06040a', lit: '#7a7486', rune: 'toxin' });
  // a thread of soft wax still drawn out between seal and stamp, sagging, about to part
  R.put();
  for (const k of [-1, 0, 1]) { const q = [-d[1] * k * 24, d[0] * k * 24]; P.dry(C, [[face[0] + d[0] * 62 + q[0], face[1] + d[1] * 62 + q[1]], [face[0] + d[0] * 14 + q[0], face[1] + d[1] * 14 + q[1]]], 5, C.pal[3], { dry: 1, op: 0.6, bristles: 3, body: false }); }
  const a = Math.atan2(d[1], d[0]) * 180 / Math.PI - Math.atan2(faceI[1] - gI[1], faceI[0] - gI[0]) * 180 / Math.PI;
  EL.pinPart(C, id, gI, g, a, s, [[170, 0], [470, 0], [470, 320], [300, 870], [-10, 870], [-10, 600]]);
  R.over(['hand_f']);
  return C.svg();
};
