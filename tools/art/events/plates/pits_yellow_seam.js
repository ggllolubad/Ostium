'use strict';
// The Yellow Seam (Sulphur Pits): a rock face split by a thick vein of pure brimstone, bright as butter, with a miner's
// pick still driven into it; the air shimmering with heat; a glove dropped on the floor.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('pits_yellow_seam', { room: 'pits_vent', crop: { cx: 0.5, zoom: 1.6, cy: 0.5, dim: 0.6 }, light: '#ffd860' });
  // the rock face, filling most of the plate, faceted
  const face = smooth([[-20, -20], [1220, -20], [1220, 860], [980, 900], [700, 880], [400, 910], [120, 880], [-20, 900]], true, 0.3);
  C.cel(face, '#4a3a2c', { w: 6, hatch: 0.25 });
  // the strata, running across at a slant, and the cracks between the blocks
  for (let i = 0; i < 9; i++) { const y = 40 + i * 100 + (C.r() - 0.5) * 30; C.raw(`<path d="M-10,${f(y)}C300,${f(y - 40)} 700,${f(y + 30)} 1210,${f(y - 60)}" stroke="#2a2018" stroke-width="${f(3 + C.r() * 4)}" fill="none" opacity="0.8"/><path d="M-10,${f(y + 8)}C300,${f(y - 32)} 700,${f(y + 38)} 1210,${f(y - 52)}" stroke="#6a5640" stroke-width="2" fill="none" opacity="0.5"/>`); }
  for (let i = 0; i < 22; i++) { const x = C.r() * 1200, y = C.r() * 860; C.raw(`<path d="M${f(x)},${f(y)}l${f((C.r() - 0.5) * 30)},${f(30 + C.r() * 60)}l${f((C.r() - 0.5) * 30)},${f(20 + C.r() * 40)}" stroke="#1e1610" stroke-width="3" fill="none" opacity="0.8"/>`); }
  // the seam: a broad jagged band of yellow from top right down to the lower left
  const top = [[760, -20], [900, -20], [880, 80], [850, 140], [870, 220], [800, 300], [770, 420], [690, 500], [600, 620], [520, 690], [420, 820], [350, 860], [300, 900], [180, 900], [230, 840], [320, 760], [380, 700], [500, 560], [560, 470], [640, 360], [690, 260], [740, 160], [730, 60]];
  C.glow(560, 480, 380, '#ffd040', 0.45);
  C.cel(poly(top.map(([x, y], i) => [x + (i % 2 ? 14 : -10), y])), '#e8c030', { w: 6, hatch: 0, tone: 0.35, light: poly([[0, 0], [700, 0], [300, 900], [0, 900]]), li: 'rgba(255,250,210,0.5)', rim: [-3, -3], rimCol: '#fff8c8' });
  for (let i = 0; i < 26; i++) { const t = C.r(), p = [760 + (180 - 760) * t + 60 * (1 - t) + (C.r() - 0.5) * 70, -20 + 920 * t + (C.r() - 0.5) * 40], s = 8 + C.r() * 18;
    C.raw(`<path d="M${f(p[0])},${f(p[1] - s)}L${f(p[0] + s * 0.8)},${f(p[1])}L${f(p[0])},${f(p[1] + s * 0.7)}L${f(p[0] - s * 0.7)},${f(p[1])}Z" fill="${C.r() < 0.5 ? '#fff0a0' : '#c89a18'}" stroke="#5a4210" stroke-width="2"/>`); }
  for (let i = 0; i < 18; i++) { const t = C.r(), p = [820 - 560 * t + (C.r() - 0.5) * 60, -10 + 900 * t]; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(30 + C.r() * 30)},${f(-20 - C.r() * 20)}l${f(10)},${f(40)}Z" fill="${C.r() < 0.5 ? '#fff4b0' : '#b88a10'}" opacity="0.7"/>`); }
  C.raw(`<path d="${poly(top.map(([x, y], i) => [x + (i % 2 ? 14 : -10), y]))}" fill="none" stroke="#8a5a10" stroke-width="10" opacity="0.5"/>`);
  // the pick driven into the seam, its haft angled out toward us
  const tip = [610, 470], hd = [520, 420];
  C.cel(smooth([[hd[0] - 130, hd[1] + 30], [hd[0] - 60, hd[1] - 20], [hd[0] + 30, hd[1] - 30], [tip[0], tip[1] - 6], [hd[0] + 30, hd[1] + 6], [hd[0] - 60, hd[1] + 30], [hd[0] - 140, hd[1] + 56]], true, 0.4), '#3a3836', { w: 6, shadow: T.shR([hd[0], hd[1] + 10]), rim: [-3, -4], rimCol: '#fff0a0' });
  C.cel(poly([[hd[0] - 30, hd[1] - 4], [hd[0] + 6, hd[1] - 10], [hd[0] + 12, hd[1] + 22], [hd[0] - 22, hd[1] + 28]]), '#2a2826', { w: 5 });
  C.raw(`<path d="M${hd[0] - 12},${hd[1] + 10}L${hd[0] - 160},${hd[1] + 470}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${hd[0] - 12},${hd[1] + 10}L${hd[0] - 160},${hd[1] + 470}" stroke="#7a5a3a" stroke-width="22" stroke-linecap="round"/><path d="M${hd[0] - 18},${hd[1] + 14}L${hd[0] - 164},${hd[1] + 460}" stroke="#b8946a" stroke-width="4" opacity="0.6"/>`);
  // the floor and the dropped glove
  C.raw(`<path d="M-10,890L1210,870L1210,1090L-10,1090Z" fill="#241a12" stroke="${INK}" stroke-width="4"/>`);
  C.shadowAt(820, 990, 110, 16, 0.6);
  C.cel(smooth([[740, 990], [760, 940], [820, 930], [880, 946], [910, 970], [880, 1000], [800, 1004]], true, 0.5), '#6a4a2c', { w: 5, shadow: T.shR([830, 940]), rim: [-3, -3] });
  for (const [a, b] of [[[880, 950], [930, 928]], [[890, 962], [946, 950]], [[886, 976], [940, 980]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#6a4a2c" stroke-width="11" stroke-linecap="round"/>`);
  C.cel(smooth([[720, 960], [760, 940], [770, 1000], [730, 1010]], true, 0.5), '#5a3e24', { w: 5 });
  // heat haze: wavering lines across the seam
  for (let i = 0; i < 7; i++) { const y = 140 + i * 110; C.raw(`<path d="M${f(380 + C.r() * 100)},${y}q30,-12 60,0t60,0t60,0t60,0" stroke="#fff4c8" stroke-width="2" fill="none" opacity="0.25"/>`); }
  C.haze(600, 400, 900, 700, '#ffe8a0', 0.15);
  return C.svg();
};
