'use strict';
// The Common Table (hybrid, legendary): a long table in the guesthouse; the company eat bread, and the inks on their
// skin drain off them and run along the table into the hearth vessel at its head. The inks flow toward the vessel along
// the table.
const hy = require('../hy');
const S = require('../scene2');
const E = require('../elem');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('ve_common_table', { land: [900, 300] });
  const TOP = 400, X0 = 40, X1 = 900;
  // the company seated behind the table, the board hiding them from the waist down
  const sit = { torso: 6, head: 16, thigh_n: -70, shin_n: 70, thigh_f: -60, shin_f: 60, upperarm_n: -30, forearm_n: 20 };
  const who = [['duelist', 170, ['rapier', 'dagger'], 'fire'], ['alchemist', 360, ['flask', 'bandage', 'still'], 'toxin'], ['bulwark', 560, ['mace', 'door'], 'frost'], ['hexweaver', 740, ['handbell', 'staff', 'pin'], 'void']];
  const seated = who.map(([rig, x, hide, el]) => { const R = hy.heroProbe(C, rig, sit, { at: [x, 440], scale: 0.62, hide }); R.draw(); return { R, x, el }; });
  // the vessel at the table's head, standing
  const V = hy.heroProbe(C, 'vessel', { torso: -4, head: -6, upperarm_n: -40, forearm_n: 40, upperarm_f: -20, forearm_f: 20 }, { at: [990, 380], scale: 0.7 });
  V.draw();
  // the board: a long trestle table seen a little from above, loaves and cups along it
  C.cel(`M${X0},${TOP}L${X1},${TOP - 10}L${X1 + 20},${TOP + 30}L${X0 - 10},${TOP + 44}Z`, '#6a4628', { w: 5, rough: false, light: `M${X0},${TOP}L${X1},${TOP - 10}L${X1 + 4},${TOP}L${X0 + 4},${TOP + 10}Z` });
  // a linen cloth hanging from the board to the floor in folds, hiding the benches and their legs
  C.cel(`M${X0 - 10},${TOP + 44}L${X1 + 20},${TOP + 30}L${X1 + 26},612L${X0 - 16},612Z`, '#d8ccb0', { w: 4, rough: false, shadow: `M${X0 - 10},${TOP + 44}L${X1 + 20},${TOP + 30}L${X1 + 20},${TOP + 60}L${X0 - 10},${TOP + 74}Z`, sh: 'rgba(60,40,20,0.3)' });
  for (let x = X0 + 60; x < X1; x += 90) C.line(`M${x},${TOP + 50}Q${x + 8},${TOP + 140} ${x - 4},612`, { w: 2.5, col: '#8a7a5a', op: 0.7 });
  for (const s of seated) hy.obj(C, 'cellar_bread', { at: [s.x + 60, TOP + 6], h: 46 });
  // the inks: off each sitter's hands and down onto the board, then along it to the vessel's hands
  const vh = V.J('hand_n');
  seated.forEach((s, i) => { const c = E.col(s.el), h = s.R.J('hand_n'), y = TOP + 14 + i * 5;
    const d = `M${f(h[0])},${f(h[1])}C${f(h[0] + 10)},${f(h[1] + 20)} ${f(h[0] + 10)},${f(y - 10)} ${f(h[0] + 30)},${f(y)}L${f(X1 - 30)},${f(y - 8)}Q${f(vh[0] - 40)},${f(y - 12)} ${f(vh[0])},${f(vh[1])}`;
    C.raw(`<path d="${d}" stroke="${c.ink}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c.outer}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c.mid}" stroke-width="2" fill="none" opacity="0.8"/>`); });
  S.glow(C, vh, 120, '#fff0d0', 0.5);
  return C.svg();
};
