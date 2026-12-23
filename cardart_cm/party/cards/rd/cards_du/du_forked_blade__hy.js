'use strict';
// Forked Blade (batch du-H, 2026-12-22). A moor under storm. The blade over his head parts into two points -> from each point its own stroke of lightning -> one takes the near foe, the other the far one and the oak it stands under -> the light jumps from the first to the foe beside it.
// Anchor: the two points. Layers: sky, moor -> oak -> foes far to near -> strokes -> him, blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_forked_blade', { land: [700, 300] }), L = [560, 170], lit = '#dfe4ff'; H.moor(C); H.blastedOak(C, [850, 452], 250);
  const F = (s, k, o) => Y.foe(C, s, k, -1, Object.assign({ L, lit, eyes: 'wide', glow: 0.22, rimW: 4 }, o));
  const M3 = F([[1040, 520], [1044, 470], [1046, 420], [1050, 366], [1058, 330]], 0.56, { seed: 8, head: -14 }); M3.axe([1062, 372], [1096, 348], [1092, 300], -100, 62, 44, 1, 50); M3.arm([1036, 376], [996, 372], [980, 330], 'open');
  const M2 = F([[876, 566], [880, 508], [884, 446], [892, 384], [906, 346]], 0.64, { seed: 5, head: -18 }); M2.sword([906, 392], [956, 380], [968, 326], -66, 110, 9); M2.arm([876, 398], [836, 420], [812, 376], 'open');
  const M1 = F([[672, 622], [680, 550], [690, 470], [706, 390], [728, 344]], 0.8, { seed: 3, head: -22, wind: 0.2 }); M1.cleaver([726, 402], [790, 420], [812, 356], -66, 1, 1.15); M1.arm([690, 408], [636, 420], [604, 366], 'open');
  const o = { at: [222, 366], scale: 0.92, hide: ['rapier', 'dagger'] }, g = [300, 168], a = 6; U.feetShadow(C, [92, 330], 606);
  const R = U.fit(C, 'duelist', { torso: -4, head: 2, cape: 34, sash: 24 }, o, { n: g, f: [96, 260], feet: { n: [330, 574], f: [96, 576] } });
  const B = H.forkBlade(C, g, a, 300, { k: 1, part: 'blade', spread: 104, w: 15 }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#e4e8ff' }); H.forkBlade(C, g, a, 300, { part: 'hilt' }); R.top(['hand_n']);
  const [t0, t1] = B.tips;
  H.strike(C, [t0, [740, 90], [900, 150], [1000, 236], [1040, 330]], 15, { seed: 5, side: [[0.25, -50, 90], [0.5, 60, 100], [0.62, -20, 110], [0.8, 150, 70]] });
  H.strike(C, [t1, [640, 262], [660, 330], [694, 404]], 17, { seed: 9, side: [[0.35, 20, 80], [0.6, 160, 60]] });
  H.strike(C, [[712, 430], [790, 456], [880, 440]], 10, { seed: 4, side: [[0.5, 70, 60]] });
  H.crackle(C, [700, 410], [[0, 0, 110, 90], [10, 4, 60, 70]], 6, 5); H.crackle(C, [1044, 350], [[0, 20, 100, 70]], 5, 8); H.crackle(C, [886, 440], [[0, 0, 100, 70]], 5, 3);
  return C.svg(); };
