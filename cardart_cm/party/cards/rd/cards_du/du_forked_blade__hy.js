'use strict';
// Forked Blade (batch du-H, 2026-12-22). A moor under storm. The blade he holds up parts into two points -> from each point its own stroke of lightning -> the lower takes the near foe and jumps to the one beside it, the upper goes over through the oak it once split and into the third.
// Anchor: the two points. Layers: sky, moor -> oak -> foes far to near -> strokes -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_forked_blade', { land: [700, 300] }), L = [560, 170], lit = '#dfe4ff'; H.moor(C); H.blastedOak(C, [806, 456], 318);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.22, rimW: 4 }, o));
  const M3 = F([[1040, 520], [1042, 474], [1042, 424], [1040, 376], [1042, 344]], 0.5, { seed: 8, head: -8 }); M3.axe([1052, 380], [1088, 384], [1098, 338], -84, 58, 42, 1, 46); M3.arm([1026, 388], [996, 424], [986, 462], 'open');
  const M2 = F([[866, 566], [870, 510], [870, 450], [868, 398], [872, 362]], 0.58, { seed: 5, head: -12 }); M2.sword([888, 408], [930, 418], [944, 372], -76, 96, 9); M2.arm([852, 412], [822, 460], [838, 508], 'open');
  const M1 = F([[668, 624], [676, 556], [680, 480], [682, 410], [694, 364]], 0.72, { seed: 3, head: -16, wind: 0.2 }); M1.arm([716, 424], [758, 452], [778, 402], 'open', true); M1.cleaver([662, 424], [604, 446], [560, 402], -112, -1, 1.05);
  const o = { at: [196, 366], scale: 0.92, hide: ['rapier', 'dagger'] }, g = [333, 118], a = 15; U.feetShadow(C, [66, 304], 606);
  const R = U.fit(C, 'duelist', { torso: 2, head: 0, cape: 40, sash: 24 }, o, { n: g, f: [70, 270], feet: { n: [312, 574], f: [66, 576] } });
  const B = H.forkBlade(C, g, a, 292, { k: 1.06, part: 'blade', spread: 116, w: 17, at: 0.44 }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#e4e8ff' }); H.forkBlade(C, g, a, 292, { k: 1.06, part: 'hilt' }); R.top(['hand_n']);
  const [t0, t1] = B.tips.map(p => [p[0] - 5, p[1]]);
  H.strike(C, [t0, [700, 78], [820, 80], [900, 176], [990, 230], [1034, 386]], 17, { seed: 5, side: [[0.2, -60, 60], [0.42, 100, 120], [0.55, -30, 120], [0.72, -10, 90], [0.85, 150, 60]] });
  H.strike(C, [t1, [650, 268], [640, 330], [674, 440]], 19, { seed: 12, side: [[0.3, -10, 90], [0.6, 160, 60]] });
  H.strike(C, [[684, 446], [740, 486], [800, 458], [862, 462]], 12, { seed: 4, side: [[0.5, 80, 60]] });
  H.crackle(C, [676, 450], [[0, 0, 112, 90], [10, 4, 64, 100]], 7, 5); H.crackle(C, [1036, 390], [[0, 0, 100, 80], [0, 0, 60, 46]], 6, 8); H.crackle(C, [866, 462], [[0, 0, 100, 74]], 6, 3);
  return C.svg(); };
