'use strict';
// Iron Maiden. Chain: the iron maiden stands with its door swung open: the cast face of the maiden on its door, the
// spikes inside -> a bleeding foe has been driven against it and reels back off the spikes -> the spikes are wet with
// blood, and the more the foes bleed the sharper it grows (Thorns per Bleed on all foes).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_iron_maiden', { land: [520, 240] });
  const id = 'bw_iron_maiden', at = [430, 374], h = 440, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 200);
  K.obj(C, id, { at, h });
  // the maiden herself: her cast head and veil stand ON the cabinet's own peak. The veil comes down over both slopes of
  // the peak as one piece of iron with them (its hem riveted to the shell), so head and cabinet are a single casting.
  // (0,0) is the peak's apex, measured from the cut-out's outline; units are the cut-out's own pixels.
  const apex = P.objPt(id, at, h, 0, [263, 1]);
  K.lit(C, () => P.at(C, apex, 0, h / 1007, C2 => {
    const IRON = '#3d3b42', FACE = '#6c6c73';
    C2.cel('M-178,98L-150,58C-112,22 -66,-6 -50,-44C-70,-104 -56,-186 0,-190C56,-186 70,-104 50,-44C66,-6 112,24 150,60L170,104C104,72 44,54 0,52C-44,54 -112,72 -178,98Z', IRON, { w: 11, shadow: 'M6,-190C56,-186 70,-104 50,-44C66,-6 112,24 150,60L170,104C104,72 44,54 6,52Z', sh: 'rgba(8,6,10,0.45)', hatch: 0.25, tone: 0.1, light: 'M-150,60C-112,24 -70,-4 -54,-40C-72,-100 -58,-176 -8,-186C-40,-150 -44,-90 -30,-40C-50,0 -100,30 -140,70Z', li: 'rgba(210,214,226,0.22)' });
    C2.cel('M-36,-112C-36,-154 36,-154 36,-112C36,-74 18,-50 0,-48C-18,-50 -36,-74 -36,-112Z', FACE, { w: 8, shadow: 'M4,-154L44,-154L44,-44L4,-44Z', sh: 'rgba(8,6,10,0.4)', hatch: 0.2, light: 'M-30,-124C-26,-142 -10,-148 0,-148L0,-134C-10,-134 -20,-128 -22,-116Z', li: 'rgba(255,255,255,0.45)' });
    for (const sx of [-1, 1]) C2.line(`M${sx * 7},-112Q${sx * 16},-118 ${sx * 25},-112`, { w: 6, col: '#140a06' });
    C2.line('M0,-108L-4,-88L4,-86', { w: 5, col: '#140a06', op: 0.85 }); C2.line('M-10,-70Q0,-74 10,-70', { w: 6, col: '#140a06' });
    // folds of the veil, and the rivets along its hem
    C2.line('M-52,-40C-70,0 -110,34 -146,64', { w: 5, col: '#140a06', op: 0.55 }); C2.line('M52,-40C68,0 108,34 146,66', { w: 5, col: '#140a06', op: 0.55 }); C2.line('M-30,-30C-34,6 -50,36 -70,58M30,-30C34,6 50,36 70,60', { w: 4, col: '#140a06', op: 0.4 });
    for (const [x, y] of [[-140, 74], [-84, 54], [-28, 44], [28, 44], [84, 56], [140, 78]]) C2.raw(`<circle cx="${x}" cy="${y}" r="9" fill="#77777e" stroke="#140a06" stroke-width="5"/><circle cx="${x - 2}" cy="${y - 3}" r="3" fill="#c8c8d0"/>`);
  }));
  for (const [q, r] of [[[0.25, 0.3], 7], [[0.36, 0.46], 6], [[0.22, 0.62], 8], [[0.4, 0.72], 6]]) P.blood(C, Fr(q), r, { runs: 1, run: 26, fleck: 1 });
  const F = hy.foe(C, 'recoil', { at: [830, 610], h: 470 });
  P.blood(C, [F.front[0] + 8, F.front[1] + 10], 9, { runs: 2, run: 40, fleck: 3 });
  return C.svg();
};
