'use strict';
// Ill Omen, "Magpie" (repair 2026-12-21). A crossroads at grey dawn. The foe has its sword arm up to strike -> a big black-and-white magpie comes down on that arm, wings
// open, a gold ring in its beak -> the foe stops and stares at it; the Oracle, half turned away in front, counts it off on her fingers. Anchor: the lifted forearm.
// Layers: crossroads, finger-post -> foe, sword -> magpie -> her.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_ill_omen', { land: [560, 220] }), L = [560, 330], lit = '#f0dcb4'; O.crossroads(C, { post: [434, 520] });
  const F = { spine: [[986, 650], [984, 540], [972, 440], [972, 370], [986, 300]], k: 1.14, face: -1, head: -20, L, lit, eyes: 'wide', seed: 6, glow: 0.26 }, sh = [930, 396], el = [816, 440], wr = [716, 340]; const M = PV.cloak(C, F); PV.sleeve(C, sh, el, wr, 1.12, { col: M.col, rim: M.rim, op: 0.9, hand: 'fist', lw: 3.2 }); PV.sleeve(C, [1040, 410], [1090, 510], [1050, 582], 1.0, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2 });
  const ft = [774, 384];
  O.bird(C, [756, 262], -20, 206, 'magpie', { up: 1, feet: ft, head: 12, gape: 14, tail: { a: 196, L: 0.95, sp: 20 }, inBeak: p => { PV.halo(C, p, 46, 0.8, '#ffe080'); C.raw(`<circle cx="${f(p[0] - 3)}" cy="${f(p[1] + 13)}" r="14" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="${f(p[0] - 3)}" cy="${f(p[1] + 13)}" r="14" fill="none" stroke="#f0b838" stroke-width="5.4"/><path d="M${f(p[0] - 14)},${f(p[1] + 6)}q4,-7 11,-7" stroke="#fffbe0" stroke-width="3" fill="none" stroke-linecap="round"/>`); }, far: { E: [0.2, -0.5], Z: [0.42, -0.92], a0: -64, a1: -150, Lp: 0.66, Ls: 0.52 }, near: { E: [-0.1, -0.5], Z: [-0.06, -0.96], a0: -104, a1: -190, Lp: 0.74, Ls: 0.6 } });
  W.sword(C, [708, 328], [572, 96], { w: 11 }); PV.gripFist(C, [716, 334], [-0.5, -0.86], 1.06, { col: '#0d0b09', rim: '#d8c49c' });
  const o = { at: [250, 474], scale: 1.42, mirror: true }, R = O.orac(C, 'oracle', { torso: 6, head: 16 }, o, { n: [118, 292], f: [78, 254], open: 'f', sp: 0.75, cu: 0.05, wf: 40 }); R.draw(); PV.halo(C, [96, 230], 60, 0.3, '#fff0c8');
  return C.svg();
};
