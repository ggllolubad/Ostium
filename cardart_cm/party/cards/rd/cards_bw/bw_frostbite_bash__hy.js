'use strict';
// Hailstone (helper D, 2026-12-22, third version). A heath under a hailstorm. He holds his door flat over his own head by its strap, the hail bursting on it, his mace hanging low in the other hand -> beside him the biggest stone of the storm comes down on the foe that had no roof: it drives the hood over sideways on to the shoulder -> knees going, hand open, its axe already falling.
// Anchor: the stone on the hood. Layers: heath, far hail -> stone's trail -> foe -> falling axe -> him, door, strap -> stone, cracks -> pieces -> near hail.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), Z = require('../parts_bw8'), B3 = require('../parts_bw3'), G = require('../parts_grip'), Q4 = require('../parts_fix4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_frostbite_bash', { land: [800, 260], course: 'frost' }), L = [560, 120], lit = '#d8e8f4'; Q4.openHeath(C, {}); Z.hail(C, 64, { seed: 5, k: 0.6, y1: 470 });
  const st = [838, 216], RS = 122, q = [908, 300];
  for (let i = 0; i < 15; i++) { const dx = -96 + i * 13.6 + (i * 37 % 9), l = 60 + (i * 53 % 90), w = 2 + (i * 29 % 5); C.raw(`<path d="M${f(st[0] + dx * 0.96 - (st[1] - 60) * 0.18 - l * 0.18)},${f(st[1] - 60 - l - 50)}L${f(st[0] + dx - w)},${st[1] - 50}L${f(st[0] + dx + w)},${st[1] - 50}Z" fill="#eaf6ff" opacity="0.42" style="filter:blur(1.2px)"/>`); }
  PV.halo(C, [900, 360], 250, 0.6, '#f0faff'); let M; require('../parts_bw7').bend(C, () => { M = Y.foe(C, [[772, 700], [812, 628], [872, 556], [914, 474], [934, 432]], 1.0, -1, { L, lit, eyes: 'wide', seed: 6, head: 40, rimW: 4 }); }, (x, y) => { const dx = x - st[0], dy = y - st[1], d = Math.hypot(dx, dy) || 1, R0 = RS * 1.0; return d < R0 ? [st[0] + dx / d * R0, st[1] + dy / d * R0] : [x, y]; });
  M.arm([940, 500], [1012, 474], [1040, 392], 'open'); M.arm([890, 520], [790, 508], [722, 536], 'open'); W.battleAxe(C, [606, 540], [652, 402], { sd: 1, W: 58 });
  const R = W.him(C, { torso: 4, head: 4 }, { at: [262, 392], scale: 0.9, feet: { n: [176, 578], f: [348, 582] }, lit: { rim: '#e4f0fa' } }, { n: { to: [428, 338], mace: true, grip: 74, len: 1.45, bend: 1, maxBend: 112 }, f: { to: [226, 98], len: 1.6, bend: -1, grip: 0 } });
  R.shadow(606); const D = Z.doorBox(C, [18, 78], [84, 32], [408, -22], [0, -25], { seed: 6 }); Z.hailBounce(C, D(0, 0.02, 1), D(0, 0.98, 1), 10, { seed: 12, up: 40, R: 11 });
  G.strapGrip(C, [226, 88], -3, 1.15); R.farArm(); R.top('f', ['hand'], true); R.draw({ far: false }); Z.ironHead(C, R, 'n', 92); 
  Q4.lumpStone(C, st, RS, { seed: 4 }); Z.clip(C, `M${st[0] - RS},${st[1]}a${RS},${RS} 0 1,0 ${RS * 2},0a${RS},${RS} 0 1,0 ${-RS * 2},0Z`, () => Z.forkCracks(C, [q[0] - 4, q[1] - 6], [[-154, 190], [-112, 140]], { seed: 6, w: 11 }));
  Z.chunksOut(C, q, -30, 70, 190, 9, { seed: 5, big: 26 }); Z.chunksOut(C, [q[0] - 60, q[1] + 26], 140, 60, 120, 6, { seed: 8, big: 22 });
  Z.hail(C, 22, { seed: 9, k: 1.2, y0: 180, y1: 610, clear: [930, 420, 130] }); Z.hailGround(C, {});
  return C.svg();
};
