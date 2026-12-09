'use strict';
// The Last Word (hybrid, legendary): the mouth vessel speaks one word at a foe and a stream of her largest ink pours out
// with it; behind that foe, every other foe's painted markings smoulder and smoke. The stream comes from her mouth; the
// smoke rises from the colours already on the foes.
const hy = require('../hy');
const S = require('../scene2');
const E = require('../elem');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('ve_last_word', { land: [600, 230] });
  const R = hy.heroProbe(C, 'vessel', { torso: 10, head: -6, upperarm_n: -10, forearm_n: 20, upperarm_f: 10, forearm_f: 10, thigh_n: -16, shin_n: 10, thigh_f: 16 }, { at: [230, 420], scale: 0.84 });
  const F = S.foes(C, [{ pose: 'recoil', x: 620, h: 430 }, { pose: 'stand', x: 800, h: 450 }, { pose: 'stand', x: 970, h: 430 }]);
  R.draw();
  // the word and its ink: out of her mouth in one stream to the first foe
  const hb = R.bbox('head'), mouth = [hb[2] - 6, hb[1] + (hb[3] - hb[1]) * 0.66];
  hy.stream(C, 'fire', [mouth, [mouth[0] + 120, mouth[1] - 20], [F[0].head[0] - 60, F[0].head[1] + 10], [F[0].head[0] - 20, F[0].head[1] + 14]], 42, { source: mouth });
  hy.hit(C, [F[0].head[0] - 20, F[0].head[1] + 14], 110, [1, 0], { on: F[0], el: 'fire' });
  // the colours already painted on the foes behind it, smouldering: daubs of ink with smoke curling up off them
  [[F[1], ['frost', 'toxin']], [F[2], ['void', 'water', 'lightning']]].forEach(([q, els]) => els.forEach((el, i) => { const c = E.col(el), p = [q.chest[0] + (i - 0.5) * 34, q.chest[1] - 20 + i * 40];
    C.raw(`<path d="M${f(p[0] - 22)},${f(p[1])}q10,-14 22,-4 q14,8 22,-2 q-6,16 -22,12 q-14,2 -22,-6Z" fill="${c.outer}" stroke="${c.ink}" stroke-width="2.5"/>`);
    S.fume(C, [p[0], p[1] - 10], { h: 120, w: 24, col: '#8a8078', op: 0.6, seed: i + 3, drift: 14 });
    C.raw(`<path d="M${f(p[0])},${f(p[1] - 8)}c-10,-20 12,-30 2,-56 c-6,-16 10,-26 6,-44" stroke="#c8beb0" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/>`);
    C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1] - 2)}" r="4" fill="#ffb040"/>`); }));
  return C.svg();
};
