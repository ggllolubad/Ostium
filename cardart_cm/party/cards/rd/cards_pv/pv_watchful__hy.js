'use strict';
// Watchful (pv-b2, 2026-12-22). A guest-house room in the dead of night, the shutters barred. He has not gone to bed: he sits on its edge at the right, bow spanned and loaded across his knees, by the light of one steady candle -> he is looking at the window -> in the cracks between the boards there are eyes, pair over pair.
// Anchor: the candle between him and the eyes. Layers: room, shutters, eyes, bed -> him -> bow -> fists -> table, candle.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_watchful', { land: [330, 330] }), lit = '#ffd090', { G } = Z.guestRoom(C);
  for (const [i, j, y, k] of [[0, 1, 148, 1], [2, 3, 234, 1.1], [1, 4, 256, 0.95], [4, 2, 100, 1]]) for (const x of [G[i], G[j]]) { PV.halo(C, [x, y], 26, 0.9, '#ffc860'); C.raw(`<ellipse cx="${x}" cy="${y}" rx="${6 * k}" ry="${8.6 * k}" fill="#ffe9a8"/>`); }
  const s = 0.98, bt = [936, 372], bw = PV.bow3(C, { butt: bt, dir: [-1, 0.02] }, { s: 0.98, cant: 56, state: 'loaded', span: 1.1, head: 'heavy' }), P = bw.P;
  const R = Z.him(C, { torso: 4, head: 4 }, { at: [850, 424], scale: s, mirror: true }, { n: P(1.05, -12, 6), f: P(2.45, -14, 0), feet: { n: [724, 572], f: [690, 566] } }, { lit, dx: -5 }); C.raw('<ellipse cx="720" cy="596" rx="110" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>'); R.put();
  bw.back(); R.over(['hand_f']); bw.front(); R.over(['hand_n']);
  // a stool with the candle
  { const W = { pal: Z.WD, t: 8, grain: 5 }; C.raw('<ellipse cx="300" cy="600" rx="130" ry="14" fill="#000" opacity="0.6" filter="url(#soft)"/>'); for (const x of [-1, 1]) PV.fbar(C, [[300 + x * 58, 460], [300 + x * 74, 530], [300 + x * 90, 600]], 24, W); PV.fbar(C, [[222, 540], [300, 543], [378, 540]], 15, W); PV.fbar(C, [[180, 452], [300, 454], [420, 452]], 30, W); C.raw(`<path d="M184,440L416,440L396,424L204,424Z" fill="#c89868" stroke="${INK}" stroke-width="5"/>`); } Z.taperLit(C, [300, 432], 120, 46, { glow: 330, op: 0.95 });
  return C.svg();
};
