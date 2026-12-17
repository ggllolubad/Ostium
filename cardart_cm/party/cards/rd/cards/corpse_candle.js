'use strict';
// Corpse Candle: "The little light walks the road the coffin will take." A guttered candle stub with a cold green
// flame, wax run down over it; its light walks off along the road as a trail of small flames toward the dark.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.toxin, C = new Card('cc', { seed: 411, pal, focus: [400, 260], rays: 20, course: 'toxin' });
  // the road away into the dark
  C.fill('M0,612L340,420L520,410L1120,612Z', '#0c1006', 0.9);
  for (let i = 0; i < 7; i++) { const t = i / 6, x = 520 + t * 520, y = 400 + t * 40 - Math.sin(t * 6) * 12, s = 1 - t * 0.7; C.glow(x, y - 30 * s, 50 * s, '#c8f080', 0.7); C.raw(`<path d="M${f(x)},${f(y)}C${f(x - 10 * s)},${f(y - 20 * s)} ${f(x - 4 * s)},${f(y - 40 * s)} ${f(x)},${f(y - 56 * s)}C${f(x + 6 * s)},${f(y - 38 * s)} ${f(x + 12 * s)},${f(y - 20 * s)} ${f(x)},${f(y)}Z" fill="#b8e870" opacity="${(0.9 - t * 0.6).toFixed(2)}"/>`); }
  // the candle stub, wax pooled and dripping
  P.at(C, 360, 430, 0, 1.4, C2 => {
    C2.cel(smooth([[-120, 60], [-100, 20], [100, 18], [130, 60], [60, 80], [-60, 80]]), '#c8c0a0', { w: 5 });
    C2.cel(smooth([[-50, -110], [50, -112], [56, 30], [-54, 30]], true, 0.5), C2.lin('#e8e0c0', '#8a8060', 0), { w: 5 });
    for (const [x, l] of [[-40, 60], [-10, 90], [30, 50], [48, 100]]) C2.fill(`M${x - 8},-104q0,${l} 8,${l + 10}q8,-10 8,${-l}z`, '#e8e0c8');
    C2.line('M0,-112L2,-140', { w: 4 });
  });
  const fl = [362, 236];
  C.glow(fl[0], fl[1] - 20, 180, '#c8f080', 0.9);
  C.raw(`<path d="M${fl[0]},${fl[1]}C${fl[0] - 40},${fl[1] - 40} ${fl[0] - 20},${fl[1] - 100} ${fl[0] + 4},${fl[1] - 150}C${fl[0] + 26},${fl[1] - 90} ${fl[0] + 44},${fl[1] - 40} ${fl[0]},${fl[1]}Z" fill="#9ad850" stroke="#140a06" stroke-width="3"/><path d="M${fl[0]},${fl[1] - 6}C${fl[0] - 18},${fl[1] - 30} ${fl[0] - 8},${fl[1] - 70} ${fl[0] + 4},${fl[1] - 96}C${fl[0] + 14},${fl[1] - 60} ${fl[0] + 22},${fl[1] - 30} ${fl[0]},${fl[1] - 6}Z" fill="#f0ffd0"/>`);
  return C.svg();
};
