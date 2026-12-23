'use strict';
// Grave Goods (hx-b1 2026-12-22). Inside an opened barrow, day falling in through the hole. She has heaped what the dead were buried with on the floor and lifts the crown off the top -> in the three cells behind, where it is dark, their owners
// wake: one is already up and leaning out, one sits up with a hand on its sill, of the last there are only eyes and fingers. Anchor: the heap. Layers: chamber -> foes in cells -> sills, hands -> her -> heap -> crown -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_x1'), PR = require('../parts_pvr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('grave_goods', { land: [420, 380] }), L = [380, 380], lit = '#d8d4b0', B = PR.builtCells().barrowChamber(C, { cells: [[664, 170, 236], [866, 150, 250], [1046, 150, 226]] }), S = (M, a, b, c, h, k = 0.8) => PV.sleeve(C, a, b, c, k, { col: M.col, rim: M.rim, op: 0.9, hand: h, drop: 0, lw: 2.8 }), z = { L, lit, glow: 0.1, face: -1, shadow: false, rimW: 2.8 };
  B.sill(0); B.sill(1); const M1 = PV.cloak(C, { ...z, spine: [[694, 640], [692, 540], [686, 450], [670, 372], [644, 322]], k: 0.8, head: 14, eyes: 'open', seed: 5 }), M2 = PV.cloak(C, { ...z, spine: [[900, 620], [896, 540], [890, 470], [882, 410], [868, 372]], k: 0.72, head: -6, eyes: 'open', seed: 9 }); for (const [x, y] of [[1026, 352], [1052, 350]]) { PV.halo(C, [x, y], 24, 0.5, C.pal[3]); C.raw(`<ellipse cx="${x}" cy="${y}" rx="6.4" ry="5" fill="${C.pal[3]}"/>`); }
  B.sill(2); S(M2, [850, 420], [784, 444], [776, 402], 'open', 0.7); S(M2, [1120, 372], [1084, 424], [1020, 396], 'open', 0.7);
  S(M1, [652, 392], [604, 456], [590, 398], 'fist', 0.76);
  const o = { at: [206, 440], scale: 1.18, hide: ['pin', 'poppet'] }, cr = [452, 330], R = U.fit(C, 'hexweaver', { torso: 16, head: 10 }, o, { n: [404, 344], f: [470, 338] }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: '#f4e8c0' });
  // the heap, back to front
  C.raw('<ellipse cx="600" cy="584" rx="330" ry="26" fill="#000" opacity="0.6" filter="url(#soft)"/>'); X.clayPot(C, [470, 560], 128, { col: '#8e5c3c', seed: 4 }); X.clayPot(C, [742, 566], 104, { col: '#5e5648', crack: true }); PV.roundShield(C, [610, 520], 70, 64, -14, { seed: 5 });
  X.antlerComb(C, [842, 548], -12, 150); A.lathe(C, [396, 588], [[0, 26], [8, 48], [22, 64], [34, 70], [40, 74]], { e: 0.3, top: 'open', inside: '#3a2a10', col: '#a8782c', dark: '#2c1a06', lite: '#ffeaa8', w: 5, lx: -1 }); X.goldRing(C, [532, 584], 34, -8); X.goldRing(C, [704, 586], 25, 10); X.goldRing(C, [392, 548], 20, 24); for (const [x, y, c2] of [[600, 594, '#b83028'], [626, 600, '#e8d8a8'], [650, 592, '#3a7a8a'], [672, 602, '#b83028'], [760, 600, '#e8d8a8'], [584, 604, '#3a7a8a']]) C.raw(`<circle cx="${x}" cy="${y}" r="9" fill="${c2}" stroke="${INK}" stroke-width="3.4"/><circle cx="${x - 3}" cy="${y - 3}" r="2.6" fill="#fff"/>`);
  PV.halo(C, cr, 130, 0.5, '#ffe08a'); X.goldCrown(C, [cr[0] - 4, cr[1] + 2], 66, -7); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
