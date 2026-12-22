'use strict';
// Shepherd's Shot. Reverse angle from behind the lunging foe. Chain: the foe, big in the left foreground with its back to
// us, lunges at the ally cowering in the middle distance (the Vessel, bent double, arms over his head), its arm reaching
// for him -> the Pursuivant beyond them at the right (mirrored, facing us and left) shoots over the ally's head -> the
// bolt has gone into the foe's chest: its head and a hand of shaft stand out of the foe's back toward us, blood flung
// off it; the reaching hand stops short of the ally (the ally gains Block).
// 3D: camera behind the foe; the ally a stride beyond it; him two strides beyond the ally and to the right. The bolt's
// line runs from his measured muzzle to the foe's chest point (seen from behind: the exit on its back).
// Layers: floor (fades) -> him -> ally -> foe (eyes painted out) -> its reaching arm -> bolt head out of its back, blood.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_shepherds_shot', { land: [840, 160] });
  P.inkDefs(C);
  S.floorFade(C, 420, { col: '#3e3226', op: 0.85, band: 100 });
  const Fh = 600, Fk = Fh / 600, FX = 300;
  const M = hy.foe(C, 'stand', { at: [FX, 700], h: Fh, flip: true, measure: true });
  const exit = [M.chest[0] + 20, M.chest[1] - 30];
  // him, beyond, at the right
  const s = 0.6, o = { at: [880, 340], scale: s, mirror: true, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head'), cheek = [hj[0] - 22 * s, hj[1] - 40 * s];
  const Q = A.aim(C, {}, o, { butt: cheek, deg: Math.round(Math.atan2(exit[1] - cheek[1], exit[0] - cheek[0]) * 180 / Math.PI), ua: [-180, 180, 4], fa: [-160, 40, 4], bend: [-150, 5], wrist: [-150, 150] });
  Q.R.put();
  const m = Q.B.boltTip;
  // the ally cowering between them, a little lower in the frame (nearer than him)
  const V = hy.heroProbe(C, 'vessel', { torso: 34, head: 22 }, { at: [660, 470], scale: 0.62, mirror: true }); V.draw();   // cowering, turned away from the foe
  // the foe with its back to us, its eyes painted out, then its reaching arm out toward the ally
  const F = hy.foe(C, 'stand', { at: [FX, 700], h: Fh, flip: true });
  { const DK = require('../../dyn_kit'), D = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.55); if (F.cloak) F.dress(C, { behind: true }); else C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="${D}" stroke="${C.pal[3]}" stroke-width="5" stroke-opacity="0.6"/>`); }   // solid and dark, seen from behind (no eyes)
  const vb = V.bbox('head'), reachTo = [vb[0] - 70, vb[1] + 50];   // stopped a hand short of him
  { const DK = require('../../dyn_kit'); const C0 = C.pal[1]; A.foeArm(C, [F.shoulder[0] - 8, F.shoulder[1] + 30], [(F.shoulder[0] + reachTo[0]) / 2, Math.max(F.shoulder[1], reachTo[1]) + 36], reachTo, Fk * 0.9, { hand: 'open', dark: 0.55 }); }
  // the bolt's head out of its back toward us, along the line from him (coming out toward the camera, so short)
  const u0 = [exit[0] - m[0], exit[1] - m[1]], ul = Math.hypot(...u0), u = [u0[0] / ul, u0[1] / ul];
  A.tear(C, exit, u, 30, { n: 5 });
  A.bolt(C, [exit[0] + u[0] * 70, exit[1] + u[1] * 70 + 10], [u[0], u[1] + 0.15], 160, { w: 16, keep: [0, 74], halo: 3 });
  for (const [d, dy, r] of [[40, -16, 6], [80, 0, 4.5], [110, -20, 3.6], [60, 22, 3.4]]) P.bloodDrop(C, [exit[0] + u[0] * d, exit[1] + u[1] * d + dy], r);
  // his shot's trail from the muzzle toward the foe, over the ally's head
  A.trailBack(C, [m[0] + u[0] * 200, m[1] + u[1] * 200], [-u[0], -u[1]], 180, { n: 3, spread: 6, op: 0.4 });
  A.log('pv_shepherds_shot', `d ${Q.d.toFixed(1)} m ${m.map(Math.round)} exit ${exit.map(Math.round)} vhead ${vb.map(Math.round)}`);
  return C.svg();
};
