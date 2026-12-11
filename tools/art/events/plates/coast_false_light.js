'use strict';
// The False Light (Stormwrack Coast): a storm lantern on a crooked pole at the cliff's edge in driving rain, lit and
// untended, its light thrown out to sea; far below and small, the masts of a ship turning toward it.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('coast_false_light', { room: 'coast_cliffs', crop: { cx: 0.58, zoom: 1.5, cy: 0.42, dim: 0.5 }, light: '#ffc060' });
  T.darkSky(C, 700, { col: '#080a0e', op: 0.6 });
  // the sea far below, dark, with a line of surf
  C.raw(`<path d="M-10,640L1210,610L1210,1090L-10,1090Z" fill="#14181c" opacity="0.9"/>`);
  for (let i = 0; i < 18; i++) C.raw(`<path d="M${f(380 + C.r() * 830)},${f(640 + C.r() * 300)}q20,-6 40,0" stroke="#8a9aa4" stroke-width="2" fill="none" opacity="0.35"/>`);
  // the beam: the lantern's light thrown out over the water
  C.raw(`<path d="M360,330L1210,520L1210,760Z" fill="#ffd890" opacity="0.12"/><path d="M360,330L1210,560L1210,680Z" fill="#ffe8b0" opacity="0.1"/>`);
  // the ship far out, small, its masts turning toward the light
  const S = [930, 700];
  C.raw(`<path d="M${S[0] - 50},${S[1]}q50,22 100,-4l-10,14q-40,12 -80,0Z" fill="#1a1612" stroke="${INK}" stroke-width="3"/>`);
  for (const [dx, h] of [[-24, 90], [8, 110], [36, 70]]) C.raw(`<path d="M${S[0] + dx},${S[1]}l${4},-${h}" stroke="${INK}" stroke-width="4"/><path d="M${S[0] + dx - 14},${S[1] - h * 0.7}l${30},-4M${S[0] + dx - 10},${S[1] - h * 0.45}l${24},-3" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<path d="M${S[0] - 40},${S[1] + 8}q-40,8 -90,4" stroke="#a8b4bc" stroke-width="2" fill="none" opacity="0.5"/>`);
  // the cliff: a dark mass from the left down across the foreground, its top edge where the pole stands
  C.cel(smooth([[-20, 420], [200, 400], [420, 440], [520, 500], [560, 640], [620, 820], [760, 1100], [-20, 1100]], true, 0.4), '#1e1c1a', { w: 6, hatch: 0.25, rim: [3, -4], rimCol: '#ffc060' });
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(60 + C.r() * 400)},${f(430 + C.r() * 30)}l${f((C.r() - 0.5) * 20)},${f(-20 - C.r() * 40)}" stroke="#3a3a2a" stroke-width="3"/>`);
  // the crooked pole and the lantern hung from its arm
  C.raw(`<path d="M300,440L316,300L300,200L322,120" stroke="${INK}" stroke-width="20" fill="none" stroke-linejoin="round"/><path d="M300,440L316,300L300,200L322,120" stroke="#4a3a28" stroke-width="11" fill="none" stroke-linejoin="round"/>`);
  C.raw(`<path d="M318,140L390,180" stroke="${INK}" stroke-width="14"/><path d="M318,140L390,180" stroke="#4a3a28" stroke-width="7"/>`);
  const L = [384, 270];
  C.raw(`<path d="M386,180L384,${L[1] - 54}" stroke="${INK}" stroke-width="5"/>`);
  C.lightPool(L[0], L[1], 360, '#ffb04a', 0.55);
  C.cel(poly([[L[0] - 34, L[1] - 50], [L[0] + 34, L[1] - 50], [L[0] + 40, L[1] + 46], [L[0] - 40, L[1] + 46]]), '#ffd070', { w: 5, hatch: 0, tone: 0 });
  C.glow(L[0], L[1], 80, '#ffd890', 1);
  T.flame(C, L[0], L[1] + 26, 50, 16, {});
  for (const dx of [-34, 34]) C.raw(`<path d="M${L[0] + dx},${L[1] - 50}L${L[0] + dx * 1.18},${L[1] + 46}" stroke="${INK}" stroke-width="9"/><path d="M${L[0] + dx},${L[1] - 50}L${L[0] + dx * 1.18},${L[1] + 46}" stroke="#3a3632" stroke-width="4"/>`);
  C.cel(poly([[L[0] - 46, L[1] - 64], [L[0] + 46, L[1] - 64], [L[0] + 34, L[1] - 50], [L[0] - 34, L[1] - 50]]), '#2a2624', { w: 5 });
  C.cel(poly([[L[0] - 46, L[1] + 46], [L[0] + 46, L[1] + 46], [L[0] + 40, L[1] + 62], [L[0] - 40, L[1] + 62]]), '#2a2624', { w: 5 });
  T.rain(C, { n: 220, ang: 72, op: 0.4, len: 70 });
  C.safe('lantern', L[0], L[1]);
  return C.svg();
};
