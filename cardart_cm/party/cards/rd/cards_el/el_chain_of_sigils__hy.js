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
  const id = 'el_chain_of_sigils', C = hy.card(id, { land: [830, 430], course: 'fire' });
  P.inkDefs(C);
  const floor = 588, fc = EL.INKC.fire;
  P.ground(C, 600, 640, floor + 4);
  // the hero, whole, feet on the same floor as the foes, carrying the amphora at his hip
  const o = { hide: ['sign', 'book'] }, sc = 0.86, at = [215, 357];
  let pose = { torso: 8, head: 10, thigh_n: -16, shin_n: 14, thigh_f: 14, shin_f: 4, hand_n: 60 };
  const pv = EL.hero(C, pose, at, sc, o).J('pelvis'), s = 0.2, rot = 118, aC = [pv[0] + 118, pv[1] - 8], cI = [268, 520], T = q => P.pinAt(cI, aC, rot, s, q);
  const handle = T([62, 210]), belly = T([372, 700]), mouth = T([268, 38]);
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R1 => R1.grip(), handle, { sh: [-140, 40], el: [0, 72] }).pose;
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.palm(), [belly[0] + 2, belly[1] + 8], { sh: [-100, 60], el: [0, 136] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pm = R.palm();
  console.warn('handle off ' + Math.round(Math.hypot(g[0] - handle[0], g[1] - handle[1])) + ' palm off ' + Math.round(Math.hypot(pm[0] - belly[0], pm[1] - belly[1] - 8)) + ' feet ' + R.J('foot_n').map(Math.round) + ' shin ' + R.bbox('shin_n').map(Math.round));
  // the trail: from where the pour lands, along the floor just in front of the three foes' hems and on past them; lying
  // flat, a thin glossy band that wanders a little, wider where it pooled
  const land = [mouth[0] + 44, floor + 8], FX = [650, 838, 1022], trail = [];
  const ty = x => floor + 9 + 4 * Math.sin(x * 0.02) + 2.5 * Math.sin(x * 0.051);
  for (let x = land[0]; x <= 1134; x += 12) trail.push([x, ty(x)]);
  const tw = x => 4.5 + 2 * Math.sin(x * 0.07) ** 2 + (Math.abs(x - land[0]) < 30 ? 6 : 0);
  const band = [...trail.map(q => [q[0], q[1] - tw(q[0]) * 0.5]), ...trail.slice().reverse().map(q => [q[0], q[1] + tw(q[0])])];
  C.raw(`<path d="${smooth(band, true, 0.3)}" fill="${fc.body}" stroke="${fc.dark}" stroke-width="1.8"/><path d="${CK.pathD(trail.filter(q => q[0] < FX[0] - 50).map(q => [q[0], q[1] - 1.5]), false)}" stroke="${fc.lit}" stroke-width="1.8" fill="none" opacity="0.85" stroke-dasharray="22 10"/>`);
  // the foes: the middle one recoils from the fire that has caught on it; the two beside it stand where it is reaching them
  const H3 = [372, 396, 360], foes = FX.map((x, i) => hy.foe(C, i === 1 ? 'recoil' : 'stand', { at: [x, floor], h: H3[i] }));
  // the scorched floor under the burning length of the trail
  const b0 = FX[0] - 34, b1 = FX[2] + 40;
  C.raw(`<path d="${smooth(band.filter(q => q[0] > b0 && q[0] < b1), true, 0.3)}" fill="#2a1006" opacity="0.75"/>`);
  // the middle foe has caught where the trail ran under it: the fire climbs its cloak to the breast (clipped to its own
  // outline, its eyes clear), char creeping up behind the flames, the cloak lit orange from below
  { const F = foes[1], hem = [EL.onFoe(F, 0.01, -0.1), EL.onFoe(F, 0.01, 1.1)].sort((p, q) => p[0] - q[0]), hw = hem[1][0] - hem[0][0];
    EL.inFoe(C, F, () => {
      const gid = 'cl' + C.id_(), top = EL.onFoe(F, 0.78, 0.5); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(floor)}" x2="0" y2="${f(top[1])}"><stop offset="0" stop-color="#ff8a2a" stop-opacity="0.6"/><stop offset="0.6" stop-color="#c8661c" stop-opacity="0.22"/><stop offset="1" stop-color="#c8661c" stop-opacity="0"/></linearGradient>`);
      C.raw(`<rect x="${f(hem[0][0] - 80)}" y="${f(top[1])}" width="${f(hw + 160)}" height="${f(floor - top[1] + 10)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`);
      S.charOn(C, [EL.onFoe(F, 0.36, -0.05), EL.onFoe(F, 0.42, 0.5), EL.onFoe(F, 0.34, 1.05)], 26, { inward: [EL.onFoe(F, 0.02, 0.5)[0], floor] });
      const base = []; for (let k = 0; k <= 8; k++) base.push(EL.onFoe(F, 0.03, -0.05 + k * 0.14));
      EL.fireBody(C, base, t => 170 + 60 * Math.sin(Math.PI * t), { lean: -0.1, seed: 5, step: 34, glowOp: 0, licks: 0 });
    });
    // smoke rolling off its back, short
    const sm = EL.onFoe(F, 0.62, 0.9); S.smoke(C, [sm, [sm[0] + 40, sm[1] - 80], [sm[0] + 96, sm[1] - 150]], 26, { op: 0.45 });
    // the fire at its hem, standing out past the cloak's front edge onto the trail
    const hb = []; for (let x = hem[0][0] - 36; x <= hem[1][0] + 36; x += 14) hb.push([x, ty(x) + 1]);
    EL.fireBody(C, hb, t => 60 + 60 * Math.sin(Math.PI * t), { lean: -0.05, seed: 7, step: 28, glowOp: 0.6 }); }
  // the fire running both ways along the trail from the middle foe: the flames lean the way they run, lower in the
  // middle of each run, and at each front a taller tongue licks up the next foe's hem; past the fronts the trail is wet
  const run = (x0, x1, dir, seed) => { const pts = []; for (let x = x0; x <= x1; x += 12) pts.push([x, ty(x) + 1]);
    EL.fireBody(C, pts, t => { const u = dir < 0 ? 1 - t : t; return 36 - 12 * Math.sin(Math.PI * u) + 40 * Math.exp(-(((1 - u) / 0.14) ** 2)); }, { lean: 0.45 * dir, seed, step: 24, glowOp: 0.45 });
    // embers blown ahead of the front
    const fr = pts[dir < 0 ? 0 : pts.length - 1]; for (let k = 0; k < 3; k++) EL.ember(C, [fr[0] + dir * (18 + k * 22), fr[1] - 40 - k * 26 - (k % 2) * 12], 3 + (k % 2) * 1.5, { crust: 2, hot: 1 }); };
  run(FX[0] - 30, FX[1] - 70, -1, 2); run(FX[1] + 70, FX[2] + 34, 1, 4);
  // the neighbours catching: a few flames climbing the front of each hem, char just starting
  for (const i of [0, 2]) { const F = foes[i];
    EL.inFoe(C, F, () => { S.charOn(C, [EL.onFoe(F, 0.1, -0.05), EL.onFoe(F, 0.12, 0.5), EL.onFoe(F, 0.09, 1.05)], 14, { inward: [EL.onFoe(F, 0.02, 0.5)[0], floor] });
      const base = []; const u0 = i === 0 ? 0.45 : -0.05, u1 = i === 0 ? 1.05 : 0.55; for (let k = 0; k <= 5; k++) base.push(EL.onFoe(F, 0.02, u0 + (u1 - u0) * k / 5));
      EL.fireBody(C, base, t => (i === 0 ? 24 + 70 * t : 94 - 70 * t), { lean: i === 0 ? -0.25 : 0.25, seed: 9 + i, step: 22, glowOp: 0 }); }); }
  // the hero and the amphora: his body, the vessel, his fists over its handle and under its belly
  R.put();
  C.raw(`<ellipse cx="${f(R.J('foot_n')[0] + 10)}" cy="${f(floor + 2)}" rx="70" ry="8" fill="#000" opacity="0.45" filter="url(#soft)"/>`);
  EL.pin(C, id, cI, aC, rot, s, { filter: 'url(#fig)' });
  const nk = T([268, 140]), d0 = [mouth[0] - nk[0], mouth[1] - nk[1]], ld = Math.hypot(d0[0], d0[1]);
  EL.pour(C, mouth, [land[0], land[1] - 2], 7.5, 'fire', { d0: [d0[0] / ld, d0[1] / ld], drops: 2, seed: 3, neck: 0.5, up: [0, -1] });
  R.over(['hand_f']);
  R.over(['forearm_n', 'hand_n']);
  // the fire's light on his front, from low on the right
  EL.lightOn(C, 'elementalist', pose, { at, scale: sc, hide: o.hide, rot: C.tilt }, { from: [660, 560], cols: ['#ff9a40', '#ff7a30'], band: [[600, 0], [720, 0]], k: 7, rim: 0.75, wash: 0.14, reach: 700 });
  return C.svg();
};
