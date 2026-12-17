'use strict';
// Athanor (al_athanor). Chain: the alchemist has set his athanor down on the flagstones and lit it, and stands by it
// like a man by his own forge (stance AKIMBO: near fist on his hip, elbow out; far arm hanging) -> the squat brass
// furnace, a riveted drum banded in iron with a tall flue, burns steady -> its fire door faces the front foe and
// breathes a tongue of flame along the floor at it, while a steam cock on its shoulder jets steam at it (Rite: each round Fire
// and Water on the foe in rank 1). The furnace is drawn (parts_al.lathe/seam), not the library cut-out.
// Anchors: the floor line y = 598; the athanor's foot ring stands on it; the fire door is cut into its own near
// surface on the side facing the foe (points from lathe.at); the flame starts at the door and runs along the floor to
// the foe's measured front foot; the steam starts at the cock's open end (a tube from lathe.at on the shoulder) and blows toward the
// foe's head; the alchemist stands on the floor line behind and left of the furnace, his near fist solved onto his hip.
// Layers: floor shadows -> the foe -> eyes -> the alchemist -> his near fist again -> the athanor (body, seams,
// rivets, the flue, door with its fire) -> the steam cock -> the flame along the floor -> the steam -> foe eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_athanor', { land: [700, 360] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  P.ground(C, 900, 240, floorY + 4, 0.5);
  const F = hy.foe(C, 'recoil', { at: [930, 612], h: 470 });
  A.foeEyes(C, F);
  // the alchemist: full figure, standing square, fist on his hip
  const scale = 0.9, base = { torso: -2, head: 6 }, o0 = { scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, Object.assign({ at: [250, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 10;
  const o = Object.assign({ at: [250, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis');
  P.ground(C, hip[0], 180, floorY + 4, 0.5);
  const bf = A.reach(C, base, 'f', [hip[0] + 30, hip[1] + 70], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  // the elbow out behind him (akimbo): the further back the elbow stands from the shoulder, the better
  const out = R2 => { const sh = R2.J('upperarm_n'), e = R2.J('forearm_n'); return Math.max(0, e[0] - (sh[0] - 60 * scale)) * 0.8; };
  const bn = A.reach(C, bf.pose, 'n', [hip[0] - 40, hip[1] - 16], Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 180, 3], fa: [-170, 60, 3], score: out });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  // the athanor: a squat riveted brass furnace on a foot ring, shoulders rounding into a low dome
  const BR = { lx: 1, e: 0.22, col: '#b0883a', dark: '#2e1e08', lite: '#f4d68a', spec: '#fff8e0', rimLit: '#ffe8b0', sp: 24, ks: 0.8, amb: 0.06, bounce: '#ff8a30', kb: 0.3 };
  const ab = [470, floorY + 8];
  P.ground(C, ab[0], 280, floorY + 4, 0.65);
  // the body: a stepped plinth, a straight riveted drum, a flat shoulder stepping in to a collar; a tall flue on top
  const AT = [[0, 112], [18, 112], [20, 100], [168, 100], [170, 104], [178, 104], [184, 72], [196, 66]];
  const at = A.lathe(C, ab, AT, BR);
  for (const h of [20, 92, 166]) { const P1 = at.ring(h, -1, 1, 30), P2 = at.ring(h + 10, -1, 1, 30);
    C.raw(`<g clip-path="${at.clip}"><path d="${A.DL([...P1, ...P2.slice().reverse()], true)}" fill="#3a2a14" opacity="0.75"/><path d="${A.DL(P2, false)}" stroke="#ffe0a0" stroke-width="1.6" fill="none" opacity="0.55"/></g>`);
    A.seam(C, at, h + 5, { nr: 6, rr: 3.4, lx: 1, col: '#5a4420', lip: '#ffe8b0', groove: '#1a1004', u0: -0.85, u1: 0.85 }); }
  // the flue: an iron pipe up out of the collar, a capped top, heat glow and a thread of smoke from it
  const fl0 = [ab[0] - 6, ab[1] - 196], fl1 = [ab[0] - 6, ab[1] - 330];
  A.tube(C, [fl0, A.lerp2(fl0, fl1, 0.5), fl1], 40, 34, { lx: 1, col: '#4a4038', dark: '#14100c', lite: '#a89880', spec: '#f0e8d8' });
  C.raw(`<rect x="${f(fl1[0] - 26)}" y="${f(fl1[1] - 10)}" width="52" height="12" rx="3" fill="#3a3028" stroke="${INK}" stroke-width="2.6"/>`);
  S.smoke(C, [[fl1[0], fl1[1] - 14], [fl1[0] + 20, fl1[1] - 80], [fl1[0] + 60, fl1[1] - 140]], 30, { op: 0.45 });
  // the fire door, cut into the drum on the side facing the foe: an arched opening, the fire roaring in it, a grate
  const door = [[30, 0.3], [30, 0.86], [96, 0.9], [118, 0.66], [96, 0.32]].map(([h, uu]) => at.at(h, uu)), dc = at.at(62, 0.62);
  C.glow(dc[0] + 40, dc[1] + 10, 170, '#ff9a40', 0.6);
  C.raw(`<path d="${smooth(door, true, 0.5)}" fill="#ffb050" stroke="${INK}" stroke-width="3.4"/>`);
  { const cid = 'dr' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(door, true, 0.5)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><rect x="${f(dc[0] - 80)}" y="${f(dc[1] - 80)}" width="160" height="160" fill="#ffd27a"/>`); A.fireO(C, [dc[0], dc[1] + 44], 80, 90, { n: 3, smoke: 0, embers: 2 });
    let gr = ''; for (let i = 0; i < 5; i++) { const q = at.at(34, 0.38 + i * 0.11); gr += `M${f(q[0])},${f(q[1])}l0,-14`; } C.raw(`<path d="${gr}" stroke="#1a0a04" stroke-width="4"/></g>`);
    C.raw(`<path d="${smooth(door.map(q => [q[0] + (q[0] - dc[0]) * 0.16, q[1] + (q[1] - dc[1]) * 0.16]), true, 0.5)}" stroke="#3a2a10" stroke-width="7" fill="none"/>`); }
  // a steam cock on the shoulder, turned toward the foe: the water side of the rite
  const v0 = at.at(176, 0.7), vent = [v0[0] + 60, v0[1] - 26];
  A.tube(C, [v0, [v0[0] + 30, v0[1] - 6], vent], 16, 12, Object.assign({ open: true }, BR));
  // the flame breathed out of the door: one long tongue licking low along the floor to the foe's front foot
  const ff = A.frontAt(F, floorY - 20).p;
  C.glow((dc[0] + ff[0]) / 2, floorY - 10, 200, '#ff8a30', 0.45);
  A.fireO(C, [(dc[0] + ff[0]) / 2 + 20, floorY - 2], ff[0] - dc[0] - 40, 64, { n: 7, smoke: 0, drift: 0.8, embers: 4 });
  A.fireO(C, [ff[0] - 20, floorY - 4], 80, 110, { n: 3, smoke: 0, drift: 0.3, embers: 2 });
  // the steam jetted from the cock, streaming to the foe's head
  const hd = A.frontAt(F, F.head[1] + 70).p;
  S.smoke(C, [[vent[0] + 4, vent[1] - 2], [vent[0] + 80, vent[1] - 40], [(vent[0] + hd[0]) / 2 + 40, (vent[1] + hd[1]) / 2 - 20], [hd[0] - 10, hd[1] + 6]], 26, { col: '#ece8e0', shade: '#8e8a82', op: 0.8 });
  A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `athanor bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} hip ${hip.map(Math.round)} vent ${vent.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
