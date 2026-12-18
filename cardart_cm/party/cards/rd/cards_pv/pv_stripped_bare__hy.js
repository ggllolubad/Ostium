'use strict';
// Stripped Bare. Stance PULL (new): mirrored, leaning hard back, both fists together low at the waist hauling toward
// him, bow hidden. Reversed, medium.
// Chain: the Pursuivant (right) has the kneeling foe's rusted hauberk gathered in both fists and hauls it off over its
// head like a shirt in one pull -> the mail comes inside-out: its hem now rides round the foe's chest, the rest a
// sagging tube of rusted rings over its bowed head and its dragged-up arms, gathered at his fists -> rust flakes fall
// from it; the charm cords that were round the foe's neck snap and the charms fly up out of the mail's mouth with
// shards of its pale ward -> under the mail the foe is bare cloth, knees on the floor, back bent.
// 3D: the foe kneels facing him a stride off, shins flat on the floor behind its knees, hips over its heels, torso
// pitched forward, arms stretched forward-up inside the mail toward his fists at his waist height.
// Anchors: the mail's gathered end at his MEASURED fists; the foe drawn by hand (the stock kneel is a blob: FAULTS),
// in the foe dark with the stock rim.
// Layers: floor -> foe body -> ward shards -> mail tube (folds, rings, rust, hem) -> charms -> him -> fists over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_stripped_bare', { land: [600, 300] });
  P.inkDefs(C);
  S.floorFade(C, 450, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 9; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const DK = require('../../dyn_kit'), FD = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.45);
  // ---- him first (measured), drawn later
  const s = 0.76, o = { at: [830, 388], scale: s, mirror: true, hide: ['crossbow'], skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: -16, head: -6, thigh_n: -26, shin_n: 18, thigh_f: 12 };
  const rn = A.reach(C, base, 'n', [830 - 140 * s, 388 - 120 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const rf = A.reach(C, rn.pose, 'f', [830 - 170 * s, 388 - 150 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, rf.pose, o), fn = R.fist('n'), ff = R.fist('f'), gm = [(fn[0] + ff[0]) / 2 - 8, (fn[1] + ff[1]) / 2];
  // ---- the kneeling foe (side view, facing him, a stride off): one knee down (shin flat behind), the near foot planted
  // under a level thigh (floor showing under it), torso pitched forward toward him, arms dragged up after the mail
  const DX = 96, sx = q => [q[0] + DX, q[1]];
  P.ground(C, 440 + DX, 320, 602, 0.55);
  const body = [[288, 602], [292, 586], [340, 580], [384, 570], [378, 530], [388, 478], [418, 428], [458, 394], [496, 400], [516, 430], [506, 460], [496, 476], [544, 478], [562, 500], [560, 560], [566, 590], [584, 602], [538, 602], [532, 560], [530, 530], [474, 532], [430, 578], [424, 602]].map(sx);
  C.raw(`<path d="${K.smooth(body, true, 0.35)}" fill="${FD}" stroke="${C.pal[3]}" stroke-width="3.5" stroke-opacity="0.55" stroke-linejoin="round"/>`);
  C.raw(`<path d="M${496 + DX},478Q${530 + DX},474 ${556 + DX},490" stroke="${C.pal[3]}" stroke-width="2.4" fill="none" opacity="0.5"/><path d="M${482 + DX},474Q${490 + DX},500 ${474 + DX},530" stroke="#000" stroke-width="3" fill="none" opacity="0.45"/><path d="M${300 + DX},590Q${340 + DX},584 ${384 + DX},576" stroke="${C.pal[3]}" stroke-width="2" fill="none" opacity="0.35"/>`);
  C.raw(`<path d="${K.smooth([[560, 404], [600, 396], [652, 410], [660, 440], [632, 478], [580, 480]], true, 0.6)}" fill="${FD}" stroke="${C.pal[3]}" stroke-width="3" stroke-opacity="0.5"/>`);   // its chest, turned a little to us
  A.wardSkin(C, { outline: body }, { amt: 0.3, seed: 4, dir: [0.3, -1], n: 7, k: 0.9, from: 0.2, to: 0.6, spread: 110 });
  // the mail's geometry (measured from his fists): a short bunched body inside out at his fists; its neck opening round
  // the foe's head; the two sleeves hanging down from the bunch over the foe's raised forearms
  const nk = [gm[0] - 82, gm[1] + 74];                       // the neck opening's centre (the head comes out of it)
  const shN = [644, 422], shF = [578, 404];        // the foe's shoulders
  const elN = [gm[0] - 14, gm[1] + 68], elF = [gm[0] - 128, gm[1] + 70];
  // its upper arms, raised forward-up (foe dark, rim), the far one first
  A.foeArm(C, shF, [(shF[0] + elF[0]) / 2 + 6, (shF[1] + elF[1]) / 2], elF, 0.62, { hand: 'fist', dark: 0.6 });
  A.foeArm(C, shN, [(shN[0] + elN[0]) / 2 + 6, (shN[1] + elN[1]) / 2], elN, 0.7, { hand: 'fist', dark: 0.45 });
  // ---- the mail: shared ring pattern and rust gradient
  const pid = 'mr' + C.id_(), gid = 'mg' + C.id_();
  C.def(`<pattern id="${pid}" width="9" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><ellipse cx="4.5" cy="3.5" rx="3.6" ry="2.6" fill="none" stroke="#1a120c" stroke-width="1.5"/><path d="M1.6,2.6A3.6,2.6 0 0 1 6.6,1.8" stroke="#e0b088" stroke-width="0.9" fill="none" opacity="0.7"/></pattern>`);
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(nk[0])}" y1="${f(nk[1] - 80)}" x2="${f(nk[0] + 40)}" y2="${f(nk[1] + 120)}"><stop offset="0" stop-color="#a09080"/><stop offset="0.35" stop-color="#8a5a36"/><stop offset="0.8" stop-color="#6a3a1e"/><stop offset="1" stop-color="#3a2010"/></linearGradient>`);
  const mail = (poly, sm = 0.45) => { const d = K.smooth(poly, true, sm), cid = 'mc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
    C.raw(`<path d="${d}" fill="url(#${gid})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#${cid})"><rect x="0" y="0" width="1120" height="612" fill="url(#${pid})" opacity="0.85"/>`);
    for (let i = 0; i < 8; i++) { const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]), p = [Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)), Math.min(...ys) + rnd() * (Math.max(...ys) - Math.min(...ys))]; C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(6 + rnd() * 10)}" ry="${f(4 + rnd() * 6)}" fill="${i % 3 ? '#a0501e' : '#b8b0a4'}" opacity="${i % 3 ? 0.35 : 0.25}"/>`); }
    C.raw(`<path d="${d}" fill="none" stroke="#000" stroke-width="16" opacity="0.28" filter="url(#soft)"/></g>`); };
  const sleeveM = (top0, top1, cuffC, w) => { const u = [cuffC[0] - (top0[0] + top1[0]) / 2, cuffC[1] - (top0[1] + top1[1]) / 2], l = Math.hypot(u[0], u[1]), n = [-u[1] / l, u[0] / l];
    const c0 = [cuffC[0] + n[0] * w, cuffC[1] + n[1] * w], c1 = [cuffC[0] - n[0] * w, cuffC[1] - n[1] * w];
    mail([top0, [(top0[0] + c0[0]) / 2 + n[0] * 4, (top0[1] + c0[1]) / 2 + n[1] * 4], c0, [cuffC[0] + u[0] / l * 4, cuffC[1] + u[1] / l * 4], c1, [(top1[0] + c1[0]) / 2 - n[0] * 3, (top1[1] + c1[1]) / 2 - n[1] * 3], top1], 0.35);
    C.raw(`<path d="M${f(c0[0])},${f(c0[1])}Q${f(cuffC[0] + u[0] / l * 7)},${f(cuffC[1] + u[1] / l * 7)} ${f(c1[0])},${f(c1[1])}" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${f(c0[0])},${f(c0[1])}Q${f(cuffC[0] + u[0] / l * 7)},${f(cuffC[1] + u[1] / l * 7)} ${f(c1[0])},${f(c1[1])}" stroke="#c8a060" stroke-width="6" fill="none" stroke-dasharray="3 3" stroke-linecap="round"/>`); };
  // far sleeve (behind), then the bunched body, then the near sleeve
  sleeveM([gm[0] - 74, gm[1] - 6], [gm[0] - 56, gm[1] + 20], [elF[0] + 4, elF[1] - 2], 17);
  // the bunched body: a short heavy wad of rings from the neck opening (round the head's crown) up to his fists, folds
  const wad = [[nk[0] - 30, nk[1] - 2], [nk[0] - 36, nk[1] - 34], [nk[0] - 6, nk[1] - 58], [gm[0] - 40, gm[1] - 40], [gm[0] - 6, gm[1] - 34], [gm[0] + 18, gm[1] - 14], [gm[0] + 16, gm[1] + 16], [gm[0] - 20, gm[1] + 30], [nk[0] + 36, nk[1] - 14], [nk[0] + 32, nk[1] + 4]];
  mail(wad, 0.5);
  for (const [a, b] of [[[nk[0] - 18, nk[1] - 26], [gm[0] - 10, gm[1] - 20]], [[nk[0] + 10, nk[1] - 8], [gm[0] - 6, gm[1] + 4]], [[nk[0] + 30, nk[1] + 4], [gm[0] - 14, gm[1] + 22]]]) {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f(m[0])},${f(m[1])} ${f(b[0])},${f(b[1])}" stroke="#1a0e06" stroke-width="7" fill="none" opacity="0.5" stroke-linecap="round"/><path d="M${f(a[0])},${f(a[1] - 6)}Q${f(m[0])},${f(m[1] - 6)} ${f(b[0])},${f(b[1] - 5)}" stroke="#e8c8a0" stroke-width="2.2" fill="none" opacity="0.5" stroke-linecap="round"/>`); }
  sleeveM([gm[0] - 30, gm[1] + 20], [gm[0] - 4, gm[1] + 22], [elN[0], elN[1] - 2], 19);
  // its head, just coming out of the neck opening, bowed toward him: hood with the eyes on its front
  const hc = [nk[0] - 2, nk[1] + 32];
  C.raw(`<path d="${K.smooth([[hc[0] - 30, hc[1] - 6], [hc[0] - 22, hc[1] - 30], [hc[0] + 4, hc[1] - 38], [hc[0] + 30, hc[1] - 24], [hc[0] + 36, hc[1] + 4], [hc[0] + 22, hc[1] + 28], [hc[0] - 4, hc[1] + 32], [hc[0] - 26, hc[1] + 18]], true, 0.7)}" fill="${FD}" stroke="${C.pal[3]}" stroke-width="3" stroke-opacity="0.65"/>`);
  for (const [x, y, r] of [[14, 6, 6], [26, -4, 5]]) C.raw(`<circle cx="${hc[0] + x}" cy="${hc[1] + y}" r="${r}" fill="${C.pal[3]}"/>`);
  // the neck opening: its brass-edged rim round the head's crown, the hood coming out of it
  C.raw(`<path d="M${f(nk[0] - 30)},${f(nk[1] + 4)}Q${f(nk[0])},${f(nk[1] + 16)} ${f(nk[0] + 32)},${f(nk[1] + 2)}" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M${f(nk[0] - 30)},${f(nk[1] + 4)}Q${f(nk[0])},${f(nk[1] + 16)} ${f(nk[0] + 32)},${f(nk[1] + 2)}" stroke="#c8a060" stroke-width="7" fill="none" stroke-dasharray="3 3.5" stroke-linecap="round"/>`);
  // rust flakes falling from the mail
  for (let i = 0; i < 14; i++) { const p = [nk[0] + rnd() * 140, nk[1] + 40 + rnd() * 160]; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(3 + rnd() * 3)},${f(1 + rnd() * 3)}l-2,3Z" fill="#9a4a1a" stroke="#3a1a08" stroke-width="0.8" opacity="${f(0.9 - i * 0.04)}"/>`); }
  // ---- the charms that were round its neck: cords snapped, flying up out of the neck opening
  for (const [t, p, a, k, l] of [['medal', [nk[0] - 20, nk[1] - 140], -20, 1.4, 0.3], ['corn', [nk[0] + 50, nk[1] - 170], 15, 1.5, 0.2], ['rag', [nk[0] - 90, nk[1] - 90], -40, 1.4, 0.4], ['bell', [nk[0] - 60, nk[1] - 170], 10, 1.3, 0.2], ['exvoto', [nk[0] + 110, nk[1] - 140], 30, 1.3, 0.1]]) {
    const d = [nk[0] - p[0], nk[1] - p[1]], l2 = Math.hypot(d[0], d[1]), dn = [d[0] / l2, d[1] / l2];
    A.cord(C, A.curve([p, [p[0] + dn[0] * 18 + 4, p[1] + dn[1] * 18], [p[0] + dn[0] * 34, p[1] + dn[1] * 34 + 3]], 8), { w: 2.4, fray: true });
    A.charm2(C, p, a, k, t, { lit: l }); C.raw(`<path d="M${f(p[0] + dn[0] * 44)},${f(p[1] + dn[1] * 44)}l${f(dn[0] * 28)},${f(dn[1] * 28)}" stroke="#e8dcc4" stroke-width="2" opacity="0.3"/>`); }
  // ---- him, hauling; fists closed round the gathered mail
  R.put();
  C.raw(`<path d="${Dp([[gm[0] - 14, gm[1] - 24], [gm[0] + 28, gm[1] - 30], [gm[0] + 32, gm[1] + 22], [gm[0] - 10, gm[1] + 26]])}" fill="#6a3a1e" stroke="${INK}" stroke-width="2.4"/>`);
  R.over(['forearm_f', 'hand_f']); R.over(['forearm_n', 'hand_n']);
  A.log('pv_stripped_bare', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} fn ${fn.map(Math.round)} ff ${ff.map(Math.round)}`);
  return C.svg();
};
