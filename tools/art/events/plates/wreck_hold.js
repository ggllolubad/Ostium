'use strict';
// A Wreck's Hold (Stormwrack Coast): down in the hold of a ship the wreckers brought in, the cargo still lashed in place,
// crates and bales; water slopping round them; at the back the hatch ladder up to a square of grey daylight.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('wreck_hold', { room: 'fleet_hold', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.4 }, light: '#c8d4d8' });
  // the curved ribs of the hull closing in, a grating of grey light from the deck above
  for (let i = 0; i < 7; i++) { const x = 40 + i * 190; C.raw(`<path d="M${x},-10Q${x + (x < 600 ? -60 : 60)},540 ${x + (x < 600 ? 80 : -80)},1090" stroke="${INK}" stroke-width="30" fill="none"/><path d="M${x},-10Q${x + (x < 600 ? -60 : 60)},540 ${x + (x < 600 ? 80 : -80)},1090" stroke="#3a2a1c" stroke-width="20" fill="none"/>`); }
  C.raw(`<path d="M420,-10L780,-10L740,120L460,120Z" fill="#c8d4d8" opacity="0.18"/><path d="M460,120L740,120L900,1000L300,1000Z" fill="#c8d4d8" opacity="0.08"/>`);
  // at the back, the ladder up to the open hatch and its square of grey daylight
  C.raw(`<path d="M560,-10L700,-10L700,120L560,120Z" fill="#c8d4d8" opacity="0.55"/>`);
  for (const x of [580, 680]) C.raw(`<path d="M${x},100L${x + (x - 630) * 0.3},560" stroke="${INK}" stroke-width="18"/><path d="M${x},100L${x + (x - 630) * 0.3},560" stroke="#4a3624" stroke-width="10"/>`);
  for (let y = 150; y < 560; y += 60) C.raw(`<path d="M${f(580 + (y - 100) * -0.03)},${y}L${f(680 + (y - 100) * 0.03)},${y}" stroke="${INK}" stroke-width="12"/><path d="M${f(580 + (y - 100) * -0.03)},${y}L${f(680 + (y - 100) * 0.03)},${y}" stroke="#5a4430" stroke-width="6"/>`);
  // the cargo: crates and bales lashed under rope, one crate burst and spilling
  const crate = (x, y, w, h) => { T.boxAt(C, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], [w * 0.25, -h * 0.2], { col: '#4a3626', top: '#5a4430', side: '#2e2218' });
    for (let i = 1; i < 4; i++) C.raw(`<path d="M${x},${y + h * i / 4}L${x + w},${y + h * i / 4}" stroke="#1e140c" stroke-width="4"/>`);
    for (const xx of [x + 14, x + w - 14]) C.raw(`<path d="M${xx},${y}L${xx},${y + h}" stroke="${INK}" stroke-width="14"/><path d="M${xx},${y}L${xx},${y + h}" stroke="#3a3836" stroke-width="7"/>`);
    C.raw(`<path d="M${x},${y + h - 30}L${x + w},${y + h - 30}L${x + w},${y + h}L${x},${y + h}Z" fill="#0e1416" opacity="0.5"/>`); };
  crate(60, 640, 300, 230); crate(120, 450, 230, 190); crate(380, 700, 200, 150); crate(900, 660, 220, 170);
  // casks lashed among the crates, staves and iron hoops, one stove in and leaking dark
  for (const [x, y, r] of [[760, 790, 90], [1060, 820, 74]]) { const b = [[x - r, y - r * 1.2], [x + r, y - r * 1.2], [x + r * 1.15, y], [x + r, y + r * 1.2], [x - r, y + r * 1.2], [x - r * 1.15, y]];
    C.cel(smooth(b, true, 0.45), '#5a3e26', { w: 5, shadow: F.crescent(b, r * 0.6, undefined, 0.45), rim: [-3, -3] });
    for (let i = 1; i < 5; i++) { const xx = x - r + i * r * 0.4; C.raw(`<path d="M${f(xx)},${f(y - r * 1.18)}Q${f(xx + (xx - x) * 0.15)},${y} ${f(xx)},${f(y + r * 1.18)}" stroke="#24180e" stroke-width="3" fill="none"/>`); }
    for (const dy of [-0.8, 0.8]) C.raw(`<path d="M${f(x - r * 1.1)},${f(y + dy * r)}Q${x},${f(y + dy * r + 12)} ${f(x + r * 1.1)},${f(y + dy * r)}" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${f(x - r * 1.1)},${f(y + dy * r)}Q${x},${f(y + dy * r + 12)} ${f(x + r * 1.1)},${f(y + dy * r)}" stroke="#4a4642" stroke-width="6" fill="none"/>`); }
  
  // the water slopping round everything
  C.raw(`<path d="M-10,860Q300,840 600,870T1210,850L1210,1090L-10,1090Z" fill="#0e1618" opacity="0.92"/>`);
  for (let i = 0; i < 14; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(880 + C.r() * 180)}q20,-6 40,0" stroke="#8aa0a8" stroke-width="2" fill="none" opacity="0.4"/>`);
  C.safe('hatch', 630, 60);
  return C.svg();
};
