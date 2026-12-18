'use strict';
// Break the Circle. Wide, a little from above. Chain: the Pursuivant (at the left, his bow at his hip) kicks his far boot
// forward through the edge of a chalk ward-circle drawn on the floor (a double ring with straight chords between points
// of the inner ring, pale glowing chalk, no letters, lying on the floor in perspective) -> where his boot sweeps through
// the lines, they are broken: a gap in both rings, the chalk bursting up in a puff of dust round the boot and dragged in
// smears behind it, the glow going out along the broken lines (dimmer near the break) -> the hooded caster standing in the
// circle recoils as its ward fails (loses all Ward).
// 3D: the circle lies on the floor round the foe; its nearest-left point is where his boot strikes, measured from the
// rig's far foot (its tip) and the floor line. Layers: floor (fades) -> circle (glow, chalk lines) with the break masked
// -> foe -> dust burst and smears -> figure.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_break_the_circle', { land: [780, 300] });
  P.inkDefs(C);
  const floorY = 520; S.floorFade(C, 360, { col: '#3e3226', op: 0.88, band: 100 });
  const s = 0.7, pose = { thigh_f: -46, shin_f: 4, torso: -14, thigh_n: 12, shin_n: 4 };
  const P0 = A.hero(C, pose, { at: [0, 0], scale: s }), lowN = Math.max(...P0.pts('shin_n').map(q => q[1]));
  const o = { at: [270, floorY - lowN], scale: s };   // the standing (near) foot on the floor
  const R = A.hero(C, pose, o), toe = R.tip('shin_f');
  // the circle: centre and radii so its left edge is under the kicking boot
  const ry = 66, rx = 290, cy = floorY + 10, cx = toe[0] + rx * 0.82;
  const E = (t, k = 1) => [cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k];
  const Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  let brk = Math.PI; { let bd = 1e9; for (let t = Math.PI * 0.5; t < Math.PI * 1.5; t += 0.01) { const q = E(t), d = Math.hypot(q[0] - toe[0], q[1] - toe[1]); if (d < bd) { bd = d; brk = t; } } }   // the break: the ring's point nearest the boot
  const mk = 'bm' + C.id_(); C.def(`<mask id="${mk}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/><ellipse cx="${f(E(brk)[0] + 10)}" cy="${f(E(brk)[1])}" rx="66" ry="30" fill="#000"/></mask>`);
  const ring = (k, n = 72) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(E(i / n * Math.PI * 2, k)); return pts; };
  C.glow(cx, cy, rx * 0.9, '#cfe6ee', 0.25);
  C.raw(`<g mask="url(#${mk})">`);
  for (const k of [1, 0.86]) { C.raw(`<path d="${Dp(ring(k), false)}" stroke="#bfe0ea" stroke-width="12" fill="none" opacity="0.3"/><path d="${Dp(ring(k), false)}" stroke="#f0f6f4" stroke-width="3.6" fill="none" opacity="0.95"/>`); }
  // the game's own ward-circle: short radial ticks between the rings, three open chords that do not close into a figure,
  // a small arc and dots at points of the inner ring (no star polygon)
  for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2, a = E(t, 0.88), b = E(t, 0.98); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#e8f2f0" stroke-width="2.2" opacity="0.85"/>`); }
  for (const [t0, t1] of [[0.4, 2.1], [2.9, 4.4], [4.9, 0.9 + Math.PI * 2]]) { const a = E(t0, 0.86), b = E(t1, 0.86); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#e8f2f0" stroke-width="2.4" opacity="0.75"/>`); }
  { const pts = []; for (let i = 0; i <= 20; i++) pts.push(E(i / 20 * Math.PI * 2, 0.42)); C.raw(`<path d="${Dp(pts, false)}" stroke="#e8f2f0" stroke-width="2.2" fill="none" opacity="0.7" stroke-dasharray="40 26"/>`); }
  for (const t of [0.4, 2.1, 2.9, 4.4, 4.9, 0.9]) { const p = E(t, 0.86); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#f4faf8"/>`); }
  C.raw('</g>');
  // the broken ends: ragged chalk stubs, dimmed
  for (const d of [-0.24, 0.24]) for (const k of [1, 0.86]) { const p = E(brk + d, k); C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(18)},${f(d > 0 ? 6 : -6)}" stroke="#e8ece8" stroke-width="5" stroke-linecap="round" opacity="0.5"/>`); }
  const F = hy.foe(C, 'recoil', { at: [cx + 30, cy + 4], h: 440 });
  // the chalk dust: a burst round the boot and smears dragged on along its sweep
  const bp = E(brk); P.puffs(C, [bp[0] + 30, bp[1] - 2], 90, { col: '#f4f4f0', shade: '#a8a8a0', n: 4, w: 54, op: 1, drift: 0.6 });
  for (let i = 0; i < 4; i++) { const a = [bp[0] - 20 + i * 6, bp[1] - 2 + i * 5], b = [bp[0] + 60 + i * 10, bp[1] - 10 + i * 4]; C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#e8ece8" stroke-width="${4 - i * 0.6}" opacity="${0.6 - i * 0.1}" stroke-linecap="round"/>`); }
  for (let i = 0; i < 22; i++) { const p = [bp[0] + (C.r() - 0.1) * 130, bp[1] - 14 - C.r() * 60]; C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1.5 + C.r() * 2.5)}" fill="#f0f0ec" opacity="0.8"/>`); }
  R.put();
  A.log('pv_break_the_circle', `toe ${toe.map(Math.round)} circle ${[cx, cy].map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
