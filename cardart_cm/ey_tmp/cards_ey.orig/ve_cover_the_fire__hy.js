'use strict';
// Cover the Fire (exhaust set, Vessel, Hearth). Chain: the fire lies low on the hearthstone, a bed of embers -> the
// Hearth Vessel, standing over it, lowers the pierced clay fire cover onto it with both hands -> under the cover the
// fire keeps: its light stands in the vent holes and under the rim -> and so do the courses she holds: the bands on
// both her forearms stay lit (held stacks do not fade this round).
// Anchor: the cover (its own drawn flanks). Both her hands are solved onto its flanks; the ember bed lies on the slab
// straight under its rim. Layers: her -> the hearthstone (hides her below the thigh) -> the ember bed and its light ->
// the cover -> her forearms and hands again, over the cover's flanks -> the lit bands.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_cover_the_fire', { land: [560, 520] }); P.inkDefs(C); Y.defs(C);
  const cx = 566, rimY = 552, w = 330, h = 172, yFar = 546, yNear = 606;
  const prof = v => w / 2 * Math.pow(1 - Math.pow(v, 2.2), 0.56), side = (sg, v) => [cx + sg * prof(v), rimY - h * v];
  const flat = { view: 'back', sq: 0.84, curls: [0.14, 0.16, 0.18, 0.22], spread: 0.05, thumb: [-0.7, 0.3] };
  const o = { at: [560, 478], scale: 1.36, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands: { n: flat, f: flat } };
  const pn = side(-1, 0.5), pf = side(1, 0.5);
  const bn = Y.reachAim({ torso: 0, head: 10 }, o, 'n', [pn[0] + 12, pn[1]], 102, { uv: [0.34, 0], sh: [8, 50], el: [-150, 150] });
  const bf = Y.reachAim(bn.pose, o, 'f', [pf[0] - 12, pf[1]], 78, { uv: [0.34, 0], sh: [-50, -8], el: [-150, 150] });
  const pose = bf.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, dn: bn.d, df: bf.d }));
  const R = Y.draw(C, pose, o);
  S.slab(C, 130, 1000, yFar, yNear, { col: '#77736a' });
  // the ember bed on the stone, under where the cover comes down
  C.raw(`<ellipse cx="${cx}" cy="${rimY + 22}" rx="230" ry="46" fill="#ff9a40" opacity="0.5" filter="url(#eyb14)"/>`);
  Y.ashHeap(C, [cx - 176, yNear - 12], [cx + 176, yNear - 12], 22);
  for (const [dx, dy, rad] of [[-128, -4, 9], [-90, -11, 11], [-48, -15, 12], [-6, -17, 13], [38, -15, 12], [82, -12, 11], [124, -5, 9], [-66, -2, 9], [16, -3, 10], [-24, -4, 9], [60, -2, 9]]) S.ember(C, [cx + dx, yNear - 16 + dy], rad, { glow: true });
  const Cv = Y.curfew(C, [cx, rimY], w, h);
  Y.draw(C, pose, o, { only: ['forearm_n', 'hand_n'] }); Y.draw(C, pose, o, { only: ['forearm_f', 'hand_f'] });
  for (const sd of ['n', 'f']) for (const k of ['toxin', 'water', 'lightning']) Y.band(C, R, sd, k, { glow: 0.8 });
  if (DBG) for (const q of [pn, pf, R.Hd('n', [0.34, 0]), R.Hd('f', [0.34, 0])]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`);
  return C.svg();
};
