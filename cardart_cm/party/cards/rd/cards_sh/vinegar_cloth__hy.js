'use strict';
// Vinegar Cloth (SA, 2026-12-22). Under the gate of a plague town, its street green with fog behind him. The Vessel, eyes shut, has a cloth soaked in vinegar pressed over nose and mouth; it drips -> the haze that drives at him from the street splits on it and streams past above and below: round his head the air is clean.
// Close. Anchor: his mouth. Layers: gate -> haze, parted -> clean air -> him -> cloth -> his far hand over it -> drops -> a few near streams.
const K = require('../r2kit'), M = require('../parts_ve4'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('vinegar_cloth', { land: [600, 260] }); G.plagueGate(C);
  const hole = [540, 262, 210, 150];
  G.fogStreams(C, hole, [[36, 44, 0.8, 0.3], [120, 38, 0.85, 0.55], [196, 30, 0.9, 0.8], [330, 32, 0.9, 0.75], [410, 40, 0.8, 0.5], [520, 60, 0.7, 0.3]], { seed: 4 });
  C.raw(`<ellipse cx="540" cy="262" rx="190" ry="140" fill="#fff4d8" opacity="0.34" ${G.blur(C, 30)}/>`);
  const at = [400, 836], s = 2.3, R = M.monk(C, { torso: 6, head: 12 }, { at, scale: s, legs: null, lit: { dx: 7, dy: 5, rim: '#f4f4d0' } }, { n: { to: [470, 700], bend: 1, grip: 0 }, f: { to: [592, 344], bend: 1, open: true, view: 'back', point: 190, curls: [0.12, 0.12, 0.14, 0.18], spread: 0.1 } });
  R.draw({ far: false }); G.shutEye(C, [528, 249], 34, 10, { skin: '#8c6a54' });
  G.wetLinen(C, [[486, 296], [520, 280], [556, 270], [588, 270], [610, 288], [618, 316], [616, 352], [604, 388], [600, 430], [584, 474], [556, 462], [534, 486], [508, 462], [492, 430], [480, 384], [474, 336]], [566, 340], { seed: 5 });
  R.top('f');
  for (const [x, y, z] of [[533, 512, 6.5], [585, 502, 6], [586, 560, 7], [512, 566, 5]]) G.clearDrop(C, [x, y], z);
  return C.svg(); };
