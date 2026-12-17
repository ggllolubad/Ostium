'use strict';
// Stand Fast (exhaust set; Wake). Chain: something has burnt down beside him: its charred timbers still smoulder in
// their ash -> their smoke drifts across him and the ash comes down -> he has not moved: door planted, mace grounded,
// boots sunk in the ash; it has settled on his helm, his shoulder and the door's top as it would on a stone.
// Anchor: the rig. The ash on him lies on the real upper outlines of his helm, bedroll, pauldron and door (X.topOf);
// the floor's ash is drawn over his soles, the door's foot and the mace's head; the smoke starts on the timbers' ends.
// Layers: the far smoke -> the burnt timbers -> him -> ash settled on him -> the ash floor -> thin near smoke -> flakes.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_stand_fast', { land: [430, 250] }); P.inkDefs(C); const r = C.r;
  const yF = 590, yA = 562;
  // him: upright, even on both feet, the door planted before him, his near hand resting on the butt of the grounded mace
  // (the arm is solved so the mace's head comes down INTO the ash, a little under its surface)
  const o = { at: [0, 0], scale: 0.76, rot: 0 }, base = { torso: 0, head: 0, upperarm_n: -8, hand_n: 0 };
  const R0 = X.fig(C, 'bulwark', base, o), sole = Math.max(R0.bbox('foot_n')[3], R0.bbox('foot_f')[3]);
  o.at = [372, yF + 4 - sole];
  let pose = null, bd = 1e9; for (let fa = 50; fa <= 84; fa += 2) for (let m = 50; m <= 80; m += 2) { const p2 = Object.assign({}, base, { forearm_n: fa, mace: m }), t = X.fig(C, 'bulwark', p2, o), tip = t.tip('mace'), g = t.J('mace'), d = Math.abs(tip[1] - (yA + 14)) + Math.abs((tip[0] - g[0]) - 34) * 0.5; if (d < bd) { bd = d; pose = p2; } }
  const R = X.fig(C, 'bulwark', pose, o), door = R.pts('door'), dx1 = Math.max(...door.map(q => q[0]));
  // what burnt: the stumps of its timbers left standing in their own ash, to his right; the smoke starts on their ends
  const T1 = [[918, yF + 10], [968, 402]], T2 = [[1030, yF + 12], [1004, 452]], T3 = [[846, yF + 8], [832, 480]];
  // the far smoke: off the stumps' ends, rolling low across the frame behind him
  S.smoke(C, X.even([[T1[1][0] - 4, T1[1][1] - 12], [930, 370], [800, 318], [620, 300], [420, 262], [220, 276], [40, 236], [-80, 250]], 84), 58, { op: 0.3 });
  S.smoke(C, X.even([[T2[1][0] - 4, T2[1][1] - 10], [960, 440], [820, 404], [660, 420], [520, 392]], 70), 38, { op: 0.26 });
  X.timber(C, T3[0], T3[1], 15, { char: [0, 1], broken: true, cracks: 3, col: '#3a2a20' });
  X.timber(C, T1[0], T1[1], 22, { char: [0, 1], broken: true, cracks: 6, col: '#3a2a20' });
  X.timber(C, T2[0], T2[1], 18, { char: [0, 1], broken: true, cracks: 4, col: '#3a2a20' });
  R.draw();
  // the ash that has settled on him: along the top of his helm, on the bedroll behind it, on the near pauldron, on the
  // door's top edge
  const PALE = '#a4a7ac';
  const span = (pts, a, b) => pts.slice(Math.round(a * (pts.length - 1)), Math.round(b * (pts.length - 1)) + 1);
  X.ashOn(C, span(X.topOf(R, 'bulwark', 'bedroll'), 0.06, 0.8).map(p => [p[0], p[1] + 2]), 11, { col: PALE });
  X.ashOn(C, span(X.topOf(R, 'bulwark', 'head'), 0.3, 0.97).map(p => [p[0], p[1] + 2]), 13, { col: PALE });
  X.ashOn(C, span(X.topOf(R, 'bulwark', 'upperarm_n'), 0.03, 0.74).map(p => [p[0], p[1] + 2]), 12, { col: PALE });
  X.ashOn(C, span(X.topOf(R, 'bulwark', 'door'), 0.04, 0.96).map(p => [p[0], p[1] + 2]), 14, { col: PALE });
  // the ash floor: drifted against the door's foot and over his boots, heaped round the stumps
  const dxc = dx1 - 60, ctrl = [...X.lumpRun(C, [-60, yA + 8], [dxc - 150, yA], 6, 7).slice(0, -1), [dxc - 110, yA - 2], [dxc - 60, yA - 12], [dxc, yA - 22], [dxc + 60, yA - 16], [dxc + 130, yA - 4],
    ...X.lumpRun(C, [dxc + 190, yA + 4], [720, yA - 6], 4, 6), [764, yA - 22], [800, yA - 40], ...X.lumpRun(C, [836, yA - 50], [1050, yA - 56], 6, 14), [1084, yA - 42], [1120, yA - 22], [1180, yA - 8]];
  const prof = require('../../card_kit').catmull(ctrl, 4);
  X.ashGround(C, prof, { live: 6, shade: 22, clinker: 18, liveIn: [790, 1090], ridges: 1 });
  // thin smoke nearer than him, low, passing his knees and the door
  S.smoke(C, X.even([[800, 500], [660, 478], [480, 496], [300, 468], [120, 486], [-40, 460]], 80), 30, { op: 0.16 });
  X.ashFall(C, 34, -0.3, [0, 20, 1120, 560]);
  C._R = R; return C.svg();
};
