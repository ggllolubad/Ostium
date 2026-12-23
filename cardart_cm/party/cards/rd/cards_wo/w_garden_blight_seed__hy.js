'use strict';
// Blight Seed (WE, 2026-12-23). The gardener's seed house, half its panes out, creepers with eyes coming in. The Oracle has flicked one black seed off her thumb -> it has gone into the breast of a foe grown over with moss and leaves -> from the hole the green dies outward in a ring: grey dust in the middle, brown at the edge, green beyond.
// Anchor: the hole in the dead ring. Layers: house -> foe -> moss coat -> dead ring -> seed's track -> Oracle.
const K = require('../r2kit'), PV = require('../parts_pv'), A5 = require('../parts_al5'), Q = require('../parts_or4'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_garden_blight_seed', { land: [370, 330], course: 'toxin' }), lit = '#e8eca8';
  J.seedHouse(C, { v: [660, 256], chest: [2.0, 3.2], pots: [[-1.75, 0.2, 'fern'], [-0.55, 0.22, 'bloom'], [0.1, 0.15, 'dead'], [0.6, 0.2, 'fern'], [1.35, 0.18, 'bloom']] });
  J.creeper(C, [[60, -10], [92, 60], [70, 130], [110, 196], [96, 250]], 7, { seed: 4, n: 20, l: 30, eyes: [[0.36, 20, 0.6], [0.92, 17, 0.6]] }); J.creeper(C, [[560, -10], [548, 40], [572, 84], [560, 130]], 6, { seed: 8, n: 13, l: 24, eyes: [[0.9, 16, -0.3]] });
  // the foe, green from head to hem
  H.armed(C, { rim: lit }, [308, 246], [204, 262], [176, 176], 0.84, -104, { kind: 'axe', L: 92, back: 60, W: 70, side: 1 });
  const hole = [352, 352], M = A5.foeTall(C, [356, 602], 500, { k: 0.8, face: 1, bend: [8, 6, -4, -16, -26], head: -10, L: [700, 260], lit, glow: 0.16, eyes: 'wide', seed: 6, w: [112, 102, 92, 86, 42] });
  // its near arm comes out from under the leaves at the shoulder
  A5.foeArm(C, M, M.at(24.6, 0.1), [448, 232], [506, 166], 0.84, { hand: 'open' });
  J.coat5(C, M, hole, 74, 112, { seed: 5, n: 1600, z: 10 }); J.deadDust(C, [hole[0], hole[1] + 20], 50, 560);
  J.starHole(C, hole, 20, 22, 10, { seed: 4 });
  // her
  const tip = [676, 262], R = Q.seer(C, { at: [872, 346], scale: 0.88, mirror: true, torso: 5, head: 6, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: tip, hand: 'point' }, f: { to: [742, 384], hand: 'fist', front: 1, a: -20 } });
  G.shade(C, 872, 604, 140, 12, 0.6); R.draw(); J.seedPacket(C, [738, 392], -10, 1.05); R.over('f', ['index', 'middle', 'ring', 'little']);
  // the seed's way: a thin dark line in the air, a few husks
  { const A = require('../parts_al'), a = [tip[0] - 8, tip[1] - 2], b = [hole[0] + 20, hole[1] - 6], P = t => { const p = G.lerp(a, b, t); return [p[0], p[1] - 150 * t * (1 - t)]; }, q = Array.from({ length: 21 }, (_, i) => P(i / 20)), d = A.ribD(q, [0.7, 1.5, 2.3, 3.2, 1.6], 60, 0, 3); C.raw(`<path d="${d}" fill="none" stroke="#1c2008" stroke-width="3.4" opacity="0.4" ${G.blur(C, 0.8)}/><path d="${d}" fill="${G.lin(C, a, b, [[0, '#fbfcdc', 0.35], [0.4, '#fbfcdc', 0.8], [1, '#fffff0', 1]])}"/>`); for (const [t, o, z] of [[0.3, 9, 2.2], [0.46, -8, 2.6], [0.62, 10, 2.4], [0.74, -7, 2]]) { const p = P(t); C.raw(`<ellipse cx="${p[0]}" cy="${p[1] + o}" rx="${z * 1.6}" ry="${z}" transform="rotate(${-30 + o * 9} ${p[0]} ${p[1] + o})" fill="#14140c" stroke="#d8dca8" stroke-width="1"/>`); } }
  return C.svg(); void PV; void A5; void Q; void G; void H; void lit; };
