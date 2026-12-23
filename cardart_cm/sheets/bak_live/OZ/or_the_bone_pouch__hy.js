'use strict';
// Bone Pouch (or_the_bone_pouch; OT, 2026-12-23). A campaign tent at night. The Augur has untied her big worn pouch and upends it over a drumhead, one hand on its bottom, the other round its neck -> small carved knucklebones tumble out of its open mouth and hang for a moment in the lamplight -> the Bulwark and the Duelist lean in to see how they fall.
// Anchor: the pouch's mouth over the drum. Layers: tent, lamp -> Bulwark, Duelist -> drum -> her far arm -> her -> pouch -> bones -> near hand round the neck.
const { K, A, PV, Q, W, U, O, hy, f, INK, SOFT, body, PL, S, line, shade, clip, rng } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_the_bone_pouch', { land: [600, 260] }), lit = '#ffd8a0', x = 648; O.tent(C, { L: [860, 60] });
  const Bu = W.him(C, { torso: 14, head: 12 }, { at: [92, 424], scale: 1.0, hide: ['bedroll'], feet: { n: [140, 612], f: [28, 610] } }, { n: { to: [214, 452], open: true, curl: 0.4, bend: 1, len: 1.2 }, f: { to: [172, 470], grip: 40 } }); Bu.draw();
  const Du = U.fit(C, 'duelist', { torso: 20, head: 10, cape: -6 }, { at: [1010, 420], scale: 1.08, mirror: true, hide: ['rapier', 'dagger'] }, { n: [884, 428], f: [952, 470] }); K.lit(C, () => Du.draw(), { dx: -5, dy: 4, rim: lit, solid: 1 });
  O.fieldDrum(C, [x + 14, 524], 158); PV.halo(C, [x + 10, 420], 220, 0.45, lit);
  // the pouch, bottom up: a full soft bag, gathered at the neck by her hand, the mouth open below in a ruffled ring, its cord loose
  const M = [x, 318], pouch = () => { const LE = { col: '#8c5834', dark: '#26120a', lite: '#ffd0a0', w: 6, r: 18, sh: [10, 6] };
    C.raw(`<path d="${S([[x - 50, 312], [x - 24, 300], [x + 24, 300], [x + 50, 312], [x + 26, 326], [x - 26, 326]])}" fill="#1c0c06" stroke="${INK}" stroke-width="5"/>`);
    body(C, S([[x - 20, 66], [x - 62, 88], [x - 92, 140], [x - 86, 196], [x - 54, 234], [x - 27, 254], [x - 30, 276], [x - 46, 298], [x - 52, 313], [x - 30, 307], [x - 10, 314], [x + 12, 307], [x + 34, 313], [x + 52, 311], [x + 44, 296], [x + 29, 274], [x + 27, 254], [x + 56, 232], [x + 86, 192], [x + 90, 136], [x + 60, 86], [x + 18, 66]], 0.75), Object.assign({}, LE, { inside: () => { for (const [a, b, c] of [[-34, -46, -14], [-12, -14, -5], [14, 18, 6], [36, 48, 15]]) line(C, [[x + a * 0.7, 98], [x + b, 170], [x + c, 256]], 4, '#4c2814', 0.6); for (const [a, b] of [[-14, -34], [-4, -10], [6, 14], [15, 36]]) line(C, [[x + a, 258], [x + b, 308]], 3.4, '#4c2814', 0.7); line(C, [[x - 66, 120], [x - 74, 160], [x - 62, 196]], 7, '#ffd8a8', 0.35); C.raw(`<path d="M${x + 18},128L${x + 54},122L${x + 58},158L${x + 22},162Z" fill="#a87048" stroke="#3c1e0e" stroke-width="3" stroke-dasharray="8 5"/>`); } })); };
  const cord = () => { for (const q of [[[x + 26, 262], [x + 60, 280], [x + 74, 330], [x + 66, 372]], [[x + 26, 266], [x + 50, 300], [x + 52, 344], [x + 88, 388]]]) { line(C, q, 9, INK); line(C, q, 5, '#d8b880'); } };
  const lt = { dx: 5, dy: 4, rim: lit }, R = Q.seer(C, { cls: 'oracle_augur', at: [392, 470], scale: 1.3, torso: 10, head: 14, lit: lt }, { n: { to: [x - 4, 262], hand: 'fist', abs: 2, dir: [-0.1, 1] }, f: { to: [x - 16, 92], hand: 'flat', abs: 14, e: [544, 178] } });
  R.draw({ back: () => { pouch(); cord(); } });
  // the bones: small, each turned its own way, falling with short trails; some already on the drum
  const r = rng(7); for (const [a, b, l] of [[x - 14, 344, 26], [x + 22, 362, 30], [x - 40, 384, 26], [x + 4, 404, 28], [x + 48, 420, 28], [x - 62, 436, 26], [x - 22, 452, 27], [x + 28, 470, 27], [x + 84, 466, 26], [x - 90, 484, 26]]) { C.raw(`<path d="M${a - 5},${b - 20}v-22M${a + 6},${b - 22}v-14" stroke="#fff0cc" stroke-width="2.4" opacity="0.45" stroke-linecap="round"/>`); Q.bone3(C, [a, b], l * 1.35, [r() * 360, r() * 360, r() * 360], { ink: 4, seed: Math.round(a) }); }
  for (const [a, b] of [[x - 74, 528], [x + 10, 536], [x + 98, 524], [x - 26, 516], [x + 58, 544]]) { shade(C, a + 2, b + 12, 22, 5, 0.5); Q.bone3(C, [a, b], 37, [r() * 360, r() * 360, r() * 360], { ink: 4, seed: Math.round(b) }); } void M;
  return C.svg();
};
