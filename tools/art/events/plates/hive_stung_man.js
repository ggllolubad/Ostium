'use strict';
// The Stung Man (Venom Spires): a traveller sitting with his back against the comb, legs out, one hand raised as he
// talks; a black sting the length of a hand standing out of his chest; his pack spilled beside him.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('hive_stung_man', { room: 'hive_brood', crop: { cx: 0.5, zoom: 1.4, cy: 0.45, dim: 0.5 }, light: '#ffc870' });
  // the comb wall behind him, the floor
  const R = 46, hx = R * Math.sqrt(3);
  for (let row = -1; row < 13; row++) for (let col = -1; col < 11; col++) { const x = col * hx + (row % 2) * hx / 2, y = row * R * 1.5; if (y > 780) continue;
    const pts = Array.from({ length: 6 }, (_, i) => [x + Math.cos(Math.PI / 6 + i * Math.PI / 3) * R, y + Math.sin(Math.PI / 6 + i * Math.PI / 3) * R]);
    C.raw(`<path d="${poly(pts)}" fill="#2a1c0e" stroke="${INK}" stroke-width="4.5"/><path d="${poly(pts.map(([px, py]) => [x + (px - x) * 0.66 + 4, y + (py - y) * 0.66 + 6]))}" fill="#0c0804"/>`); }
  C.raw(`<path d="M-10,760L1210,740L1210,1090L-10,1090Z" fill="#1e160c" stroke="${INK}" stroke-width="4"/>`);
  C.lightPool(560, 640, 520, '#ffb050', 0.35);
  // the spilled pack: the satchel on its side, a loaf, a rolled blanket, a tin cup
  C.cel(smooth([[790, 900], [820, 820], [930, 806], [990, 850], [980, 920], [860, 930]], true, 0.5), '#5a4028', { w: 6, shadow: T.shR([900, 806]), rim: [-3, -3] });
  C.cel(smooth([[960, 900], [1010, 870], [1080, 880], [1100, 920], [1040, 940]], true, 0.6), '#8a6a3a', { w: 5 });
  C.cel(require('../plate').capsule([720, 960], [880, 990], 30, 30), '#4a5260', { w: 5, rim: [-3, -3] });
  C.cel(smooth([[1060, 980], [1100, 970], [1110, 1010], [1066, 1016]], true, 0.4), '#7a7c80', { w: 4.5 });
  // the traveller, sitting against the wall, legs out toward us, hood up, face in shadow
  const S = [480, 780];
  for (const [a, b, c] of [[[S[0] - 40, S[1] + 40], [S[0] + 60, S[1] + 180], [S[0] + 220, S[1] + 210]], [[S[0] + 30, S[1] + 30], [S[0] + 160, S[1] + 130], [S[0] + 300, S[1] + 160]]]) {
    C.cel(require('../plate').capsule(a, b, 42, 36), '#4a3a2a', { w: 6, rim: [-3, -3] }); C.cel(require('../plate').capsule(b, c, 36, 30), '#4a3a2a', { w: 6, rim: [-3, -3] });
    C.cel(smooth([[c[0] - 10, c[1] - 40], [c[0] + 40, c[1] - 50], [c[0] + 54, c[1] + 10], [c[0] - 6, c[1] + 30]], true, 0.4), '#2a1e14', { w: 5 }); }
  C.cel(smooth([[S[0] - 110, S[1] + 60], [S[0] - 120, S[1] - 120], [S[0] - 80, S[1] - 260], [S[0], S[1] - 300], [S[0] + 80, S[1] - 270], [S[0] + 110, S[1] - 140], [S[0] + 100, S[1] + 60]], true, 0.6), '#5a4632', { w: 6, shadow: T.shR([S[0] + 10, S[1] - 300]), rim: [-5, -4], rimW: 8 });
  T.hood(C, [S[0] - 4, S[1] - 330], 100, { col: '#5a4632', turn: 1, tilt: -6 });
  // the sting standing out of his chest, black and glossy, a little blood at its root
  const st0 = [S[0] + 20, S[1] - 170], st1 = [S[0] + 280, S[1] - 330];
  C.cel(`M${st0[0] - 18},${st0[1] - 22}Q${(st0[0] + st1[0]) / 2},${(st0[1] + st1[1]) / 2 - 16} ${st1[0]},${st1[1]}Q${(st0[0] + st1[0]) / 2 + 12},${(st0[1] + st1[1]) / 2 + 10} ${st0[0] + 20},${st0[1] + 18}Z`, '#120c0a', { w: 5, hatch: 0, rim: [-3, -3], rimCol: '#ffd890' });
  C.raw(`<path d="M${st0[0] + 20},${st0[1] - 16}L${st1[0] - 30},${st1[1] + 12}" stroke="#8a7a6a" stroke-width="2.5" opacity="0.8"/><path d="M${st0[0] - 6},${st0[1] + 4}q-6,40 -2,70" stroke="#6a1410" stroke-width="9" fill="none" stroke-linecap="round"/>`);
  // the near hand raised mid-sentence, the other lying in his lap
  T.arm(C, [S[0] - 60, S[1] - 230], [S[0] - 200, S[1] - 320], { el: [S[0] - 170, S[1] - 190], w: 40, col: '#5a4632', skin: '#a88a72' });
  T.arm(C, [S[0] + 60, S[1] - 220], [S[0] + 80, S[1] - 60], { el: [S[0] + 90, S[1] - 140], w: 40, col: '#5a4632', skin: '#a88a72', fist: true });
  C.safe('hand', S[0] - 200, S[1] - 320);
  return C.svg();
};
