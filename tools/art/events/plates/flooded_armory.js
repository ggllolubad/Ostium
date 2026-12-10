'use strict';
// A Flooded Armoury (Drowned Kingdom): racks of weapons and harness standing half sunk in brine, most of it rust; one
// blade on the rack still bright.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('flooded_armory', { room: 'ossuary', crop: { cx: 0.5, zoom: 1.4, cy: 0.42, dim: 0.5 }, light: '#c8d8d4' });
  T.blockWall(C, -10, -10, 1210, 700, { col: '#2a3030', course: 90 });
  const WL = 640;
  // the racks: two long timber racks along the wall, weapons stood upright in them, harness hung on pegs
  const rack = (x0, x1, y, s) => { C.cel(poly([[x0, y], [x1, y - 10], [x1, y + 26], [x0, y + 36]]), '#3a2c20', { w: 5 }); C.cel(poly([[x0, y + 200], [x1, y + 190], [x1, y + 216], [x0, y + 226]]), '#3a2c20', { w: 5 });
    for (const x of [x0 + 10, x1 - 10]) C.cel(poly([[x - 10, y - 30], [x + 10, y - 30], [x + 12, y + 400], [x - 8, y + 400]]), '#2e2218', { w: 5 }); };
  rack(60, 560, 300, 1); rack(640, 1150, 280, 1);
  const rust = '#7a4a26', bright = 22;
  for (let i = 0; i < 18; i++) { const x = 90 + i * 60 + (i > 8 ? 40 : 0), y0 = 120 + (i % 3) * 30, isB = i === 13;
    if (i % 3 === 0) { C.raw(`<path d="M${x},${y0}L${x},${WL + 60}" stroke="${INK}" stroke-width="14"/><path d="M${x},${y0}L${x},${WL + 60}" stroke="#5a4230" stroke-width="7"/><path d="M${x - 14},${y0 + 10}L${x},${y0 - 50}L${x + 14},${y0 + 10}Z" fill="${rust}" stroke="${INK}" stroke-width="4"/>`); }
    else { const blade = isB ? '#c8ccd0' : rust; C.raw(`<path d="M${x - 9},${y0 + 60}L${x},${y0}L${x + 9},${y0 + 60}L${x + 9},${WL + 40}L${x - 9},${WL + 40}Z" fill="${blade}" stroke="${INK}" stroke-width="4.5"/><path d="M${x - 26},${y0 + 360}l52,0" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${x - 26},${y0 + 360}l52,0" stroke="${isB ? '#8a7a5a' : '#5a3a20'}" stroke-width="7" stroke-linecap="round"/>`);
      if (isB) { C.glow(x, y0 + 160, 80, '#e8f0f4', 0.6); C.raw(`<path d="M${x - 3},${y0 + 20}L${x - 3},${y0 + 330}" stroke="#ffffff" stroke-width="3" opacity="0.9"/>`); }
      else for (let k = 0; k < 4; k++) C.raw(`<ellipse cx="${f(x + (C.r() - 0.5) * 10)}" cy="${f(y0 + 60 + C.r() * 300)}" rx="${f(4 + C.r() * 6)}" ry="${f(3 + C.r() * 4)}" fill="#4a2a14" opacity="0.8"/>`); } }
  // harness and a helm hung on the end of each rack
  for (const [x, y] of [[40, 360], [1170, 340]]) { C.cel(smooth([[x - 50, y], [x + 50, y], [x + 60, y + 160], [x - 60, y + 160]], true, 0.4), '#4a3424', { w: 5, rim: [-3, -3] }); C.cel(`M${x - 40},${y - 10}a40,46 0 0,1 80,0l0,20l-80,0Z`, rust, { w: 5 }); }
  // the brine: dark water up to the line, everything below it dimmed, scum and floating straps
  C.raw(`<rect x="0" y="${WL}" width="1200" height="${1080 - WL}" fill="#0e1816" opacity="0.88"/>`);
  C.raw(`<path d="M-10,${WL}Q300,${WL - 8} 600,${WL}T1210,${WL}" stroke="#a8c0b8" stroke-width="4" fill="none" opacity="0.6"/>`);
  for (let i = 0; i < 18; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(WL + 20 + C.r() * 400)}q20,-6 40,0" stroke="#8aa098" stroke-width="2" fill="none" opacity="0.35"/>`);
  C.raw(`<path d="M300,${WL + 6}q60,-10 120,4q40,10 90,-2" stroke="#5a4230" stroke-width="10" fill="none"/>`);
  C.safe('bright blade', 90 + 13 * 60 + 40, 300);
  return C.svg();
};
