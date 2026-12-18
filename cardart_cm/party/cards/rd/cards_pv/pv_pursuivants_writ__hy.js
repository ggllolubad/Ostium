'use strict';
// Pursuivant's Writ. Stance PROCLAIM (new; director's choice over HOLD-UP): both fists at his upper chest holding the
// writ's top roller across him, the writ hanging face-on to us down his front to the knees; bow hidden. Centred, foes
// on both sides.
// Chain: the Pursuivant, centre, on a low stone step, holds his writ open before him for every foe to see -> the long
// sheet hangs from the roller, ruled ink rows and a red initial, and from its bottom edge a row of wax seals hangs on
// ribbons and cords (red, brown, green), swinging -> at that moment every foe's ward-light gutters out at once: what is
// left of the glow round each shrinks to a thin bright edge on its hood and lifts off as short wisps.
// 3D: the roller runs across his front at upper-chest height, the sheet hanging in front of his forearms (fists over the
// roller); one foe behind him at the left (deeper), two at the right at different depths, spaced (no overlap).
// Anchors: both fists solved onto the roller's two grip points; the sheet and seals from the measured fists.
// Layers: floor -> foes + guttering wards -> step -> him -> writ (sheet, writing, seals) -> fists over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pursuivants_writ', { land: [570, 330] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 51; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  // ---- foes, spaced, each with its ward guttering out
  for (const [pose, at, h, flip, sd] of [['recoil', [160, 548], 380, true, 1], ['cower', [800, 590], 410, false, 2], ['recoil', [965, 552], 350, false, 3]]) {
    P.ground(C, at[0], 140, at[1] - 2, 0.4); const F = A.darkFoe(C, pose, { at, h, flip }); A.wardGutter(C, F, { k: h / 420, seed: sd }); }
  // ---- the low stone step he stands on
  C.raw(`<path d="${Dp([[360, 600], [372, 574], [700, 574], [716, 600]])}" fill="#6e675c" stroke="${INK}" stroke-width="2.6"/><path d="M372,574L700,574" stroke="#b0a898" stroke-width="2.4"/><path d="${Dp([[360, 600], [716, 600], [716, 612], [360, 612]])}" fill="#4a463e" stroke="${INK}" stroke-width="2.4"/>`);
  for (const x of [450, 560, 650]) C.raw(`<path d="M${x},576L${x - 4},600" stroke="#3a362e" stroke-width="2" opacity="0.6"/>`);
  // ---- him: both fists on the roller at his upper chest
  const s = 0.74, at = [500, 360], o = { at, scale: s, hide: ['crossbow'] }, base = { head: 6, torso: -2 };
  const gN = [at[0] + 80 * s, at[1] - 176 * s], gF = [at[0] + 150 * s, at[1] - 184 * s];
  const rn = A.reach(C, base, 'n', gN, o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const rf = A.reach(C, rn.pose, 'f', gF, o, { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, rf.pose, o); R.put();
  const fn = R.fist('n'), ff = R.fist('f');
  // ---- the writ: a roller across his fists (turned wood, knobbed ends), the sheet hanging face-on below it
  const rl = [fn[0] - 52, fn[1] + 4], rr = [ff[0] + 46, ff[1] + 2], W = rr[0] - rl[0], H = 250;
  const top = A.curve([[rl[0] + 6, rl[1] + 8], [(rl[0] + rr[0]) / 2, (rl[1] + rr[1]) / 2 + 9], [rr[0] - 6, rr[1] + 8]], 10);
  const sway = y => Math.sin(y / 60) * 5;
  const L = [], Rt = []; for (let i = 0; i <= 12; i++) { const t = i / 12, y = top[0][1] + H * t; L.push([top[0][0] + sway(y) - 2 * t, y]); Rt.push([top[top.length - 1][0] + sway(y) + 3 * t, y + (top[top.length - 1][1] - top[0][1])]); }
  const botY = L[12][1], bot = A.curve([L[12], [(L[12][0] + Rt[12][0]) / 2, botY + 8], Rt[12]], 10);
  const sheet = [...top, ...Rt, ...bot.slice().reverse(), ...L.slice().reverse()];
  const gid = 'wg' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stop-color="#c8b48c"/><stop offset="0.35" stop-color="#ecdfbc"/><stop offset="0.7" stop-color="#f4ead0"/><stop offset="1" stop-color="#c0ac84"/></linearGradient>`);
  C.raw(`<path d="${Dp(sheet)}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
  // the sheet's soft folds (where it hung rolled), a ruled margin, rows of writing, a red initial
  for (const t of [0.33, 0.66]) { const y = top[0][1] + H * t; C.raw(`<path d="M${f(L[0][0] + 4)},${f(y)}Q${f(rl[0] + W / 2)},${f(y + 4)} ${f(Rt[0][0] - 4)},${f(y + 3)}" stroke="#8a7450" stroke-width="1.4" opacity="0.6"/><path d="M${f(L[0][0] + 4)},${f(y + 3)}Q${f(rl[0] + W / 2)},${f(y + 7)} ${f(Rt[0][0] - 4)},${f(y + 6)}" stroke="#fff8e0" stroke-width="1.2" opacity="0.6"/>`); }
  const x0 = L[0][0] + 16, x1 = Rt[0][0] - 14;
  C.raw(`<rect x="${f(x0)}" y="${f(top[0][1] + 16)}" width="26" height="30" fill="#9a2018" stroke="#4a0a06" stroke-width="1.6"/><path d="M${f(x0 + 5)},${f(top[0][1] + 24)}q8,-6 16,0M${f(x0 + 5)},${f(top[0][1] + 31)}q8,6 16,0M${f(x0 + 5)},${f(top[0][1] + 39)}q8,-6 16,0" stroke="#e8c070" stroke-width="1.8" fill="none"/>`);
  for (let r = 0; r < 14; r++) { const y = top[0][1] + 20 + r * 15 + (r > 1 ? 10 : 0), xs = r < 2 ? x0 + 34 : x0; let x = xs;
    while (x < x1 - 8) { const l = 8 + rnd() * 22; C.raw(`<path d="M${f(x + sway(y))},${f(y)}L${f(Math.min(x1, x + l) + sway(y))},${f(y + 0.6)}" stroke="#3a2a1a" stroke-width="${r === 2 ? 2.4 : 1.5}" opacity="0.85" stroke-linecap="round"/>`); x += l + 5; } }
  // the seals: on ribbons and cords through slits in the bottom edge, hanging at different lengths, swinging
  const SC = [['#9a1e14', '#e05a40', '#7a1a14'], ['#6a3a1a', '#b07040', '#2a1a0a'], ['#2a5a2a', '#6aa060', '#1a3a1a'], ['#9a1e14', '#e05a40', '#c8b090']];
  for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, at0 = bot[Math.round(t * 10)], len = 34 + (i % 3) * 18 + rnd() * 10, sw = (rnd() - 0.5) * 18, sp = [at0[0] + sw, at0[1] + len], c = SC[i % 4];
    C.raw(`<path d="M${f(at0[0] - 3)},${f(at0[1] - 4)}l6,0" stroke="${INK}" stroke-width="2"/><path d="M${f(at0[0])},${f(at0[1] - 2)}Q${f(at0[0] + sw * 0.2)},${f((at0[1] + sp[1]) / 2)} ${f(sp[0])},${f(sp[1])}" stroke="#1a0a06" stroke-width="${i % 2 ? 6 : 4}" fill="none"/><path d="M${f(at0[0])},${f(at0[1] - 2)}Q${f(at0[0] + sw * 0.2)},${f((at0[1] + sp[1]) / 2)} ${f(sp[0])},${f(sp[1])}" stroke="${c[2]}" stroke-width="${i % 2 ? 4 : 2.4}" fill="none"/>`);
    const sr = 11 + (i % 2) * 3, pts = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r0 = sr * (0.88 + 0.14 * Math.sin(k * 2.7 + i)); pts.push([sp[0] + Math.cos(a) * r0, sp[1] + sr * 0.7 + Math.sin(a) * r0]); }
    const sg = 'sg' + C.id_(); C.def(`<radialGradient id="${sg}" cx="0.62" cy="0.32" r="0.8"><stop offset="0" stop-color="${c[1]}"/><stop offset="0.5" stop-color="${c[0]}"/><stop offset="1" stop-color="#1a0604"/></radialGradient>`);
    const sc = [sp[0], sp[1] + sr * 0.7];
    C.raw(`<path d="${Dp(pts)}" fill="url(#${sg})" stroke="${INK}" stroke-width="2"/><circle cx="${f(sc[0])}" cy="${f(sc[1])}" r="${f(sr * 0.55)}" fill="none" stroke="#1a0604" stroke-width="1.6" opacity="0.6"/><ellipse cx="${f(sc[0] + sr * 0.35)}" cy="${f(sc[1] - sr * 0.4)}" rx="${f(sr * 0.22)}" ry="${f(sr * 0.14)}" fill="#fff" opacity="0.6"/>`); }
  // the roller: turned wood with knobbed ends, over the sheet's top, under his fists
  A.fbar(C, [rl, rr], 13, { pal: A.PAL.wood, t: 4, grain: 3, seed: 4 });
  for (const e of [rl, rr]) C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="9" fill="#5a3a22" stroke="${INK}" stroke-width="2.2"/><circle cx="${f(e[0] - 2)}" cy="${f(e[1] - 3)}" r="3" fill="#c89a6a"/>`);
  R.over(['hand_n']); R.over(['hand_f']);
  A.log('pv_pursuivants_writ', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} fn ${fn.map(Math.round)} ff ${ff.map(Math.round)}`);
  return C.svg();
};
