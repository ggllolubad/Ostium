'use strict';
// The Weeping Figurehead (Icebound Fleet): the carved oak figurehead under a ship's bow, a woman with her hands at her
// breast and her face lifted, worn smooth; real tears run from under her lowered lids and freeze in icicles off her
// chin.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('figurehead', { room: 'fleet_ice', crop: { cx: 0.2, zoom: 1.6, cy: 0.42, dim: 0.75 }, light: '#e0e8ee' });
  // the bow seen from the side and a little ahead: the hull's planking sweeping up from the ice to the stem on the left,
  // the bowsprit running out over her
  C.cel(smooth([[1210, 300], [900, 330], [700, 360], [560, 420], [520, 560], [600, 760], [760, 900], [1210, 960]], true, 0.4), '#3a2a1c', { w: 7, rim: [-4, -4], hatch: 0.2 });
  for (let i = 0; i < 9; i++) { const t = i / 9; C.raw(`<path d="M${f(1210)},${f(330 + t * 600)}C${f(900)},${f(350 + t * 560)} ${f(640 + t * 40)},${f(420 + t * 380)} ${f(560 + t * 160)},${f(430 + t * 440)}" stroke="#1a120a" stroke-width="3" fill="none"/>`); }
  C.raw(`<path d="M560,420Q500,560 600,760" stroke="#5a4430" stroke-width="18" fill="none"/>`);
  for (let i = 0; i < 8; i++) C.raw(`<path d="M${f(620 + i * 70)},${f(880 + i * 8)}l5,${30 + (i % 3) * 20}l5,-${30 + (i % 3) * 20}Z" fill="#e0f0f8" stroke="${INK}" stroke-width="2.5"/>`);
  C.raw(`<path d="M720,330L80,150" stroke="${INK}" stroke-width="44" stroke-linecap="round"/><path d="M720,330L80,150" stroke="#4a3424" stroke-width="32" stroke-linecap="round"/><path d="M720,318L80,138" stroke="#e8f0f4" stroke-width="7" opacity="0.6"/>`);
  // the figurehead: a woman leaning out from the stem under the bowsprit, carved oak gone grey, hands at her breast
  C.cel(smooth([[580, 420], [500, 380], [400, 420], [330, 520], [320, 660], [380, 760], [520, 800], [590, 740], [560, 600]], true, 0.6), '#7a6a56', { w: 7, shadow: T.shR([470, 380]), rim: [-5, -4], rimW: 8 });
  for (let i = 0; i < 5; i++) C.line(`M${400 + i * 30},${440 + i * 10}q-20,170 20,${320 - i * 26}`, { w: 3, col: '#3a2e22', op: 0.7 });
  C.cel(smooth([[360, 520], [420, 480], [490, 520], [460, 570], [390, 572]], true, 0.6), '#8a7a64', { w: 5 });
  // her head lifted, the face worn smooth, the lids lowered, the tears running down and freezing off her chin
  const H = [380, 330];
  C.cel(smooth([[H[0] - 70, H[1] + 20], [H[0] - 60, H[1] - 50], [H[0] - 10, H[1] - 80], [H[0] + 50, H[1] - 60], [H[0] + 70, H[1]], [H[0] + 40, H[1] + 60], [H[0] - 20, H[1] + 70]], true, 0.7), '#8a7a64', { w: 6, shadow: T.shR([H[0] + 10, H[1] - 80]) });
  C.cel(smooth([[H[0] + 10, H[1] - 80], [H[0] + 80, H[1] - 70], [H[0] + 140, H[1] - 10], [H[0] + 180, H[1] + 120], [H[0] + 120, H[1] + 80], [H[0] + 70, H[1] + 10]], true, 0.6), '#6a5a48', { w: 6, rim: [-3, -3] });
  C.raw(`<path d="M${H[0] - 46},${H[1] - 10}q14,8 28,0M${H[0] - 4},${H[1] - 14}q14,8 28,0" stroke="#2a2016" stroke-width="4" fill="none"/><path d="M${H[0] - 20},${H[1]}l-6,22l10,2" stroke="#2a2016" stroke-width="3" fill="none"/><path d="M${H[0] - 26},${H[1] + 40}q12,4 24,0" stroke="#2a2016" stroke-width="3.5" fill="none"/>`);
  for (const [x, l] of [[H[0] - 36, 110], [H[0] + 8, 120]]) C.raw(`<path d="M${x},${H[1] - 4}q-4,${l * 0.5} 2,${l}" stroke="#d8ecf8" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  for (let i = 0; i < 5; i++) C.raw(`<path d="M${H[0] - 40 + i * 14},${H[1] + 66}l5,${40 + (i % 3) * 26}l5,-${40 + (i % 3) * 26}Z" fill="#e8f6fc" stroke="${INK}" stroke-width="2.5"/>`);
  C.glow(H[0] - 14, H[1] + 100, 60, '#e8f6fc', 0.5);
  C.safe('face', H[0], H[1]);
  return C.svg();
};
