'use strict';
// A Collapsed Stair (anywhere): "The way down is choked with rubble. You can dig, or you can find another way in the
// dark." From the head of a stair: the steps drop away from us between close walls, and halfway down the vault has
// come in, a slope of broken blocks and dust heaped up the steps toward us. High on the right, between the heap and the
// wall, a black gap a body might squeeze through.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('collapsed_stair', { room: 'ossuary', crop: { cx: 0.5, zoom: 1.3, cy: 0.5, dim: 0.42 }, light: '#c8c0b0' });
  // the stairwell: walls closing toward the bottom of the flight, which is up the frame
  const V = [600, 200];
  C.raw(`<path d="M-10,-10L380,240L380,560L-10,1090Z" fill="#2c2824"/><path d="M1210,-10L820,240L820,560L1210,1090Z" fill="#221e1a"/><path d="M-10,-10L1210,-10L820,240L380,240Z" fill="#161412"/>`);
  for (let j = 0; j < 9; j++) { const y = 20 + j * 120; C.raw(`<path d="M-10,${y}L380,${f(240 + (y - 240) * 0.3)}" stroke="#121010" stroke-width="4"/><path d="M1210,${y}L820,${f(240 + (y - 240) * 0.3)}" stroke="#0e0c0a" stroke-width="4"/>`); }
  // the steps, near ones large at the bottom of the frame, each tread lit and each riser in shadow
  const steps = 9;
  // seen from above going down: each tread lit, its nosing a hard edge, and past it a strip of shadow where the next
  // step drops away, the next tread a little narrower beyond
  for (let i = steps - 1; i >= 0; i--) { const t0 = i / steps, t1 = (i + 1) / steps, y0 = 1090 - Math.pow(t0, 0.8) * 560, y1 = 1090 - Math.pow(t1, 0.8) * 560, hw0 = 610 - t0 * 390, hw1 = 610 - t1 * 390, drop = (y0 - y1) * 0.3;
    C.raw(`<path d="M${f(600 - hw1)},${f(y1)}L${f(600 + hw1)},${f(y1)}L${f(600 + hw0)},${f(y0)}L${f(600 - hw0)},${f(y0)}Z" fill="${["#6a6254", "#625a4e", "#5a5348", "#524b42", "#4a443c", "#423d36", "#3a3530", "#322e2a", "#2a2724"][i]}" stroke="${INK}" stroke-width="3"/>`);
    // the stringer on each wall: the step's end cut in the stone, a little notch per step
    for (const sx of [-1, 1]) C.raw(`<path d="M${f(600 + sx * hw0)},${f(y0)}L${f(600 + sx * hw0)},${f(y0 - (y0 - y1) * 0.55)}L${f(600 + sx * hw1)},${f(y1 + drop)}" stroke="${INK}" stroke-width="4" fill="#100e0c"/>`);
    C.raw(`<path d="M${f(600 - hw1)},${f(y1)}L${f(600 + hw1)},${f(y1)}L${f(600 + hw1 + (hw0 - hw1) * 0.22)},${f(y1 + drop)}L${f(600 - hw1 - (hw0 - hw1) * 0.22)},${f(y1 + drop)}Z" fill="#100e0c" opacity="0.85"/>`);
    C.raw(`<path d="M${f(600 - hw0)},${f(y0)}L${f(600 + hw0)},${f(y0)}" stroke="#a89c86" stroke-width="5" opacity="0.7"/>`); }
  // our light falling down the steps from behind us
  C.lightPool(600, 1000, 600, '#d8d0b8', 0.3);
  // the heap: a slope of dust and small stuff, then the blocks lying on it, broken and tilted
  const heap = [[300, 640], [380, 420], [470, 300], [560, 250], [700, 260], [760, 300], [790, 360], [880, 560], [960, 720], [700, 760], [420, 740]];
  C.cel(smooth(heap, true, 0.5), '#4a4438', { w: 5, shadow: F.crescent(heap, 70, undefined, 0.5), hatch: 0.35 });
  for (let i = 0; i < 120; i++) { const x = 330 + C.r() * 600, y = 300 + C.r() * 440, r = 3 + C.r() * 9; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.7)}" fill="${C.r() < 0.5 ? '#6a6252' : '#2a261e'}" stroke="${INK}" stroke-width="1.5"/>`); }
  // blocks: each a cut stone with a broken face, set at a tilt on the slope, the bigger ones lower and nearer
  const block = (c, w, h, a, d = 0.35) => { const r = a * Math.PI / 180, R = (x, y) => [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
    const Fr = [R(-w, -h), R(w, -h), R(w, h), R(-w, h)], dv = [w * d * Math.cos(r - 0.9), -h * d * 1.2];
    T.boxAt(C, Fr, dv, { col: '#5a564c', top: '#7a7466', side: '#33302a', grain: false });
    const k = C.r() < 0.5 ? 1 : 2, q = Fr[k]; C.raw(`<path d="M${f(q[0])},${f(q[1])}L${f(q[0] + (Fr[k ^ 1][0] - q[0]) * 0.35)},${f(q[1] + (Fr[k ^ 1][1] - q[1]) * 0.35)}L${f(q[0] + (Fr[3 - k][0] - q[0]) * 0.4 + (Fr[k ^ 1][0] - q[0]) * 0.1)},${f(q[1] + (Fr[3 - k][1] - q[1]) * 0.4)}Z" fill="#2a2620" stroke="${INK}" stroke-width="3"/>`);
    C.shadowAt(c[0], c[1] + h + 6, w * 1.2, h * 0.3, 0.6); };
  for (const [c, w, h, a] of [[[520, 280], 50, 28, -10], [[650, 300], 56, 30, 14], [[460, 380], 64, 34, 18], [[600, 400], 80, 40, -6], [[720, 430], 60, 36, 24], [[400, 520], 84, 44, -14], [[560, 560], 96, 48, 8], [[760, 580], 80, 42, -20], [[860, 690], 70, 34, 12], [[340, 660], 70, 36, 20], [[640, 690], 110, 52, -4]]) block(c, w, h, a);
  // a vault rib fallen across the top of the heap
  C.cel(smooth([[380, 330], [520, 230], [700, 200], [800, 250], [790, 280], [690, 240], [520, 270], [400, 360]], true, 0.5), '#7a7262', { w: 6, shadow: F.crescent([[380, 330], [700, 200], [800, 250], [400, 360]], 14) });
  // the gap at the upper right between the heap and the wall: black, just wide enough
  C.raw(`<path d="M770,300L836,236L846,470L796,420Z" fill="#000" stroke="${INK}" stroke-width="5"/>`); C.raw(`<path d="M776,300L834,244" stroke="#c8c0a8" stroke-width="4" opacity="0.6"/>`);
  C.raw(`<path d="M800,300L826,268" stroke="#8a8270" stroke-width="3" opacity="0.5"/>`);
  // dust hanging in the air over it
  C.haze(600, 360, 900, 240, '#c8c0b0', 0.3);
  // loose stones that have rolled down onto the near steps
  for (const [x, y, r] of [[420, 880, 22], [700, 940, 28], [560, 820, 16], [880, 1000, 30], [300, 1010, 24]]) C.cel(smooth([[x - r, y], [x - r * 0.6, y - r * 0.8], [x + r * 0.5, y - r * 0.9], [x + r, y - r * 0.1], [x + r * 0.6, y + r * 0.4], [x - r * 0.6, y + r * 0.4]], true, 0.5), '#6a6252', { w: 4, shadow: F.crescent([[x - r, y], [x, y - r], [x + r, y], [x, y + r * 0.4]], r * 0.4) });
  C.safe('gap', 820, 330);
  return C.svg();
};
