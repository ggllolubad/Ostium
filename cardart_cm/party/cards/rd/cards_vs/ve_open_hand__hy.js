'use strict';
// Open Hand (Vessel, core). Chain: the Vessel leans her whole weight into one blow -> her near arm straight out, the
// hand open, palm first -> the palm lands flat on the foe's breast -> the blow drives the foe back (Deal) and the
// ink of her largest course leaves her skin through the palm: pressed out wet from under it, violet-black, onto the
// foe's breast and running down its cloak (Give 1 stack of her largest course).
// Anchor: her palm (rig hand frame, solved to shoulder height ahead of her). The foe is placed so its front edge at
// breast height lies under the palm; the burst and the arcs start at the palm.
// Layers: the ground's shadow -> the blow's burst behind the foe's shoulder -> the foe (recoiling) -> the ink pressed out
// on it (clipped to it) -> her (far arm hidden behind her) -> her forearm and hand again (the palm is the nearest thing).
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG;
module.exports = () => {
  const C = hy.card('ve_open_hand', { land: [560, 250] }); P.inkDefs(C); V.defs(C);
  const hands = { n: { view: 'palm', sq: 0.9, curls: [0.04, 0.05, 0.07, 0.1], spread: 0.06, thumb: [-0.8, 0.25], cdir: 1 } };
  const o = { at: [300, 410], scale: 1.08, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f', 'upperarm_f', 'forearm_f', 'hand_f'].concat(V.HIDE_STACKS), hands };
  const base = { torso: 18, head: 4, upperarm_f: -20 };
  // her palm, straight out ahead at shoulder height, fingers up (the heel of the hand leads)
  const bn = V.reachNat(base, o, 'n', [520, 250], -60, { uv: [0.3, 0], sh: [-180, 180], el: [-180, 180], maxBend: 90 });
  const pose = bn.pose;
  const R0 = V.probe(pose, o), palm = R0.Hd('n', [0.3, 0]);
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, d: bn.d, palm }));
  P.ground(C, 560, 420, 604, 0.5);
  hy.hit(C, [palm[0] + 70, palm[1] - 10], 110, [1, -0.2]);
  // the foe, the front of its shoulder under her palm, thrown back
  const F = hy.foeAt(C, 'recoil', 'shoulder', [palm[0] + 16, palm[1] + 4], { h: 500, fit: true, feet: 606 });
  const cid = 'oh' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`);
  V.inkBlot(C, [palm[0] + 30, palm[1] + 6], 42, { clip: cid, runs: 4, runL: 130, col: V.VIOLET });
  V.light(C, [palm[0] + 20, palm[1]], 50, '#a070e0', 0.35);
  const R = V.draw(C, pose, o);
  V.draw(C, pose, o, { only: ['forearm_n', 'hand_n'] });
  if (DBG) for (const q of [palm, F.front, F.chest]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
