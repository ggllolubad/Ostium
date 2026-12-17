'use strict';
// Handprint. Lunging, the near arm thrust straight out. Chain: the elementalist wears his ink-soaked glove, its palm
// stained with void ink -> he slaps it flat against the foe's breast -> the ink bursts out round the glove's edges in a
// splat, the foe rocking back -> where the palm lies the void ink seethes and crackles, three stacks ready to go off
// (3 Volatile of the attuned course).
// Anchors: the glove is on his near wrist along the forearm's line; the foe is placed FROM the glove's palm; the splat is
// under the palm, clipped to the cloak. Layers: foe; splat and forks; hero; glove; motion strokes.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_open_palm', C = hy.card(id, { land: [640, 300], course: 'void' });
  P.inkDefs(C);
  const pose = { torso: 20, head: -10, upperarm_n: -64, forearm_n: 74, hand_n: 0, thigh_n: -50, shin_n: 56, thigh_f: 40, shin_f: 8 };
  const R = EL.hero(C, pose, [240, 500], 1.1, { hide: ['sign', 'book', 'hand_n'] });
  const wr = R.J('hand_n'), el = R.J('forearm_n'), u = [(wr[0] - el[0]) / Math.hypot(wr[0] - el[0], wr[1] - el[1]), (wr[1] - el[1]) / Math.hypot(wr[0] - el[0], wr[1] - el[1])];
  // the glove on his hand: its cuff over the wrist, its fingers on along the line of the forearm, palm flat to the foe
  const cuffI = [300, 560], tipI = [360, 30], L = 118, palm = [wr[0] + u[0] * L * 0.55, wr[1] + u[1] * L * 0.55];
  const F = EL.foeOn(C, 'recoil', [palm[0] + 22, palm[1]], 0.1, { h: 520 });   // placed FROM the glove's palm: it lies on the foe's breast
  P.ground(C, 300, 160, 600);
  // the splat burst out from under the palm, and the void ink seething there
  EL.glow(C, palm, 130, 'void', 0.95);
  const sp = [palm[0] + 30, palm[1] - 6], CK = require('../../card_kit');
  EL.inFoe(C, F, () => { C.raw(`<path d="${CK.pathD(CK.blob(C.r, sp, 60, 14, 0.5), true)}" fill="#b48ae8" opacity="0.75" filter="url(#kRag)"/>`);   // the void ink's lit violet edge, so the splat shows on the dark cloak
    EL.inkBlot(C, sp, 50, 'void', { runs: 2, a: -10 }); }, 6);
  for (const [an, Lb] of [[-80, 78], [-35, 60], [5, 84], [48, 66], [95, 74]]) { const a = an * Math.PI / 180; C.raw(FX.bolt(C.r, [[palm[0] + 20, palm[1]], [palm[0] + 20 + Math.cos(a + 0.3) * Lb * 0.5, palm[1] + Math.sin(a + 0.3) * Lb * 0.5 + 6], [palm[0] + 20 + Math.cos(a) * Lb, palm[1] + Math.sin(a) * Lb]], 3, { body: '#b48ae8', core: '#f0e0ff', dark: '#1a0a28' })); }
  R.put();
  EL.pinAlong(C, id, cuffI, tipI, wr, Math.atan2(u[1], u[0]) * 180 / Math.PI, L);
  // the glove's palm wet with the void ink where it meets the foe
  C.streaks({ from: [wr[0] - 30, wr[1]], dir: [-1, 0], n: 4, len: 120, spread: 60, col: C.pal[3], op: 0.4 });
  return C.svg();
};
