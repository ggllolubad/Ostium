'use strict';
// Guttering Candle. At a stone table, leaning on his near palm planted flat on its top; the far fist forward holding a
// new taper to the candle. Seen from the knees up, the table hiding his legs.
// Chain: the candle on the table gutters: burnt low in the heart, the soft wax broken over its lip and running down into
// the dish, its flame shrunk and wavering, smoke off it -> before it dies the elementalist touches a fresh taper's wick
// to its flame -> the two flames meet and the taper catches (if there has been a Conjunction, draw one more next
// round: the light is carried over to the next).
// Anchors: the candle stands on the table top by its dish's foot (image point); its flame rises from the wick (image
// point); the molten pool fills the traced top face and the spill runs down the traced left edge
// (trace/el__el_nervous_hands.json); his near palm is solved onto the table top; his far fist is solved and turned so
// the taper held in it runs along the fist's own axis and its wick ends in the candle's flame.
// Layers: table (top and front); dish shadow; candle; pool and runs; hero; taper in his fist; his fist over it; flames;
// smoke.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_nervous_hands', C = hy.card(id, { land: [690, 170], course: 'fire' });
  P.inkDefs(C);
  const topY = 466;
  // the candle on its dish, standing on the table top
  const M = K.meta(id), s = 300 / M.h, footI = [330, 850], foot = [720, topY + 4], T = q => P.pinAt(footI, foot, 0, s, q);
  const CUT = 300, SH = [Math.round(CUT * 0.115), CUT];   // burnt down: the candle kept below image y 39 + CUT, its top face moved down its own axis
  const wick0 = T([266 + SH[0], 22 + SH[1]]);
  // the hero: near palm on the table top, far fist bringing the taper in so its wick is in the flame
  const fl = [wick0[0] - 2, wick0[1] - 4], tw = [fl[0] - 30, fl[1] - 4], ang = 158, Lt = 190;   // the taper's wick, and the taper running back from it toward his fist
  const o = { hide: ['sign', 'book'] }, sc = 1.25, at = [300, 446];
  let pose = { torso: 12, head: 10, thigh_n: -10, shin_n: 10, thigh_f: 10, hand_n: 40 };
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), [470, topY - 10], { sh: [-80, 20], el: [0, 120] }).pose;
  const gT = [tw[0] + Math.cos(ang * Math.PI / 180) * Lt, tw[1] + Math.sin(ang * Math.PI / 180) * Lt];
  pose = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), gT, { sh: [-130, 0], el: [0, 72] }).pose;
  for (let it = 0; it < 3; it++) { const g0 = EL.hero(C, pose, at, sc, o).grip(); pose = EL.aimFar(C, pose, at, sc, Math.atan2(tw[1] - g0[1], tw[0] - g0[0]) * 180 / Math.PI, Object.assign({ hmin: -180, hmax: 180 }, o)); }
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), ax = R.gripAxis(25), Lg = Math.hypot(tw[0] - g[0], tw[1] - g[1]);
  console.warn('taper aim off by ' + Math.round(Math.atan2(tw[1] - g[1], tw[0] - g[0]) * 180 / Math.PI - Math.atan2(ax[1], ax[0]) * 180 / Math.PI) + ' deg');
  R.put();
  S.slab(C, -40, 1160, topY - 34, topY + 26, { col: '#6a6258', inset: 30 });
  C.raw(`<ellipse cx="${f(foot[0] + 30)}" cy="${f(foot[1] - 2)}" rx="${f(330 * s * 1.2)}" ry="${f(34 * s)}" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  EL.pinPart(C, id, footI, foot, 0, s, [[0, 39 + CUT], [691, 39 + CUT], [691, 871], [0, 871]]);
  const TR = S.feats('el__' + id), mv = q => T([q[0] + SH[0], q[1] + SH[1]]), top = TR.regions.top.map(mv), left = TR.lines.left.filter(q => q[1] > 39 + CUT + 8).map(T), right = TR.lines.right.filter(q => q[1] > 39 + CUT + 8).map(T), wick = mv([266, 22]);
  const WAX = { body: '#efe2c0', dark: '#8a7040', lit: '#fffaf0' };
  // burnt low in the heart: the top a pool of molten wax in the traced top face, glossy
  C.raw(`<path d="${CK.pathD(top, true)}" fill="#f2cf80" stroke="#7a5020" stroke-width="1.6"/><path d="${CK.pathD(top.slice(0, Math.ceil(top.length / 2)), false)}" fill="none" stroke="#fff4d0" stroke-width="2" opacity="0.8"/>`);
  // the lip broken on the left: the wax pours over it and runs down the candle's left side into the dish, swelling into
  // beads where it slowed; older runs set hard down the shaded side
  const lip = top.reduce((a, q) => (q[0] < a[0] ? q : a)), dishI = [150, 690], dish = T(dishI);
  const runPts = [[lip[0] + 3, lip[1] + 1]]; for (let i = 1; i < left.length; i += 3) runPts.push([left[i][0] + 6, left[i][1]]);
  runPts.push([left[left.length - 1][0] - 8, left[left.length - 1][1] + 14]); runPts.push([dish[0] + 20, dish[1] - 2]);
  EL.ribbon(C, runPts, t => 6 * (1 - 0.3 * t) * (1 + 0.6 * Math.exp(-(((t - 0.3) / 0.05) ** 2)) + 0.5 * Math.exp(-(((t - 0.62) / 0.05) ** 2))), WAX, { seed: 2, ends: 'none', streaks: 2, edge: 1.4 });
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, [dish[0] + 14, dish[1] + 2], 20, 10, 0.3, 0.4), true)}" fill="${WAX.body}" stroke="${WAX.dark}" stroke-width="1.5"/><path d="M${f(dish[0] + 2)},${f(dish[1] - 2)}q8,-4 18,-2" stroke="#fff" stroke-width="1.6" opacity="0.7" fill="none"/>`);
  for (const [k, L] of [[3, 40], [0, 70]]) { const q = right[k], st = [q[0] - 8, q[1]]; EL.ribbon(C, [st, [st[0] - 2, st[1] + L * 0.5], [st[0] - 1, st[1] + L]], t => 3.2 * (1 - 0.35 * t) + 2.2 * Math.exp(-(((t - 0.94) / 0.06) ** 2)), WAX, { seed: 5 + k, ends: 'none', streaks: 1, edge: 1.2 }); }
  // the taper: a long thin new candle, pale, through his fist along its axis, its wick in the flame
  const tA = [g[0] - ax[0] * 34, g[1] - ax[1] * 34], tB = [g[0] + ax[0] * (Lg - 9), g[1] + ax[1] * (Lg - 9)], nn = [-ax[1], ax[0]], w = 6.5;
  C.cel(poly([[tA[0] + nn[0] * w, tA[1] + nn[1] * w], [tB[0] + nn[0] * w * 0.9, tB[1] + nn[1] * w * 0.9], [tB[0] - nn[0] * w * 0.9, tB[1] - nn[1] * w * 0.9], [tA[0] - nn[0] * w, tA[1] - nn[1] * w]]), '#ece0bc', { w: 3, tone: 0.3, hatch: 0, rough: false });
  C.raw(`<path d="M${f(tA[0] - nn[0] * w * 0.4)},${f(tA[1] - nn[1] * w * 0.4)}L${f(tB[0] - nn[0] * w * 0.4)},${f(tB[1] - nn[1] * w * 0.4)}" stroke="#fffaf0" stroke-width="2" opacity="0.8"/><path d="M${f(tA[0] + nn[0] * w * 0.5)},${f(tA[1] + nn[1] * w * 0.5)}L${f(tB[0] + nn[0] * w * 0.5)},${f(tB[1] + nn[1] * w * 0.5)}" stroke="#8a7a58" stroke-width="2.4" opacity="0.6"/>`);
  const tWick = [tB[0] + ax[0] * 9, tB[1] + ax[1] * 9]; C.raw(`<path d="M${f(tB[0])},${f(tB[1])}L${f(tWick[0])},${f(tWick[1])}" stroke="#1a0a04" stroke-width="3" stroke-linecap="round"/>`);
  R.over(['upperarm_n', 'forearm_n', 'hand_n']);
  R.over(['hand_f']);
  // the flames: the guttering one low, wide and wavering, its tip torn off into a loose lick and a thread of smoke; the
  // taper's wick in it catching, a small new flame standing up off it; where they meet one light
  const flame = (b, h, w, ln, col, edge) => { const tp = [b[0] + ln, b[1] - h]; return `<path d="M${f(b[0] - w)},${f(b[1] - h * 0.1)}C${f(b[0] - w * 1.2 + ln * 0.2)},${f(b[1] - h * 0.5)} ${f(tp[0] + w * 0.1)},${f(tp[1] + h * 0.42)} ${f(tp[0])},${f(tp[1])}C${f(tp[0] + w * 0.8)},${f(tp[1] + h * 0.3)} ${f(b[0] + w * 1.1 + ln * 0.25)},${f(b[1] - h * 0.5)} ${f(b[0] + w * 0.9)},${f(b[1] - h * 0.06)}C${f(b[0] + w * 0.6)},${f(b[1] + h * 0.1)} ${f(b[0] - w * 0.7)},${f(b[1] + h * 0.1)} ${f(b[0] - w)},${f(b[1] - h * 0.1)}Z" fill="${col}"${edge ? ` stroke="${edge}" stroke-width="1.6"` : ''}/>`; };
  C.glow(fl[0], fl[1] - 26, 200, '#ffb050', 0.75); C.glow(fl[0] - 6, fl[1] - 22, 70, '#fff0c0', 0.8);
  C.raw(flame(fl, 64, 21, 16, '#e8802a', '#6a2a08') + flame([fl[0], fl[1] - 2], 42, 13, 10, '#ffc860') + flame([fl[0], fl[1] - 3], 20, 6, 3, '#fff4c8'));
  C.raw(`<ellipse cx="${f(fl[0])}" cy="${f(fl[1] - 5)}" rx="6" ry="8" fill="#5a8ad8" opacity="0.7"/><path d="M${f(wick[0])},${f(wick[1] + 6)}Q${f(wick[0] + 1)},${f(wick[1] - 4)} ${f(wick[0] + 4)},${f(wick[1] - 10)}" fill="none" stroke="#1a0a04" stroke-width="3" stroke-linecap="round"/>`);
  C.raw(flame([tWick[0], tWick[1] + 2], 30, 8, -2, '#f8a040', '#6a2a08') + flame([tWick[0], tWick[1] + 1], 17, 4.5, -1, '#fff0c0'));
  const lk = [fl[0] + 22, fl[1] - 80];
  C.raw(`<path d="M${f(lk[0] - 8)},${f(lk[1] + 12)}C${f(lk[0] - 8)},${f(lk[1])} ${f(lk[0])},${f(lk[1] - 8)} ${f(lk[0] + 8)},${f(lk[1] - 16)}C${f(lk[0] + 8)},${f(lk[1] - 2)} ${f(lk[0] + 4)},${f(lk[1] + 8)} ${f(lk[0] - 8)},${f(lk[1] + 12)}Z" fill="#ffb040" stroke="#6a2a08" stroke-width="1.4" opacity="0.9"/>`);
  P.dry(C, [[lk[0] + 6, lk[1] - 16], [lk[0] + 20, lk[1] - 50], [lk[0] + 4, lk[1] - 90], [lk[0] + 30, lk[1] - 140]], 9, '#8a8278', { dry: 0.8, op: 0.5, bristles: 4, body: false, profile: t => 0.4 + 0.6 * Math.sin(Math.PI * t) });
  return C.svg();
};
