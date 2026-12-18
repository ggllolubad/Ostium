'use strict';
// Wet the Kindling. Stance SLOSH (new): mirrored, leaning forward, a coopered bucket mid-heave: far fist on its bail,
// near fist under its base pushing it up and over, the bucket tipped toward the foes; bow hidden. Reversed, medium-wide.
// Chain: the Pursuivant (right) heaves a bucket of holy water -> the water leaves its lip as one sheet that thickens and
// tears into tongues and drops as it flies left -> it crashes over the first two hooded foes of a line standing in
// heaped smouldering straw (their hoods and shoulders drenched, runs down their cloaks) -> where it lands the straw
// goes dark and wet and white steam bursts up; the third, further foe still smoulders, embers in its straw.
// 3D: the line recedes to the left (feet higher, sizes dropping); the bucket's axis from base (his near fist) to mouth
// points up-left at the foes; staves run along it, two iron hoops round it.
// Anchors: the bucket from the MEASURED fists; the sheet from its lip; drench at measured foe crowns.
// Layers: floor -> straw + foes (far to near) -> steam -> water sheet -> him -> bucket -> fists over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_wet_the_kindling', { land: [520, 260] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 81; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const HW = { body: '#9ec4dc', core: '#ffffff', shade: '#3a6a8a', foam: '#e4f0f8' };
  // ---- him (measured first)
  const s = 0.74, o = { at: [900, 392], scale: s, mirror: true, hide: ['crossbow'], skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 16, head: 8, thigh_n: -24, shin_n: 14, thigh_f: 10 };
  const rf = A.reach(C, base, 'f', [900 - 175 * s, 392 - 175 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const rn = A.reach(C, rf.pose, 'n', [900 - 120 * s, 392 - 70 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, rn.pose, o), ff = R.fist('f'), fn = R.fist('n');
  // the bucket's axis: base at the near fist, mouth up-left toward the foes
  const bs = [fn[0] - 6, fn[1] - 8], ax = (() => { const d = [-0.78, -0.62], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })(), nx = [-ax[1], ax[0]], BL = 104;
  const mo = [bs[0] + ax[0] * BL, bs[1] + ax[1] * BL];
  // ---- the line of foes in their straw, far to near
  const FD = [[290, 520, 300, false], [450, 548, 360, true], [620, 584, 420, true]], Fs = [];
  for (const [x, y, h, wet] of FD) { A.strawHeap(C, [x, y + 6], h * 0.85, h * 0.16, { burning: true, wet, seed: x }); const F = A.darkFoe(C, 'recoil', { at: [x, y], h, flip: true }); Fs.push(F);
    A.strawHeap(C, [x + h * 0.1, y + 10], h * 0.4, h * 0.06, { burning: true, wet, seed: x + 3, n: 30 });
    if (!wet) S.smoke(C, [[x - 10, y - 20], [x - 20, y - 80], [x - 6, y - 140]], 20, { op: 0.4 }); }
  // drenched: hoods and shoulders of the near two
  AL.drench(C, Fs[2], [Fs[2].top[0] - 6, Fs[2].top[1] + 10], 90, { col: HW, runs: 5, drips: 3, film: 0.12, wide: 0.7 }); AL.foeEyes(C, Fs[2]);
  AL.drench(C, Fs[1], [Fs[1].top[0] - 4, Fs[1].top[1] + 8], 70, { col: HW, runs: 4, drips: 2, film: 0.12, wide: 0.7 }); AL.foeEyes(C, Fs[1]);
  // steam bursting off the wet straw
  for (const [x, y, H] of [[570, 584, 90], [680, 588, 70], [410, 548, 70], [500, 552, 60]]) P.puffs(C, [x, y], H, { col: '#f2f4f6', shade: '#9aa4ae', n: 5, w: 26, op: 0.7, drift: -0.2 });
  // ---- him
  R.put();
  // ---- the bucket: a tapered coopered tub along ax (wider at the mouth), staves along it, two iron hoops round it,
  // a dark inside showing at the mouth's lower lip, the bail looping from its ears to his far fist
  const ell = (c, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [c[0] + nx[0] * Math.cos(t) * rx + ax[0] * Math.sin(t) * ry, c[1] + nx[1] * Math.cos(t) * rx + ax[1] * Math.sin(t) * ry]; });
  const rB = 36, rM = 46, sq = 0.34;
  const side = [...ell(bs, rB, rB * sq, 0, Math.PI, 12), ...ell(mo, rM, rM * sq, Math.PI, 0, 12)];
  const gid = 'bk' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(bs[0] + nx[0] * 50)}" y1="${f(bs[1] + nx[1] * 50)}" x2="${f(bs[0] - nx[0] * 50)}" y2="${f(bs[1] - nx[1] * 50)}"><stop offset="0" stop-color="#c89a62"/><stop offset="0.5" stop-color="#8a6440"/><stop offset="1" stop-color="#3a2614"/></linearGradient>`);
  C.raw(`<path d="${Dp(side)}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`);
  for (let i = 1; i < 6; i++) { const t = -1 + 2 * i / 6; const a = [bs[0] + nx[0] * rB * t, bs[1] + nx[1] * rB * t], b = [mo[0] + nx[0] * rM * t, mo[1] + nx[1] * rM * t]; const lift = Math.sqrt(1 - t * t) * 0.34; C.raw(`<path d="M${f(a[0] - ax[0] * rB * lift)},${f(a[1] - ax[1] * rB * lift)}L${f(b[0] - ax[0] * rM * lift)},${f(b[1] - ax[1] * rM * lift)}" stroke="#2a1a0c" stroke-width="1.6" opacity="0.7"/>`); }
  for (const t of [0.22, 0.8]) { const c = [bs[0] + ax[0] * BL * t, bs[1] + ax[1] * BL * t], rr = rB + (rM - rB) * t, arc = ell(c, rr + 2, (rr + 2) * sq, 0, Math.PI, 14);
    C.raw(`<path d="${Dp(arc, false)}" stroke="${INK}" stroke-width="9" fill="none"/><path d="${Dp(arc, false)}" stroke="#5a5e64" stroke-width="6" fill="none"/><path d="${Dp(arc.slice(2, 10), false)}" stroke="#c8ced4" stroke-width="1.6" fill="none" transform="translate(${f(-ax[0] * 2)},${f(-ax[1] * 2)})"/>`);
    for (const k of [3, 11]) A.rivet(C, arc[k], 3, '#6a6e74'); }
  { const rim = ell(mo, rM, rM * sq); C.raw(`<path d="${Dp(rim)}" fill="#1a1008" stroke="${INK}" stroke-width="2.6"/><path d="${Dp(ell(mo, rM - 6, (rM - 6) * sq, 0.3, Math.PI - 0.3, 10), false)}" stroke="#bcd8ea" stroke-width="5" fill="none" opacity="0.8"/>`); }
  { const e0 = [mo[0] + nx[0] * rM - ax[0] * 10, mo[1] + nx[1] * rM - ax[1] * 10], e1 = [mo[0] - nx[0] * rM - ax[0] * 10, mo[1] - nx[1] * rM - ax[1] * 10];
    const bail = A.curve([e0, [ff[0] - 20, ff[1] - 26], [ff[0] + 6, ff[1] - 4], e1], 20); C.raw(`<path d="${Dp(bail, false)}" stroke="${INK}" stroke-width="6" fill="none"/><path d="${Dp(bail, false)}" stroke="#7a7e84" stroke-width="3" fill="none"/>`); }
  R.over(['hand_f']); R.over(['hand_n']);
  // ---- the water (pv water standard): a breaking translucent sheet from the bucket's lip, tearing into ropes, round
  // drops, spray and blobs over the near two foes; its start sits on the lip (drawn after the bucket)
  { const lip = [mo[0] - nx[0] * 10 + ax[0] * 4, mo[1] - nx[1] * 10 + ax[1] * 4];
    A.waterSheet(C, [lip, [lip[0] - 50, lip[1] - 44], [610, 190], [520, 220], [470, 290], [440, 380]], 74, { tear: 0.36, ropes: 6, fan: 2.4, seed: 6, spray: 40, blobs: 6, op: 0.9, ropeLen: [0.02, 0.06] }); }
  for (const F of Fs.slice(1)) for (let i = 0; i < 6; i++) A.waterDrop(C, [F.top[0] - 30 + rnd() * 60, F.top[1] + 10 + rnd() * 120], 2.4 + rnd() * 2.4, [0, 1]);
  A.splashSmall(C, [690, 590], 1.6, { seed: 3 }); A.splashSmall(C, [520, 560], 1.2, { seed: 4 });

  A.log('pv_wet_the_kindling', `rf ${rf.d.toFixed(1)} rn ${rn.d.toFixed(1)} ff ${ff.map(Math.round)} fn ${fn.map(Math.round)} mo ${mo.map(Math.round)}`);
  return C.svg();
};
