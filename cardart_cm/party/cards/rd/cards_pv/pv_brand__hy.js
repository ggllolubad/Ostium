'use strict';
// Brand. Stance BRAND (new): mirrored, leaning his weight forward onto a long branding iron held two-handed at the chest
// like a pole (both fists closed round the rod, elbows bent). Reversed, medium.
// Chain: the Pursuivant leans on the branding iron (a long square iron rod, a wrapped grip and a T cross-handle at his
// end) -> its head, the order's door-mark forged as a flat iron sigil and glowing white-orange, is pressed flat into
// the kneeling foe's wet shoulder (water still beading on its cloak) -> a burst of white steam shoots up from the
// contact, a black scorch ring spreading round the sigil -> the foe twists away, its head thrown back.
// 3D: the foe kneels (one knee down, the near foot planted, floor under the thigh) facing him, its shoulder toward him a
// stride and a half off; the rod runs from his chest down to that shoulder.
// Anchors: the rod from the MEASURED wrists to the foe's shoulder point; kit fists closed round the rod at the wrists.
// Layers: floor -> foe (body, wet, head) -> him (hands hidden) -> rod, grip, T-handle -> fists -> scorch, sigil, steam.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), Kit = require('../kit'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_brand', { land: [490, 360] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 13; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const DK = require('../../dyn_kit'), FD = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.45), RIM = C.pal[3];
  const BD = { body: '#8ab8d8', core: '#ffffff', shade: '#2a5a7a', edge: '#10263a' };
  // ---- the kneeling foe (facing him), drawn by hand with volume: shin flat behind, near foot planted under a level
  // thigh, torso upright and twisting back, its shoulder toward him
  const X = 60;
  P.ground(C, 400 + X, 300, 602, 0.55);
  const body = [[288, 602], [292, 586], [340, 580], [384, 570], [376, 520], [366, 470], [360, 420], [368, 370], [392, 340], [430, 332], [466, 350], [482, 380], [480, 420], [470, 452], [496, 476], [544, 478], [562, 500], [560, 560], [566, 590], [584, 602], [538, 602], [532, 560], [530, 530], [474, 532], [430, 578], [424, 602]].map(q => [q[0] + X, q[1]]);
  C.raw(`<path d="${K.smooth(body, true, 0.35)}" fill="${FD}" stroke="${RIM}" stroke-width="3.5" stroke-opacity="0.55" stroke-linejoin="round"/>`);
  // form: the far side in shadow, a lit ridge down the back, the thigh's top edge to the knee, folds at the waist
  C.raw(`<path d="${K.smooth([[372 + X, 372], [364 + X, 440], [372 + X, 520]], false, 0.6)}" stroke="${RIM}" stroke-width="2.4" fill="none" opacity="0.4"/><path d="M${496 + X},478Q${530 + X},474 ${556 + X},490" stroke="${RIM}" stroke-width="2.4" fill="none" opacity="0.5"/>`);
  C.raw(`<path d="${K.smooth([[410 + X, 350], [430 + X, 420], [470 + X, 470]], false, 0.6)}" stroke="#000" stroke-width="8" fill="none" opacity="0.35"/><path d="M${430 + X},460Q${450 + X},478 ${476 + X},476" stroke="#000" stroke-width="3" fill="none" opacity="0.5"/>`);
  // its head thrown back, twisting away: hood tipped back, eyes on its front
  const hc = [404 + X, 300];
  C.raw(`<path d="${K.smooth([[hc[0] - 38, hc[1] + 40], [hc[0] - 46, hc[1] + 6], [hc[0] - 58, hc[1] - 18], [hc[0] - 78, hc[1] - 30], [hc[0] - 44, hc[1] - 40], [hc[0] - 10, hc[1] - 46], [hc[0] + 24, hc[1] - 34], [hc[0] + 40, hc[1] - 6], [hc[0] + 36, hc[1] + 24], [hc[0] + 18, hc[1] + 44]], true, 0.75)}" fill="${FD}" stroke="${RIM}" stroke-width="3" stroke-opacity="0.6"/>`);
  for (const [x, y, r] of [[18, -18, 6.5], [30, -6, 5.5]]) C.raw(`<circle cx="${hc[0] + x}" cy="${hc[1] + y}" r="${r}" fill="${RIM}"/>`);
  // its near arm flung back off the pain (foe arm, bent)
  A.foeArm(C, [400 + X, 360], [380 + X, 420], [330 + X, 400], 0.72, { hand: 'open', dark: 0.5 });
  // the wet: a sheen on hood and shoulders, beads on the cloak
  // (no wet film over the body: it greys the foe into a ghost; the wet reads from beads and runs)
  for (let i = 0; i < 9; i++) AL.clearBead(C, [430 + X + rnd() * 50, 350 + rnd() * 110], 2.6 + rnd() * 2, [0, 1], { col: BD });
  // ---- him: hands hidden (kit fists drawn round the rod); solve the wrists onto the rod
  const sh = [472 + X, 352];   // the contact point: the TOP of the foe's near shoulder
  const s = 0.76, o = { at: [870, 392], scale: s, mirror: true, hide: ['crossbow', 'hand_n', 'hand_f'], skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 22, head: 14 };
  const gEnd = [790, 226], rod = t => [gEnd[0] + (sh[0] - gEnd[0]) * t, gEnd[1] + (sh[1] - gEnd[1]) * t];
  const nrm = (() => { const d = [sh[0] - gEnd[0], sh[1] - gEnd[1]], l = Math.hypot(...d); return [-d[1] / l, d[0] / l]; })();
  const rn = A.reach(C, base, 'n', rod(0.34), o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const rf = A.reach(C, rn.pose, 'f', [gEnd[0] + nrm[0] * 24, gEnd[1] + nrm[1] * 24], o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, rf.pose, o); R.put();
  // ---- the branding iron: a square iron rod (fbar), a leather-wrapped grip at his end and a T cross-handle
  const u = (() => { const d = [sh[0] - gEnd[0], sh[1] - gEnd[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })(), n = [-u[1], u[0]];
  A.fbar(C, [gEnd, rod(0.5), [sh[0] - u[0] * 24, sh[1] - u[1] * 24]], [12, 11, 10], { pal: A.PAL.iron, t: 4, dents: 3, seed: 5 });
  { const a = rod(0.0), b = rod(0.3); A.fbar(C, [a, b], 18, { pal: { base: '#5a3a22', dark: '#1a0e06', lite: '#a07a52', edge: '#c8a070' }, t: 5 });
    for (let i = 1; i < 9; i++) { const q = rod(0.3 * i / 9); C.raw(`<path d="M${f(q[0] + n[0] * 9)},${f(q[1] + n[1] * 9)}L${f(q[0] - n[0] * 9 + u[0] * 6)},${f(q[1] - n[1] * 9 + u[1] * 6)}" stroke="#1a0e06" stroke-width="1.6"/>`); }
    A.fbar(C, [[gEnd[0] + n[0] * 40, gEnd[1] + n[1] * 40], [gEnd[0] - n[0] * 40, gEnd[1] - n[1] * 40]], 13, { pal: A.PAL.iron, t: 4 });
    for (const sg of [1, -1]) A.rivet(C, [gEnd[0] + n[0] * 40 * sg, gEnd[1] + n[1] * 40 * sg], 5, '#5a5f64'); }
  // the rod glowing toward the head (dull red-orange heat creeping up it)
  { const a = rod(0.86), b = [sh[0] - u[0] * 20, sh[1] - u[1] * 20]; C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#ff8a30" stroke-width="7" opacity="0.6" stroke-linecap="round"/><path d="M${f(rod(0.93)[0])},${f(rod(0.93)[1])}L${f(b[0])},${f(b[1])}" stroke="#ffd080" stroke-width="4" stroke-linecap="round"/>`); }
  // ---- the fists closed round the rod/grip at the measured wrists
  const gl = { glove: '#3a2c24', dark: '#1a120c', light: 'rgba(255,230,200,0.3)' }, an = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  const near = (w) => { let best = 0, bd = 1e9; for (let i = 0; i <= 40; i++) { const q = rod(i / 40 * 0.6), d = Math.hypot(q[0] - w[0], q[1] - w[1]); if (d < bd) { bd = d; best = i / 40 * 0.6; } } return rod(best); };
  // far fist on the T cross-handle (its grip along the crossbar), near fist lower on the rod (grip along the rod)
  { const nA = Math.atan2(n[1], n[0]) * 180 / Math.PI; Kit.fist(C, [gEnd[0] + n[0] * 24, gEnd[1] + n[1] * 24], nA, 0.56, gl); R.over(['forearm_n']); Kit.fist(C, rod(0.34), an, 0.58, gl); }
  // ---- the scorch, the sigil pressed flat, the steam
  // the scorch: a thin charred ring in the cloth round the head (not a disc), smoke-dark, an ember edge
  C.raw(`<ellipse cx="${f(sh[0])}" cy="${f(sh[1] + 4)}" rx="40" ry="16" fill="none" stroke="#0a0604" stroke-width="7" opacity="0.85"/><ellipse cx="${f(sh[0])}" cy="${f(sh[1] + 4)}" rx="40" ry="16" fill="none" stroke="#d87a22" stroke-width="1.6" opacity="0.8"/>`);
  for (const [x, H, w] of [[sh[0] + 30, 170, 30], [sh[0] + 60, 120, 24], [sh[0] - 40, 110, 22]]) P.puffs(C, [x, sh[1] - 26], H, { col: '#f4f6f8', shade: '#9aa4ae', n: 6, w, op: 0.7, drift: 0.35 });
  // the brand head: a cross of forged iron bars at the rod's end, lying flat on the shoulder (one bar across, one
  // foreshortened along the rod's line), glowing white-orange, with bar thickness and a darker cooling edge
  { const c0 = [sh[0] - u[0] * 4, sh[1] - u[1] * 4], hot = { base: '#ff9a30', dark: '#8a2a08', lite: '#fff4c8', edge: '#ffffff' };
    C.raw(`<ellipse cx="${f(c0[0])}" cy="${f(c0[1])}" rx="46" ry="26" fill="#ff8a30" opacity="0.35" filter="url(#soft)"/>`);
    A.fbar(C, [[c0[0] - 36, c0[1] + 3], [c0[0] + 40, c0[1] - 3]], 15, { pal: hot, t: 5 });
    A.fbar(C, [[c0[0] + 6, c0[1] + 20], [c0[0] - 6, c0[1] - 20]], 15, { pal: hot, t: 5 });
    A.fbar(C, [[sh[0] - u[0] * 30, sh[1] - u[1] * 30], c0], 10, { pal: hot, t: 3 }); }
  A.log('pv_brand', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} wN ${R.J('hand_n').map(Math.round)} wF ${R.J('hand_f').map(Math.round)}`);
  return C.svg();
};
