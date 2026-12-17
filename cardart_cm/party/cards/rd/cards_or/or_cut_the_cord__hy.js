'use strict';
// Cut Short. Chain: a red thread, the foe's life-thread, runs from the crown of its hood straight up out of the dark ->
// the Oracle, leaning in beside it, raises her far arm high over its head with a pair of spring shears in her fist ->
// the open blades have closed on the thread above its hood and it parts -> the upper end springs away upward, the lower
// end falls slack across its hood, and the foe drops to its knees as if its string were cut (deal 4, execute).
// Anchor: her far fist (O.reach), raised high ahead of her face; the shears lie square to the forearm in the grip, so
// their blades point down and out over the foe. The shears are pinned by their traced grip (trace/or__or_cut_the_cord.json: the middle of the two
// cord-wrapped handles) in the fist and their traced cut point (cutV, the middle of the open V, where the gap between the blades is wide) on the thread. The foe is
// placed so the crown of its hood lies plumb under that cut point; the thread is drawn from the crown up through it.
// Layers: sky -> floor shadows -> the foe -> the thread's lower end, slack on its hood -> the Oracle -> the thread's upper
// end -> the shears -> her far fist again over their handles.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_cut_the_cord', F = O.feats(id), pt = F.points;
  const C = hy.card(id, { land: [600, 130] }); P.inkDefs(C);
  const sc = 1.25, o = { at: [320, 470], scale: sc, hide: ['hourglass', 'robe_front'], hand: 'hand_f' };
  const base = { torso: 10, head: -8, upperarm_n: 34, forearm_n: 74, hand_n: 0, hand_f: 0 };
  // the far fist high and well out ahead of her face (the raised sleeve clear of her hood against the sky)
  // the forearm near upright, so the shears (square to it in the grip) lie nearly level and the plumb thread crosses
  // their open V cleanly
  const tF = [556, 116], bf = O.reach(C, base, 'f', tF, o, { ua: [-200, 0], fa: [-150, 20] }, { score: (R) => Math.abs(R.fa('f') + 78) * 1.5 });
  const R = O.hero(C, bf.pose, o), fist = R.fist('f'), gx = R.gripAxis('f'), ax = gx[0] > 0 ? gx : [-gx[0], -gx[1]];
  // the shears: grip in the fist, the cut point along the grip's axis toward the foe
  const sS = 0.36, gc = Math.hypot(pt.cut[0] - pt.grip[0], pt.cut[1] - pt.grip[1]) * sS, H = O.along(id, pt.grip, pt.cut, fist, Math.atan2(ax[1], ax[0]) * 180 / Math.PI, gc), cut = H.at(pt.cutV);
  // the foe: crown of its hood plumb under the cut
  const fh = 350, feet = 606, m0 = hy.foe(C, 'kneel', { at: [0, feet], h: fh, measure: true }), crown0 = m0.outline.reduce((b, q) => q[1] < b[1] ? q : b);
  const fx = cut[0] - crown0[0];
  P.ground(C, 360, 170, 606, 0.5); P.ground(C, fx, 130, 606, 0.55);
  const Fm = hy.foe(C, 'kneel', { at: [fx, feet], h: fh }), crown = Fm.outline.reduce((b, q) => q[1] < b[1] ? q : b);
  // the lower end, cut in the V: from its frayed end in the V's gap, past the lower blade, slackening down to the crown
  const red = { col: '#d23a2c', dark: '#5e0c0a', lite: '#ffb0a0' }, lo = [cut[0] + 7, cut[1] + 14];
  O.thread(C, [lo, [cut[0] + 2, cut[1] + 40], [crown[0] + 6, (cut[1] + crown[1]) / 2 + 10], [crown[0] + 1, crown[1] + 2]], 4.2, red);
  R.put();
  // the upper end, cut in the V: plumb from the top of the frame, past the upper blade, ending frayed in the open V a
  // gap above the lower end, both ends kicking apart
  const up = [cut[0] - 8, cut[1] - 16];
  O.thread(C, [[cut[0], -10], [cut[0] + 1, cut[1] - 90], [cut[0] - 2, cut[1] - 40], up], 4.2, red);
  for (const d of [[2, 8], [7, 6], [9, 1]]) C.raw(`<path d="M${f(up[0])},${f(up[1])}l${f(d[0])},${f(d[1])}" stroke="${red.col}" stroke-width="1.3"/>`);
  for (const d of [[-6, -8], [1, -10], [6, -7]]) C.raw(`<path d="M${f(lo[0])},${f(lo[1])}l${f(d[0])},${f(d[1])}" stroke="${red.col}" stroke-width="1.3"/>`);
  O.drawLit(C, H);
  R.over(['hand_f'], true);
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_cc.txt', JSON.stringify({ fist, tF, d: bf.d, fa: R.fa('f'), ax, cut, crown, head: Fm.head }));
  C._R = R; return C.svg();
};
