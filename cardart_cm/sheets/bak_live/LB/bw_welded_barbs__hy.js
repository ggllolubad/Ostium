'use strict';
// Welded Barbs (batch bw-b2, 2026-12-22). A wheelwright's yard by day. His door stands propped on end, its iron bands already set with barbs as long as a forearm -> he holds the next one to the middle band in tongs, white at the root, orange along its length, and has the hammer up to drive it home -> sparks and scale come off the weld and burn his forearm.
// Anchor: the glowing root. Drawn facing right. Layers: yard -> him -> door, barbs -> hot barb, tongs -> fist -> hammer -> sparks.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_welded_barbs', { land: [660, 330] }); B4.wheelYard(C);
  const g = [496, 288], fh = [572, 178], R = W.him(C, { torso: 12, head: 2 }, { at: [292, 356], scale: 0.88, feet: { n: [210, 560], f: [386, 556] }, lit: { dx: -7, dy: 6, rim: '#fff4d8' } }, { n: { to: g, len: 1.5, bend: 1, grip: -6 }, f: { to: fh, len: 1.6, bend: -1, grip: -58 } });
  R.shadow(604); C.raw('<ellipse cx="800" cy="590" rx="180" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); R.draw();
  PV.fbar(C, [[960, 590], [930, 440], [890, 250]], 26, { pal: { base: '#7a5c40', dark: '#22160c', lite: '#b08c60', edge: '#fff0cc' }, t: 7, grain: 8 });
  const P = X.frontDoor(C, [[660, 92], [900, 122], [900, 560], [660, 592]], { th: 30 });
  for (const [x, y, a, l, t] of [[0.38, 0.1, 200, 90, 0.3], [0.84, 0.1, 196, 90, 0.3], [0.72, 0.29, 190, 92, 0.3], [0.3, 0.5, 176, 98, 0.15], [0.76, 0.49, 172, 92, 0.3], [0.24, 0.7, 160, 98, 0.15], [0.62, 0.7, 164, 92, 0.3], [0.4, 0.9, 154, 94, 0.2], [0.86, 0.9, 162, 86, 0.35]]) W.ironSpike(C, P(x, y), a, l, 15, { toward: t, lx: -1, lit: '#fffaf0' });
  const b = P(0.28, 0.3), Q = B4.hotBarb(C, b, 186, 104, 16), m = Q(66, 0); B4.tongs(C, g, m); R.top('n', ['hand'], true);
  const hd = [0.53, -0.85], top = [fh[0] + hd[0] * 100, fh[1] + hd[1] * 100]; W.sledge(C, [top[0] + 28, top[1] + 18], [0.85, 0.53], [-0.53, 0.85], { len: 150, W: 66, H: 54 }); R.top('f', ['hand'], true);
  PV.sparks(C, b, [-0.6, -0.8], 120, { n: 16, sp: 100, seed: 3 }); for (let i = 0; i < 16; i++) { const a = (150 + i * 14) * Math.PI / 180, l = 50 + (i * 47) % 110; PV.fleck(C, [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l], 2 + (i % 3) * 1.4, [Math.cos(a), Math.sin(a)], 4, 0.95); }
  return C.svg();
};
