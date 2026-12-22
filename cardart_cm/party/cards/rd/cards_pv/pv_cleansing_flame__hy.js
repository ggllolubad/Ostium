'use strict';
// Cleansing Flame (pv-b1, 2026-12-22). A vestry at night. A great church candle burns in a brass dish on the table. The Hexweaver holds her own wrist out over it -> the flame licks round it and the black hex-mark on her skin blisters and lifts off in burning flakes -> the Pursuivant steadies the dish by its ring and watches it go.
// Nobody holds her. Anchor: the flame at the wrist. Layers: vestry -> him, her -> table -> dish, candle -> her arm, mark, flakes -> his fist on the ring.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cleansing_flame', { land: [560, 300] }), lit = '#ffd08a'; Z.vestry(C); PV.halo(C, [545, 380], 420, 0.8, '#ffb858');
  const R = Z.him(C, { torso: 14, head: 12 }, { at: [884, 548], scale: 1.06, mirror: true }, { n: [728, 528], f: [812, 440] }, { lit, dx: -5 }); R.put();
  const hw = { at: [300, 474], scale: 1.24, hide: ['pin', 'poppet'] }, H = U.fit(C, 'hexweaver', { torso: 2, head: 8 }, hw, { n: [540, 338], f: [392, 440] }); K.lit(C, () => H.draw(), { dx: 5, dy: 4, rim: lit });
  X.tableTop(C, 500, 660);
  const cd = Z.dishCandle(C, [560, 542], 108, 64, { glow: 130 });
  // the flame, tall behind her wrist, then her arm over it, then the licks that come up round the front
  PV.flames(C, [{ b: [548, 420], a: -92, L: 178, w: 46, s: 8, ph: 1 }, { b: [566, 422], a: -84, L: 140, w: 34, s: 8, ph: 3 }, { b: [534, 420], a: -99, L: 120, w: 30, s: 6, ph: 5 }], { glow: 0.3 });
  K.lit(C, () => H.top(['forearm_n', 'hand_n']), { dx: 5, dy: 4, rim: lit });
  Z.hexBurn(C, [512, 338], [410, 336], 17, { seed: 5, rise: 190, drift: -26 });
  PV.flames(C, [{ b: [552, 424], a: -94, L: 104, w: 34, s: 5, ph: 2 }, { b: [530, 384], a: -100, L: 62, w: 17, s: 4, ph: 4 }, { b: [572, 390], a: -80, L: 70, w: 18, s: 4, ph: 1 }], { glow: 0 });
  // his forearm lies over the table's edge
  { const id = 'tc' + C.id_(); C.def(`<clipPath id="${id}"><rect x="600" y="498" width="400" height="130"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); R.over(['forearm_n', 'hand_n']); C.raw('</g>'); }
  PV.log('cf', JSON.stringify(cd) + ' ' + ['upperarm_n', 'forearm_n', 'hand_n'].map(b => H.J(b).map(Math.round)));
  return C.svg();
};
