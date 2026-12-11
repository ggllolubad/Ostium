'use strict';
// The Sleeper in the Roots (Blighted Garden): a gardener in his apron asleep on his back in a hollow of pale roots, fine
// white threads grown into his ears and under his collar; his straw hat tipped over his eyes, a faint smile below it;
// his trowel dropped beside him.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('garden_sleeper', { room: 'garden_grove', crop: { cx: 0.2, zoom: 1.4, cy: 0.5, dim: 0.62 }, light: '#f0e6c8' });
  C.raw(`<path d="M-10,440L1210,420L1210,1090L-10,1090Z" fill="#3a3a2a" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 60; i++) { const x = C.r() * 1200, y = 450 + C.r() * 200; C.raw(`<path d="M${f(x)},${f(y)}l-4,-${f(8 + C.r() * 12)}M${f(x)},${f(y)}l5,-${f(10 + C.r() * 12)}" stroke="#5a5a40" stroke-width="2"/>`); }
  C.raw('<g transform="translate(570 850) scale(1.2) translate(-620 -900)">');
  // the hollow, and the pale roots knotting round it
  C.cel(smooth([[140, 860], [260, 720], [600, 680], [980, 700], [1110, 840], [900, 980], [400, 1000]], true, 0.6), '#2a261c', { w: 5, hatch: 0.3 });
  // a pale root: tapering from w to a thread along pts
  const root = (pts0, w) => { const pts = []; for (let i = 0; i < pts0.length - 1; i++) { const a = pts0[i], b = pts0[i + 1]; pts.push(a, [(a[0] + b[0]) / 2 + (C.r() - 0.5) * 60, (a[1] + b[1]) / 2 + (C.r() - 0.5) * 50]); } pts.push(pts0[pts0.length - 1]); const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / l, d[0] / l], ww = w * (1 - i / (pts.length - 1) * 0.6);
      L.push([pts[i][0] + n[0] * ww, pts[i][1] + n[1] * ww]); R.push([pts[i][0] - n[0] * ww, pts[i][1] - n[1] * ww]); }
    C.cel(smooth([...L, ...R.reverse()], true, 0.6), '#d8d0bc', { w: 4.5, hatch: 0, sh: 'rgba(60,50,30,0.35)', shadow: smooth(R.slice().reverse().concat(pts.slice().reverse()), true, 0.6) });
    // knots and hair-fine rootlets branching off it
    for (let i = 1; i < pts.length - 1; i += 2) { const p = pts[i]; for (let k = 0; k < 3; k++) C.raw(`<path d="M${f(p[0])},${f(p[1])}q${f((C.r() - 0.5) * 50)},${f(20 + C.r() * 20)} ${f((C.r() - 0.5) * 70)},${f(30 + C.r() * 40)}" stroke="#d8d0bc" stroke-width="2.5" fill="none"/>`); } };
  // roots coming in from the edges of the hollow and running under him
  for (const pts of [[[80, 700], [200, 760], [320, 840], [420, 900]], [[1150, 690], [1000, 760], [860, 860], [760, 920]], [[150, 980], [300, 940], [520, 950], [700, 990]], [[600, 660], [640, 720], [700, 760]], [[1100, 960], [960, 940], [860, 980]]]) root(pts, 26);
  // the gardener, lying on his back along the hollow, head to the left, hands folded on his apron
  const J = F.pose('lie', [700, 870], 900, { mod: { head: [0, -10], ha: [[60, -40], [80, -30]].map(d => d)[0], el: [0, -30] } });
  J.ha = [[J.pelvis[0] - 60, J.pelvis[1] - 50], [J.pelvis[0] - 30, J.pelvis[1] - 60]]; J.el = [[J.sh[0][0] + 110, J.sh[0][1] - 10], [J.sh[1][0] + 120, J.sh[1][1] - 34]];
  F.fig(C, J, { top: '#5a5040', legs: '#4a4030', robe: { hem: 0.45, col: '#8a7a58' }, hood: false, faceLit: true, hair: '#4a3a28', skin: '#b89478', hands: ['limp', 'limp'], belt: '#3a2a1a', rimCol: '#f0e6c8' });
  // two thin roots grown over him, across his legs and his chest
  root([[560, 700], [620, 790], [700, 860], [760, 930]], 14); root([[960, 740], [930, 820], [900, 900]], 12);
  // the straw hat tipped down over the top of his face; the smile showing below its brim
  const H = [J.head[0] - 46, J.head[1]], Hs = J.head;
  
  C.cel(smooth([[H[0] - 30, H[1] - 110], [H[0] + 40, H[1] - 90], [H[0] + 60, H[1] - 10], [H[0] + 40, H[1] + 60], [H[0] - 10, H[1] + 30], [H[0] - 40, H[1] - 40]], true, 0.6), '#c8a858', { w: 5.5, shadow: F.crescent([[H[0] - 30, H[1] - 110], [H[0] + 60, H[1] - 10], [H[0] + 40, H[1] + 60], [H[0] - 40, H[1] - 40]], 20), rim: [-3, -3] });
  C.cel(smooth([[H[0] - 10, H[1] - 60], [H[0] + 50, H[1] - 50], [H[0] + 70, H[1] + 10], [H[0] + 20, H[1] + 10]], true, 0.6), '#b89848', { w: 5 });
  // below the brim, his chin and mouth turned up: smiling
  C.cel(smooth([[Hs[0] - 4, Hs[1] - 36], [Hs[0] + 46, Hs[1] - 66], [Hs[0] + 86, Hs[1] - 30], [Hs[0] + 72, Hs[1] + 10], [Hs[0] + 16, Hs[1] + 8]], true, 0.8), '#c8a084', { w: 4.5, rim: [-3, -3] });
  C.raw(`<path d="M${f(Hs[0] + 22)},${f(Hs[1] - 26)}q20,18 44,-4" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${f(Hs[0] + 18)},${f(Hs[1] - 24)}l-4,-6M${f(Hs[0] + 56)},${f(Hs[1] - 30)}l4,-6" stroke="${INK}" stroke-width="3"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${f(H[0] - 20 + i * 12)},${f(H[1] - 90 + i * 22)}l30,8" stroke="#8a6a2a" stroke-width="2" opacity="0.6"/>`);
  // the dropped trowel by his hand
  C.raw(`<path d="M820,990L900,966" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M820,990L900,966" stroke="#7a5a3a" stroke-width="9" stroke-linecap="round"/>`);
  C.cel(smooth([[900, 950], [1000, 930], [1020, 952], [920, 990]], true, 0.4), '#6a6866', { w: 5, rim: [-3, -3] });
  // the white threads: from the roots into his ear and under his collar
  const ear = [H[0] - 10, H[1] + 20], col = [J.neck[0] + 20, J.neck[1] + 10];
  for (let i = 0; i < 16; i++) { const st = [80 + C.r() * 200, 660 + C.r() * 300], e = i < 8 ? ear : col, d = `M${f(st[0])},${f(st[1])}Q${f((st[0] + e[0]) / 2 + (C.r() - 0.5) * 80)},${f((st[1] + e[1]) / 2 - 40)} ${f(e[0] + (C.r() - 0.5) * 10)},${f(e[1] + (C.r() - 0.5) * 10)}`;
    C.raw(`<path d="${d}" stroke="${INK}" stroke-width="4.5" fill="none" opacity="0.5"/><path d="${d}" stroke="#f4f0e4" stroke-width="2.4" fill="none"/>`); }
  C.glow(ear[0], ear[1], 50, '#ffffff', 0.4);
  C.raw('</g>');
  C.safe('hat', H[0], H[1]);
  return C.svg();
};
