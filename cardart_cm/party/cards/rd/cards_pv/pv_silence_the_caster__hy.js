'use strict';
// Silence the Caster (repair 2026-12-21). Under a vault, by the violet light of its own spell: he has come up behind the caster and shut an iron
// bridle on its head -> one fist on the hasp at the back, the other hauling the strap over the crown -> the band lies across the dark where its
// mouth is -> and the spell between its hands, with no word to feed it, breaks up and goes out in smoke.
// 3D: both face right, he a step behind; the bridle is laid on the hood in the hood's own frame (H).
// Layers: crypt -> him -> caster -> bridle, lock -> his fists -> spell, smoke.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_silence_the_caster', { land: [860, 380] }), s = 1.06, r = A.rng11(5), sp = [884, 404], lit = '#d8b8ff', o = { at: [408, 506], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: 14, head: 10 };
  A.crypt(C, { L: [900, 360], R: 720, far: [60, 330, 600, 870, 1140], lit: '#a07cd8', stone: '#2a2834', dark: '#08070c', fy: 520 });
  A.halo(C, [700, 330], 430, 0.85, '#9a78d0'); A.halo(C, [640, 520], 330, 0.7, '#8a6cc0');
  const F = { spine: [[640, 730], [632, 610], [630, 510], [640, 420], [652, 372]], k: 1.1, face: 1, head: -4, L: sp, lit, eyes: 'wide', seed: 14, glow: 0.26, rimW: 4, far: { el: [800, 500], wr: [906, 474], hand: 'open', sh: [690, 444] }, near: { el: [748, 556], wr: [838, 512], hand: 'open', sh: [668, 462] } }, H = A.cloakAt(C, F).H;
  const gN = H(-72, -14), gF = H(-40, -166), op = Object.assign({ bend: [-150, 0] }, o), Qf = A.reach(C, base, 'f', gF, op), Qn = A.reach(C, Qf.pose, 'n', gN, op), R = A.hero(C, Qn.pose, o);
  A.log('pv_silence_the_caster', `f ${Qf.d.toFixed(1)} n ${Qn.d.toFixed(1)} gF ${gF.map(Math.round)} gN ${gN.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  R.put(); A.cloak(C, F);
  // the bridle: a band round the head at the mouth, one round the brow, a strap up between the eyes and over the crown,
  // another over the ear, a hinged gag-plate in the mouth
  const iron = { base: '#8c949c', dark: '#2a2e34', lite: '#cdd4da', edge: '#ffffff' }, band = q => A.curve(q.map(p => H(...p)), 24); C.raw('<g filter="url(#fig)">');
  A.fbar(C, band([[-30, 4], [-42, -50], [-44, -110], [-34, -172]]), 12, { pal: iron, t: 3, ink: 4 });
  A.fbar(C, band([[-75, -98], [-46, -88], [-6, -92], [28, -102], [52, -104]]), 12, { pal: iron, t: 4, ink: 4 });
  A.fbar(C, band([[34, -20], [34, -66], [29, -112], [8, -150], [-42, -178]]), 13, { pal: iron, t: 4, ink: 4 });
  A.fbar(C, band([[-70, -8], [-44, 4], [-8, 5], [30, -4], [54, -18], [66, -32]]), 17, { pal: iron, t: 5, ink: 4, dents: 4, seed: 4 });
  C.cel(K.smooth([H(14, -28), H(52, -34), H(56, -8), H(36, 8), H(16, 2)], true, 0.35), '#79828a', { w: 4.4, tone: 0.25, hatch: 0 }); C.raw(`<path d="M${H(18, -24).map(f)}L${H(48, -29).map(f)}" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`); for (const q of [[23, -14], [46, -18], [34, -4], [30, -106], [-44, -90], [-32, 5]]) A.rivet(C, H(...q), 5, '#dfe6ea'); C.raw('</g>');
  { const p = H(-66, 24); C.raw('<g filter="url(#fig)">'); C.raw(`<path d="M${f(p[0] - 10)},${f(p[1])}v-18a10,10 0 0 1 20,0v18" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${f(p[0] - 10)},${f(p[1])}v-18a10,10 0 0 1 20,0v18" stroke="#c8d0d6" stroke-width="6" fill="none"/>`); C.cel(K.smooth([[p[0] - 21, p[1]], [p[0] + 21, p[1]], [p[0] + 19, p[1] + 32], [p[0], p[1] + 40], [p[0] - 19, p[1] + 32]], true, 0.3), '#a88444', { w: 4, tone: 0.3, hatch: 0 }); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1] + 14)}" r="5" fill="#120a04"/><path d="M${f(p[0])},${f(p[1] + 14)}v13" stroke="#120a04" stroke-width="4"/></g>`); }
  A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f', 'hand_n'], filter: null });
  // the spell going out: a broken ring of violet light over its palms, sparks dropping, smoke where the middle was
  A.halo(C, sp, 200, 0.8, '#a070f0'); A.steamCloud(C, [[sp[0], sp[1] + 20], [sp[0] + 14, sp[1] - 90], [sp[0] - 20, sp[1] - 200], [sp[0] + 40, sp[1] - 330]], 24, 74, { seed: 7, op: 0.42, n: 40, col: '#d8d0e4', shade: '#7a7090' });
  for (const [a0, a1, R0, w] of [[0.3, 1.5, 62, 8], [2.0, 2.9, 62, 7], [3.7, 4.3, 60, 5], [5.2, 5.7, 64, 5]]) { const q = Array.from({ length: 10 }, (_, i) => { const t = a0 + (a1 - a0) * i / 9; return [sp[0] + Math.cos(t) * R0, sp[1] + Math.sin(t) * R0 * 0.94]; }), d = K.smooth(q, false, 0.9); C.raw(`<path d="${d}" stroke="#a070f0" stroke-width="${w * 2.6}" fill="none" stroke-linecap="round" opacity="0.6" filter="url(#soft)"/><path d="${d}" stroke="#f0e4ff" stroke-width="${w}" fill="none" stroke-linecap="round"/>`); }
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 20 + r() * 84, x = sp[0] + Math.cos(a) * d, y = sp[1] + Math.sin(a) * d * 0.7 + r() * 60, l = 5 + r() * 13; C.raw(`<path d="M${f(x)},${f(y)}l${f((r() - 0.5) * 5)},${f(l)}" stroke="${r() < 0.5 ? '#c8a0ff' : '#f8f0ff'}" stroke-width="${f(2 + r() * 2.4)}" stroke-linecap="round" opacity="${f(0.5 + r() * 0.5)}"/>`); }
  return C.svg();
};
