'use strict';
// Chimney Corner (ve_stand_near; Vessel, Hearth). Chain: the Oracle crouches in the corner behind the Vessel -> the
// Vessel steps in front of him and throws her near arm back over him (Guard) -> a foe spits fire at him -> the fire
// bends off its line as a chimney draws a flame and goes into her held-out far palm, and her forearm band burns
// orange with it (she gains Block).
// Anchor: the Oracle's back (the top of his drawn torso): her near palm is solved onto it. The fire starts at the
// foe's mouth (the front of its hood at eye level, from hy.foe's own points), is aimed at first at his head, then
// bends into her far palm (the palm's middle in the rig's hand frame).
// Layers: ground -> the Oracle -> the foe -> the Vessel -> her near hand again on his back -> the fire -> the band.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), { hy, f } = K;
const DBG = process.env.VS_DBG;
module.exports = () => {
  const C = hy.card('ve_stand_near', { land: [700, 240], course: 'fire' }); P.inkDefs(C); V.defs(C);
  // the Oracle kneeling behind her, bowed, facing the way she faces
  const ao = { at: [300, 380], scale: 0.8, hide: ['hourglass'] };
  const ap = { torso: 30, head: 20, thigh_n: -74, shin_n: 104, thigh_f: -14, shin_f: 96, upperarm_n: 40, forearm_n: -60, upperarm_f: 30, forearm_f: -40 };
  const A0 = V.heroProbe('oracle', ap, ao), hp = A0.pts('head'), hb0 = A0.bbox('head');
  // his near shoulder: the top of his drawn cape on her side (its highest point in its right third)
  const cp = A0.pts('cape'), cb = A0.bbox('cape'), back = cp.filter(q => q[0] > cb[0] + (cb[2] - cb[0]) * 0.62).reduce((m, q) => (q[1] < m[1] ? q : m), [0, 1e9]);
  // the Vessel standing in front of him; near arm back and down onto his back, far arm out low, palm to the foe
  const open = { view: 'palm', sq: 0.86, curls: [0.15, 0.18, 0.22, 0.28], spread: 0.08, thumb: [-0.3, 0.2], cdir: 1 };
  const o = { at: [560, 338], scale: 0.85, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands: { n: { view: 'back', sq: 0.86, curls: [0.25, 0.28, 0.32, 0.36], spread: 0.04, thumb: [-0.4, 0.3], cdir: 1 }, f: open } };
  const base = { torso: 2, head: 0 };
  const bn = V.reachNat(base, o, 'n', [back[0] - 4, back[1] + 12], 175, { uv: [0.45, 0], sh: [-180, 180], el: [-180, 180], maxBend: 50 });
  const palmT = [V.probe(base, o).J('upperarm_f')[0] + 135, 350];
  const bf = V.reachNat(bn.pose, o, 'f', palmT, -20, { uv: [0.45, 0], sh: [-180, 180], el: [-180, 180], maxBend: 60 });
  const pose = bf.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, dn: bn.d, df: bf.d, back, palmT }));
  P.ground(C, 480, 560, 600, 0.45);
  V.hero(C, 'oracle', ap, ao);
  const F = hy.foe(C, 'stand', { at: [1010, 600], h: 440 });
  const R = V.draw(C, pose, o);
  V.draw(C, pose, o, { only: ['hand_n'], filter: undefined });
  // the fire: off the foe's mouth (in front of its hood, below the eyes), aimed at his head, bent into her palm
  const my = F.head[1] + 64 * F.s, mouth = [Math.min(...F.outline.filter(q => Math.abs(q[1] - my) < 30).map(q => q[0])) + 6, my], palm = R.Hd('f', [0.45, 0]), hd = A0.bbox('head');
  // first along its line at his head, then bowing down into her palm (a smooth bend, no kink)
  const hc = [(hd[0] + hd[2]) / 2, (hd[1] + hd[3]) / 2], u = [hc[0] - mouth[0], hc[1] - mouth[1]], ul = Math.hypot(u[0], u[1]);
  const p1 = [mouth[0] + u[0] / ul * 90, mouth[1] + u[1] / ul * 90], p2 = [mouth[0] + u[0] / ul * 150 + 6, mouth[1] + u[1] / ul * 150 + 22];
  V.fireAlong(C, [mouth, p1, p2, V.lerp(p2, palm, 0.6).map((v, i) => v + [12, -6][i]), palm], { n: 6, W: 46, H: 72, seed: 5 });
  V.band(C, R, 'f', 'fire', { t: V.BAND_T.water });
  if (DBG) for (const q of [back, palmT, mouth, palm]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
