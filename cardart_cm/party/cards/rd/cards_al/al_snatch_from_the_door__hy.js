'use strict';
// Cordial (al_snatch_from_the_door). A hero heals 3; at Death's Door, 5 more.
// Chain: the duelist, at Death's Door, is going through it (a tall black door standing open on a cold light) -> the
// alchemist, heels dug in and leaning back, has him by the wrist in both fists and hauls him back out -> the duelist
// clutches the cordial he has just been given to his chest, its red glowing (the draught that turned him round).
// Stance HAUL (2nd and last): full figure leaning far back, both fists on one line (the duelist's arm) in tension.
// Anchor: the door's sill on the floor line (598); the duelist's feet on the floor, his far foot over the sill; his
// near hand is solved to a point behind him; the alchemist's two fists are solved onto that measured hand and the
// forearm behind it; the bottle is held in the duelist's measured far fist.
// Layers: the cold light beyond the door -> the door leaf swung in -> the far jamb -> floor and the light spilling
// out over it -> the duelist (cold rim on his back) -> the near jamb and lintel (he stands in the opening, so the near
// jamb is drawn over his far foot only where it is behind) -> the cordial in his fist -> the alchemist -> the
// alchemist's fists again over the duelist's wrist -> the duelist's hand over them (his fingers on the alchemist's
// sleeve).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_snatch_from_the_door', { land: [560, 300] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- Death's Door: a stone doorway at the right, the door swung inward, a cold light beyond
  const jL = 790, jR = 1040, lint = 40, gap = [[jL, lint], [jR, lint], [jR, floorY], [jL, floorY]];
  { const gg = 'dg' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="${(jL + jR) / 2 - 20}" cy="330" r="300"><stop offset="0" stop-color="#eef6fa"/><stop offset="0.35" stop-color="#9ab8c8"/><stop offset="1" stop-color="#1a2a36"/></radialGradient>`);
    C.raw(`<path d="${poly(gap)}" fill="url(#${gg})"/>`);
    // cold mist curling in the opening
    P.puffs(C, [(jL + jR) / 2 + 40, floorY - 10], 260, { col: '#dce8ee', shade: '#7a909c', n: 6, w: 90, op: 0.45, drift: -0.2 }); }
  // the door leaf, swung inward on hinges at the right jamb: a narrow trapezoid of black boards, iron straps
  { const lf = [[jR - 96, lint + 26], [jR, lint], [jR, floorY], [jR - 96, floorY - 22]];
    C.raw(`<path d="${poly(lf)}" fill="#14100e" stroke="${INK}" stroke-width="4"/>`);
    for (let i = 1; i < 4; i++) { const x = jR - 96 + 24 * i; C.raw(`<path d="M${x},${lint + 26 - 6.5 * i}L${x},${floorY - 22 + 5.5 * i}" stroke="#2c2622" stroke-width="2.4"/>`); }
    for (const t of [0.16, 0.82]) { const y0 = lint + 26 + (floorY - 22 - lint - 26) * t, y1 = lint + (floorY - lint) * t; C.raw(`<path d="M${jR - 96},${f(y0)}L${jR},${f(y1)}" stroke="${INK}" stroke-width="12"/><path d="M${jR - 96},${f(y0)}L${jR},${f(y1)}" stroke="#4a4640" stroke-width="7"/>`); }
    C.raw(`<path d="M${jR - 96},${lint + 26}L${jR - 96},${floorY - 22}" stroke="#a8c4d0" stroke-width="3" opacity="0.8"/>`); }
  // the doorway's jambs and lintel (behind the duelist: he stands in the opening): dressed stone blocks, lit cold on the inside edge
  { const jw = 56; for (const [x0] of [[jL - jw], [jR]]) { for (let y = lint - 40, i = 0; y < floorY; y += 92, i++) { const yb = Math.min(floorY, y + 92), dx = i % 2 ? 6 : 0;
      C.raw(`<path d="${poly([[x0 - dx, y], [x0 + jw + dx, y], [x0 + jw + dx, yb], [x0 - dx, yb]])}" fill="#3a3632" stroke="${INK}" stroke-width="3.4"/><path d="M${x0 - dx + 4},${y + 5}L${x0 + jw + dx - 4},${y + 5}" stroke="#6a645c" stroke-width="3"/>`); }
      C.raw(`<path d="M${x0 === jR ? jR + 2 : jL - 2},${lint}L${x0 === jR ? jR + 2 : jL - 2},${floorY}" stroke="#b8d0da" stroke-width="3" opacity="0.7"/>`); }
    C.raw(`<path d="${poly([[jL - jw - 20, lint - 40], [jR + jw + 20, lint - 40], [jR + jw + 20, lint], [jL - jw - 20, lint]])}" fill="#46423c" stroke="${INK}" stroke-width="3.4"/><path d="M${jL - jw - 16},${lint - 34}L${jR + jw + 16},${lint - 34}" stroke="#7a746a" stroke-width="3"/>`); }
  // the keystone over the door, carved with a death's head (whose door it is)
  { const kc = [(jL + jR) / 2, lint - 14]; C.raw(`<path d="${poly([[kc[0] - 44, kc[1] - 34], [kc[0] + 44, kc[1] - 34], [kc[0] + 34, kc[1] + 40], [kc[0] - 34, kc[1] + 40]])}" fill="#5a544c" stroke="${INK}" stroke-width="3.4"/>`);
    C.raw(`<path d="${smooth([[kc[0] - 22, kc[1] + 4], [kc[0] - 24, kc[1] - 16], [kc[0], kc[1] - 26], [kc[0] + 24, kc[1] - 16], [kc[0] + 22, kc[1] + 4], [kc[0] + 12, kc[1] + 14], [kc[0] + 12, kc[1] + 26], [kc[0] - 12, kc[1] + 26], [kc[0] - 12, kc[1] + 14]], true, 0.6)}" fill="#8a8478" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${kc[0] - 10}" cy="${kc[1] - 4}" rx="7" ry="8" fill="#1a1612"/><ellipse cx="${kc[0] + 10}" cy="${kc[1] - 4}" rx="7" ry="8" fill="#1a1612"/><path d="M${kc[0] - 3},${kc[1] + 10}l3,-6l3,6z" fill="#1a1612"/><path d="M${kc[0] - 8},${kc[1] + 20}v6M${kc[0]},${kc[1] + 20}v6M${kc[0] + 8},${kc[1] + 20}v6" stroke="#1a1612" stroke-width="2"/><path d="M${kc[0] - 20},${kc[1] - 14}q10,-12 26,-10" stroke="#c0b8a8" stroke-width="2" fill="none"/>`); }
  // the threshold: a worn stone sill
  S.slab(C, jL - 30, jR + 30, floorY - 6, floorY + 6, { col: '#5a5650', inset: 12, bottom: 612 });
  // the light spilling out across the floor toward us
  { const gg = 'sp' + C.id_(); C.def(`<linearGradient id="${gg}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#cfe2ea" stop-opacity="0.55"/><stop offset="1" stop-color="#cfe2ea" stop-opacity="0"/></linearGradient>`);
    C.raw(`<path d="M${jL},${floorY}L${jR},${floorY}L${jR - 120},612L${jL - 420},612Z" fill="url(#${gg})"/>`); }
  // ---- the duelist, in the doorway, leaning in toward the light, his near arm dragged back behind him
  const dsc = 0.98, dbase = { torso: 10, head: 4, thigh_n: -22, shin_n: 12, thigh_f: 24, shin_f: 8 }, dh = ['rapier', 'dagger', 'cape'];
  const D00 = A.hero(C, dbase, { cls: 'duelist', at: [850, 380], scale: dsc, hide: dh });
  const dlow = Math.max(D00.J('foot_n')[1], D00.J('foot_f')[1]) + 6, dat = [850, 380 + floorY - dlow];
  const od = { cls: 'duelist', at: dat, scale: dsc, hide: dh };
  const D0 = A.hero(C, dbase, od), dsh = D0.J('upperarm_n');
  // his far hand at his chest (holding the bottle), his near arm stretched back to the left
  const dfa = A.reach(C, dbase, 'f', [D0.J('head')[0] + 4, D0.J('head')[1] + 120], Object.assign({ bend: [-150, -60] }, od), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const dnb = A.reach(C, dfa.pose, 'n', [dsh[0] - 60, dsh[1] + 150], Object.assign({ bend: [-40, 0] }, od), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const D = A.hero(C, dnb.pose, od), df = D.fist('f'), dpel = D.J('pelvis');
  // the lifeline: a rope knotted round his waist at the small of his back, running back to the alchemist
  const knotP = [dpel[0] - 30 * dsc, dpel[1] - 40 * dsc];
  // ---- the alchemist at the left, leaning far back on the rope, both fists on it
  const asc = 0.98, abase = { torso: -30, head: -4, thigh_n: 26, shin_n: -6, thigh_f: -18, shin_f: 4 }, ao0 = { scale: asc, hide: ['flask'], rot: -2 };
  const A00 = A.hero(C, abase, Object.assign({ at: [300, 380] }, ao0)), alow = Math.max(A00.J('foot_n')[1], A00.J('foot_f')[1]) + 6;
  const ao = Object.assign({ at: [300, 380 + floorY - alow] }, ao0), A0 = A.hero(C, abase, ao), ash = A0.J('upperarm_n');
  // the rope's line: from the knot to a point ahead of his chest; his far fist on it there, his near fist behind it
  const fT = [ash[0] + 150, ash[1] + 70], ru = [knotP[0] - fT[0], knotP[1] - fT[1]], rl = Math.hypot(ru[0], ru[1]), uu = [ru[0] / rl, ru[1] / rl];
  const nT = [fT[0] - uu[0] * 80, fT[1] - uu[1] * 80];
  const af = A.reach(C, abase, 'f', fT, Object.assign({ bend: [-100, 0] }, ao), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  const an = A.reach(C, af.pose, 'n', nT, Object.assign({ bend: [-140, 0] }, ao), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  const R = A.hero(C, an.pose, ao), nf = R.fist('n'), ff = R.fist('f');
  require('fs').appendFileSync(dbg, `snatch knot ${knotP.map(Math.round)} df ${df.map(Math.round)} dfa ${dfa.d.toFixed(1)} dnb ${dnb.d.toFixed(1)} af ${af.d.toFixed(1)} an ${an.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)}\n`);
  // ---- draw: the duelist, the cold rim on his back, the near jamb over him, the bottle
  P.ground(C, D.J('pelvis')[0], 170, floorY + 4, 0.45);
  D.put();
  // the cordial in his far fist, held to his chest, red, glowing, its stopper out
  const bot = A.hold(C, 'al_snatch_from_the_door', [250, 190], [250, 1000], [df[0] + 2, df[1]], 86, 112, { flip: false });
  C.glow(df[0] + 6, df[1] + 90, 70, '#ff6a50', 0.6);
  D.over(['hand_f']);
  // the rope's turns round his waist, over his sash, knotted at the small of his back
  { const hb = A.hull(D.pts('torso')), y0 = knotP[1], ext = yy => { let xl = 1e9, xr = -1e9; for (let i = 0; i < hb.length; i++) { const a = hb[i], b = hb[(i + 1) % hb.length]; if ((a[1] - yy) * (b[1] - yy) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]); xl = Math.min(xl, x); xr = Math.max(xr, x); } } return [xl, xr]; };
    for (const dy of [0, 13]) { const [xl, xr] = ext(y0 + dy); if (!isFinite(xl)) continue; S.rope(C, [[xl - 2, y0 + dy - 3], [(xl + xr) / 2, y0 + dy + 6], [xr + 2, y0 + dy - 2]], 9); }
    const [xl] = ext(y0 + 6); require('fs').appendFileSync(dbg, `waist ${ext(y0).map(Math.round)}\n`); S.knot(C, [xl, y0 + 6], 11, 0.4); }
  // ---- the alchemist
  P.ground(C, R.J('pelvis')[0] + 20, 190, floorY + 4, 0.55);
  R.put();
  // the rope taut from the knot through his two fists, its tail falling to the floor behind him in loose coils
  const tail = [nf[0] - uu[0] * 30, nf[1] - uu[1] * 30];
  for (const [cx0, rx0] of [[tail[0] + 50, 46], [tail[0] + 58, 38]]) { const co = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * 2 * i / 18; co.push([cx0 + rx0 * Math.cos(a), floorY - 6 + 8 * Math.sin(a) - (i > 9 ? 3 : 0)]); } S.rope(C, co, 9); }
  S.rope(C, [knotP, [(knotP[0] + ff[0]) / 2, (knotP[1] + ff[1]) / 2 + 2], ff, nf, tail, [tail[0] - 12, tail[1] + 80], [tail[0] - 2, floorY - 70], [tail[0] + 4, floorY - 10]], 9);
  R.over(['hand_n', 'hand_f']);
  // strain: a few dust scuffs kicked up at his heels
  { const ft = R.J('foot_n'); for (let i = 0; i < 4; i++) P.chip(C, [ft[0] - 20 + i * 14, floorY - 2 - r() * 6], r() * 90, 0.5); }
  return C.svg();
};
