'use strict';
// The Shift Bell (Storm Foundry): a bronze bell on an iron bracket over the line, its rope worn to threads; below, a row
// of smiths at their anvils, seen from behind, hammers up; the nearest has half turned his head toward it.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('foundry_shift_bell', { room: 'foundry_floor', crop: { cx: 0.5, zoom: 1.2, cy: 0.4, dim: 0.55 }, light: '#ffa04a' });
  C.shade(500, 1080, 0.55);
  C.floor(930, '#120c08');
  // the forge glow down the line
  C.lightPool(760, 760, 520, '#ff7a22', 0.45);
  // the smiths: three, smaller as the line goes back, each over an anvil with his hammer up
  const smith = (x, y, s, turned) => {
    const anvil = [x + 70 * s, y - 70 * s];
    C.cel(smooth([[anvil[0] - 70 * s, anvil[1] - 20 * s], [anvil[0] + 90 * s, anvil[1] - 24 * s], [anvil[0] + 60 * s, anvil[1] + 4 * s], [anvil[0] + 26 * s, anvil[1] + 8 * s], [anvil[0] + 30 * s, anvil[1] + 70 * s], [anvil[0] - 26 * s, anvil[1] + 70 * s], [anvil[0] - 20 * s, anvil[1] + 6 * s]], true, 0.3), '#2a2826', { w: 5, rim: [-3, -3], rimCol: '#ff9a4a' });
    C.glow(anvil[0] + 10 * s, anvil[1] - 30 * s, 40 * s, '#ffb050', 0.9);
    // back, apron strings, shoulders
    C.cel(smooth([[x - 60 * s, y], [x - 66 * s, y - 120 * s], [x - 54 * s, y - 220 * s], [x, y - 246 * s], [x + 54 * s, y - 222 * s], [x + 62 * s, y - 120 * s], [x + 56 * s, y]], true, 0.6), '#4a3626', { w: 5.5, shadow: T.shR([x + 10 * s, y]), rim: [4, -4], rimCol: '#ff9a4a', rimW: 8 });
    C.raw(`<path d="M${f(x - 50 * s)},${f(y - 150 * s)}L${f(x + 50 * s)},${f(y - 150 * s)}" stroke="#2a1a10" stroke-width="${f(8 * s)}"/>`);
    T.arm(C, [x + 40 * s, y - 210 * s], [x + 80 * s, y - 340 * s], { el: [x + 90 * s, y - 250 * s], w: 34 * s, col: '#5a4232', skin: '#8a6a52', fist: true });
    C.raw(`<path d="M${f(x + 80 * s)},${f(y - 340 * s)}L${f(x + 100 * s)},${f(y - 270 * s)}" stroke="${INK}" stroke-width="${f(10 * s)}"/><path d="M${f(x + 80 * s)},${f(y - 340 * s)}L${f(x + 100 * s)},${f(y - 270 * s)}" stroke="#6a4a30" stroke-width="${f(5 * s)}"/>`);
    C.cel(T.box([x + 76 * s, y - 356 * s], 26 * s, 14 * s), '#3a3836', { w: 4.5 });
    // head in a leather cap; the near one turned up toward the bell, the face in shadow under the brim
    const hc = [x - 4 * s, y - 276 * s];
    C.cel(smooth([[hc[0] - 34 * s, hc[1] + 10 * s], [hc[0] - 30 * s, hc[1] - 26 * s], [hc[0], hc[1] - 38 * s], [hc[0] + 30 * s, hc[1] - 26 * s], [hc[0] + 32 * s, hc[1] + 14 * s], [hc[0], hc[1] + 30 * s]], true, 0.7), '#2e2218', { w: 5, rim: [3, -4], rimCol: '#ff9a4a', rimW: 6 });
    if (turned) { C.cel(smooth([[hc[0] - 40 * s, hc[1] - 8 * s], [hc[0] - 52 * s, hc[1] - 24 * s], [hc[0] - 36 * s, hc[1] - 30 * s], [hc[0] - 24 * s, hc[1] - 4 * s]], true, 0.7), '#6a4c38', { w: 4 });
      C.raw(`<path d="M${f(hc[0] - 36 * s)},${f(hc[1] - 34 * s)}q-20,0 -26,10" stroke="${INK}" stroke-width="${f(6 * s)}" fill="none"/>`); }
  };
  smith(1010, 860, 0.62, false); smith(760, 900, 0.8, false); smith(380, 1000, 1.08, true);
  // the bracket out of the wall at the left, the bell hanging from it
  C.cel(poly([[-10, 180], [480, 180], [480, 214], [-10, 214]]), '#2a2624', { w: 6, rim: [-3, -3] });
  C.cel(poly([[40, 214], [70, 214], [300, 214], [300, 236], [70, 400], [40, 400]]), '#262220', { w: 6 });
  const B = [420, 214];
  C.raw(`<path d="M${B[0]},${B[1]}l0,30" stroke="${INK}" stroke-width="14"/><path d="M${B[0]},${B[1]}l0,30" stroke="#4a4642" stroke-width="8"/>`);
  const bell = smooth([[B[0] - 40, 252], [B[0] + 40, 252], [B[0] + 70, 330], [B[0] + 84, 430], [B[0] + 120, 470], [B[0] - 120, 470], [B[0] - 84, 430], [B[0] - 70, 330]], true, 0.5);
  C.cel(bell, '#7a5a30', { w: 6.5, shadow: T.shR([B[0] + 10, 250]), rim: [-5, -5], rimW: 9 });
  C.raw(`<path d="M${B[0] - 104},448Q${B[0]},470 ${B[0] + 104},448" stroke="#3a2a18" stroke-width="5" fill="none"/><path d="M${B[0] - 50},280Q${B[0] - 70},360 ${B[0] - 84},440" stroke="#c8a870" stroke-width="5" fill="none" opacity="0.5"/>`);
  C.raw(`<ellipse cx="${B[0]}" cy="470" rx="120" ry="20" fill="#1a120a" stroke="${INK}" stroke-width="5"/>`);
  // green bloom of verdigris
  for (let i = 0; i < 8; i++) C.raw(`<ellipse cx="${f(B[0] - 60 + C.r() * 140)}" cy="${f(290 + C.r() * 150)}" rx="${f(6 + C.r() * 12)}" ry="${f(4 + C.r() * 8)}" fill="#4a6a58" opacity="0.6"/>`);
  // the rope from the bell's lever, worn to a few threads near the top, then hanging on down
  const R0 = [B[0] + 120, 300];
  C.cel(poly([[B[0] + 30, 290], [B[0] + 150, 288], [B[0] + 150, 306], [B[0] + 30, 308]]), '#2a2624', { w: 4.5 });
  C.raw(`<path d="M${R0[0] + 20},306L${R0[0] + 22},360" stroke="${INK}" stroke-width="13"/><path d="M${R0[0] + 20},306L${R0[0] + 22},360" stroke="#9a8462" stroke-width="8"/>`);
  for (const dx of [-3, 1, 4]) C.raw(`<path d="M${R0[0] + 22 + dx},360q${dx * 2},20 ${dx},40" stroke="${INK}" stroke-width="3.5" fill="none"/><path d="M${R0[0] + 22 + dx},360q${dx * 2},20 ${dx},40" stroke="#b8a482" stroke-width="1.6" fill="none"/>`);
  C.raw(`<path d="M${R0[0] + 24},400Q${R0[0] + 30},600 ${R0[0] + 18},760" stroke="${INK}" stroke-width="13" fill="none"/><path d="M${R0[0] + 24},400Q${R0[0] + 30},600 ${R0[0] + 18},760" stroke="#9a8462" stroke-width="8" fill="none"/>`);
  for (const dx of [-8, -2, 5, 10]) C.raw(`<path d="M${R0[0] + 18},760l${dx},${16 + Math.abs(dx)}" stroke="#9a8462" stroke-width="2.5"/>`);
  C.safe('bell', B[0], 400);
  return C.svg();
};
