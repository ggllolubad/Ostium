'use strict';
// Still Centre. Seen from a roof over the market square: a wall of storm made of all the courses goes round him and tears the tiles off the houses; he stands in its eye with a candle on his palm, and its flame burns dead straight.
// Anchor: the straight flame in the bright calm disc. Layers: square, houses -> far wall -> light on the setts -> him, candle -> near wall -> tiles -> our roof.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), { hy } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_still_centre', { land: [620, 220] }), lit = '#ffe0a0'; G.marketAbove(C, 'back');
  const c = [560, 338], rx = 420, ry = 164, H = 150, secs = [['fire', 172, 246], ['lightning', 236, 302], ['water', 292, 368]], n2 = [['void', 112, 188], ['frost', -8, 66], ['toxin', 54, 124]];
  G.stormWall(C, c, rx, ry, H, secs, 'far'); PV.halo(C, [c[0], c[1] + 10], 250, 0.5, '#ffd890'); C.raw(`<ellipse cx="${c[0]}" cy="${c[1] + 26}" rx="250" ry="84" fill="#ffe8b0" opacity="0.4" filter="url(#soft)"/>`);
  const R = M.monk(C, { torso: 0, head: 4 }, { at: [540, 238], scale: 0.56, lit: { dx: -4, rim: lit } }, { n: { to: [644, 214], flat: true, point: 0, cup: 0.5, bend: 1, drop: 34 }, f: { to: [570, 202], open: true, view: 'back', point: 206, bend: -1, drop: 26, curls: [0.1, 0.12, 0.16, 0.2] } });
  R.shadow(540, 414, 150); C6.inked(C, () => R.draw(), { k: 1.2, tint: [1.05, 1, 0.92] });
  G.chamberstick(C, [648, 204], 0.8); C6.inked(C, () => R.top('n', ['front']), { k: 1.2, tint: [1.05, 1, 0.92] });
  G.stormWall(C, c, rx, ry, H * 0.5, n2, 'near', { seed: 8 });
  for (const [x, y, z, a, s] of [[196, 214, 20, 30, 0.7], [300, 128, 17, -40, 0.8], [884, 160, 19, 60, 0.6], [958, 260, 24, -20, 0.8], [120, 360, 24, 100, 0.7], [236, 470, 30, -30, 0.9], [420, 520, 28, 64, 0.6], [742, 520, 34, -54, 0.85], [902, 452, 30, 20, 0.7], [1034, 400, 26, 80, 0.8], [736, 60, 15, 20, 0.7]]) G.roofTile(C, [x, y], z, a, s);
  G.marketAbove(C, 'roof');
  return C.svg(); });
