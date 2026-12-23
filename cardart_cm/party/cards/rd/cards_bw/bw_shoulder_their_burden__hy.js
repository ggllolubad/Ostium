'use strict';
// Yoke (live repair, round 2, 2026-12-22). A long uphill way of broken earth: he strides up it with a plain straight carrying pole across his shoulder behind the helm, a full grain sack hung by a rope at each end, both hands on the pole
// -> behind him the duelist and the alchemist, who had carried them, walk upright and easy. Anchor: the pole on his shoulder.
// Layers: hills, road -> companions -> sacks -> him with his glow -> pole (clear of him) -> fists, no glow over the pole.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), F5 = require('../parts_fix5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_shoulder_their_burden', { land: [900, 240] }), H = F5.earthRoad(C), sh0 = (x, w, y) => C.raw(`<ellipse cx="${x}" cy="${f(y || H.y(x) + 8)}" rx="${w}" ry="11" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  sh0(114, 66); sh0(316, 66);
  const d = A.fig(C, { torso: -6, head: -4 }, { cls: 'duelist', at: [320, 350], scale: 0.72, hide: ['rapier', 'dagger'] }, { n: [386, 268], f: [274, 358] }); K.lit(C, () => d.draw());
  const a = A.fig(C, { torso: -4, head: -6 }, { cls: 'alchemist', at: [112, 370], scale: 0.72, hide: ['flask'] }, { n: [178, 390], f: [60, 378] }); K.lit(C, () => a.draw(), { dx: 0, dy: 0 });
  const o = { at: [728, 306], scale: 0.82, feet: { n: [620, 488], f: [820, 446] } }, pose = { torso: 5, head: 0 };
  const R0 = W.him(new (require('../kit').Card)('x', { back: false }), pose, o, { n: { to: [776, 200] } }), s = R0.sh_n, n = [s[0] - 250, s[1] - 36], e = [s[0] + 264, s[1] - 14], at = t => [n[0] + (e[0] - n[0]) * t, n[1] + (e[1] - n[1]) * t], g = Math.atan2(e[1] - n[1], e[0] - n[0]) * 180 / Math.PI;
  const R = W.him(C, pose, o, { n: { to: [at(0.73)[0], at(0.73)[1] + 2], len: 1.3, bend: 1, grip: g }, f: { to: [at(0.85)[0], at(0.85)[1] + 2], len: 1.35, bend: 1, grip: g } });
  sh0(630, 60, 532); sh0(832, 60, 490); const q0 = at(0.05), q1 = at(0.95), pole = () => { F5.carryPole(C, n, e, 21); F5.lash(C, q0, 21); F5.lash(C, q1, 21); };
  C.raw('<g filter="url(#fig)">'); F5.tiedSack(C, q0, 84, 146, 148, 5, { seed: 4 }); F5.tiedSack(C, q1, 84, 146, 148, -5, { seed: 9, patch: 0 }); C.raw('</g>'); R.draw();
  { const h = s[0]; C.def(`<clipPath id="yk"><path d="M${h + 98},0H1120V300H${h + 98}ZM400,0H${h - 40}V300H400Z"/></clipPath>`); C.raw('<g clip-path="url(#yk)">'); pole(); C.raw('</g>'); }
  o.lit = { dx: 0, dy: 0 }; R.top('f', ['hand']); R.top('n', ['fore', 'hand']);
  return C.svg();
};
