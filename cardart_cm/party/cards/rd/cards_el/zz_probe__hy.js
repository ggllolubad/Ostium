'use strict';
// Wildfire. Seen wide, the whole figure: the elementalist carries the amphora tipped at his hip, his far fist on its upper
// handle, his near palm under its belly, walking it along as it pours.
// Chain: from the amphora's mouth his fire ink pours to the floor -> he has laid it as a trail along the floor past the
// feet of three foes -> where it ran under the middle foe it has caught: the fire climbs the middle foe's hem and cloak and it recoils, and the fire runs both
// ways along the trail to the foes beside it, licking up their hems; toward him the trail is still wet and unlit
// (Volatile now; the Rite: a Conjunction on one foe sets the foes beside it alight).
// Anchors: the amphora is placed from his pelvis and his far fist is solved onto its upper handle (image point on the
// handle), his near palm onto its belly's underside (image point on its outline); the pour leaves its mouth (image point)
// and falls to the floor where the trail begins; the trail lies on the floor line and runs under each foe's measured
// feet; the flames stand on the trail and climb the foes' measured fronts (foeFront).
// Layers: floor; trail (wet part, then the burning part); foes; the middle foe's cloak lit, charred and burning (clipped to
// its outline), tongues off its front edge, smoke off its back; flames on the trail; hero; amphora;
// his fists over it; pour; smoke.
const A = require('../parts_al'), K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_chain_of_sigils', C = hy.card(id, { land: [820, 420], course: 'fire' });
  P.inkDefs(C);
  const floor = 590, fc = EL.INKC.fire;
  P.ground(C, 560, 620, floor + 4);
  // the hero, whole, carrying the amphora at his hip
  const o = { hide: ['sign', 'book'] }, sc = 0.86, at = [250, 432];
  let pose = { torso: 8, head: 10, thigh_n: -16, shin_n: 14, thigh_f: 14, shin_f: 4, hand_n: 60 };
  const pv = EL.hero(C, pose, at, sc, o).J('pelvis'), s = 0.2, rot = 118, aC = [pv[0] + 118, pv[1] - 8], cI = [268, 520], T = q => P.pinAt(cI, aC, rot, s, q);
  const handle = T([62, 210]), belly = T([372, 700]), mouth = T([268, 38]);
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R1 => R1.grip(), handle, { sh: [-140, 40], el: [0, 72] }).pose;
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.palm(), [belly[0] + 2, belly[1] + 8], { sh: [-100, 60], el: [0, 140] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pm = R.palm();
  console.warn('handle off ' + Math.round(Math.hypot(g[0] - handle[0], g[1] - handle[1])) + ' palm off ' + Math.round(Math.hypot(pm[0] - belly[0], pm[1] - belly[1] - 8)) + ' feet ' + R.J('foot_n').map(Math.round));
  // the trail: from where the pour lands, along the floor under the three foes' feet and on past them; lying flat, a
  // thin glossy band that wanders a little, wider where it pooled
  const land = [mouth[0] + 56, floor + 6], FX = [640, 830, 1020], trail = [];
  for (let x = land[0]; x <= 1130; x += 14) trail.push([x, floor + 6 + 5 * Math.sin(x * 0.02) + 3 * Math.sin(x * 0.051)]);
  const tw = x => 4 + 2 * Math.sin(x * 0.07) ** 2 + (Math.abs(x - land[0]) < 30 ? 6 : 0);
  const band = [...trail.map(q => [q[0], q[1] - tw(q[0]) * 0.5]), ...trail.slice().reverse().map(q => [q[0], q[1] + tw(q[0])])];
  C.raw(`<path d="${smooth(band, true, 0.3)}" fill="${fc.body}" stroke="${fc.dark}" stroke-width="1.8"/><path d="${CK.pathD(trail.filter(q => q[0] < 560).map(q => [q[0], q[1] - 1.5]), false)}" stroke="${fc.lit}" stroke-width="1.8" fill="none" opacity="0.85" stroke-dasharray="22 10"/>`);
  // the foes: the middle one stands in the burning heart, the two beside it catching
  const foes = FX.map((x, i) => hy.foe(C, i === 1 ? 'recoil' : 'stand', { at: [x, floor + 4], h: [380, 410, 370][i] }));
  // the burning part of the trail: a scorched band under the fire
  C.raw(`<path d="${smooth(band.filter(q => q[0] > 560), true, 0.3)}" fill="#2a1006" opacity="0.7"/>`);
  // the middle foe has caught where the trail ran under it: the fire climbs its hem and cloak. Everything on the cloak is
  // drawn inside its own silhouette (EL.inFoe), so the flames take the cloak's outline; they reach its breast and stop
  // well short of the hood (its eyes stay clear). It recoils from them, leaning back.
  { const F = foes[1], hem = [EL.onFoe(F, 0.01, -0.1), EL.onFoe(F, 0.01, 1.1)].sort((p, q) => p[0] - q[0]), hw = hem[1][0] - hem[0][0], fh = 410 * 0.56;
    EL.inFoe(C, F, () => {
      // the cloak lit from the fire below: orange light rising up it, strongest at the hem
      const gid = 'cl' + C.id_(), top = EL.onFoe(F, 0.75, 0.5); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(floor)}" x2="0" y2="${f(top[1])}"><stop offset="0" stop-color="#ff8a2a" stop-opacity="0.55"/><stop offset="0.55" stop-color="#c8661c" stop-opacity="0.22"/><stop offset="1" stop-color="#c8661c" stop-opacity="0"/></linearGradient>`);
      C.raw(`<rect x="${f(hem[0][0] - 60)}" y="${f(top[1])}" width="${f(hw + 120)}" height="${f(floor - top[1] + 10)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`);
      // char creeping up behind the flames: a ragged dark band at the hem
      S.charOn(C, [EL.onFoe(F, 0.16, -0.05), EL.onFoe(F, 0.19, 0.5), EL.onFoe(F, 0.15, 1.05)], 22, { inward: [EL.onFoe(F, 0.02, 0.5)[0], floor] });
      // the flames: real fire (the house orange) standing on the hem, tallest at its front where the trail ran in,
      // licking up the cloak to its breast; clipped to the cloak so its tongues are cut by its outline
      A.fireO(C, [hem[0][0] + hw * 0.42, floor + 8], hw * 0.95, fh, { n: 6, smoke: 0, drift: 0.1, embers: 0, lets: 0 });
      A.fireO(C, [hem[0][0] + hw * 0.2, floor + 6], hw * 0.45, fh * 0.8, { n: 3, smoke: 0, drift: -0.1, embers: 0, lets: 0 });
    });
    // where the trail runs in under its front hem, the fire spills out past the cloak's edge on to the floor
    A.fireO(C, [hem[0][0] + 6, floor + 6], 46, 90, { n: 3, smoke: 0, drift: -0.2, embers: 5, lets: 0 });
    S.smoke(C, [EL.onFoe(F, 0.5, 0.75), [EL.onFoe(F, 0.5, 0.75)[0] + 40, EL.onFoe(F, 0.5, 0.75)[1] - 70], [EL.onFoe(F, 0.5, 0.75)[0] + 90, EL.onFoe(F, 0.5, 0.75)[1] - 140]], 26, { op: 0.45 }); }
  // the fire running along the trail: one burning line from just short of the first foe to past the last, tallest under
  // the middle foe, licking up the hems of the foes beside it, its front edge low and ragged where it eats into the wet
  // trail toward him
  const fx0 = 566, fx1 = 1130, burn = trail.filter(q => q[0] >= fx0).map(q => [q[0], q[1] + 2]);
  const env = t => { const x = fx0 + (fx1 - fx0) * t; return Math.max(0.12, 0.2 + 1.1 * Math.exp(-(((x - FX[1]) / 80) ** 2)) + 1.0 * Math.exp(-(((x - FX[0]) / 60) ** 2)) + 0.95 * Math.exp(-(((x - FX[2]) / 60) ** 2))) * (t < 0.05 ? 0.4 + t * 12 : 1); };
  // a bed of low flame along the whole burning length, then fires of their own size standing on it: tall under the
  // middle foe and the foes beside it, low between them, short and ragged toward him
  EL.fireMass(C, burn, t => 16, { lean: -0.18, seed: 3, glowOp: 0.5, w0: 9 });
  for (let x = fx0 + 10, k = 0; x < fx1; x += 34 + (k % 3) * 9, k++) { const t = (x - fx0) / (fx1 - fx0), h = 58 * env(t) * (0.75 + 0.35 * Math.abs(Math.sin(k * 2.3))), q = burn.reduce((a2, p2) => (Math.abs(p2[0] - x) < Math.abs(a2[0] - x) ? p2 : a2));
    A.fireO(C, [q[0], q[1] + 6], Math.max(20, h * 0.55), h, { n: 3, smoke: 0, drift: -0.15, embers: k % 4 === 0 ? 3 : 0, lets: 0 }); }
  // the hero and the amphora: his body, the vessel, his fists over its handle and under its belly
  R.put();
  C.raw(`<ellipse cx="${f(R.J('foot_n')[0] + 10)}" cy="${f(floor + 2)}" rx="70" ry="8" fill="#000" opacity="0.45" filter="url(#soft)"/>`);
  EL.pin(C, id, cI, aC, rot, s, { filter: 'url(#fig)' });
  // its mouth dark with the ink, and the pour: it leaves the mouth along the neck's line, falls in an arc and lands in the
  // trail's head, a small splash where it strikes
  const nk = T([268, 140]), d0 = [mouth[0] - nk[0], mouth[1] - nk[1]], ld = Math.hypot(d0[0], d0[1]);
  EL.pour(C, mouth, [land[0], land[1] - 2], 7.5, 'fire', { d0: [d0[0] / ld, d0[1] / ld], drops: 2, seed: 3, neck: 0.5, up: [0, -1] });
  R.over(['hand_f']);
  R.over(['forearm_n', 'hand_n']);
  // the glow of the fire far off on the floor toward him, faint
  C.glow(700, floor - 10, 220, '#ff8a3a', 0.3);
  return C.svg();
};
