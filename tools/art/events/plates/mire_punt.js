'use strict';
// The Punt (Rotmire): "A flat boat waits at the edge of the black water with a pole laid across it. A coin has been
// left on the seat, face down." Close above it: a flat-bottomed punt run up into the reeds, the pole laid across its
// thwarts, and on the middle seat a single coin, the one bright thing. The water round it is black and still, and just
// under its skin, close by the boat, pale faces with their eyes shut, looking up.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('mire_punt', { room: 'mire_drown', crop: { cx: 0.44, zoom: 1.3, cy: 0.5, dim: 0.55 }, light: '#c8d4c0' });
  // the far bank of reeds and the mist on the water
  C.raw(`<path d="M-10,330Q600,300 1210,320L1210,1090L-10,1090Z" fill="#0e1210"/>`);
  const sg = 'wg' + C.id_(); C.def(`<linearGradient id="${sg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6658" stop-opacity="0.7"/><stop offset="0.5" stop-color="#1a201c" stop-opacity="0.3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`);
  C.raw(`<path d="M-10,330Q600,300 1210,320L1210,1090L-10,1090Z" fill="url(#${sg})"/>`);
  for (let i = 0; i < 90; i++) { const x = C.r() * 1220 - 10, y = 330 + C.r() * 30, h = 60 + C.r() * 120; C.raw(`<path d="M${f(x)},${f(y)}q${f((C.r() - 0.5) * 30)},${f(-h * 0.6)} ${f((C.r() - 0.5) * 40)},${f(-h)}" stroke="#2a3226" stroke-width="${f(3 + C.r() * 3)}" fill="none"/>`); }
  C.haze(600, 340, 1400, 160, '#c8d0c0', 0.5);
  // faces under the water: pale ovals seen through the dark, blurred by it, lids closed, mouths a little open
  const bl = 'fb' + C.id_(); C.def(`<filter id="${bl}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>`);
  const face = (x, y, s, a) => C.raw(`<g filter="url(#${bl})" opacity="0.52" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><ellipse cx="0" cy="0" rx="46" ry="62" fill="#c8d4cc"/><path d="M-26,-8q12,8 22,0M6,-8q12,8 22,0" stroke="#1a2420" stroke-width="5" fill="none"/><path d="M-4,4l-4,20l10,0" stroke="#7a8a82" stroke-width="4" fill="none"/><ellipse cx="0" cy="38" rx="14" ry="7" fill="#1a2420"/></g>`);
  face(180, 780, 1.4, -12); face(360, 960, 1.6, 8); face(920, 900, 1.3, 20); face(1060, 660, 1.0, -6); face(640, 1020, 1.2, -18);
  // still black water over them, a few rings
  for (let i = 0; i < 10; i++) { const x = C.r() * 1200, y = 420 + C.r() * 640; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(30 + (y - 400) * 0.1)}" ry="${f(6 + (y - 400) * 0.02)}" fill="none" stroke="#6a7a6a" stroke-width="2" opacity="0.5"/>`); }
  // the punt, its square nose run into the reeds at the upper right, its stern toward us at the lower left
  const P = [[300, 860], [940, 440], [1020, 520], [420, 960]];
  const inner = [[330, 852], [930, 462], [995, 522], [420, 930]];
  // the near side of the hull, a plank face standing above the water
  C.raw(`<path d="M300,860L420,960L1020,520L1020,560L420,1004L300,900Z" fill="#24180e" stroke="${INK}" stroke-width="5"/>`);
  C.cel(poly(P), '#3a2c1e', { w: 7, shadow: F.crescent(P, 40), hatch: 0.2, rim: [-4, -4], rimW: 6 });
  C.raw(`<path d="${poly(inner)}" fill="#2a1e14" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 1; i < 5; i++) { const t = i / 5; C.raw(`<path d="M${f(330 + (930 - 330) * t)},${f(852 + (462 - 852) * t)}L${f(420 + (995 - 420) * t)},${f(930 + (522 - 930) * t)}" stroke="#140e08" stroke-width="3"/>`); }
  // the thwarts across it, the middle one the seat
  const thw = t => { const a = [330 + (930 - 330) * t, 852 + (462 - 852) * t], b = [420 + (995 - 420) * t, 930 + (522 - 930) * t]; T.boxAt(C, [[a[0] - 10, a[1] - 10], [b[0] - 10, b[1] - 10], [b[0] + 20, b[1] + 6], [a[0] + 20, a[1] + 6]], [0, -14], { col: '#5a4430', top: '#6a5038', side: '#3a2a1c' }); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  thw(0.15); const seat = thw(0.5); thw(0.85); { const a = [330 + 600 * 0.5, 852 - 390 * 0.5], b = [420 + 575 * 0.5, 930 - 408 * 0.5]; T.boxAt(C, [[a[0] - 30, a[1] - 24], [b[0] - 30, b[1] - 24], [b[0] + 24, b[1] + 8], [a[0] + 24, a[1] + 8]], [0, -14], { col: '#6a5038', top: '#7a5c40', side: '#3a2a1c' }); }
  // the pole laid across the thwarts, running out past the bow
  C.raw(`<path d="M240,760L1150,600" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M240,760L1150,600" stroke="#8a7050" stroke-width="12" stroke-linecap="round"/><path d="M240,756L1150,596" stroke="#c8b088" stroke-width="3" opacity="0.6"/>`);
  // the coin on the seat, face down: a plain worn back, catching the light
  const K = [seat[0] + 26, seat[1] - 12];
  C.lightPool(K[0], K[1], 160, '#e0e8e0', 0.45);
  C.raw(`<ellipse cx="${K[0]}" cy="${K[1] + 4}" rx="30" ry="15" fill="${INK}"/><ellipse cx="${K[0]}" cy="${K[1]}" rx="30" ry="15" fill="#c8ccc4" stroke="${INK}" stroke-width="4"/><ellipse cx="${K[0]}" cy="${K[1]}" rx="20" ry="9" fill="none" stroke="#8a8e88" stroke-width="2.5"/><path d="M${K[0] - 16},${K[1] - 5}q10,-5 22,-2" stroke="#ffffff" stroke-width="3" fill="none"/>`);
  C.glow(K[0], K[1], 60, '#ffffff', 0.6);
  // reeds round the nose, in front of it
  for (let i = 0; i < 30; i++) { const x = 900 + C.r() * 300, y = 440 + C.r() * 160, h = 80 + C.r() * 120; C.raw(`<path d="M${f(x)},${f(y)}q${f((C.r() - 0.5) * 30)},${f(-h * 0.6)} ${f((C.r() - 0.2) * 40)},${f(-h)}" stroke="#3a4430" stroke-width="${f(3 + C.r() * 3)}" fill="none"/>`); }
  C.safe('coin', K[0], K[1]);
  return C.svg();
};
