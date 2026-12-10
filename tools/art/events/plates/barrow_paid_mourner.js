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
  // the lead seal over the seam: a squashed lump of lead on a cord, stamped
  const seal = [[750, BY - 40], [790, BY - 58], [830, BY - 36], [836, BY + 6], [806, BY + 36], [764, BY + 30], [744, BY - 2]];
  C.raw(`<path d="M720,${BY - 60}Q788,${BY - 20} 856,${BY - 66}" stroke="${INK}" stroke-width="9" fill="none"/><path d="M720,${BY - 60}Q788,${BY - 20} 856,${BY - 66}" stroke="#8a7a5a" stroke-width="4" fill="none"/>`);
  C.cel(smooth(seal, true, 0.7), '#5e6064', { w: 6, shadow: require('../figure').crescent(seal, 18), rim: [-3, -3] });
  C.raw(`<path d="M772,${BY - 14}l30,-10l8,26l-28,8Z" fill="none" stroke="#2a2c30" stroke-width="4"/><path d="M786,${BY - 6}l6,14" stroke="#2a2c30" stroke-width="3"/>`);
  C.floor(FL, '#12100c');
  C.shadowAt(690, FL + 16, 300, 32, 0.75);
  // the mourner, from behind: kneeling, her skirt spread on the floor with the soles of her shoes showing under the hem;
  // the veil over her head and shoulders and down her back; both forearms raised, hands flat on the door either side of
  // her bowed head, her forehead against the stone
  const F = require('../figure'), HX = 690, HY = 600, cv = '#2e2a2c', cl = (pts, col, k, t = 0.6, o = {}) => C.cel(smooth(pts, true, t), col, Object.assign({ w: 6, shadow: F.crescent(pts, k, undefined, t), hatch: 0.3, rim: [-5, -5], rimW: 7 }, o));
  const skirt = [[HX - 230, FL + 24], [HX - 190, FL - 120], [HX - 110, HY + 170], [HX + 110, HY + 170], [HX + 180, FL - 110], [HX + 240, FL + 26], [HX, FL + 36]];
  cl(skirt, '#1e1a1a', 60);
  for (const sx of [-1, 1]) C.cel(smooth([[HX + sx * 60 - 30, FL + 10], [HX + sx * 60 - 26, FL - 26], [HX + sx * 60 + 26, FL - 28], [HX + sx * 60 + 30, FL + 8]], true, 0.6), '#141010', { w: 4.5 });
  for (const x of [-140, -60, 30, 120]) C.line(`M${HX + x * 0.4},${HY + 190}Q${HX + x * 0.9},${FL - 80} ${HX + x * 1.3},${FL + 10}`, { w: 3, op: 0.6 });
  // the forearms up on the door, in dark sleeves, the hands pale and flat on the stone
  for (const sx of [-1, 1]) { const sh = [HX + sx * 90, HY + 70], el = [HX + sx * 150, HY + 150], ha = [HX + sx * 130, HY - 30];
    const u = F.limb(sh, el, 32, 28), fo = F.limb(el, ha, 28, 22); cl(u, '#262224', 14, 0.7); cl(fo, '#262224', 12, 0.7);
    const h = [[ha[0] - 22, ha[1] + 10], [ha[0] - 22, ha[1] - 40], [ha[0] - 10, ha[1] - 60], [ha[0] + 10, ha[1] - 62], [ha[0] + 22, ha[1] - 40], [ha[0] + 22, ha[1] + 10]];
    cl(h, '#b0a092', 8, 0.6, { w: 4.5, rim: undefined });
    for (let i = 0; i < 3; i++) C.line(`M${ha[0] - 10 + i * 10},${ha[1] - 60}l0,26`, { w: 2, op: 0.6 }); }
  // the body under the veil: shoulders, back curving down to the waist, the veil falling in long folds
  const back = [[HX - 70, HY - 30], [HX - 110, HY + 40], [HX - 120, HY + 130], [HX - 100, HY + 200], [HX - 130, FL - 40], [HX - 40, FL - 10], [HX + 60, FL - 14], [HX + 140, FL - 40], [HX + 104, HY + 200], [HX + 120, HY + 130], [HX + 110, HY + 40], [HX + 70, HY - 30], [HX, HY - 70]];
  cl(back, cv, 50);
  for (const [a, b] of [[[HX - 40, HY], [HX - 90, FL - 30]], [[HX - 10, HY + 10], [HX - 30, FL - 20]], [[HX + 20, HY + 6], [HX + 30, FL - 20]], [[HX + 50, HY], [HX + 100, FL - 36]]]) C.line(`M${a[0]},${a[1]}Q${(a[0] + b[0]) / 2 + 10},${(a[1] + b[1]) / 2} ${b[0]},${b[1]}`, { w: 3, col: '#0c0a0b', op: 0.75 });
  let lace = ''; for (let k = 0; k < 12; k++) { const t = k / 11, x = HX - 128 + 266 * t, y = FL - 40 + Math.sin(t * Math.PI) * 28; lace += `<path d="M${f(x - 11)},${f(y)}a11,11 0 0,0 22,0" fill="none" stroke="#8a8488" stroke-width="2.2"/>`; }
  C.raw(lace);
  // the bowed head, veiled, pressed to the door between her hands
  cl([[HX - 56, HY - 40], [HX - 48, HY - 100], [HX, HY - 124], [HX + 48, HY - 100], [HX + 56, HY - 40], [HX + 30, HY - 10], [HX - 30, HY - 10]], '#38323a', 22);
  C.safe('head', HX, HY - 80);
  // her breath on the stone
  C.haze(HX + 70, HY - 150, 200, 100, '#d8e0e0', 0.45); C.haze(HX - 60, HY - 170, 160, 80, '#d8e0e0', 0.35);
  // the purse and the guttered candle on the floor behind her
  C.g('translate(236,' + FL + ') scale(1.7) translate(-236,-' + FL + ')', () => {
  const PX = 236;
  C.cel(smooth([[PX - 34, FL + 34], [PX - 36, FL - 26], [PX - 18, FL - 48], [PX + 18, FL - 50], [PX + 36, FL - 26], [PX + 34, FL + 34]], true, 0.5), '#5a3e26', { w: 5, shadow: poly([[PX + 6, FL - 70], [PX + 60, FL - 70], [PX + 60, FL + 50], [PX + 6, FL + 50]]), rim: [-3, -3] });
  C.raw(`<path d="M${PX - 24},${FL - 40}q24,12 48,0" stroke="${INK}" stroke-width="5" fill="none"/><path d="M${PX - 24},${FL - 40}q24,12 48,0" stroke="#9a8462" stroke-width="2" fill="none"/><path d="M${PX - 2},${FL - 34}q-12,20 -30,26M${PX + 2},${FL - 34}q10,20 26,28" stroke="#9a8462" stroke-width="2.4" fill="none"/>`);
  });
  C.g('translate(110,' + FL + ') scale(1.6) translate(-110,-' + FL + ')', () => {
  const CX = 110;
  C.raw(`<ellipse cx="${CX}" cy="${FL + 34}" rx="48" ry="12" fill="#cfc4ae" stroke="${INK}" stroke-width="3"/>`);
  C.cel(smooth([[CX - 16, FL + 32], [CX - 14, FL - 14], [CX - 2, FL - 22], [CX + 14, FL - 12], [CX + 16, FL + 32]], true, 0.4), '#d8ccb4', { w: 4.5, shadow: poly([[CX + 4, FL - 40], [CX + 30, FL - 40], [CX + 30, FL + 40], [CX + 4, FL + 40]]) });
  C.raw(`<path d="M${CX - 14},${FL + 28}q-8,10 -4,22M${CX + 12},${FL + 20}q10,8 8,20" stroke="#cfc4ae" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${CX},${FL - 20}l0,-16" stroke="${INK}" stroke-width="3.5"/><path d="M${CX},${FL - 38}c-8,-24 10,-36 0,-66c-8,-24 8,-36 2,-56" stroke="#a8a49c" stroke-width="2.4" fill="none" opacity="0.55"/>`);
  });
  return C.svg();
};
