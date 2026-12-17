'use strict';
// Wash Bowl. Crouched low, both hands on the bowl's rim, flinging. Chain: the elementalist swings the wash bowl low
// and flings its water out along the floor -> a broad wash of water ink rolls down the line of foes, soaking each to the
// knee -> behind it the bowl's second ink (he has turned to toxin) rolls after it, a second wave over the first (2 of
// the attuned course to every foe, then 2 of the next).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_wash_of_colour', C = hy.card(id, { land: [760, 420], course: 'water' });
  P.inkDefs(C);
  const Fs = [hy.foe(C, 'stand', { at: [1050, 600], h: 380, back: true }), hy.foe(C, 'recoil', { at: [900, 604], h: 400, back: true }), hy.foe(C, 'cower', { at: [740, 608], h: 420 })];
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, base = { torso: 26, head: -16, upperarm_f: -40, forearm_f: 0, upperarm_n: -30, forearm_n: 60, hand_n: 30, thigh_n: -56, shin_n: 70, thigh_f: 40, shin_f: 10 };
  const R = EL.hero(C, base, [190, 500], 1.0, o), g = R.grip(), pm = R.palm();
  // the two washes along the floor: low rolling waves of ink, the water first and furthest, the toxin following
  const wave = (x0, x1, y, hgt, col, dark, lit) => { const top = []; for (let i = 0; i <= 16; i++) { const t = i / 16; top.push([x0 + (x1 - x0) * t, y - hgt * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * (0.8 + 0.3 * Math.sin(t * 13)) ]); }
    const d = CK.pathD([...top, [x1 + 30, y + 14], [x0, y + 14]], true); C.raw(`<path d="${d}" fill="${col}" stroke="${dark}" stroke-width="2.5" filter="url(#kRag)"/>`);
    P.dry(C, top.slice(2, 15).map(q => [q[0], q[1] + 4]), 6, lit, { dry: 0.9, op: 0.85, body: false, bristles: 3 });
    const cr = top[14]; C.raw(FX.waterCurl ? '' : ''); for (let k = 0; k < 3; k++) C.raw(`<circle cx="${f(cr[0] + 10 + k * 12)}" cy="${f(cr[1] - 6 - k * 6)}" r="${f(5 - k)}" fill="${col}" stroke="${dark}" stroke-width="1.4"/>`); };
  wave(300, 1090, 600, 130, '#2a62a4', '#0e1e34', '#cfe4f4');
  wave(280, 760, 610, 90, EL.INKC.toxin.body, EL.INKC.toxin.dark, EL.INKC.toxin.lit);
  for (const F of Fs) EL.inkBlot(C, [F.front[0] + 30, F.front[1] + 110], 16, 'water', { runs: 1 });
  R.put();
  // the bowl swung low in both hands, tipped out toward the foes, a last tongue of ink leaving its lip
  const s = 0.2, ip = [1000, 280];
  EL.pin(C, id, ip, [g[0] + 10, g[1] + 6], 18, s, { filter: 'url(#fig)' });
  R.over(['hand_f', 'hand_n']);
  return C.svg();
};
