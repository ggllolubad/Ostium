'use strict';
// The Lamp Room (Sulphur Pits): the timber wall where the miners hang their lamps, rows of numbered iron pegs, every
// peg bare but four, where four brass safety lamps still burn in a row. A tally board with a stub of chalk on its ledge
// beside the door down to the shaft.
const { plate, smooth, poly, f, INK } = require('../plate');
module.exports = () => {
  const C = plate('pits_lamp_room', { room: 'pits_shaft', crop: { cx: 0.52, zoom: 1.5, cy: 0.5, dim: 0.55 }, light: '#ffc46a' });
  // the doorway at the right shows the shaft beyond (the room painting); everything else is the lamp wall
  const DX0 = 930, DX1 = 1130, DY = 250;
  const wallD = `M0,0L1200,0L1200,1080L0,1080Z M${DX0},${DY}L${DX1},${DY}L${DX1},1080L${DX0},1080Z`;
  const cid = 'wall' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${wallD}" clip-rule="evenodd"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  let x = -20, i = 0;
  while (x < 1220) { const w = 64 + (i * 23) % 22, tone = ['#3c2c1e', '#36281c', '#42301f', '#33261a'][i % 4];
    C.cel(poly([[x, -10], [x + w, -10], [x + w, 1090], [x, 1090]]), tone, { w: 3, hatch: 0, tone: 0.12,
      shadow: poly([[x + w - 10, -10], [x + w, -10], [x + w, 1090], [x + w - 10, 1090]]) });
    for (let g = 0; g < 3; g++) { const gx = x + 12 + C.r() * (w - 24); C.line(`M${f(gx)},0C${f(gx + 6)},300 ${f(gx - 6)},600 ${f(gx + 3)},1080`, { w: 1.4, col: '#1a120a', op: 0.45 }); }
    for (const ny of [150, 560, 930]) C.raw(`<circle cx="${f(x + w / 2)}" cy="${ny + (i % 3) * 6}" r="3.5" fill="#141010" stroke="#5a504a" stroke-width="1"/>`);
    x += w; i++; }
  // two cross rails the pegs are set in
  for (const y of [300, 560, 820]) C.cel(poly([[-10, y - 22], [1210, y - 22], [1210, y + 22], [-10, y + 22]]), '#4a3624', { shadow: poly([[-10, y + 6], [1210, y + 6], [1210, y + 30], [-10, y + 30]]), w: 4 });
  C.raw('</g>');
  // the door's frame and its dark: the room painting beyond, a cold draught of light at its foot
  C.cel(poly([[DX0 - 26, DY - 26], [DX1 + 26, DY - 26], [DX1 + 26, 1090], [DX1, 1090], [DX1, DY], [DX0, DY], [DX0, 1090], [DX0 - 26, 1090]]), '#2a1e14', { w: 5 });
  // the doorway: black, the head of a ladder going down the shaft, cold air
  C.raw(`<rect x="${DX0}" y="${DY}" width="${DX1 - DX0}" height="${1080 - DY}" fill="#050404" opacity="0.92"/>`);
  for (const x of [DX0 + 50, DX1 - 50]) C.raw(`<path d="M${x},${DY + 200}L${x},1090" stroke="${INK}" stroke-width="18"/><path d="M${x},${DY + 200}L${x},1090" stroke="#3a2c1e" stroke-width="10"/>`);
  for (let y = DY + 260; y < 1080; y += 80) C.raw(`<path d="M${DX0 + 50},${y}L${DX1 - 50},${y}" stroke="${INK}" stroke-width="14"/><path d="M${DX0 + 50},${y}L${DX1 - 50},${y}" stroke="#4a3826" stroke-width="7"/>`);
  C.haze((DX0 + DX1) / 2, DY + 300, 200, 400, '#8aa0a8', 0.2);
  // the pegs: three rows; four on the middle row carry lamps, the rest bare, each with a small tin tag above it
  const lampsAt = [0, 2, 4, 6], pegs = [];
  for (const [ri, y] of [[0, 300], [1, 560], [2, 820]].map(([r, y]) => [r, y])) for (let k = 0; k < 9; k++) {
    const px = 70 + k * 100 + (ri % 2) * 20; if (px > DX0 - 60) continue;
    pegs.push([px, y, ri === 1 && lampsAt.includes(k)]);
    C.raw(`<circle cx="${px}" cy="${y - 46}" r="13" fill="#6a6660" stroke="${INK}" stroke-width="3"/><path d="M${px - 5},${y - 50}l3,8M${px + 1},${y - 51}l4,7" stroke="#2a2622" stroke-width="2"/>`);
    // the peg: an iron rod standing out of the rail toward us and a little down, its end knobbed, its shadow on the wood
    C.raw(`<path d="M${px + 6},${y + 4}L${px + 30},${y + 26}" stroke="#000" stroke-width="12" opacity="0.4" stroke-linecap="round"/><path d="M${px},${y}L${px - 10},${y + 24}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${px},${y}L${px - 10},${y + 24}" stroke="#4a4642" stroke-width="9" stroke-linecap="round"/><circle cx="${px - 11}" cy="${y + 26}" r="9" fill="#5a5650" stroke="${INK}" stroke-width="3"/><circle cx="${px - 13}" cy="${y + 23}" r="3" fill="#a8a098"/>`);
  }
  // the lamps are the only light: the wall falls away to dark round them
  const fall = 'fo' + C.id_();
  C.def(`<radialGradient id="${fall}" gradientUnits="userSpaceOnUse" cx="560" cy="700" r="720"><stop offset="0" stop-color="#050302" stop-opacity="0"/><stop offset="0.3" stop-color="#050302" stop-opacity="0.2"/><stop offset="0.75" stop-color="#050302" stop-opacity="0.72"/><stop offset="1" stop-color="#050302" stop-opacity="0.85"/></radialGradient>`);
  C.raw(`<path d="${wallD}" fill="url(#${fall})" fill-rule="evenodd"/>`);
  // the four lamps, hung by their rings; each lights the wall round it
  const lamp = (px, py, s, k) => {
    const top = py + 6, cap = top + 40 * s, gz = cap + 30 * s, gb = gz + 96 * s, pot = gb + 50 * s, rw = 34 * s;
    C.raw(`<ellipse cx="${px}" cy="${f(top + 14 * s)}" rx="${f(10 * s)}" ry="${f(16 * s)}" fill="none" stroke="${INK}" stroke-width="${f(7 * s)}"/><ellipse cx="${px}" cy="${f(top + 14 * s)}" rx="${f(10 * s)}" ry="${f(16 * s)}" fill="none" stroke="#8a6a3a" stroke-width="${f(3 * s)}"/>`);
    C.cel(smooth([[px - 12 * s, top + 28 * s], [px + 12 * s, top + 28 * s], [px + rw, cap + 14 * s], [px - rw, cap + 14 * s]], true, 0.4), '#6e5428', { w: 4, shadow: poly([[px + 4, top], [px + 60, top], [px + 60, cap + 30], [px + 4, cap + 30]]) });
    // the gauze, lit from within, and the flame
    C.raw(`<rect x="${f(px - rw * 0.8)}" y="${f(gz)}" width="${f(rw * 1.6)}" height="${f(gb - gz)}" fill="#b8742a" opacity="0.95"/>`);
    C.glow(px, (gz + gb) / 2 + 10, 90 * s, '#ffd070', 0.9);
    C.raw(`<path d="M${px},${f(gz + 30 * s)}C${f(px + 10 * s)},${f(gz + 52 * s)} ${f(px + 8 * s)},${f(gb - 12 * s)} ${px},${f(gb - 8 * s)}C${f(px - 8 * s)},${f(gb - 12 * s)} ${f(px - 10 * s)},${f(gz + 52 * s)} ${px},${f(gz + 30 * s)}Z" fill="#fffbe6" stroke="#ffb040" stroke-width="3"/>`);
    let mesh = ''; for (let yy = gz + 6; yy < gb; yy += 7 * s) mesh += `M${f(px - rw * 0.8)},${f(yy)}L${f(px + rw * 0.8)},${f(yy)}`; for (let xx = -rw * 0.8 + 6; xx < rw * 0.8; xx += 7 * s) mesh += `M${f(px + xx)},${f(gz)}L${f(px + xx)},${f(gb)}`;
    C.raw(`<path d="${mesh}" stroke="#3a2a16" stroke-width="1" opacity="0.55"/>`);
    // the guard rods and the brass pot
    for (const dx of [-rw * 0.85, rw * 0.85]) C.raw(`<path d="M${f(px + dx)},${f(gz - 4)}L${f(px + dx)},${f(gb + 4)}" stroke="${INK}" stroke-width="${f(7 * s)}"/><path d="M${f(px + dx)},${f(gz - 4)}L${f(px + dx)},${f(gb + 4)}" stroke="#a07a40" stroke-width="${f(3 * s)}"/>`);
    C.cel(poly([[px - rw, gz - 6 * s], [px + rw, gz - 6 * s], [px + rw, gz + 6 * s], [px - rw, gz + 6 * s]]), '#8a6a3a', { w: 3.5 });
    C.cel(smooth([[px - rw, gb], [px + rw, gb], [px + rw + 4 * s, pot - 8 * s], [px + rw - 2 * s, pot], [px - rw + 2 * s, pot], [px - rw - 4 * s, pot - 8 * s]], true, 0.3), '#5e4622',
      { w: 4.5, shadow: poly([[px + 6, gb], [px + 80, gb], [px + 80, pot + 10], [px + 6, pot + 10]]), decals: '' });
    C.line(`M${f(px - rw * 0.7)},${f(gb + 14 * s)}L${f(px - rw * 0.7)},${f(pot - 10 * s)}`, { w: 3, col: '#e8c890', op: 0.5 });
    C.safe('lamp ' + k, px, pot);
  };
  const hung = pegs.filter(p => p[2]);
  hung.forEach(([px, py]) => C.lightPool(px, py + 150, 300, '#ffb04a', 0.5));
  hung.forEach(([px, py], k) => lamp(px - 10, py + 20, 1.6, k));
  // the tally board, low on the left: a slate on two nails, chalk strokes in fives, the chalk stub on its ledge
  const TB = [620, 880, 880, 1020];
  C.cel(poly([[TB[0], TB[1]], [TB[2], TB[1] + 6], [TB[2], TB[3]], [TB[0], TB[3] - 4]]), '#2a2e30', { w: 6, shadow: poly([[TB[0] + 180, TB[1]], [TB[2] + 10, TB[1]], [TB[2] + 10, TB[3] + 10], [TB[0] + 180, TB[3] + 10]]) });
  for (let r = 0; r < 3; r++) for (let g = 0; g < (r === 2 ? 2 : 4); g++) { const bx = TB[0] + 22 + g * 58, by = TB[1] + 22 + r * 40; let d = '';
    for (let s = 0; s < 4; s++) d += `M${bx + s * 9},${by + (C.r() - 0.5) * 3}l${f(1 + C.r() * 2)},28`;
    d += `M${bx - 6},${by + 22}l44,-16`; C.raw(`<path d="${d}" stroke="#d8d4c8" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>`); }
  C.cel(poly([[TB[0] - 6, TB[3] - 4], [TB[2] + 6, TB[3]], [TB[2] + 6, TB[3] + 14], [TB[0] - 6, TB[3] + 10]]), '#4a3624', { w: 4 });
  C.cel(poly([[TB[2] - 70, TB[3] - 10], [TB[2] - 36, TB[3] - 12], [TB[2] - 34, TB[3] - 1], [TB[2] - 70, TB[3]]]), '#e4e0d4', { w: 3, hatch: 0 });
  return C.svg();
};
