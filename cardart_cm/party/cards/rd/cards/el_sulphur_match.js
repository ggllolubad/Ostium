'use strict';
// Sulphur Match: "The Plaguewright lays the poison. The scholar brings the light." Two fingers strike the match and
// it flares: a hot yellow head of fire, sparks thrown off, a curl of sulphur smoke.
const { Card, smooth, poly, capsule, fist, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.fire, C = new Card('sm', { seed: 421, pal, focus: [690, 180], rays: 20, course: 'fire' });
  C.line('M760,160C700,80 820,40 760,-40', { w: 40, col: '#4a4030', op: 0.5 }); C.line('M760,160C700,80 820,40 760,-40', { w: 12, col: '#8a8060', op: 0.5 });
  // the strike's trail across the dark: a scorched streak
  C.line('M220,560Q460,400 680,200', { w: 8, col: '#e8661c', op: 0.5 });
  // the hand from the lower left, pinching the match
  const SK = '#c48a62';
  P.at(C, 420, 570, -32, 1.6, C2 => {
    C2.cel(capsule([-260, 120], [-40, 20], 80, 62), C2.lin('#5a4a3e', '#1e1610', 100), { w: 5 });
    C2.cel(smooth([[-50, -30], [40, -50], [80, -20], [70, 40], [0, 60], [-60, 40]]), SK, { w: 5, shadow: poly([[-80, 20], [100, 0], [100, 80], [-80, 80]]) });
    C2.cel(capsule([40, -40], [120, -66], 15, 12), SK, { w: 4.5 }); C2.cel(capsule([50, -10], [116, -40], 15, 12), SK, { w: 4.5 });
    C2.cel(capsule([60, 20], [110, 34], 14, 11), SK, { w: 4.5 }); C2.cel(capsule([50, 44], [96, 60], 13, 10), SK, { w: 4.5 });
    C2.cel(poly([[110, -60], [260, -112], [264, -102], [114, -48]]), '#c8a060', { w: 3.5 });   // the matchstick
    C2.cel('M256,-122a14,12 0 1,1 20,20a14,12 0 1,1 -20,-20Z', '#8a2a10', { w: 3 });   // the sulphur head
  });
  C.ef('fire', [690, 186], 120, [0.4, -1]);
  for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (C.r() - 0.3) * 2.6, d = 80 + C.r() * 200, x = 690 + Math.cos(a) * d, y = 180 + Math.sin(a) * d; C.raw(`<path d="M${f(x)},${f(y)}l${f(Math.cos(a) * 14)},${f(Math.sin(a) * 14)}" stroke="#ffd070" stroke-width="${f(2 + C.r() * 3)}" stroke-linecap="round"/>`); }
  return C.svg();
};
