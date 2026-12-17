'use strict';
// Unmaking. Chain: the foe stands behind its steel breastplate (its Block) -> the Oracle has caught a loose end of it and
// hauls: the plate unravels from the bottom up like knitting, its lames already gone into rows of loose steel loops ->
// the freed wire runs across to her and winds onto her raised forearm, turn on turn: what the foe built is now her
// guard -> the foe is dragged forward off its feet by it, and where the plate has come away its breast is cut (Take
// the target's Block; deal 4).
// Anchor: the breastplate (trace/or__or_unmaking.json: its silhouette's left and right edge at every 10 px of height,
// its neck). It sits on the foe: its neck at the foe's collar point, its width the foe's measured chest width, turned
// with the foe's body axis (collar to chest). Above the unravel line the plate is drawn (clipped by a ragged line); below
// it, rows of loops run from the plate's own left edge to its right edge at those heights; the wire leaves the lowest
// row's near end. On her side, the wire's turns cross her far forearm above the wrist, from edge to edge of the forearm (its half-width there, not
// the sleeve's flare: O.windCol) and
// the run from the plate arrives at the top turn.
// Layers: foe -> the cut on its breast -> the plate (clipped) -> the loose rows -> the Oracle -> the wire's run -> its
// turns on her forearm -> her far fist again.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_unmaking', { land: [720, 220] }); P.inkDefs(C);
  const id = 'or_unmaking', F = O.feats(id), WIRE = { col: '#9aa0a8', dark: '#34383e', lite: '#f0f4f8' };
  // the foe at the right, dragged forward toward her
  const Fo = hy.foe(C, 'pulled', { at: [860, 650], h: 540 });
  P.ground(C, 830, 130, 628, 0.45);
  // the plate on it: neck at its collar, across its chest, turned with its body
  const ax = O.norm([Fo.chest[0] - Fo.collar[0], Fo.chest[1] - Fo.collar[1]]), rot = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - 90;
  const sp = O.spanAt(O.foePoly(Fo), Fo.chest[1]), wPl = (sp[1] - sp[0]) * 1.3, rowMid = F.rows[Math.round(F.rows.length * 0.5)], sc = wPl / (rowMid[2] - rowMid[1]);
  const H = O.place(id, [F.points.neck[0], 90], [Fo.collar[0], Fo.collar[1] + 6], rot, sc);
  // the cut where the plate has come away: across its breast under the unravel line
  const yCut = 560, rowAt = y => F.rows.reduce((b, r) => (Math.abs(r[0] - y) < Math.abs(b[0] - y) ? r : b));
  { const r = rowAt(yCut + 120), a = H.at([r[1] + 60, r[0]]), b = H.at([r[2] - 50, r[0] - 30]); O.gash(C, [a, O.lerp(a, b, 0.5), b], 9); }
  // the plate above the ragged unravel line
  const rag = []; for (let x = -10; x <= F.w + 10; x += 30) rag.push([x, yCut + Math.sin(x / 40) * 10 + (x % 60 ? 6 : -4)]);
  O.drawPin(C, H, { clip: [[-10, -10], [F.w + 10, -10]].concat(rag.slice().reverse()) });
  // the loose rows: loops of the same steel from the plate's left edge to its right, one row under the other, each
  // looser; the lowest row's near (left) end is the wire's start
  const rows = [yCut + 30, yCut + 100, yCut + 180];
  let start = null;
  O.inImg(C, H, C2 => { rows.forEach((y, j) => { const r = rowAt(Math.min(y, F.rows[F.rows.length - 1][0])), x0 = r[1] + 20, x1 = r[2] - 20, nL = 6 - j, pts = [];
      for (let k = 0; k <= nL * 8; k++) { const t = k / (nL * 8), ph = t * nL * Math.PI * 2, x = x0 + (x1 - x0) * t + Math.sin(ph) * 26, yy = y - Math.cos(ph) * (26 + j * 8) + (16 + j * 14) * Math.sin(t * Math.PI); pts.push([x, yy]); }
      S.rope(C2, pts, 13, WIRE); if (j === rows.length - 1) start = pts[0]; }); });
  const st = H.at(start);
  // the Oracle at the left, leaning back on the haul, her far forearm raised upright, the wire winding onto it
  const o = { at: [230, 400], scale: 1.08, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: -18, head: -6, upperarm_n: 30, forearm_n: 70, hand_n: 0, hand_f: 0 };
  const P0 = O.hero(C, base, o), sF = P0.J('upperarm_f'), tF = [sF[0] + 80, sF[1] - 70];
  const bf = O.reach(C, base, 'f', tF, o), R = O.hero(C, bf.pose, o);
  R.put();
  const turns = O.windCol(C, R, 'forearm_f', 'forearm_f', 'hand_f', { turns: 5, t0: 0.42, t1: 0.92, w: 4.4, col: WIRE, half: 11 * o.scale });
  const top = turns[turns.length - 1].p1;
  S.rope(C, [top, O.lerp(top, st, 0.3), O.lerp(top, st, 0.7), st], 4.4, WIRE);
  R.over(['hand_f']);
  C._R = R; return C.svg();
};
