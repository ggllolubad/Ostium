'use strict';
// Brimstone (al_kindle_the_rot). Chain: the alchemist has thrown a burning lump of brimstone -> it has struck the foe's
// chest, where the cloak has gone green and black with rot, and sticks there burning blue -> the rot itself takes
// fire: flame runs up the green patches and the reek of sulphur rolls off (Deal 1 per Toxin, then Volatile Fire) ->
// he leans back from the flare, another lump ready in his fist.
// Stance RECOIL (2nd and last; Powder Pot is the first, a full figure braced back): from the thighs up, leaning back
// and turned from the flare; near fist low at the hip with the next lump; far arm low.
// Anchors: the rot patches are laid inside the foe's drawn outline (frontAt) about its measured chest; the lump is set
// on the biggest patch, at the measured chest moved in from the front edge; the blue flame stands on the lump's
// measured top; the orange fire stands on each patch's measured upper edge; the near fist is solved to a point at his
// hip and the second lump is set in it (fist drawn again over it).
// Layers: the foe -> rot patches (clipped to it) -> fire on the patches -> the lump and its blue flame -> sulphur
// reek -> foe eyes -> the alchemist -> the lump in his fist -> his fist again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_kindle_the_rot', { land: [600, 320] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 740;
  // ---- the foe, close and big
  // the flare lights the dark behind the foe (it stands black against its own fire's light)
  { const gg = 'kg' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="640" cy="330" r="380"><stop offset="0" stop-color="#f0a050" stop-opacity="0.75"/><stop offset="0.5" stop-color="#c06a2a" stop-opacity="0.35"/><stop offset="1" stop-color="#c06a2a" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="660" cy="340" rx="440" ry="360" fill="url(#${gg})"/>`); }
  const F = hy.foe(C, 'stand', { at: [660, floorY - 30], h: 560 });   // (recoil put its eyes on the hood's back edge at this size)
  const inside = (y, t) => { const a = A.frontAt(F, y), b = A.frontAt(F, y, true); return [a.p[0] + (b.p[0] - a.p[0]) * t, y]; };
  const c0 = inside(F.chest[1] + 6, 0.34);
  // rot: green-black patches soaked into the cloak, ragged, veined, darker at the rim
  const patches = [[c0, 62], [inside(c0[1] - 92, 0.5), 38], [inside(c0[1] + 110, 0.45), 48], [inside(c0[1] + 30, 0.78), 30]];
  A.onFoe(C, F, () => { for (const [p, rr] of patches) { const bl = require('../../card_kit').blob(r, p, rr, 12, 0.25, 0.85);
    C.raw(`<path d="${smooth(bl, true, 1)}" fill="#3e5a1c" opacity="0.95" filter="${A.blurF(C, 1.5)}"/><path d="${smooth(bl.map(q => [p[0] + (q[0] - p[0]) * 0.6, p[1] + (q[1] - p[1]) * 0.6 - 4]), true, 0.8)}" fill="#6a8a2a" opacity="0.9"/><path d="${smooth(bl, true, 1)}" fill="none" stroke="#1a2408" stroke-width="5" opacity="0.6" filter="${A.blurF(C, 2)}"/>`);
    let vv = ''; for (let k = 0; k < 5; k++) { const an = r() * Math.PI * 2; vv += `M${f(p[0] + Math.cos(an) * rr * 0.8)},${f(p[1] + Math.sin(an) * rr * 0.7)}q${f(Math.cos(an + 0.4) * rr * 0.4)},${f(Math.sin(an + 0.4) * rr * 0.4)} ${f(Math.cos(an) * rr * 0.7)},${f(Math.sin(an) * rr * 0.7)}`; }
    C.raw(`<path d="${vv}" stroke="#2a3a10" stroke-width="2.4" fill="none"/>`); } });
  // the rot catching: orange fire standing on the upper edge of each patch, biggest at the lump
  for (const [p, rr] of patches.slice(1)) A.fireO(C, [p[0], p[1] - rr * 0.3], rr * 1.3, rr * 1.7);
  A.fireO(C, [c0[0] + 6, c0[1] - 14], 110, 104);
  // the lump of brimstone stuck on the biggest patch, burning blue
  const L = A.brimstone(C, [c0[0] - 4, c0[1] + 10], 1.7, 14);
  A.blueFire(C, [L.top[0] + 2, L.top[1] + 12], 56, 96);
  // sulphur reek rolling up off the fire, drifting toward him and clear of the foe's face
  S.smoke(C, [[c0[0] - 50, c0[1] - 80], [c0[0] - 120, c0[1] - 180], [c0[0] - 210, c0[1] - 240]], 34, { col: '#d8d090', shade: '#6a6438', op: 0.5 });
  A.foeEyes(C, F);
  // ---- the alchemist from the thighs up at the left, leaning back from the flare, head turned away
  const scale = 1.28, base = { torso: -14, head: -16 }, o = { at: [250, 480], scale, hide: ['flask'], hand: 'hand_n' };
  const pel = A.hero(C, base, o).J('pelvis');
  const bf = A.reach(C, base, 'f', [pel[0] + 4, pel[1] + 34], Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const bn = A.reach(C, bf.pose, 'n', [pel[0] + 40, pel[1] + 6], Object.assign({ bend: [-100, 0] }, o), { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  A.brimstone(C, [nf[0] + 10, nf[1] + 16], 1.3, -20);
  require('../rig').rigFig(C, 'alchemist', bn.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['hand_n'] });
  require('fs').appendFileSync(dbg, `kindle bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} c0 ${c0.map(Math.round)} chest ${F.chest.map(Math.round)} head ${F.head.map(Math.round)}\n`);
  return C.svg();
};
