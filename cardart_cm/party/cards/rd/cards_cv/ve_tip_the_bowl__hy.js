'use strict';
// Tip the Bowl (Vessel, Cracked Seal). Chain: she flings her far arm up and forward, open hand at the top of the
// throw -> the indigo band on that forearm empties all at once: one sheet of blue leaves it, rises, turns over and
// falls -> it breaks over the foe's hood and breast in a crown, blue running down its cloak -> the emptied band has
// split across (the price landing).
// Anchor: her far hand (solved up and forward); the band's measured centre is the sheet's root; the foe is placed
// from where the sheet lands (EL.foeOn), so the sheet strikes its body.
// Layers: the foe and the blue on it -> her -> the band and its split -> the sheet -> the crown.
const K = require('../r2kit'), V = require('../parts_vs'), Y = require('../parts_ey'), EL = require('../parts_el'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_tip_the_bowl', { land: [820, 200] }); V.defs(C); Y.defs(C);
  const hands = { n: V.FIST, f: { view: 'palm', sq: 0.85, curls: [0.15, 0.12, 0.16, 0.22], spread: 0.12, thumb: [-0.6, 0.2], cdir: -1 } };
  const o = { at: [270, 430], scale: 1.25, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands };
  const base = { torso: 12, head: -6, upperarm_n: 16, forearm_n: -16 };
  const bn = V.reachNat(base, o, 'f', [540, 150], -50, { uv: [0.5, 0], sh: [-180, 0], el: [-60, 60], maxBend: 30 });
  const pose = bn.pose, R0 = V.probe(pose, o), Ej = R0.J('forearm_f'), Wn = R0.J('hand_f'), L = Math.hypot(Wn[0] - Ej[0], Wn[1] - Ej[1]);
  const bc = CV.lerp(Ej, Wn, 0.63), d0 = CV.norm([0.55, -0.85]);
  const land = [840, 215];
  const F = EL.foeOn(C, 'recoil', land, 0.22, { h: 500 });
  EL.inFoe(C, F, () => { EL.inkBlot(C, [land[0] + 24, land[1] + 40], 40, 'water', { runs: 3 }); });
  const R = V.draw(C, pose, o);
  Y.band(C, R, 'f', 'toxin', { op: 0.5, glow: 0.3 }); Y.band(C, R, 'f', 'lightning', { op: 0.5, glow: 0.3 });
  const Bd = Y.band(C, R, 'f', 'water', { op: 0, glow: 0.9 }), Hb = L * 0.24;
  const Bz = CV.blaze(C, Bd, Hb, { col: '#2a62a4', hot: '#a8d0f4', dark: '#0e2244' });
  const m = Bz.M[4];
  CV.split(C, [m[0] - Bd.u[0] * Hb * 0.6, m[1] - Bd.u[1] * Hb * 0.6], [m[0] + Bd.u[0] * Hb * 0.6, m[1] + Bd.u[1] * Hb * 0.6], { n: 5, amp: 2.5, glow: '#a8d0f4' });
  const path = EL.fallPath(bc, land, d0, 13);
  EL.sling(C, path, 34, 'water', { seed: 3, fingers: 3, twist: [0.4], tail: 0.35 });
  EL.crown(C, land, 26, 'water', [-0.7, -0.7], 2);
  CV.dbg(C, [bc, land, Wn]);
  return C.svg();
};
