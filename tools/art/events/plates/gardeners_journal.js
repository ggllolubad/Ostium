'use strict';
// The Gardener's Journal (Blighted Garden): a journal left open on a garden bench, its pages written edge to edge, the
// hand neat at the top of the page and falling apart toward the bottom (marks, not readable words); a pencil stub beside
// it; pale threads of the blight creeping up the bench's leg.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('gardeners_journal', { room: 'garden_hedge', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.6 }, light: '#f0e6c8' });
  C.raw(`<path d="M-10,640L1210,630L1210,1090L-10,1090Z" fill="#2e2c22" stroke="${INK}" stroke-width="4"/>`);
  // the bench: slatted seat in perspective, iron ends
  const seat = [[120, 600], [1080, 580], [1140, 700], [60, 730]];
  for (const x of [140, 1060]) C.cel(poly([[x - 20, 620], [x + 20, 620], [x + 30, 1000], [x - 30, 1000]]), '#2a2826', { w: 6 });
  C.cel(poly(seat), '#6a5038', { w: 6, rim: [-3, -3] });
  for (let i = 1; i < 5; i++) { const t = i / 5; C.raw(`<path d="M${f(120 - 60 * t)},${f(600 + 130 * t)}L${f(1080 + 60 * t)},${f(580 + 120 * t)}" stroke="#2a1c10" stroke-width="5"/>`); }
  // the journal open on the seat: two pages, written edge to edge, the hand getting worse down the page
  const J = [[360, 560], [600, 548], [640, 660], [380, 676]], K = [[600, 548], [850, 556], [880, 668], [640, 660]];
  C.cel(poly([[350, 570], [860, 566], [890, 690], [370, 698]]), '#4a2a1e', { w: 6 });
  C.cel(poly(J), '#ddd2b8', { w: 4.5, hatch: 0 }); C.cel(poly(K), '#e0d6bc', { w: 4.5, hatch: 0 });
  const write = (P0, P1, P3, rows) => { for (let r = 0; r < rows; r++) { const t = (r + 0.6) / rows, x0 = P0[0] + (P3[0] - P0[0]) * t + 14, y0 = P0[1] + (P3[1] - P0[1]) * t, x1 = P1[0] + (P3[0] - P0[0]) * t - 14, shake = t * t * 10;
      let d = `M${f(x0)},${f(y0)}`, x = x0; while (x < x1) { x += 6 + C.r() * 6; d += `L${f(x)},${f(y0 + (x - x0) * (P1[1] - P0[1]) / (P1[0] - P0[0]) + (C.r() - 0.5) * (2 + shake))}`; }
      C.raw(`<path d="${d}" stroke="#2a2018" stroke-width="${f(1.6 + t * 1.6)}" fill="none" opacity="0.85"/>`); } };
  write(J[0], J[1], J[3], 9); write(K[0], K[1], K[3], 9);
  C.raw(`<path d="M600,548L640,660" stroke="#8a7a60" stroke-width="3"/>`);
  // the pencil stub
  C.raw(`<path d="M900,640l70,-16" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M900,640l70,-16" stroke="#8a6a3a" stroke-width="6" stroke-linecap="round"/>`);
  // pale threads of blight creeping up the bench leg and onto the seat
  for (let i = 0; i < 9; i++) { let x = 1060 + (C.r() - 0.5) * 60, y = 1000, d = `M${f(x)},${f(y)}`; for (let k = 0; k < 8; k++) { x += (C.r() - 0.5) * 30; y -= 40; d += `L${f(x)},${f(y)}`; } C.raw(`<path d="${d}" stroke="#ece6da" stroke-width="2" fill="none" opacity="0.8"/>`); }
  C.safe('journal', 620, 610);
  return C.svg();
};
