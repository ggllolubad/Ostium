'use strict';
// Festering Wound (SA, 2026-12-22). The infirmary by a grey morning. The Bulwark's bare forearm lies on the scrubbed table, its outer side up, his great helm set down behind it -> what is under the linen has soaked through: a wet yellow-green stain with a dark heart, and the sickness has crept out past the last turn into the skin in dark forking veins -> it runs from the lowest turn and drips on the boards; flies have come. Wenna's basin, shears and fresh linen stand by.
// Close. Anchor: limbOf's axis. Layers: ward -> table -> basin, shears -> arm's shadow, arm -> sick skin -> hand -> linen -> stain, runs -> flies.
const K = require('../r2kit'), B5 = require('../parts_bm5'), G = require('../parts_sh1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('festering', { land: [690, 350] }), r = G.rng(8); G.ward(C); G.scrubTable(C, 214, { L: [380, 300] });
  G.tableBasin(C, [214, 226], 104); G.scissors(C, [560, 244], 172, 0.92); B5.linenRoll(C, [396, 244], 12, 0.9);
  G.shade(C, 820, 250, 120, 18, 0.75); { const h = require('../parts_bw').him(C, { torso: 0, head: 0 }, { at: [896, 545], scale: 1.42, mirror: true, lit: { dx: 5, dy: 4, rim: '#fff0cc' } }, {}); G.halo(C, 0.2, () => h.only(['head'], true)); C.raw('<ellipse cx="792" cy="141" rx="14" ry="8" fill="#060505"/>'); }
  const L = G.limbOf([[1170, 262], [960, 322], [720, 372], [500, 402], [340, 410]], [112, 116, 104, 78, 56]), P = L.P;
  C.raw(`<path d="${smooth([P(0, 0.7), P(0.3, 1.18), P(0.6, 1.22), P(1, 1.3), [120, 510], [110, 470], P(1, 0), P(0.3, 0)], true, 0.7)}" fill="#0a0604" opacity="0.62" ${G.blur(C, 9)}/>`);
  G.limbSkin(C, L, { hair: 90, t1: 0.96, seed: 6 });
  // the hand, slack on the boards, laid over the wrist's end
  G.slackHand(C, [352, 409], 176, 1.2, { flip: -1, w0: 47 }); G.path(C, smooth([[430, 364], [380, 360], [345, 378], [345, 440], [380, 464], [430, 458]], true, 0.6), '#c69a78', `opacity="0.8" ${G.blur(C, 8)}`);
  // sick skin past the last turn: a flush, then dark veins forking toward the elbow
  G.clip(C, L.d, () => { G.group(C, 'style="mix-blend-mode:multiply"', () => { C.raw(`<ellipse cx="${P(0.36)[0]}" cy="${P(0.36)[1]}" rx="150" ry="112" fill="#c48a5c" opacity="0.75" ${G.blur(C, 22)}/><ellipse cx="${P(0.42)[0]}" cy="${P(0.42)[1]}" rx="104" ry="104" fill="#aeb060" opacity="0.8" ${G.blur(C, 16)}/>`); });
    const vein = (t, o, dt, w, n) => { const q = [P(t, o)]; let a = t, b = o; for (let i = 0; i < 4; i++) { a -= dt * (0.7 + r() * 0.5); b += (r() - 0.5) * 0.3; q.push(P(a, b)); if (n && i > 0 && r() < 0.8) vein(a, b, dt * 0.55, w * 0.55, n - 1); } G.line(C, q, w * 2.2, '#5c6a2c', 0.4, 0.9, G.blur(C, 3)); G.line(C, q, w, '#3c3a20', 0.8); }; for (const o of [-0.62, -0.25, 0.1, 0.48]) vein(0.47, o, 0.055, 4.6, 2); });
  // the arming sleeve shoved up over the elbow
  { const q = [P(0.0, -1.3), P(0.12, -1.2), P(0.155, -0.7), P(0.165, 0), P(0.15, 0.7), P(0.11, 1.22), P(0, 1.35), [1190, 420], [1190, 120]]; G.body(C, smooth(q, true, 0.5), { col: '#5c4c3c', dark: '#120c08', lite: '#e8d0a0', w: 5, r: 22, sh: [6, 16], inside: () => { for (let i = 0; i < 4; i++) G.line(C, [-1.2, -0.5, 0.2, 0.9, 1.3].map(o => P(0.02 + i * 0.035 + 0.01 * Math.sin(o * 4), o)), 5, '#1c130c', 0.7); for (let i = 0; i < 3; i++) G.line(C, [-1.1, -0.4, 0.3].map(o => P(0.036 + i * 0.035 + 0.01 * Math.sin(o * 4), o)), 2.6, '#dcc090', 0.45); } }); }
  const B = G.linenTurns(C, L, 0.88, 0.45, 6, { seed: 5 });
  G.pusStain(C, B.d, P(0.6, -0.02), 150, { a: 170, sq: 0.72, seed: 6 }); G.pusStain(C, B.d, P(0.485, 0.2), 62, { a: 170, sq: 1.1, seed: 3 });
  // the turns have parted over it: a ragged opening, frayed all round, the sore lying open under it
  G.openWrap(C, L, 0.6, -0.08, 0.085, 0.5, { seed: 5 });
  // it runs off the underside and drips
  G.wetSpot(C, P(0.6, 1)[0] + 2, P(0.6, 1)[1] + 98, 54, { seed: 2 });
  for (const [t, o, l, w, dx, sd] of [[0.605, 0.5, 118, 8, 3, 2], [0.545, 0.62, 66, 5.4, -3, 5], [0.665, 0.66, 60, 4.4, 2, 8], [0.63, 0.74, 40, 3.4, -1, 9]]) G.seep(C, P(t, o), l, w, { dx, seed: sd });
  G.clearDrop(C, [P(0.6, 1)[0] + 4, P(0.6, 1)[1] + 74], 6, { col: '#b0ae4c', rim: '#4a4a18' });
  G.fly(C, P(0.715, -0.45), 24, 1.5); G.fly(C, P(0.5, -0.45), 150, 1.35); G.fly(C, [452, 306], -30, 1.3, 1);
  return C.svg(); };
