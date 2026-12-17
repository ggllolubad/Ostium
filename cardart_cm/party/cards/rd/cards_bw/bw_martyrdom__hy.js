'use strict';
// Catherine Wheel. Chain: the spiked wheel stands on its post (Taunt: every foe turns on it) -> two foes bring their
// blades down on it from either side -> it turns under the blows (dry-brush arcs) and the blades glance off its spikes.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), S = require('../scene2'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_martyrdom', { land: [560, 220] });
  const id = 'bw_martyrdom', at = [560, 300], h = 470, hub = P.objFr(id, at, h, 0, [0.5, 0.5]);
  P.haft(C, [hub[0], 640], hub, { r: 18, col: '#5a3a22' }); P.ground(C, hub[0], 100);
  K.obj(C, id, { at, h });
  for (const [r, a0] of [[250, -0.6], [250, 2.5]]) { const pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * 1.0; pts.push([hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r]); } P.dry(C, pts, 10, C.pal[3], { dry: 0.9, op: 0.7, bristles: 4, body: false, profile: t => t }); }
  const L = P.objFr(id, at, h, 0, [0.04, 0.38]), R = P.objFr(id, at, h, 0, [0.95, 0.3]);
  hy.foeAt(C, 'hack', 'blade', R, { h: 480 }); hy.foeAt(C, 'hack', 'blade', L, { h: 470, flip: true });
  hy.hit(C, R, 100, [1, -0.5]); hy.hit(C, L, 100, [-1, -0.5]);
  return C.svg();
};
