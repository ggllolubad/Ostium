'use strict';
// Rectify, "Retort" (repair 2026-12-21). A vaulted cellar laboratory. Down on one knee he works a bellows hard into the fire under a big glass
// retort -> it boils over its neck and the long beak, aimed at the foe, spits: a short hissing jet and scalding drops -> they take the foe on the
// arm it has thrown up before its face; the sleeve scorches and smokes.
// Layers: crypt, shelf -> foe -> scorch -> fire, tripod, retort -> jet, drops -> him -> bellows -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_rectify', { land: [470, 420] }), L = [440, 440], r = PV.rng11(5), lit = '#ffc488';
  PV.crypt(C, { L: [440, 420], R: 640, lit: '#d89858', stone: '#3a3430', dark: '#0a0808', fy: 506, far: [60, 330, 600, 870, 1140] }); A.shelf(C, 640, 850, 236, { seed: 21, k: 0.72 });
  const F = { spine: [[1010, 650], [1006, 540], [1010, 430], [1036, 330], [1062, 284]], k: 1.1, face: -1, head: 4, L, lit, eyes: 'wide', seed: 9, glow: 0.3, nearTop: true, near: { el: [904, 460], wr: [886, 318], hand: 'open', sh: [990, 392] }, far: { el: [1100, 480], wr: [1090, 580], hand: 'open', sh: [1070, 380] } }, M = PV.cloak(C, F), hit = [882, 372];
  // the sleeve scorched where it is struck
  { const id = 'sc' + C.id_(), hp = A.handPaths(C, X => PV.sleeve(X, F.near.sh, F.near.el, F.near.wr, F.k, { col: '#111111', hand: null })); C.def(`<clipPath id="${id}">${hp.map(d => `<path d="${d}"/>`).join('')}</clipPath>`); C.raw(`<g clip-path="url(#${id})">`); PV.halo(C, hit, 74, 0.9, '#ff8a30'); const b = smooth(Array.from({ length: 13 }, (_, i) => { const t = i / 13 * 6.28, k = 30 * (0.8 + r() * 0.5); return [hit[0] + 6 + Math.cos(t) * k, hit[1] + Math.sin(t) * k * 1.3]; }), true, 0.7); C.raw(`<path d="${b}" fill="#0a0504" stroke="#ff9a3a" stroke-width="5"/><path d="${b}" fill="none" stroke="#ffe0a0" stroke-width="1.8"/>`); C.raw('</g>'); for (const [x, y] of [[-10, -20], [6, 26], [16, -4]]) PV.fleck(C, [hit[0] + x, hit[1] + y], 3, [0.2, -1], 3); }
  // fire on the floor, tripod, retort
  const bc = [446, 372], k = 1.3; C.raw('<ellipse cx="452" cy="566" rx="150" ry="16" fill="#0a0605" opacity="0.8" filter="url(#soft)"/>'); for (const [x, a] of [[-50, 0.2], [30, -0.18], [-6, 0.04]]) PV.fbar(C, [[bc[0] + x - 60, 566 - a * 50], [bc[0] + x + 66, 562 + a * 50]], 17, { pal: { base: '#3a2416', dark: '#0e0704', lite: '#7a4a2a', edge: '#ff9a40' }, t: 6, grain: 5, seed: x + 60 }); PV.halo(C, [452, 520], 260, 0.7, '#ff9a3a');
  A.blazeAlong(C, [[384, 566], [420, 558], [456, 556], [496, 558], [526, 566]], 122, 50, { n: 24, seed: 6, lean: 6, stops: [[0, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc'], [1, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc']] });
  A.tripod(C, [bc[0], bc[1] + 62], 66, 578); const T = A.retort(C, bc, k, { liq: '#c8662a', lv: 0.56 }), tip = T && T.tip ? T.tip : [bc[0] + 332 * k, bc[1] - 26 * k];
  // the jet: short, hard at the beak, opening; drops thrown ahead of it and off the arm
  PV.halo(C, tip, 40, 0.8, '#ffe0b0'); PV.steamJet(C, [[tip[0] + 2, tip[1] + 2], [tip[0] + 26, tip[1] + 10], [hit[0] - 14, hit[1] - 4]], 9, 24, { op: 0.95, seed: 4 }); PV.steamJet(C, [[hit[0] - 6, hit[1] - 6], [hit[0] - 34, hit[1] - 60], [hit[0] - 14, hit[1] - 120], [hit[0] - 40, hit[1] - 180]], 18, 34, { op: 0.5, seed: 7 });
  A.spurts(C, [[[tip[0], tip[1]], 8, 76, 13], [[tip[0], tip[1] + 2], 26, 60, 9], [[tip[0], tip[1] - 2], -14, 64, 9]], { seed: 5, body: '#d87a34', lite: '#fff0d0', deep: '#5a2408', op: 0.95, drops: 5, dropCol: { body: '#d87a34', core: '#fff4dc', shade: '#6a2c0c' } }); A.spurts(C, [[[hit[0] - 14, hit[1]], -140, 60, 12], [[hit[0] - 16, hit[1] + 10], 150, 56, 12], [[hit[0] - 12, hit[1] + 16], 110, 64, 12]], { seed: 8, body: '#d87a34', lite: '#fff0d0', deep: '#5a2408', op: 0.95, g0: 0.1, drops: 4, dropCol: { body: '#d87a34', core: '#fff4dc', shade: '#6a2c0c' } });
  // him, on one knee at the bellows
  const N = [318, 540], gU = [222, 424], gL = [206, 532], o = { at: [96, 420], scale: 1.02, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 24, head: -10, thigh_n: 12, shin_n: 80, thigh_f: -86, shin_f: 88 }, o, { n: gU, f: gL }); C.raw('<ellipse cx="130" cy="592" rx="180" ry="15" fill="#000" opacity="0.6" filter="url(#soft)"/>'); K.lit(C, () => R.draw(), { dx: 7, rim: '#ffb870' });
  A.bellows(C, N, gU, gL, { nozzle: 80, board: 0.8 }); R.top(['hand_f', 'hand_n']); PV.log('al_rectify', `dn ${R.dn} df ${R.df} tip ${tip}`);
  return C.svg();
};
