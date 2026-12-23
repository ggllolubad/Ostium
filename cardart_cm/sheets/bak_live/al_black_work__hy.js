'use strict';
// Black Work, "Death's Head" (repair 2026-12-21). An ossuary: walls of stacked bones and skulls, a candle. He thrusts a real skull out before
// him on his open grip, jaw dropped -> out of the jaw rolls a torn black-violet breath that spreads as it goes -> it breaks over the foe, and
// where it touches, the front of the robe frays away into nothing. The foe reels back, arms flung wide. (Water becomes Void.)
// Layers: bone wall -> foe with its front unravelling -> breath behind -> him -> skull -> breath from the jaw -> his fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_black_work', { land: [560, 220] }), L = [420, 160], lit = '#d8c4e0', r = PV.rng11(6);
  A.ossuary(C, { L: [330, 230] });
  const F = { spine: [[884, 640], [886, 530], [884, 422], [908, 330], [944, 288]], k: 1.0, face: -1, head: 0, L, lit, eyes: 'wide', seed: 13, glow: 0.26, near: { el: [838, 256], wr: [812, 154], hand: 'open', sh: [884, 362] }, far: { el: [1030, 380], wr: [1070, 300], hand: 'open', sh: [936, 356] } }, M = PV.cloakAt(C, F);
  // the front of it gone: the cloak drawn through a mask with its breast eaten back in torn tatters
  const bite = [[740, 340], [820, 344], [862, 352], [898, 366], [880, 390], [924, 408], [894, 430], [930, 456], [890, 474], [912, 504], [872, 512], [880, 544], [838, 540], [800, 560], [740, 560]], bd = 'M' + bite.map(p => p.join(',')).join('L') + 'Z', id = 'bt' + C.id_();
  PV.halo(C, [880, 380], 250, 0.5, '#8a5ab8'); C.def(`<filter id="${id}w" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="34"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1160" height="660"><rect x="-20" y="-20" width="1160" height="660" fill="#fff"/><path d="${bd}" fill="#000" filter="url(#${id}w)"/></mask>`);
  PV.halo(C, [850, 440], 150, 0.95, '#a878d8'); C.raw('<ellipse cx="868" cy="440" rx="74" ry="104" fill="#6a4890" opacity="0.55" filter="url(#soft)"/>'); C.raw(`<g mask="url(#${id})">`); PV.cloak(C, F); C.raw('</g>');
  A.clipTo(C, M.outline, () => C.raw(`<path d="${bd}" fill="#07030c" opacity="0.25" filter="url(#${id}w)"/><path d="M${bite.slice(1, 13).map(p => p.join(',')).join('L')}" fill="none" stroke="#c890ff" stroke-width="16" opacity="0.7" filter="url(#soft)"/>`));
  // the torn front: strips of the robe still hanging by a thread, streaming back from the breath, thinning to nothing
  for (let i = 0; i < 9; i++) { const y = 372 + i * 20, x = 906 + Math.sin(i * 1.7) * 12 - Math.max(0, i - 5) * 12, l = 46 + r() * 46, w = 5 + r() * 6, e = [x - l, y + 6 + r() * 44], m = [x - l * 0.4, y - 14 + r() * 10]; C.raw(`<path d="M${f(x + 16)},${f(y - w)}Q${f(m[0])},${f(m[1])} ${e.map(f)}Q${f(m[0] + 12)},${f(m[1] + w * 1.8)} ${f(x + 16)},${f(y + w)}Z" fill="#0d0810"/><path d="M${f(x + 2)},${f(y - w)}Q${f(m[0])},${f(m[1])} ${e.map(f)}" fill="none" stroke="#c8a0e8" stroke-width="1.8" opacity="0.6"/>`); }
  // threads and rags of the robe drifting off into the dark
  for (let i = 0; i < 13; i++) { const b = bite[2 + Math.floor(r() * 10)], x = b[0] - 14 - r() * 90, y = b[1] - 10 + (r() - 0.5) * 60, z = 3 + r() * 9, a = r() * 6; C.raw(`<path d="${smooth([[x + Math.cos(a) * z * 1.6, y + Math.sin(a) * z], [x + Math.cos(a + 1.8) * z, y + Math.sin(a + 1.8) * z * 0.6], [x + Math.cos(a + 3.3) * z * 1.5, y + Math.sin(a + 3.3) * z], [x + Math.cos(a + 4.6) * z * 0.7, y + Math.sin(a + 4.6) * z * 0.8]], true, 0.3)}" fill="#0c0612" stroke="#b888d8" stroke-width="1.6" stroke-opacity="0.7"/>`); }
  // him: a long lunge, the skull at the end of his arm
  const sp = [520, 306], o = { at: [196, 470], scale: 1.3, hide: ['flask', 'apron'] }, gp = [sp[0] - 52, sp[1] + 76], R = A.fig(C, { torso: 24, head: -14, thigh_n: 16, thigh_f: -40, shin_f: 20 }, o, { n: gp, f: [250, 440] });
  
  const VS = { body: '#7a48ac', shade: '#1c0a2c', lite: '#dcb8ff', ink: '#0a0310', core: '#0a0412' }; A.softGas(C, [[sp[0] + 40, sp[1] + 92], [620, 398], [700, 396], [770, 408], [830, 424]], 14, 80, Object.assign({ seed: 6, n: 9, inkN: 7, curls: 6, tear: 22, blur: 1.8, wisps: 7, op: 1 }, VS));
  K.lit(C, () => R.draw());
  PV.halo(C, sp, 160, 0.55, '#b088d0'); A.skull(C, sp, 1.42, { a: -8, gape: 27 });
  A.softGas(C, [[sp[0] + 40, sp[1] + 92], [600, 400], [650, 400]], 9, 24, Object.assign({ seed: 9, n: 5, inkN: 2, curls: 1, tear: 8, blur: 1.8, wisps: 1 }, VS));
  R.top(['hand_n']);
  return C.svg();
};
