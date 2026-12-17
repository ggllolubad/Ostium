'use strict';
// Quicksilver. A still life. Chain: an hourglass stands on the stone, filled not with sand but with quicksilver -> the
// bright metal will not wait to fall: what is left of it stands in the upper bulb with its skin drawn up round, and
// races through the neck in one hard thread -> it strikes the pool in the lower bulb and leaps back up in a crown of
// mirror beads -> a few beads of it have got out and lie on the stone at its foot (gains 3 Momentum).
// Anchors: the glass is painted in the bulbs' own traced outlines (trace/fl_haste.json: the see-through part of the
// cut-out); each body of quicksilver is the traced bulb below its level, so it lies against the glass; the stone is
// placed from the hourglass's foot.
// Layers: stone -> hourglass -> (in each traced bulb) the glass's depth, the quicksilver, the thread and its crown ->
// the glass's catch-lights over all -> beads on the stone.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_haste', { land: [560, 280] });
  P.inkDefs(C);
  const id = 'fl_haste', s = 0.47, a = 6, ip = [330, 583], cp = [548, 296], H = { at: A.at(ip, cp, a, s) }, foot = H.at([330, 1150]);
  S.slab(C, foot[0] - 420, foot[0] + 430, foot[1] - 44, foot[1] + 26, { inset: 60 });
  P.ground(C, foot[0], 190, foot[1] - 2, 0.55);
  A.pin(C, id, ip, cp, a, s);
  const top = A.traced(id, 'bulb_top'), bot = A.traced(id, 'bulb_bot'), SV = A.qsFill(C);
  const ct = 'ht' + C.id_(), cb = 'hb' + C.id_(), dT = smooth(top.filter((_, i) => i % 3 === 0), true, 0.7), dB = smooth(bot.filter((_, i) => i % 3 === 0), true, 0.7);
  C.def(`<clipPath id="${ct}"><path d="${dT}"/></clipPath><clipPath id="${cb}"><path d="${dB}"/></clipPath>`);
  // the width of a bulb at a height, from its own traced outline
  const span = (poly2, y) => { const xs = []; for (let i = 0; i < poly2.length; i++) { const p = poly2[i], q = poly2[(i + 1) % poly2.length]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) xs.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); } return [Math.min(...xs), Math.max(...xs)]; };
  const yT = 470, yB = 806, [tl, tr] = span(top, yT), [bl, br] = span(bot, yB), nx = 330;
  A.inImg(C, ip, cp, a, s, C2 => {
    // the glass: a dark clear depth in each bulb, the wall darker where it turns away at the sides
    for (const [cl, d] of [[ct, dT], [cb, dB]]) C2.raw(`<g clip-path="url(#${cl})"><path d="${d}" fill="#182a2e" opacity="0.62"/><path d="${d}" fill="none" stroke="#060e10" stroke-width="54" opacity="0.5"/><path d="${d}" fill="none" stroke="#9fc0c4" stroke-width="10" opacity="0.5"/></g>`);
    // what is left in the upper bulb: its skin drawn up into a dome, the metal lying against the glass below it
    C2.raw(`<g clip-path="url(#${ct})"><rect x="0" y="${yT}" width="662" height="400" fill="${SV}"/><path d="M${tl},${yT + 6}C${tl + 50},${yT - 62} ${tr - 50},${yT - 62} ${tr},${yT + 6}L${tr},${yT + 40}L${tl},${yT + 40}Z" fill="${SV}"/><path d="M${tl + 6},${yT + 4}C${tl + 54},${yT - 58} ${tr - 54},${yT - 58} ${tr - 6},${yT + 4}" fill="none" stroke="${INK}" stroke-width="7"/><path d="M${tl + 44},${yT - 12}C${tl + 110},${yT - 38} ${nx + 10},${yT - 42} ${nx + 70},${yT - 34}" fill="none" stroke="#ffffff" stroke-width="15" stroke-linecap="round"/><path d="M${nx + 110},${yT - 26}L${nx + 150},${yT - 14}" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/><path d="M${nx - 86},${yT + 40}L${nx - 12},${yT + 136}" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.8"/><path d="M${nx + 96},${yT + 34}L${nx + 20},${yT + 130}" stroke="#0e1216" stroke-width="12" stroke-linecap="round" opacity="0.6"/></g>`);
    // the thread through the neck and down the lower bulb: hard, bright, a dark edge to it
    C2.raw(`<path d="M${nx - 9},596L${nx + 9},596L${nx + 6},${yB}L${nx - 6},${yB}Z" fill="#e9eef2" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${nx + 3},600L${nx + 2.5},${yB - 4}" stroke="#2a323a" stroke-width="4"/><path d="M${nx - 4},604L${nx - 3},${yB - 30}" stroke="#ffffff" stroke-width="3.5" stroke-dasharray="70 16 30 12"/>`);
    // the pool in the lower bulb, lying in the bulb's own outline
    C2.raw(`<g clip-path="url(#${cb})"><rect x="0" y="${yB}" width="662" height="200" fill="${SV}"/><ellipse cx="${(bl + br) / 2}" cy="${yB + 2}" rx="${(br - bl) / 2}" ry="26" fill="#d6dde3" stroke="${INK}" stroke-width="6"/><ellipse cx="${(bl + br) / 2 - 20}" cy="${yB - 2}" rx="${(br - bl) / 2 * 0.62}" ry="13" fill="#f8fbfd"/><ellipse cx="${nx}" cy="${yB + 4}" rx="62" ry="13" fill="none" stroke="#39424a" stroke-width="6"/><path d="M${bl + 30},${yB + 46}Q${nx},${yB + 84} ${br - 30},${yB + 46}" fill="none" stroke="#0e1216" stroke-width="16" opacity="0.55"/></g>`);
    // the crown it throws up where the thread strikes: tongues of the metal and the beads flung off them
    A.burst(C2, [nx, yB - 2], 170, { dir: -Math.PI / 2, spread: 2.5, n: 6, drops: 0, sag: 0.34, heart: 0.2, wk: 1.25, col: A.QS, shift: 3 });
    for (const [x, y, r, el] of [[nx - 112, yB - 128, 34, 1], [nx + 104, yB - 160, 24, 1], [nx - 30, yB - 196, 16, 1.1], [nx + 158, yB - 70, 40, 0.9], [nx - 170, yB - 56, 20, 1], [nx + 50, yB - 110, 11, 1]]) A.qbead(C2, x, y, r, el);
    // the glass over everything inside it: long hard catch-lights down the near side of each bulb, a window's light on the far side
    for (const [y0, y1, cl] of [[300, 470, ct], [680, 850, cb]]) C2.raw(`<g clip-path="url(#${cl})"><path d="M150,${y0 + 10}C128,${y0 + 60} 128,${y1 - 60} 152,${y1}" fill="none" stroke="#ffffff" stroke-width="13" stroke-linecap="round" opacity="0.92"/><path d="M186,${y0 + 4}C172,${y0 + 40} 170,${y0 + 80} 176,${y0 + 104}" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.7"/><path d="M506,${y0 + 30}L530,${y0 + 60}L524,${y0 + 124}L500,${y0 + 96}Z" fill="#ffffff" opacity="0.32"/></g>`);
  });
  // beads of it that have got out, lying on the stone at its foot
  for (const [dx, dy, r] of [[-262, 2, 19], [-214, 16, 8], [244, 10, 13], [292, 0, 6]]) { C.raw(`<ellipse cx="${f(foot[0] + dx + 3)}" cy="${f(foot[1] + dy + r * 0.8)}" rx="${f(r * 1.2)}" ry="${f(r * 0.32)}" fill="#000" opacity="0.45"/>`); A.qbead(C, foot[0] + dx, foot[1] + dy, r, 0.86); }
  return C.svg();
};
