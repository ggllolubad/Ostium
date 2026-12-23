'use strict';
// Ember Bowl (repair 2026-12-23). Close, on a threshing floor at evening: a shallow iron bowl of live embers planted on one flat palm, he flings a fistful with the other -> they fan out -> and land on the foe, whose cloth has caught at breast and shoulder: one hand up against them, the other low with its axe.
// Anchor: the throwing hand. Layers: floor, barn -> foe, axe -> him, far arm with the bowl, embers in it -> thrown embers, fires on the foe -> near hand.
const K = require('../r2kit'), A = require('../parts_al'), EL = require('../parts_el2'), PV = require('../parts_pv'), M2 = require('../parts_vs2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), Z = require('../parts_ve12'), { hy } = K;
module.exports = () => { const C = hy.card('ve_ember_bowl', { land: [420, 320] }), lit = '#ffb868'; M2.threshFloor(C, {}); for (const [x, y, k] of [[960, 454, 0.94], [1040, 474, 1.2], [1106, 506, 1.28], [30, 460, 0.86]]) Z.shock(C, [x, y], k, { seed: x });
  const F = B.foe(C, [168, 790], 700, 1, { bend: [22, 16, -2, -10, -8], head: -6, L: [520, 300], lit, eyes: 'wide', seed: 6, far: null });
  V.axe(C, Z.armed(C, F, 1), F.sh(1), [312, 474], [346, 574], -58, 104, 80, 1, 96, 17);
  V.foeArm(C, F, F.sh(-1), [42, 330], [44, 206], { open: -84, flip: true }, 1);
  const bowl = [566, 440], hand = [520, 214], lt = { dx: 5, rim: '#ffc890' }, T = { k: 1.12, tint: [1.06, 1, 0.92], w: 4 };
  const R = M.monk(C, { torso: 12, head: 4 }, { at: [828, 572], scale: 1.32, mirror: true, lit: lt }, { n: { to: hand, open: true, view: 'palm', point: 196, spread: 0.2, curls: [0.1, 0.12, 0.2, 0.3], bend: 1, len: 1.16, drop: 54 }, f: { to: [bowl[0] + 14, bowl[1] + 50], flat: true, point: 178, cup: 0.4, bend: 1, len: 1.05, drop: 44 } });
  H.crisp(C, () => R.draw(), T); R.heart('fire', 40, 0.5); H.crisp(C, () => R.top('f', ['back']), T);
  A.lathe(C, [bowl[0], bowl[1] + 44], [[0, 34], [5, 38], [12, 30], [22, 62], [40, 92], [52, 98], [58, 104]], { e: 0.26, col: '#4a4644', dark: '#100d0c', lite: '#d8a878', lx: -1, top: 'open', inside: '#2a0e06', w: 5 }); Z.embers(C, [bowl[0], bowl[1] - 10], 176, 34, { seed: 5, size: 19, flat: true }); PV.flames(C, [[530, 428, -96, 52, 16], [566, 424, -86, 70, 19], [604, 430, -96, 46, 15]].map(([x, y, a, L2, w], i) => ({ b: [x, y], a, L: L2, w, s: 4, ph: i })), {}); H.crisp(C, () => R.top('f', ['front']), T);
  const hit = [252, 344]; Z.coalFan(C, [470, 226], hit, 14, 84, { seed: 6, n: 70, sag: 26 });
  B.noWash(C, () => EL.hit(C, 'fire', [hit[0] - 8, hit[1] + 14], 96, { dir: [-1, -0.1], avoid: F.eyesAt, seed: 5 }));
  H.crisp(C, () => R.top('n', ['hand']), T); R.veins('n', 'fire', 0.9);
  PV.flipCard(C); return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
