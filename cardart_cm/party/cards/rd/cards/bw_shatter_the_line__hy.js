'use strict';
// Shatter the Line (hybrid): an ironwarden's mace driven head-first into the frozen ground; the ice splits at the blow
// and a crack runs out sideways under the whole row of rimed foes, breaking the rime off their hems as it passes. The
// row is the subject (Shatterguard is the single swing at one foe).
const hy = require('../hy');
const S = require('../scene2');
const T = require('../scene3');
const { f, poly } = require('../kit');
module.exports = () => {
  const C = hy.card('bw_shatter_the_line', { land: [720, 520] }), pal = C.pal, FL = 548;
  // the floor: a sheet of grey ice running back to a dim horizon line
  C.fill(`M0,${FL - 8}L1120,${FL - 20}L1120,612L0,612Z`, '#a8c2d4');
  C.fill(`M0,${FL + 34}L1120,${FL + 18}L1120,612L0,612Z`, '#7a96aa', 0.7);
  for (let i = 0; i < 26; i++) { const x = (i * 97) % 1120, y = FL + 6 + (i * 37) % 60; C.line(`M${x},${y}l${40 + (i % 5) * 16},${-2 - (i % 3)}`, { w: 2, col: '#ffffff', op: 0.35 }); } // wind-polished streaks in the ice
  C.line(`M0,${FL - 8}L1120,${FL - 20}`, { w: 3, col: pal[3], op: 0.35 });
  // the row: three rimed foes standing on the ice, struck back as the floor breaks under them
  const row = S.foes(C, [{ x: 620, h: 430, pose: 'recoil', feet: FL + 10 }, { x: 815, h: 400, back: true, pose: 'recoil', feet: FL + 6 }, { x: 1000, h: 380, back: true, pose: 'recoil', feet: FL + 2 }]);
  for (const F of row) hy.E.cling(C, 'frost', F);
  // rime caked on every hood and shoulder (they stand rimed before the blow)
  for (const F of row) { const o = F.outline, k = o.findIndex(q => q[1] < F.head[1] - 10), top = o.filter(q => q[1] < F.head[1] - 6);
    if (top.length > 2) { const d = 'M' + top.map(q => q.map(f).join(',')).join('L'); C.line(d, { w: 11, col: '#dcecf6', op: 0.8 }); C.line(d, { w: 3, col: '#ffffff', op: 0.85 });
      for (let i = 0; i < top.length; i += 2) { const q = top[i]; C.line(`M${f(q[0])},${f(q[1] + 4)}l2,${12 + (i % 3) * 6}`, { w: 3, col: '#e8f4fc', op: 0.8 }); } } }
  // the crack: from the blow out to the right under every foe's feet, the rime shards jumping off their hems
  T.crackRun(C, [380, FL + 16], [1120, FL - 2], { w: 34, lit: '#ffffff', seed: 7 });
  for (const F of row) { const ft = [F.outline[0][0] + 40, F.outline[0][1]]; for (let i = 0; i < 7; i++) { const p = [ft[0] + (i - 3) * 22, ft[1] - 6 - (i % 3) * 10]; C.cel(poly([[p[0] - 8, p[1]], [p[0], p[1] - 14 - (i % 2) * 6], [p[0] + 8, p[1] - 2], [p[0] + 2, p[1] + 6]]), '#d8ecf8', { w: 2, rough: false }); } }
  // the blow: the mace's head buried in the ice, the haft rising to the fist up and to the left
  const head = [340, FL + 4];
  hy.hit(C, [head[0] + 30, head[1] - 10], 130, [0.4, -1]);
  T.maceDown(C, head, [150, 180], { s: 1.15 });
  C.streaks({ from: [190, 120], dir: [-0.55, -1], n: 10, len: 260, spread: 120, col: pal[3], op: 0.45 });
  // slabs and grit thrown up round the head
  for (const [dx, dy, a, s] of [[-120, -40, -30, 0.9], [110, -60, 24, 1], [-60, -90, -60, 0.6], [180, -30, 40, 0.7]]) C.g(`translate(${head[0] + dx},${head[1] + dy}) rotate(${a}) scale(${s})`, G => G.cel(poly([[-30, -12], [30, -16], [34, 10], [-26, 16]]), '#c8dcea', { w: 3.5 }));
  return C.svg();
};
