'use strict';
// The Anointing Room (Boiling Baths): stone shelves of small stoppered oil flasks, each with its parchment label (blank:
// texture, never words). Most have boiled dry and cracked; three are still full and catch the light. Steam on the floor.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('baths_anointing_room', { room: 'baths_pool', crop: { cx: 0.5, zoom: 1.5, cy: 0.42, dim: 0.5 }, light: '#ffd8a0' });
  // the stone wall the shelves are cut into
  T.blockWall(C, 40, 60, 1160, 1000, { col: '#4a3a34', course: 96 });
  C.raw(`<rect x="40" y="60" width="1120" height="940" fill="none" stroke="${INK}" stroke-width="6"/>`);
  // a shaft of light from the upper right falling across the middle shelf
  const sh = 'sh' + C.id_(); C.def(`<linearGradient id="${sh}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe8c0" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe8c0" stop-opacity="0"/></linearGradient>`);
  // the three shelves: deep stone slabs with dark recesses behind
  const shelves = [250, 520, 790];
  for (const y of shelves) { C.cel(poly([[70, y - 200], [1130, y - 200], [1130, y], [70, y]]), '#1c1410', { w: 5, hatch: 0.4 });
    C.cel(poly([[50, y], [1150, y], [1160, y + 40], [40, y + 40]]), '#6a5a50', { w: 5.5, shadow: poly([[40, y + 20], [1160, y + 20], [1160, y + 50], [40, y + 50]]), rim: [-2, -4] }); }
  C.raw(`<path d="M1200,0L1200,240L420,1080L120,1080Z" fill="url(#${sh})" style="mix-blend-mode:screen"/>`);
  // the flasks: a row on each shelf; three full ones (amber oil) on the middle shelf, the rest empty, many cracked
  const full = new Set(['1-3', '1-4', '1-6']);
  shelves.forEach((y, r) => { for (let i = 0; i < 9; i++) {
    const x = 130 + i * 118 + (r % 2) * 30, h = 120 + ((i * 7 + r * 3) % 4) * 14, w = 42 + ((i + r) % 3) * 8, key = `${r}-${i}`, isFull = full.has(key), cracked = !isFull && (i * 5 + r) % 3 !== 0;
    if (x > 1110) continue;
    const body = smooth([[x - w * 0.22, y - h], [x + w * 0.22, y - h], [x + w * 0.24, y - h * 0.72], [x + w * 0.55, y - h * 0.5], [x + w * 0.55, y - 6], [x - w * 0.55, y - 6], [x - w * 0.55, y - h * 0.5], [x - w * 0.24, y - h * 0.72]], true, 0.45);
    C.raw(`<ellipse cx="${x + 10}" cy="${y - 2}" rx="${f(w * 0.7)}" ry="7" fill="#000" opacity="0.5"/>`);
    if (isFull) { C.glow(x, y - h * 0.35, w * 1.6, '#ffb040', 0.7);
      C.cel(body, '#c8861e', { w: 4.5, hatch: 0, tone: 0.3, light: poly([[x - w, y - h], [x - w * 0.1, y - h], [x - w * 0.1, y], [x - w, y]]), li: 'rgba(255,240,200,0.45)' });
      C.raw(`<path d="M${f(x - w * 0.3)},${f(y - h * 0.56)}L${f(x - w * 0.34)},${f(y - 16)}" stroke="#fff4d0" stroke-width="4" opacity="0.8" stroke-linecap="round"/>`); }
    else { C.cel(body, '#7a8a86', { w: 4, hatch: 0, tone: 0.2, op: 0.55 });
      C.raw(`<path d="M${f(x - w * 0.5)},${f(y - 12)}q${f(w * 0.5)},-8 ${f(w)},0" stroke="#3a2a10" stroke-width="6" opacity="0.8" fill="none"/>`);
      if (cracked) C.raw(`<path d="M${f(x - w * 0.1)},${f(y - h * 0.68)}l${f(w * 0.2)},${f(h * 0.2)}l${f(-w * 0.15)},${f(h * 0.18)}l${f(w * 0.25)},${f(h * 0.2)}" stroke="#e8f0ee" stroke-width="2.2" fill="none"/><path d="M${f(x - w * 0.1)},${f(y - h * 0.68)}l${f(w * 0.2)},${f(h * 0.2)}l${f(-w * 0.15)},${f(h * 0.18)}" stroke="${INK}" stroke-width="1" fill="none" transform="translate(1.5 1.5)"/>`); }
    // the stopper and the blank label
    C.cel(T.box([x, y - h - 8], w * 0.2, 10), '#5a3e26', { w: 3.5 });
    C.cel(poly([[x - w * 0.42, y - h * 0.42], [x + w * 0.42, y - h * 0.44], [x + w * 0.4, y - h * 0.2], [x - w * 0.44, y - h * 0.18]]), '#c8b890', { w: 3, hatch: 0 });
    C.raw(`<path d="M${f(x - w * 0.3)},${f(y - h * 0.33)}l${f(w * 0.5)},0M${f(x - w * 0.3)},${f(y - h * 0.26)}l${f(w * 0.35)},0" stroke="#5a4a30" stroke-width="2" opacity="0.6"/>`);
  } });
  // steam low over the floor
  C.raw(`<rect x="0" y="1000" width="1200" height="80" fill="#2a2220"/>`);
  C.haze(400, 1010, 900, 160, '#e8e4dc', 0.5); C.haze(900, 1030, 700, 140, '#e8e4dc', 0.45);
  return C.svg();
};
