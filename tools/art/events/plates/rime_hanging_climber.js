'use strict';
// The Hanging Climber (Sundered Rime): a narrow blue crevasse lit orange from below; a climber in furs hangs on his own
// rope in the middle of it, turning; his chalk marks on the ice wall beside him, hold after hold.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('rime_hanging_climber', { room: 'rime_crevasse', crop: { cx: 0.5, zoom: 2.0, cy: 0.55, dim: 0.7 }, light: '#ff9a4a' });
  // the deep between the walls: blue above going down to the orange glow far below
  const dg = 'dg' + C.id_(); C.def(`<linearGradient id="${dg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a50"/><stop offset="0.55" stop-color="#18222c"/><stop offset="0.85" stop-color="#6a2a10"/><stop offset="1" stop-color="#ff8a2a"/></linearGradient>`);
  C.raw(`<rect x="300" y="-10" width="600" height="1100" fill="url(#${dg})"/>`);
  C.lightPool(600, 1120, 640, '#ff7a2a', 0.75);
  // the two ice walls, close, lit blue above and orange below
  const wall = (pts, col) => C.cel(smooth(pts, true, 0.4), col, { w: 6, hatch: 0.15, rim: [0, 6], rimCol: '#ff9a4a', rimW: 12 });
  wall([[-20, -20], [470, -20], [420, 200], [470, 420], [400, 640], [450, 860], [380, 1100], [-20, 1100]], '#4e7a96');
  wall([[1220, -20], [760, -20], [800, 220], [740, 430], [820, 640], [760, 860], [830, 1100], [1220, 1100]], '#456e8a');
  for (const [x0, x1] of [[0, 420], [780, 1200]]) for (let i = 0; i < 14; i++) { const y = C.r() * 1080; C.raw(`<path d="M${f(x0 + C.r() * (x1 - x0))},${f(y)}l${f((C.r() - 0.5) * 120)},${f(30 + C.r() * 80)}" stroke="#a8d0e4" stroke-width="2" opacity="0.4"/>`); }
  // the chalk marks on the left wall: a tick at each hold, down toward where he hangs
  for (const [x, y] of [[390, 120], [410, 230], [370, 330], [420, 440], [380, 520], [400, 610]]) C.raw(`<path d="M${x - 14},${y - 8}l28,16M${x - 14},${y + 8}l28,-16" stroke="#f4f0e8" stroke-width="5" stroke-linecap="round" opacity="0.9"/>`);
  // the rope from above, taut to his harness
  C.raw(`<path d="M612,-10L604,452" stroke="${INK}" stroke-width="10"/><path d="M612,-10L604,452" stroke="#9a8a6a" stroke-width="5"/>`);
  // the climber in furs, hanging limp on the rope: slumped forward, arms and legs hanging, toes pointing down
  const sw = 1;
  T.arm(C, [568, 476], [548, 650], { el: [552, 560], w: 38, col: '#5a4632', skin: '#3a2a1e', fist: true });
  const legs = [[[584, 640], [570, 800], [566, 900]], [[630, 640], [646, 790], [660, 880]]];
  for (const [h, k, ft] of legs) { C.cel(require('../plate').capsule(h, k, 24, 20), '#4a3a2a', { w: 5, rim: [0, 6], rimCol: '#ff9a4a' }); C.cel(require('../plate').capsule(k, ft, 20, 17), '#4a3a2a', { w: 5, rim: [0, 6], rimCol: '#ff9a4a' });
    C.cel(smooth([[ft[0] - 20, ft[1] - 16], [ft[0] + 20, ft[1] - 14], [ft[0] + 16, ft[1] + 40], [ft[0] - 12, ft[1] + 42]], true, 0.5), '#2a1e16', { w: 5 }); }
  C.cel(smooth([[556, 440], [650, 446], [676, 520], [664, 630], [620, 668], [560, 662], [540, 560]], true, 0.6), '#6a5238', { w: 6, shadow: T.shR([612, 440]), rim: [0, 6], rimCol: '#ff9a4a', rimW: 10 });
  C.raw(`<path d="M546,652q30,18 70,14q30,-2 48,-30" stroke="#c8b898" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M546,652q30,18 70,14q30,-2 48,-30" stroke="${INK}" stroke-width="3" fill="none" opacity="0.6"/>`);
  C.raw(`<path d="M556,560L664,578M600,450L606,600" stroke="${INK}" stroke-width="9"/><path d="M556,560L664,578M600,450L606,600" stroke="#7a2a1a" stroke-width="5"/>`);
  T.arm(C, [656, 480], [672, 660], { el: [676, 570], w: 38, col: '#5a4632', skin: '#3a2a1e', fist: true });
  T.hood(C, [618, 454], 86, { col: '#7a6040', turn: 0, tilt: 24 });
  C.raw(`<path d="M582,430q38,-26 80,4" stroke="#d8c8a8" stroke-width="14" fill="none" stroke-linecap="round"/>`);
  C.safe('climber', 612, 900);
  // the warm haze rising
  C.haze(600, 900, 600, 300, '#ffb070', 0.3);
  return C.svg();
};
