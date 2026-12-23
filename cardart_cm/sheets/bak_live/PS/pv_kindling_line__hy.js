'use strict';
// Kindling Line. Stance FLOOR (2/2; nailing_shot was a floor camera side-on with him tiny far left): a floor-level
// camera looking DIAGONALLY along the line of foes; him tiny at its far end, bow just loosed toward us.
// Chain: far down the line the Pursuivant has loosed -> the burning bolt has flown low through all four foes and is
// passing out past the lower left -> behind it a continuous line of fire runs along the floor from him to us, under
// every foe -> each foe's hem catches where the fire runs beneath it (tongues climbing the hem), the nearest one huge,
// lit from below by it.
// 3D: a real floor projection: camera 0.5 m up, horizon y 300; a floor point (X, Z) lands at x = 560 + 600 X / Z,
// y = 300 + 300 / Z. The line X = -1.2 + 0.25 Z; foes 1.7 m tall at Z 2.2, 3.6, 5.6, 8.5 (their sizes from the same
// projection); him at Z 12. Flames sized by depth.
// Layers: floor (+ fade) -> fire glow strip -> far to near: foe, its hem flames -> him (far) -> fire line in front of
// each foe -> bolt + trail.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_kindling_line', { land: [600, 360] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  P.inkDefs(C);
  let z = 57; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const pr = (X, Z) => [560 + 600 * X / Z, 300 + 300 / Z], LX = Z => -1.6 + 0.6 * Z, L = Z => pr(LX(Z), Z);
  // ---- the floor: flagstones in perspective, fading to the horizon
  const mk = S.floorFade(C, 300, { col: '#2e241c', op: 0.92, band: 50 });
  C.raw(`<g mask="url(#${mk})">`);
  for (let i = -8; i <= 10; i++) { const a = pr(i * 0.6, 1), b = pr(i * 0.6, 40); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#14100c" stroke-width="2" opacity="0.25"/>`); }
  for (const Z of [1.3, 1.8, 2.5, 3.4, 4.6, 6.2, 8.5, 12]) { const y = 300 + 300 / Z; C.raw(`<path d="M0,${f(y)}L1120,${f(y)}" stroke="#14100c" stroke-width="${f(Math.max(1, 3 / Z * 1.5))}" opacity="0.25"/>`); }
  C.raw('</g>');
  // the line on the floor as screen points (its feet), depth from each point's height: Z = 300 / (y - 300)
  const LP = A.curve([[-20, 530], [380, 440], [665, 388], [770, 356], [830, 336], [870, 325]], 120), Zof = y => 300 / Math.max(2, y - 300);
  C.raw(`<path d="M${LP.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#ff9a40" stroke-width="90" fill="none" opacity="0.22" filter="url(#soft2)" stroke-linecap="round"/>`);
  const flames = (x0, x1) => { for (let i = LP.length - 1; i >= 0; i -= 1) { const q = LP[i]; if (q[0] < x0 || q[0] > x1) continue; const k = 1 / Zof(q[1]); if (i % Math.max(1, Math.round(4 * k)) !== 0) continue;
    AL.fireO(C, [q[0] + (rnd() - 0.5) * 8 * k, q[1] + 2], Math.max(5, 110 * k), Math.max(8, 200 * k * (0.7 + rnd() * 0.5)), { n: 2, smoke: 0, embers: 0 }); } };
  // ---- far to near: him, then each foe with the fire before it
  const FP = [[830, 336], [770, 356], [665, 388], [380, 440]];
  { const q0 = [870, 325], q = [978, 330], hgt = 600 * 1.7 / Zof(q0[1]) * 1.35, sc = hgt / 695;   // 2026-12-22: he stands clear of the line, to its right
    flames(820, 900);
    const R = A.hero(C, {}, { at: [q[0], q[1] - 304 * sc], scale: sc, mirror: true, bow: 'loosed' }); R.put(); }
  // each its own way (near arm F, far arm B, in the foe's frame)
  Object.assign(hy.FOE_POSES, { pv_k0: { ...hy.FOE_POSES.stand, F: [[-100, -330], [-120, -236]], B: [[104, -380], [140, -480]] }, pv_k1: { ...hy.FOE_POSES.recoil, F: [[-128, -388], [-176, -470]], B: [[100, -330], [60, -250]] }, pv_k2: { ...hy.FOE_POSES.stand, F: [[-108, -340], [-62, -440]] }, pv_k3: { ...hy.FOE_POSES.recoil, F: [[-134, -346], [-166, -440]], B: [[120, -352], [166, -262]] } });
  let prev = 820;
  for (const [i, q] of FP.entries()) {
    flames(q[0] + 8, prev); prev = q[0] + 8;
    const Z = Zof(q[1]), h = 600 * 1.7 / Z * (i === 3 ? 0.84 : 1);
    const F = A.darkFoe(C, ['pv_k0', 'pv_k1', 'pv_k2', 'pv_k3'][i], { at: q, h }, { rim: '#ffb060', op: 0.65 });
    // lit from below by the fire: a warm glow up the front of the robe, folds catching it
    { const cid = 'kc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`);
      C.raw(`<g clip-path="url(#${cid})"><ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(h * 0.28)}" ry="${f(h * 0.45)}" fill="#ff8a30" opacity="0.3" filter="url(#soft2)"/>`);
      if (!C.foe2) for (const dx of [0.06]) C.raw(`<path d="M${f(q[0] + dx * h)},${f(q[1])}Q${f(q[0] + dx * h * 0.8)},${f(q[1] - h * 0.3)} ${f(q[0] + dx * h * 0.5)},${f(q[1] - h * 0.62)}" stroke="#000" stroke-width="${f(Math.max(2, h * 0.02))}" fill="none" opacity="0.4"/><path d="M${f(q[0] + dx * h + h * 0.015)},${f(q[1])}Q${f(q[0] + dx * h * 0.8 + h * 0.015)},${f(q[1] - h * 0.3)} ${f(q[0] + dx * h * 0.5 + h * 0.012)},${f(q[1] - h * 0.6)}" stroke="#ffb060" stroke-width="${f(Math.max(1, h * 0.006))}" fill="none" opacity="0.4"/>`);
      C.raw('</g>'); }
    // its hem catching: tongues climbing it
    for (let k = 0; k < 4; k++) AL.fireO(C, [q[0] + (k - 1.5) * h * 0.07, q[1] - 2], h * 0.07, h * (0.14 + rnd() * 0.08), { n: 2, smoke: 0, embers: k === 1 ? 1 : 0 });
  }
  flames(-40, prev);
  // ---- the bolt flying out past the lower left, its tow still burning, a trail of fire behind it
  { const tip = [170, 430], u = (() => { const d = [-0.94, 0.34]; const l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })();   // in the air, coming at us
    FX(C, tip, u); }
  return C.svg();
  function FX(C, tip, u) { const FXc = require('../fx_common'); FXc.flameJet(C, [tip[0] - u[0] * 70, tip[1] - u[1] * 70], [tip[0] - u[0] * 220, tip[1] - u[1] * 220], { w: 30, n: 2 });
    A.bolt(C, tip, u, 150, { head: 'iron', w: 11, halo: 1 }); }
};
