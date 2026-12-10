'use strict';
// The Cocooned Knight (Venom Spires): a knight bound up in grey silk against the comb, only the shape of his helm and
// shoulders showing through it, the wrapping rising and falling with his breath; his sword hanging outside the cocoon
// on its belt, out of his reach.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('cocooned_knight', { room: 'hive_brood', crop: { cx: 0.6, zoom: 1.4, cy: 0.45, dim: 0.45 }, light: '#e8d8b0' });
  const R = 52, hx = R * Math.sqrt(3);
  for (let row = -1; row < 15; row++) for (let col = -1; col < 9; col++) { const x = col * hx + (row % 2) * hx / 2, y = row * R * 1.5;
    const pts = Array.from({ length: 6 }, (_, i) => [x + Math.cos(Math.PI / 6 + i * Math.PI / 3) * R, y + Math.sin(Math.PI / 6 + i * Math.PI / 3) * R]);
    C.raw(`<path d="${poly(pts)}" fill="#2a1c0e" stroke="${INK}" stroke-width="4.5"/><path d="${poly(pts.map(([px, py]) => [x + (px - x) * 0.66 + 4, y + (py - y) * 0.66 + 6]))}" fill="#0c0804"/>`); }
  // strands of silk anchoring the cocoon to the comb
  for (let i = 0; i < 14; i++) { const a = [600 + (C.r() - 0.5) * 300, 160 + C.r() * 760], b = [a[0] < 600 ? 80 + C.r() * 200 : 920 + C.r() * 200, a[1] + (C.r() - 0.5) * 300]; C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f((a[0] + b[0]) / 2)},${f((a[1] + b[1]) / 2 + 40)} ${f(b[0])},${f(b[1])}" stroke="#d8d4c8" stroke-width="2.5" fill="none" opacity="0.7"/>`); }
  // the cocoon, man-shaped: the domed helm at the top, the shoulders, tapering to the feet
  const coc = smooth([[600, 120], [690, 160], [720, 260], [800, 320], [790, 520], [740, 760], [660, 940], [560, 950], [470, 760], [410, 520], [400, 320], [480, 260], [510, 160]], true, 0.6);
  C.cel(coc, '#b8b4a8', { w: 7, shadow: T.shR([640, 120]), rim: [-4, -4], rimCol: '#ffffff', rimW: 8, hatch: 0.2 });
  for (let i = 0; i < 16; i++) { const y = 200 + i * 48, w = 160 + Math.sin(i / 15 * Math.PI) * 120 - (i < 3 ? 60 : 0); C.raw(`<path d="M${f(600 - w)},${f(y)}Q600,${f(y + 30 - i)} ${f(600 + w)},${f(y - 10)}" stroke="#7a766a" stroke-width="2.5" fill="none" opacity="0.8"/>`); }
  // the helm's crest and the visor's slot dimly through the silk; the breath stirring it
  C.raw(`<path d="M520,220q80,-30 160,0" stroke="#5a5650" stroke-width="6" fill="none" opacity="0.7"/><path d="M600,130l0,80" stroke="#5a5650" stroke-width="8" opacity="0.6"/>`);
  C.haze(600, 230, 200, 60, '#ffffff', 0.25);
  // the sword on its belt, hanging outside the cocoon from a loop of silk
  C.raw(`<path d="M820,400Q900,420 930,470" stroke="#d8d4c8" stroke-width="5" fill="none"/>`);
  C.cel(poly([[910, 460], [960, 470], [958, 500], [906, 494]]), '#4a3424', { w: 5 });
  C.raw(`<path d="M934,500L950,980" stroke="${INK}" stroke-width="22"/><path d="M934,500L950,980" stroke="#3a2a1c" stroke-width="14"/>`);
  C.raw(`<path d="M900,470L990,480" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M900,470L990,480" stroke="#8a8478" stroke-width="8" stroke-linecap="round"/><path d="M944,470L940,390" stroke="${INK}" stroke-width="16"/><path d="M944,470L940,390" stroke="#4a3424" stroke-width="9"/><circle cx="940" cy="384" r="14" fill="#8a8478" stroke="${INK}" stroke-width="4"/>`);
  C.safe('cocoon', 600, 520);
  return C.svg();
};
