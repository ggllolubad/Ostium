'use strict';
// Yield Ground (repair 2026-12-21). A snowbound track at dusk. A foe is coming on -> the hunter, his bow loaded, has backed away,
// his boot prints leading from where he stood to where he stands -> into the gap he left the Bulwark has stepped, door up.
// Left to right: him, open snow with his prints, the Bulwark, a gap, the foe with its cleaver raised.
// Layers: sky, pines, snow -> prints -> foe -> him (bow3 loaded, held low) -> Bulwark -> breath, falling snow.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_yield_ground', { land: [640, 260] }), s = 0.7, base = { torso: -13, head: 9, thigh_f: -12, shin_f: -6, foot_f: -14, thigh_n: 0, shin_n: 4 }, o = { at: [176, 350], scale: s, lit: { dx: -5, dy: 3, rim: '#ffe0a8' } };
  V.dropRaw(C, '#a9bacb', () => A.snowfield(C, { gy: 418, seed: 4, moon: [866, 120] }));
  // his way back: prints from the Bulwark's heels to his own, larger toward us
  A.footprints(C, [[470, 566], [420, 570], [366, 570], [310, 572]], { k: 1.12, toe: 1, gap: 14, per: 1 });
  G.armedBehind(C, [986, 330], [1052, 262], [1016, 158], 0.72, -138, { rim: '#b8c6d8', side: 1 }); A.cloak(C, { spine: [[1004, 576], [1000, 500], [990, 410], [974, 336], [950, 288]], k: 0.72, face: -1, head: 8, L: [760, 120], lit: '#cfdcec', eyes: 'slit', seed: 6, glow: 0.3, wind: 0.35, near: { el: [940, 440], wr: [896, 404], hand: 'open' } });
  const R0 = G.bowman(C, base, o, { deg: 12, hold: [160, 300], over: false, gf: 2.2, state: 'loaded', cant: 42, span: 1.15, vane: '#f0e4c0' });
  { const a = R0.J('foot_f'), b = R0.J('foot_n'); for (const q of [a, b]) C.raw(`<ellipse cx="${f(q[0] + 8)}" cy="${f(Math.max(a[1], b[1]) + 12)}" rx="46" ry="8" fill="#10141c" opacity="0.6" filter="url(#soft)"/>`); }
  C.raw('<path d="M300,330L384,352L318,412L306,400Z" fill="#20252b"/>');   // one dark pine behind the bow's lower half, no scraps of sky in it
  R0.put();
  const Bw = hy.heroProbe(C, 'bulwark', { thigh_f: -30, shin_f: 12, thigh_n: 24, shin_n: 6, torso: 8, upperarm_n: -22, forearm_n: 6 }, { at: [664, 386], scale: 0.65, hide: ['mace'] });
  { const a = Bw.J ? 0 : 0; C.raw(`<ellipse cx="674" cy="570" rx="120" ry="13" fill="#10141c" opacity="0.6" filter="url(#soft)"/>`); }
  Bw.draw(); C.raw('<path d="M728,360L741.5,356L741,374L738.5,394L729,384L731,377Z" fill="#20252b"/>');
  A.snowFall(C, 90, 7);
  return C.svg();
};
