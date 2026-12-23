'use strict';
// Padlock (seated). Chain: the Fatebinder sits at her desk in a high-backed chair -> she has
// written the word and shut it in an iron-bound casket (a corner of the paper, with its red word, caught under the
// lid) -> she holds the lid down with her other fist while the padlock hangs locked through the hasp -> what is
// written is kept, to be paid out when it is needed (Retain; Prime, more for every card kept).
// Anchor: the casket's lid (its geometry is drawn, so its points are exact): the hasp hangs from the lid's front edge
// at the middle, the padlock hangs from the hasp's staple by the traced top of its shackle opening
// (trace/or__or_bind_fate.json), turned so its traced body centre lies plumb below; her far fist is solved onto the
// lid; the candle stands on the desk by its traced foot and the light glows from its traced flame.
// Layers: chair back -> the Oracle -> desk -> candle -> casket -> paper -> hasp plate -> padlock -> staple front ->
// her far fist again over the lid.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const cF = O.feats('corpse_candle'), cH = O.place('corpse_candle', cF.points.foot, [920, 470], 0, 0.27), flame = cH.at(cF.points.flame);
  const C = hy.card('or_bind_fate', { land: flame }); P.inkDefs(C);
  const id = 'or_bind_fate', F = O.feats(id);
  const deskFar = 428, deskNear = 552;
  // the chair's high back behind her: a carved dark-wood panel between two posts, finials on top, lit down its edges
  const cx0 = 150, cx1 = 384, cyT = 118;
  const post = (x) => { C.cel(`M${x - 13},${deskFar + 20}L${x - 13},${cyT + 30}L${x + 13},${cyT + 30}L${x + 13},${deskFar + 20}Z`, '#3e2818', { w: 4, tone: 0.2 }); C.raw(`<ellipse cx="${x}" cy="${cyT + 14}" rx="17" ry="20" fill="#4a3020" stroke="#120a06" stroke-width="3.5"/><ellipse cx="${x - 5}" cy="${cyT + 8}" rx="5" ry="7" fill="#a07850" opacity="0.6"/><path d="M${x - 8},${cyT + 40}L${x - 8},${deskFar}" stroke="#8a6440" stroke-width="2" opacity="0.6"/>`); };
  C.cel(`M${cx0},${cyT + 60}Q${(cx0 + cx1) / 2},${cyT - 10} ${cx1},${cyT + 60}L${cx1},${deskFar + 20}L${cx0},${deskFar + 20}Z`, '#33200f', { w: 4, tone: 0.25, hatch: 0.3 });
  C.raw(`<path d="M${cx0 + 30},${cyT + 70}Q${(cx0 + cx1) / 2},${cyT + 20} ${cx1 - 30},${cyT + 70}L${cx1 - 30},${deskFar}L${cx0 + 30},${deskFar}Z" fill="none" stroke="#120a06" stroke-width="3" opacity="0.7"/><path d="M${cx0 + 34},${cyT + 72}Q${(cx0 + cx1) / 2},${cyT + 26} ${cx1 - 34},${cyT + 72}" fill="none" stroke="#7a5638" stroke-width="2" opacity="0.6"/>`);
  post(cx0); post(cx1);
  // the Oracle, seated: her pelvis below the desk's far edge; quill in her near hand, her far fist on the lid
  const o = { cls: 'oracle_fatebinder', at: [272, 478], scale: 1.18, hide: ['hourglass', 'robe_front', 'quill'], hand: 'hand_f' }, base = { torso: 2, head: 14, hand_n: 0, hand_f: 0 };
  const box = O.casket.bind(null, C);
  const bx0 = 520, bx1 = 790, byF = 372, lidDepth = 44;
  const lidPt = [bx0 + (bx1 - bx0) * 0.24, byF + lidDepth * 0.55];
  // her near fist rests on the desk in front of her, by the edge
  const bn = O.reach(C, base, 'n', [410, 452], o), bf = O.reach(C, bn.pose, 'f', [lidPt[0], lidPt[1] - 14], o), R = O.hero(C, bf.pose, o);
  R.put();
  // the desk: a heavy board, its top lit by the candle, grain along it
  S.slab(C, -60, 1180, deskFar, deskNear, { col: '#5a3c26', inset: 150 });
  C.raw(`<g opacity="0.5">${[0.25, 0.45, 0.68, 0.86].map(t => { const y = deskFar + (deskNear - deskFar) * t; return `<path d="M0,${f(y)}Q560,${f(y + 6)} 1120,${f(y - 3)}" fill="none" stroke="#2a180e" stroke-width="1.4"/>`; }).join('')}</g>`);
  C.glow(flame[0], deskFar + 70, 300, '#f4c070', 0.35);
  O.drawPin(C, cH);
  C.glow(flame[0], flame[1], 120, '#ffd890', 0.6);
  const B = O.casket(C, bx0, bx1, byF, { depth: lidDepth, lid: 26, front: 84 });
  // the paper caught under the lid at the left of the front: a cream tongue with the end of a red word brushed on it
  const pa = B.seam(0.3), paper = [[pa[0] - 34, pa[1] - 1], [pa[0] + 26, pa[1] - 1], [pa[0] + 30, pa[1] + 26], [pa[0] - 6, pa[1] + 32], [pa[0] - 38, pa[1] + 22]];
  C.raw(`<path d="${O.D(paper, true)}" fill="#e8dcc0" stroke="#2a1c10" stroke-width="2" stroke-linejoin="round"/><path d="${O.D([[pa[0] - 32, pa[1] + 2], [pa[0] + 24, pa[1] + 2], [pa[0] + 26, pa[1] + 8], [pa[0] - 34, pa[1] + 8]], true)}" fill="#7a6a50" opacity="0.5"/>`);
  // the word, seen too small to read: one brushed red line of writing, uneven, broken once, pooled where the pen lifted
  P.dry(C, [[pa[0] - 27, pa[1] + 16], [pa[0] - 18, pa[1] + 13], [pa[0] - 9, pa[1] + 17], [pa[0] - 2, pa[1] + 14]], 3.4, '#9a1a14', { dry: 0.5, body: true, op: 0.95, bristles: 3 });
  P.dry(C, [[pa[0] + 3, pa[1] + 15], [pa[0] + 10, pa[1] + 18], [pa[0] + 18, pa[1] + 15]], 3.6, '#9a1a14', { dry: 0.5, body: true, op: 0.95, bristles: 3 });
  C.raw(`<circle cx="${f(pa[0] + 19)}" cy="${f(pa[1] + 16)}" r="2.6" fill="#7a0e0a"/>`);
  // the hasp from the lid's front edge at the middle; the padlock hung from its staple, plumb
  const Hs = O.hasp(C, [(bx0 + bx1) / 2, B.yN + 2], 52, 22), hI = F.points.hang, cI = F.points.cen;
  const tilt = 90 - Math.atan2(cI[1] - hI[1], cI[0] - hI[0]) * 180 / Math.PI, sc = 0.1;
  const L = O.place(id, hI, Hs.staple, tilt, sc);
  O.drawPin(C, L);
  Hs.front();
  R.over(['forearm_n', 'hand_n', 'hand_f']);
  C._R = R; return C.svg();
};
