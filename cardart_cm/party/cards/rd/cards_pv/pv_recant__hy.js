'use strict';
// Recant. Stance ACCUSE (2/2; name_the_witch was mirrored with the foe alone: this is unmirrored, three figures).
// Chain: the Pursuivant (left) raises his writ at the foe (right) -> the foe's ward, a pale skin of light on its cloak,
// peels off it in flakes that gather into ONE soft glowing ribbon -> the ribbon arcs up over the gap -> and settles as a
// thin pale mantle over the shoulders of the Bulwark standing a step ahead of him.
// 3D: the Bulwark a step ahead of him toward the foe, background clear between all three (FAULTS 4).
// Anchors: the stream from the foe's measured upper body to the Bulwark's measured shoulders; the writ hung from the
// MEASURED far fist.
// Layers: floor -> foe + its peeling skin -> Bulwark -> mantle -> stream -> him -> writ -> fist over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_recant', { land: [660, 220] });
  P.inkDefs(C);
  C.def(`<filter id="rsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter><filter id="rsoft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>`);
  S.floorFade(C, 470, { col: '#3e3226', op: 0.85, band: 90 });
  let z = 11; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const F = hy.foe(C, 'recoil', { at: [890, 604], h: 440 });
  // the ward skin on its cloak, peeling from the front edge upward: a pale glow over the cloak, curling flakes lifting
  C.raw(`<path d="${K.smooth([[F.shoulder[0] - 6, F.shoulder[1] - 40], [F.chest[0] - 40, F.chest[1] + 10], [F.chest[0] - 30, F.chest[1] + 120], [F.chest[0] + 10, F.chest[1] + 60], [F.chest[0] + 6, F.shoulder[1] - 30]], true, 0.6)}" fill="#dce8f4" opacity="0.28" filter="url(#rsoft)"/>`);
  const Bw = hy.heroProbe(C, 'bulwark', {}, { at: [470, 404], scale: 0.62 });
  const bh0 = Bw.J('head'), up = p => [p[0], p[1] - 24], bh = up(bh0), shL = up(Bw.J('upperarm_n')), shR = up(Bw.J('upperarm_f'));
  // the stream: one ribbon from the foe's upper body, up over the gap, down onto the Bulwark's shoulders; its width
  // uneven (swelling and thinning), soft, no outline, brighter at its core
  const p0 = [F.shoulder[0] - 10, F.shoulder[1] - 10], p3 = [(shL[0] + shR[0]) / 2 + 6, Math.min(shL[1], shR[1]) - 6];
  const c1 = [p0[0] - 60, p0[1] - 190], c2 = [p3[0] + 110, p3[1] - 200], B = t => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1]]; };
  const N = 40, Lf = [], Rt = [], core = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = B(t), q = B(Math.min(1, t + 0.01)), r = B(Math.max(0, t - 0.01)), d = [q[0] - r[0], q[1] - r[1]], l = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / l, d[0] / l];
    const w = (6 + 16 * Math.sin(Math.PI * t) + 5 * Math.sin(t * 17 + 1) * Math.sin(Math.PI * t)) * (t > 0.85 ? (1 - t) / 0.15 * 0.7 + 0.3 : 1);
    Lf.push([p[0] + n[0] * w, p[1] + n[1] * w]); Rt.push([p[0] - n[0] * w * 0.8, p[1] - n[1] * w * 0.8]); core.push(p); }
  const ribbon = K.smooth([...Lf, ...Rt.reverse()], true, 0.5);
  C.raw(`<path d="${ribbon}" fill="#d8e8fa" opacity="0.55" filter="url(#rsoft)"/><path d="${ribbon}" fill="#f4f8fe" opacity="0.6" filter="url(#rsoft2)"/>`);
  C.raw(`<path d="M${core.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.7" filter="url(#rsoft2)"/>`);
  // flakes lifting off the foe into the stream's start, and a few drifting along it
  for (let i = 0; i < 12; i++) { const t = i < 7 ? 0 : (i - 7) * 0.08 + 0.05, b = t === 0 ? [p0[0] - 30 + rnd() * 50, p0[1] + rnd() * 120] : B(t); AL.glassShard(C, [b[0] + (rnd() - 0.5) * 20, b[1] + (rnd() - 0.5) * 16], rnd() * 360, 6 + rnd() * 7, { tint: '#dbe8f4', dark: '#7a8ca0', glint: '#ffffff', v: i, op: 0.7 }); }
  Bw.draw();
  // the mantle settling over his shoulders: a thin pale glow lying on the pauldrons, soft-edged
  C.raw(`<path d="${K.smooth([[shL[0] - 30, shL[1] + 4], [bh[0] - 10, bh[1] + 26], [shR[0] + 32, shR[1]], [shR[0] + 30, shR[1] + 30], [bh[0], bh[1] + 54], [shL[0] - 24, shL[1] + 34]], true, 0.5)}" fill="#eef4fc" opacity="0.75" filter="url(#rsoft)"/>`);
  C.raw(`<path d="${K.smooth([[shL[0] - 20, shL[1] + 12], [bh[0] - 8, bh[1] + 36], [shR[0] + 22, shR[1] + 8]], false, 0.5)}" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.6" filter="url(#rsoft2)"/>`);
  // him, the writ raised at the foe
  const s = 0.7, o = { at: [150, 372], scale: s, hide: ['crossbow'] }, base = { head: -6 };
  const R0 = A.hero(C, base, o), hj = R0.J('head');
  const rf = A.reach(C, base, 'f', [hj[0] + 150 * s, hj[1] - 70 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, rf.pose, o); R.put();
  const ff = R.fist('f');
  A.parchment(C, [ff[0] + 2, ff[1] + 4], 66, 92, { turn: 0.8, lean: 6, sway: -10 });
  R.over(['hand_f']);
  A.log('pv_recant', `rf ${rf.d.toFixed(1)} p0 ${p0.map(Math.round)} p3 ${p3.map(Math.round)} ff ${ff.map(Math.round)}`);
  return C.svg();
};
