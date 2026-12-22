'use strict';
// Snagged Blade (2026-12-22, third go: the cuff is now an open grapnel, one barbed point on a shank). Close, on a dungeon stair. An iron hook has been thrown round a big sword blade: shank over it, point up behind it, sparks where it bites -> its chain runs down, taut, to the duelist's fist at the edge of the picture.
// Iron on iron: nobody else is here. Anchor: the hook. Layers: stair -> point -> blade -> shank, sparks -> chain -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_drag_them_up', { land: [660, 270] }), r = PV.rng11(5); Y.dungeonStair(C, { x0: 520 }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0a0608" opacity="0.34"/>');
  const a = 150, p = [660, 256]; PV.halo(C, p, 330, 0.75, '#ffb060');
  const dry = new (require('../kit').Card)('x', { back: false }); const Q = Y.bigCuff(dry, p, a, 116, 'front', { gap: 24 }), BM = require('../parts_bm'), hk = [Q.hinge, [Q.hinge[0] + 66, Q.hinge[1] + 176], 46, -1, 236];   // the hook: eye where the chain ends, shank over the blade, bend under its lower edge, the barbed point standing up behind it
  BM.grapnel(C, ...hk, 'back'); Y.greatSword(C, [1130, -15], a, 246, { k: 2.75, w: 15 }); BM.grapnel(C, ...hk, 'front');
  // the bite: a notch in the edge, sparks thrown off it
  const b = [Q.tip[0] + (p[0] - Q.tip[0]) * 0.34, Q.tip[1] + (p[1] - Q.tip[1]) * 0.34]; PV.halo(C, b, 120, 1, '#fff0c0'); for (let i = 0; i < 34; i++) { const t = (-170 + r() * 190) / 57.3, d0 = 10 + r() * 26, l = 26 + r() * 130; X.line(C, [[b[0] + Math.cos(t) * d0, b[1] + Math.sin(t) * d0], [b[0] + Math.cos(t) * (d0 + l * 0.5), b[1] + Math.sin(t) * (d0 + l * 0.5) + l * 0.03], [b[0] + Math.cos(t) * (d0 + l), b[1] + Math.sin(t) * (d0 + l) + l * 0.14]], 2 + r() * 3.4, r() < 0.5 ? '#fff4cc' : '#ffae48', 0.95); }
  // chain to his fist, low at the left
  const o = { at: [-140, 540], scale: 1.7, hide: ['rapier', 'dagger'] }, g0 = [150, 482], R = U.fit(C, 'duelist', { torso: 6, head: 0 }, o, { n: g0, f: [-100, 700] }), hb = R.bbox('hand_n'), g = [(hb[0] + hb[2]) / 2 + 8, (hb[1] + hb[3]) / 2 + 4]; K.lit(C, () => R.draw(), { dx: 8, dy: -2, rim: '#ffc890' });
  const h = Q.hinge; PV.chainLinks(C, [h, [h[0] + (g[0] - h[0]) * 0.5, h[1] + (g[1] - h[1]) * 0.5 + 10], g, [g[0] - 30, g[1] + 44], [g[0] - 36, g[1] + 110], [g[0] - 28, g[1] + 180]], { lk: 34, w: 13, col: '#8c949c' }); R.top(['hand_n']);
  return C.svg();
};
