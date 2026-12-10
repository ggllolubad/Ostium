'use strict';
// A Flooded Armoury (Drowned Kingdom): racks of weapons and harness standing half sunk in brine, most of it rust; one
// blade on the rack still bright.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('flooded_armory', { room: 'ossuary', crop: { cx: 0.5, zoom: 1.4, cy: 0.42, dim: 0.5 }, light: '#c8d8d4' });
  T.blockWall(C, -10, -10, 1210, 700, { col: '#2a3030', course: 90 });
  const WL = 640;
  // the racks: two long timber racks along the wall, weapons stood upright in them, harness hung on pegs
  const rack = (x0, x1, y, s) => { C.cel(poly([[x0, y], [x1, y - 10], [x1, y + 26], [x0, y + 36]]), '#3a2c20', { w: 5 }); C.cel(poly([[x0, y + 200], [x1, y + 190], [x1, y + 216], [x0, y + 226]]), '#3a2c20', { w: 5 });
    for (const x of [x0 + 10, x1 - 10]) C.cel(poly([[x - 10, y - 30], [x + 10, y - 30], [x + 12, y + 400], [x - 8, y + 400]]), '#2e2218', { w: 5 }); };
  rack(60, 560, 300, 1); rack(640, 1150, 280, 1);
  const rust = '#7a4a26';
  // the weapons standing in the racks, all sorts, leaning every way, gaps where some have fallen; one blade bright
  const weapon = (x, y0, a, type, bright) => C.g(`rotate(${a} ${x} ${WL})`, () => {
    const met = bright ? '#c8ccd0' : rust, shaft = (y1) => C.raw(`<path d="M${x},${y1}L${x},${WL + 60}" stroke="${INK}" stroke-width="14"/><path d="M${x},${y1}L${x},${WL + 60}" stroke="#5a4230" stroke-width="7"/>`);
    if (type === 'sword') { C.raw(`<path d="M${x - 10},${y0 + 50}L${x},${y0}L${x + 10},${y0 + 50}L${x + 10},${WL - 60}L${x - 10},${WL - 60}Z" fill="${met}" stroke="${INK}" stroke-width="4.5"/><path d="M${x - 34},${WL - 60}L${x + 34},${WL - 60}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${x - 34},${WL - 60}L${x + 34},${WL - 60}" stroke="${bright ? '#a8acb0' : '#5a3a20'}" stroke-width="8" stroke-linecap="round"/><path d="M${x},${WL - 60}L${x},${WL + 20}" stroke="${INK}" stroke-width="14"/><path d="M${x},${WL - 60}L${x},${WL + 20}" stroke="#3a2a1c" stroke-width="8"/>`);
      if (bright) { C.glow(x, y0 + 160, 90, '#e8f0f4', 0.7); C.raw(`<path d="M${x - 3},${y0 + 20}L${x - 3},${WL - 80}" stroke="#ffffff" stroke-width="3" opacity="0.9"/>`); } }
    else if (type === 'spear') { shaft(y0 + 40); C.raw(`<path d="M${x - 12},${y0 + 60}L${x},${y0}L${x + 12},${y0 + 60}Z" fill="${met}" stroke="${INK}" stroke-width="4"/>`); }
    else if (type === 'axe') { shaft(y0); C.raw(`<path d="M${x},${y0 + 20}Q${x + 70},${y0} ${x + 70},${y0 + 60}Q${x + 70},${y0 + 110} ${x},${y0 + 90}Z" fill="${met}" stroke="${INK}" stroke-width="4.5"/>`); }
    else { shaft(y0); C.raw(`<path d="M${x},${y0 + 30}L${x + 60},${y0 + 10}L${x + 50},${y0 + 90}L${x},${y0 + 80}ZM${x},${y0 + 40}L${x - 30},${y0 + 60}L${x},${y0 + 70}Z" fill="${met}" stroke="${INK}" stroke-width="4.5"/><path d="M${x - 8},${y0 + 30}L${x},${y0 - 30}L${x + 8},${y0 + 30}Z" fill="${met}" stroke="${INK}" stroke-width="4"/>`); }
    if (!bright) for (let k = 0; k < 4; k++) C.raw(`<ellipse cx="${f(x + (C.r() - 0.5) * 10)}" cy="${f(y0 + 40 + C.r() * 300)}" rx="${f(4 + C.r() * 6)}" ry="${f(3 + C.r() * 4)}" fill="#4a2a14" opacity="0.8"/>`); });
  const types = ['sword', 'spear', 'axe', 'sword', 'halberd', 'spear', 'sword'];
  for (let i = 0; i < 15; i++) { if (i === 4 || i === 10) continue; const x = 100 + i * 70 + (i > 7 ? 40 : 0), y0 = 130 + ((i * 37) % 5) * 26, a = ((i * 53) % 9 - 4) * 3 + (i > 7 ? 6 : 0);
    weapon(x, y0, a, types[i % types.length], i === 7); }
  // a mail shirt hung on a peg at the left end, sagging, and a breastplate fallen against the right-hand rack
  { const x = 60, y = 260, ms = [[x - 60, y], [x + 60, y], [x + 100, y + 60], [x + 70, y + 90], [x + 50, y + 80], [x + 56, y + 260], [x - 56, y + 260], [x - 50, y + 80], [x - 70, y + 90], [x - 100, y + 60]];
    C.cel(smooth(ms, true, 0.4), '#5a5048', { w: 5, shadow: F.crescent(ms, 30), rim: [-3, -3] });
    let rings = ''; for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) rings += `<circle cx="${f(x - 46 + c * 18 + (r % 2) * 9)}" cy="${f(y + 20 + r * 20)}" r="6" fill="none" stroke="#2a2420" stroke-width="2"/>`; C.raw(rings);
    C.raw(`<circle cx="${x}" cy="${y - 10}" r="10" fill="#3a2c20" stroke="${INK}" stroke-width="4"/>`); }
  { const x = 1110, y = 520, bp = [[x - 70, y - 90], [x + 70, y - 96], [x + 80, y + 40], [x + 40, y + 110], [x - 40, y + 110], [x - 80, y + 40]];
    C.cel(smooth(bp, true, 0.5), '#6a5a48', { w: 5, shadow: F.crescent(bp, 40), rim: [-3, -3] }); C.line(`M${x},${y - 92}L${x + 2},${y + 106}`, { w: 4, op: 0.6 }); }
  // the brine: dark water up to the line, everything below it dimmed, scum and floating straps
  C.raw(`<rect x="0" y="${WL}" width="1200" height="${1080 - WL}" fill="#0e1816" opacity="0.88"/>`);
  C.raw(`<path d="M-10,${WL}Q300,${WL - 8} 600,${WL}T1210,${WL}" stroke="#a8c0b8" stroke-width="4" fill="none" opacity="0.6"/>`);
  for (let i = 0; i < 18; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(WL + 20 + C.r() * 400)}q20,-6 40,0" stroke="#8aa098" stroke-width="2" fill="none" opacity="0.35"/>`);
  C.raw(`<path d="M300,${WL + 6}q60,-10 120,4q40,10 90,-2" stroke="#5a4230" stroke-width="10" fill="none"/>`);
  // the racks' reflections broken up in the brine, the bright blade's a long glint; a round shield floating face up
  for (let i = 0; i < 15; i++) { if (i === 4 || i === 10) continue; const x = 100 + i * 70 + (i > 7 ? 40 : 0); let d = `M${x},${WL + 10}`; for (let y = WL + 10; y < WL + 300; y += 24) d += `l${i % 2 ? 6 : -6},12l${i % 2 ? -6 : 6},12`; C.raw(`<path d="${d}" stroke="${i === 7 ? '#e8f0f4' : '#5a4230'}" stroke-width="${i === 7 ? 6 : 5}" fill="none" opacity="${i === 7 ? 0.7 : 0.35}"/>`); }
  C.raw(`<ellipse cx="780" cy="${WL + 230}" rx="120" ry="36" fill="#4a3a2a" stroke="${INK}" stroke-width="6"/><ellipse cx="780" cy="${WL + 230}" rx="26" ry="9" fill="#7a4a26" stroke="${INK}" stroke-width="4"/><path d="M670,${WL + 230}Q780,${WL + 260} 890,${WL + 230}" stroke="#7a4a26" stroke-width="5" fill="none"/>`);
  for (const k of [1, 1.4]) C.raw(`<ellipse cx="780" cy="${WL + 236}" rx="${140 * k}" ry="${44 * k}" fill="none" stroke="#8aa098" stroke-width="2.5" opacity="${0.6 / k}"/>`);
  C.safe('bright blade', 100 + 7 * 70, 300);
  return C.svg();
};
