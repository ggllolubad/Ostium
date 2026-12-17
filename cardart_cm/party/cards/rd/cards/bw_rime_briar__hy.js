'use strict';
// The Rime Briar (hybrid, legendary): the thornguard's mail is grown over with briars rimed white; a frost-covered foe
// that struck him reels back, its hand torn twice over, ice and blood on the thorns. Living briar, frozen: the frost
// sits on the thorns' tips, and the torn hand is the one that touched them.
const hy = require('../hy');
const S = require('../scene2');
module.exports = () => {
  const C = hy.card('bw_rime_briar', { land: [600, 280] });
  const pose = { torso: 8, head: 4, thigh_n: -30, shin_n: 26, thigh_f: 26, shin_f: 6, upperarm_n: -70, forearm_n: 60, upperarm_f: -4, forearm_f: 0 };
  const R = hy.heroProbe(C, 'bulwark_thornguard', pose, { at: [320, 410], scale: 0.84, hide: ['mace', 'door'] });
  const sh = R.J('upperarm_n'), el = R.J('forearm_n'), wr = R.J('hand_n'), hip = R.J('thigh_n'), nk = R.J('head');
  // the foe reeling back, its hand still out where it touched the thorns
  const F = hy.foeAt(C, 'rebound', 'hand', [wr[0] + 70, wr[1] - 20], { h: 470, feet: 610, weapon: 'none' });
  hy.E.cling(C, 'frost', F);
  R.draw();
  // briars grown over him: up from the hip across the chest to the shoulder, and down the arm, rimed on every tip
  S.briar(C, [[hip[0] - 30, hip[1] + 20], [hip[0] + 10, hip[1] - 40], [sh[0] - 10, sh[1] + 50], [sh[0] + 20, sh[1] - 4], [el[0], el[1] - 6], [wr[0] + 8, wr[1]]], { rime: true, thorn: 20, every: 26, seed: 1, w: 10 });
  S.briar(C, [[hip[0] + 40, hip[1] + 10], [hip[0] + 30, hip[1] - 70], [nk[0] + 30, nk[1] + 70], [nk[0] + 40, nk[1] + 10]], { rime: true, thorn: 18, every: 28, seed: 2, w: 9 });
  S.briar(C, [[sh[0] - 50, sh[1] + 10], [sh[0] - 10, sh[1] - 26], [sh[0] + 40, sh[1] - 20]], { rime: true, thorn: 16, every: 24, seed: 3, w: 8 });
  // the torn hand: two cuts across it, blood and ice beading on the thorns it met
  const h = F.hand;
  for (const [dx, dy] of [[-14, -8], [-6, 10]]) C.raw(`<path d="M${h[0] + dx - 14},${h[1] + dy - 6}l28,10" stroke="#140604" stroke-width="7" stroke-linecap="round"/><path d="M${h[0] + dx - 14},${h[1] + dy - 6}l28,10" stroke="#b0180e" stroke-width="3.5" stroke-linecap="round"/>`);
  C.drops([[h[0] + 10, h[1] + 40, 0.9], [h[0] + 24, h[1] + 70, 0.7], [h[0] + 4, h[1] + 96, 0.6]], '#a8160e', { r: 9, dir: [0.1, 1] });
  hy.hit(C, [wr[0] + 30, wr[1] - 30], 90, [1, -0.6], { el: 'frost' });
  for (const [dx, dy, r] of [[6, -14, 10], [18, 6, 8], [-4, 14, 7]]) C.raw(`<path d="M${h[0] + dx},${h[1] + dy - r}L${h[0] + dx + r * 0.6},${h[1] + dy}L${h[0] + dx},${h[1] + dy + r}L${h[0] + dx - r * 0.6},${h[1] + dy}Z" fill="#eef6ff" stroke="#5a7a98" stroke-width="2"/>`);
  return C.svg();
};
