'use strict';
// Fortune's Wheel: the wheel turns and the foe's blow goes astray. The foe swings at the party and its cleaver comes
// down on the foe beside it instead, which reels; the cart wheel spins behind them, the turn marked in dry-brush arcs.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_wheel_turns', { land: [700, 260] });
  const at = [320, 300], h = 470;
  K.obj(C, 'or_wheel_turns', { at, h, rot: 10 });
  for (const [r, a0, op] of [[250, -0.3, 0.7], [280, 2.6, 0.5], [230, 1.3, 0.6]]) { const pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * 1.1; pts.push([at[0] + Math.cos(a) * r * 0.8, at[1] + Math.sin(a) * r]); } P.dry(C, pts, 12, C.pal[3], { dry: 0.9, op, bristles: 5, body: false, profile: t => t }); }
  const B = hy.foe(C, 'recoil', { at: [900, 610], h: 450 });
  hy.foeAt(C, 'hack', 'blade', [B.shoulder[0] + 6, B.shoulder[1] + 8], { h: 500, flip: true, back: true });
  hy.hit(C, [B.shoulder[0] + 4, B.shoulder[1] + 10], 110, [1, 0.4], { on: B });
  return C.svg();
};
