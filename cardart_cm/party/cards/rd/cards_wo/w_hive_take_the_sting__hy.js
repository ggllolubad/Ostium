'use strict';
// Take the Sting (WD, 2026-12-23). The foot of a great spire on the violet plain. The Bulwark is down behind the lid of a cauldron, held by its strap handle -> wasps come out of the pits of the spire like hail and break on it -> six stings have gone right through the copper, thin as needles, a drop on each, and stop short of him.
// Anchor: the lid with the three points. Layers: sky, spires -> far wasps -> wasps at the lid's far side -> lid -> stings -> him, far fist on the handle, near palm -> nearest wasps.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), V4 = require('../parts_ve4a'), G = require('../parts_wo1'), D = require('../parts_wo4'), FX = require('../parts_fxd'), { hy } = K;
module.exports = () => { const C = hy.card('w_hive_take_the_sting', { land: [560, 330] }), hz = 372, rim = '#e4d0ff';
  D.hiveSky(C, hz, { seed: 8 }); for (const [x, h, w, z, sd] of [[60, 210, 34, 0.75, 3], [190, 290, 46, 0.62, 5], [420, 170, 28, 0.8, 7], [560, 240, 38, 0.7, 9]]) D.spire(C, [x, hz + 6], h, w, { haze: z, seed: sd, pits: 8 });
  D.spirePlain(C, hz, { L: [560, 520], seed: 6 });
  D.spire(C, [960, 520], 760, 240, { seed: 12, pits: 26, green: 4, side: 2, lx: -1, top: 0.4 }); G.shade(C, 940, 524, 330, 22, 0.6, '#0c0612');
  const lc = [566, 336], lid = D.potLid(C, lc, 196, 52, { tilt: -6 });
  const far = [[880, 70, 0.4, 158], [812, 176, 0.46, 166], [900, 214, 0.5, 170], [800, 282, 0.5, 174], [980, 130, 0.4, 162], [738, 66, 0.5, 152], [1024, 270, 0.5, 172], [930, 356, 0.56, 184], [860, 420, 0.6, 186]]; far.forEach(([x, y, k, a], i) => D.wasp(C, [x, y], k, a, { wing: (i * 0.37) % 1, dim: 0.8 }));
  for (const [x, y, k, a, w] of [[724, 262, 0.84, 172, 0.9], [728, 392, 0.9, 186, 0.2], [686, 486, 0.8, 198, 0.6], [676, 150, 0.8, 146, 0.4]]) D.wasp(C, [x, y], k, a, { wing: w });
  lid.back(); const g = lid.handle();
  const gu = lid.P(0, 0.2, 0.46), gl = lid.P(0, -0.2, 0.46); void g;
  const R = W.him(C, { torso: 20, head: -10 }, { at: [250, 404], scale: 0.98, feet: { n: [120, 560], f: [350, 556] }, lit: { dx: 6, dy: 4, rim } }, { n: { to: gl, grip: -96, len: 1.55, bend: 1 }, f: { to: gu, grip: -96, len: 1.55, bend: 1 } });
  G.shade(C, 244, 588, 210, 15, 0.7, '#0c0612'); V4.bright(C, 1.12, () => R.draw(), [1, 1, 1.06]); lid.handle('front'); R.top('f', ['hand']); R.top('n', ['fore', 'hand']);
  for (const [x, y, L, a, w, bo] of [[0.3, 0.76, 56, 172, 10, 0.05], [0.0, 0.56, 46, 186, 9, 0.07], [0.6, 0.34, 58, 178, 10.5, 0.06], [0.74, -0.1, 50, 187, 10, 0.05], [0.52, -0.46, 54, 173, 10, 0.07], [0.0, -0.7, 48, 183, 9.4, 0.05]]) FX.needle(C, lid.P(x, y, lid.hz(Math.hypot(x, y))), a, L, w, { bow: -bo, drop: 4 });
  for (const [x, y, k, a, w] of [[826, 330, 1.1, 178, 0.5], [900, 520, 1.3, 192, 0.15], [742, 556, 0.95, 204, 0.7], [1040, 440, 1.15, 182, 0.8], [600, 88, 1.0, 124, 0.2]]) D.wasp(C, [x, y], k, a, { wing: w });
  return C.svg(); };
