'use strict';
// Goat's-Foot Lever (pv-b1, 2026-12-22). The guard's room of a gatehouse by day, the portcullis down on a bright road. A crossbow lies on the bench: the iron goat's-foot sits astride its stock, prongs on the pins, both claws hooked over the string -> he leans back and hauls the handle home with both fists -> the string is drawn right back and the steel bow bends.
// Anchor: the claws on the string. Layers: room -> him -> bench -> bow -> lever -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_goats_foot_lever', { land: [430, 380] }), lit = '#fff0cc'; Z.gateRoom(C);
  const s = 1.32, B = { butt: [776, 442], dir: [-1, 0.03] }, bw = PV.bow3(C, B, { s, cant: 46, state: 'empty', nutAt: 2.62, span: 1.2, halo: false }), h = [800, 286], root = bw.P(2.02, 74, 0);
  const CP = [[0, 0], [1, 0], [0, 1]], at = t => [root[0] + (h[0] - root[0]) * t, root[1] + (h[1] - root[1]) * t], R = Z.him(C, { torso: -10, head: 12 }, { at: [926, 502], scale: 1.16, mirror: true }, { n: at(0.84), f: at(0.55) }, { lit, dx: -5, cut: { 22: CP, 21: CP } }); PV.log('gf', JSON.stringify(R.J('forearm_n'))); PV.log('gf', JSON.stringify([root, bw.P(3.42, 0, 0)])); R.put();
  X.tableTop(C, 434, 660); C.raw(`<path d="${smooth([[280, 490], [560, 470], [830, 470], [820, 500], [540, 510], [280, 530]], true)}" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  bw.back(); bw.front(); Z.goatsFoot(C, bw, h, { s });
  R.over(['hand_f']); R.over(['hand_n']);
  return C.svg();
};
