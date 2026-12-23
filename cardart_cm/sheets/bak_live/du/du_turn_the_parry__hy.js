'use strict';
// Razor Shield (repair 2026-12-22). A foe's cleaver comes down on the duelist -> he takes it crouched behind a heater shield with ground blades riveted all round its edge, shoulder in -> the striking forearm comes down across the top and is driven onto a blade: the point stands out of the sleeve, blood runs down the steel and the boards; the cleaver goes on past over his head.
// Anchor: the forearm on the top blade. Layers: him -> shield -> foe, its arm over the blade -> point, wound, blood.
const K = require('../r2kit'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), F3 = require('../parts_fix3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_turn_the_parry', { land: [620, 220] }), L = [600, 200], lit = '#ffe4b4'; F7.grindShop(C);
  const o = { at: [338, 470], scale: 1.04, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [152, 530], 606);
  const R = U.fit(C, 'duelist', { torso: 22, head: 8, cape: -16, sash: 6 }, o, { n: [590, 350], f: [612, 428], feet: { n: [522, 596], f: [132, 590] }, heel: { f: 40 } }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' });
  const M = Y.foe(C, [[912, 700], [906, 560], [892, 430], [866, 324], [838, 270]], 0.92, -1, { L, lit, eyes: 'wide', seed: 6, head: 6, rimW: 3.8 });
  M.arm([936, 370], [1004, 450], [968, 528], 'fist');
  const S = F7.razorShield(C, [632, 372], 168, 300, 5, { lit: '#ffe8c0' }), b = S.tips[1], sh = [884, 392], el = [752, 372], wr = [570, 178];
  require('../parts_fix8').noShine(C, () =>  { const { taperArm } = require('../parts_fix8'), HX = require('../parts_hx'), g = 206, u = [Math.cos(g * U.D2), Math.sin(g * U.D2)]; taperArm(C, M, sh, el, wr, [44, 36, 19]); HX.steelCleaver(C, wr, u, 1, 0.97, { handle: false }); M.grip([wr[0] - u[0] * 12.6, wr[1] - u[1] * 12.6], g); });   // no glow: it lay over the wrist
  // where the blade goes in and where its point comes out of the sleeve
  { const t = b.tip, q = [b.base[0] + b.n[0] * 6, b.base[1] + b.n[1] * 6]; F7.pierced(C, el, wr, b, { half: 20 }); void t; void q; }
  return C.svg();
};
