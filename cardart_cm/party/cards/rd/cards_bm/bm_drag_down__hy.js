'use strict';
// Drag Down (bm-d, repaired 2026-12-22). The aisle of a stable by night. Two foes stood in front of the third -> the bill has gone in low between them and its hook has the third by the cloak at the shoulder -> he leans back and hauls: it comes through the two of them on its heels, ploughing the straw, and they are knocked aside.
// Anchor: the cloak drawn out to the hook. Light: the lantern, above. Layers: stable, furrows -> the far one, the near one -> bill -> dragged foe, cloth, horn -> him.
const K = require('../r2kit'), LV = require('../parts_lvm'), MX = require('../parts_mx'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), A = require('../parts_al'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), V2 = require('../parts_vs2'), { hy, f } = K;
module.exports = () => { const C = hy.card('bm_drag_down', { land: [520, 220] }), lit = '#ffcf88', L = [700, 90]; require('../parts_hx2').stable(C, { fy: 480, L: [700, 60] }); for (const [x, s] of [[298, 3], [340, 6], [382, 8]]) PV.fbar(C, [[x, 52], [x + 1, 280], [x, 482]], 44, { pal: { base: '#4a3220', dark: '#120b07', lite: '#8a6644', edge: '#ffd090' }, t: 7, grain: 7, seed: s });
  const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = B2.F0(C, F); B2.skid(C, [30, 500], [400, 566], 34, { bits: 'straw', seed: 3, dark: '#120b07' }); B2.skid(C, [20, 560], [380, 604], 40, { bits: 'straw', seed: 6, dark: '#120b07' }); BM.shade(C, 960, 596, 170); BM.shade(C, 500, 598, 140); BM.shade(C, 180, 556, 90);
  W.battleAxe(C, [96, 566], [250, 520], { sd: 1, W: 46 });
  W.sword(C, [120, 596], [236, 578], { w: 11 });
  const b = BM.bill(C, [1112, 222], [500, 392], { side: -1, k: 0.98, hk: 1.4 }), h = b.heel; b.put();
  BM.foeLeg(C, M0, [408, 470], [372, 540], [318, 592], 40, 0.86); BM.foeLeg(C, M0, [440, 474], [512, 566], [420, 590], 100, 0.88);
  const M = Y.foe(C, [[400, 530], [412, 458], [440, 392], [482, 336], [516, 306]], 0.88, 1, { ...F, eyes: 'wide', seed: 5, head: 14, w: [84, 88, 90, 84, 42], wind: 0.4 }); M.arm([452, 384], [470, 480], [560, 520], 'open');
  // the robe itself, in one piece over the horn and round into the notch behind it
  MX.bightOver(C, M, [534, 378], [494, 446], b, { rim: '#ffd8a0' });
  const P = BM.man(C, { at: [956, 386], scale: 0.88, mirror: true, pose: { torso: -18, head: 12 }, feet: { n: [1070, 562], f: [822, 572] }, bill: b, n: 0.09, f: 0.8, lit, dx: 5, noBill: true, el: { n: -1 } }); P.put(); C.def('<clipPath id="lt"><path d="M745,-20H1140V640H745Z"/></clipPath>'); C.raw('<g clip-path="url(#lt)">'); b.put(); C.raw('</g>'); LV.top(C, P, LV.ALL); return C.svg(); };
