'use strict';
// Vigil Candles. Chain: a stone ledge in a dark cell, four vigil candles standing on it in their own wax, one for each
// of the company -> three already burn, their flames tall and perfectly still (no draught, no fear) -> the Oracle,
// standing behind the ledge with her head bowed, lowers a lit taper in her far fist to the wick of the fourth -> its
// flame is just taking (every hero sheds stress and gains Ward).
// Anchor: the ledge's top face (S.slab: far edge 452, near edge 498). Every candle's foot stands on a measured line of
// that face (between its far and near edges, so it sits on the stone, not on its front), and its pool of wax spreads on
// it. The fourth candle's wick tip is the target of the taper's flame; her far fist is solved (O.reach) to a point the
// taper's length up its own axis from that wick (the taper lies square to her forearm in the grip).
// Layers: the cell wall (lit from the candles) -> the Oracle, standing (her hips and below hidden by the ledge) -> the
// ledge -> the candles (far to near, left to right) -> the taper from her fist to the wick -> her far fist again over
// the taper -> the flames' glow on the ledge top.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_quiet_hour';
  const C = hy.card(id, { land: [720, 300] }); P.inkDefs(C);
  const yF = 452, yN = 498;
  O.wall(C, yF + 2, [760, 320], { lf: [760, 360], lr: 520, dark: 0.93, warm: 0.3 });
  // ---- the Oracle behind the ledge
  const o = { at: [320, 500], scale: 1.3, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: 6, head: 22, upperarm_n: 30, forearm_n: 40, hand_n: 0, hand_f: 0 };
  // her far fist forward and low before her; the taper lies along the grip's axis (square to the forearm), 136 px out
  const bf = O.reach(C, base, 'f', [478, 292], o, { ua: [-120, 60], fa: [-140, 30] });
  const R = O.hero(C, bf.pose, o), fist = R.fist('f'), g0 = R.gripAxis('f'), ax = g0[0] > 0 ? g0 : [-g0[0], -g0[1]], tip = [fist[0] + ax[0] * 136, fist[1] + ax[1] * 136];
  // the four candles' feet on the ledge top (0.55 of the way from its far edge to its near edge). The unlit one stands
  // under the taper's tip and is as tall as puts its wick just under the taper's flame; the lit ones stand on beyond it
  const yOn = x => yF + (yN - yF) * 0.55, x0 = tip[0] + 5, h0 = yOn(x0) - (tip[1] + 12) - 12;
  const cs = [[x0, h0, 32, false], [x0 + 130, 200, 40, true], [x0 + 260, 158, 36, true], [x0 + 390, 232, 42, true]];
  const wk = [x0, tip[1] + 12];
  R.put();
  // ---- the ledge, across her hips
  S.slab(C, -40, 1160, yF, yN, { col: '#6e665a', inset: 20, bottom: 660 });
  // ---- the candles, the three lit ones first (their glow under the last)
  for (let i = 1; i < cs.length; i++) { const [x, h, w] = cs[i]; O.candle(C, [x, yOn(x)], h, w, { lean: [0, -2, 1.5, -1][i], glow: 130, drips: 2 + i % 3 }); }
  O.candle(C, [cs[0][0], yOn(cs[0][0])], cs[0][1], cs[0][2], { lit: false });
  // the taper: a thin stick of wax from her fist down to the wick, its flame bending onto the wick, the new flame taking
  { const u = O.norm([tip[0] - fist[0], tip[1] - fist[1]]), back = [fist[0] - u[0] * 30, fist[1] - u[1] * 30], n = [-u[1], u[0]], w = 5;
    const body = [[back[0] + n[0] * w, back[1] + n[1] * w], [tip[0] + n[0] * w * 0.8, tip[1] + n[1] * w * 0.8], [tip[0] - n[0] * w * 0.8, tip[1] - n[1] * w * 0.8], [back[0] - n[0] * w, back[1] - n[1] * w]];
    C.cel(O.D(body, true), '#d8c890', { w: 2.4, shadow: O.D([[back[0], back[1]], [tip[0], tip[1]], [tip[0] - n[0] * 8, tip[1] - n[1] * 8], [back[0] - n[0] * 8, back[1] - n[1] * 8]], true), hatch: 0, tone: 0.1 });
    O.flame(C, [tip[0] + 2, tip[1] + 2], 0.8, { glow: 80 }); O.flame(C, wk, 0.75, { glow: 0 }); }
  R.over(['hand_f'], true);
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_qh.txt', JSON.stringify({ fist, d: bf.d, wk, tip, ax }));
  C._R = R; return C.svg();
};
