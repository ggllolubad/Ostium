'use strict';
// Flash Pan (B+ pass 2026-12-22). A treasure vault. He crouches away behind his own forearm and holds out a flat iron pan on a long stick -> the powder in it goes off once, dead white ->
// the foe before it reels back blind, an arm across its face; every shadow in the room is thrown black and hard away from the pan. Layers: vault -> coffers -> shadows -> foe -> him -> stick, pan -> flash -> fist.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), F9 = require('../parts_fix9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const G = [556, 330], C = hy.card('al_flash_pan', { land: G }), c = A3.strongRoom(C, { L: [0, 0.9, 1.9] }), lit = '#fff2d8';
  PV.halo(C, G, 420, 0.6, '#fff0d0'); A3.coffer(C, c, -2.3, -1.3, 0.62, 3.0, 3.7); A3.coffer(C, c, 1.35, 2.3, 0.7, 2.8, 3.6); A3.roomDark(C, G, 190, 640, 0.86);
  const FO = { k: 0.76, bend: [-18, -8, 4, 18, 28], face: -1, head: -4, L: G, lit, seed: 5, glow: 0.24, shadow: false }, body = X => A5.foeTall(X, [890, 596], 552, Object.assign({ eyes: 'none' }, FO));
  const foe = X => A5.foeTall(X, [890, 596], 552, Object.assign({ eyes: 'wide', armN: [[806, 262], [788, 164], { flip: true, rim: lit, a: 6 }], armF: [[990, 268], [1022, 362], {}] }, FO));
  const o = { at: [226, 336], scale: 0.9, fore: [1, 1.3], hide: ['apron'] }, P0 = [G[0] + 8, G[1] + 30], gF = [368, 258], ST = C2 => A.tube(C2, [[318, 236], gF, [424, 288], [P0[0] - 90, P0[1] - 21]], 15, 12, { col: '#8a6a4c', dark: '#24160c', lite: '#fff0d0', w: 3.6, lx: 1 }), R = M4.man(C, { torso: -11, head: 20, thigh_n: -4, shin_n: 10, thigh_f: -22, shin_f: 12 }, Object.assign({ lit: { dx: -8, dy: 2, rim: lit } }, o), { f: { to: gF, grip: 208, held: ST, front: true }, n: { to: [304, 118], hand: 'open', turn: -8, flipHand: true } });
  PV.halo(C, G, 460, 0.95, '#ffe6b0'); A3.castBlack(C, () => body(C), { o: [810, 592], k: 1.3, d: [110, 30], op: 0.8 });
  A3.hardShade(C, c, [1.18, 1.95], [0, 2.3], 0.3, { to: 1.8 }); A2.shadow(C, 196, 590, 150, 13, 0.6); A2.shadow(C, 880, 596, 150, 12, 0.6);
  F9.noRag(R).put();
  const pan = o => A.lathe(C, P0, [[0, 58], [7, 74], [26, 94]], Object.assign({ e: 0.24, col: '#6a645e', dark: '#141212', lite: '#fffaf0', w: 5, top: 'open', inside: '#fff4d8', lx: 0 }, o)), pn = pan({});
  A3.flashBurst(C, [P0[0], P0[1] - 22], 262, { seed: 7, n: 34, halo: 0 });
  { const q = pn.ring(26), b = pn.ring(0); C.raw(`<path d="${A2.PL([...q, ...pn.ring(7).slice().reverse()], true)}" fill="#3a3634" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${A2.PL([...pn.ring(7), ...b.slice().reverse()], true)}" fill="#1c1a1a" stroke="${INK}" stroke-width="4"/><path d="${A2.PL(q, false)}" stroke="#fffaf0" stroke-width="5" fill="none"/>`);
    // the joint: an iron socket on the handle's end, its strap turned down and riveted to the pan's side
    const e = [P0[0] - 92, P0[1] - 20], IR = { col: '#5a5450', dark: '#121010', lite: '#fff0d8', w: 4, lx: 1 }; C.raw(`<path d="${smooth([[e[0] - 8, e[1] - 6], [e[0] + 8, e[1] - 4], [e[0] + 34, e[1] + 14], [e[0] + 44, e[1] + 24], [e[0] + 32, e[1] + 26], [e[0] + 10, e[1] + 14], [e[0] - 6, e[1] + 6]], true, 0.6)}" fill="#5a5450" stroke="${INK}" stroke-width="4"/>`); A.tube(C, [[e[0] - 36, e[1] - 32], [e[0] - 18, e[1] - 16], [e[0] + 3, e[1] + 3]], 18, 17, IR); for (const q of [[e[0] + 15, e[1] + 9], [e[0] + 31, e[1] + 19]]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.4" fill="#e8d8b8" stroke="${INK}" stroke-width="2"/>`); }
  foe(C);
  return C.svg();
};
