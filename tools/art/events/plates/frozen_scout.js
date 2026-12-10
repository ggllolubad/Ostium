'use strict';
// The Frozen Scout (Sundered Rime): a scout frozen mid-stride on the ice, her pack still on her back, rime over her
// hood so no face shows; round her feet the ice has gone wet and dark, steaming, hot to the touch.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), FG = require('../figure');
module.exports = () => {
  const C = plate('frozen_scout', { room: 'rime_glacier', crop: { cx: 0.5, zoom: 1.35, cy: 0.45, dim: 0.8 }, light: '#e8f2f8' });
  // a cold sky over the glacier, not the room's warm haze
  C.raw(`<rect x="0" y="0" width="1200" height="640" fill="#5a7484" opacity="0.45" style="mix-blend-mode:color"/><rect x="0" y="0" width="1200" height="640" fill="#8aa4b4" opacity="0.25"/>`);
  C.raw(`<path d="M-10,640Q600,600 1210,640L1210,1090L-10,1090Z" fill="#b8ccd8" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(660 + C.r() * 400)}l${f(60 + C.r() * 140)},${f((C.r() - 0.5) * 30)}" stroke="#7a98a8" stroke-width="2.5" opacity="0.6"/>`);
  // the wet dark patch round her feet, steaming
  const F = [600, 930];
  C.raw(`<ellipse cx="${F[0]}" cy="${F[1]}" rx="230" ry="50" fill="#3a5a6a" stroke="${INK}" stroke-width="4"/><ellipse cx="${F[0] - 20}" cy="${F[1] - 4}" rx="150" ry="28" fill="#1e3644"/>`);
  C.lightPool(F[0], F[1], 220, '#ffb070', 0.25);
  // the scout mid-stride, frozen there: back foot pushing off, front foot planted, leaning into the walk, arms
  // swinging; all of her whitened with frost, her pack on her back, a fur ruff round the hood
  const ice = '#b8c8d0';
  const J = FG.pose('stand', [600, 930], 600, { mod: { ft0: [-150, 0], kn0: [-80, 0], ft1: [90, 0], kn1: [50, 0], pelvis: [0, 20], hip: [0, 20], ha0: [-80, -10], el0: [-40, 0], ha1: [90, -40], el1: [40, -10], head: [16, 0] } });
  // the pack first, behind the shoulders
  const bk = [J.sh[0][0] - 50, J.sh[0][1] + 40], pk = [[bk[0] - 60, bk[1] - 40], [bk[0] + 40, bk[1] - 60], [bk[0] + 50, bk[1] + 120], [bk[0] - 50, bk[1] + 130]];
  C.cel(smooth(pk, true, 0.4), '#9aa8b0', { w: 6, shadow: FG.crescent(pk, 30), rim: [-3, -3], rimCol: '#ffffff' });
  C.cel(require('../plate').capsule([bk[0] - 70, bk[1] - 60], [bk[0] + 50, bk[1] - 76], 24, 24), '#8a9aa4', { w: 5 });
  FG.fig(C, J, { top: ice, legs: '#a0b0b8', robe: { hem: 0.5 }, cloak: { col: '#aebcc4', len: 0.7, open: true }, hood: { col: '#c8d4dc' }, hands: ['grip', 'grip'], skin: '#a8b8c0', rimCol: '#ffffff', belt: '#7a8a94' });
  C.raw(`<path d="M${f(J.sh[0][0])},${f(J.sh[0][1] - 10)}q50,-50 110,-10" stroke="#f0f6fa" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M${f(J.sh[0][0])},${f(J.sh[0][1] - 10)}q50,-50 110,-10" stroke="${INK}" stroke-width="3" fill="none" opacity="0.5"/>`);
  for (const p of [J.el[0], J.el[1], [bk[0], bk[1] + 130], [bk[0] - 30, bk[1] + 126], [J.pelvis[0] - 40, J.pelvis[1] + 90], [J.pelvis[0] + 40, J.pelvis[1] + 96]]) { const l = 20 + C.r() * 24; C.raw(`<path d="M${f(p[0] - 6)},${f(p[1] + 14)}L${f(p[0])},${f(p[1] + 14 + l)}L${f(p[0] + 6)},${f(p[1] + 14)}Z" fill="#eaf6fa" stroke="${INK}" stroke-width="2.5"/>`); }
  // steam off the hot ice at her feet, over everything
  for (let i = 0; i < 5; i++) T.puffs(C, 440 + i * 80, 930, 240, 50, { op: 0.32, n: 7, drift: (i - 2) * 10, col: '#eef4f6' });
  C.safe('hood', J.head[0], J.head[1]);
  return C.svg();
};
