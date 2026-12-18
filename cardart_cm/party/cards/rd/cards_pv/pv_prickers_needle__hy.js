'use strict';
// Pricker's Needle. Stance PIN (new: both arms forward and down onto a held limb). Mirrored, medium.
// Chain: the Pursuivant (right) holds a struggling foe's outstretched forearm by the wrist with his far fist -> his near
// fist drives a long pricker's needle (a thin steel spike from a turned bone handle) down into the forearm -> pale
// ward-light bleeds out of the wound: flakes of it lifting off and a short soft wisp -> the foe pulls away, leaning off,
// its other arm flung up and back.
// Anchors: the foe's arm via foeArm through its measured shoulder; his far fist reached onto the arm's wrist; the wound
// a point on the measured forearm; his near fist reached above it, the needle from the MEASURED fist to the wound.
// Layers: floor -> foe + flung arm -> held arm -> him -> needle + handle -> fists over -> light.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_prickers_needle', { land: [520, 300] });
  P.inkDefs(C);
  C.def(`<filter id="nsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>`);
  S.floorFade(C, 470, { col: '#3e3226', op: 0.85, band: 90 });
  hy.FOE_POSES.pv_pull = { lean: -24, head: -24, stagger: true };
  const F = hy.foe(C, 'pv_pull', { at: [300, 604], h: 470, flip: true }), k = 470 / 600;
  // its other arm flung up and back as it pulls away
  A.foeArm(C, [F.shoulder[0] - 70, F.shoulder[1] + 4], [F.shoulder[0] - 130, F.shoulder[1] - 60], [F.shoulder[0] - 150, F.shoulder[1] - 140], k, { hand: 'open', back: true });
  const arm = A.foeArm(C, F.shoulder, [F.shoulder[0] + 96, F.shoulder[1] + 50], [F.shoulder[0] + 206, F.shoulder[1] + 54], k, { hand: 'open' });
  const s = 0.82, o = { at: [700, 360], scale: s, mirror: true, hide: ['crossbow'] }, base = { torso: 16, head: 14 };
  const wound = arm.at(0.5);
  const rf = A.reach(C, base, 'f', arm.at(0.95), o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const rn = A.reach(C, rf.pose, 'n', [wound[0] + 30, wound[1] - 74], o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rn.pose, o); R.put();
  // the needle from his fist down into the wound; the handle above his fist
  const nf = R.fist('n'), d = [wound[0] - nf[0], wound[1] - nf[1]], l = Math.hypot(d[0], d[1]), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]];
  C.raw(`<path d="M${f(nf[0] + n[0] * 3.5)},${f(nf[1] + n[1] * 3.5)}L${f(wound[0] + u[0] * 6)},${f(wound[1] + u[1] * 6)}L${f(nf[0] - n[0] * 3.5)},${f(nf[1] - n[1] * 3.5)}Z" fill="#8a9096" stroke="${INK}" stroke-width="2"/><path d="M${f(nf[0] - n[0] * 1.5)},${f(nf[1] - n[1] * 1.5)}L${f(wound[0] - n[0] * 0.5)},${f(wound[1] - n[1] * 0.5)}" stroke="#f0f4f6" stroke-width="1.6"/>`);
  AL.tube(C, [[nf[0] - u[0] * 8, nf[1] - u[1] * 8], [nf[0] - u[0] * 40, nf[1] - u[1] * 40], [nf[0] - u[0] * 58, nf[1] - u[1] * 58]], 16, 13, { col: '#e4d8bc', dark: '#7a6a50', lite: '#fffaf0', spec: '#ffffff', lx: 1, w: 2.4 });
  R.over(['hand_n']); R.over(['hand_f']);
  // the ward-light bleeding out of the wound: a short soft wisp curling up, flakes lifting off
  let z = 3; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  C.raw(`<path d="${K.smooth([[wound[0] - 4, wound[1] - 4], [wound[0] - 22, wound[1] - 40], [wound[0] - 6, wound[1] - 72], [wound[0] - 30, wound[1] - 104]], false, 0.5)}" stroke="#e4eef8" stroke-width="16" fill="none" opacity="0.5" stroke-linecap="round" filter="url(#nsoft)"/>`);
  C.raw(`<circle cx="${f(wound[0])}" cy="${f(wound[1])}" r="16" fill="#f0f6fc" opacity="0.55" filter="url(#nsoft)"/>`);
  for (let i = 0; i < 9; i++) { const p = [wound[0] - 40 + rnd() * 60, wound[1] - 10 - rnd() * 110]; AL.glassShard(C, p, rnd() * 360, 5 + rnd() * 7, { tint: '#dbe8f4', dark: '#7a8ca0', glint: '#ffffff', v: i, op: 0.75 }); }
  A.log('pv_prickers_needle', `rf ${rf.d.toFixed(1)} rn ${rn.d.toFixed(1)} nf ${nf.map(Math.round)} wound ${wound.map(Math.round)}`);
  return C.svg();
};
