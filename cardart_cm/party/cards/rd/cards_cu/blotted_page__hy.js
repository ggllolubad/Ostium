'use strict';
// Blotted Page (curse token, Elementalist). Chain: an open working-book on the desk, both pages filled with close
// rows of small sigils and a drawn circle -> the ink pot has gone over on the right-hand page -> one spreading blot
// has swallowed most of that page, soaking into the paper at its edge, still wet and glossy in the middle, flecks
// thrown round it -> the brush lies where it was dropped. A still life, seen from above at a slant: a page that is
// dead weight now. (Departure from the brief: no hand; the book and the blot are the picture.)
// Anchor: the book's pages (built here: outer edges, bowed top and bottom edges, the gutter); the blot is centred on
// the right page and clipped to it, the pot's mouth set on the page where the blot starts.
// Layers: desk -> cover -> page block -> pages -> working -> blot (clipped) -> pot -> brush.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), { hy, f, poly } = K;
module.exports = () => {
  const C = hy.card('blotted_page', { land: [640, 300] });
  const r = C.r, sm = (pts, cl) => CK.pathD(pts, cl);
  // the desk: dark boards with grain, filling the frame
  C.raw(`<rect x="0" y="0" width="1120" height="612" fill="#2e2016" opacity="0.88"/>`);
  for (let i = 0; i < 9; i++) { const y = 30 + i * 70 + r() * 20; C.raw(`<path d="M0,${f(y)}C300,${f(y + 8)} 700,${f(y - 10)} 1120,${f(y + 4)}" stroke="#1a110a" stroke-width="${f(2 + r() * 2)}" fill="none" opacity="0.5"/>`); }
  // the book: gutter from G0 (far) to G1 (near); each page bows up toward the gutter
  const G0 = [560, 96], G1 = [548, 528], out = { L: [[192, 124], [150, 500]], R: [[930, 112], [960, 488]] };
  const page = (side, lift) => { const [a, b] = out[side], top = [], bot = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10, e = Math.sin(t * Math.PI / 2) ** 2; top.push([a[0] + (G0[0] - a[0]) * t, a[1] + (G0[1] - a[1]) * t - lift * Math.sin(t * Math.PI * 0.5) * (1 - e * 0.6)]); bot.push([b[0] + (G1[0] - b[0]) * t, b[1] + (G1[1] - b[1]) * t - lift * 0.8 * Math.sin(t * Math.PI * 0.5) * (1 - e * 0.6)]); }
    return top.concat(bot.reverse()); };
  // the cover showing round the pages, and the page block's edge along the near side
  C.cel(poly([[126, 112], [574, 80], [990, 98], [1002, 512], [556, 556], [114, 522]]), '#4a1e18', { w: 4, tone: 0.2, hatch: 0.1 });
  for (let k = 0; k < 4; k++) C.raw(`<path d="M${150 - k},${f(500 + 6 + k * 5)}Q350,${f(522 + k * 5)} ${548},${f(528 + 8 + k * 5)}Q760,${f(512 + k * 5)} ${962 + k},${f(488 + 6 + k * 5)}" stroke="#d6c6a2" stroke-width="3" fill="none"/><path d="M${150 - k},${f(500 + 8 + k * 5)}Q350,${f(524 + k * 5)} ${548},${f(528 + 10 + k * 5)}Q760,${f(514 + k * 5)} ${962 + k},${f(488 + 8 + k * 5)}" stroke="#6a5a40" stroke-width="1.2" fill="none"/>`);
  const PL = page('L', 9), PR = page('R', 9);
  C.cel(sm(PL, true), '#e6d8b8', { w: 3.4, tone: 0.12, hatch: 0 });
  C.cel(sm(PR, true), '#ece0c2', { w: 3.4, tone: 0.1, hatch: 0 });
  // the gutter's shadow
  C.raw(`<path d="M${G0[0]},${G0[1]}L${G1[0]},${G1[1]}" stroke="#6a5634" stroke-width="22" opacity="0.28" stroke-linecap="round"/><path d="M${G0[0]},${G0[1]}L${G1[0]},${G1[1]}" stroke="#3a2a18" stroke-width="3" opacity="0.7"/>`);
  // the close working: rows of small hand-drawn sigils on both pages, and a circle with a sign in it on the left
  const ink = '#2a1c14', glyph = (x, y, s) => { const k = Math.floor(r() * 5); const d = [
    `M${f(x)},${f(y)}l${f(s)},${f(-s)}l${f(s * 0.4)},${f(s)}`, `M${f(x)},${f(y - s)}q${f(s)},${f(s * 1.4)} ${f(s * 1.4)},0`, `M${f(x)},${f(y)}l0,${f(-s)}l${f(s)},${f(s * 0.5)}`,
    `M${f(x + s * 0.6)},${f(y - s * 0.5)}m-${f(s * 0.5)},0a${f(s * 0.5)},${f(s * 0.5)} 0 1,0 ${f(s)},0a${f(s * 0.5)},${f(s * 0.5)} 0 1,0 -${f(s)},0`, `M${f(x)},${f(y - s * 0.5)}l${f(s * 1.2)},0M${f(x + s * 0.6)},${f(y - s)}l0,${f(s)}`][k];
    return `<path d="${d}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.85"/>`; };
  const rows = (x0, x1, y0, y1, dx) => { let s = ''; for (let y = y0; y < y1; y += 26) for (let x = x0 + r() * 8; x < x1 - 14; x += 15 + r() * 7) { if (r() < 0.12) { x += 14; continue; } s += glyph(x, y + (x - x0) * dx, 9); } return s; };
  const cL = 'pL' + C.id_(), cR = 'pR' + C.id_(); C.def(`<clipPath id="${cL}"><path d="${sm(PL, true)}"/></clipPath><clipPath id="${cR}"><path d="${sm(PR, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cL})">${rows(214, 520, 150, 250, -0.05)}${rows(214, 520, 410, 490, -0.05)}</g>`);
  C.raw(`<g clip-path="url(#${cL})"><ellipse cx="364" cy="330" rx="96" ry="66" stroke="${ink}" stroke-width="3" fill="none"/><ellipse cx="364" cy="330" rx="74" ry="50" stroke="${ink}" stroke-width="1.6" fill="none"/><path d="M314,330L364,290L414,330L364,370Z M364,290L364,370" stroke="#8a2a1a" stroke-width="3" fill="none"/></g>`);
  C.raw(`<g clip-path="url(#${cR})">${rows(590, 920, 140, 480, 0.02)}</g>`);
  // the blot: one great spreading pool of ink over the right page, its edge soaking out into the paper
  const bc = [742, 300], cB = 'bl' + C.id_();
  const halo = sm(CK.blob(r, bc, 190, 22, 0.42, 0.78, -0.1), true), body = sm(CK.blob(r, [bc[0] - 6, bc[1] + 4], 160, 22, 0.5, 0.76, -0.1), true), wet = sm(CK.blob(r, [bc[0] - 20, bc[1] - 6], 88, 14, 0.4, 0.7), true);
  C.def(`<filter id="${cB}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>`);
  C.raw(`<g clip-path="url(#${cR})"><path d="${halo}" fill="#5a4a5a" opacity="0.45" filter="url(#${cB})"/><path d="${body}" fill="#141018" stroke="#0a080c" stroke-width="2"/><path d="${wet}" fill="#2c2838" opacity="0.7"/>`);
  // flecks and a few arms thrown out from it, and the gloss of the wet middle
  for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = 175 + r() * 80, p = [bc[0] + Math.cos(a) * d, bc[1] + Math.sin(a) * d * 0.76], s = 3 + r() * 9; C.raw(`<path d="${sm(CK.blob(r, p, s, 7, 0.5), true)}" fill="#141018"/>`); }
  C.raw(`<path d="M${bc[0] - 90},${bc[1] - 40}Q${bc[0] - 50},${bc[1] - 92} ${bc[0] + 30},${bc[1] - 86}" stroke="#a8a4c0" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.6"/><path d="M${bc[0] + 52},${bc[1] - 70}l18,4" stroke="#d8d4e8" stroke-width="5" stroke-linecap="round" opacity="0.6"/></g>`);
  // the pot, knocked over at the top of the page, its mouth on the paper where the ink came out
  K.obj(C, 'el_gall_ink', { at: [912, 150], h: 150, rot: -104 });
  // the last of it still running out of the mouth onto the page
  C.raw(`<path d="${sm([[850, 158], [858, 174], [838, 196], [810, 224], [774, 236], [782, 206], [812, 184], [834, 166]], true)}" fill="#141018" stroke="#0a080c" stroke-width="2"/><path d="M842,170Q826,184 812,198" stroke="#a8a4c0" stroke-width="3" fill="none" opacity="0.6"/>`);
  // the brush, dropped across the left page
  const b0 = [250, 452], b1 = [470, 384]; C.raw(`<path d="M${b0[0]},${b0[1]}L${b1[0]},${b1[1]}" stroke="#1a120c" stroke-width="13" stroke-linecap="round"/><path d="M${b0[0]},${b0[1]}L${b1[0]},${b1[1]}" stroke="#8a5a30" stroke-width="8" stroke-linecap="round"/><path d="M${b0[0] + 4},${b0[1] - 2}L${b1[0] - 6},${b1[1] + 1}" stroke="#d8a868" stroke-width="2" opacity="0.7"/>`);
  C.raw(`<path d="M${b1[0]},${b1[1]}l16,-5l4,10z" fill="#b08a3a" stroke="#1a120c" stroke-width="2"/><path d="M${b1[0] + 18},${b1[1] - 1}Q${b1[0] + 48},${b1[1] - 16} ${b1[0] + 70},${b1[1] - 14}Q${b1[0] + 46},${b1[1] + 4} ${b1[0] + 20},${b1[1] + 6}z" fill="#141018" stroke="#0a080c" stroke-width="2"/>`);
  return C.svg();
};
