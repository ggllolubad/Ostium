'use strict';
// Barber-Surgeon (redrawn 2026-12-22, close). A surgeon's shop, light from a leaded window. A foe has reached for him across the table -> he lays the barber's razor, its horn handle through his fist, on the forearm and draws it back, as one opens a vein -> the cut lies open behind the edge, the blood runs down the sleeve and drips into the brass bowl that stands ready.
// Anchor: the edge in the cut. Layers: shop -> table, bowl back -> foe, its arm -> cut, runs -> razor -> him, fist -> bowl front.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), D = require('../parts_du'), D3 = require('../parts_du3'), D6 = require('../parts_du6'), Y = require('../parts_x2'), BM = require('../parts_bm'), O2 = require('../parts_or2'), X1 = require('../parts_fix1'), { hy } = K;
module.exports = () => { const C = hy.card('du_barbers_trade', { land: [720, 330] }), lit = '#fff0c8', L = [540, 180]; X1.surgeonShop(C);
  const M = Y.foe(C, [[1010, 1000], [1006, 800], [1000, 600], [988, 420], [972, 290]], 1.36, -1, { L, lit, glow: 0.14, rimW: 5, eyes: 'wide', seed: 5, head: -4, shadow: false }); M.arm([930, 380], [852, 470], [640, 412], 'open');
  const cut = [[702, 399], [752, 407], [802, 422]]; D3.slit(C, cut, 15); D3.thinRun(C, [[752, 412], [750, 444], [752, 482]], 9, 3); D3.thinRun(C, [[786, 420], [785, 450], [787, 474]], 6, 5); X1.bloodDrops(C, [[752, 512, 6], [753, 540, 5]]);
  const g = [520, 262], a = 32; X1.razor(C, g, a, 196, 1.12, { side: 1, wet: true });
  const R = U.fit(C, 'duelist', { torso: 8, head: 8, cape: -8 }, { at: [262, 650], scale: 1.7, hide: ['rapier', 'dagger'] }, { n: g, f: [420, 560] }); K.lit(C, () => R.draw(), { dx: -6, dy: 5, rim: lit }); X1.clip(C, 'M-20,-20H1140V640H-20Z', () => R.top(['hand_f'])); R.top(['hand_n']);
  D3.bowl(C, [752, 566], 78, 42, 0, { lv: 0.8, col: ['#ffe8a8', '#c89a4c', '#4a2c10'] }); return C.svg(); };
