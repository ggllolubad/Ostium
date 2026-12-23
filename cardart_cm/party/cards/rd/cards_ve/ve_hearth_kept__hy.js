'use strict';
// Hearth Kept. A night of storm in a shepherd's stone hut: his company sleeps in blankets round the fire; he alone is awake, on one knee, and lays the next log on. Black shapes stand at the window, and where the firelight falls they come no nearer.
// Anchor: the fire. Layers: hut, window with the shapes -> the Bulwark asleep at the wall -> hearth -> him, log -> near stones -> the Duelist, the Elementalist asleep in front.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_hearth_kept', { land: [560, 460] }), H = [566, 506];
  C6.sheepHut(C, { L: [588, 470], out: ([x0, x1, y0, y1]) => { for (const [x, y, H1, fc, s] of [[x0 + 34, y1 + 150, 250, 1, 5], [x1 - 34, y1 + 160, 256, -1, 8], [(x0 + x1) / 2 + 2, y1 + 130, 246, -1, 3]]) V.foe(C, [x, y], H1, fc, { L: [600, 420], lit: '#8ca8d0', eyes: 'open', seed: s, far: null, glow: 0.1, shadow: false }); } });
  C6.asleep(C, 'bulwark', [1000, 416], 0.62, -1, { cover: false, col: '#5a5a3c', len0: 316, h: 102, neck: 240, cut: 12, seed: 5 }); C6.looseBlanket(C, [1000, 416], 316, -1, { col: '#5a5a3c', trim: '#a8a070', h: 84, knee: 0.52, seed: 5, arm: 'plate', boots: '#4c4e52' });
  C6.asleep(C, 'elementalist', [66, 434], 0.62, 1, { cover: false, col: '#44566a', len0: 306, h: 78, neck: 236, drop: 24, cut: 16, seed: 9 }); C6.looseBlanket(C, [66, 434], 306, 1, { col: '#44566a', trim: '#8c9cac', h: 70, knee: 0.6, seed: 9, arm: 'skin', cloth: '#6c6455' });
  C6.earthHearth(C, H, 104, 'back');
  const at = [356, 388], sc = 0.8, a = [410, 300], b = [550, 339], g = C6.dg(a, b), T = t => M.lerp(a, b, t);
  const R = M.monk(C, { torso: 12, head: 4 }, { at, scale: sc, lit: { dx: -4, rim: '#e8a060' }, legs: { n: { k: [376, 520], a: [272, 528] }, f: { a: [456, 508] } } }, { n: { to: T(0.1), grip: g, bend: 1, drop: 40 }, f: { to: T(0.5), grip: g, bend: 1, drop: 40 } });
  V.shade(C, 360, 536, 150, 14, 0.6); PV.halo(C, [380, 300], 240, 0.35, '#ff9a48'); C6.inked(C, () => R.draw(), { k: 1.14, tint: [1.08, 1, 0.88], col: '#ffb868' });
  C6.barkLog(C, M.lerp(a, b, -0.18), M.lerp(a, b, 1.22), 17);
  V.bright(C, 1.14, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, [1.08, 1, 0.88]);
  C6.earthHearth(C, H, 104, 'front');
  C6.asleep(C, 'duelist', [1022, 546], 0.74, -1, { cover: false, col: '#7a3a2c', len0: 344, h: 78, neck: 230, seed: 8, cut: 14, lid: [32, -258, 11, '#94785f'] }); C6.looseBlanket(C, [1022, 546], 300, -1, { col: '#7a3a2c', trim: '#c89c64', h: 72, knee: 0.56, seed: 8, arm: 'glove', cloth: '#3a2a2a', k: 1.12 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
