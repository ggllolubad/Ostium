'use strict';
// Nimbus. On a moor road in black night rain a plain disc of light stands behind his head, so wide that the rain breaks on its rim; the Duelist and the Billman stand dry in it at his two sides.
// Anchor: the disc round his head. Layers: moor -> rain far -> disc, dry road -> Duelist, Billman -> him -> rain near, broken on the rim.
const FX1 = require('../parts_fxa'), K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), U = require('../parts_du2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), H = require('../parts_ve8'), { hy } = K;
module.exports = () => { const C = hy.card('ve_nimbus', { land: [560, 200] }), lit = '#ffe0a0'; FX1.moor(C, {}); const c = [560, 226], R0 = 210, dir = -0.28;
  // dry: inside the disc, or in its shadow under the falling rain
  const dry = (x, y) => { if (y <= c[1]) return Math.hypot(x - c[0], y - c[1]) < R0 + 3; const dx = x - c[0], dy = y - c[1]; if (Math.hypot(dx, dy) < R0 + 3) return true; const x0 = dx - dir * dy; return Math.abs(x0) < R0 * 1.03; };
  H.blackRain(C, dry, { n: 300, seed: 5 });
  C.raw(`<ellipse cx="540" cy="560" rx="250" ry="64" fill="#e8b868" opacity="0.5" filter="url(#soft)"/>`); H.nimbusDisc(C, c, R0);
  H.rainRim(C, c, R0, -186, 6);
  // the Duelist, his back to him, looking out into the dark; the Billman the other way
  const D = BM.duel(C, { torso: 1, head: 2, cape: 3 }, { at: [420, 414], scale: 0.79, mirror: true }, { n: [388, 418], f: [356, 380], feet: { n: [450, 646], f: [388, 642] } }, { lit, dx: 5 });
  FX1.crisp(C, () => D.put(), { k: 1.1, tint: [1.04, 1, 0.92] });
  const b = BM.bill(C, [784, 640], [784, 60], { side: 1, k: 0.79, hk: 1.3 }), P = BM.man(C, { at: [700, 416], scale: 0.79, pose: { torso: 0, head: -2 }, feet: { n: [672, 646], f: [736, 642] }, bill: b, n: 0.5, f: 0.66, lit, dx: -5, noBill: true });
  FX1.crisp(C, () => { P.put(); b.put(); P.over(['fist_f', 'fist_n']); }, { k: 1.1, tint: [1.04, 1, 0.92] });
  const lt = { dx: 5, rim: lit }, R = M.monk(C, { torso: 0, head: 0 }, { at: [556, 424], scale: 0.86, lit: lt }, { n: { to: [596, 326], open: true, view: 'back', point: -24, bend: 1, drop: 44, curls: [0.1, 0.12, 0.16, 0.2] }, f: { to: [566, 338], open: true, view: 'back', point: 206, bend: -1, drop: 36, curls: [0.1, 0.12, 0.16, 0.2] } });
  FX1.crisp(C, () => { R.draw(); lt.dx = 2; lt.dy = 2; lt.rim = '#d8b480'; R.top('f'); FX1.capeEdge(C, [[580, 262], [612, 256], [642, 272], [667, 302], [683, 334]], [[675, 345], [663, 338], [650, 350], [637, 342], [624, 353], [610, 345], [590, 338]]); R.top('n'); }, { k: 1.16, tint: [1.05, 1, 0.92], w: 4 });
  H.blackRain(C, dry, { n: 330, seed: 9 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
