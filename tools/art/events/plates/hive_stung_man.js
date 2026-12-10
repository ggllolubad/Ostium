'use strict';
// The Stung Man (Venom Spires): a traveller sitting with his back against the comb, legs out, one hand raised as he
// talks; a black sting the length of a hand standing out of his chest; his pack spilled beside him.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('hive_stung_man', { room: 'hive_brood', crop: { cx: 0.5, zoom: 1.4, cy: 0.45, dim: 0.5 }, light: '#ffc870' });
  // the comb wall behind him, the floor
  const R = 46, hx = R * Math.sqrt(3);
  for (let row = -1; row < 13; row++) for (let col = -1; col < 15; col++) { const x = col * hx + (row % 2) * hx / 2, y = row * R * 1.5; if (y > 780) continue;
    const pts = Array.from({ length: 6 }, (_, i) => [x + Math.cos(Math.PI / 6 + i * Math.PI / 3) * R, y + Math.sin(Math.PI / 6 + i * Math.PI / 3) * R]);
    C.raw(`<path d="${poly(pts)}" fill="#2a1c0e" stroke="${INK}" stroke-width="4.5"/><path d="${poly(pts.map(([px, py]) => [x + (px - x) * 0.66 + 4, y + (py - y) * 0.66 + 6]))}" fill="#0c0804"/>`); }
  C.raw(`<path d="M-10,760L1210,740L1210,1090L-10,1090Z" fill="#1e160c" stroke="${INK}" stroke-width="4"/>`);
  C.lightPool(560, 640, 520, '#ffb050', 0.35);
  // the spilled pack: the satchel on its side, a loaf, a rolled blanket, a tin cup
  C.cel(smooth([[790, 900], [820, 820], [930, 806], [990, 850], [980, 920], [860, 930]], true, 0.5), '#5a4028', { w: 6, shadow: F.crescent([[790, 900], [820, 820], [930, 806], [990, 850], [980, 920], [860, 930]], 30), rim: [-3, -3] });
  C.line('M820,840Q880,880 960,850', { w: 4 }); C.line('M800,880Q760,820 820,780Q900,760 940,810', { w: 6, col: '#3a2818' });
  C.cel(smooth([[960, 900], [1010, 870], [1080, 880], [1100, 920], [1040, 940]], true, 0.6), '#8a6a3a', { w: 5 });
  C.cel(require('../plate').capsule([720, 960], [880, 990], 30, 30), '#4a5260', { w: 5, rim: [-3, -3] });
  C.cel(smooth([[1060, 980], [1100, 970], [1110, 1010], [1066, 1016]], true, 0.4), '#7a7c80', { w: 4.5 });
  // the traveller, sat against the comb, legs out toward us, hood up, face in its shadow; one hand lifted, open, as a
  // man lifts it to make a point; the other loose in his lap
  const J = F.pose('slump', [300, 930], 760, { mod: { head: [10, -20], el1: [110, -40], ha1: [150, -250], el0: [0, 10], ha0: [40, 20] } });
  F.fig(C, J, { top: '#8a7a5a', legs: '#4a4030', robe: { hem: 0.42 }, cloak: { col: '#6a5a3e', len: 0.9 }, hood: { col: '#6a5a3e' }, hands: ['limp', 'open'], chin: true, rimCol: '#ffc870', belt: '#2a1e14' });
  // the sting: a black barb as long as his hand, driven into the chest, a bead of blood where it went in
  const ch = [J.neck[0] + (J.pelvis[0] - J.neck[0]) * 0.4 + 40, J.neck[1] + (J.pelvis[1] - J.neck[1]) * 0.4], tip = [ch[0] + 190, ch[1] + 120];
  C.raw(`<path d="M${f(ch[0] + 10)},${f(ch[1] - 20)}L${f(tip[0])},${f(tip[1])}L${f(ch[0] - 14)},${f(ch[1] + 30)}Z" fill="#0c0806" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${f(ch[0] + 4)},${f(ch[1] - 8)}L${f(tip[0] - 6)},${f(tip[1] + 2)}" stroke="#a89878" stroke-width="3" opacity="0.7"/>`);
  for (let i = 1; i < 5; i++) { const p = [ch[0] + (tip[0] - ch[0]) * i / 5, ch[1] + (tip[1] - ch[1]) * i / 5]; C.raw(`<path d="M${f(p[0])},${f(p[1] + 6)}l-14,12" stroke="${INK}" stroke-width="4"/>`); }
  C.raw(`<path d="M${f(ch[0])},${f(ch[1])}q-4,22 2,40" stroke="#6a0e0a" stroke-width="7" stroke-linecap="round" fill="none"/>`);
  C.safe('sting', tip[0], tip[1]); C.safe('hand', J.ha[1][0], J.ha[1][1]);
  return C.svg();
};
