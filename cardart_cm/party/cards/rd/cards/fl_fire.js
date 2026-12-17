'use strict';
// Fire Flask: "Amber glass, warm to the touch even when the fire is out." The flask in flight, its rag wick blazing
// and streaming fire behind it, the glass already starting to crack as it comes down on its mark.
const { Card, smooth, poly, DK, f } = require('../kit');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.fire, C = new Card('ff', { seed: 229, pal, focus: [900, 420], rays: 18, core: 1.3 });
  // the fire trail behind it: tongues of flame streaming back up-left
  for (let i = 0; i < 7; i++) { const a = [700 - i * 70, 220 - i * 40 + (i % 2) * 30], w = 70 - i * 7;
    C.raw(`<path d="M${a[0] + 60},${a[1] + 40}Q${a[0] - 20},${a[1] - w * 0.6} ${a[0] - 120},${a[1] - w * 0.2}Q${a[0] - 30},${a[1] + 10} ${a[0] - 110},${a[1] + w * 0.5}Q${a[0]},${a[1] + w * 0.6} ${a[0] + 60},${a[1] + 40}Z" fill="${i % 2 ? '#e8661c' : '#f8a030'}" stroke="#140a06" stroke-width="3" opacity="${1 - i * 0.1}"/>`); }
  C.streaks({ from: [700, 260], dir: [1, 0.6], n: 10, len: 400, spread: 140, col: pal[3], op: 0.45 });
  P.at(C, 760, 330, 36, 1.3, C2 => {
    C2.cel(smooth([[-70, -40], [70, -40], [96, 40], [80, 140], [-80, 140], [-96, 40]], true, 0.7), C2.lin('#f8b040', '#8a3a08', 110), { w: 6, rim: [6, 4] });   // amber glass
    C2.fill(smooth([[-80, 50], [80, 50], [76, 136], [-76, 136]]), '#c84a10', 0.7);   // the oil sloshing
    C2.cel(poly([[-26, -110], [26, -110], [30, -40], [-30, -40]]), C2.lin('#f8b040', '#8a3a08', 110), { w: 5 });   // neck
    C2.cel(smooth([[-40, -40], [40, -40], [36, 10], [-36, 10]]), '#d8c8a0', { w: 4 });   // label band
    C2.raw('<text x="0" y="-6" text-anchor="middle" font-family="serif" font-size="22" fill="#5a2008">IGNIS</text>');
    C2.line('M-50,20L-20,60L-40,100M30,70L60,110', { w: 4, col: '#fff2c0', op: 0.9 });   // cracks
    P.spec(C2, [[-60, -20], [-76, 40], [-64, 110]], 12, 0.7);
    C2.cel(smooth([[-20, -150], [20, -150], [30, -110], [-30, -110]]), '#c8b890', { w: 4 });   // the rag wick
  });
  // the wick's fire, blazing at the neck
  P.at(C, 760 + Math.sin(36 * Math.PI / 180) * 180, 330 - Math.cos(36 * Math.PI / 180) * 180, -60, 1.3, C2 => {
    C2.raw('<path d="M0,0C-60,-20 -80,-90 -50,-140C-40,-90 -10,-80 0,-120C10,-70 40,-90 50,-130C80,-80 60,-20 0,0Z" fill="#f8a030" stroke="#140a06" stroke-width="4"/><path d="M0,-10C-30,-24 -36,-60 -22,-84C-10,-54 10,-60 16,-80C30,-50 24,-20 0,-10Z" fill="#fff0a0"/>'); });
  C.burst([960, 470], 110, { dir: [1, 0.6] });
  return C.svg();
};
