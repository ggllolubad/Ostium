'use strict';
// Shelter: the vessel holds the parasol up and out against a volley for the hero beside them; arrows have struck its
// canopy and hang in it, more glance off and lie spent on the floor. The parasol is the card's own painted object, in the
// vessel's fist; hero and parasol share the scene light.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_shelter', { land: [800, 160] });
  const pose = { upperarm_n: -130, forearm_n: -80, hand_n: 0, torso: 4, head: -6 };
  const R = hy.heroProbe(C, 'vessel', pose, { at: [300, 450], scale: 0.8, hand: 'hand_n', hide: ['hand_n', 'sleeve_n'] });
  const wr = R.J('hand_n'), el = R.J('forearm_n'), fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]), fist = [wr[0] + Math.cos(fa) * 22, wr[1] + Math.sin(fa) * 22], grip = [300, 806], a = 32, s = 0.33;
  C.raw(`<ellipse cx="420" cy="596" rx="320" ry="26" fill="#000" opacity="0.4" filter="url(#soft2)"/>`);
  for (const [x, y] of [[900, 60], [980, 150], [1040, 40], [820, 0], [1080, 230]]) P.dry(C, [[x + 120, y - 90], [x, y]], 4, C.pal[3], { dry: 1, body: false, op: 0.5, bristles: 3 });
  K.lit(C, () => { P.pin(C, 've_shelter', grip, fist, a, s); R.draw(); K.fist(C, fist, -35 + 90, 0.36, { glove: '#b08a64', dark: '#5a4030' }); });
  for (const q of [[420, 160], [600, 250], [250, 110], [720, 330]]) P.arrow(C, P.pinAt(grip, fist, a, s, q), [0.75, -0.66], 140, { s: 0.85 });
  for (const [x, y, ang] of [[860, 590, -8], [930, 600, 170], [700, 604, 190], [1010, 596, 6]]) P.brokenArrow(C, [x, y], ang, 0.85);
  return C.svg();
};
