'use strict';
// Let the Fever Out, "Purge" (repair 4, 2026-12-21). A stable yard at first light. The Alchemist braces both hands on a stone trough and heaves a black-green gush into it;
// the duelist stands on the far side of the trough, facing him, and leans across to hold him steady by the back of the neck, the emptied cup in his other hand. Behind the
// sick man only the yard. Anchor: the sick man's mouth. Layers: yard -> duelist, cup -> trough back -> Alchemist -> gush -> trough front -> hands -> the duelist's fingers on the nape.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X1 = require('../parts_fix1'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  // restaged (2026-12-22): the Alchemist on their knees at the left, bent over a wooden pail; the Duelist upright at the right, an arm's length off, one hand laid on their upper back, the cup of physic in the other
  const C = hy.card('du_let_the_fever_out', { land: [250, 380] }), lit = '#ffecc4', b = { body: '#3a4a1c', lite: '#b4c860', deep: '#0c1004' }; U.stableYard(C); PV.halo(C, [300, 330], 240, 0.7, '#fff0cc');
  F3.soft(C, 440, 590, 170, 12, 0.6); U.feetShadow(C, [662, 748], 606);
  const R = U.fit(C, 'alchemist', { torso: 30, head: 26 }, { at: [452, 432], scale: 1.04, mirror: true, hide: ['flask', 'apron', 'still', 'hose', 'pipe'] }, { n: [326, 432], f: [296, 420], feet: { n: [540, 568], f: [508, 560] }, heel: { n: 50, f: 50 } }), m = R.mouth();
  const H = U.fit(C, 'duelist', { torso: 18, head: 2, cape: 0 }, { at: [648, 334], scale: 0.96, mirror: true, hide: ['rapier', 'dagger', 'hand_n'] }, { n: [452, 258], f: [706, 272], feet: { n: [652, 560], f: [738, 562] } }); U.LOG('fever mouth ' + m.map(Math.round) + ' alch sh ' + R.J('upperarm_n').map(Math.round) + ' neck ' + R.J('head').map(Math.round) + ' duel sh ' + H.J('upperarm_n').map(Math.round) + ' df ' + H.J('upperarm_f').map(Math.round));
  const pc = [m[0] - 30, 434], B = F3.bucket(C, pc, 76, 142); B.back(); K.lit(C, () => H.draw(), { dx: 6, dy: 4, rim: lit }); const fs = H.fist('f'); X1.hornCup(C, [fs[0] + 5, fs[1] + 2], 0.82); H.top(['hand_f']);
  K.lit(C, () => F3.figWithout(C, 'M354,110H388V196H354ZM507,420L550,410L550,502H507Z', () => R.draw()), { dx: -6, dy: 4, rim: lit });
  const x0 = m[0] - 2, y0 = m[1] + 2, lx = pc[0] + 2, ly = 436; U.gush(C, [[x0 + 2, y0], [x0 - 14, y0 + 6], [x0 - 26, y0 + 30], [lx + 2, y0 + 76], [lx - 2, ly + 4]], [2.5, 5, 9, 12, 15, 18, 22], Object.assign({ seed: 6 }, b)); C.raw(`<path d="${smooth([[lx - 52, ly + 8], [lx - 28, ly - 5], [lx - 6, ly - 9], [lx + 18, ly - 4], [lx + 50, ly + 8], [lx + 20, ly + 15], [lx - 24, ly + 15]], true, 0.6)}" fill="${b.body}"/>`); B.front(); R.top(['forearm_f', 'hand_f', 'forearm_n', 'hand_n']);
  // the hand on their back, over the coat
  { K.lit(C, () => H.top(['forearm_n']), { dx: 5, dy: 4, rim: lit }); const e = H.J('forearm_n'), h = H.J('hand_n'), a = U.ang(e, h); O.palm(C, [h[0] - Math.cos(a * U.D2) * 10, h[1] - Math.sin(a * U.D2) * 10], a, 1.0, { skin: '#6a5240', spread: 0.3, curl: 0.2, flip: false }); }
  return C.svg();
};
