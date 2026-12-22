'use strict';
// Asperges. Close, reversed. Chain: the foe big at the left (hood and shoulders), its ward a pale glowing skin lying on
// its cloak (as in Name the Witch) -> the Pursuivant at the right (mirrored, cropped at the waist, his arm seen from the
// shoulder) shakes the aspergill out over its shoulder -> short flicks of drops strike the ward -> each drop burns a hole
// in the glowing skin, the edge of the hole scorched, and hisses up in a small white curl of steam (loses Ward; Water).
// Anchors: his far fist solved onto a point a hand above and in front of the foe's shoulder; the aspergill's ball out
// past it; the drops run from the ball's measured centre to points on the foe's outline (its hood and shoulder), and the
// holes and steam sit exactly at those points.
// Layers: foe -> ward skin (masked with the holes) -> holes' scorched edges -> drops -> steam -> figure -> aspergill.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_asperges', { land: [620, 150] });
  P.inkDefs(C);
  const Fh = 560, Fk = Fh / 600, F = hy.foe(C, 'recoil', { at: [400, 700], h: Fh, flip: true });
  const s = 1.15, o = { at: [810, 520], scale: s, mirror: true };
  const R0 = A.hero(C, {}, o);
  const tgt = [F.shoulder[0] + 200 * Fk, F.head[1] - 70 * Fk];   // a hand above and before the foe's shoulder
  const rf = A.reach(C, {}, 'f', tgt, Object.assign({ bend: [-145, -55] }, o), { ua: [-180, 180, 4], fa: [-150, 20, 4] });   // the elbow kept bent (no straight arm)
  const R = A.hero(C, rf.pose, o);
  // the hit points on the foe's outline facing him (its right side), from the hood's crown down to the shoulder
  const out = F.outline, xs = out.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const side = out.filter(p => p[0] > (x0 + x1) / 2 - 20 && p[1] < F.chest[1] + 40).sort((a, b) => a[1] - b[1]);
  const hits = [[0.1, 30], [0.32, 70], [0.55, 26], [0.78, 96], [0.95, 48]].map(([t, inset]) => { const i = Math.min(side.length - 2, Math.floor(t * (side.length - 1))), q = A.lerp2(side[i], side[i + 1], (t * (side.length - 1)) % 1); return [q[0] - inset, q[1] + 6]; });   // spread over the hood and shoulder, in from the edge
  // the foe solid and dark (the palette's grey made it read as a ghost): its own outline repainted darker over it, its
  // light rim kept
  { const DK = require('../../dyn_kit'), D = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.5); if (F.cloak) F.dress(); else C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="${D}" stroke="${C.pal[3]}" stroke-width="4" stroke-opacity="0.6"/>`);
    AL.foeEyes(C, F); }
  // ---- the ward skin, broken where the drops struck
  const cid = 'aw' + C.id_(), mk = 'am' + C.id_(), gid = 'ag' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${K.smooth(out, true, 0.75)}"/></clipPath><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(x1)}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.2"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="${mk}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="url(#${gid})"/>${hits.map((h, i) => `<ellipse cx="${f(h[0])}" cy="${f(h[1])}" rx="${18 + (i % 2) * 6}" ry="${16 + (i % 3) * 4}" fill="#000"/>`).join('')}</mask>`);
  C.raw(`<g clip-path="url(#${cid})" mask="url(#${mk})"><path d="${K.smooth(out, true, 0.75)}" fill="none" stroke="#bfe0ea" stroke-width="18" opacity="0.28"/><path d="${K.smooth(out, true, 0.75)}" fill="none" stroke="#eaf8fc" stroke-width="5" opacity="0.75"/></g>`);
  // each hole's scorched lip and the bare cloak in it
  hits.forEach((h, i) => { const rx = 18 + (i % 2) * 6, ry = 16 + (i % 3) * 4, pts = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = 0.85 + 0.25 * Math.sin(k * 2.3 + i); pts.push([h[0] + Math.cos(a) * rx * r, h[1] + Math.sin(a) * ry * r]); }
    C.raw(`<g clip-path="url(#${cid})"><path d="${K.smooth(pts, true, 0.5)}" fill="none" stroke="#6a3a1a" stroke-width="3" opacity="0.9"/><path d="${K.smooth(pts, true, 0.5)}" fill="none" stroke="#ffd8a0" stroke-width="1.2" opacity="0.8"/></g>`); });
  // ---- the figure, the aspergill, then the drops and the hiss
  R.put();
  const AS = A.aspergill(C, R, 'f', -150, 1.15), bc = AS.bc;
  const WAT = { body: '#d6e6f0', core: '#ffffff', shade: '#7f98aa', edge: '#2a3a48' };
  const CK = require('../../card_kit');
  hits.forEach((h, i) => { const n = 3; for (let k = 0; k < n; k++) { const t = 0.35 + k * 0.22, p = [bc[0] + (h[0] - bc[0]) * t, bc[1] + (h[1] - bc[1]) * t - 30 * Math.sin(Math.PI * t) * (1 - t)], d = [h[0] - bc[0], h[1] - bc[1]];
      AL.clearBead(C, p, (5.5 - k) * (i % 2 ? 0.9 : 1.15), d, { long: 1.6, col: WAT, glow: 0.5 }); }
    // the hiss: a short soft puff of steam rising off the hole
    P.puffs(C, [h[0] + 4, h[1] - 6], 50, { n: 3, w: 28, op: 0.95, drift: 0.3 }); });
  A.log('pv_asperges', `rf ${rf.d.toFixed(1)} fist ${R.fist('f').map(Math.round)} ball ${bc.map(Math.round)} head ${R.bbox('head').map(Math.round)} foeHead ${F.head.map(Math.round)}`);
  return C.svg();
};
