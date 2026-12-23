'use strict';
// Scapegoat (urgent2 2026-12-22). Outside a walled desert village, hard noon light. She has jammed a goat's skull down over one foe's hood, a red rag knotted on its horn: it carries everybody's ills now -> half blind in it, it blunders off down the track and its cleaver comes round at the foe beside it, which throws itself back
// -> she leans out of the gateway and pulls the gate shut on the pair of them. No rope anywhere. Anchor: the skull. Layers: desert, wall, gateway -> her -> gate leaf, her fists -> far foe -> skull foe, skull.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('scapegoat', { land: [440, 220] }), L = [330, 60], lit = '#ffeec0'; Y.desertGate(C);
  // her, leaning out round the gate's edge
  const n = [944, 372], fr = [944, 288], o = { at: [986, 452], scale: 1.02, mirror: true, hide: ['pin', 'poppet'] }, R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 20, head: 8 }, o, { n, f: fr }, { back: 28 }); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit });
  Y.plankLeaf(C, [1090, 176, 640], [962, 150, 660], { n: 5 }); R.top(['hand_f']); R.top(['hand_n']);
  // the foe beside it, throwing itself back
  { const M = Y.foe(C, [[200, 566], [198, 486], [184, 406], [156, 336], [130, 300]], 0.6, 1, { L, lit, eyes: 'wide', seed: 6, head: -14 }); M.arm([188, 356], [236, 412], [286, 430], 'open'); M.sword([138, 350], [88, 400], [78, 452], 116, 112, 8); }
  // the skull-crowned foe, swinging
  { const M = Y.foe(C, [[612, 594], [604, 500], [580, 408], [542, 324], [508, 276]], 0.76, -1, { L, lit, eyes: 'none', seed: 4, head: 6, wind: 0.3 }); M.arm([586, 344], [668, 392], [706, 318], 'open'); M.cleaver([508, 342], [430, 372], [366, 322], -164, 1, 1.35); PV.arcStreak(C, [[470, 178], [396, 178], [322, 212], [268, 268], [246, 322]], 2, 15, { col: '#fffbe8', op: 0.8 });
    Y.goatSkull(C, [M.headC[0] - 8, M.headC[1] - 4], -14, 0.86, { eye: '#ffc860' }); }
  for (const [x, y, w] of [[640, 590, 60], [560, 600, 46], [700, 578, 40]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="10" fill="#f0d4a0" opacity="0.6" filter="url(#soft)"/>`);
  return C.svg();
};
