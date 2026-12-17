'use strict';
// Hollow Gaze (extreme close-up). Chain: the Oracle turns her blind face, the painted eye on her blindfold, on one foe
// across the room -> the same eye opens on that foe's breast, brushed there in her violet paint, wet and running: it is
// Marked -> the foes behind it draw back and shrink from it (Mark the target; every hero sheds 3 stress: the company
// breathes out).
// Anchor: her head (rig, its drawn box; the painted eye on the blindfold is the rig's own). The marked foe is placed on
// the line her face points along (from her head box's back to its front, carried on across the room) at its chest; the
// mark is brushed at its measured chest point, sized from its measured chest width. The other two stand further back
// (back: true), cowering.
// Layers: far foes (cowering) -> the marked foe -> its mark -> the Oracle's head and shoulders (close, nearest).
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_hollow_gaze', { land: [880, 200] }); P.inkDefs(C);
  const VI = { col: '#6c4c9c', dark: '#2e1a4a', lite: '#d6c2f2' };
  // her head, close: the rig at a large scale, its pelvis far below the frame, head lifted toward the foe
  const o = { at: [150, 900], scale: 2.5, hide: ['hourglass', 'robe_front'], hand: 'hand_n' }, pose = { torso: 4, head: -10, upperarm_n: 30, forearm_n: 70, hand_n: 0, upperarm_f: 30, forearm_f: 60, hand_f: 0 };
  const R = O.hero(C, pose, o), hb = R.bbox('head'), hc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  // the line her face points along: from the back of her head through the front of her face (the blindfold's height)
  const yE = hb[1] + (hb[3] - hb[1]) * 0.42, look = [hb[2] + 10, yE], dir = O.norm([1, -0.06]);
  // the far foes, smaller and dimmer, drawing back
  hy.foe(C, 'cower', { at: [980, 470], h: 340, back: true, flip: true });
  hy.foe(C, 'cower', { at: [690, 440], h: 330, back: true, flip: true });
  // the marked foe: its chest on her line of sight
  const m = hy.foe(C, 'stand', { at: [0, 0], h: 440, measure: true }), tx = 820, ty = look[1] + dir[1] * (tx - look[0]);
  const Fo = hy.foe(C, 'stand', { at: [tx - m.chest[0], ty - m.chest[1] + 40], h: 440 });
  P.ground(C, tx, 90, ty - m.chest[1] + 40, 0.5);
  // the mark: her eye brushed on its breast in violet, wet: the upper lid, the lower lid, the iris, a run from it
  const sp = O.spanAt(O.foePoly(Fo), Fo.chest[1]), w = (sp[1] - sp[0]) * 0.7, c = [(sp[0] + sp[1]) / 2, Fo.chest[1] + 10];
  O.inkStroke(C, [[c[0] - w / 2, c[1]], [c[0] - w * 0.2, c[1] - w * 0.26], [c[0] + w * 0.2, c[1] - w * 0.27], [c[0] + w / 2, c[1] - 2]], 7, Object.assign({ pool: false }, VI));
  O.inkStroke(C, [[c[0] - w / 2 + 4, c[1] + 2], [c[0] - w * 0.15, c[1] + w * 0.22], [c[0] + w * 0.22, c[1] + w * 0.2], [c[0] + w / 2 - 2, c[1] + 1]], 6, Object.assign({ pool: true }, VI));
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, [c[0] + 2, c[1] - 1], w * 0.15, 10, 0.25, 1), true)}" fill="#4a2e78" stroke="#2e1a4a" stroke-width="1.6"/><circle cx="${f(c[0] - w * 0.03)}" cy="${f(c[1] - w * 0.05)}" r="${f(w * 0.04)}" fill="#e8dcff" opacity="0.85"/>`);
  // the paint still wet: two runs from the lower lid, of different lengths, each ending in a bead
  for (const [u, L] of [[-0.18, 34], [0.12, 20]]) { const q = [c[0] + w * u, c[1] + w * 0.2]; O.bloodRun(C, [q, [q[0] + 1, q[1] + L * 0.5], [q[0] - 1, q[1] + L]], 4.4, 2.8, { fill: '#5a3c88', edge: '#2e1a4a', lite: '#b49ae0', glint: '#efe6ff' }); }
  R.put();
  C._R = R; return C.svg();
};
