'use strict';
// Beak Mask (hybrid): the game's mask model, its herb smoke curling round it as a ward; the plague breaks on it.
const { Card, DK, f } = require('../kit');
module.exports = () => {
  const pal = DK.PAL.skill, C = new Card('bmh', { seed: 239, pal, focus: [560, 280], rays: 18 });
  for (let i = 0; i < 30; i++) { const x = 900 + C.r() * 220, y = 40 + C.r() * 540; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(4 + C.r() * 8)}" fill="#8aa83a" opacity="0.7" stroke="#140a06" stroke-width="2"/>`); }
  const sm = 'M800,440C1040,430 1060,170 870,100C700,40 400,50 270,170C150,290 210,490 420,540C580,580 720,530 800,440';
  C.line(sm, { w: 90, col: '#cfe8d8', op: 0.18 }); C.line(sm, { w: 40, col: '#e8f6ee', op: 0.3 }); C.line(sm, { w: 8, col: '#ffffff', op: 0.45 });
  C.img('/home/claude/ostium/build/emblem2/_objcut/al_beak_mask.png', { at: [560, 300], w: 760, rot: 12, filter: 'url(#fig)' });
  return C.svg();
};
