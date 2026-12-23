'use strict';
// Hearth Kept. A night of storm in a shepherd's stone hut: his company sleeps in blankets round the fire; he alone is awake, on one knee, and lays the next log on. Black shapes stand at the window, and where the firelight falls they come no nearer.
// Anchor: the fire. Layers: hut, window with the shapes -> the Bulwark asleep at the wall -> hearth -> him, log -> near stones -> the Duelist, the Elementalist asleep in front.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_hearth_kept', { land: [560, 460] }), H = [566, 506];
  C6.sheepHut(C, { L: [588, 470], out: ([x0, x1, y0, y1]) => { for (const [x, y, H1, fc, s] of [[x0 + 34, y1 + 150, 250, 1, 5], [x1 - 34, y1 + 160, 256, -1, 8], [(x0 + x1) / 2 + 2, y1 + 130, 246, -1, 3]]) V.foe(C, [x, y], H1, fc, { L: [600, 420], lit: '#8ca8d0', eyes: 'open', seed: s, far: null, glow: 0.1, shadow: false }); } });
  C6.asleep(C, 'bulwark', [1000, 416], 0.62, -1, { col: '#5a5a3c', len0: 316, h: 102, neck: 240, cut: 12, seed: 5 });
  C6.asleep(C, 'elementalist', [66, 434], 0.62, 1, { col: '#44566a', len0: 306, h: 78, neck: 236, drop: 24, cut: 16, seed: 9 });
  C6.earthHearth(C, H, 104, 'back');
  const at = [356, 388], sc = 0.8, a = [404, 420], b = [524, 462], g = C6.dg(a, b), T = t => M.lerp(a, b, t);
  const R = M.monk(C, { torso: 12, head: 4 }, { at, scale: sc, lit: { dx: -7, rim: '#ffb868' }, legs: { n: { k: [376, 520], a: [272, 528] }, f: { a: [456, 508] } } }, { n: { to: T(0.02), grip: g, bend: 1 }, f: { to: T(0.4), grip: g, bend: 1 } });
  V.shade(C, 360, 536, 150, 14, 0.6); PV.halo(C, [380, 300], 240, 0.35, '#ff9a48'); V.bright(C, 1.14, () => R.draw(), [1.08, 1, 0.88]);
  A.tube(C, [M.lerp(a, b, -0.35), T(0.5), M.lerp(a, b, 1.2)], 30, 28, { col: '#6a4428', dark: '#1a0c06', lite: '#ffb060', w: 5 }); { const e = M.lerp(a, b, -0.35); C.raw(`<ellipse cx="${e[0]}" cy="${e[1]}" rx="8" ry="15" transform="rotate(${g} ${e[0]} ${e[1]})" fill="#d8a870" stroke="${INK}" stroke-width="4"/>`); }
  V.bright(C, 1.14, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, [1.08, 1, 0.88]);
  C6.earthHearth(C, H, 104, 'front');
  C6.asleep(C, 'duelist', [1022, 546], 0.74, -1, { col: '#7a3a2c', len0: 344, h: 78, neck: 230, seed: 8, cut: 14, lid: [32, -258, 11, '#94785f'] });
  return C.svg(); };
