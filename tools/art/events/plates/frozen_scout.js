'use strict';
// The Frozen Scout (Sundered Rime): a scout frozen mid-stride on the ice, her pack still on her back, rime over her
// hood so no face shows; round her feet the ice has gone wet and dark, steaming, hot to the touch.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('frozen_scout', { room: 'rime_glacier', crop: { cx: 0.5, zoom: 1.35, cy: 0.45, dim: 0.8 }, light: '#e8f2f8' });
  C.raw(`<path d="M-10,640Q600,600 1210,640L1210,1090L-10,1090Z" fill="#b8ccd8" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(660 + C.r() * 400)}l${f(60 + C.r() * 140)},${f((C.r() - 0.5) * 30)}" stroke="#7a98a8" stroke-width="2.5" opacity="0.6"/>`);
  // the wet dark patch round her feet, steaming
  const F = [600, 930];
  C.raw(`<ellipse cx="${F[0]}" cy="${F[1]}" rx="230" ry="50" fill="#3a5a6a" stroke="${INK}" stroke-width="4"/><ellipse cx="${F[0] - 20}" cy="${F[1] - 4}" rx="150" ry="28" fill="#1e3644"/>`);
  C.lightPool(F[0], F[1], 220, '#ffb070', 0.25);
  for (let i = 0; i < 5; i++) T.smoke(C, [F[0] - 160 + i * 80, F[1] - 10], 200, { col: '#eef4f6', op: 0.4, w: 4 });
  // the scout mid-stride: the back leg pushing off, the front foot planted, leaning into the walk; all of her whitened
  const ice = '#b8c8d0';
  for (const [h, k, ft] of [[[560, 700], [470, 820], [430, 920]], [[630, 700], [680, 810], [700, 930]]]) { C.cel(require('../plate').capsule(h, k, 34, 30), ice, { w: 6, rim: [-3, -3], rimCol: '#ffffff' }); C.cel(require('../plate').capsule(k, ft, 30, 26), ice, { w: 6, rim: [-3, -3], rimCol: '#ffffff' });
    C.cel(smooth([[ft[0] - 30, ft[1] - 20], [ft[0] + 34, ft[1] - 22], [ft[0] + 40, ft[1] + 14], [ft[0] - 30, ft[1] + 14]], true, 0.4), '#8a9ca8', { w: 5 }); }
  C.cel(smooth([[520, 720], [530, 560], [580, 440], [660, 420], [720, 470], [720, 600], [690, 730]], true, 0.6), ice, { w: 6, shadow: T.shR([640, 420]), rim: [-4, -4], rimCol: '#ffffff', rimW: 8 });
  // the pack on her back
  C.cel(smooth([[470, 450], [560, 430], [580, 600], [550, 680], [470, 670], [450, 560]], true, 0.4), '#a8b4bc', { w: 6, rim: [-3, -3], rimCol: '#ffffff' });
  C.cel(require('../plate').capsule([460, 440], [580, 420], 26, 26), '#98a8b0', { w: 5 });
  // her arms swinging, the hood with its frozen fur ruff
  T.arm(C, [640, 470], [760, 590], { el: [720, 520], w: 34, col: ice, skin: '#a8b8c0', fist: true });
  T.arm(C, [600, 480], [520, 600], { el: [540, 540], w: 34, col: ice, skin: '#a8b8c0', fist: true });
  T.hood(C, [672, 380], 110, { col: '#c8d4dc', turn: 1, tilt: 10 });
  C.raw(`<path d="M620,360q60,-30 110,24" stroke="#f0f6fa" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M620,360q60,-30 110,24" stroke="${INK}" stroke-width="3" fill="none" opacity="0.5"/>`);
  // icicles off her elbows and the pack
  for (const [x, y] of [[720, 530], [540, 560], [480, 680], [520, 690], [760, 600]]) C.raw(`<path d="M${x - 6},${y}L${x},${y + 34}L${x + 6},${y}Z" fill="#eaf6fa" stroke="${INK}" stroke-width="2.5"/>`);
  C.safe('hood', 672, 380);
  return C.svg();
};
