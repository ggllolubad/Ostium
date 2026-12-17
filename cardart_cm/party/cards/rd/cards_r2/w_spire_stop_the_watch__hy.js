'use strict';
// Stop the Watch: a nail driven through the watch's face stops its hands, and the foe stops with it, caught at the top of
// its swing; the dust round it hangs in the air. The stopped moment is drawn as the foe frozen grey with the
// after-image of its swing behind it.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f, poly } = K;
module.exports = () => {
  const C = hy.card('w_spire_stop_the_watch', { land: [800, 220] });
  const at = [360, 262], h = 540, M = K.meta('w_spire_stop_the_watch'), s = h / M.h, toC = q => [at[0] + (q[0] - M.w / 2) * s, at[1] + (q[1] - M.h / 2) * s];
  // the after-images of the swing, then the foe, stopped at its top
  for (const [k, op] of [[2, 0.12], [1, 0.22]]) C.raw(`<g opacity="${op}" transform="rotate(${k * 9} 860 420)">`), hy.foe(C, 'raise', { at: [860, 610], h: 500, back: true }), C.raw('</g>');
  const F = hy.foe(C, 'raise', { at: [860, 610], h: 500 });
  for (let i = 0; i < 26; i++) { const q = [620 + C.r() * 480, 60 + C.r() * 520]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.5 + C.r() * 2.5)}" fill="#e8dcc0" opacity="0.7"/>`); }
  K.obj(C, 'w_spire_stop_the_watch', { at, h, rot: -4 });
  // the nail through the face, its head proud of the glass, and the glass starred round it
  const c = toC([254, 690]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + C.r() * 0.4, L = 40 + C.r() * 50; P.dry(C, [c, [c[0] + Math.cos(a) * L * 0.5, c[1] + Math.sin(a) * L * 0.5 + 3], [c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L]], 3, '#1a120c', { dry: 0.6, body: false, op: 0.8, bristles: 2 }); }
  P.at(C, c, -30, 1, C2 => { C2.cel(poly([[0, -5], [70, -3], [70, 3], [0, 5]]), '#6a6e74', { w: 3.5, tone: 0.2, light: poly([[0, -4], [70, -3], [70, -1], [0, -1]]) }); C2.cel(`M-8,-16A10,16 0 0,1 -8,16A10,16 0 0,1 -8,-16Z`, '#7a7e84', { w: 4, light: 'M-12,-12L-4,-12L-4,0L-12,0Z' }); });
  return C.svg();
};
