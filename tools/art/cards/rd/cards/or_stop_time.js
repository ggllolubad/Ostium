'use strict';
// Stop Time: "Between one grain and the next, I walk among them." The oracle steps through a frozen moment, one hand
// out flat; the foes' blows hang mid-air, drops and sand stand still, rings of stopped time spread from her palm.
const { Card, smooth, poly, DK, f } = require('../kit');
const { rigFig } = require('../rig');
const P = require('../parts');
module.exports = () => {
  const pal = DK.PAL.void, C = new Card('st', { seed: 131, pal, focus: [700, 280], rays: 22, core: 1.1 });
  // rings of stopped time from the palm, a clock's ticks on the largest
  const pose = { torso: 10, head: -4, upperarm_f: -78, forearm_f: -10, hand_f: -20, upperarm_n: 20, forearm_n: -10, thigh_n: -20, shin_n: 20, thigh_f: 18 };
  const o = { at: [360, 470], scale: 1.05, rot: -3 };
  const R0 = rigFig(new Card('x', { back: false }), 'oracle', pose, Object.assign({ hide: ['hourglass', 'robe_front'] }, o)), palm = R0.J('hand_f');
  for (const [r, w, op] of [[120, 5, 0.8], [210, 4, 0.6], [320, 3, 0.45], [450, 2.5, 0.3]]) C.raw(`<circle cx="${f(palm[0] + 30)}" cy="${f(palm[1])}" r="${r}" fill="none" stroke="${pal[3]}" stroke-width="${w}" opacity="${op}" stroke-dasharray="${r > 300 ? '18 14' : 'none'}"/>`);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r1 = 300, r2 = i % 3 ? 330 : 350; C.line(`M${f(palm[0] + 30 + Math.cos(a) * r1)},${f(palm[1] + Math.sin(a) * r1)}L${f(palm[0] + 30 + Math.cos(a) * r2)},${f(palm[1] + Math.sin(a) * r2)}`, { w: 4, col: pal[3], op: 0.55 }); }
  // the foes frozen: dark shapes caught mid-swing, an outline of light round them
  const foe = (x, y, s, a) => P.at(C, x, y, a, s, C2 => { const D = '#160620';
    C2.fill(smooth([[-60, 300], [-66, 110], [-40, 0], [10, -14], [56, 10], [70, 120], [60, 300]]), D, 1, `stroke="${pal[3]}" stroke-width="3" stroke-opacity="0.7"`);
    C2.fill(smooth([[-30, -10], [-30, -84], [4, -104], [34, -80], [30, -10]]), D, 1, `stroke="${pal[3]}" stroke-width="3" stroke-opacity="0.7"`);
    C2.fill(smooth([[40, 20], [-40, -120], [-20, -150], [60, 0]]), D, 1, `stroke="${pal[3]}" stroke-width="3" stroke-opacity="0.7"`);   // the arm raised to strike
    C2.raw(`<path d="M-30,-150L-80,-210L-60,-230L-10,-160Z" fill="#3a3040" stroke="${pal[3]}" stroke-width="3"/>`); });   // a cleaver, stopped
  foe(860, 300, 1.0, 8); foe(1030, 330, 0.85, -6);
  // drops and sand standing still in the air, each with a small ring
  for (let i = 0; i < 26; i++) { const x = 600 + C.r() * 500, y = 60 + C.r() * 480, r = 3 + C.r() * 5; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#f4e8ff" opacity="0.9"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.4)}" fill="none" stroke="${pal[3]}" stroke-width="1.5" opacity="0.6"/>`); }
  rigFig(C, 'oracle', pose, Object.assign({ hide: ['hourglass', 'robe_front'], filter: 'url(#fig)' }, o));
  // the stopped watch hanging from her other hand
  const wh = R0.J('hand_f');
  C.line(`M${f(wh[0])},${f(wh[1])}L${f(wh[0] + 6)},${f(wh[1] + 70)}`, { w: 3, col: '#c8a050' });
  P.at(C, wh[0] + 6, wh[1] + 100, 8, 1, C2 => { C2.cel('M-34,0a34,34 0 1,0 68,0a34,34 0 1,0 -68,0', C2.lin('#f0d890', '#9a7a30', 120), { w: 5 }); C2.raw('<circle r="25" fill="#f8f4e8" stroke="#140a06" stroke-width="3"/><path d="M0,0L0,-18M0,0L12,6" stroke="#140a06" stroke-width="3.5" stroke-linecap="round"/>'); });
  return C.svg();
};
