'use strict';
// Lost Hour (redrawn 2026-12-23 with a place of its own). The end of a ferry landing in the last light. The ferry has gone: it is far out on the lake already, its lantern lit, the mooring rope left slack on the boards -> the great hourglass beside her has run right through, every grain below, the upper bulb bare -> the Oracle lays her open hand on the empty bulb and looks after the boat: the hour is spent and nothing brings it back.
// Anchor: her palm on the empty bulb. Layers: sky, lake, ferry -> landing, post -> hourglass -> her -> her hand on the glass.
const K = require('../r2kit'), Q = require('../parts_or4'), G = require('../parts_dub'), { hy } = K;
module.exports = () => {
  const C = hy.card('lost_hour', { land: [520, 300] }), c = G.ferryStage(C), lit = '#ffd0a0';
  const p = c.P(-0.41, 0, 1.72); G.el(C, p[0], p[1] - 2, 150, 17, '#000', 0.6, G.SOFT);
  const N = Q.nightGlass(C, p, 380, 124, { lo: 0.66, lit: '#fff0d8', wood: { col: '#7a4c2c', dark: '#1c0c06', lite: '#ffcf98' } });
  const sc = 0.92, at = [168, 590 - 300 * sc]; G.el(C, 172, 592, 130, 14, '#000', 0.55, G.SOFT); const hd = N.Q(-N.pr(0.5) + 26, N.Y(0.5));
  const R = Q.seer(C, { at, scale: sc, torso: 6, head: 4, lit: { dx: -5, dy: 4, rim: lit } }, { n: { to: hd, hand: 'flat', side: 1, a: 6 }, f: { to: [p[0] - 74, p[1] - 372], hand: 'flat', abs: 4, dir: [-0.2, 1] } }); G.crisp(C, () => R.draw());
  return C.svg();
};
