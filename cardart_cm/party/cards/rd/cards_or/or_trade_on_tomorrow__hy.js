'use strict';
// Augur's Fee (or_trade_on_tomorrow; still life; first drawing 2026-12, place and bones by OT, 2026-12-23). An augur's booth on a market street at dusk, lamps lit in the houses. On its counter a great hourglass: an augur's bones, omens of tomorrow, fill the upper bulb -> they run down through the neck -> each comes out below as a coin, and the coins heap up: today's money. Two last bones lie beside it.
// Anchor: the hourglass (centre x X, top disk yT, bottom disk yB, half-width wg(y)). Layers: street, awning, posts -> counter -> bottom disk -> back posts -> glass -> bones -> coins -> glass's front -> front posts -> top disk -> fallen bones.
const T = require('../parts_ort'), K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_trade_on_tomorrow';
  const C = hy.card(id, { land: [520, 230] }); P.inkDefs(C); T.stallStreet(C);
  const X = 560, yT = 96, yB = 528, Rd = 158, ry = 30, gTop = yT + 34, gBot = yB - 24, yN = (gTop + gBot) / 2, Wm = 118, neck = 7;
  // the booth's counter it stands on: boards under a red cloth, its near edge fringed
  T.stallCounter(C, yB - 34, yB + 40);
  P.ground(C, X, Rd + 30, yB + 12, 0.55);
  // ---- the glass's profile: half-width at y (upper bulb from gTop to the neck, the lower bulb its mirror)
  const prof = [0.62, 0.9, 1.0, 0.97, 0.84, 0.62, 0.36, 0.14, 0];
  const wg = y => { const t = y < yN ? (y - gTop) / (yN - gTop) : (gBot - y) / (gBot - yN), u = Math.max(0, Math.min(1, t)) * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(u)), fr = u - i; return neck + (Wm - neck) * (prof[i] * (1 - fr) + prof[i + 1] * fr); };
  const bulb = (y0, y1) => { const L = [], R = []; for (let k = 0; k <= 30; k++) { const y = y0 + (y1 - y0) * k / 30; L.push([X - wg(y), y]); R.push([X + wg(y), y]); } return [...L, ...R.reverse()]; };
  const up = bulb(gTop, yN), lo = bulb(yN, gBot), glass = bulb(gTop, gBot);
  const inside = (p, m = 0) => p[1] > gTop + m && p[1] < gBot - m && Math.abs(p[0] - X) < wg(p[1]) - m;
  const disk = (y, th) => O.litG(C, () => { C.raw(`<path d="M${f(X - Rd)},${f(y)}L${f(X - Rd)},${f(y + th)}A${Rd},${ry} 0 0 0 ${f(X + Rd)},${f(y + th)}L${f(X + Rd)},${f(y)}Z" fill="${C.lin('#4a2c14', '#a87a46', 0, [[0, '#4a2c14'], [0.3, '#a87a46'], [1, '#3a2010']])}" stroke="#140a04" stroke-width="2.6"/>`);
    C.raw(`<ellipse cx="${f(X)}" cy="${f(y)}" rx="${Rd}" ry="${ry}" fill="${C.lin('#c89a62', '#7a5430', 20)}" stroke="#140a04" stroke-width="2.6"/><ellipse cx="${f(X)}" cy="${f(y)}" rx="${Rd - 18}" ry="${ry - 6}" fill="none" stroke="#5a3a1c" stroke-width="1.6" opacity="0.6"/>`);
    for (const k of [-0.5, 0.1, 0.55]) C.raw(`<path d="M${f(X + Rd * k - 30)},${f(y - 4)}q30,-6 70,-2" stroke="#6a4626" stroke-width="1.4" fill="none" opacity="0.6"/>`); });
  disk(yB - 22, 28);
  // posts: four turned posts round the disks; the two behind first
  const post = (x, op = 1) => O.litG(C, () => { const w = 9; C.raw(`<g opacity="${op}"><rect x="${f(x - w)}" y="${f(yT + 20)}" width="${f(2 * w)}" height="${f(yB - yT - 26)}" fill="${C.lin('#4a2e18', '#b88a56', 0, [[0, '#3a2412'], [0.35, '#b88a56'], [1, '#3a2412']])}" stroke="#140a04" stroke-width="2.4"/>`);
    for (const y of [yT + 52, yN - 20, yN + 20, yB - 34]) C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w + 4)}" ry="5" fill="#7a5430" stroke="#140a04" stroke-width="2"/>`); C.raw('</g>'); });
  post(X - Rd * 0.42, 0.85); post(X + Rd * 0.42, 0.85);
  // ---- the glass's back face: a cold dark tint inside its outline
  C.raw(`<path d="${smooth(glass, true, 0.4)}" fill="#1c2026" opacity="0.55"/>`);
  const cu = 'gu' + C.id_(), cl = 'gl' + C.id_(); C.def(`<clipPath id="${cu}"><path d="${smooth(up, true, 0.4)}"/></clipPath><clipPath id="${cl}"><path d="${smooth(lo, true, 0.4)}"/></clipPath>`);
  // ---- the bones in the upper bulb: a heap whose surface dips to a crater over the neck (they are running out)
  const surf = x => { const d = Math.abs(x - X) / Wm; return gTop + 34 + 84 * Math.exp(-d * d * 6); };
  C.raw(`<g clip-path="url(#${cu})"><path d="${O.D([[X - Wm - 5, yN + 5], ...Array.from({ length: 25 }, (_, k) => { const x = X - Wm + 2 * Wm * k / 24; return [x, surf(x) + 6]; }), [X + Wm + 5, yN + 5]], true)}" fill="#4a3e2c"/>`);
  // few and large: finger bones, teeth, one bird's skull on top, piled every way
  for (const [x, y, L2, a, t] of [[-72, 92, 50, 52], [72, 94, 50, -50], [-46, 118, 46, 64], [46, 120, 44, -58], [-6, 118, 46, 78], [14, 104, 50, -66], [-26, 92, 56, 40], [34, 84, 58, -34], [0, 84, 54, 8], [-52, 70, 62, 62], [58, 66, 62, -58], [-20, 62, 34, 70, 1], [22, 58, 62, 18], [-78, 46, 62, 24], [80, 44, 62, -22], [-44, 44, 62, -14], [48, 38, 36, 100, 1], [-86, 22, 60, -38], [88, 20, 58, 40]]) (t ? T.tooth : T.fingerBone)(C, [X + x, gTop + y + 24], L2, a); T.crowSkull(C, [X - 14, gTop + 48], 0.78);
  C.raw('</g>');
  // ---- the coins in the lower bulb: a cone heap (its peak under the neck), dark gold body, coins lying on its slopes
  const peak = [X, yN + 92], foot = gBot - 4, cone = x => Math.min(foot, peak[1] + Math.abs(x - X) * 0.62);
  const coin = (c, a, k = 1, tilt = 0.42) => C.raw(`<g transform="translate(${f(c[0])},${f(c[1])}) rotate(${f(a)}) scale(${f(k)})"><ellipse cx="0" cy="2.4" rx="11" ry="${f(11 * tilt)}" fill="#5a420e" stroke="#1a1004" stroke-width="1.6"/><ellipse cx="0" cy="0" rx="11" ry="${f(11 * tilt)}" fill="#c2993e" stroke="#1a1004" stroke-width="1.6"/><ellipse cx="-1" cy="-0.6" rx="6.5" ry="${f(6.5 * tilt)}" fill="none" stroke="#7a5c1a" stroke-width="1.2"/><path d="M-7,${f(-2 * tilt)}q4,${f(-4 * tilt)} 9,${f(-5 * tilt)}" stroke="#f4dc98" stroke-width="1.3" fill="none"/></g>`);
  C.raw(`<g clip-path="url(#${cl})"><path d="${O.D([[X - Wm - 5, foot + 10], ...Array.from({ length: 33 }, (_, k) => { const x = X - Wm + 2 * Wm * k / 32; return [x, cone(x)]; }), [X + Wm + 5, foot + 10]], true)}" fill="${C.lin('#8a6a24', '#3a2a0a', 90)}"/>`);
  { const cs = []; for (let y = peak[1] + 4; y < foot + 6; y += 11) for (let x = X - Wm; x <= X + Wm; x += 18) { const q = [x + ((y / 11 | 0) % 2) * 9 + (C.r() - 0.5) * 5, y]; if (q[1] >= cone(q[0]) - 3 && inside(q, 4)) cs.push(q); }
    cs.sort((a, b) => a[1] - b[1]); for (const q of cs) coin(q, (C.r() - 0.5) * 30 + (q[0] - X) * 0.12, 0.95 + C.r() * 0.15, 0.36 + C.r() * 0.16); }
  C.raw('</g>');
  // ---- the neck: one bone squeezing through, its lower half already metal; a coin falling below it onto the heap
  { const p = [X, yN - 2]; 
    C.glow(p[0], p[1] + 6, 26, '#f4d890', 0.45);
    coin([X + 2, yN + 46], 64, 1, 0.9); coin([X - 3, yN + 74], -20, 0.95, 0.5);
    for (const dy of [26, 38]) C.raw(`<path d="M${f(X + 1)},${f(yN + dy - 10)}l0,8" stroke="#f4dc98" stroke-width="1.4" opacity="0.5"/>`); }
  // ---- the glass's front: its outline, the neck's thickening, sheen streaks on the left of each bulb, a dark right edge
  O.litG(C, () => C.raw(`<path d="${smooth(glass, true, 0.4)}" fill="#cfe0e8" fill-opacity="0.07" stroke="#10161a" stroke-width="2.6"/>`));
  for (const [y0, y1] of [[gTop + 20, yN - 40], [yN + 40, gBot - 24]]) { const L = []; for (let k = 0; k <= 12; k++) { const y = y0 + (y1 - y0) * k / 12; L.push([X - wg(y) + 16, y]); } C.raw(`<path d="${smooth(L, false, 0.5)}" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.42" stroke-linecap="round"/>`);
    const R = L.map(q => [2 * X - q[0] + 4, q[1]]); C.raw(`<path d="${smooth(R, false, 0.5)}" fill="none" stroke="#0a0e12" stroke-width="5" opacity="0.35"/>`); }
  C.raw(`<ellipse cx="${f(X)}" cy="${f(yN)}" rx="${f(neck + 5)}" ry="6" fill="none" stroke="#10161a" stroke-width="2.2"/>`);
  // ---- the front posts, then the two disks (each a thick turned board: its top face lit, its edge band shaded)
  post(X - Rd * 0.86); post(X + Rd * 0.86);
  disk(yT, 26);
  // ---- two last bones fallen beside it on the stone
  for (const [x, a, k] of [[300, 30, 1.4], [352, -70, 1.25]]) { P.ground(C, x, 22, yB + 20, 0.45); (x < 320 ? T.fingerBone(C, [x - 14, yB + 8], 84, -14) : T.tooth(C, [x + 6, yB + 14], 46, 24)); }
  return C.svg();
};
