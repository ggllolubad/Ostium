'use strict';
// The Late Arrival (Stilled Spire): a spiral stair of stone, rimed with frost, climbing round its column; one line of
// bootprints going up it, crisp at the bottom and fading with age toward the top; a clock face in the wall with ice
// over its hands.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('spire_late_arrival', { room: 'spire_stair', crop: { cx: 0.55, zoom: 1.4, cy: 0.42, dim: 0.55 }, light: '#dce8f0' });
  // the curved wall of the stair well
  T.blockWall(C, -10, -10, 1210, 1090, { col: '#34323a', course: 90 });
  const vg = 'vg' + C.id_(); C.def(`<radialGradient id="${vg}" cx="0.45" cy="0.55" r="0.7"><stop offset="0.4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></radialGradient>`);
  C.raw(`<rect width="1200" height="1080" fill="url(#${vg})"/>`);
  // the clock face in the wall, upper right, iced over
  const K = [900, 250], R = 120;
  C.cel(`M${K[0] - R - 20},${K[1]}a${R + 20},${R + 20} 0 1,0 ${2 * R + 40},0a${R + 20},${R + 20} 0 1,0 ${-2 * R - 40},0Z`, '#4a4640', { w: 6, rim: [-3, -3] });
  C.cel(`M${K[0] - R},${K[1]}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0Z`, '#c8c0a8', { w: 5, hatch: 0 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; C.raw(`<path d="M${f(K[0] + Math.cos(a) * R * 0.78)},${f(K[1] + Math.sin(a) * R * 0.78)}L${f(K[0] + Math.cos(a) * R * 0.92)},${f(K[1] + Math.sin(a) * R * 0.92)}" stroke="${INK}" stroke-width="${i % 3 ? 3 : 6}"/>`); }
  C.raw(`<path d="M${K[0]},${K[1]}L${K[0] - 4},${K[1] - 78}M${K[0]},${K[1]}L${K[0] + 50},${K[1] - 30}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="${K[0]}" cy="${K[1]}" r="8" fill="${INK}"/>`);
  T.iceOver(C, `M${K[0] - R + 10},${K[1] - 20}C${K[0] - 60},${K[1] - 130} ${K[0] + 70},${K[1] - 120} ${K[0] + R - 10},${K[1] - 40}C${K[0] + 90},${K[1] + 40} ${K[0] - 60},${K[1] + 60} ${K[0] - R + 10},${K[1] - 20}Z`, { op: 0.45 });
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(K[0] - 60 + i * 15)},${f(K[1] + R + 16)}l4,${f(16 + (i % 3) * 12)}l4,${f(-16 - (i % 3) * 12)}" fill="#d8ecf4" stroke="${INK}" stroke-width="2.5"/>`);
  // the stair: wedge treads winding up from the near bottom left, round the column on the left and away up the right
  // the treads climb round the column: each a wedge, narrow at the column and deep at the wall, with its riser below its
  // front edge; higher steps are shorter as they turn away round the curve, until the stair passes out of sight
  const N = 10, treads = [];
  for (let i = 0; i < N; i++) { const t = i / (N - 1), y = 1000 - t * 820, W = 820 * Math.cos(t * 1.25) + 40, dIn = 26 - t * 8, dOut = 110 - t * 50, rise = 56 - t * 22, sk = 40 * t;
    treads.push({ t, front: [[300, y], [300 + W, y - sk]], back: [[300, y - dIn], [300 + W + 30 - t * 40, y - sk - dOut]], rise }); }
  for (let i = N - 1; i >= 0; i--) { const { t, front, back, rise } = treads[i];
    const top = [front[0], back[0], back[1], front[1]];
    C.cel(poly([front[0], front[1], [front[1][0], front[1][1] + rise], [front[0][0], front[0][1] + rise]]), '#2a2830', { w: 4.5, hatch: 0.3 });
    C.cel(poly(top), '#5e5c66', { w: 5, rim: [-2, -3] });
    C.raw(`<path d="${poly(top)}" fill="#e8f0f4" opacity="0.5"/><path d="M${f(front[0][0])},${f(front[0][1])}L${f(front[1][0])},${f(front[1][1])}" stroke="#f4f8fa" stroke-width="4" opacity="0.7"/>`);
    // a pair of bootprints on each tread, fading with age toward the top
    const m = [300 + (front[1][0] - 300) * 0.42, (front[0][1] + back[1][1]) / 2 - 2], op = Math.max(0.05, 0.95 - t * 1.05), k = 1 - t * 0.4;
    C.raw(`<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(24 * k)}" ry="${f(9 * k)}" fill="#24242c" opacity="${op.toFixed(2)}" transform="rotate(-8 ${f(m[0])} ${f(m[1])})"/><ellipse cx="${f(m[0] + 34 * k)}" cy="${f(m[1] - 1)}" rx="${f(12 * k)}" ry="${f(8 * k)}" fill="#24242c" opacity="${op.toFixed(2)}"/>`);
  }
  C.cel(poly([[150, -10], [310, -10], [310, 1090], [150, 1090]]), '#3e3c44', { w: 6, shadow: T.shR([250, 0]), rim: [-3, 0] });
  C.haze(600, 980, 900, 160, '#e0ecf4', 0.25);
  C.safe('clock', K[0], K[1]);
  return C.svg();
};
