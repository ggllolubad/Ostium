'use strict';
// Broadhead. Foreground crop. Chain: the Pursuivant in the foreground at the left, big and cut off by the frame (hat
// brim, cheek, cape, the bow at his cheek), just loosed -> a barbed broadhead bolt -> has struck the foe in the thigh: the
// foe has dropped to one knee a few strides off; the shaft and fletching stand out of the front of its thigh, the rear
// half of the wide head with its two swept barbs still out of the cloth at the wound; it clutches above the wound; blood
// wells round the shaft, runs along its underside and drips from it, runs down the robe and pools on the floor (Bleed).
// 3D: depth by scale (him at 1.45, the foe 420 tall a few strides off). The bow is aimed (two passes) at the hit point
// on the thigh's top front (measured on the foe's own outline), so the shaft lies on the muzzle's line.
// Layers: floor (fades) -> foe -> its clutching arm -> blood on the robe and floor -> bolt (half its head sunk) -> drips
// -> figure.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_broadhead', { land: [800, 260] });
  P.inkDefs(C);
  S.floorFade(C, 480, { col: '#3e3024', op: 0.88, band: 90 });
  const s = 1.6, o = { at: [40, 905], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head'), cheek = [hj[0] + 22 * s, hj[1] - 40 * s];
  // the foe still on its feet but buckling: a pose of this card's own (bent forward, the front of the robe pushed out
  // where the hit leg gives, as the stock 'pulled' stagger), added to the foe poses in memory only
  hy.FOE_POSES.pv_buckle = { lean: 12, head: 14, stagger: true };
  const Fh = 520, Fk = Fh / 600, F = hy.foe(C, 'pv_buckle', { at: [980, 612], h: Fh });
  // the hit: mid-thigh on the robe's front, 0.27 of its height above the floor (well clear of the ground)
  const ol = F.outline, yH = 612 - 0.27 * Fh * 0.98, fr = ol.slice(0, 5).slice().sort((a, b) => a[1] - b[1]);
  let hx = fr[fr.length - 1][0]; for (let i = 0; i < fr.length - 1; i++) if (yH >= fr[i][1] && yH <= fr[i + 1][1]) hx = fr[i][0] + (fr[i + 1][0] - fr[i][0]) * (yH - fr[i][1]) / (fr[i + 1][1] - fr[i][1]);
  const hit = [hx + 16, yH], hitIn = [hit[0] + 8, hit[1] + 2];   // on the robe, just inside its front edge
  const aimAt = deg => A.aim(C, {}, o, { butt: cheek, deg, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] });
  const Q = aimAt(Math.round(Math.atan2(hitIn[1] - cheek[1], hitIn[0] - cheek[0]) * 180 / Math.PI));   // the tiller on the line from his cheek to the hit
  const B = Q.B, u0 = [hitIn[0] - B.boltTip[0], hitIn[1] - B.boltTip[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  // its hand clutching the thigh above the wound
  { const sh = [F.shoulder[0] + 4 * Fk, F.shoulder[1] + 24 * Fk], wr = [hit[0] + 34 * Fk, hit[1] - 50 * Fk], el = [sh[0] - 16 * Fk, (sh[1] + wr[1]) / 2 + 6];
    A.foeArm(C, sh, el, wr, Fk, { hand: 'fist' }); }
  // blood: welling round the wound, a run down the robe from it, a pool spreading on the floor under the knee
  P.blood(C, [hit[0] + 4, hit[1] + 6], 13, { runs: 3, run: 96, fleck: 2 });
  { const pc = [hit[0] + 20, 606]; C.raw(`<ellipse cx="${f(pc[0])}" cy="${f(pc[1])}" rx="44" ry="7" fill="#3a0806" stroke="${INK}" stroke-width="2"/><ellipse cx="${f(pc[0] - 4)}" cy="${f(pc[1] - 1)}" rx="32" ry="4" fill="#6a1410"/><ellipse cx="${f(pc[0] + 14)}" cy="${f(pc[1] - 3)}" rx="14" ry="2" fill="#e8a0a0" opacity="0.7"/>`); }
  // the bolt: the front part of its broad head sunk in the thigh, the rear half and the barbs outside
  const L = 1.6 * 101.28 * s * 0.66, w = 11, Hd = L * 0.24, tip = [hit[0] + u[0] * Hd * 0.45, hit[1] + u[1] * Hd * 0.45];
  A.bolt(C, tip, u, L, { head: 'broad', w, keep: [Hd * 0.45, L + 6], halo: 3, vane: '#e2d4ae' });
  // blood along the shaft's underside and dripping off it
  { const nn = [-u[1], u[0]], a = [hit[0] - u[0] * 8 + nn[0] * 6, hit[1] - u[1] * 8 + nn[1] * 6], b = [hit[0] - u[0] * 48 + nn[0] * 6, hit[1] - u[1] * 48 + nn[1] * 6];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#4a0806" stroke-width="5" stroke-linecap="round"/><path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#8a1a14" stroke-width="2.6" stroke-linecap="round"/>`);
    P.bloodDrop(C, [b[0] - 2, b[1] + 12], 4.5); P.bloodDrop(C, [b[0] + 6, b[1] + 40], 3.5); P.bloodDrop(C, [A.lerp2(a, b, 0.5)[0], A.lerp2(a, b, 0.5)[1] + 22], 3); }
  A.trailBack(C, [tip[0] - u[0] * (L + 20), tip[1] - u[1] * (L + 20)], u, 140, { n: 4, spread: 9, op: 0.45 });
  Q.R.put();
  A.log('pv_broadhead', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} slide ${Q.slide} hit ${hit.map(Math.round)} tip ${B.boltTip.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};
