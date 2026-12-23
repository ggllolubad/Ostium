'use strict';
// Saint's Banner (repair 2026-12-22). A churchyard wall on a battlefield, grey morning: he drives a tall processional banner into the ground, both fists on the pole ->
// the heavy cloth, a worn haloed saint on it, swings out with its swallow tails blowing -> pale light falls from under it on the companion kneeling there.
// Anchor: the pole. Layers: sky, stones, wall -> light -> pole -> banner -> companion -> him -> fists on the pole.
const K = require('../r2kit'), V = require('../parts_lvb'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_under_the_door', { land: [520, 240] }), top = [492, 78], px = 492;
  W.churchWall(C, { light: [620, 260] });
  // the light under the banner
  PV.halo(C, [690, 370], 340, 0.75, '#fff2c0'); const id = 'ul' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d4" stop-opacity="0.75"/><stop offset="1" stop-color="#ffeeb8" stop-opacity="0.1"/></linearGradient>`); C.raw(`<path d="M420,330L700,360L960,606H470Z" fill="url(#${id})" filter="url(#soft)" opacity="0.7"/><ellipse cx="760" cy="594" rx="260" ry="26" fill="#fff0c0" opacity="0.4" filter="url(#soft)"/>`);
  const o = { at: [272, 392], scale: 0.84, feet: { n: [150, 562], f: [350, 564] } }, g1 = [px - 6, 346], g2 = [px - 8, 418];
  A.tube(C, [[px - 12, 610], [px - 6, 330], [px, 0]], 10, 9, { col: '#8a6238', dark: '#28180c', lite: '#f0cc90', lx: 1, w: 3.6 }); C.raw(`<path d="M${px},-6L${px + 13},22L${px},44L${px - 13},22Z" fill="#d8a840" stroke="${INK}" stroke-width="4"/>`);
  W.saintBanner(C, top, 262, 318, { wind: 128 }); 
  // earth broken up where the pole goes in
  C.raw(`<path d="${smooth([[430, 606], [446, 590], [470, 594], [482, 580], [502, 592], [526, 586], [546, 606]], true, 0.6)}" fill="#3a3022" stroke="${INK}" stroke-width="4"/>`);
  // the companion on one knee, head bowed in the light
  const e = A.fig(C, { torso: 20, head: 16, thigh_n: -70, shin_n: 74, thigh_f: -6, shin_f: 84 }, { cls: 'duelist', at: [850, 486], scale: 0.74, mirror: true, hide: ['rapier', 'dagger'] }, { n: [778, 486], f: [786, 470] }); C.raw(`<ellipse cx="850" cy="604" rx="130" ry="12" fill="#000" opacity="0.45" filter="url(#soft)"/>`); K.lit(C, () => e.draw());
  const R = W.him(C, { torso: 22, head: -20 }, o, { n: { to: g2, grip: -89, len: 1.55, bend: 1 }, f: { to: g1, grip: -89, len: 1.45, bend: 1 } });
  R.shadow(606); V.calm(C, () => R.draw()); A.tube(C, [[px - 10, 480], [px - 7, 380], [px - 5, 322]], 10, 9.4, { col: '#8a6238', dark: '#28180c', lite: '#f0cc90', lx: 1, w: 3.6 }); V.top(C, R, 'f', ['hand']); V.top(C, R, 'n', ['hand']);
  for (let i = 0; i < 26; i++) { const r = PV.rng11(i + 3), x = 560 + r() * 360, y = 330 + r() * 250; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + r() * 2)}" fill="#fff8dc" opacity="${f(0.4 + r() * 0.5)}"/>`); }
  return C.svg();
};
