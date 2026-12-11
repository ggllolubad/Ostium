'use strict';
// The Abbess's Confessional (Drowned Kingdom): "A confessional booth. Behind the grille, a woman's voice offers
// absolution, for a price." A carved confessional in a side aisle: three bays under a cornice of pointed pinnacles, the
// two penitents' bays hung with dark curtains, the priest's stall in the middle shut by a door with a broad grille set
// in it. Behind the grille a pale veiled head in a cold light that is not a candle. A coin dish set out on the ledge.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('abbess_ghost', { room: 'nave', crop: { cx: 0.7, zoom: 1.5, cy: 0.42, dim: 0.42 }, light: '#d8e8e4' });
  C.floor(950, '#141a1a');
  C.grime = 0.1;
  const wood = '#2a1a10', wl = '#4a3220', X0 = 150, X1 = 1050, top = 370, base = 960, b1 = 420, b2 = 780;
  const cel = (pts, col, k, o = {}) => C.cel(poly(pts), col, Object.assign({ w: 6, shadow: F.crescent(pts, k, undefined, 0.2), hatch: 0.2, rim: [-3, -3] }, o));
  C.shadowAt(600, base + 6, 520, 30, 0.7);
  // the body of the booth
  cel([[X0, top], [X1, top], [X1, base], [X0, base]], wood, 120);
  // pointed pinnacles along the cornice, a cross over the middle
  cel([[X0 - 20, top - 40], [X1 + 20, top - 40], [X1 + 20, top + 10], [X0 - 20, top + 10]], wl, 10);
  for (const x of [X0 + 20, b1, 600, b2, X1 - 20]) { cel([[x - 26, top - 40], [x, top - (x === 600 ? 260 : 170)], [x + 26, top - 40]], wl, 10);
    for (let i = 1; i < 4; i++) { const y = top - 40 - i * (x === 600 ? 52 : 34); C.raw(`<path d="M${x - 26 + i * 6},${y}q-14,-6 -10,-18M${x + 26 - i * 6},${y}q14,-6 10,-18" stroke="${INK}" stroke-width="5" fill="none"/>`); } }
  C.raw(`<path d="M600,${top - 260}L600,${top - 330}M574,${top - 304}L626,${top - 304}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M600,${top - 260}L600,${top - 330}M574,${top - 304}L626,${top - 304}" stroke="#6a5038" stroke-width="7" stroke-linecap="round"/>`);
  // the two side bays: pointed arches, curtains hanging in them
  for (const [a, b] of [[X0 + 40, b1 - 30], [b2 + 30, X1 - 40]]) { const m = (a + b) / 2;
    C.raw(`<path d="M${a},${base}L${a},${top + 160}Q${a},${top + 50} ${m},${top + 40}Q${b},${top + 50} ${b},${top + 160}L${b},${base}Z" fill="#0c0806" stroke="${INK}" stroke-width="6"/>`);
    const cur = [[a + 8, top + 120], [b - 8, top + 120], [b - 4, base - 20], [a + 4, base - 20]];
    C.cel(smooth(cur, true, 0.2), '#3a1418', { w: 5, shadow: F.crescent(cur, 40, undefined, 0.2), hatch: 0.3 });
    for (let i = 1; i < 6; i++) { const x = a + (b - a) * i / 6; C.line(`M${f(x)},${top + 124}Q${f(x + 10)},${(top + base) / 2} ${f(x - 4)},${base - 24}`, { w: 3, op: 0.7 }); }
    C.raw(`<path d="M${a},${top + 120}L${b},${top + 120}" stroke="${INK}" stroke-width="12"/><path d="M${a},${top + 120}L${b},${top + 120}" stroke="#6a5038" stroke-width="5"/>`); }
  // the priest's door between them, the grille in its upper half
  C.raw(`<path d="M${b1 + 30},${base}L${b1 + 30},${top + 150}Q${b1 + 30},${top + 40} 600,${top + 30}Q${b2 - 30},${top + 40} ${b2 - 30},${top + 150}L${b2 - 30},${base}Z" fill="#20140a" stroke="${INK}" stroke-width="6"/>`);
  const G = [600, top + 230], gw = 120, gh = 150;
  C.raw(`<rect x="${G[0] - gw}" y="${G[1] - gh}" width="${gw * 2}" height="${gh * 2}" fill="#030506" stroke="${INK}" stroke-width="8"/>`);
  // behind the grille: a pale veiled head and shoulders in a cold light
  C.glow(G[0], G[1], 200, '#c8e8e4', 0.7);
  C.raw(`<g opacity="0.8"><path d="M${G[0] - 100},${G[1] + gh}Q${G[0] - 90},${G[1] + 40} ${G[0] - 50},${G[1] + 10}Q${G[0] - 60},${G[1] - 100} ${G[0]},${G[1] - 120}Q${G[0] + 60},${G[1] - 100} ${G[0] + 50},${G[1] + 10}Q${G[0] + 90},${G[1] + 40} ${G[0] + 100},${G[1] + gh}Z" fill="#c8dcd8"/><ellipse cx="${G[0] + 6}" cy="${G[1] - 40}" rx="36" ry="48" fill="#4a5a58"/></g>`);
  for (let i = 0; i <= 6; i++) { const x = G[0] - gw + i * (gw * 2 / 6); C.raw(`<path d="M${f(x)},${G[1] - gh}L${f(x)},${G[1] + gh}" stroke="${INK}" stroke-width="10"/><path d="M${f(x)},${G[1] - gh}L${f(x)},${G[1] + gh}" stroke="#6a5038" stroke-width="4"/>`); }
  for (let j = 0; j <= 7; j++) { const y = G[1] - gh + j * (gh * 2 / 7); C.raw(`<path d="M${G[0] - gw},${f(y)}L${G[0] + gw},${f(y)}" stroke="${INK}" stroke-width="10"/><path d="M${G[0] - gw},${f(y)}L${G[0] + gw},${f(y)}" stroke="#6a5038" stroke-width="4"/>`); }
  // the ledge under the grille, the coin dish set out on it
  cel([[G[0] - 150, G[1] + gh + 20], [G[0] + 150, G[1] + gh + 20], [G[0] + 160, G[1] + gh + 50], [G[0] - 160, G[1] + gh + 50]], wl, 8);
  C.raw(`<ellipse cx="${G[0]}" cy="${G[1] + gh + 14}" rx="60" ry="16" fill="#6a6a68" stroke="${INK}" stroke-width="4"/>`); T.coins(C, [[G[0] - 14, G[1] + gh + 8], [G[0] + 16, G[1] + gh + 6], [G[0], G[1] + gh + 12]], 0, 3, { size: 12 });
  // carved panels in the door below the ledge
  for (const [x0, x1] of [[b1 + 60, 590], [610, b2 - 60]]) C.raw(`<path d="M${x0},${base - 30}L${x0},${G[1] + gh + 110}Q${(x0 + x1) / 2},${G[1] + gh + 70} ${x1},${G[1] + gh + 110}L${x1},${base - 30}Z" fill="none" stroke="#120a04" stroke-width="6"/>`);
  // the cold light from the grille falling on the floor before it
  C.lightPool(G[0], base, 300, '#c8e8e4', 0.3);
  C.safe('grille', G[0], G[1]);
  return C.svg();
};
