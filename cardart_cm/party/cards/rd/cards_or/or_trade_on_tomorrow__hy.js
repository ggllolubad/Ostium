'use strict';
// Augur's Fee (still life). Chain: the Augur's knucklebones, her omens of tomorrow, fill the upper bulb of a great
// hourglass -> they run down through the neck one at a time -> each comes out below as a coin, a bone half turned to
// metal in the neck -> the lower bulb heaps with coins: today's money (spend all Omen, gain Thrift). Two last bones
// lie fallen on the stone beside it.
// Anchor: the hourglass, built in its own frame (centre x X, top disk at yT, bottom disk's top face at yB, glass
// half-width profile wg(y) between them). The bones are packed inside the upper bulb's own outline below a crater line
// (each centre tested inside that outline less its size); the coin heap is a cone in the lower bulb, clipped to its
// outline; the neck bone sits on the neck's measured centre. The slab's top face is the floor the bottom disk stands on.
// Layers: wall dark -> the slab (top face at yB) -> the bottom disk (the glass stands on its face) -> the back posts -> the glass's back face (dark tint) -> the bones (back
// to front) -> the coin heap and its coins -> the neck bone and a falling coin -> the glass's front (rim lines, sheen)
// -> the front posts -> the top disk (over the glass's top) -> the fallen bones on the slab.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_trade_on_tomorrow';
  const C = hy.card(id, { land: [520, 230] }); P.inkDefs(C);
  const X = 560, yT = 96, yB = 528, Rd = 158, ry = 30, gTop = yT + 34, gBot = yB - 24, yN = (gTop + gBot) / 2, Wm = 118, neck = 7;
  // the stone ledge it stands on
  S.slab(C, 60, 1060, yB - 34, yB + 40, { col: '#6c665e', inset: 70, bottom: 660 });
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
  { const bones = []; let n = 0; for (let y = yN - 20; y > gTop + 40; y -= 17) for (let x = X - Wm; x <= X + Wm; x += 25) { const q = [x + ((y / 17 | 0) % 2) * 12 + (C.r() - 0.5) * 6, y + (C.r() - 0.5) * 5]; if (inside(q, 12) && q[1] > surf(q[0])) bones.push(q); }
    bones.sort((a, b) => a[1] - b[1]); for (const q of bones) O.knuckle(C, q, (C.r() - 0.5) * 160, 0.95 + C.r() * 0.2); }
  C.raw('</g>');
  // ---- the coins in the lower bulb: a cone heap (its peak under the neck), dark gold body, coins lying on its slopes
  const peak = [X, yN + 92], foot = gBot - 4, cone = x => Math.min(foot, peak[1] + Math.abs(x - X) * 0.62);
  const coin = (c, a, k = 1, tilt = 0.42) => C.raw(`<g transform="translate(${f(c[0])},${f(c[1])}) rotate(${f(a)}) scale(${f(k)})"><ellipse cx="0" cy="2.4" rx="11" ry="${f(11 * tilt)}" fill="#5a420e" stroke="#1a1004" stroke-width="1.6"/><ellipse cx="0" cy="0" rx="11" ry="${f(11 * tilt)}" fill="#c2993e" stroke="#1a1004" stroke-width="1.6"/><ellipse cx="-1" cy="-0.6" rx="6.5" ry="${f(6.5 * tilt)}" fill="none" stroke="#7a5c1a" stroke-width="1.2"/><path d="M-7,${f(-2 * tilt)}q4,${f(-4 * tilt)} 9,${f(-5 * tilt)}" stroke="#f4dc98" stroke-width="1.3" fill="none"/></g>`);
  C.raw(`<g clip-path="url(#${cl})"><path d="${O.D([[X - Wm - 5, foot + 10], ...Array.from({ length: 33 }, (_, k) => { const x = X - Wm + 2 * Wm * k / 32; return [x, cone(x)]; }), [X + Wm + 5, foot + 10]], true)}" fill="${C.lin('#8a6a24', '#3a2a0a', 90)}"/>`);
  { const cs = []; for (let y = peak[1] + 4; y < foot + 6; y += 11) for (let x = X - Wm; x <= X + Wm; x += 18) { const q = [x + ((y / 11 | 0) % 2) * 9 + (C.r() - 0.5) * 5, y]; if (q[1] >= cone(q[0]) - 3 && inside(q, 4)) cs.push(q); }
    cs.sort((a, b) => a[1] - b[1]); for (const q of cs) coin(q, (C.r() - 0.5) * 30 + (q[0] - X) * 0.12, 0.95 + C.r() * 0.15, 0.36 + C.r() * 0.16); }
  C.raw('</g>');
  // ---- the neck: one bone squeezing through, its lower half already metal; a coin falling below it onto the heap
  { const p = [X, yN - 2]; O.knuckle(C, [p[0], p[1] - 10], 90, 0.82);
    const cid = 'nk' + C.id_(); C.def(`<clipPath id="${cid}"><rect x="${f(p[0] - 20)}" y="${f(p[1] - 4)}" width="40" height="30"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><g transform="translate(${f(p[0])},${f(p[1] - 10)}) rotate(90) scale(0.82)"><path d="M-13,-6C-11,-10 -5,-10 -3,-7C0,-5.5 3,-5.5 5,-7.5C8,-10.5 13,-9 13.5,-4C14,0 14,3 12.5,6.5C10,10 5,9.5 3,7C0,5.5 -2,5.5 -4,7.5C-7,10.5 -12.5,9.5 -13.5,5C-14.2,1 -14.2,-3 -13,-6Z" fill="#c2993e" stroke="#1a0f08" stroke-width="2.2"/></g></g>`);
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
  for (const [x, a, k] of [[300, 30, 1.4], [352, -70, 1.25]]) { P.ground(C, x, 22, yB + 20, 0.45); O.knuckle(C, [x, yB + 10], a, k); }
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_tt.txt', JSON.stringify({ yN, peak }));
  return C.svg();
};
