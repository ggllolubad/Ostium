'use strict';
// Rectify, "Retort" (repair 2026-12-21). A vaulted cellar laboratory. Down on one knee he works a bellows hard into the fire under a big glass
// retort -> it boils over its neck and the long beak, aimed at the foe, spits: a short hissing jet and scalding drops -> they take the foe on the
// arm it has thrown up before its face; the sleeve scorches and smokes.
// Layers: crypt, shelf -> foe -> scorch -> fire, tripod, retort -> jet, drops -> him -> bellows -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_rectify', { land: [470, 420] }), L = [440, 440], r = PV.rng11(5), lit = '#ffc488';
  PV.crypt(C, { L: [440, 420], R: 640, lit: '#d89858', stone: '#3a3430', dark: '#0a0808', fy: 506, far: [60, 330, 600, 870, 1140] }); A.shelf(C, 640, 850, 236, { seed: 21, k: 0.72 });
  const F = { spine: [[1034, 650], [1030, 540], [1034, 430], [1058, 330], [1082, 284]], k: 1.1, face: -1, head: 4, L, lit, eyes: 'wide', seed: 9, glow: 0.3, nearTop: true, near: { el: [930, 470], wr: [914, 326], hand: 'open', sh: [1012, 394] }, far: { el: [1110, 480], wr: [1090, 580], hand: 'open', sh: [1070, 380] } }, M = PV.cloak(C, F), hit = [912, 384];
  // the sleeve scorched where it is struck
  { const id = 'sc' + C.id_(), hp = A.handPaths(C, X => PV.sleeve(X, F.near.sh, F.near.el, F.near.wr, F.k, { col: '#111111', hand: null })); C.def(`<clipPath id="${id}">${hp.map(d => `<path d="${d}"/>`).join('')}</clipPath>`); C.raw(`<g clip-path="url(#${id})">`); PV.halo(C, hit, 74, 0.9, '#ff8a30'); const b = smooth(Array.from({ length: 13 }, (_, i) => { const t = i / 13 * 6.28, k = 30 * (0.8 + r() * 0.5); return [hit[0] + 6 + Math.cos(t) * k, hit[1] + Math.sin(t) * k * 1.3]; }), true, 0.7); C.raw(`<path d="${b}" fill="#0a0504" stroke="#ff9a3a" stroke-width="5"/><path d="${b}" fill="none" stroke="#ffe0a0" stroke-width="1.8"/>`); C.raw('</g>'); for (const [x, y] of [[-10, -20], [6, 26], [16, -4]]) PV.fleck(C, [hit[0] + x, hit[1] + y], 3, [0.2, -1], 3); }
  // fire on the floor, tripod, retort
  const bc = [418, 380], k = 1.14; C.raw('<ellipse cx="424" cy="568" rx="150" ry="16" fill="#0a0605" opacity="0.8" filter="url(#soft)"/>'); for (const [x, a] of [[-50, 0.2], [30, -0.18], [-6, 0.04]]) PV.fbar(C, [[bc[0] + x - 60, 566 - a * 50], [bc[0] + x + 66, 562 + a * 50]], 17, { pal: { base: '#3a2416', dark: '#0e0704', lite: '#7a4a2a', edge: '#ff9a40' }, t: 6, grain: 5, seed: x + 60 }); PV.halo(C, [424, 520], 260, 0.7, '#ff9a3a');
  A.blazeAlong(C, [[374, 568], [400, 558], [424, 562], [450, 556], [476, 566]], 112, 40, { n: 17, seed: 6, lean: 4, spread: 12, stops: [[0, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc'], [1, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc']] });
  A.tripod(C, [bc[0], bc[1] + 62], 66, 578); const T = A.retort(C, bc, k, { liq: '#c8662a', lv: 0.56 }), tip = T && T.tip ? T.tip : [bc[0] + 332 * k, bc[1] - 26 * k];
  // the jet: short, hard at the beak, opening; drops thrown ahead of it and off the arm
  PV.halo(C, tip, 46, 0.8, '#ffe0b0'); const jt = [[tip[0] - 2, tip[1]], [tip[0] + 36, tip[1] + 14], [hit[0] - 12, hit[1]]]; PV.steamJet(C, jt, 7, 25, { op: 0.8, seed: 4 }); A.siftFan(C, jt, 5, 26, { seed: 6, n: 260, op: 0, cols: ['#fff6e0', '#f0b878', '#d8823c', '#ffffff'], big: 0.75, clump: 0.2 }); C.raw(`<path d="M${tip.map(f)}Q${f(tip[0] + 36)},${f(tip[1] + 12)} ${f(hit[0] - 20)},${f(hit[1] - 2)}" stroke="#fff8e8" stroke-width="3" fill="none" opacity="0.75" stroke-linecap="round"/>`);
  // where it strikes: it breaks to fine drops thrown back off the sleeve, and to steam
  for (const [a, l, sd] of [[-128, 84, 11], [172, 76, 14], [128, 92, 17]]) { const e = [hit[0] - 8 + Math.cos(a / 57.3) * l, hit[1] + Math.sin(a / 57.3) * l]; A.siftFan(C, [[hit[0] - 6, hit[1]], [(hit[0] + e[0]) / 2 - 4, (hit[1] + e[1]) / 2 - 8], e], 9, 26, { seed: sd, n: 70, op: 0, cols: ['#fff0d8', '#f0b070', '#d8823c'], big: 0.95, clump: 0.1 }); } PV.steamJet(C, [[hit[0] - 6, hit[1] - 6], [hit[0] - 40, hit[1] - 60], [hit[0] - 20, hit[1] - 130], [hit[0] - 50, hit[1] - 210]], 20, 40, { op: 0.55, seed: 7 }); for (const [x, y, z] of [[-34, 70, 4], [-14, 104, 5], [-50, 122, 3.4], [-24, 156, 4]]) A.bead(C, [hit[0] + x, hit[1] + y], z, [0, 1], { body: '#d87a34', core: '#fff4dc', shade: '#6a2c0c' });
  // him, on one knee at the bellows
  const N = [298, 544], gU = [202, 428], gL = [186, 536], o = { at: [78, 422], scale: 1.02, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 24, head: -10, thigh_n: 12, shin_n: 80, thigh_f: -86, shin_f: 88 }, o, { n: gU, f: gL }); C.raw('<ellipse cx="130" cy="592" rx="180" ry="15" fill="#000" opacity="0.6" filter="url(#soft)"/>'); K.lit(C, () => R.draw(), { dx: 7, rim: '#ffb870' });
  A.bellows(C, N, gU, gL, { nozzle: 80, board: 0.8 }); R.top(['hand_f', 'hand_n']); PV.log('al_rectify', `dn ${R.dn} df ${R.df} tip ${tip}`);
  return C.svg();
};
