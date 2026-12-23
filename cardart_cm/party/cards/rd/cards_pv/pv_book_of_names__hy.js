'use strict';
// Book of Names (pv-b1, 2026-12-22). A record room by candle, shelves of ledgers to the roof. Close on the great book lying open on its stand: a page of names in one big hand, most already struck out in red -> his own arm reaches up from the bottom edge (we stand where he stands, so the book faces him and us) and the quill draws the red line through the next one -> the struck name smokes.
// Anchor: the nib at the end of the red line. Layers: room, stand, candle -> book, names -> red lines, smoke -> arm, quill, fist.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_book_of_names', { land: [560, 300] }); Z.recordRoom(C);
  // the stand: a sloped oak top
  X.body(C, 'M96,640L176,214L934,214L1030,640Z', { col: '#7a5030', dark: '#1a0f08', lite: '#ffcf90', w: 6, r: 12 }); Z.grain(C, [[176, 214], [934, 214], [1030, 640], [96, 640]], 22, { seed: 5 });
  Z.taperLit(C, [150, 236], 92, 34, { glow: 420, op: 0.85 });
  const B = Z.book3(C, [560, 566], [350, 6], [-6, -330], [0, -34], { cover: '#6a2c20', bow: 0.7 }), L = (u, v) => B(-1, 1 - u, v), Rr = (u, v) => B(1, u, v);
  for (let i = 0; i < 8; i++) { const v = 0.13 + i * 0.112, e = Z.nameRow(C, L, 0.12, v, { h: 0.032, n: 13 + (i * 5) % 6, w: 3.6, seed: 11 + i, step: 0.036 }); Z.strikeRed(C, L, 0.09, e + 0.02, v - 0.02, 7, { seed: i + 3, wet: false }); }
  let hit; for (let i = 0; i < 8; i++) { const v = 0.13 + i * 0.112, e = Z.nameRow(C, Rr, 0.12, v, { h: 0.032, n: 12 + (i * 7) % 6, w: 3.6, seed: 31 + i, step: 0.036 }); if (i < 4) Z.strikeRed(C, Rr, 0.09, e + 0.02, v - 0.02, 7, { seed: i + 13, wet: false }); if (i === 4) hit = [v, e]; }
  const nib = Rr(0.66, hit[0] - 0.02); Z.strikeRed(C, Rr, 0.07, 0.66, hit[0] - 0.02, 12, { seed: 5 });
  for (const [u, h, dx] of [[0.16, 150, -24], [0.34, 210, 20], [0.52, 170, -14]]) { const p = Rr(u, hit[0] - 0.03); PV.halo(C, p, 24, 0.7, '#ff7a3c'); PV.steamJet(C, [p, [p[0] + dx * 0.5, p[1] - h * 0.4], [p[0] + dx * -0.4, p[1] - h * 0.75], [p[0] + dx, p[1] - h]], 7, 19, { op: 0.95, col: '#c8bcb0', cool: '#6c625c', hot: '#ffc890', seed: h }); }
  for (const [a, b, w] of [[0.1, 0.19, 3], [0.24, 0.29, 2], [0.31, 0.42, 3.4], [0.47, 0.6, 4]]) { const q = [Rr(a, hit[0] - 0.012), Rr((a + b) / 2, hit[0] - 0.009), Rr(b, hit[0] - 0.012)]; X.line(C, q, w * 3, '#ff8a30', 0.5, 'filter="url(#soft)"'); X.line(C, q, w, '#ffd890', 0.95); }
  // his own arm, up from the bottom edge: we stand where he stands
  const PZ = { forearm_n: 66 }, g = [nib[0] + 88, nib[1] - 88], A1 = PV.limb(C, 'pursuivant', 'n', g, -121, 2.05, { up: true, pose: PZ }); PV.log('book', JSON.stringify([nib, g, A1.J('forearm_n'), A1.J('upperarm_n')]));
  const e0 = A1.J('forearm_n'), CT = { 21: [[e0[0] - 300, e0[1] - 40], [e0[0] - 62, e0[1] - 40], [e0[0] - 20, e0[1] + 40], [e0[0] + 30, e0[1] + 200], [e0[0] - 300, e0[1] + 200]] }; CT[22] = CT[21];
  C.raw(`<path d="${smooth([[g[0] - 30, g[1] + 40], [g[0] + 30, g[1] + 40], [1010, 620], [880, 640]], true)}" fill="#1a0e06" opacity="0.5" filter="url(#soft2)"/>`);
  PV.figDraw(C, A1.R, PZ, { only: ['upperarm_n', 'forearm_n', 'hand_n'], bow: 'loosed', cut: CT }); Z.quillPen(C, nib, g, 220, 24, { ink: '#b8180e', sw: 11 }); P9.bare(C, () => PV.figDraw(C, A1.R, PZ, { only: ['forearm_n', 'hand_n'], bow: 'loosed', filter: null, cut: CT }));
  return C.svg();
};
