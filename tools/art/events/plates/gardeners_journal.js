'use strict';
// The Gardener's Journal (Blighted Garden): "A journal left on a bench. The handwriting gets worse as it goes." Close
// over a garden bench: the journal lying open on its slats. On the left page the hand is small and even, line after
// line, a neat drawing of a seedling; across the right page it grows, slants, loses its lines, loops over itself, blots,
// and the last stroke runs off the edge of the page. The pencil lies where it rolled; a pale root has crept up the
// bench leg and over the book's corner.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('gardeners_journal', { room: 'garden_hedge', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.5 }, light: '#f0e6c8' });
  // the bench seen from above at a slant: grey weathered slats with gaps of dark between, filling the lower frame
  C.raw(`<path d="M-10,360L1210,300L1210,1090L-10,1090Z" fill="#0c0a08"/>`);
  for (let i = 0; i < 6; i++) { const y0 = 360 + i * 130 - i * 4, y1 = y0 + 112; C.raw(`<path d="M-10,${y0}L1210,${y0 - 60 + i * 4}L1210,${y1 - 60 + i * 4}L-10,${y1}Z" fill="${i % 2 ? '#6a6252' : '#625a4a'}" stroke="${INK}" stroke-width="5"/>`);
    for (let k = 0; k < 6; k++) C.raw(`<path d="M${f(C.r() * 1100)},${f(y0 + 20 + C.r() * 70)}l${f(80 + C.r() * 140)},${f(-6)}" stroke="#3a342a" stroke-width="2.5" opacity="0.6"/>`); }
  // the book, open, angled on the slats
  const B = [600, 640], ang = -8;
  C.g(`translate(${B[0]} ${B[1]}) rotate(${ang})`, () => {
    C.shadowAt(20, 30, 470, 300, 0.55);
    C.raw(`<path d="M-440,-250L0,-230L440,-250L450,260L0,270L-450,260Z" fill="#4a3424" stroke="${INK}" stroke-width="6"/>`);
    const L = [[-420, -236], [-6, -214], [-6, 250], [-424, 240]], R = [[6, -214], [420, -236], [424, 240], [6, 250]];
    C.cel(poly(L), '#e0d6be', { w: 4, hatch: 0, shadow: poly([[-60, -230], [-6, -214], [-6, 250], [-60, 250]]) });
    C.cel(poly(R), '#d8cdb4', { w: 4, hatch: 0, shadow: poly([[6, -214], [60, -220], [60, 250], [6, 250]]) });
    // left page: a small even hand, every line ruled straight, a careful drawing of a seedling in the corner
    for (let i = 0; i < 15; i++) { const y = -190 + i * 28; let d = `M-390,${y}`; for (let x = -390; x < -60; x += 12) d += `q3,-5 6,0t6,0`; C.raw(`<path d="${d}" stroke="#2a2218" stroke-width="2.2" fill="none" opacity="0.85"/>`); if (i === 8) i += 4; }
    C.raw(`<path d="M-300,200L-300,110M-300,150q-30,-20 -50,-6q20,22 50,6M-300,130q24,-26 50,-14q-18,26 -50,14" stroke="#2a2218" stroke-width="2.5" fill="none"/><path d="M-340,200L-260,200" stroke="#2a2218" stroke-width="2.5"/>`);
    // right page: the hand getting larger and slanting, the lines drifting, then loops, crossings-out, blots
    for (let i = 0; i < 7; i++) { const y = -190 + i * (32 + i * 6), amp = 5 + i * 3.4, step = 12 + i * 3, slope = i * 0.35; let d = `M40,${y}`;
      for (let x = 40; x < 380 - i * 10; x += step) d += `q${f(step / 4)},${f(-amp)} ${f(step / 2)},${f(slope)}t${f(step / 2)},${f(slope)}`; C.raw(`<path d="${d}" stroke="#2a2218" stroke-width="${f(2.2 + i * 0.5)}" fill="none" opacity="0.85"/>`); }
    C.raw(`<path d="M60,180q40,-60 80,-10t60,-40q30,40 70,-20t30,60q20,-30 50,10q40,40 120,30" stroke="#2a2218" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M80,130l120,40M100,170l100,-50" stroke="#2a2218" stroke-width="5"/>`);
    for (const [x, y, r] of [[230, 60, 18], [300, 210, 12], [150, 230, 8]]) C.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#1a140c"/><circle cx="${x + r}" cy="${y + r * 0.6}" r="${r * 0.4}" fill="#1a140c"/>`);
    C.raw(`<path d="M380,206Q440,210 470,190" stroke="#2a2218" stroke-width="6" fill="none" stroke-linecap="round"/>`);
    // the spine and a ribbon marker
    C.raw(`<path d="M0,-226L0,262" stroke="${INK}" stroke-width="5"/><path d="M-10,262Q-20,320 10,380" stroke="#6a2a22" stroke-width="10" fill="none"/>`);
  });
  // the pencil where it rolled, and the root crept up over the book's corner
  C.raw(`<path d="M880,960L1080,880" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M880,960L1080,880" stroke="#8a6a3a" stroke-width="13" stroke-linecap="round"/><path d="M880,960L856,970" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`);
  const rt = [[1210, 1000], [1120, 960], [1060, 900], [1040, 860], [1000, 830]];
  C.raw(`<path d="${smooth(rt, false, 0.7)}" stroke="${INK}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="${smooth(rt, false, 0.7)}" stroke="#d8d0bc" stroke-width="12" fill="none" stroke-linecap="round"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${1000 + i * 10},${830 + i * 6}q-40,-20 -70,-${20 + i * 8}" stroke="#d8d0bc" stroke-width="2.5" fill="none"/>`);
  C.safe('page', 800, 640);
  return C.svg();
};
