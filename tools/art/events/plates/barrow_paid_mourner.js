'use strict';
// The Paid Mourner (Hollow Barrow): a veiled woman kneeling at a sealed tomb door with her forehead against the stone,
// one hand flat on it, seen from behind so the veil hides her; her purse and a guttered candle on the floor beside her,
// her breath showing on the cold stone.
const { plate, smooth, poly, f, INK } = require('../plate');
module.exports = () => {
  const C = plate('barrow_paid_mourner', { room: 'barrow_tomb', crop: { cx: 0.42, zoom: 1.35, cy: 0.55, dim: 0.6 }, light: '#c4d0cc' });
  const FL = 940, pal = C.pal;
  C.shade(600, 1080, 0.5);
  // the barrow wall the tomb is cut into, turning away at its left edge where the passage runs on
  const wall = poly([[330, -10], [1210, -10], [1210, FL], [330, FL], [300, FL - 10], [300, 0]]);
  C.cel(wall, '#34322c', { w: 6, shadow: poly([[300, -10], [360, -10], [360, FL], [300, FL]]), hatch: 0.3 });
  for (let r = 0; r < 11; r++) { const y = r * 88 - 20; let x = 330 + (r % 2) * 60 - 120;
    while (x < 1210) { const w = 110 + C.r() * 70; C.raw(`<path d="M${f(Math.max(330, x))},${f(y)}L${f(x + w)},${f(y + (C.r() - 0.5) * 6)}M${f(x + w)},${f(y)}L${f(x + w + (C.r() - 0.5) * 6)},${f(y + 88)}" stroke="#16140f" stroke-width="3" opacity="0.7"/>`); x += w; } }
  // the door: a heavy lintel and posts, two slabs meeting at a seam, carved panels, an iron bar and a lead seal
  const stone = '#5a5850';
  C.cel(poly([[452, 110], [1120, 98], [1126, 196], [446, 206]]), stone, { shadow: poly([[440, 172], [1130, 162], [1130, 210], [440, 210]]), w: 7, rim: [-3, -4] });
  for (const [x0, x1] of [[462, 546], [1030, 1112]]) C.cel(poly([[x0, 200], [x1, 196], [x1 + 4, FL + 6], [x0 - 4, FL + 6]]), stone, { shadow: poly([[x1 - 26, 190], [x1 + 10, 190], [x1 + 10, FL + 10], [x1 - 26, FL + 10]]), w: 7 });
  const slab = (x0, x1, c) => C.cel(poly([[x0, 204], [x1, 202], [x1, FL], [x0, FL]]), c, { shadow: poly([[x1 - 40, 190], [x1 + 4, 190], [x1 + 4, FL + 4], [x1 - 40, FL + 4]]), w: 6, hatch: 0.25 });
  slab(546, 788, '#545248'); slab(788, 1030, '#4e4c46');
  for (const [x0, x1] of [[572, 764], [812, 1006]]) { C.raw(`<rect x="${x0}" y="236" width="${x1 - x0}" height="${FL - 276}" fill="none" stroke="#24221e" stroke-width="5"/><rect x="${x0 + 4}" y="240" width="${x1 - x0}" height="${FL - 276}" fill="none" stroke="#8a887e" stroke-width="2" opacity="0.45"/>`);
    let k = ''; for (let y = 266; y < FL - 70; y += 52) k += `M${x0 + 22},${y}q${f((x1 - x0) / 4 - 11)},22 ${f((x1 - x0) / 2 - 22)},0t${f((x1 - x0) / 2 - 22)},0`;
    C.raw(`<path d="${k}" fill="none" stroke="#24221e" stroke-width="3.5" opacity="0.35"/>`); }
  C.raw(`<path d="M788,204L788,${FL}" stroke="${INK}" stroke-width="7"/>`);
  for (let i = 0; i < 16; i++) C.raw(`<ellipse cx="${f(550 + C.r() * 480)}" cy="${f(FL - 30 - C.r() * 170)}" rx="${f(18 + C.r() * 40)}" ry="${f(8 + C.r() * 18)}" fill="#26301f" opacity="0.4"/>`);
  const BY = 690;
  C.cel(poly([[536, BY - 22], [1044, BY - 30], [1044, BY + 18], [536, BY + 26]]), '#26221e', { w: 6, shadow: poly([[530, BY + 2], [1050, BY - 6], [1050, BY + 30], [530, BY + 30]]), rim: [-2, -3] });
  for (const x of [580, 690, 900, 1000]) C.raw(`<circle cx="${x}" cy="${f(BY - (x - 536) * 0.016)}" r="9" fill="#5a524a" stroke="${INK}" stroke-width="3"/>`);
  C.cel(`M788,${BY - 50}a48,48 0 1,0 0.1,0Z`, '#6e7074', { w: 6, shadow: `M800,${BY - 50}a48,48 0 1,1 0.1,0Z`, rim: [-3, -3] });
  C.raw(`<circle cx="788" cy="${BY - 2}" r="32" fill="none" stroke="#34363a" stroke-width="3.5"/><circle cx="788" cy="${BY - 2}" r="20" fill="none" stroke="#34363a" stroke-width="2.5"/>` + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<path d="M${f(788 + Math.cos(a) * 22)},${f(BY - 2 + Math.sin(a) * 22)}L${f(788 + Math.cos(a) * 30)},${f(BY - 2 + Math.sin(a) * 30)}" stroke="#34363a" stroke-width="2.5"/>`; }).join('') + `<path d="M778,${BY + 34}q-4,14 2,26M796,${BY + 36}q6,10 0,20" stroke="#6e7074" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  C.floor(FL, '#12100c');
  C.shadowAt(620, FL + 16, 300, 32, 0.75);
  // the mourner: one long veil from her bowed head down her back to the floor, the skirt's hem under it, the near
  // hand raised flat on the door beside her head
  const HX = 668, HY = 560;
  C.cel(smooth([[430, FL + 22], [470, 880], [560, 840], [700, 846], [770, 900], [790, FL + 18], [640, FL + 30]], true, 0.6), '#1e1a18',
    { shadow: poly([[620, 820], [820, 820], [820, 980], [620, 980]]), w: 6, rim: [-4, -4], rimW: 6 });
  const veil = smooth([[HX - 30, HY - 44], [HX + 18, HY - 56], [HX + 46, HY - 26], [HX + 52, HY + 30], [HX + 70, HY + 140], [HX + 100, HY + 270], [HX + 92, FL - 30], [HX - 40, FL - 10], [HX - 190, FL + 6], [HX - 170, HY + 290], [HX - 120, HY + 150], [HX - 70, HY + 30]], true, 0.6);
  C.cel(veil, '#2e2a2c', { shadow: poly([[HX + 10, HY - 80], [HX + 140, HY - 80], [HX + 140, FL], [HX + 10, FL]]), w: 6, rim: [-6, -5], rimW: 9 });
  for (const [a, b] of [[[HX - 10, HY - 20], [HX - 150, FL - 6]], [[HX + 2, HY - 10], [HX - 90, FL - 10]], [[HX + 14, HY], [HX - 20, FL - 16]], [[HX + 30, HY + 10], [HX + 50, FL - 30]]])
    C.line(`M${a[0]},${a[1]}Q${(a[0] + b[0]) / 2 - 20},${(a[1] + b[1]) / 2} ${b[0]},${b[1]}`, { w: 3, col: '#0c0a0b', op: 0.75 });
  let lace = ''; for (let k = 0; k < 14; k++) { const t = k / 13, x = HX - 186 + (HX + 90 - (HX - 186)) * t, y = FL + 2 + (FL - 32 - (FL + 2)) * t - Math.sin(t * Math.PI) * 10; lace += `<path d="M${f(x - 10)},${f(y)}a10,10 0 0,0 20,0" fill="none" stroke="#8a8488" stroke-width="2"/>`; }
  C.raw(lace);
  // the head, bowed under the veil onto the slab, a dark where it touches
  C.shadowAt(HX + 46, HY - 6, 36, 48, 0.55);
  C.cel(smooth([[HX - 30, HY - 44], [HX + 6, HY - 64], [HX + 40, HY - 50], [HX + 52, HY - 10], [HX + 40, HY + 22], [HX, HY + 20], [HX - 30, HY - 4]], true, 0.7), '#38323a', { shadow: poly([[HX + 18, HY - 80], [HX + 70, HY - 80], [HX + 70, HY + 40], [HX + 18, HY + 40]]), w: 6, rim: [-5, -5], rimW: 8 });
  C.safe('head', HX, HY);
  // the near hand flat on the stone beside her head, its sleeve out of the veil
  C.cel(smooth([[HX + 30, HY + 120], [HX + 52, HY + 60], [HX + 74, HY + 20], [HX + 96, HY + 30], [HX + 80, HY + 80], [HX + 62, HY + 130]], true, 0.6), '#2a2426', { w: 5, rim: [-3, -3] });
  const hx = HX + 92, hy = HY + 2;
  C.cel(smooth([[hx - 16, hy + 16], [hx - 10, hy - 6], [hx + 12, hy - 10], [hx + 20, hy + 14], [hx + 8, hy + 34], [hx - 10, hy + 32]], true, 0.6), '#a8988a', { w: 4.5, shadow: poly([[hx + 4, hy - 20], [hx + 40, hy - 20], [hx + 40, hy + 50], [hx + 4, hy + 50]]) });
  for (const [dx, l] of [[-8, 18], [-1, 22], [6, 21], [12, 16]]) C.raw(`<path d="M${hx + dx},${hy - 4}l${f(dx * 0.15)},${-l}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${hx + dx},${hy - 4}l${f(dx * 0.15)},${-l}" stroke="#a8988a" stroke-width="3.8" stroke-linecap="round"/>`);
  // her breath on the stone
  C.haze(HX + 96, HY + 20, 130, 80, '#d8e0e0', 0.4);
  // the purse and the guttered candle on the floor behind her
  const PX = 236;
  C.cel(smooth([[PX - 34, FL + 34], [PX - 36, FL - 26], [PX - 18, FL - 48], [PX + 18, FL - 50], [PX + 36, FL - 26], [PX + 34, FL + 34]], true, 0.5), '#5a3e26', { w: 5, shadow: poly([[PX + 6, FL - 70], [PX + 60, FL - 70], [PX + 60, FL + 50], [PX + 6, FL + 50]]), rim: [-3, -3] });
  C.raw(`<path d="M${PX - 24},${FL - 40}q24,12 48,0" stroke="${INK}" stroke-width="5" fill="none"/><path d="M${PX - 24},${FL - 40}q24,12 48,0" stroke="#9a8462" stroke-width="2" fill="none"/><path d="M${PX - 2},${FL - 34}q-12,20 -30,26M${PX + 2},${FL - 34}q10,20 26,28" stroke="#9a8462" stroke-width="2.4" fill="none"/>`);
  const CX = 120;
  C.raw(`<ellipse cx="${CX}" cy="${FL + 34}" rx="48" ry="12" fill="#cfc4ae" stroke="${INK}" stroke-width="3"/>`);
  C.cel(smooth([[CX - 16, FL + 32], [CX - 14, FL - 14], [CX - 2, FL - 22], [CX + 14, FL - 12], [CX + 16, FL + 32]], true, 0.4), '#d8ccb4', { w: 4.5, shadow: poly([[CX + 4, FL - 40], [CX + 30, FL - 40], [CX + 30, FL + 40], [CX + 4, FL + 40]]) });
  C.raw(`<path d="M${CX - 14},${FL + 28}q-8,10 -4,22M${CX + 12},${FL + 20}q10,8 8,20" stroke="#cfc4ae" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${CX},${FL - 20}l0,-16" stroke="${INK}" stroke-width="3.5"/><path d="M${CX},${FL - 38}c-8,-24 10,-36 0,-66c-8,-24 8,-36 2,-56" stroke="#a8a49c" stroke-width="2.4" fill="none" opacity="0.55"/>`);
  return C.svg();
};
