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
  // the glass floats empty: no chain over a foe's head (Cole, 2026-12-22)
  const G = S.hourglass(C, [600, 116], 190);
  // the hollow sand: a wide fall of dark grains out of the glass's foot, spreading over all of the foes (never one line onto one head)
  const top = [600, G.bottom[1] + 2], land = [F[1].top[0], F[1].top[1] + 4]; let z = 11; const rn = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  C.def('<radialGradient id="hhf" gradientUnits="userSpaceOnUse" cx="600" cy="' + f(top[1]) + '" r="430"><stop offset="0" stop-color="#06030a" stop-opacity="0.85"/><stop offset="0.5" stop-color="#06030a" stop-opacity="0.35"/><stop offset="1" stop-color="#06030a" stop-opacity="0"/></radialGradient>');
  C.raw(`<path d="M590,${f(top[1])}Q480,${f(top[1] + 60)} 250,560L1010,560Q720,${f(top[1] + 60)} 610,${f(top[1])}Z" fill="url(#hhf)" filter="url(#soft2)"/>`);
  for (let i = 0; i < 520; i++) { const t = Math.pow(rn(), 0.7), u = (rn() + rn() - 1), x = 600 + u * (12 + t * 400), y = top[1] + t * (400 - Math.abs(u) * 60), q = 1.4 + rn() * 2.6; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(q * 0.8)}" ry="${f(q * 1.5)}" fill="${rn() < 0.05 ? C.pal[3] : '#06030a'}" opacity="${f(rn() < 0.5 ? 0.9 : 0.6)}" transform="rotate(${f(-u * 42)} ${f(x)} ${f(y)})"/>`); }
  for (const q of F) hy.E.cling(C, 'void', q);
  // nothing moves: the dust in the air hangs where it is
  for (let i = 0; i < 26; i++) C.raw(`<circle cx="${60 + ((i * 271) % 1000)}" cy="${40 + ((i * 157) % 520)}" r="${1.6 + (i % 4) * 0.8}" fill="${C.pal[3]}" opacity="0.55"/>`);
  return C.svg();
};
