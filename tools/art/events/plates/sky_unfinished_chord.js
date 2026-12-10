'use strict';
// The Unfinished Chord (Torn Sky): six weathered stone angels in a half circle, heads lifted, mouths open in song; five
// have a faint gold light in their throats (they are holy, so gold is allowed), the sixth is dark, silent and cracked.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('sky_unfinished_chord', { room: 'sky_choir', crop: { cx: 0.42, zoom: 1.35, cy: 0.45, dim: 0.55 }, light: '#f0d890' });
  C.floor(820, '#1e1a16');
  // the half circle, back row first: (x, foot y, scale, singing)
  const ring = [[600, 700, 0.62, true], [380, 720, 0.7, true], [820, 720, 0.7, false], [200, 800, 0.86, true], [1000, 800, 0.86, true], [600, 1030, 1.0, true]].sort((a, b) => a[1] - b[1]);
  const angel = (x, y, s, sing) => {
    const k = s, stone = sing ? '#8a867e' : '#5a5650';
    C.shadowAt(x, y + 4, 140 * k, 16 * k, 0.6);
    // the wings, folded up behind the shoulders
    for (const sx of [-1, 1]) C.cel(smooth([[x + sx * 30 * k, y - 400 * k], [x + sx * 130 * k, y - 520 * k], [x + sx * 170 * k, y - 380 * k], [x + sx * 150 * k, y - 200 * k], [x + sx * 70 * k, y - 160 * k]], true, 0.6), stone, { w: 5, shadow: T.shR([x + 30 * k, y - 500 * k]), rim: [-3, -3] });
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) C.line(`M${f(x + sx * (60 + i * 25) * k)},${f(y - (460 - i * 30) * k)}q${f(sx * 10 * k)},${f(90 * k)} ${f(sx * 4 * k)},${f(180 * k)}`, { w: 2.5, col: '#2a2824', op: 0.7 });
    // the robed body on its plinth
    C.cel(T.box([x, y - 20 * k], 90 * k, 22 * k), '#4a4640', { w: 5 });
    C.cel(smooth([[x - 80 * k, y - 40 * k], [x - 70 * k, y - 250 * k], [x - 50 * k, y - 380 * k], [x + 50 * k, y - 380 * k], [x + 70 * k, y - 250 * k], [x + 80 * k, y - 40 * k]], true, 0.6), stone, { w: 6, shadow: T.shR([x + 10 * k, y - 380 * k]), rim: [-4, -4], rimW: 7 });
    for (let i = 0; i < 3; i++) C.line(`M${f(x - 40 * k + i * 40 * k)},${f(y - 340 * k)}q${f(8 * k)},${f(150 * k)} ${f(-4 * k)},${f(290 * k)}`, { w: 2.5, col: '#2a2824', op: 0.6 });
    // the hands together at the breast
    C.cel(smooth([[x - 26 * k, y - 300 * k], [x, y - 330 * k], [x + 26 * k, y - 300 * k], [x, y - 270 * k]], true, 0.6), stone, { w: 4 });
    // the head tilted back, the face lifted: a plain stone brow and nose, the eyes worn smooth, the mouth open
    const h = [x, y - 430 * k];
    C.cel(smooth([[h[0] - 42 * k, h[1] + 10 * k], [h[0] - 40 * k, h[1] - 40 * k], [h[0], h[1] - 60 * k], [h[0] + 40 * k, h[1] - 40 * k], [h[0] + 42 * k, h[1] + 10 * k], [h[0] + 24 * k, h[1] + 44 * k], [h[0] - 24 * k, h[1] + 44 * k]], true, 0.7), stone, { w: 5, shadow: T.shR([h[0] + 8 * k, h[1] - 60 * k]), rim: [-3, -3] });
    C.raw(`<path d="M${f(h[0] - 26 * k)},${f(h[1] - 14 * k)}q${f(12 * k)},${f(-8 * k)} ${f(22 * k)},0M${f(h[0] + 4 * k)},${f(h[1] - 14 * k)}q${f(12 * k)},${f(-8 * k)} ${f(22 * k)},0" stroke="#2a2824" stroke-width="${f(3 * k + 1)}" fill="none"/><path d="M${f(h[0])},${f(h[1] - 10 * k)}l${f(-4 * k)},${f(18 * k)}" stroke="#2a2824" stroke-width="${f(2.5 * k + 1)}"/>`);
    const m = [h[0], h[1] + 24 * k];
    if (sing) { C.glow(m[0], m[1], 50 * k, '#f0c860', 0.8); C.raw(`<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(11 * k)}" ry="${f(14 * k)}" fill="#e8c060" stroke="${INK}" stroke-width="3"/><ellipse cx="${f(m[0])}" cy="${f(m[1] + 2 * k)}" rx="${f(5 * k)}" ry="${f(7 * k)}" fill="#fff4c8"/>`); }
    else { C.raw(`<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(11 * k)}" ry="${f(14 * k)}" fill="#0a0808" stroke="${INK}" stroke-width="3"/>`);
      C.raw(`<path d="M${f(h[0] + 20 * k)},${f(h[1] - 50 * k)}l${f(-14 * k)},${f(40 * k)}l${f(20 * k)},${f(40 * k)}l${f(-30 * k)},${f(90 * k)}l${f(16 * k)},${f(120 * k)}l${f(-24 * k)},${f(140 * k)}" stroke="${INK}" stroke-width="${f(5 * k + 1)}" fill="none"/><path d="M${f(x - 140 * k)},${f(y - 420 * k)}l${f(30 * k)},${f(60 * k)}l${f(-10 * k)},${f(50 * k)}" stroke="${INK}" stroke-width="${f(4 * k)}" fill="none"/>`);
      for (let i = 0; i < 6; i++) C.raw(`<path d="M${f(x - 60 * k + C.r() * 120 * k)},${f(y - 10)}l${f(10 + C.r() * 14)},${f(-6)}l${f(4)},${f(10)}Z" fill="#5a5650" stroke="${INK}" stroke-width="2"/>`); }
  };
  for (const [x, y, s, sing] of ring) angel(x, y, s, sing);
  C.safe('silent one', 820, 400);
  return C.svg();
};
