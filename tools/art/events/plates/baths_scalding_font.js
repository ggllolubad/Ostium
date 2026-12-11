'use strict';
// The Scalding Font (Boiling Baths): a carved stone font for washing the newborn, on a pedestal, the water at a rolling
// boil and running over the rim; a child's silver cup floating and turning in the middle; wet tiles and a towel rail.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('baths_scalding_font', { room: 'baths_pool', crop: { cx: 0.58, zoom: 1.4, cy: 0.45, dim: 0.55 }, light: '#ffe0b8' });
  // the tiled floor, wet, catching the light
  C.raw(`<path d="M-10,860L1210,830L1210,1090L-10,1090Z" fill="#3a3430" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(-200 + i * 180)},1090L${f(200 + i * 110)},${f(845 - i * 2)}" stroke="#141010" stroke-width="3" opacity="0.7"/>`);
  for (const y of [890, 950, 1030]) C.raw(`<path d="M-10,${y}L1210,${y - 20}" stroke="#141010" stroke-width="3" opacity="0.7"/>`);
  C.raw(`<path d="M300,960q200,-30 400,10q140,20 300,-10" stroke="#c8c0b0" stroke-width="5" fill="none" opacity="0.3"/>`);
  // the towel rail behind on the right, linen hanging from it
  C.cel(poly([[760, 420], [1150, 400], [1150, 418], [760, 438]]), '#6a4a30', { w: 5 });
  for (const x of [780, 1130]) C.cel(poly([[x - 8, 420], [x + 8, 420], [x + 8, 848], [x - 8, 848]]), '#5a3e28', { w: 5 });
  C.cel(smooth([[860, 420], [1010, 412], [1020, 520], [1004, 700], [960, 690], [930, 720], [880, 700], [860, 560]], true, 0.4), '#c8bea8', { w: 5, shadow: F.crescent([[860, 420], [1010, 412], [1020, 520], [1004, 700], [960, 690], [930, 720], [880, 700], [860, 560]], 40), rim: [-3, -3] });
  for (const x of [900, 950, 990]) C.line(`M${x},430Q${x + 6},560 ${x - 4},690`, { w: 2.4, col: '#6a6050', op: 0.7 });
  // the pedestal and the font's bowl, carved with a band of leaves (pattern only)
  C.shadowAt(470, 880, 230, 30, 0.7);
  C.cel(smooth([[380, 880], [400, 840], [430, 760], [440, 640], [500, 640], [510, 760], [540, 840], [560, 880]], true, 0.4), '#7a706a', { w: 6, shadow: F.crescent([[380, 880], [400, 840], [430, 760], [440, 640], [500, 640], [510, 760], [540, 840], [560, 880]], 34), rim: [-3, -3] });
  C.cel(T.box([470, 886], 110, 14), '#5a524c', { w: 5 });
  const c = [470, 470], rx = 250, ry = 70;
  C.cel(`M${c[0] - rx},${c[1]}C${c[0] - rx + 10},${c[1] + 150} ${c[0] - 90},${c[1] + 190} ${c[0]},${c[1] + 192}C${c[0] + 90},${c[1] + 190} ${c[0] + rx - 10},${c[1] + 150} ${c[0] + rx},${c[1]}Z`, '#8a807a', { w: 6.5, shadow: F.crescent([[c[0] - rx, c[1]], [c[0] - rx + 30, c[1] + 120], [c[0] - 90, c[1] + 188], [c[0] + 90, c[1] + 188], [c[0] + rx - 30, c[1] + 120], [c[0] + rx, c[1]]], 70), rim: [-4, -4], rimW: 8 });
  for (let i = 0; i < 9; i++) { const x = c[0] - 200 + i * 50; C.raw(`<path d="M${x},${c[1] + 70}q14,-26 28,0q-14,26 -28,0Z" fill="none" stroke="#3a3430" stroke-width="3"/>`); }
  // the rim and the boiling water, slopping over
  C.raw(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" fill="#9a908a" stroke="${INK}" stroke-width="6"/><ellipse cx="${c[0]}" cy="${c[1] + 4}" rx="${rx - 22}" ry="${ry - 16}" fill="#5a6a6a"/>`);
  // the boil: the surface heaving in domes and chopped into lit crests
  { let ch = ''; for (let i = 0; i < 40; i++) { const a = C.r() * Math.PI * 2, rr = Math.sqrt(C.r()), x = c[0] + Math.cos(a) * (rx - 40) * rr, y = c[1] + 4 + Math.sin(a) * (ry - 24) * rr, w = 8 + C.r() * 10; ch += `M${f(x - w)},${f(y)}q${f(w)},${f(-w * 0.6)} ${f(w * 2)},0`; }
    C.raw(`<path d="${ch}" fill="none" stroke="#c8dcd8" stroke-width="2.5" opacity="0.7"/>`);
    for (const [dx, dy, r] of [[-140, 2, 26], [-60, 18, 32], [90, 14, 30], [170, 0, 22], [-10, -14, 20]]) { const x = c[0] + dx, y = c[1] + dy; C.raw(`<path d="M${f(x - r)},${f(y)}Q${f(x)},${f(y - r * 0.9)} ${f(x + r)},${f(y)}Z" fill="#7a8e8a" stroke="${INK}" stroke-width="3"/><path d="M${f(x - r * 0.6)},${f(y - r * 0.2)}Q${f(x - r * 0.2)},${f(y - r * 0.62)} ${f(x + r * 0.2)},${f(y - r * 0.5)}" fill="none" stroke="#eef6f2" stroke-width="4" stroke-linecap="round"/>`); } }
  // the overflow: sheets of water sliding down the bowl and the pedestal, steaming, pooling on the tiles
  for (const [x, l] of [[c[0] - 200, 70], [c[0] - 90, 120], [c[0] + 130, 90], [c[0] + 220, 50]]) { const y = c[1] + (Math.abs(x - c[0]) > 180 ? 30 : 60);
    C.raw(`<path d="M${x - 26},${y - 6}C${x - 30},${y + l * 0.3} ${x - 10},${y + l * 0.7} ${x - 18},${y + l}L${x + 10},${y + l}C${x + 20},${y + l * 0.6} ${x + 24},${y + l * 0.3} ${x + 22},${y - 6}Z" fill="#a8c0be" opacity="0.3"/><path d="M${x - 10},${y}C${x - 12},${y + l * 0.4} ${x},${y + l * 0.7} ${x - 4},${y + l}" stroke="#eef6f4" stroke-width="3" fill="none" opacity="0.8"/>`);
    T.puffs(C, x, y + l * 0.5, 200, 40, { op: 0.4, n: 7, drift: 10, col: '#f0ece4' }); }
  C.raw(`<ellipse cx="${c[0] - 70}" cy="880" rx="170" ry="22" fill="#8aa0a0" opacity="0.45"/>`); T.puffs(C, c[0] - 70, 880, 200, 60, { op: 0.3, n: 8, col: '#f0ece4' });
  C.raw(`<path d="M260,870q40,-20 90,0" stroke="#9ab0ae" stroke-width="10" fill="none" opacity="0.6"/>`);
  // the silver cup afloat, tipped on its side, turning
  const cp = [c[0] + 30, c[1] - 6];
  C.raw(`<g transform="translate(${cp[0]} ${cp[1]}) scale(1.5) translate(${-cp[0]} ${-cp[1]})">`);
  C.cel(smooth([[cp[0] - 34, cp[1] - 26], [cp[0] + 30, cp[1] - 34], [cp[0] + 38, cp[1] + 8], [cp[0] - 30, cp[1] + 14]], true, 0.4), '#b8bcc0', { w: 5, shadow: T.shO([cp[0] + 4, cp[1] - 40]), rim: [-3, -3], rimCol: '#ffffff' });
  C.raw(`<ellipse cx="${cp[0] + 36}" cy="${cp[1] - 12}" rx="9" ry="22" transform="rotate(-10 ${cp[0] + 36} ${cp[1] - 12})" fill="#3a3e42" stroke="${INK}" stroke-width="4"/><path d="M${cp[0] - 36},${cp[1] - 14}q-22,-4 -20,14q4,12 18,10" stroke="${INK}" stroke-width="8" fill="none"/><path d="M${cp[0] - 36},${cp[1] - 14}q-22,-4 -20,14q4,12 18,10" stroke="#b8bcc0" stroke-width="4" fill="none"/>`);
  C.raw(`<path d="M${cp[0] - 24},${cp[1] - 22}L${cp[0] + 20},${cp[1] - 28}" stroke="#ffffff" stroke-width="4" opacity="0.8"/>`);
  C.raw('</g>'); C.glow(cp[0], cp[1] - 10, 120, '#ffffff', 0.4);
  // the steam
  C.haze(470, 360, 560, 300, '#f0ece4', 0.55); C.haze(430, 220, 380, 260, '#f0ece4', 0.35);
  C.safe('cup', cp[0], cp[1]);
  return C.svg();
};
