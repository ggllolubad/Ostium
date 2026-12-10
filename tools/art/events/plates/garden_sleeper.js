'use strict';
// The Sleeper in the Roots (Blighted Garden): a gardener in his apron asleep on his back in a hollow of pale roots, fine
// white threads grown into his ears and under his collar; his straw hat tipped over his eyes, a faint smile below it;
// his trowel dropped beside him.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('garden_sleeper', { room: 'garden_grove', crop: { cx: 0.45, zoom: 1.4, cy: 0.5, dim: 0.62 }, light: '#f0e6c8' });
  C.raw(`<path d="M-10,600L1210,580L1210,1090L-10,1090Z" fill="#3a3a2a" stroke="${INK}" stroke-width="4"/>`);
  // the hollow, and the pale roots knotting round it
  C.cel(smooth([[140, 860], [260, 720], [600, 680], [980, 700], [1110, 840], [900, 980], [400, 1000]], true, 0.6), '#2a261c', { w: 5, hatch: 0.3 });
  // a pale root: tapering from w to a thread along pts
  const root = (pts0, w) => { const pts = []; for (let i = 0; i < pts0.length - 1; i++) { const a = pts0[i], b = pts0[i + 1]; pts.push(a, [(a[0] + b[0]) / 2 + (C.r() - 0.5) * 30, (a[1] + b[1]) / 2 + (C.r() - 0.5) * 30]); } pts.push(pts0[pts0.length - 1]); const L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / l, d[0] / l], ww = w * (1 - i / (pts.length - 1) * 0.6);
      L.push([pts[i][0] + n[0] * ww, pts[i][1] + n[1] * ww]); R.push([pts[i][0] - n[0] * ww, pts[i][1] - n[1] * ww]); }
    C.cel(smooth([...L, ...R.reverse()], true, 0.6), '#d8d0bc', { w: 4.5, hatch: 0, sh: 'rgba(60,50,30,0.35)', shadow: smooth(R.slice().reverse().concat(pts.slice().reverse()), true, 0.6) }); };
  // roots coming in from the edges of the hollow and running under him
  for (const pts of [[[80, 700], [200, 760], [320, 840], [420, 900]], [[1150, 690], [1000, 760], [860, 860], [760, 920]], [[150, 980], [300, 940], [520, 950], [700, 990]], [[600, 660], [640, 720], [700, 760]], [[1100, 960], [960, 940], [860, 980]]]) root(pts, 26);
  // the gardener, lying along the hollow, head to the left
  const H = [290, 760], K = 1.25;
  for (const dy of [-14, 30]) { C.cel(require('../plate').capsule([560, 790 + dy], [950, 810 + dy], 40, 32), '#4a4030', { w: 6, rim: [-3, -3] });
    C.cel(smooth([[940, 776 + dy], [1010, 764 + dy], [1046, 810 + dy], [1010, 846 + dy], [940, 846 + dy]], true, 0.5), '#2a1e14', { w: 5 }); }
  C.cel(smooth([[320, 700], [460, 676], [620, 700], [650, 800], [620, 870], [460, 884], [320, 860], [296, 780]], true, 0.6), '#5a5040', { w: 6, shadow: poly([[280, 800], [700, 800], [700, 920], [280, 920]]), rim: [-3, -4] });
  C.cel(smooth([[400, 712], [620, 712], [668, 820], [600, 872], [420, 870], [380, 800]], true, 0.5), '#7a6a4a', { w: 5, rim: [-3, -4] });
  C.raw(`<path d="M400,724l-46,-24M610,724l36,-28" stroke="${INK}" stroke-width="5"/>`);
  T.arm(C, [460, 720], [580, 770], { el: [526, 700], w: 40, col: '#5a5040', skin: '#b89478' });
  // two thin roots grown over him, across his legs and his chest
  root([[560, 640], [640, 760], [700, 880], [740, 960]], 14); root([[900, 700], [880, 800], [860, 900]], 12);
  // the head in profile, turned up; the straw hat tipped over his eyes; the smile showing below it
  C.cel(smooth([[H[0] - 70, H[1] + 10], [H[0] - 60, H[1] - 46], [H[0] + 10, H[1] - 66], [H[0] + 70, H[1] - 36], [H[0] + 70, H[1] + 24], [H[0], H[1] + 48]], true, 0.7), '#b89478', { w: 5, shadow: poly([[H[0] - 90, H[1] + 4], [H[0] + 90, H[1] + 4], [H[0] + 90, H[1] + 70], [H[0] - 90, H[1] + 70]]) });
  C.raw(`<path d="M${H[0] + 6},${H[1] - 2}q20,14 42,-6" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  C.cel(smooth([[H[0] - 110, H[1] - 56], [H[0] - 30, H[1] - 130], [H[0] + 70, H[1] - 130], [H[0] + 130, H[1] - 64], [H[0] + 50, H[1] - 30], [H[0] - 50, H[1] - 28]], true, 0.6), '#c8a858', { w: 5.5, shadow: T.shR([H[0] + 10, H[1] - 130]), rim: [-3, -3] });
  C.cel(smooth([[H[0] - 50, H[1] - 76], [H[0], H[1] - 140], [H[0] + 60, H[1] - 132], [H[0] + 78, H[1] - 76]], true, 0.6), '#b89848', { w: 5 });
  for (let i = 0; i < 7; i++) C.raw(`<path d="M${H[0] - 84 + i * 28},${H[1] - 66 - (i % 2) * 6}l16,-34" stroke="#8a6a2a" stroke-width="2" opacity="0.6"/>`);
  // the white threads: from the roots into his ear and under his collar
  const ear = [H[0] - 36, H[1] + 4], col = [H[0] + 84, H[1] + 34];
  for (let i = 0; i < 10; i++) { const s = [100 + C.r() * 160, 640 + C.r() * 260], e = i < 5 ? ear : col; C.raw(`<path d="M${f(s[0])},${f(s[1])}Q${f((s[0] + e[0]) / 2 + (C.r() - 0.5) * 80)},${f((s[1] + e[1]) / 2 - 40)} ${f(e[0] + (C.r() - 0.5) * 10)},${f(e[1] + (C.r() - 0.5) * 10)}" stroke="#f4f0e8" stroke-width="1.8" fill="none" opacity="0.9"/>`); }
  // the dropped trowel
  C.raw(`<path d="M720,1000L800,976" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M720,1000L800,976" stroke="#7a5a3a" stroke-width="9" stroke-linecap="round"/>`);
  C.cel(smooth([[800, 960], [900, 940], [920, 962], [820, 1000]], true, 0.4), '#6a6866', { w: 5, rim: [-3, -3] });
  C.safe('hat', H[0], H[1] - 70);
  return C.svg();
};
