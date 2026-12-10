'use strict';
// The Meltwater Font (Sundered Rime): a basin worn into the glacier, rimmed with fitted stones. Meltwater runs into it
// scalding at the left lip and steams; the right side is frozen over, icicles hanging from its lip, and coins lie at
// the bottom under the thin ice.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('rime_meltwater_font', { room: 'rime_crevasse', crop: { cx: 0.5, zoom: 1.3, cy: 0.45, dim: 0.75 }, light: '#e8f2f8' });
  const c = [600, 640], rx = 380, ry = 132;
  // the glacier floor round the basin
  C.raw(`<path d="M-10,520Q600,470 1210,520L1210,1090L-10,1090Z" fill="#a8c4d4" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 10; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(560 + C.r() * 500)}l${f(40 + C.r() * 120)},${f((C.r() - 0.5) * 20)}" stroke="#6a8ca0" stroke-width="2.5" opacity="0.6"/>`);
  // the meltwater falling into the left lip down a runnel in the ice, steaming
  C.cel(smooth([[150, 0], [210, 0], [236, 300], [250, 560], [196, 580], [176, 300]], true, 0.5), '#7aa4bc', { w: 4, hatch: 0 });
  C.raw(`<path d="M206,0C214,200 224,380 230,580" stroke="#e8f4fa" stroke-width="10" fill="none" opacity="0.8"/><path d="M200,0C206,200 214,380 222,580" stroke="#6a96b0" stroke-width="3" fill="none"/>`);
  // the stone rim: fitted blocks round an ellipse, the back half first
  const blocks = (a0, a1, n) => { for (let i = 0; i < n; i++) { const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n, P = (t, k) => [c[0] + Math.cos(t) * rx * k, c[1] + Math.sin(t) * ry * k];
    const q = [P(t0, 1.12), P(t1, 1.12), P(t1, 0.94), P(t0, 0.94)], front = Math.sin((t0 + t1) / 2) > 0;
    C.cel(poly(q), front ? '#5e6266' : '#6e7276', { w: 4.5, shadow: front ? poly([q[2], q[3], [q[3][0], q[3][1] + 40], [q[2][0], q[2][1] + 40]]) : undefined, rim: [-2, -3] });
    if (front) C.cel(poly([q[3], q[2], [q[2][0], q[2][1] + 34], [q[3][0], q[3][1] + 34]]), '#44484c', { w: 4 }); } };
  blocks(Math.PI, Math.PI * 2, 9);
  // the water: steaming and dark on the left, frozen over on the right with coins under the skin
  const wcid = 'w' + C.id_(); C.def(`<clipPath id="${wcid}"><ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx * 0.94}" ry="${ry * 0.94}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${wcid})"><rect x="0" y="0" width="1200" height="1080" fill="#1e3a4a"/>`);
  T.coins(C, [[640, 650], [700, 680], [760, 640], [820, 670], [690, 620], [880, 640], [740, 700], [600, 690]], 0, 8, { size: 15 });
  C.raw(`<path d="M560,480C600,600 520,700 580,800L1100,800L1100,480Z" fill="#c8e0ec" opacity="0.6"/><path d="M560,480C600,600 520,700 580,800" stroke="#f0f8fc" stroke-width="5" fill="none"/>`);
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(620 + C.r() * 340)},${f(560 + C.r() * 140)}l${f(30 + C.r() * 60)},${f((C.r() - 0.5) * 40)}" stroke="#f4fafc" stroke-width="2" opacity="0.8"/>`);
  for (let i = 0; i < 10; i++) C.raw(`<circle cx="${f(260 + C.r() * 280)}" cy="${f(580 + C.r() * 110)}" r="${f(3 + C.r() * 6)}" fill="none" stroke="#a8c8d8" stroke-width="2" opacity="0.7"/>`);
  C.raw('</g>');
  blocks(0, Math.PI, 11);
  // icicles from the right half of the rim's front lip
  for (let i = 0; i < 12; i++) { const t = 0.05 + i * 0.045, x = c[0] + Math.cos(t * Math.PI) * rx * 1.08, y = c[1] + Math.sin(t * Math.PI) * ry * 1.08 + 34, l = 30 + C.r() * 70;
    C.raw(`<path d="M${f(x - 7)},${f(y)}L${f(x)},${f(y + l)}L${f(x + 7)},${f(y)}Z" fill="#d8ecf4" stroke="${INK}" stroke-width="3"/>`); }
  // steam off the hot side
  C.haze(330, 520, 420, 240, '#eef4f6', 0.55); C.haze(300, 380, 260, 260, '#eef4f6', 0.35);
  T.smoke(C, [300, 600], 260, { col: '#f0f4f6', op: 0.45, w: 5, n: 3 });
  C.safe('coins', 760, 660);
  return C.svg();
};
