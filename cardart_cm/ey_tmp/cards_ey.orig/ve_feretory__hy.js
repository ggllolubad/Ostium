'use strict';
// Feretory (exhaust set, Vessel). Chain: what has burnt is kept as a relic: its ash lies in a small gold feretory on
// the altar stone -> the Vessel, standing behind the stone with her near hand braced on it, lifts the near end of the
// casket's lid with her far hand -> a cinder still lives in the ash, and its light and a thread of smoke rise out of
// the open casket onto the wrist above it, where one band brightens (holds stacks, more with the exhausted pile).
// Gold: the feretory only.
// Anchor: the casket's own pixels (trace/ve_bear_it: the eave line between roof and box). The box stands level on the
// slab; the lid is the same cut-out's roof turned up about the eave's far corner; her far hand is solved to the lid's
// raised corner, her near hand to the slab's top face. Layers: her -> the slab (hides her below the waist) -> her near
// hand on the stone -> the open casket's inside (the lid's hollow, the ash, the cinder) -> the box -> the lid -> her
// far hand over the lid's corner -> the smoke, the lit band.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_feretory', { land: [650, 300] }); P.inkDefs(C); Y.defs(C);
  const id = 've_bear_it', M = Y.META[id], Lc = [0, 550], Rc = [994, 356], tilt = Math.atan2(Rc[1] - Lc[1], Rc[0] - Lc[0]) * 180 / Math.PI;   // the eave, measured (mirrored: the same turn levels it)
  const yFar = 462, yNear = 548, s = 0.27, open = 27, ip = [175, 1062];   // ip: the bottom of a foot, which stands on the slab
  const cp = [880, 520], at = q => P.pinAt(ip, cp, tilt, s, q, true), H = at([22, 548]), E1 = at([975, 361]);
  const lidAt = q => P.pinAt([22, 548], H, tilt + open, s, q, true), E2 = lidAt([975, 361]), grip = lidAt([940, 352]);
  // her: frontal, close, behind the slab
  const cd = -1;   // the fingers curl toward the casket, under the lid's corner
  const hands = { f: { view: 'back', sq: 0.62, curls: [0.8, 0.85, 0.9, 0.95], spread: 0, thumb: [0.2, 0.5], cdir: cd }, n: { view: 'back', sq: 0.84, curls: [0.14, 0.16, 0.18, 0.22], spread: 0.05, thumb: [-0.7, 0.3] } };
  const o = { at: [440, 500], scale: 1.45, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands };
  const bf = Y.reachAim({ torso: 2, head: 10 }, o, 'f', E2, 118, { uv: [0.6, 0.12 * cd], sh: [-128, -90], el: [-150, 150] });
  const bn = Y.reachAim(bf.pose, o, 'n', [452, (yFar + yNear) / 2 + 4], 22, { uv: [0.3, 0], sh: [-60, 60], el: [-150, 150] });
  const pose = bn.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dn: bn.d, tilt }));
  const R = Y.draw(C, pose, o);
  S.slab(C, 120, 1010, yFar, yNear, { col: '#7d786e' });
  Y.draw(C, pose, o, { only: ['forearm_n', 'hand_n'] });
  C.raw(`<ellipse cx="${f(at([560, 1040])[0])}" cy="${f(cp[1] + 2)}" rx="150" ry="13" fill="#000" opacity="0.4" filter="url(#eyb6)"/>`);
  // the inside: the lid's hollow seen through the opening, lit from below by the cinder; the ash heaped in the box
  const wedge = [H, E1, E2];
  C.raw(`<path d="${Y.D(wedge, true)}" fill="#2a1b0c" stroke="#140a06" stroke-width="3" stroke-linejoin="round"/>`);
  const cid = 'fe' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Y.D(wedge, true)}"/></clipPath>`);
  const cin = [Y.lerp(E1, H, 0.36)[0], E1[1] - 19];
  C.raw(`<g clip-path="url(#${cid})"><circle cx="${f(cin[0])}" cy="${f(cin[1])}" r="80" fill="${S.EMBER_HOT}" opacity="0.55" filter="url(#eyb14)"/>`);
  Y.ashHeap(C, [E1[0] + 6, E1[1] + 4], [H[0] - 30, H[1] + 4], 30);
  for (const [t, dy, rr, c2] of [[0.2, -7, 3.2, '#3a342e'], [0.52, -13, 4, '#6a655e'], [0.72, -9, 3, '#3a342e']]) { const q = Y.lerp(E1, H, t); C.raw(`<path d="${Y.D(require('../../card_kit').blob(C.r, [q[0], q[1] + dy], rr, 6, 0.5, 0.8), true)}" fill="${c2}" stroke="#1a1410" stroke-width="1.1"/>`); }
  C.raw('</g>');
  S.ember(C, cin, 8.5, { glow: true });
  Y.draw(C, pose, o, { only: ['hand_f'] });
  Y.lit(C, () => { Y.pinPart(C, id, ip, cp, tilt, s, [[-40, 558], [1060, 343], [1060, 1100], [-40, 1100]], { flip: true }); Y.pinPart(C, id, [22, 548], H, tilt + open, s, [[-40, 558], [1060, 343], [1060, -40], [-40, -40]], { flip: true }); });
  // the cinder's smoke: up under the lid's hollow, out at its raised end and on up past her wrist; its light on her
  // hand; the band above it brightens
  C.raw(`<g clip-path="url(#${cid})">`); S.smoke(C, [[cin[0], cin[1] - 8], [cin[0] - 16, cin[1] - 40], Y.lerp(E2, cin, 0.3)], 9, { op: 0.5 }); C.raw('</g>');
  const W = R.J('hand_f'), El = R.J('forearm_f');
  S.smoke(C, [[E2[0] + 6, E2[1] + 12], [E2[0] - 22, E2[1] - 26], [W[0] - 26, W[1] - 30], [El[0] - 34, El[1] - 10], [El[0] - 20, El[1] - 70]], 13, { op: 0.62 });
  C.glow(E2[0] + 4, E2[1] + 4, 70, '#ffa040', 0.5);
  Y.band(C, R, 'f', 'water');
  if (DBG) for (const q of [H, E1, E2, grip, R.Hd('f', [0.6, 0.1 * cd]), R.Hd('n', [0.3, 0])]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
