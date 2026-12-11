'use strict';
// The Hanging Climber (Sundered Rime): a narrow blue crevasse lit orange from below; a climber in furs hangs on his own
// rope in the middle of it, turning; his chalk marks on the ice wall beside him, hold after hold.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('rime_hanging_climber', { room: 'rime_crevasse', crop: { cx: 0.5, zoom: 2.0, cy: 0.55, dim: 0.7 }, light: '#ff9a4a' });
  // the deep between the walls: blue above going down to the orange glow far below
  const dg = 'dg' + C.id_(); C.def(`<linearGradient id="${dg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a50"/><stop offset="0.55" stop-color="#18222c"/><stop offset="0.85" stop-color="#6a2a10"/><stop offset="1" stop-color="#ff8a2a"/></linearGradient>`);
  C.raw(`<rect x="300" y="-10" width="600" height="1100" fill="url(#${dg})"/>`);
  C.lightPool(600, 1120, 640, '#ff7a2a', 0.75);
  // the two ice walls, close, lit blue above and orange below
  const wall = (pts, col) => C.cel(smooth(pts, true, 0.4), col, { w: 6, hatch: 0.15, rim: [0, 6], rimCol: '#ff9a4a', rimW: 12 });
  wall([[-20, -20], [470, -20], [440, 90], [460, 150], [420, 200], [446, 290], [470, 420], [430, 500], [440, 560], [400, 640], [430, 720], [450, 860], [410, 960], [380, 1100], [-20, 1100]], '#4e7a96');
  wall([[1220, -20], [760, -20], [780, 110], [800, 220], [770, 300], [740, 430], [790, 520], [820, 640], [780, 740], [760, 860], [800, 960], [830, 1100], [1220, 1100]], '#456e8a');
  // fissures in the ice: dark cracks running down the walls, with a pale edge
  for (const [x0, x1] of [[20, 380], [820, 1180]]) for (let i = 0; i < 4; i++) { let x = x0 + C.r() * (x1 - x0), y = C.r() * 600, d = `M${f(x)},${f(y)}`; for (let j = 0; j < 6; j++) { x += (C.r() - 0.5) * 50; y += 40 + C.r() * 50; d += `L${f(x)},${f(y)}`; }
    C.raw(`<path d="${d}" stroke="#0e2030" stroke-width="4" fill="none"/><path d="${d}" stroke="#b8dcec" stroke-width="2" fill="none" opacity="0.5" transform="translate(-3 0)"/>`); }
  for (const [x0, x1] of [[0, 420], [780, 1200]]) for (let i = 0; i < 14; i++) { const y = C.r() * 1080; C.raw(`<path d="M${f(x0 + C.r() * (x1 - x0))},${f(y)}l${f((C.r() - 0.5) * 120)},${f(30 + C.r() * 80)}" stroke="#a8d0e4" stroke-width="2" opacity="0.4"/>`); }
  // the holds he used, cut into the ice: each a dark notch with a smear of white chalk round it and a tick beside it
  for (const [x, y, n] of [[400, 110, 1], [430, 220, 2], [380, 330, 3], [430, 440, 4], [380, 540, 5], [400, 650, 6], [370, 760, 7]]) { C.raw(`<path d="M${x - 30},${y}L${x + 22},${y - 4}L${x + 18},${y + 10}L${x - 26},${y + 12}Z" fill="#0a1824" stroke="${INK}" stroke-width="3"/>`);
    for (let k = 0; k < 6; k++) C.raw(`<path d="M${f(x - 26 + C.r() * 44)},${f(y + 14)}l${f((C.r() - 0.5) * 8)},${f(8 + C.r() * 18)}" stroke="#f4f0e8" stroke-width="4" opacity="0.7" stroke-linecap="round"/>`);
    for (let k = 0; k < Math.min(n, 4); k++) C.raw(`<path d="M${x - 54 + k * 9},${y - 12}l0,24" stroke="#f4f0e8" stroke-width="4" stroke-linecap="round"/>`);
    if (n > 4) C.raw(`<path d="M${x - 60},${y + 8}l40,-18" stroke="#f4f0e8" stroke-width="4" stroke-linecap="round"/>`); }
  // the rope from above, taut to his harness
  C.raw(`<path d="M612,-10L606,560" stroke="${INK}" stroke-width="10"/><path d="M612,-10L606,560" stroke="#9a8a6a" stroke-width="5"/>`);
  // the climber in furs, hanging limp from the rope at his chest: head dropped, arms and legs hanging, toes down
  const J = { face: 1, k: 1, head: [680, 500], neck: [622, 476], pelvis: [596, 700], sh: [[568, 484], [626, 486]], el: [[548, 600], [640, 610]], ha: [[556, 712], [650, 714]], hip: [[574, 700], [620, 700]], kn: [[582, 842], [640, 836]], ft: [[576, 962], [654, 952]] };
  F.fig(C, J, { top: '#6a5238', legs: '#4a3a2a', robe: { hem: 0.3, col: '#7a6244' }, cloak: { col: '#7a6244', len: 0.4, ragged: 14 }, hood: { col: '#8a6e48', turn: 1 }, hands: ['limp', 'limp'], toes: 'down', rimCol: '#ff9a4a', light: [0, 1], belt: '#7a2a1a' });
  C.raw(`<path d="M574,560L640,566" stroke="${INK}" stroke-width="9"/><path d="M574,560L640,566" stroke="#7a2a1a" stroke-width="5"/>`);
  C.safe('climber', 612, 900);
  // the warm haze rising
  C.haze(600, 900, 600, 300, '#ffb070', 0.3);
  return C.svg();
};
