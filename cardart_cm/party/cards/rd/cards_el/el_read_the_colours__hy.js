'use strict';
// Reading Desk. Standing at the lectern, one finger on the page. Chain: the foes across the field are each painted a
// different colour -> the elementalist stands at his reading desk, his finger following a line on the open page -> the
// line he reads is those same colours, brushed in a row across the page -> he reads the foes like the line (Focus for
// each course on the foes; Block).
// Anchors: the hero is placed FROM his fingertip, which rests on a point of the book's own page; his far fist holds the
// desk's edge; the colours lie along a written line of the page; each foe's colour is on its measured breast.
// Layers: foes and their colours; hero; the desk over him; the line of colours on the page; his reading arm and both
// hands again over the desk.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_read_the_colours', C = hy.card(id, { land: [800, 260], course: 'water' });
  P.inkDefs(C);
  const cols = ['lightning', 'toxin', 'water', 'fire'];   // left to right, on the page and down the line of foes
  [[742, 608, 400, 'stand'], [852, 606, 420, 'stand'], [960, 604, 380, 'stand'], [1050, 600, 350, 'stand']].forEach(([x, y, h, ps], i) => { const F = hy.foe(C, ps, { at: [x, y], h, back: i > 0 }); EL.inFoe(C, F, () => EL.inkBlot(C, EL.onFoe(F, 0.6, 0.42), 18 - i, cols[i], { runs: 1, a: i * 30 })); });
  // the reading desk, close: its foot runs off the bottom of the frame; the open book on it at his breast
  const M = K.meta(id), lh = 520, lat = [400, 548], Ls = lh / M.h, L = q => P.pinAt([M.w / 2, M.h / 2], lat, 0, Ls, q);
  const o = { hide: ['sign', 'book'], hand: 'hand_n' }, sc = 1.5, base = { torso: 8, head: 6, upperarm_n: -44, forearm_n: 76, hand_n: 34, thigh_n: -6, shin_n: 8, thigh_f: 6, hand_f: -20 };
  // he stands behind the desk; his fingertip rests at the end of the line he reads (a point of the book's own right
  // page, where the line starts) and his other hand holds the desk's near edge
  const pg = L([446, 90]), t0 = EL.hero(C, base, [0, 0], sc, o).tipOf('index'), hat = [pg[0] - t0[0], pg[1] - t0[1]];
  const pose = EL.reachPt(C, base, hat, sc, o, '_f', R0 => R0.grip(), L([150, 140]), { sh: [-80, 30], el: [0, 110] }).pose, R = EL.hero(C, pose, hat, sc, o);
  R.put();
  EL.obj(C, id, { at: lat, h: lh });
  // the line on the page: the four colours brushed in a row along one written line (the page's own slope), in the same
  // order as the foes wear them, running on from his fingertip
  cols.forEach((cs, i) => { const x = 468 + i * 56, yy = v => 87 + (v - 440) * 0.085, q = L([x, yy(x)]), q1 = L([x + 40, yy(x + 40)]); EL.glow(C, q, 24, cs, 0.6); EL.inkStroke(C, [q, [(q[0] + q1[0]) / 2, (q[1] + q1[1]) / 2 - 1], q1], 13, cs, { drips: 0, tail: false, pool: false }); });
  R.over(['upperarm_n', 'forearm_n', 'hand_n', 'hand_f']);
  return C.svg();
};
