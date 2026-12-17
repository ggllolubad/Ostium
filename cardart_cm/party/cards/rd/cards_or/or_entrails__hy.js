'use strict';
// Entrails (third attempt). Chain: the Oracle's blow has killed the foe: it lies fallen on the flagstones beside a stone
// basin, opened at the flank, its blood run down to the floor and dragged in a smear up over the basin's rim -> what
// came out of it lies in the basin, in the blood: two fat loops of gut, one over the other -> the Oracle kneels at the
// basin and lifts the near loop out of the blood over her fingers to read it (Deal 5; if it kills, 2 Omen).
// Anchor: the basin (trace/or__or_entrails.json: the library basin mirrored about its widest row's centre so its draped
// cloth is gone; its silhouette top chain, its under edge, the liquid's fitted ellipse). The basin stands on the floor
// line at its lowest under-edge point. The foe is placed from the basin: it lies at the depth of the basin's right end
// (its floor row is the basin's under edge there), feet toward the basin. The wound is a point inside its drawn outline;
// its blood runs from the wound to its own lower outline, pools on the floor and is smeared from the pool to the rim's
// right end (the traced silhouette's rightmost point). The gut lies inside the liquid's ellipse (its loops placed in
// the ellipse's own (u, v) frame) and goes under the blood at its ends (clipped at the surface); her near fist is solved
// to stand over the near loop, and the loop's lifted part passes over the top of her fist.
// Kneeling: the rig's skirt swung forward from the hips, cut at the floor line; robe dropping behind her to her heels.
// Layers: floor -> foe's shadow and pool -> foe -> wound -> the gut stub out of it (end under the pool's blood) -> the
// wound's upper lip -> the Oracle (kneeling) -> basin -> blood in the bowl -> far loop (sunk, wet shadow under it) -> her
// near arm again (it reaches over the rim) -> the near loop over her fist -> the blood's lips where the gut goes in.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_entrails', { land: [720, 220] }); P.inkDefs(C);
  const id = 'or_entrails', F = O.feats(id), GUT = { col: '#6e4046', dark: '#2c1216', mid: '#94646a', lite: '#fbe6e4' };
  O.flags(C, 300, { vp: [560, -260], lp: [560, 470], lr: 560, col: '#6e6456', lop: 0.5 });
  // the basin on the floor: its lowest under-edge point on the floor line
  const un = F.lines.under, bot = un.reduce((m, q) => (q[1] > m[1] ? q : m)), sc = 0.35, H = O.place(id, bot, [410, 606], 0, sc);
  const liq = O.tracedAt(id, 'ell', H), topC = O.tracedAt(id, 'top', H), sil = O.tracedAt(id, 'under', H);
  const lc = O.cen(liq), lx = liq.map(q => q[0]), ly = liq.map(q => q[1]), LW = Math.max(...lx) - Math.min(...lx), LH = Math.max(...ly) - Math.min(...ly);
  const L = (u, v) => [lc[0] + LW * u, lc[1] + LH * v];
  const rEnd = topC.concat(sil).reduce((m, q) => (q[0] > m[0] ? q : m)), floorR = sil.reduce((m, q) => (q[0] > m[0] ? q : m));
  // the fallen foe, hood to the right (eyes showing), feet toward the basin, lying at the depth of the basin's right end
  const fh = 400, k = fh / 400, fy = floorR[1] - 4, fat = [rEnd[0] - 40 + 204 * k, fy];
  P.ground(C, fat[0], 250, fy + 2, 0.55);
  const Fo = hy.foe(C, 'fallen', { at: fat, h: fh, flip: true }), poly = O.foePoly(Fo);
  // the wound: low on its flank between its feet and its chest; its blood runs down to its lower outline and pools
  const wx = fat[0] - 64 * k, ysW = O.crossX(poly, wx), low = ysW[ysW.length - 1], top = ysW[0], wd = [wx, top + (low - top) * 0.55];
  const pc = [wx - 50, fy + 12];
  O.pool(C, [pc[0] + 10, pc[1]], 76, 11);
  const sub0 = (e, w) => `M${f(e[0] - w)},${f(e[1])}A${f(w)},${f(w * 0.36)} 0 0 0 ${f(e[0] + w)},${f(e[1])}L${f(e[0] + w)},${f(e[1] + 300)}L${f(e[0] - w)},${f(e[1] + 300)}Z`;
  const W2 = 30, gash = [[-W2, 3], [-W2 * 0.7, -6], [-W2 * 0.35, -11], [0, -12], [W2 * 0.4, -10], [W2 * 0.75, -5], [W2, 0], [W2 * 0.7, 9], [W2 * 0.3, 14], [-W2 * 0.1, 15], [-W2 * 0.5, 12], [-W2 * 0.85, 8]].map(q => [wd[0] + q[0] + (C.r() - 0.5) * 3, wd[1] + q[1] + (C.r() - 0.5) * 3]);
  C.raw(`<path d="${CK.pathD(gash, true)}" fill="#1a0204"/><path d="${CK.pathD(gash.slice(1, 6).map(q => [q[0], q[1] + 3]))}" fill="none" stroke="#4a0c0c" stroke-width="5" stroke-linecap="round" opacity="0.8" filter="url(#soft)"/>`);
  // what is left of it outside the basin: the same gut out of the wound, sagging down its flank to the floor and lying
  // along the floor toward the basin, its end under the pool's blood
  const stub = [[wd[0] + 6, wd[1] - 8], [wd[0] - 4, wd[1] + 10], [wd[0] - 28, (wd[1] + low) / 2 + 12], [pc[0] + 2, pc[1] - 2], [pc[0] - 24, pc[1] + 3], [pc[0] - 30, pc[1] + 40]];
  const sk = 'st' + C.id_(); C.def(`<clipPath id="${sk}"><path d="M-10,-10L1130,-10L1130,640L-10,640Z ${sub0([pc[0] - 26, pc[1] + 4], 9)}" clip-rule="evenodd"/></clipPath>`);
  C.raw(`<g clip-path="url(#${sk})">`); O.coil(C, stub, 11); C.raw('</g>');
  // the wound's upper lip: the foe's own dark body over the gut where it comes out (so no end of it shows), a raw
  // dark-red edge along it; the gut hangs out over the lower lip
  const lipP = gash.slice(0, 7), flap = lipP.map(q => [q[0], q[1] - 3]).concat(lipP.slice().reverse().map(q => [q[0], q[1] + 11]));
  C.raw(`<path d="${CK.pathD(flap, true)}" fill="${O.foeFill(C)}"/><path d="${CK.pathD(lipP.slice(1, -1).map(q => [q[0], q[1] + 11]))}" fill="none" stroke="#5a1210" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`);
  C.raw(`<path d="M${f(pc[0] - 46)},${f(pc[1] + 4)}A20,6 0 0 0 ${f(pc[0] - 6)},${f(pc[1] + 4)}" fill="none" stroke="#2a0204" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`);
  // the Oracle kneeling at the basin's left: hips low, bowed over it, her near fist low over the near loop
  const knee = 598, fistAt = L(-0.02, 0.1 - 100 / LH);
  const o = { at: [196, 492], scale: 1.0, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f', 'foot_n', 'foot_f'], hand: 'hand_n' }, base = { torso: 24, head: -4, hand_n: 10, skirt: -58 };
  const b0 = O.reach(C, base, 'n', fistAt, o), q0 = O.hero(C, b0.pose, o).fist('n');
  o.at = [o.at[0] + Math.max(-90, Math.min(90, fistAt[0] - q0[0])), o.at[1]];   // she kneels in by what her arm cannot reach
  const bn = O.reach(C, base, 'n', fistAt, o), R = O.hero(C, bn.pose, o), pv = R.J('pelvis');
  C.cel(O.D([[pv[0] - 44, pv[1] - 20], [pv[0] - 70, pv[1] + 40], [pv[0] - 84, knee + 2], [pv[0] + 40, knee + 2], [pv[0] + 20, pv[1]]], true), '#3a3440', { w: 4, tone: 0.25, hatch: 0.2 });
  P.ground(C, pv[0] + 60, 170, knee + 4, 0.55);
  const cR = 'kc' + C.id_(); C.def(`<clipPath id="${cR}"><rect x="-10" y="-10" width="1140" height="${f(knee + 12)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cR})">`); R.put(); C.raw('</g>');
  P.ground(C, H.cp[0], 270, 608, 0.55);
  O.drawPin(C, H);
  // the blood in the bowl: the liquid's own ellipse, dark red, deeper toward its near side, a wet highlight along its far
  // edge (the ellipse's far chain carried in), a dark ring where it meets the stone
  const cid = 'lq' + C.id_(), gid = 'lg' + C.id_(), dL = O.D(liq, true);
  C.def(`<clipPath id="${cid}"><path d="${dL}"/></clipPath><radialGradient id="${gid}" cx="0.45" cy="0.35" r="0.75"><stop offset="0" stop-color="#6a1012"/><stop offset="0.6" stop-color="#420608"/><stop offset="1" stop-color="#1e0204"/></radialGradient>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${dL}" fill="url(#${gid})"/>`);
  const farC = liq.filter(q => q[1] < lc[1] - LH * 0.18).sort((a, b) => a[0] - b[0]);
  C.raw(`<path d="${O.D(farC.map(q => [lc[0] + (q[0] - lc[0]) * 0.86, lc[1] + (q[1] - lc[1]) * 0.8]))}" fill="none" stroke="#e8a09a" stroke-width="2.6" stroke-linecap="round" opacity="0.6"/>`);
  C.raw(`<path d="${dL}" fill="none" stroke="#0a0002" stroke-width="10" opacity="0.5"/></g>`);
  // the gut: a heap of many narrow coils packed tight in the blood (O.gutHeap), its foot in the blood; her near arm
  // reaches over the rim; one narrow loop of it is lifted out of the heap over her fist (from the heap's front right, up
  // over the top of the fist, hanging off the far side and back down into the heap)
  const hcN = L(0.0, 0.06), heap = O.gutHeap(C, hcN, LW * 0.42, 58, { rows: 8, w: 12 });
  R.over(['upperarm_n', 'forearm_n', 'hand_n']);
  const hc = R.fist('n'), a0 = [hcN[0] + LW * 0.27, heap.top(hcN[0] + LW * 0.27) + 12], a1 = [hcN[0] - LW * 0.17, heap.top(hcN[0] - LW * 0.17) + 14];
  const loop = [a0, [a0[0] - 4, a0[1] - 22], [(a0[0] + hc[0]) / 2 + 14, (a0[1] + hc[1]) / 2 - 6], [hc[0] + 24, hc[1] - 10], [hc[0] + 12, hc[1] - 19], [hc[0] - 4, hc[1] - 21], [hc[0] - 19, hc[1] - 12], [hc[0] - 24, hc[1] + 8], [a1[0] + 4, a1[1] - 18], a1];
  O.coil(C, loop, 13);
  // the blood's lip where the loop goes back into the heap, a drip off its lowest point
  for (const e of [a0, a1]) C.raw(`<path d="M${f(e[0] - 9)},${f(e[1] - 1)}Q${f(e[0])},${f(e[1] + 5)} ${f(e[0] + 9)},${f(e[1] - 1)}" fill="none" stroke="#3a0408" stroke-width="3.4" stroke-linecap="round"/>`);
  P.bloodDrop(C, [hc[0] - 24, hc[1] + 24], 3);
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_en.txt', JSON.stringify({ LW, LH, lc, hc, top: heap.top(hc[0]) }));
  C._R = R; return C.svg();
};
