'use strict';
// The Barrow Physician (Hollow Barrow): a dead physician slumped against the barrow wall in his long waxed coat and
// beaked mask, the lenses of the mask dark and dull (glass, not eyes); his bag of cures still clutched in his lap, a
// stoppered bottle and his notes spilled beside him.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('plague_doctor', { room: 'barrow_hall', crop: { cx: 0.3, zoom: 1.5, cy: 0.5, dim: 0.45 }, light: '#c8d0c0' });
  // the barrow wall here is rubble, rough stones packed with earth, not dressed blocks
  C.raw(`<rect x="0" y="0" width="1200" height="880" fill="#221e18"/>`);
  for (let r = 0; r < 12; r++) for (let i = 0; i < 12; i++) { const x = i * 110 + (r % 2) * 50 + (C.r() - 0.5) * 30, y = r * 76 + (C.r() - 0.5) * 20, w = 46 + C.r() * 30, h = 28 + C.r() * 14;
    const st = [[x - w, y], [x - w * 0.6, y - h], [x + w * 0.5, y - h * 1.1], [x + w, y - h * 0.1], [x + w * 0.7, y + h], [x - w * 0.6, y + h * 0.9]];
    C.cel(smooth(st, true, 0.7), ['#2a2722', '#24211c', '#302c26'][(r + i) % 3], { w: 2.5, shadow: F.crescent(st, h * 0.5), hatch: 0.2 }); }
  C.floor(860, '#16140e');
  C.lightPool(520, 620, 420, '#c8c0a8', 0.25);
  // the physician, dead where he sat down against the wall: legs out, head fallen forward, the bag still in his lap
  C.raw('<g transform="translate(70 0)">');
  // closer than before and bigger in the frame: he sits against the wall with his legs out, the long waxed coat spread
  // round him on the floor, the broad hat tipped forward, gloved hands slack on the bag in his lap
  const J = { face: 1, k: 1, pelvis: [300, 930], neck: [270, 530], head: [318, 474], sh: [[220, 550], [306, 540]], el: [[214, 730], [370, 720]], ha: [[340, 850], [460, 830]], hip: [[276, 930], [330, 934]], kn: [[620, 900], [660, 912]], ft: [[900, 930], [940, 944]] };
  F.fig(C, J, { top: '#3e3a34', legs: '#24201c', robe: { hem: 0.95, col: '#3a3630' }, cloak: { col: '#2e2a26', len: 1.4 }, hood: false, hat: 'wide', hatCol: '#161412', hair: '#161412', skin: '#1e1c1a', hands: ['limp', 'limp'], rimCol: '#d8d0b8' });
  // the mask's long beak hanging down over his chest from under the hat, its glass lenses dull
  const H = J.head, bk = [[H[0] + 14, H[1] - 6], [H[0] + 64, H[1] + 4], [H[0] + 250, H[1] + 210], [H[0] + 232, H[1] + 228], [H[0] + 4, H[1] + 70]];
  C.cel(smooth(bk, true, 0.4), '#7a6a50', { w: 6, shadow: F.crescent(bk, 20), rim: [-3, -3] });
  C.line(`M${H[0] + 40},${H[1] + 30}L${H[0] + 236},${H[1] + 214}`, { w: 2.5, op: 0.6 }); for (const t of [0.3, 0.55]) C.line(`M${H[0] + 30 + t * 200},${H[1] + t * 190}l${-18},${22}`, { w: 2.5, op: 0.6 });
  C.raw(`<circle cx="${H[0] + 30}" cy="${H[1] + 8}" r="22" fill="#2a3430" stroke="${INK}" stroke-width="7"/><circle cx="${H[0] + 30}" cy="${H[1] + 8}" r="22" fill="none" stroke="#8a7a5a" stroke-width="3"/><path d="M${H[0] + 18},${H[1] - 4}l8,-4" stroke="#a8b8b0" stroke-width="3"/>`);
  // the bag of cures in his lap, its mouth open, bottles spilled out of it onto the floor
  const BG = [J.pelvis[0] + 190, J.pelvis[1] - 60], bag = [[BG[0] - 110, BG[1] + 50], [BG[0] - 96, BG[1] - 50], [BG[0] + 96, BG[1] - 50], [BG[0] + 116, BG[1] + 50], [BG[0] + 76, BG[1] + 84], [BG[0] - 80, BG[1] + 84]];
  C.cel(smooth(bag, true, 0.4), '#5a3a22', { w: 6, shadow: F.crescent(bag, 30), rim: [-3, -3] });
  C.raw(`<path d="M${BG[0] - 70},${BG[1] - 50}q70,-70 140,0" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${BG[0] - 70},${BG[1] - 50}q70,-70 140,0" stroke="#6a4a2c" stroke-width="6" fill="none"/><ellipse cx="${BG[0]}" cy="${BG[1] - 50}" rx="90" ry="16" fill="#0a0806"/>`);
  const bottle = (x, y, a, col, s = 1) => C.g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, () => { const b = [[-20, 40], [-22, -10], [-10, -30], [-8, -60], [8, -60], [10, -30], [22, -10], [20, 40]]; C.cel(smooth(b, true, 0.3), col, { w: 4.5, shadow: F.crescent(b, 8), hatch: 0.1 }); C.raw(`<rect x="-10" y="-74" width="20" height="16" fill="#8a6a40" stroke="${INK}" stroke-width="3"/><path d="M-12,-6L-10,30" stroke="#ffffff" stroke-width="3" opacity="0.5"/>`); });
  bottle(BG[0] + 150, J.ft[1][1] - 10, 80, '#3a5a4a', 1.3); bottle(BG[0] + 230, J.ft[1][1] + 20, -10, '#5a3a3a', 1.3); bottle(BG[0] - 20, BG[1] - 70, -20, '#4a4a6a', 1.1);
  C.raw('</g>');
  // his notes spilled on the floor
  for (const [x, y, a] of [[160, 960, -12], [260, 1000, 8]]) C.raw(`<g transform="translate(${x},${y}) rotate(${a})"><rect x="-70" y="-46" width="140" height="92" fill="#c8bea0" stroke="${INK}" stroke-width="4"/><path d="M-50,-24h90M-50,-6h100M-50,12h80M-50,30h96" stroke="#5a4e3a" stroke-width="3"/></g>`);
  const S = J.pelvis;
  C.safe('mask', J.head[0], J.head[1]);
  return C.svg();
};
