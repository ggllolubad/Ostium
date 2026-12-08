'use strict';
// The Great Bell (hybrid): the game's bell model caught at the top of its swing, sound breaking out of it in rings,
// the foes below doubled over with their hands to their ears.
const { Card, DK } = require('../kit');
module.exports = () => {
  const pal = DK.PAL.void, C = new Card('gbh', { seed: 227, pal, focus: [560, 330], rays: 22 });
  for (const [r, w, op] of [[300, 12, 0.6], [400, 9, 0.45], [500, 7, 0.32], [610, 5, 0.22]]) C.raw(`<path d="M${560 - r},360A${r},${r * 0.8} 0 0 1 ${560 + r},360" fill="none" stroke="${pal[3]}" stroke-width="${w}" opacity="${op}" transform="rotate(-22 560 330)"/>`);
  C.img('/home/claude/ostium/assets/art/rigs/bellringer/full.png', { at: [140, 470], h: 520, rot: 14, dark: 0.45, flip: true });
  C.img('/home/claude/ostium/assets/art/rigs/weeping_nun/full.png', { at: [990, 480], h: 500, rot: -10, dark: 0.45 });
  C.img('/home/claude/ostium/build/emblem2/_objcut/the_great_bell.png', { at: [560, 280], h: 600, rot: -24, filter: 'url(#fig)' });
  C.burst([770, 480], 110, { dir: [1, 0.3] });
  return C.svg();
};
