'use strict';
// Yield Ground (repair 2026-12-21). A snowbound track at dusk. A foe is coming on -> the hunter, his bow loaded, has backed away,
// his boot prints leading from where he stood to where he stands -> into the gap he left the Bulwark has stepped, door up.
// Left to right: him, open snow with his prints, the Bulwark, a gap, the foe with its cleaver raised.
// Layers: sky, pines, snow -> prints -> foe -> him (bow loaded, its point to the ground) -> Bulwark -> breath, falling snow.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pvs').G, V = require('../parts_pv5'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_yield_ground', { land: [640, 260] }), s = 0.7, base = { torso: -13, head: 9, thigh_f: -12, shin_f: -6, foot_f: -14, thigh_n: 0, shin_n: 4 }, o = { at: [176, 350], scale: s, lit: { dx: -5, dy: 3, rim: '#ffe0a8' } };
  V.dropRaw(C, '#a9bacb', () => A.snowfield(C, { gy: 418, seed: 4, moon: [866, 120] }));
  // his way back: prints from the Bulwark's heels to his own, larger toward us
  A.footprints(C, [[470, 566], [420, 570], [366, 570], [310, 572]], { k: 1.12, toe: 1, gap: 14, per: 1 });
  G.armedBehind(C, [986, 330], [1052, 262], [1016, 158], 0.72, -138, { rim: '#b8c6d8', side: 1 }); A.cloak(C, { spine: [[1004, 576], [1000, 500], [990, 410], [974, 336], [950, 288]], k: 0.72, face: -1, head: 8, L: [760, 120], lit: '#cfdcec', eyes: 'slit', seed: 6, glow: 0.3, wind: 0.35, near: { el: [940, 440], wr: [896, 404], hand: 'open' } });
  const R0 = G.bowman(C, base, o, { deg: 47, hold: [150, 262], over: false, gf: 2.2, state: 'loaded', cant: 42, span: 1.15, vane: '#f0e4c0' });
  { const a = R0.J('foot_f'), b = R0.J('foot_n'); for (const q of [a, b]) C.raw(`<ellipse cx="${f(q[0] + 8)}" cy="${f(Math.max(a[1], b[1]) + 12)}" rx="46" ry="8" fill="#10141c" opacity="0.6" filter="url(#soft)"/>`); }
  C.raw('<ellipse cx="284" cy="352" rx="62" ry="74" fill="#5a6880" opacity="0.9" filter="url(#soft2)"/><ellipse cx="290" cy="352" rx="44" ry="56" fill="#66748a" opacity="0.8" filter="url(#soft2)"/>'); // drifting snow-mist behind the bow, so that light shows between string and prod
  R0.put();
  // the Bulwark: both arms real, one fist high and one low round the near edge of his door, both boots flat on the snow behind it
  const W = require('../parts_bw'), dp = [792, 414], da = 6, ed = y => [dp[0] - 45 - (y - dp[1]) * Math.tan(da / 57.3), y];
  const B = W.him(C, { torso: 12, head: 2 }, { at: [646, 384], scale: 0.66, feet: { n: [548, 552], f: [694, 552] }, lit: { dx: -4, dy: 3, rim: '#ffe0a8' } }, { n: { to: [ed(388)[0] - 12, 388], grip: -78, len: 1.3, bend: 1 }, f: { to: [ed(306)[0] - 12, 306], grip: -84, len: 1.3, bend: 1 } });
  B.shadow(574); C.raw('<ellipse cx="786" cy="596" rx="86" ry="10" fill="#10141c" opacity="0.6" filter="url(#soft)"/>'); B.draw(); W.doorAt(C, dp, da, 0.66, { lit: { dx: -4, dy: 3, rim: '#ffe0a8' } }); B.top('n', ['fore']);
  { const OE = require('../parts_grip'), e = y => [ed(y)[0] + 2, y]; OE.overEdge(C, e(306), 6, 0.78); OE.overEdge(C, e(388), 6, 0.82); } // both gauntlets closed round the door's near edge: fingers over its face, thumb and palm behind it
  A.snowFall(C, 90, 7);
  return C.svg();
};
