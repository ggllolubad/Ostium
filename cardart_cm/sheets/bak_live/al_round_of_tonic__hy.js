'use strict';
// Wassail Bowl (al_round_of_tonic). Chain: the alchemist, at the right and facing left, has carried the steaming
// pewter wassail bowl to the bulwark and holds it out by one handle -> the bulwark takes the other handle -> the bowl
// hangs level between their two fists, hot spiced ale steaming off it, a roasted apple bobbing in it: it goes on down
// the line, every hero a mouthful (Every hero gains 2 Block; Dosed: every hero sheds 3 stress).
// Anchors: the bowl is the anchor: placed between the figures at waist height; its two handles' grips are the middles
// of the handles' traced outer bars (trace/al__al_round_of_tonic, lines h0 and h1), mapped through the bowl's pin; the
// bulwark's near fist is solved onto the left grip and the alchemist's (mirrored) near fist onto the right grip; the
// ale's surface is the traced liquid ellipse (it is repainted there: the cut-out's row of spice dots is covered).
// Layers: the bulwark -> the alchemist -> the bowl -> the ale, apple, steam -> both
// near fists over the handles.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_round_of_tonic', { land: [560, 260] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const tr = require('/home/claude/cardart_cm/trace/al__al_round_of_tonic.json');
  const mid = L => L[Math.floor(L.length / 2)];
  const gL = mid(tr.lines.h0), gR = mid(tr.lines.h1), liq = tr.regions.liquid;
  // the bowl, level, between them
  const s = 0.19, bc = [560, 352], ipC = [705, 300], at = q => P.pinAt(ipC, bc, 0, s, q, false), GL = at(gL), GR = at(gR);
  // the bulwark at the left, facing right; door and mace put down, his far arm hidden (it does not exist without the door)
  const bopt0 = { cls: 'bulwark', scale: 0.84, hide: ['door', 'mace', 'bedroll', 'upperarm_f', 'forearm_f', 'hand_f'] }, bbase = { torso: 2, head: 4 };
  const B0 = A.hero(C, bbase, Object.assign({ at: [350, 400] }, bopt0)), blow = Math.max(B0.J('foot_n')[1], B0.J('foot_f')[1]) + 12;
  const bopt = Object.assign({ at: [350, 400 + floorY - blow] }, bopt0);
  const bn = A.reach(C, bbase, 'n', GL, bopt, { ua: [-180, 180, 5], fa: [-160, 160, 5] });
  const B = A.hero(C, bn.pose, bopt), bf = B.fist('n');
  // the alchemist at the right, facing left, his near arm forward and low on the right handle, his far arm hidden
  const sc = 0.92, base = { torso: 12, head: 6 }, o0 = { scale: sc, hide: ['flask'], mirror: true, hand: 'hand_n' };
  const A0 = A.hero(C, base, Object.assign({ at: [760, 400] }, o0)), low = Math.max(A0.J('foot_n')[1], A0.J('foot_f')[1]) + 12 * sc;
  const o = Object.assign({ at: [760, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis');
  const af = A.reach(C, base, 'f', [hip[0] - 10, hip[1] + 90], Object.assign({ bend: [0, 160] }, o), { ua: [-180, 180, 8], fa: [-160, 160, 8] });
  const an = A.reach(C, af.pose, 'n', GR, Object.assign({ bend: [0, 170] }, o), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, an.pose, o), nf = R.fist('n');
  P.ground(C, 350, 220, floorY + 4, 0.45); P.ground(C, 760, 200, floorY + 4, 0.45);
  B.put();
  R.put();
  A.pin(C, 'al_round_of_tonic', ipC, bc, 0, s);
  // the ale: repainted in the traced surface: dark red-brown, lit toward the far rim, a roasted apple bobbing, a few
  // flecks of spice drifting (each its own size and place), a ripple
  { const sf = liq.map(at), cid = 'wl' + C.id_(), xs = sf.map(q => q[0]), ys = sf.map(q => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, rx = (Math.max(...xs) - Math.min(...xs)) / 2, ry = (Math.max(...ys) - Math.min(...ys)) / 2;
    C.def(`<clipPath id="${cid}"><path d="${A.DL(sf, true)}"/></clipPath>`);
    C.raw(`<path d="${A.DL(sf, true)}" fill="#6a2a12"/><g clip-path="url(#${cid})"><ellipse cx="${f(cx)}" cy="${f(cy - ry * 0.5)}" rx="${f(rx)}" ry="${f(ry * 0.7)}" fill="#a85a2a" opacity="0.6"/><ellipse cx="${f(cx)}" cy="${f(cy + ry * 0.8)}" rx="${f(rx * 1.1)}" ry="${f(ry * 0.5)}" fill="#2a0c04" opacity="0.6"/>`);
    C.raw(`<path d="M${f(cx - rx * 0.6)},${f(cy - ry * 0.2)}Q${f(cx)},${f(cy - ry * 0.55)} ${f(cx + rx * 0.5)},${f(cy - ry * 0.25)}" stroke="#e8b080" stroke-width="1.6" fill="none" opacity="0.6"/>`);
    for (let i = 0; i < 6; i++) C.raw(`<ellipse cx="${f(cx - rx * 0.7 + r() * rx * 1.4)}" cy="${f(cy - ry * 0.3 + r() * ry * 0.9)}" rx="${f(1 + r() * 1.6)}" ry="${f(0.6 + r() * 0.8)}" fill="#3a1a08"/>`);
    C.raw('</g>');
    // the apple: a roasted crab apple, wrinkled skin, half sunk, its stalk up
    const ap = [cx + rx * 0.3, cy + 2], ar = ry * 1.15;
    C.raw(`<path d="M${f(ap[0] - ar * 1.1)},${f(ap[1] + 2)}Q${f(ap[0] - ar * 1.15)},${f(ap[1] - ar * 1.2)} ${f(ap[0])},${f(ap[1] - ar * 1.1)}Q${f(ap[0] + ar * 1.15)},${f(ap[1] - ar * 1.2)} ${f(ap[0] + ar * 1.1)},${f(ap[1] + 2)}Z" fill="#8a3a1a" stroke="${INK}" stroke-width="1.6"/><path d="M${f(ap[0] - ar * 0.6)},${f(ap[1] - ar * 0.7)}q${f(ar * 0.3)},${f(-ar * 0.2)} ${f(ar * 0.5)},0" stroke="#e8a070" stroke-width="1.4" fill="none"/><path d="M${f(ap[0] + 1)},${f(ap[1] - ar * 1.05)}l${f(2)},${f(-ar * 0.45)}" stroke="#3a2010" stroke-width="1.6"/>`);
    C.raw(`<path d="M${f(ap[0] - ar * 1.5)},${f(ap[1] + 3)}Q${f(ap[0])},${f(ap[1] + 7)} ${f(ap[0] + ar * 1.5)},${f(ap[1] + 3)}" stroke="#d89060" stroke-width="1.2" fill="none" opacity="0.7"/>`);
    // steam off the hot ale: a few soft rising curls, short
    P.puffs(C, [cx - rx * 0.25, cy - 4], 130, { n: 6, w: 40, op: 0.6, drift: 0.25 }); }
  B.over(['hand_n']);
  R.over(['hand_n']);
  require('fs').appendFileSync(dbg, `wassail bn ${bn.d.toFixed(1)} an ${an.d.toFixed(1)} af ${af.d.toFixed(1)} GL ${GL.map(Math.round)} GR ${GR.map(Math.round)} bf ${bf.map(Math.round)} nf ${nf.map(Math.round)} head ${R.bbox('head').map(Math.round)} bhead ${B.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
