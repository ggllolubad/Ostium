'use strict';
// Blood Pact (bloodletting; new picture HX2, 2026-12-22). The hollow under an old tree, the moon in the mist outside. A crossbow bolt stands broken off in her upper arm from the fight; she leans over her scrying basin -> the blood runs from that wound down her arm, over the back of her hand and off the fingers into the bowl -> it climbs the parchment that stands half in it -> two pale eyes look up out of the blood: the other side has come to sign.
// She makes no wound and holds no blade. Anchor: her near hand over the pool. Layers: den -> her far arm, her -> basin -> eyes, contract -> bare arm, wound, blood.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), L6 = require('../parts_hx6'), E6 = require('../parts_el6'), Z = require('../parts_hxt'), PV = require('../parts_pv'), N = require('../parts_hxu'), HZ = require('../parts_hxz'), { hy } = K;
module.exports = () => {
  const C = hy.card('bloodletting', { land: [660, 420] }), lit = '#b8d0e0', sk = J.SK || '#b8967a'; N.rootDen(C);
  const s = 1.62, o = { at: [226, 500], scale: s, hide: ['pin', 'poppet', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 22, head: 6 }, o, {});
  const cx = 676, cy = 446, W = 176, sh = R.J('upperarm_n'), el = [sh[0] + 36, sh[1] + 130], wr = [cx - 158, cy - 40], arm = Z.bareArm(C, R, s, sh, el, wr, { sleeve: 0, seed: 9, end: 9.5 }), q = arm.at;
  // far arm behind her: to the far side of the rim
  const fw = [cx - 44, cy - 172]; HZ.farUnder(C, R, { dx: -6, dy: 4, rim: lit }, () => HZ.bentArm(C, [sh[0] + 104, sh[1] + 10], [sh[0] + 196, sh[1] + 88], fw, 1.4, { cuff: 0.34, cords: true }));
  const b = N.stoneBasin(C, [cx, cy], W, 594);
  N.eyesBelow(C, [cx - 6, cy + 24], 1);
  { const id = 'ps' + C.id_(); C.def(`<clipPath id="${id}"><path d="M0,0H1120V${cy - 14}Q${cx + 40},${cy + 4} 0,${cy - 14}Z"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); N.pactSheet(C, [[cx - 26, cy - 162], [cx + 90, cy - 168], [cx + 98, cy + 8], [cx - 16, cy + 2]]); C.raw('</g>'); C.raw(`<path d="M${cx - 30},${cy - 3}Q${cx + 40},${cy + 6} ${cx + 108},${cy - 4}" stroke="#3c0503" stroke-width="7" fill="none" opacity="0.55" filter="url(#soft1)"/><path d="M${cx - 40},${cy + 1}Q${cx - 6},${cy + 7} ${cx + 22},${cy + 8}M${cx + 60},${cy + 8}Q${cx + 96},${cy + 5} ${cx + 118},${cy}" stroke="#e8685a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.7"/>`); }
  J.plain(C, () => E6.hand6(C, fw, 4, 0.5, { fade: true, sk, light: 0, side: 1, fg: { thumb: { d: -24, b: [16] }, index: { d: 10, b: [34, 30] }, middle: { d: 16, b: [36, 30] }, ring: { d: 24, b: [36, 28] }, little: { d: 34, b: [32, 26] } } }).draw());
  J.litClean(C, { draw: () => arm.put() }, { dx: -2, dy: 3, rim: '#6c5a4c' });
  require('../parts_hxz').underShawl(C, R, [[sh[0] - 62, sh[1] + 34], [sh[0] - 48, sh[1] + 58], [sh[0] - 14, sh[1] + 66], [sh[0] + 26, sh[1] + 56], [sh[0] + 52, sh[1] + 34], [sh[0] + 62, sh[1] + 4]], arm, s, { dx: -6, dy: 4, rim: lit }, { into: [-0.26, -0.96], ext: 0, deep: 43, top: [0.3, 0.9], both: 1.15 });
  N.armMend(C, q, { col: '#b89c80', o: -0.9, R: 14 });
  let h; J.plain(C, () => { h = E6.hand6(C, wr, 17, 0.62, { fade: true, sk: '#b89c80', light: 0, side: 1, fg: { thumb: { d: -26, b: [14] }, index: { d: -2, b: [26, 26] }, middle: { d: 6, b: [28, 28] }, ring: { d: 14, b: [30, 28] }, little: { d: 24, b: [28, 26] } } }); h.draw(); });
  // the wound: ragged, torn at the shoulder, the bolt that made it broken off in it; its blood finds its own way down over the back of the hand and in
  const w0 = q(0.7, -0.05); HZ.gash(C, w0, 27, 15, 60, [], { seed: 6, drops: 0 }); HZ.boltStub(C, [w0[0] + 2, w0[1] + 1], 196, 92, 1.5);
  N.unevenRun(C, [q(0.76, 0.2), q(0.82, 0.44), q(0.9, 0.34), q(0.96, 0.66), q(1.02, 0.8), q(1.1, 0.72)], [[0, 7], [0.3, 5], [0.7, 8.6], [1, 4]], 3);
  N.unevenRun(C, [q(0.78, -0.3), q(0.85, -0.12), q(0.92, -0.3), q(0.98, -0.1), q(1.06, 0.3)], [[0, 5], [0.5, 3.4], [0.8, 5.4], [1, 2.4]], 5);
  N.unevenRun(C, [q(1.05, 0.5), q(1.2, 0.36), q(1.4, 0.62), q(1.62, 0.3), q(1.84, 0.42), h.P(-4, 6), h.P(26, 14)], [[0, 3], [0.2, 7.4], [0.45, 3.4], [0.7, 6.4], [1, 5]], 7);
  N.unevenRun(C, [h.P(18, 12), h.P(50, 2), h.P(84, 0), h.P(112, -8), h.P(140, -2), h.P(160, 12), h.tips[2]], [[0, 5], [0.4, 6.6], [1, 5]], 8);
  N.unevenRun(C, [h.P(30, 14), h.P(62, 24), h.P(96, 20), h.P(124, 26), h.P(142, 42), h.tips[3]], [[0, 3], [0.5, 5], [1, 4]], 9);
  { const b1 = q(1.0, 0.94); Z.trickle(C, [[b1[0], b1[1] - 3], [b1[0] + 1, b1[1] + 9], [b1[0] - 1, b1[1] + 22]], 6, 50, { bead: true }); H.bloodDrop(C, [b1[0], b1[1] + 52], 4); }
  for (const i of [2, 3]) { const t = h.tips[i]; Z.trickle(C, [[t[0], t[1] - 4], [t[0] + 1, t[1] + 8], [t[0], t[1] + 17]], 5.4, 20 + i, { bead: true }); }
  PV.flipCard(C); return C.svg();
};
