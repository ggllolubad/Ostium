'use strict';
// The Scales (Torn Sky): a pair of bronze scales as tall as a door hanging from nothing among floating masonry, a single
// white feather in one pan and the other empty, and the two pans level; storm light behind.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('sky_scales', { room: 'sky_ruins', crop: { cx: 0.3, zoom: 1.35, cy: 0.4, dim: 0.7 }, light: '#f0e0b8' });
  // storm light behind, a pale wash low on the right
  C.lightPool(860, 520, 620, '#f0e4c0', 0.3);
  // floating masonry: blocks hanging in the air at different depths
  const block = (x, y, w, h, a, s = 1) => { C.g(`translate(${x},${y}) rotate(${a}) scale(${s})`, C2 => {
    T.boxAt(C2, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], [w * 0.25, -h * 0.25], { col: '#7a7468', top: '#9a948a', side: '#4a463e', grain: false });
    C2.raw(`<path d="M${-w / 2 + 10},${h / 2}l6,${14 + h * 0.2}l8,-${10 + h * 0.15}" stroke="${INK}" stroke-width="3" fill="#4a463e"/>`); }); };
  block(160, 260, 120, 80, -12, 0.8); block(1040, 200, 160, 90, 14, 0.7); block(1000, 820, 220, 120, -6, 1); block(120, 860, 180, 110, 8, 1.1); block(310, 560, 90, 60, 24, 0.6);
  // the scales: a beam held up by nothing but a ring at its centre, two chains to each pan
  const B = [600, 260], half = 330;
  C.raw(`<ellipse cx="${B[0]}" cy="${B[1] - 50}" rx="26" ry="20" fill="none" stroke="${INK}" stroke-width="14"/><ellipse cx="${B[0]}" cy="${B[1] - 50}" rx="26" ry="20" fill="none" stroke="#8a6a3a" stroke-width="7"/>`);
  C.cel(poly([[B[0] - 26, B[1] - 34], [B[0] + 26, B[1] - 34], [B[0] + 16, B[1] + 50], [B[0] - 16, B[1] + 50]]), '#7a5a30', { w: 5, rim: [-3, -3] });
  C.cel(poly([[B[0] - half, B[1] - 12], [B[0] + half, B[1] - 12], [B[0] + half, B[1] + 12], [B[0] - half, B[1] + 12]]), '#7a5a30', { w: 6, shadow: poly([[B[0] - half, B[1]], [B[0] + half, B[1]], [B[0] + half, B[1] + 20], [B[0] - half, B[1] + 20]]), rim: [-3, -4], rimW: 6 });
  C.raw(`<path d="M${B[0]},${B[1] - 60}l0,-30" stroke="${INK}" stroke-width="8"/><path d="M${B[0] - 10},${B[1] - 110}l10,-30l10,30Z" fill="#7a5a30" stroke="${INK}" stroke-width="4"/>`);
  const pan = (x, feather) => { const top = [x, B[1] + 6], P = [x, B[1] + 470];
    for (const dx of [-110, 110]) T.chain(C, top, [x + dx, P[1] - 10], { step: 20, w: 4, col: '#7a5a30' });
    T.bowl(C, P, 120, 34, { col: '#7a5a30', inner: '#3a2a16', ry: 30 });
    if (feather) { const fp = [x + 10, P[1] - 6];
      C.raw(`<path d="M${fp[0] - 90},${fp[1] + 4}Q${fp[0]},${fp[1] - 40} ${fp[0] + 90},${fp[1] - 20}Q${fp[0]},${fp[1] + 8} ${fp[0] - 90},${fp[1] + 4}Z" fill="#f4f2ec" stroke="${INK}" stroke-width="4"/><path d="M${fp[0] - 96},${fp[1] + 6}Q${fp[0]},${fp[1] - 16} ${fp[0] + 92},${fp[1] - 20}" stroke="#8a8478" stroke-width="2.5" fill="none"/>`);
      for (let i = 0; i < 9; i++) { const t = i / 8, x0 = fp[0] - 80 + 160 * t; C.raw(`<path d="M${f(x0)},${f(fp[1] - 6 - Math.sin(t * Math.PI) * 14)}l${f(6)},${f(-10 - Math.sin(t * Math.PI) * 8)}" stroke="#c8c4b8" stroke-width="2"/>`); } } };
  pan(B[0] - half + 10, true); pan(B[0] + half - 10, false);
  C.safe('feather', B[0] - half + 10, B[1] + 460);
  return C.svg();
};
