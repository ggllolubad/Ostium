'use strict';
// Flash Pan (B+ pass 2026-12-22). A treasure vault. He crouches away behind his own forearm and holds out a flat iron pan on a long stick -> the powder in it goes off once, dead white ->
// the foe before it reels back blind, an arm across its face; every shadow in the room is thrown black and hard away from the pan. Layers: vault -> coffers -> shadows -> foe -> him -> stick, pan -> flash -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const G = [556, 330], C = hy.card('al_flash_pan', { land: G }), c = A3.strongRoom(C, { L: [0, 0.9, 1.9] }), lit = '#fff2d8';
  PV.halo(C, G, 420, 0.6, '#fff0d0'); A3.coffer(C, c, -2.3, -1.3, 0.62, 3.0, 3.7); A3.coffer(C, c, 1.35, 2.3, 0.7, 2.8, 3.6); A3.roomDark(C, G, 190, 640, 0.86);
  const foe = X => { const M = E3.stand(X, [860, 592], 1.0, { bend: [-20, -10, 14, 34, 48], dy: [0, 0, 2, 6, 8], face: -1, head: -8, L: G, lit, eyes: 'none', seed: 5, glow: 0.2, shadow: false, far: { el: [142, -168], wr: [196, -262], hand: 'open', sh: [90, -240] } }); PV.sleeve(X, [906, 362], [772, 344], [872, 236], 1.04, { col: M.col, hand: 'open', rim: lit, op: 0.95, lw: 3.8 }); return M; };
  const o = { at: [226, 336], scale: 0.9, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: -15, head: 24, thigh_n: -4, shin_n: 10, thigh_f: -22, shin_f: 12 }, o, { f: [372, 262], n: [264, 116] }); PV.log('al_flash', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} foot ${R.J('foot_n')} ${R.J('foot_f')}`);
  PV.halo(C, G, 460, 0.95, '#ffe6b0'); A3.castBlack(C, () => foe(C), { o: [810, 592], k: 1.3, d: [110, 30], op: 0.8 }); A3.castBlack(C, () => R.draw(), { o: [300, 592], k: 1.24, d: [-90, 20], op: 0.75 });
  A3.hardShade(C, c, [1.18, 1.95], [0, 2.3], 0.3, { to: 1.8 }); A3.hardShade(C, c, [-1.1, 1.95], [0, 2.3], 0.24, { to: 1.8 });
  foe(C); K.lit(C, () => R.draw(), { dx: 9, dy: 2, rim: lit });
  const P0 = [G[0] + 8, G[1] + 30]; A.tube(C, [[328, 240], [430, 292], [P0[0] - 60, P0[1] + 2]], 14, 11, { col: '#8a6a4c', dark: '#24160c', lite: '#fff0d0', w: 3.6, lx: 1 });
  const pan = o => A.lathe(C, P0, [[0, 58], [7, 74], [26, 94]], Object.assign({ e: 0.24, col: '#6a645e', dark: '#141212', lite: '#fffaf0', w: 5, top: 'open', inside: '#fff4d8', lx: 0 }, o)), pn = pan({});
  A3.flashBurst(C, [P0[0], P0[1] - 22], 262, { seed: 7, n: 34, halo: 0 });
  { const q = pn.ring(26), b = pn.ring(0); C.raw(`<path d="${A2.PL([...q, ...pn.ring(7).slice().reverse()], true)}" fill="#3a3634" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${A2.PL([...pn.ring(7), ...b.slice().reverse()], true)}" fill="#1c1a1a" stroke="${INK}" stroke-width="4"/><path d="${A2.PL(q, false)}" stroke="#fffaf0" stroke-width="5" fill="none"/>`); }
  R.top(['hand_f']);
  return C.svg();
};
