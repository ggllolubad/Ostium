'use strict';
// Spindle (file id or_gathering_thread; OS, 2026-12-23). A hill pasture at dusk, the sheep grazing down to the fold. The Fatebinder spins as she walks: her far fist holds the distaff with its red wool -> finger and thumb of the near hand draw one thread out of it -> the thread runs taut down to the spindle, which hangs and turns, and has already wound a good deal.
// Anchor: the thread between her fingers. Layers: pasture -> distaff -> her far arm -> her -> thread -> her near hand -> spindle.
const { K, PV, Q, hy, f, INK, line, body, S, rng, SOFT, pasture, under, O1, LOG, P2 } = require('../parts_ors'), P = require('../r2parts');
module.exports = () => {
  const C = hy.card('or_gathering_thread', { land: [760, 200] }), lit = '#f8c8b8'; P.inkDefs(C); pasture(C); under(C, 300, 606, 200, 13, 0.55);
  const gF = [530, 440], ft = [500, 562], hd = [628, 42], g = [642, 300], sp = [650, 360];
  const lt = { dx: -5, dy: 5, rim: lit }, R = Q.seer(C, { cls: 'oracle_fatebinder', at: [308, 500], scale: 1.36, torso: 6, head: 2, hide: ['quill'], lit: lt }, { n: { to: g, hand: 'pinch', abs: 6, dir: [0, 1] }, f: { to: gF, hand: 'fist', abs: -16, dir: [0, 1] } }); LOG(`spin nS ${P2(R.n.S)} nE ${P2(R.n.E)} fS ${P2(R.f.S)} fE ${P2(R.f.E)} nW ${P2(R.n.W)}`);
  const col = '#d8281c'; let dr; R.draw({ back: () => { dr = O1.distaff(C, ft, hd, { at: 0.6, len: 0.33, wd: 44 }); } });
  // the thread: a wisp drawn out of the wool, through her fingers, taut to the spindle's hook
  const th = q => { line(C, q, 6, '#3c0806'); line(C, q, 3.4, col); line(C, q.map(e => [e[0] - 0.8, e[1] - 0.6]), 1.1, '#ffa890', 0.9); }, a = dr.draft; for (let i = -2; i <= 2; i++) line(C, [[a[0] + i * 6, a[1] - 14], [(a[0] + g[0]) / 2 + i * 2, (a[1] + g[1]) / 2 + 2], g], 2.6, i % 2 ? '#b8241c' : '#e86c58', 0.9); th([[a[0] + (g[0] - a[0]) * 0.4, a[1] + (g[1] - a[1]) * 0.4 + 3], g]); th([g, [(g[0] + sp[0]) / 2 + 1, (g[1] + sp[1]) / 2], sp]);
  K.lit(C, () => R.over('n', ['index']), { dx: 2, dy: 2, rim: lit, solid: 1 });
  O1.spindle(C, sp, 224, { wr: 46, copH: 0.52, copW: 0.72 }); for (const [y, w] of [[546, 66], [536, 78]]) C.raw(`<path d="M${sp[0] - w},${y}A${w},${w * 0.26} 0 0 0 ${sp[0] - w * 0.3},${y + w * 0.25}M${sp[0] + w},${y}A${w},${w * 0.26} 0 0 1 ${sp[0] + w * 0.4},${y + w * 0.24}" stroke="#ffe0d0" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/>`);
  void PV; void INK; void body; void S; void rng; void SOFT; return C.svg();
};
