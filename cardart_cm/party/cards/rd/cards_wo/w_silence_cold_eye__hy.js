'use strict';
// The Cold Eye (WD, 2026-12-23). A ridge of snow over the white tundra, the black star above. The Pursuivant lies up behind the crest and looks along a splinter of black ice as through a glass -> a line of cold goes out of its point -> where it touches a foe crossing the snow, the foe turns white from that edge inward, and stops.
// Anchor: splinter and line. Layers: sky, star, camp, field -> line -> foe, white half -> him, splinter at his eye, hands -> ridge.
const K = require('../r2kit'), PV = require('../parts_pv'), A5 = require('../parts_al5'), W = require('../parts_bw'), H = require('../parts_wo2'), I = require('../parts_wo3'), V4 = require('../parts_ve4a'), U = require('../parts_du2'), G4 = require('../parts_pv4'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_silence_cold_eye', { land: [560, 280], course: 'frost' }), hz = 330;
  D.whiteSky(C, hz, { star: [640, 92, 58], seed: 5 }); D.snowField(C, hz, { seed: 6 }); D.tipi(C, [560, 372], 76, 82, { k: 0.45, seed: 3 }); D.tipi(C, [634, 362], 54, 60, { k: 0.6, seed: 4, rent: 0 });
  const s = 1.0, o = { at: [196, 470], scale: s, lit: { dx: 5, dy: 4, rim: '#eef8ff' } }, pose = { torso: 16, head: 0 }, R0 = G4.man(C, pose, o, {}), hj = R0.J('head'), eye = R0.P ? R0.P('head', [357, 199]) : null; console.log('HEAD', hj, eye);
  const E = [(eye || hj)[0] + 14, (eye || hj)[1]], tip = [E[0] + 246, E[1] + 62], an = Math.atan2(tip[1] - E[1], tip[0] - E[0]) * 57.3, at = t => [E[0] + (tip[0] - E[0]) * t, E[1] + (tip[1] - E[1]) * t];
  const hit = [832, tip[1] + 64], ft = [880, 578], k = 0.78, foe = () => { H.armed(C, { rim: '#dcecf8' }, [928, 262], [1006, 262], [1024, 178], k, -76, { kind: 'axe', L: 92, side: -1 }); return A5.foeTall(C, ft, 440, { k, face: -1, bend: [18, 8, 0, -6, -10], head: 4, L: hit, lit: '#dcecf8', glow: 0.1, eyes: 'wide', seed: 5, shadow: false, armN: [[812, 372], [752, 392], { hand: 'open', flip: true }] }); };
  D.prints(C, [[984, 584], [1050, 560], [1130, 548]], 17, 12, 4);
  C.raw(`<ellipse cx="900" cy="582" rx="170" ry="15" fill="#4c7898" opacity="0.6" ${G.blur(C, 5)}/>`); foe();
  D.turnIce(C, foe, [[640, 300], [806, 268], [846, 268], [896, 300], [912, 340], [890, 400], [874, 470], [852, 540], [842, 620], [640, 620]], { front: [2, 8], seed: 5 }); D.coldLine(C, [tip[0] - 6, tip[1]], [hit[0] + 14, hit[1]], 3, 9); PV.halo(C, [hit[0] + 16, hit[1]], 60, 0.9, '#e8f4ff'); I.plates(C, [hit[0] + 10, hit[1]], [[170, 40, 12, 20], [205, 56, 9, 60], [140, 60, 10, 80], [-120, 50, 9, 10], [110, 46, 8, 40]], { seed: 4 });
  const Z = G4.man(C, pose, o, { n: { to: at(0.24), hand: 'fist', grip: an }, f: { to: at(0.62), hand: 'fist', grip: an }, top: h => { h.card(() => D.blackIce(C, E, tip, 25, { core: 0.5 })); h.hand('f'); h.hand('n'); } });
  V4.bright(C, 1.15, () => Z.put());
  D.snowRidge(C, [[-20, 520], [90, 500], [220, 506], [330, 528], [450, 552], [600, 590], [760, 640]], { seed: 4 });
  return C.svg(); };
