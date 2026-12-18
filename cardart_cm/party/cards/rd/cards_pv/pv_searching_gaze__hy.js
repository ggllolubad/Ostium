'use strict';
// Searching Gaze. Stance STARE (new): head and shoulders big in the right foreground, mirrored, chin up, eyes in the
// brim's shadow, arms down out of the frame, no bow.
// Chain: the Pursuivant stares the hooded caster down -> the caster shrinks back -> its ward (a curved see-through shell
// of pale light standing between them, bright along its rim) is breaking where his gaze falls on it: branching cracks
// from that point and flakes of it falling away, a hole opening -> behind him the company (Vessel, Bulwark), small and
// further back, stand upright and easy (steadied).
// 3D: the shell is part of a sphere round the caster (centre at its chest), its cap toward him; we see it side-on, the
// front arc toward him, the rim behind. The company a few strides behind him, deeper (smaller, feet higher), clear of
// his outline.
// Anchors: the caster measured (chest); the gaze point on the shell's arc at the caster's head height; the company placed
// left of his measured outline.
// Layers: floor -> company -> caster -> shell -> cracks, hole, flakes -> him.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_searching_gaze', { land: [420, 250] });
  P.inkDefs(C);
  S.floorFade(C, 430, { col: '#3e3226', op: 0.85, band: 90 });
  // the company, deeper, upright and easy
  const Vs = hy.heroProbe(C, 'vessel', {}, { at: [600, 400], scale: 0.3 }); Vs.draw();
  const Bw = hy.heroProbe(C, 'bulwark', {}, { at: [668, 400], scale: 0.3 }); Bw.draw();
  C.def(`<radialGradient id="cdk"><stop offset="0.3" stop-color="#140c08" stop-opacity="0.38"/><stop offset="1" stop-color="#140c08" stop-opacity="0"/></radialGradient>`); C.raw(`<ellipse cx="636" cy="390" rx="140" ry="150" fill="url(#cdk)"/>`);   // they stand further back, in less light
  // the caster, shrinking back
  const F = hy.foe(C, 'recoil', { at: [250, 604], h: 450, flip: true });
  // ---- the ward shell
  const cc = [F.chest[0] - 20, F.chest[1] - 30], Rd = 230, h = 50 * Math.PI / 180, arc = [];
  for (let i = 0; i <= 24; i++) { const a = -h + 2 * h * i / 24; arc.push([cc[0] + Rd * Math.cos(a), cc[1] + Rd * Math.sin(a)]); }
  const rimX = cc[0] + Rd * Math.cos(h), rimH = Rd * Math.sin(h), rim = []; for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 - Math.PI * i / 12; rim.push([rimX - Math.cos(a) * rimH * 0.28, cc[1] + Math.sin(a) * rimH]); }
  const gz = 13, gp = arc[gz];   // where his gaze lands
  // the hole: a ragged patch of the shell already gone round the gaze point
  let z = 5; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const hole = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = (i % 2 ? 22 : 38) + rnd() * 22; hole.push([gp[0] - 18 + Math.cos(a) * r * 0.55, gp[1] + Math.sin(a) * r]); }
  const sid = 'wsh' + C.id_(), mid = 'wm' + C.id_();
  C.def(`<radialGradient id="${sid}" gradientUnits="userSpaceOnUse" cx="${f(cc[0])}" cy="${f(cc[1])}" r="${Rd}"><stop offset="0.6" stop-color="#cfe0f0" stop-opacity="0.05"/><stop offset="0.95" stop-color="#e4eef8" stop-opacity="0.32"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.5"/></radialGradient>`);
  C.def(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/><path d="M${hole.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#000"/></mask>`);
  C.raw(`<g mask="url(#${mid})"><path d="M${[...arc, ...rim].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="url(#${sid})"/>`);
  C.raw(`<path d="M${rim.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#cfe0f0" stroke-width="2" fill="none" opacity="0.35"/>`);
  C.raw(`<path d="M${arc.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.75"/><path d="M${arc.map(p => f(p[0] - 9) + ',' + f(p[1])).join('L')}" stroke="#dbe8f4" stroke-width="2" fill="none" opacity="0.45"/>`);
  // branching cracks running out from the hole across the shell (clipped to the shell)
  { const cid = 'wc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="M${[...arc, ...rim].map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`); }
  for (let i = 0; i < 7; i++) { let p = [gp[0] - 10 + (rnd() - 0.5) * 30, gp[1] + (rnd() - 0.5) * 60], a = (rnd() - 0.5) * 2.6 + (i % 2 ? Math.PI / 2 : -Math.PI / 2) * 0.8; const pts = [p];
    for (let k = 0; k < 5; k++) { a += (rnd() - 0.5) * 0.9; p = [p[0] + Math.cos(a) * (16 + rnd() * 20) - 6, p[1] + Math.sin(a) * (16 + rnd() * 20)]; pts.push(p); if (rnd() < 0.35) { const b = a + (rnd() - 0.5) * 2; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(Math.cos(b) * 18)},${f(Math.sin(b) * 18)}" stroke="#ffffff" stroke-width="1.4" opacity="0.8"/>`); } }
    C.raw(`<path d="M${pts.map(q => f(q[0]) + ',' + f(q[1])).join('L')}" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.85"/>`); }
  C.raw('</g></g>');
  C.raw(`<path d="M${hole.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/>`);
  // flakes of it breaking away, falling and fading toward the floor
  for (let i = 0; i < 11; i++) { const p = [gp[0] - 10 + (rnd() - 0.2) * 70, gp[1] + 30 + rnd() * 170]; AL.glassShard(C, p, rnd() * 360, 8 + rnd() * 10, { tint: '#dbe8f4', dark: '#6a7c90', glint: '#ffffff', v: i, op: 0.75 - i * 0.04 }); }
  // ---- him: head and shoulders, chin up, arms hanging down out of the frame
  const s = 1.55, o = { at: [945, 730], scale: s, mirror: true, hide: ['crossbow'] }, base = { head: -12 };
  const R0 = A.hero(C, base, o), pv = R0.J('pelvis');
  const rn = A.reach(C, base, 'n', [pv[0] + 30, pv[1] + 10], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const rf = A.reach(C, rn.pose, 'f', [pv[0] - 30, pv[1] + 10], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, rf.pose, o); R.put();
  A.log('pv_searching_gaze', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} gp ${gp.map(Math.round)} head ${R.bbox('head').map(Math.round)} bbox ${R.bbox('torso').map(Math.round)}`);
  return C.svg();
};
