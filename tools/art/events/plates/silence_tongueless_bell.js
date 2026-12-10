'use strict';
// The Bell With No Tongue (White Silence): a great bell hung in an arch of two whale ribs on open snow, its mouth empty,
// the clapper cut out; beneath it a patch of dug and refrozen earth; the black star overhead.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('silence_tongueless_bell', { room: 'silence_tundra', crop: { cx: 0.74, zoom: 1.45, cy: 0.38, dim: 0.85 }, light: '#f0f0ee' });
  T.snowGround(C, 760, { col: '#d4d6d8', tilt: -20 });
  // the patch of dug and refrozen earth under the bell
  C.cel(smooth([[430, 860], [520, 820], [700, 824], [800, 860], [720, 910], [500, 912]], true, 0.6), '#3a322a', { w: 5, hatch: 0.25 });
  for (let i = 0; i < 16; i++) C.raw(`<ellipse cx="${f(470 + C.r() * 300)}" cy="${f(840 + C.r() * 60)}" rx="${f(8 + C.r() * 16)}" ry="${f(5 + C.r() * 8)}" fill="${C.r() < 0.5 ? '#1e1a14' : '#d8dadc'}" opacity="0.8"/>`);
  // the two whale ribs, bowed, meeting overhead
  // a rib: a broad flat bone tapering from its foot in the snow to its tip, pitted, with a darker inner edge
  const rib = (pts, w) => { const P = require('../plate'); const L = [], R = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]), n = [-d[1] / l, d[0] / l], ww = w * (1 - i / pts.length * 0.55);
      L.push([pts[i][0] + n[0] * ww, pts[i][1] + n[1] * ww]); R.push([pts[i][0] - n[0] * ww, pts[i][1] - n[1] * ww]); }
    C.cel(smooth([...L, ...R.reverse()], true, 0.6), '#d8ccb0', { w: 6, shadow: smooth([...R.slice().reverse(), ...pts.slice().reverse()], true, 0.6), rim: [-4, -4], rimCol: '#ffffff' });
    for (let i = 0; i < 10; i++) { const k = Math.floor(C.r() * pts.length), q = pts[k]; C.raw(`<ellipse cx="${f(q[0] + (C.r() - 0.5) * w)}" cy="${f(q[1] + (C.r() - 0.5) * w)}" rx="${f(2 + C.r() * 5)}" ry="${f(2 + C.r() * 3)}" fill="#8a7e66" opacity="0.7"/>`); } };
  rib([[330, 840], [296, 620], [340, 420], [460, 280], [630, 230]], 34);
  rib([[890, 830], [930, 610], [880, 400], [760, 270], [600, 228]], 32);
  C.raw(`<path d="M600,226l40,14" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M600,226l40,14" stroke="#7a6a4e" stroke-width="12" stroke-linecap="round"/>`);
  // the bell, hanging from a lashing where the ribs meet; its mouth an empty dark
  C.raw(`<path d="M612,240L612,300" stroke="${INK}" stroke-width="14"/><path d="M612,240L612,300" stroke="#6a5a42" stroke-width="7"/>`);
  const B = [612, 300];
  C.cel(smooth([[B[0] - 50, B[1]], [B[0] + 50, B[1]], [B[0] + 90, B[1] + 110], [B[0] + 104, B[1] + 230], [B[0] + 150, B[1] + 280], [B[0] - 150, B[1] + 280], [B[0] - 104, B[1] + 230], [B[0] - 90, B[1] + 110]], true, 0.5), '#4a4a48', { w: 7, shadow: T.shR([B[0] + 16, B[1]]), rim: [-5, -5], rimW: 10 });
  C.raw(`<ellipse cx="${B[0]}" cy="${B[1] + 280}" rx="150" ry="30" fill="#0a0808" stroke="${INK}" stroke-width="6"/><path d="M${B[0] - 120},${B[1] + 254}Q${B[0]},${B[1] + 272} ${B[0] + 120},${B[1] + 254}" stroke="#6a6a66" stroke-width="5" fill="none"/>`);
  C.raw(`<path d="M${B[0] - 70},${B[1] + 40}Q${B[0] - 92},${B[1] + 150} ${B[0] - 108},${B[1] + 250}" stroke="#d8dcdc" stroke-width="6" opacity="0.5" fill="none"/>`);
  // the cut where the clapper's staple was, a stub left in the crown, seen up inside the mouth
  C.raw(`<path d="M${B[0] - 10},${B[1] + 262}l20,0l-4,12l-12,0Z" fill="#6a6a66" stroke="${INK}" stroke-width="2"/>`);
  // snow along the top of the bell and on the ribs
  C.raw(`<path d="M${B[0] - 46},${B[1] + 4}Q${B[0]},${B[1] - 12} ${B[0] + 46},${B[1] + 4}" stroke="#f4f4f2" stroke-width="10" fill="none" stroke-linecap="round"/>`);
  C.safe('bell', B[0], B[1] + 150);
  return C.svg();
};
