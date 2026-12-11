'use strict';
// A Powder Cache (Sulphur Pits): kegs of blasting powder, dry and stacked against the face of a collapsed tunnel, one
// keg's head stencilled with the powder-maker's warning mark (a shape, not words); a coil of fuse on top; the miners'
// lamp hung well back.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('powder_cache', { room: 'pits_shaft', crop: { cx: 0.3, zoom: 1.4, cy: 0.5, dim: 0.45 }, light: '#ffc070' });
  // the collapsed tunnel: a rough arch packed with fallen rock behind the stack
  C.raw(`<path d="M160,900L160,400Q160,120 600,110Q1040,120 1040,400L1040,900Z" fill="#2a221a" stroke="${INK}" stroke-width="8"/>`);
  for (let i = 0; i < 40; i++) { const x = 200 + C.r() * 800, y = 160 + C.r() * 720, s = 30 + C.r() * 60; C.cel(poly([[x, y], [x + s, y - s * 0.2], [x + s * 0.9, y + s * 0.7], [x - s * 0.1, y + s * 0.6]]), C.r() < 0.5 ? '#4a3e30' : '#3a3026', { w: 3.5, hatch: 0.2 }); }
  for (const x of [190, 1010]) C.cel(poly([[x - 30, 120], [x + 30, 120], [x + 30, 920], [x - 30, 920]]), '#3a2a1c', { w: 6 });
  C.cel(poly([[140, 110], [1060, 100], [1060, 150], [140, 160]]), '#3a2a1c', { w: 6 });
  C.floor(900, '#1a140e');
  // the kegs: a pyramid of barrels lying on their sides, heads toward us
  const keg = (x, y, r) => { C.cel(`M${x - r},${y}a${r},${r * 1.08} 0 1,0 ${2 * r},0a${r},${r * 1.08} 0 1,0 ${-2 * r},0Z`, '#6a4a2e', { w: 6, shadow: T.shO([x + r * 0.2, y - r]), rim: [-3, -3], rimCol: '#ffc070' });
    for (const k of [0.82, 0.6]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${f(r * k)}" ry="${f(r * k * 1.08)}" fill="none" stroke="#2a1a0e" stroke-width="3"/>`);
    C.raw(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 1.08)}" fill="none" stroke="#3a3632" stroke-width="12"/>`); };
  for (const [x, y] of [[380, 800], [560, 800], [740, 800], [920, 800], [470, 640], [650, 640], [830, 640], [560, 480], [740, 480]]) keg(x, y, 92);
  // the warning mark on the front keg: a burst inside a ring, stencilled
  C.raw(`<circle cx="560" cy="800" r="40" fill="none" stroke="#14100a" stroke-width="6"/><path d="M560,770l8,22l22,-6l-14,18l14,18l-22,-6l-8,22l-8,-22l-22,6l14,-18l-14,-18l22,6Z" fill="#14100a"/>`);
  // the coil of fuse on top
  for (let i = 0; i < 4; i++) C.raw(`<ellipse cx="650" cy="${380 - i * 8}" rx="${70 - i * 6}" ry="${22 - i * 2}" fill="none" stroke="${INK}" stroke-width="10"/><ellipse cx="650" cy="${380 - i * 8}" rx="${70 - i * 6}" ry="${22 - i * 2}" fill="none" stroke="#9a8a5a" stroke-width="5"/>`);
  C.raw(`<path d="M716,380q60,20 80,90" stroke="${INK}" stroke-width="10" fill="none"/><path d="M716,380q60,20 80,90" stroke="#9a8a5a" stroke-width="5" fill="none"/>`);
  // the lamp hung well back on the far prop, its light warm and a long way off
  const L = [1010, 330];
  C.lightPool(L[0], L[1], 200, '#ffb04a', 0.4);
  C.cel(poly([[L[0] - 20, L[1] - 30], [L[0] + 20, L[1] - 30], [L[0] + 24, L[1] + 34], [L[0] - 24, L[1] + 34]]), '#ffd070', { w: 4, hatch: 0, tone: 0 });
  C.glow(L[0], L[1], 50, '#ffe0a0', 0.9);
  // powder spilled on the floor in front, a dark fan of it
  C.raw(`<path d="M300,920q100,40 220,20q80,-10 120,20" stroke="#100c0a" stroke-width="22" fill="none" opacity="0.8"/>`);
  C.safe('kegs', 650, 640);
  return C.svg();
};
