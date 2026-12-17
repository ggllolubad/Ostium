'use strict';
// Hasty Reckoning (Oracle, Lost Hour). Chain: a foe on the right has its cleaver raised to swing -> the Oracle has
// slapped the great hourglass down on its side on the floor between them, and leans on it, her near fist pressing on
// its upper post -> time stops: the foe stands frozen at the top of its swing -> the blow cracked the glass's left
// bulb, and sand runs out of the crack onto the floor (the hour lost).
// Anchor: the hourglass (its traced neck at a set point, lying on its side); her near fist solved onto its upper post;
// the crack on the left bulb's front face, the sand falling from it over the lower post to the floor in front.
// Layers: the foe -> her -> the hourglass -> the crack and the sand -> her near hand over the post.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), X = require('../parts_hx'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_hasty_reckoning', { land: [600, 330] }); P.inkDefs(C);
  const floor = 566, id = 'or_the_turned_glass', s = 0.29, a = -90, neck = [331, 534], th = 663 * s;
  const c = [570, floor - th / 2 + 4];
  const T = q => { const dx = (q[0] - neck[0]) * s, dy = (q[1] - neck[1]) * s; return [c[0] + dy, c[1] - dx]; };   // rotate(-90): (x, y) -> (y, -x)
  const post = T([596, 520]), bulb = T([331, 300]), bulbLow = T([235, 300]);   // the crack on the left bulb's front face, low
  // the foe, frozen at the top of its swing
  const F = hy.foe(C, 'raise', { at: [880, floor + 30], h: 440 });
  P.ground(C, 880, 160, floor + 28, 0.5);
  // the Oracle leaning in over the glass, her near fist pressed on its upper post
  const o = { at: [300, 450], scale: 1.25, hide: ['hourglass'], hand: 'hand_n' }, base = { torso: 26, head: 12, upperarm_f: 20, forearm_f: 6 };
  const tgt = [post[0] - 10, post[1] - 18];
  const solve = () => CV.reachArm(p => O.hero(C, p, o), R => R.fist('n'), base, 'n', tgt, { ua: [-150, 60], fa: [-40, 88] });
  let b0 = solve();
  if (b0.d > 8) { o.at = [o.at[0] + (tgt[0] - b0.q[0]), o.at[1]]; b0 = solve(); }
  const R = O.hero(C, b0.pose, o);
  P.ground(C, o.at[0] + 20, 260, floor + 4, 0.45); P.ground(C, c[0], 200, floor + 2, 0.55);
  R.put();
  O.drawLit(C, O.place(id, neck, c, a, s));
  // the crack on the left bulb's lower face and the sand running out of it
  X.cracks(C, bulbLow, 56, 7, { lip: '#f4fbf6', groove: '#141412', w: 2.8, a0: 40 });
  C.raw(`<path d="M${f(bulbLow[0] - 7)},${f(bulbLow[1] - 3)}l6,-6l8,4l1,8l-8,4l-7,-3Z" fill="#141412" stroke="#f4fbf6" stroke-width="1.6"/>`);   // the chip knocked out of the glass
  CV.sandFall(C, [bulbLow[0] + 1, bulbLow[1] + 3], floor + 22, { w: 12, drift: -10, heap: 60 });
  R.over(['hand_n']);
  CV.dbg(C, [post, bulb, bulbLow, tgt, b0.q]);
  return C.svg();
};
