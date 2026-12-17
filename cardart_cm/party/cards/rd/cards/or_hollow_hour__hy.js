'use strict';
// The Hollow Hour (hybrid, legendary): a great hourglass hangs empty over the foes; where its sand should run, darkness
// pours down in a thin stream onto the foes held still beneath it. The darkness falls like sand; the frozen foes show
// no motion.
const hy = require('../hy');
const S = require('../scene2');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('or_hollow_hour', { land: [600, 160] });
  const F = S.foes(C, [{ pose: 'raise', x: 400, h: 370 }, { pose: 'stand', x: 600, h: 334 }, { pose: 'recoil', x: 770, h: 370 }, { pose: 'raise', x: 950, h: 360 }]);
  // the chain from above, and the glass hanging on it, empty
  C.raw(`<path d="M600,-10L600,22" stroke="#16120e" stroke-width="9"/><path d="M600,-10L600,22" stroke="#6a6458" stroke-width="4" stroke-dasharray="10 6"/>`);
  const G = S.hourglass(C, [600, 116], 190);
  // the darkness pouring down from the glass's foot in a thin stream, spreading over the foes beneath it
  const top = [600, G.bottom[1] + 2], land = [F[1].top[0], F[1].top[1] + 4];
  C.raw(`<path d="M${top[0] - 4},${top[1]}C${top[0] - 3},${(top[1] + land[1]) / 2} ${land[0] - 4},${land[1] - 40} ${land[0] - 6},${land[1]}L${land[0] + 6},${land[1]}C${land[0] + 4},${land[1] - 40} ${top[0] + 3},${(top[1] + land[1]) / 2} ${top[0] + 4},${top[1]}Z" fill="#06030a" stroke="${C.pal[3]}" stroke-width="1.5" stroke-opacity="0.5"/>`);
  for (let i = 0; i < 14; i++) { const y = top[1] + 10 + i * ((land[1] - top[1]) / 14), x = 600 + ((i * 7) % 5 - 2) * 3; C.raw(`<circle cx="${x}" cy="${f(y)}" r="2" fill="#06030a"/>`); }
  for (const q of F) hy.E.cling(C, 'void', q);
  C.raw(`<ellipse cx="${land[0]}" cy="${land[1] + 6}" rx="40" ry="10" fill="#06030a"/>`);
  // nothing moves: the dust in the air hangs where it is
  for (let i = 0; i < 26; i++) C.raw(`<circle cx="${60 + ((i * 271) % 1000)}" cy="${40 + ((i * 157) % 520)}" r="${1.6 + (i % 4) * 0.8}" fill="${C.pal[3]}" opacity="0.55"/>`);
  return C.svg();
};
