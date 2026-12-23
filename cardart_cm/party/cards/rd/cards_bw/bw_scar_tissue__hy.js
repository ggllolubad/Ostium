'use strict';
// Great Helm (helper D, 2026-12-22; repaired twice the same day), a still. The evening after a siege: he has set his helm down on the wall's coping and gone to sit. Every dent it ever took is on it, hammered out or welded over, and one cut that is new, bright to the bare steel; blood has come from under the rim, over the stone and down the wall.
// Anchor: the bright cut. Layers: sky, valley, river, town -> merlons -> the coping stone, its shadow side to us -> the helm's shadow -> helm -> seams, dents, cut -> blood.
const K = require('../r2kit'), Z = require('../parts_bw8'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_scar_tissue', { land: [560, 240] }); F2.quietly(C, () => Z.wallEvening(C, {}), /#54343e/);
  F2.sillStone(C, 396, 520, [250, 690, 930]);
  // it stands on the stone: dark along the whole rim, a shadow thrown to the left, away from the sun
  C.raw('<path d="M400,440C330,446 250,452 214,470C250,492 380,500 470,500C540,506 620,500 660,470L650,430Z" fill="#1a0c10" opacity="0.62" style="filter:blur(9px)"/><path d="M394,420C400,452 470,474 560,498C610,506 660,480 668,436L640,420Z" fill="#0c0507" opacity="0.85" style="filter:blur(5px)"/>');
  const H = F2.hungHelm(C, [530, 238], 1.34, {}), at = a => H.P(a, 127);
  // blood on the stone, then down its face
  for (const [t, dy, l, w, sd, fall] of [[0.42, 4, 88, 15, 4, 0], [0.6, 3, 44, 10, 7, 0], [0.1, 4, 62, 12, 11, 20], [-0.12, 3, 26, 9, 5, 0]]) { const e = at(t); C.raw(`<ellipse cx="${e[0]}" cy="${e[1] + dy + 3}" rx="${w * 0.95}" ry="${w * 0.36}" fill="#8a1610" stroke="#2c0504" stroke-width="2.6"/>`); F2.drip(C, [e[0], e[1] + dy], l, w, sd, { fall }); }
  return C.svg();
};
