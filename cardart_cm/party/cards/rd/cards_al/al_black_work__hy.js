'use strict';
// Black Work, "Death's Head" (repair 2026-12-21). An ossuary: walls of stacked bones and skulls, a candle. He thrusts a real skull out before
// him on his open grip, jaw dropped -> out of the jaw rolls a torn black-violet breath that spreads as it goes -> it breaks over the foe, and
// where it touches, the front of the robe frays away into nothing. The foe reels back, arms flung wide. (Water becomes Void.)
// Layers: bone wall -> foe with its front unravelling -> breath behind -> him -> skull -> breath from the jaw -> his fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_black_work', { land: [560, 220] }), L = [420, 160], lit = '#d8c4e0', r = PV.rng11(6);
  A.ossuary(C, { L: [330, 230] });
  const F = { spine: [[846, 616], [852, 516], [856, 416], [884, 326], [922, 284]], k: 1.0, face: -1, head: 0, L, lit, eyes: 'wide', seed: 13, glow: 0.26, near: { el: [806, 262], wr: [776, 158], hand: 'open', sh: [858, 360] }, far: { el: [1012, 366], wr: [1058, 290], hand: 'open', sh: [910, 350] } }, M = PV.cloakAt(C, F);
  // the front of it gone: the cloak drawn through a mask with its breast eaten back in torn tatters
  const bite = [[700, 330], [792, 336], [838, 356], [862, 352], [850, 384], [884, 400], [856, 420], [900, 446], [862, 456], [888, 492], [850, 490], [868, 530], [826, 520], [836, 566], [796, 548], [780, 600], [690, 600]], bd = 'M' + bite.map(p => p.join(',')).join('L') + 'Z', id = 'bt' + C.id_();
  PV.halo(C, [880, 380], 250, 0.5, '#8a5ab8'); C.def(`<filter id="${id}w" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="34"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1160" height="660"><rect x="-20" y="-20" width="1160" height="660" fill="#fff"/><path d="${bd}" fill="#000" filter="url(#${id}w)"/></mask>`);
  C.raw(`<g mask="url(#${id})">`); PV.cloak(C, F); C.raw('</g>');
  A.clipTo(C, M.outline, () => C.raw(`<path d="${bd}" fill="#07030c" opacity="0.9" filter="url(#${id}w)"/><path d="M${bite.slice(2, 16).map(p => p.join(',')).join('L')}" fill="none" stroke="#9a5ad0" stroke-width="16" opacity="0.45" filter="url(#soft)"/>`));
  // the torn front: strips of the robe still hanging by a thread, streaming back from the breath, thinning to nothing
  for (let i = 0; i < 15; i++) { const y = 352 + i * 16, x = 872 + Math.sin(i * 1.7) * 14, l = 46 + r() * 66, w = 7 + r() * 9, e = [x - l, y + 24 + r() * 40], m = [x - l * 0.45, y - 8 + r() * 16]; C.raw(`<path d="M${f(x + 14)},${f(y - w)}Q${f(m[0])},${f(m[1] - w)} ${e.map(f)}Q${f(m[0] + 8)},${f(m[1] + w * 0.8)} ${f(x + 14)},${f(y + w)}Z" fill="#100a12"/><path d="M${f(x + 4)},${f(y - w)}Q${f(m[0])},${f(m[1] - w)} ${e.map(f)}" fill="none" stroke="#c8a0e8" stroke-width="2" opacity="0.65"/>`); }
  // threads and rags of the robe drifting off into the dark
  for (let i = 0; i < 30; i++) { const b = bite[2 + Math.floor(r() * 13)], x = b[0] - 14 - r() * 90, y = b[1] - 10 + (r() - 0.5) * 60, z = 3 + r() * 9, a = r() * 6; C.raw(`<path d="${smooth([[x + Math.cos(a) * z * 1.6, y + Math.sin(a) * z], [x + Math.cos(a + 1.8) * z, y + Math.sin(a + 1.8) * z * 0.6], [x + Math.cos(a + 3.3) * z * 1.5, y + Math.sin(a + 3.3) * z], [x + Math.cos(a + 4.6) * z * 0.7, y + Math.sin(a + 4.6) * z * 0.8]], true, 0.3)}" fill="#0c0612" stroke="#b888d8" stroke-width="1.6" stroke-opacity="0.7"/>`); }
  // him: a long lunge, the skull at the end of his arm
  const sp = [520, 306], o = { at: [196, 470], scale: 1.3, hide: ['flask', 'apron'] }, gp = [sp[0] - 52, sp[1] + 76], R = A.fig(C, { torso: 24, head: -14, thigh_n: 16, thigh_f: -40, shin_f: 20 }, o, { n: gp, f: [250, 440] });
  
  A.voidBreath(C, [[sp[0] + 50, sp[1] + 92], [640, 402], [720, 398], [800, 392], [868, 410], [900, 424]], 12, 100, { seed: 5 });
  K.lit(C, () => R.draw());
  PV.halo(C, sp, 160, 0.55, '#b088d0'); A.skull(C, sp, 1.42, { a: -8, gape: 27 });
  A.voidBreath(C, [[sp[0] + 52, sp[1] + 92], [620, 404], [700, 402]], 10, 34, { seed: 9, op: 0.9 });
  R.top(['hand_n']);
  return C.svg();
};
