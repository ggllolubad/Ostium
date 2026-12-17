'use strict';
// Stolen Hour. Chain: a foe stands turned away, cleaver up, intent on someone else -> the Oracle has crept up behind it,
// stooping -> her far fist has drawn a gold pocket watch out of its belt; she holds it by the case, its face toward us
// -> its chain still runs in a slack loop back to the fob ring on the foe's belt: the hour is hers now (spend Ward,
// gain Thrift and next round's vigour).
// Anchor: her far fist (O.reach) at the foe's waist height behind it. The watch (trace/or__or_stolen_hour.json: the
// case's circle, its centre, the crown) is pinned so the case's left rim lies in the fist (case centre one case radius
// right of the fist); it is clipped to the case and crown, so the library's own chain stub is replaced by a drawn chain
// that leaves the case at its measured attachment (the case's rim, 8 degrees below level, right side) and hangs in a
// catenary to the fob ring on the foe's belt. The belt is laid across the foe's measured outline at its waist.
// Layers: sky -> floor shadows -> the foe (turned away) -> its belt and fob ring -> the Oracle -> the chain -> the watch
// -> her far fist again over the case's rim.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_stolen_hour', F = O.feats(id);
  const C = hy.card(id, { land: [600, 300] }); P.inkDefs(C);
  const floor = 604;
  // ---- the foe at the right, turned away (facing right), cleaver raised at someone out of the frame
  P.ground(C, 790, 170, floor + 2, 0.5);
  const Fm = hy.foe(C, 'raise', { at: [790, floor], h: 440, flip: true }), fp = O.foePoly(Fm);
  // its belt: a dark cord across its waist, from edge to edge of its outline, bowed a little round its body
  const wy = floor - 440 * 0.36, span = O.spanAt(fp, wy), bl = [[span[0] - 2, wy - 4], [(span[0] + span[1]) / 2, wy + 8], [span[1] + 2, wy - 2]];
  C.raw(`<path d="${smooth(bl, false, 0.5)}" fill="none" stroke="#0c080e" stroke-width="11"/><path d="${smooth(bl, false, 0.5)}" fill="none" stroke="#3a2a30" stroke-width="6"/>`);
  const ring = [span[0] + 16, wy + 6]; C.raw(`<ellipse cx="${f(ring[0])}" cy="${f(ring[1])}" rx="7" ry="9" fill="none" stroke="#2a1a06" stroke-width="6"/><ellipse cx="${f(ring[0])}" cy="${f(ring[1])}" rx="7" ry="9" fill="none" stroke="#d8a840" stroke-width="3"/>`);
  // ---- the Oracle, stooping in behind it; her far fist low at its waist height, a little short of its back
  const o = { at: [300, 470], scale: 1.26, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: 26, head: 14, upperarm_n: 30, forearm_n: 40, hand_n: 0, hand_f: 0 };
  const sW = 0.17, rW = F.r * sW, tF = [ring[0] - 150 - rW, wy - 20], bf = O.reach(C, base, 'f', tF, o, { ua: [-120, 60], fa: [-140, 30] });
  const R = O.hero(C, bf.pose, o), fist = R.fist('f');
  P.ground(C, 330, 170, floor + 2, 0.5);
  R.put();
  const cc = [fist[0] + rW - 8, fist[1] - 6], H = O.place(id, F.points.c, cc, -8, sW);
  // the chain: from the case's rim (8 degrees below level, right side) in a slack loop to the fob ring
  const att = H.at([F.points.c[0] + Math.cos(0.14) * F.r, F.points.c[1] + Math.sin(0.14) * F.r]), sag = 70, path = [];
  for (let k = 0; k <= 30; k++) { const t = k / 30; path.push([att[0] + (ring[0] - att[0]) * t, att[1] + (ring[1] - att[1]) * t + sag * 4 * t * (1 - t)]); }
  { const Pp = CK.catmull(path, 3); let acc = 0, nxt = 0, j = 0; for (let i = 1; i < Pp.length; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); if (acc >= nxt) { const a = Math.atan2(Pp[i][1] - Pp[i - 1][1], Pp[i][0] - Pp[i - 1][0]) * 180 / Math.PI, fl = j % 2;
        C.raw(`<ellipse cx="${f(Pp[i][0])}" cy="${f(Pp[i][1])}" rx="8" ry="${fl ? 2.4 : 4.6}" transform="rotate(${f(a)},${f(Pp[i][0])},${f(Pp[i][1])})" fill="${fl ? '#c89a3a' : 'none'}" stroke="#2a1a06" stroke-width="${fl ? 1.6 : 5.2}"/>${fl ? '' : `<ellipse cx="${f(Pp[i][0])}" cy="${f(Pp[i][1])}" rx="8" ry="4.6" transform="rotate(${f(a)},${f(Pp[i][0])},${f(Pp[i][1])})" fill="none" stroke="#e8c060" stroke-width="2.6"/>`}`); nxt += 11; j++; } } }
  // the watch, clipped to its case and crown (the library's chain stub left out)
  O.drawLit(C, H, { clip: [F.regions.case, F.regions.crown] });
  R.over(['hand_f'], true);
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_sh.txt', JSON.stringify({ fist, tF, d: bf.d, cc, rW, ring, span }));
  C._R = R; return C.svg();
};
