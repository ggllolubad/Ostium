'use strict';
// Blight Bloom (HR 2026-12-22, drawn new). An old glasshouse by moonlight, everything in its pots dead. The Hexweaver has laid her palm on the foe's breast and snatches it back -> where she touched, a black flower as wide as its chest bursts open, its heart glowing sick green ->
// green veins run out from it through the whole robe; petals and spores drift between palm and bloom ("Rot and nothing, together"). Anchor: the bloom. Layers: glasshouse -> foe, veins -> bloom -> her -> palm -> spores.
// (The old card never finished: X.reach / reachPick tried some eight thousand poses, each a whole drawing of the rig. U.fit solves the arms at once.)
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx'), Y = require('../parts_x2'), J = require('../parts_hx4'), HU = require('../parts_hxu'), HR = require('../parts_hxr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('blight_bloom', { land: [760, 330] }), lit = '#cce8c0', L = [470, 120], c = [778, 366]; HR.glassHouse(C);
  PV.halo(C, c, 240, 0.5, '#8cd060'); U.feetShadow(C, [830], 606, 1.8);
  const M = Y.foe(C, [[846, 604], [838, 500], [842, 404], [866, 318], [902, 256]], 1.06, -1, { L, lit, eyes: 'wide', head: -12, seed: 5, rimW: 3.8, alw: 3.4 }), n0 = C.body.length;
  J.up(C, M, [908, 350], [1012, 398], [1046, 268], true);
  // the sickness in the cloth
  { const r = PV.rng11(9), col = '#6cc040', core = '#d0f49c', go = (p, a, L0, w, d) => { const q = [p]; let b = p, g = a; for (let i = 0; i < 7; i++) { g += (r() - 0.5) * 0.75; b = [b[0] + Math.cos(g) * L0 / 7, b[1] + Math.sin(g) * L0 / 7]; q.push(b); } for (const [k, o, z] of [[4.4, 0.22, col], [1.9, 0.75, col], [0.8, 0.95, core]]) C.raw(`<path d="${smooth(q, false)}" fill="none" stroke="${z}" stroke-width="${f(w * k)}" stroke-linecap="round" opacity="${o}"/>`); if (d < 2) for (let j = 0; j < 2; j++) go(q[2 + Math.floor(r() * 4)], g + (r() - 0.5) * 1.7, L0 * 0.5, w * 0.62, d + 1); };
    C.def('<clipPath id="bbc"><path d="M762,610L752,520L742,420L766,342L820,318L880,330L936,372L930,470L926,610Z"/></clipPath>'); C.raw('<g clip-path="url(#bbc)">'); for (const [a, l] of [[0.1, 120], [0.75, 150], [1.35, 190], [1.8, 170], [-0.5, 110]]) go([c[0] + 30 * Math.cos(a), c[1] + 30 * Math.sin(a)], a, l, 3, 0); C.raw('</g>'); }
  M.arm([808, 372], [716, 462], [690, 520], 'open', true);
  X.bloom(C, c, 104, { n: 8, a0: -100, petal: '#120a18', tip: '#5c3480', rim: '#d4b0ff', col: '#8ce04c' });
  const o = { at: [318, 440], scale: 1.36, hide: ['pin', 'poppet', 'hand_n'] }, wr = [566, 330], R = U.fit(C, 'hexweaver', { torso: -8, head: 6, skirt: 14 }, o, { n: wr, f: [470, 440], feet: { n: [250, 640], f: [430, 640] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit, solid: 1 });
  { const e = R.J('forearm_n'), h = R.J('hand_n'), a = U.ang(e, h); HU.palm6(C, h, a - 10, 1.36, { side: 1 }); require('../parts_hxr').wraps(C, h, a, 19); }
  // torn petals and spores between palm and bloom
  const r = PV.rng11(12); for (let i = 0; i < 6; i++) { const p = [650 + r() * 60, 268 + i * 34 + r() * 14], a = r() * 360, k = 11 + r() * 9, Q = (x, y) => { const t = a * U.D2; return [p[0] + (x * Math.cos(t) - y * Math.sin(t)) * k, p[1] + (x * Math.sin(t) + y * Math.cos(t)) * k]; }; C.raw(`<path d="${smooth([Q(-1, 0), Q(-0.2, -0.5), Q(1, -0.1), Q(0.1, 0.45)], true, 0.8)}" fill="#3a2050" stroke="#0a050e" stroke-width="2.6"/>`); X.line && 0; C.raw(`<path d="M${Q(-0.7, -0.05).map(f)}L${Q(0.7, -0.1).map(f)}" stroke="#c8a0f0" stroke-width="1.6" opacity="0.8"/>`); }
  for (let i = 0; i < 22; i++) { const p = [628 + r() * 120, 240 + r() * 230], z = 2 + r() * 3; PV.halo(C, p, z * 4, 0.4, '#a0f060'); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(z)}" fill="#c8f48c"/>`); }
  return C.svg();
};
