'use strict';
// Hold the Breach (bm-c, 2026-12-22). Inside a town wall that has been broken open. He has dropped his pack and gone and stood in the hole, back to us, the bill held level right across it -> outside in the daylight three blades are coming up the rubble at him and find no way past -> the Alchemist crouches against the wall inside, safe.
// Anchor: his back and the bill across the gap. Light: the day outside. Layers: day -> three foes -> wall -> bill, arms, him -> pack, alchemist.
const K = require('../r2kit'), F5 = require('../parts_fix5'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), W = require('../parts_bw'), W3 = require('../parts_bw3'), { hy } = K;
const RUB = [[262, 496, 90, 42, -8], [366, 490, 56, 30, 12], [440, 500, 38, 22, -16], [686, 498, 60, 32, 6], [776, 488, 52, 32, -14], [858, 500, 84, 44, 9]];
module.exports = () => { const C = hy.card('bm_hold_the_breach', { land: [560, 200] }), lit = '#fff0cc', L = [570, 150]; W3.rainBreach(C, { gap: [236, 930], gy: 474 });
  const F = { L, lit, glow: 0.06, rimW: 3.4, shadow: false };
  // his glow lies behind the foes: he is drawn once here with it, and again without it over them
  const b = BM.bill(C, [280, 266], [912, 240], { side: 1, k: 0.9, hk: 1.25 }), hero = () => B2.manBack(C, [560, 196], 0.7, b, 0.38, 0.95, { lit }); hero();
  C.def('<clipPath id="hbo"><path d="M206,-20H960V474C760,462 700,486 620,484C520,480 420,466 206,482Z"/></clipPath>'); C.raw('<g clip-path="url(#hbo)">');
  { const M = Y.foe(C, [[884, 560], [884, 506], [882, 454], [878, 412], [872, 390]], 0.54, -1, { ...F, eyes: 'open', seed: 9, head: 2 }); M.sword([888, 414], [916, 446], [914, 378], -104, 120, 9); }
  { const M = Y.foe(C, [[770, 600], [768, 540], [764, 470], [758, 414], [750, 384]], 0.6, -1, { ...F, eyes: 'slit', seed: 6, head: 6 }); M.arm([760, 420], [796, 466], [818, 428], null); W.battleAxe(C, [822, 462], [808, 356], { sd: -1, W: 32 }); M.grip([818, 428], -98); }
  { const M = Y.foe(C, [[336, 600], [338, 540], [342, 470], [350, 410], [358, 378]], 0.68, 1, { ...F, eyes: 'open', seed: 5, head: 4 }); M.sword([340, 410], [298, 446], [290, 378], -80, 160, 10); }
  C.raw('</g>'); for (const [x, y, w, h, a] of RUB) W3.stone(C, [x, y], w, h, a, { seed: x });
  BM.shade(C, 560, 560, 130); F5.noGlow(C, hero);
  B2.packDown(C, [930, 588], 0.86);
  const R = U.fit(C, 'alchemist', { torso: 34, head: -8 }, { at: [66, 528], scale: 0.8, hide: ['flask', 'apron', 'still', 'hose', 'pipe'] }, { n: [156, 502], f: [166, 454], feet: { n: [28, 594], f: [158, 590] } }); BM.litUp(C, () => require('../parts_fix3').figWithout(C, 'M128,300H152V351H128Z', () => R.draw()), { dx: 5, dy: 3, rim: lit, k: 1.2 });
  return C.svg(); };
