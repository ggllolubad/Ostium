'use strict';
// parts_grip.js (director, 2026-12-22): the Bulwark's gauntlet closed on an edge or a strap, for every card where his plain fist lay ON a door or shield instead of holding it.
// (2026-12-22: no halo of its own any more: it washed out the forearm that runs into the hand)
// overEdge(C, p, deg, k, { n, back }): plated fingers hooked over an edge at p; deg = the way the fingers point across the face we see (90 = down over a top edge, 180 = leftward over a right-hand edge);
//   k = 1 beside a figure at scale 1.0 (four fingers about 58 px wide). The knuckle plate sits behind the edge: draw the figure and his forearm first (ending just behind the edge), then the door, then overEdge.
// strapGrip(C, p, deg, k): a leather enarme bolted to boards, both ends seen, for a fist to close on: draw it, then R.top('n', ['hand']) over its middle. deg = the strap's own direction.
const K = require('./r2kit'), { f, smooth } = K, X = require('./parts_x1'), D2 = Math.PI / 180;
const body = X.body;
const line = (C, q, w, c, op = 1) => C.raw(`<path d="${smooth(q, false, 0.8)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
const riv = (C, p, R) => C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R)}" fill="#c8c4b8" stroke="#12151a" stroke-width="1.8"/>`);
function overEdge(C, p, deg, k = 1, { n = 4, lit = '#e8e0cc', flip = false, free = false } = {}) {
  // 2026-12-30 (Cole: added hands "oddly large"): beside a figure the gauntlet is never wider than his own fist. C._bwS = his scale (parts_bw.him); o.free: a close-up of its own
  if (!free && C._bwS) k = Math.min(k, 1.0 * C._bwS); const s = 0.4 * k; C.raw(`<g><g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(deg - 90)}) scale(${f(s * (flip ? -1 : 1))},${f(s)})">`);
  const O = { col: '#807c74', dark: '#15130f', lite: lit, w: 9, r: 14, sh: [-8, 8], kl: 0.7 };
  body(C, smooth([[-72, 2], [-76, -36], [-34, -58], [44, -58], [80, -36], [74, 4], [0, 12]], true, 0.6), O); line(C, [[-64, -22], [0, -34], [68, -22]], 6, '#15130f', 0.7);
  for (let i = n - 1; i >= 0; i--) { const x = -54 + i * 36, L = [62, 74, 70, 56][i], d = smooth([[x - 16, -12], [x + 16, -14], [x + 18, L * 0.4], [x + 14, L * 0.86], [x, L], [x - 14, L * 0.86], [x - 18, L * 0.4]], true, 0.6);
    C.raw(`<path d="${d}" transform="translate(8,12)" fill="#0a0705" opacity="0.5"/>`); body(C, d, { ...O, col: i % 2 ? '#8c877e' : '#7b776f', w: 8, r: 9, sh: [-5, 7] });
    for (const t of [0.2, 0.56]) { line(C, [[x - 15, L * t], [x, L * t + 7], [x + 15, L * t]], 6, '#15130f', 0.9); line(C, [[x - 12, L * t + 8], [x, L * t + 14], [x + 12, L * t + 8]], 3.4, lit, 0.6); } riv(C, [x, -1], 4.6); }
  C.raw('</g></g>');
}
function strapGrip(C, p, deg, k = 1, { len = 96, col = '#6a4428' } = {}) {
  C.raw(`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(deg)}) scale(${f(k)})">`); const h = len / 2;
  C.raw(`<path d="M${-h},6Q0,30 ${h},6L${h},16Q0,46 ${-h},16Z" fill="#050302" opacity="0.5"/>`);
  body(C, smooth([[-h - 12, -9], [-h + 6, -10], [0, -22], [h - 6, -10], [h + 12, -9], [h + 12, 9], [h - 6, 9], [0, -2], [-h + 6, 9], [-h - 12, 9]], true, 0.5), { col, dark: '#1a0d06', lite: '#e8c48c', w: 5, r: 6, sh: [0, 5], kl: 0.7 });
  line(C, [[-h, -5], [0, -17], [h, -5]], 1.8, '#d8b080', 0.6); for (const s of [-1, 1]) { riv(C, [s * (h + 3), 0], 5); } C.raw('</g>');
}
module.exports = { overEdge, strapGrip };
