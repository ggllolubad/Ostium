'use strict';
// Tithe of Blood. Chain: the bulwark kneels at the altar stone, door and mace laid down -> he holds his cut fist out
// directly over the tithe dish and squeezes -> his blood runs from between his fingers and falls, drop after drop, into
// the dish, where it has pooled (Lose 2 HP; next round he is quickened).
// The dish is placed FROM the fist: its bowl sits straight under the hand, so every drop lands in it.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_tithe_of_blood', { land: [600, 250] }); P.inkDefs(C);
  const pose = { upperarm_n: -62, forearm_n: 34, hand_n: 18, torso: 16, head: 14, thigh_n: -74, shin_n: 104, thigh_f: -14, shin_f: 96 };
  const o = { at: [300, 486], scale: 1.12, rot: 0, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const probe = rigFig(new (require('../kit').Card)('x', { back: false }), 'bulwark', pose, o), hb = probe.bbox('hand_n');
  const fist = [(hb[0] + hb[2]) / 2 + 6, hb[3] - 4];   // the underside of the fist: where the blood leaves it
  // the altar stone, then the dish on it with the middle of its bowl straight below the fist
  const id = 'bw_tithe_of_blood', dh = 210, bowl = [fist[0], fist[1] + 128];
  S.slab(C, bowl[0] - 330, bowl[0] + 330, bowl[1] - 46, bowl[1] + 74);
  const M = require('/home/claude/ostium/build/emblem2/_objcut/meta.json')[id], sc = dh / M.h, at = [bowl[0] - (0.36 - 0.5) * M.w * sc, bowl[1] - (0.5 - 0.5) * M.h * sc];
  K.obj(C, id, { at, h: dh });
  // the pool lying in the dish: flat (seen at the dish's own slant), dark wet rim, lighter middle, a ripple ring where the
  // drops land and a catch-light
  { const pc = [bowl[0] - 2, bowl[1] + 8], S2 = S.lumps(C.r, 25, 4), pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, k = 0.86 + 0.28 * S2[i]; pts.push([pc[0] + Math.cos(a) * 46 * k, pc[1] + Math.sin(a) * 17 * k]); }
    const d = require('../../card_kit').pathD(require('../../card_kit').catmull(pts.concat([pts[0]]), 4), true);
    C.raw(`<path d="${d}" fill="#5e0804" stroke="#240302" stroke-width="2"/><ellipse cx="${f(pc[0] - 3)}" cy="${f(pc[1] - 2)}" rx="30" ry="10" fill="#8e140c" opacity="0.9"/><ellipse cx="${f(pc[0])}" cy="${f(pc[1])}" rx="15" ry="5" fill="none" stroke="#c23a2a" stroke-width="1.6" opacity="0.8"/><ellipse cx="${f(pc[0] - 20)}" cy="${f(pc[1] - 6)}" rx="8" ry="2.4" fill="#f8e0d8" opacity="0.8"/>`); }
  K.lit(C, () => rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o)));
  // blood welling between his fingers, then falling in a line of drops into the pool, with a small crown where they land
  P.blood(C, [fist[0] - 2, fist[1] - 14], 9, { runs: 2, run: 22, fleck: 0 });
  const n = 4; for (let k = 0; k < n; k++) P.bloodDrop(C, [fist[0] + (k % 2 ? 2 : -2), fist[1] + 22 + k * ((bowl[1] - 26 - fist[1] - 22) / (n - 1))], 7.5 - k * 0.7);
  for (const [dx, dy, r] of [[-22, -20, 3], [20, -14, 2.4]]) C.raw(`<circle cx="${f(bowl[0] + dx)}" cy="${f(bowl[1] + dy)}" r="${r}" fill="#7a0e08" stroke="#240302" stroke-width="0.9"/>`);
  return C.svg();
};
