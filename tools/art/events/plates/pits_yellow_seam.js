'use strict';
// The Yellow Seam (Sulphur Pits): a rock face split by a thick vein of pure brimstone, bright as butter, with a miner's
// pick still driven into it; the air shimmering with heat; a glove dropped on the floor.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('pits_yellow_seam', { room: 'pits_vent', crop: { cx: 0.5, zoom: 1.6, cy: 0.5, dim: 0.6 }, light: '#ffd860' });
  // the rock face, filling most of the plate, faceted
  const face = smooth([[-20, -20], [1220, -20], [1220, 860], [980, 900], [700, 880], [400, 910], [120, 880], [-20, 900]], true, 0.3);
  C.cel(face, '#4a3a2c', { w: 6, hatch: 0.25 });
  // the strata, running across at a slant, and the cracks between the blocks
  // the rock broken into angular blocks: a jittered grid of facets, each its own shade, cracked at its joints
  { const gx = 9, gy = 9, P = []; for (let j = 0; j <= gy; j++) { P.push([]); for (let i = 0; i <= gx; i++) P[j].push([-40 + i * 160 + (i && i < gx ? (C.r() - 0.5) * 150 : 0) + j * 30, -40 + j * 110 + (j && j < gy ? (C.r() - 0.5) * 100 : 0) - i * 26]); }
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], sh = ['#5a4634', '#4a3a2a', '#3e3024', '#54402e'][(i * 3 + j * 5) % 4];
      C.raw(`<path d="${poly(q)}" fill="${sh}" stroke="#1a120c" stroke-width="4"/><path d="M${f(q[0][0])},${f(q[0][1])}L${f(q[1][0])},${f(q[1][1])}" stroke="#8a7458" stroke-width="3" opacity="0.5" transform="translate(0 4)"/><path d="M${f(q[3][0])},${f(q[3][1])}L${f(q[2][0])},${f(q[2][1])}" stroke="#140c08" stroke-width="5" opacity="0.6" transform="translate(0 -5)"/>`); } }
  for (let i = 0; i < 22; i++) { const x = C.r() * 1200, y = C.r() * 860; C.raw(`<path d="M${f(x)},${f(y)}l${f((C.r() - 0.5) * 30)},${f(30 + C.r() * 60)}l${f((C.r() - 0.5) * 30)},${f(20 + C.r() * 40)}" stroke="#1e1610" stroke-width="3" fill="none" opacity="0.8"/>`); }
  // the seam: a broad jagged band of yellow from top right down to the lower left
  const top = [[760, -20], [900, -20], [880, 80], [850, 140], [870, 220], [800, 300], [770, 420], [690, 500], [600, 620], [520, 690], [420, 820], [350, 860], [300, 900], [180, 900], [230, 840], [320, 760], [380, 700], [500, 560], [560, 470], [640, 360], [690, 260], [740, 160], [730, 60]];
  C.glow(560, 480, 380, '#ffd040', 0.45);
  const jag = []; top.forEach(([x, y], i) => { const n = top[(i + 1) % top.length]; jag.push([x + (i % 2 ? 14 : -10), y]); jag.push([(x + n[0]) / 2 + (C.r() - 0.5) * 40, (y + n[1]) / 2 + (C.r() - 0.5) * 30]); });
  C.cel(poly(jag), '#e8c030', { w: 6, hatch: 0, tone: 0.35, light: poly([[0, 0], [700, 0], [300, 900], [0, 900]]), li: 'rgba(255,250,210,0.5)', rim: [-3, -3], rimCol: '#fff8c8' });
  for (let i = 0; i < 26; i++) { const t = C.r(), p = [760 + (180 - 760) * t + 60 * (1 - t) + (C.r() - 0.5) * 70, -20 + 920 * t + (C.r() - 0.5) * 40], s = 8 + C.r() * 18;
    C.raw(`<path d="M${f(p[0])},${f(p[1] - s)}L${f(p[0] + s * 0.8)},${f(p[1])}L${f(p[0])},${f(p[1] + s * 0.7)}L${f(p[0] - s * 0.7)},${f(p[1])}Z" fill="${C.r() < 0.5 ? '#fff0a0' : '#c89a18'}" stroke="#5a4210" stroke-width="2"/>`); }
  for (let i = 0; i < 18; i++) { const t = C.r(), p = [820 - 560 * t + (C.r() - 0.5) * 60, -10 + 900 * t]; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(30 + C.r() * 30)},${f(-20 - C.r() * 20)}l${f(10)},${f(40)}Z" fill="${C.r() < 0.5 ? '#fff4b0' : '#b88a10'}" opacity="0.7"/>`); }
  C.raw(`<path d="${poly(jag)}" fill="none" stroke="#8a5a10" stroke-width="10" opacity="0.5"/>`);
  // the pick driven into the seam, its haft angled out toward us
  const tip = [610, 470], hd = [520, 420];
  C.cel(smooth([[hd[0] - 130, hd[1] + 30], [hd[0] - 60, hd[1] - 20], [hd[0] + 30, hd[1] - 30], [tip[0], tip[1] - 6], [hd[0] + 30, hd[1] + 6], [hd[0] - 60, hd[1] + 30], [hd[0] - 140, hd[1] + 56]], true, 0.4), '#3a3836', { w: 6, shadow: T.shO([hd[0], hd[1] + 10]), rim: [-3, -4], rimCol: '#fff0a0' });
  C.cel(poly([[hd[0] - 30, hd[1] - 4], [hd[0] + 6, hd[1] - 10], [hd[0] + 12, hd[1] + 22], [hd[0] - 22, hd[1] + 28]]), '#2a2826', { w: 5 });
  C.raw(`<path d="M${hd[0] - 12},${hd[1] + 10}L${hd[0] - 160},${hd[1] + 470}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${hd[0] - 12},${hd[1] + 10}L${hd[0] - 160},${hd[1] + 470}" stroke="#7a5a3a" stroke-width="22" stroke-linecap="round"/><path d="M${hd[0] - 18},${hd[1] + 14}L${hd[0] - 164},${hd[1] + 460}" stroke="#b8946a" stroke-width="4" opacity="0.6"/>`);
  // the floor and the dropped glove
  C.raw(`<path d="M-10,890L1210,870L1210,1090L-10,1090Z" fill="#241a12" stroke="${INK}" stroke-width="4"/>`);
  C.shadowAt(830, 1010, 200, 26, 0.6);
  C.raw('<g transform="translate(830 970) scale(1.9) translate(-830 -970)">');
  C.cel(smooth([[740, 990], [760, 940], [820, 930], [880, 946], [910, 970], [880, 1000], [800, 1004]], true, 0.5), '#6a4a2c', { w: 5, shadow: T.shO([830, 940]), rim: [-3, -3] });
  for (const [a, b] of [[[880, 950], [930, 928]], [[890, 962], [946, 950]], [[886, 976], [940, 980]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#6a4a2c" stroke-width="11" stroke-linecap="round"/>`);
  C.cel(smooth([[720, 960], [760, 940], [770, 1000], [730, 1010]], true, 0.5), '#5a3e24', { w: 5 });
  C.raw('</g>');
  // heat haze: the air over the seam wavering, columns of shimmer rising off it
  for (let i = 0; i < 12; i++) { const t = 0.1 + i * 0.07, x = 760 + (180 - 760) * t + 40, y = -20 + 920 * t; let d = `M${f(x)},${f(y)}`; for (let j = 0; j < 5; j++) d += `q${f(12)},${f(-20)} 0,${f(-40)}q${f(-12)},${f(-20)} 0,${f(-40)}`;
    C.raw(`<path d="${d}" stroke="#fff4c8" stroke-width="3" fill="none" opacity="0.4"/>`); }
  C.haze(600, 420, 900, 700, '#ffe8a0', 0.18);
  return C.svg();
};
