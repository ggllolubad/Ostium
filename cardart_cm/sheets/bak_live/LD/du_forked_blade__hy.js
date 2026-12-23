'use strict';
// Forked Blade (batch du-H, 2026-12-22). A moor under storm. The blade he holds up parts into two points -> from each point its own stroke of lightning -> the lower takes the near foe and jumps to the one beside it, the upper goes over through the oak it once split and into the third.
// Anchor: the two points. Layers: sky, moor -> oak -> foes far to near -> strokes -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_forked_blade', { land: [700, 300] }), L = [560, 170], lit = '#dfe4ff'; H.moor(C); H.blastedOak(C, [964, 456], 300);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.22, rimW: 4 }, o));
  const M3 = F([[1040, 520], [1042, 474], [1042, 424], [1040, 376], [1042, 344]], 0.5, { seed: 8, head: -8 }); M3.axe([1056, 382], [1090, 420], [1084, 466], 88, 42, 40, 1, 52); M3.arm([1026, 386], [1000, 422], [1006, 470], 'fist');
  const M2 = F([[896, 566], [900, 510], [900, 450], [898, 398], [902, 362]], 0.58, { seed: 5, head: -12 }); M2.sword([882, 410], [838, 434], [822, 388], -98, 104, 9); M2.arm([916, 410], [956, 446], [954, 504], 'fist');
  const M1 = F([[668, 624], [676, 556], [680, 480], [682, 410], [694, 364]], 0.72, { seed: 3, head: -16, wind: 0.2 }); M1.arm([712, 426], [750, 474], [756, 540], 'fist'); M1.cleaver([662, 424], [604, 446], [560, 402], -112, -1, 1.05);
  const o = { at: [196, 366], scale: 0.92, rot: 2, hide: ['rapier', 'dagger'] }, g = [333, 118], a = 15; U.feetShadow(C, [66, 304], 606);
  const R = U.fit(C, 'duelist', { torso: 2, head: 0, cape: 40, sash: 24 }, o, { n: g, f: [302, 262], feet: { n: [312, 574], f: [66, 576] } });
  const B = H.forkBlade(C, g, a, 292, { k: 1.06, part: 'blade', spread: 116, w: 17, at: 0.44 }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#e4e8ff' }); H.forkBlade(C, g, a, 292, { k: 1.06, part: 'hilt' }); R.top(['hand_n']);
  const [t0, t1] = B.tips.map(p => [p[0] - 5, p[1]]);
  H.strike(C, [t0, [700, 78], [820, 80], [900, 176], [990, 230], [1034, 386]], 17, { seed: 5, side: [[0.2, -60, 60], [0.42, 100, 120], [0.55, -30, 120], [0.72, -10, 90], [0.85, 150, 60]] });
  H.strike(C, [t1, [650, 268], [640, 330], [674, 440]], 19, { seed: 12, side: [[0.3, -10, 90], [0.6, 160, 60]] });
  H.strike(C, [[684, 446], [740, 486], [810, 466], [890, 456]], 12, { seed: 4, side: [[0.5, 80, 60]] });
  H.crackle(C, [676, 450], [[0, 0, 100, 84]], 7, 5); H.crackle(C, [1036, 390], [[0, 0, 96, 70]], 6, 8); H.strikeEnd(C, [896, 450], 13, 3); H.strikeEnd(C, [676, 444], 14, 8); H.strikeEnd(C, [1036, 388], 11, 5);
  return C.svg(); };
