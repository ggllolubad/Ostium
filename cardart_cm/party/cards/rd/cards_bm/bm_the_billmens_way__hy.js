'use strict';
// The Billmen's Way (bm-j, 2026-12-22). A water meadow at sunrise, mist lying in it. A company of billmen comes through in step -> he is at its head, nearest and largest, bill level -> behind him the ranks still carry theirs upright; kettle hats, a mail hood, a quilted cap, every man his own beard, coat and height -> nothing in front of them but mist.
// Anchor: his level bill in the clear right. Light: low sun, right. Layers: meadow -> far file -> mist -> near file -> mist -> him.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), B4 = require('../parts_bm4'), B7 = require('../parts_bm7'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_the_billmens_way', { land: [900, 240] }); B7.waterMeadow(C);
  // his glow lies behind the whole file; the file itself has ink and no glow, so nobody's halo eats the man beside him
  const man = (tag, x, y, s, key, o) => B7.own(C, () => LV.calm(C, () => LV.again(C, () => LV.rank(C, x, y, s, key, o)), 0.15), tag), hat = fn => P => fn((p, q) => { const h = P.headBox; return [h[0] + (h[2] - h[0]) * p, h[1] + (h[3] - h[1]) * q]; });
  // every front hand reaches a full forearm beyond the breast, so its arm is seen: the leader stands further left with a smaller bill head, the ranks behind carry theirs upright before them
  const him = () => LV.elbows(() => B7.lineMan(C, 662, 380, 0.92, 'billman', 5, { reach: 456, back: 140, n: 0.08, f: 0.93, hk: 1.2 })); B7.own(C, him, 'a');
  man('e', 140, 296, 0.47, 'billman_breaker', { bright: 1.3, late: hat(at => B7.broadKettle(C, at)) }); LV.bareHead(() => man('d', 236, 318, 0.55, 'billman', { bright: 1.3, late: hat(at => B7.armingCap(C, at)) })); B7.mist(C, [[220, 440, 360, 18, 0.3]]);
  man('c', 24, 366, 0.64, 'billman_shieldmate', { hk: 1.36, late: hat(at => B7.mailHood(C, at)) }); man('b', 376, 374, 0.72, 'billman_hookman', { hk: 1.36, lean: 26, top: 490 }); B7.mist(C, [[250, 584, 330, 16, 0.3]]);
  BM.shade(C, 658, 602, 170); LV.again(C, () => { const r = him(); LV.top(C, r.P, LV.ALL); }); B7.mist(C, [[1010, 592, 240, 16, 0.4]]); return C.svg(); };
