'use strict';
// Paper Spill (redraw 2026-12-22). The top landing of a dark house, close. A candle burns on the newel post with a flame of the course -> he leans in from the left with a long twist of written paper and puts its tip to it -> the one flame leans over and takes the paper -> down the stair a foe is coming up, and sees it.
// Anchor: the wick and the spill's tip. Layers: landing, stair -> foe -> rail -> post, candle -> him -> spill -> the flame -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E5 = require('../parts_el5'), E6 = require('../parts_el6'), Y = require('../parts_x2'), V = require('../parts_ve3'), X = require('../parts_el14'), { hy, f } = K;
const N22 = require('../parts_el23');
const N9 = require('../parts_el29'); // VD, 23 Dec: lightning, frost and shadow passing from wick to paper
module.exports = (course = 'fire') => {
  const C = hy.card('el_paper_spill', { land: [720, 220], course }), cl = M.CC[course][3], nx = 772, wk = [nx, 290], t = course === 'void' ? [702, 280] : [712, 216], a = course === 'void' ? [518, 430] : [510, 392];
  // no banister: it read as a pole in the foe's fist; the foe has come up the stair behind the candle, its other arm hangs down
  let off = 0; N22.swap21(C, v => off || v.includes('fill="#060507"') ? null : v, () => V.landingNight(C, { nx, ny: 470, down: () => { const F = Y.foe(C, [[980, 760], [978, 660], [972, 570], [956, 500], [944, 458]], 0.82, -1, { L: wk, lit: cl, eyes: 'open', seed: 5, head: 4, rimW: 4, glow: 0.26 }); F.arm([926, 516], [886, 604], [892, 720], null); F.cleaver([996, 520], [1058, 556], [1052, 466], -96, 1, 0.9); C.raw('<path d="M1002,472L1024,474L1028.5,486L1029,512L1004,512Z" fill="#0c0807"/>'); off = 1; } })); PV.halo(C, [wk[0], wk[1] - 40], 380, course === 'void' ? 0.35 : 0.6, cl);
  C.post(); E5.thickCandle(C, wk, 44, 160, course, { dir: 1 });
  const R = M.mage(C, { torso: 4, head: 8 }, { at: [176, 650], scale: 1.6, course, bag: false }, { n: { to: a, grip: Math.atan2(t[1] - a[1], t[0] - a[0]) * 57.3, bend: 1, len: 1.24 } }); R.draw(); R.eye();
  const P = V.paperSpill(C, a, t, 19, {}); if (['lightning', 'frost', 'void'].includes(course)) N9.spill29(C, course, [wk[0] + 4, wk[1] - 8], t, P); else V.passFlame(C, M, E4, E6, course, [wk[0] + 4, wk[1] - 8], t, P); R.top('n', ['fore', 'hand', 'sleeve']); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
