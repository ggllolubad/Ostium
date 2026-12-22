'use strict';
// Unheeded Warning. Chain: the Augur cast her bones on the floor and warned it -> she has turned her back and walks
// away -> the foe came on over the bones anyway and swung -> its own great swing came round and down into its own
// thigh: its cleaver is bitten into its leg, the foe doubled over it, bleeding (deal half the damage the foes mean to
// deal this round: its own blow, turned on itself).
// Anchor: the foe's own drawing. Its arm is given (hy.foe F, local) so the fist sits just off the front of its thigh;
// the cleaver is drawn from that fist along the forearm's line (the stock cleaver's size, scaled by the foe's s) and
// its far part is hidden by the thigh drawn again over it (the foe's own outline as a clip), so the steel goes IN at
// the outline. The wound and its blood start where the blade's edges cross the outline (measured). The swing's wake
// runs along the arc the fist travelled round the shoulder, from overhead down to the fist.
// Layers: floor -> the cast bones on the floor -> the Augur, mirrored (facing away), at the left -> the foe -> its
// cleaver -> the foe's body again over the blade's buried part (clip) -> the wound, blood -> the swing's wake.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_unheeded_warning';
  const C = hy.card(id, { land: [640, 240] }); P.inkDefs(C);
  const FL = O.flags(C, 360, { vp: [560, -300], lp: [600, 560], lr: 600, col: '#665e56', lop: 0.42 });
  // the bones she cast, lying on the flags between them
  for (const [x, y, a, k] of [[470, 560, 20, 1.25], [520, 582, -40, 1.15], [430, 590, 80, 1.2], [560, 548, 130, 1.05]]) { P.ground(C, x, 26, y + 8, 0.45); O.knuckle(C, [x, y], a, k); }
  // the Augur at the left, turned away (mirrored: facing left), head bowed, both arms at rest
  const o = { cls: 'oracle_augur', at: [210, 470], scale: 1.12, mirror: true, hide: ['hourglass', 'staff'] };   // the crow-wife's staff (2026-12-17 look) is not in this card's chain
  const Ra = O.hero(C, { torso: -4, head: 16, upperarm_n: 60, forearm_n: 82, upperarm_f: 38, forearm_f: 10 }, o);
  P.ground(C, 210, 130, 604, 0.5); Ra.put();
  // the foe, doubled over its own blow; its near arm down across its front, fist just off its thigh
  const at = [770, 604], h = 520, s = h / 600, F = [[-262, -340], [-182, -290]];
  const Fm = hy.foe(C, 'doubled', { at, h, F, weapon: 'none', measure: true });
  hy.foe(C, 'doubled', { at, h, F, weapon: 'none', hand: 'grip' });
  P.ground(C, at[0], 120, at[1], 0.5);
  // the cleaver from the fist along the forearm's line, into the thigh
  const u = O.norm([Fm.hand[0] - Fm.elbow[0], Fm.hand[1] - Fm.elbow[1]]), n = [u[1], -u[0]], w = Fm.hand, P2 = (a, b) => [w[0] + (u[0] * a + n[0] * b) * s, w[1] + (u[1] * a + n[1] * b) * s];
  const blade = [P2(0, -22), P2(118, -24), P2(124, 22), P2(0, 20)];
  O.litG(C, () => {
    C.raw(`<path d="${O.D(blade, true)}" fill="${C.lin('#d8dce4', '#3a3c44', 90)}" stroke="#0e0a0c" stroke-width="2.4" stroke-linejoin="round"/>`);
    C.raw(`<path d="${O.D([P2(8, -18), P2(116, -20)])}" stroke="#f4f6fa" stroke-width="2" opacity="0.8"/><path d="${O.D([P2(8, 14), P2(120, 16)])}" stroke="#20222a" stroke-width="3" opacity="0.6"/>`);
    // the haft out the back of the fist
    C.raw(`<path d="${O.D([P2(-46, -7), P2(0, -7), P2(0, 7), P2(-46, 7)], true)}" fill="#5a3e22" stroke="#120a06" stroke-width="2.2"/>`); });
  if (Fm.cloak) hy.regrip(C, P2(-14, 0), u);   // the fist closed over the haft
  // the thigh again over the buried part: the foe's own outline as the clip
  { const cid = 'fo' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(Fm.outline, true, 0.75)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><path d="${O.D(blade.map(q => q), true)}" fill="${O.foeFill(C)}" stroke="${O.foeFill(C)}" stroke-width="4"/></g>`);
    const cb = 'bl' + C.id_(); C.def(`<clipPath id="${cb}"><path d="${O.D(blade, true)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cb})"><path d="${smooth(Fm.outline, true, 0.75)}" fill="none" stroke="${C.pal[3]}" stroke-width="5" stroke-opacity="0.6"/></g>`); }
  // where the blade goes in: find the outline crossing along the blade's middle line
  let cut = null; { const pg = O.foePoly(Fm); for (let t = 0; t <= 124; t += 2) { const q = P2(t, 0); if (O.inside(q, pg)) { cut = q; break; } } }
  if (cut) {
    // the wound's lips either side of the steel, blood welling and running down the leg's front
    const a = [cut[0] + n[0] * 22 * s, cut[1] + n[1] * 22 * s], b = [cut[0] - n[0] * 24 * s, cut[1] - n[1] * 24 * s];
    C.raw(`<path d="${O.D([a, cut, b])}" fill="none" stroke="#6a0a06" stroke-width="6" stroke-linecap="round"/><path d="${O.D([a, cut, b])}" fill="none" stroke="#d0503a" stroke-width="1.6" opacity="0.8"/>`);
    P.blood(C, [b[0] - 2, b[1] + 2], 9, { runs: 2, run: 54, fleck: 2 });
    O.bloodRun(C, [[a[0] - 2, a[1] + 4], [a[0] - 6, a[1] + 30], [a[0] - 8, a[1] + 66]], 6, 3);
    O.pool(C, [cut[0] - 40, at[1] - 4], 46, 9);
  }
  // the swing: the fist's arc round the shoulder, from overhead down to where it is now
  { const sh = Fm.elbow && hy.foe(C, 'doubled', { at, h, F: [[-60, -560], [-40, -620]], weapon: 'none', measure: true }).elbow, piv = [at[0] - 30 * s, at[1] - 440 * s], r0 = Math.hypot(w[0] - piv[0], w[1] - piv[1]), a1 = Math.atan2(w[1] - piv[1], w[0] - piv[0]), trk = [];
    for (let k = 0; k <= 12; k++) { const a = a1 + (k / 12) * 1.75; trk.push([piv[0] + Math.cos(a) * r0 * (1 + 0.15 * k / 12), piv[1] + Math.sin(a) * r0 * (1 + 0.15 * k / 12)]); }
    O.wake(C, trk, 34, '#c8ccd8', { lines: 3, op: 0.5, lite: '#f4f6ff' }); }
  if (Fm.cloak) hy.regrip(C, P2(-14, 0), u);   // and again over the end of the swing's streak
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_uw.txt', JSON.stringify({ hand: Fm.hand, elbow: Fm.elbow, head: Fm.head, cut, ra: Ra.bbox('head') }));
  C._R = Ra; return C.svg();
};
