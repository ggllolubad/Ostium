'use strict';
// Diagnosis (al_diagnosis). Chain: the alchemist, as a plague doctor examines without touching, holds out his long
// examining cane -> its silver tip presses into the swollen bubo on the nearest foe's chest -> the bubo gives under it,
// pus starting from its head, and the foe flinches back from the touch (Deal 3, Apply Toxin, Vulnerable); the foe
// beyond, less sick, has one small swelling.
// Stance DIP (2nd and last; Panacea is the first, dipping a horn into a cup): from the thighs up, upright, head
// forward peering; near fist at the chest, elbow down, the cane held out forward from it; far arm hanging.
// Anchors: the bubo is set on the foe's measured chest (moved toward its drawn front edge, measured with frontAt);
// the near fist is solved to a hold point in front of his chest; the cane runs from behind the fist THROUGH the
// measured fist to the bubo's measured face, so its tip lands on the swelling.
// Layers: floor shadows -> the far foe and its small swelling -> the near foe -> the bubo on it -> foe eyes -> the
// alchemist -> the cane -> his near fist again round it -> the dent and the pus at the tip.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_diagnosis', { land: [660, 300] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 760;
  // ---- the foes: the near one big and close, recoiling; the far one apart at the right edge
  P.ground(C, 1070, 200, 610, 0.3);
  const F2 = hy.foe(C, 'stand', { at: [1076, floorY - 60], h: 520 });
  A.bubo(C, [F2.chest[0] - 12, F2.chest[1] + 20], 13, { ripe: 0.2, lx: -1 });
  A.foeEyes(C, F2);
  const F = hy.foe(C, 'recoil', { at: [740, floorY], h: 640 });
  const fr = A.frontAt(F, F.chest[1] + 10), bc = [fr.p[0] + 54, fr.p[1]];
  const B = A.bubo(C, bc, 42, { ripe: 0.8, lx: -1, sq: 0.95, a: -8 });
  A.foeEyes(C, F);
  // ---- the alchemist from the thighs up at the left, peering in
  const scale = 1.32, base = { torso: 6, head: 10 }, o = { at: [250, 470], scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, o), pel = R00.J('pelvis');
  // the far arm hanging at his side (its default pose is raised)
  const bf = A.reach(C, base, 'f', [pel[0] + 6, pel[1] + 30], Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R0 = A.hero(C, bf.pose, o), sh = R0.J('upperarm_n');
  const hold = [sh[0] + 70, sh[1] + 120];
  const bn = A.reach(C, bf.pose, 'n', hold, Object.assign({ bend: [-160, -30] }, o), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  const tip = [B.head[0] - 12, B.head[1] + 10];   // on the bubo's face, just below and before its head
  const u = [tip[0] - nf[0], tip[1] - nf[1]], ul = Math.hypot(u[0], u[1]), uu = [u[0] / ul, u[1] / ul];
  require('fs').appendFileSync(dbg, `diag bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} hold ${hold.map(Math.round)} tip ${tip.map(Math.round)} cane ${Math.round(ul)} ang ${(Math.atan2(u[1], u[0]) * 180 / Math.PI).toFixed(1)}\n`);
  R.put();
  // ---- the cane: dark polished wood, a silver knob behind the fist, a silver ferrule at the tip
  const knob = [nf[0] - uu[0] * 46, nf[1] - uu[1] * 46], fe = [tip[0] - uu[0] * 30, tip[1] - uu[1] * 30];
  A.tube(C, [knob, nf, fe], 13, 9, { col: '#4a2a18', dark: '#140806', lite: '#a8724a', spec: '#f0d8c0', w: 2.6, bands: 10 });
  A.tube(C, [fe, [tip[0] - uu[0] * 2, tip[1] - uu[1] * 2]], 10, 6, { col: '#9aa2aa', dark: '#2a3036', lite: '#e8eef2', spec: '#ffffff', w: 2.4, bands: 8 });
  { const kg = 'kn' + C.id_(); C.def(`<radialGradient id="${kg}" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.3" stop-color="#c0c8ce"/><stop offset="1" stop-color="#3a4046"/></radialGradient>`);
    C.raw(`<ellipse cx="${f(knob[0])}" cy="${f(knob[1])}" rx="15" ry="13" fill="url(#${kg})" stroke="${INK}" stroke-width="2.6"/><path d="M${f(knob[0] + uu[0] * 13 - uu[1] * 9)},${f(knob[1] + uu[1] * 13 + uu[0] * 9)}L${f(knob[0] + uu[0] * 13 + uu[1] * 9)},${f(knob[1] + uu[1] * 13 - uu[0] * 9)}" stroke="#6a7078" stroke-width="4"/>`); }
  require('../rig').rigFig(C, 'alchemist', bn.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['hand_n'] });   // no halo: its pale rim read as a loop round the fist
  // the dent the tip makes in the swelling, and pus welling from its head and running
  C.raw(`<path d="M${f(tip[0] - 9)},${f(tip[1] - 6)}Q${f(tip[0] - 2)},${f(tip[1] + 6)} ${f(tip[0] + 9)},${f(tip[1] + 4)}" stroke="#3a3010" stroke-width="2.2" fill="none" opacity="0.8"/>`);
  A.run(C, [B.head[0] + 6, B.head[1] + 2], 46, 7, { body: '#e8d050', core: '#fffbe0' });
  A.bead(C, [B.head[0] + 9, B.head[1] - 6], 4.5, [0.3, -1], { body: '#e8d050', core: '#fffbe0', shade: '#8a7010' });
  return C.svg();
};
