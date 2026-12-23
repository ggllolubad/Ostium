'use strict';
// Deadhead (WE, 2026-12-23). A rose walk in the blighted garden, eyes open in the hedge. A swollen bloom has grown out of a foe's shoulder -> the Hexweaver has just closed a gardener's long shears on its stalk -> the cut stalk weeps -> the bloom drops, and is grey before it lands; its petals come off.
// Close. Anchor: the closed blades on the stalk. Layers: walk -> foe with its blooms -> stalk -> shears -> her fists -> falling bloom.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A5 = require('../parts_al5'), N = require('../parts_hxu'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), FX = require('../parts_fxd'), Z6 = require('../parts_hx6'), { hy } = K;
module.exports = () => { const C = hy.card('w_garden_deadhead', { land: [640, 300], course: 'toxin' }), lit = '#e4eca0';
  J.roseWalk(C, { v: [540, 262], F: 660, arches: [11, 8.7, 6.9], eyes: [[-1, 1.75, 2.75, 0.17, 0.7], [-1, 0.85, 2.55, 0.15, 0.7], [1, 1.9, 5.4, 0.2, -0.3], [1, 1.2, 4.7, 0.17, -0.5]] });
  // the foe, in the garden's keeping: blooms on its breast; its far hand flung up, the near one down
  A5.foeArm(C, { col: '#0c0a07', rim: lit }, [950, 330], [1018, 408], [1040, 332], 1.2, { hand: 'open', lw: 4 });
  const M = A5.foeTall(C, [900, 900], 830, { k: 1.26, face: -1, bend: [0, 0, 4, 16, 30], head: 4, L: [600, 260], lit, glow: 0.16, eyes: 'wide', seed: 7, shadow: false, armN: [[846, 520], [792, 606], { hand: 'open', lw: 4 }] });
  J.stalk5(C, [M.at(23, -0.1), M.at(20, -0.4), M.at(16.6, -0.1)], 11, { leafAt: 0.6 }); J.bloom5(C, M.at(16, -0.05), 40, { a: 20, seed: 9 }); J.bloom5(C, M.at(20.4, -0.62), 32, { a: 50, seed: 4 });
  const cut = [742, 316], ft = [838, 356], A7 = require('../parts_al7'); for (const [a, l] of [[-160, 58], [140, 50], [60, 46], [-70, 44]]) A7.leaf(C, ft, a, l, 14, { ink: 3 }); J.stalk5(C, [[848, 362], [806, 338], cut], 16, { cut: true, leafAt: 0.35 });
  // the shears, shut on it
  const P = [576, 372], sh = J.gardenShears(C, P, -18, 3.4, 178, 262, { spread: 11, k: 1.1 }), g1 = sh.h1(0.41), g2 = sh.h2(0.84);
  const s = 1.46, o = { at: [236, 556], scale: s, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 10, head: 6, skirt: 10 }, o, { n: [g2[0] - 26, g2[1] + 2], f: [g1[0] - 26, g1[1] + 12], feet: { n: [170, 860], f: [330, 860] } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim: lit, solid: 1 });
  const fs = R.J('upperarm_f'), fw = [g1[0] - 14, g1[1] + 22], fe = [fw[0] - 40, fw[1] + 66]; Z6.farArm(C, [fs[0] - 30, fs[1] + 10], fe, fw, s * 0.74, { over: 0.1 }); Z6.overArm(C, R); sh.handles(); sh.blades(); N.farFist(C, { J: n => n === 'hand_f' ? fw : fe }, s, { turn: -14 }); R.top(['hand_n']);
  // the bloom, dead before it lands: head first, straight down from the cut
  for (const [x, y, l, w] of [[728, 352, 48, 3], [750, 346, 62, 2.4], [772, 372, 36, 2.4]]) G.line(C, [[x, y], [x - 3, y + l]], w, '#d8d4c4', 0.5);
  FX.limpBloom(C, [750, 482], 42, 16, { seed: 5, cols: ['#4c342c', '#6a4a40', '#806056', '#947468'] }); J.petal5(C, [692, 530], 15, 130, { col: '#8a5a42', lite: '#d0a484' }); J.petal5(C, [762, 570], 16, 40, { col: '#7c4a36', lite: '#c89878' }); J.petal5(C, [706, 448], 13, 80, { col: '#946048', lite: '#d8ac84' });
  return C.svg(); void PV; };
