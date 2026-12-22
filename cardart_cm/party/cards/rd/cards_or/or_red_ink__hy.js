'use strict';
// Vermilion. Chain: a foe, cut and bleeding, has fallen to its knees -> the Fatebinder stands over it -> she dips her
// quill, held point down, into the open wound in its belly as into an inkwell -> the nib comes up wet with its red, the
// rubric she writes with (Prime, more per Bleed on the foe).
// Anchor: the wound, placed on the kneeling foe's own drawn outline (its front edge at belly height, measured with
// O.spanAt on hy.foe's outline). Her far fist is solved (O.reach) so the quill, lying square to the forearm (the rig's
// grip, R.gripAxis), has its nib Ln below the fist exactly in the wound, the quill near upright.
// Layers: floor -> the Fatebinder -> the foe kneeling (a little nearer than her robe's edge) -> the wound (its lips, the
// dark inside) -> the blood running from it -> (the foe has a hole cut where her forearm crosses it) -> the quill (bare shaft and nib below the fist, the feather above) -> her fist again over the shaft -> the
// wound's near lip over the nib's point (so it goes in) -> the red on the nib, a bead about to fall.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_red_ink';
  const C = hy.card(id, { land: [600, 230] }); P.inkDefs(C);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  O.flags(C, 380, { vp: [560, -300], lp: [600, 560], lr: 560, col: '#625a54', lop: 0.42 });
  // the foe on its knees at the right, reeling back from the quill (a kneeling pose with the body and head thrown back:
  // a pose of this card's own, added to hy's table for this render only)
  hy.FOE_POSES.or_kneel_back = hy.FOE_POSES.or_kneel_back || { lean: -8, head: -24, kneel: true };
  const fo = { at: [880, 612], h: 480, arms: false, far: [[132, -270], [176, -130]] }, Fm = hy.foe(C, 'or_kneel_back', Object.assign({ measure: true }, fo)), pg = O.foePoly(Fm);
  const wy = Fm.chest[1] + 26, sp = O.spanAt(pg, wy), wound = [sp[0] + 44, wy], Ln = 128;
  // the Fatebinder standing over it, close; her far upper arm down at her side, the forearm level, the fist solved so the
  // nib lands in the wound
  const base = { torso: 4, head: 4, upperarm_n: 30, forearm_n: 40, hand_f: -34, hand_n: 0 }, sc = 1.5, want = O.norm([-0.74, -0.68]);
  // her body set from the wound: her far shoulder 130 px behind and 110 px above the fist (upper arm down, forearm level)
  const sh0 = O.hero(C, base, { cls: 'oracle_fatebinder', at: [0, 0], scale: sc }).J('upperarm_f');
  const o = { cls: 'oracle_fatebinder', at: [wound[0] - 230 - sh0[0], wound[1] - Ln - 70 - sh0[1]], scale: sc, hide: ['hourglass', 'robe_front', 'quill'], hand: 'hand_f' };
  const b = O.reach(C, base, 'f', [wound[0] + want[0] * Ln, wound[1] + want[1] * Ln], o, { ua: [-170, 60], fa: [-140, 10], score: R => { const q = R.fist('f'), g = R.gripAxis('f'), w2 = [wound[0] + want[0] * Ln, wound[1] + want[1] * Ln]; return Math.hypot(q[0] - w2[0], q[1] - w2[1]) + 26 * (1 - (g[0] * want[0] + g[1] * want[1])); } });
  const R = O.hero(C, b.pose, o), fist = R.fist('f'), g = O.norm([fist[0] - wound[0], fist[1] - wound[1]]), nib = [wound[0] - g[0] * 4, wound[1] - g[1] * 4];
  R.put();
  // the foe drawn after her body (it kneels a little nearer than her robe's edge), then her arm again over it
  { // the foe with a hole where her forearm and fist pass in front of it (their drawn outline, convex hull, a little
    // grown for the ink edge), so the arm stays in front without being drawn twice
    const pts = [...R.pts('forearm_f'), ...R.pts('hand_f')], hull = (P2 => { P2 = P2.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o2, a, b) => (a[0] - o2[0]) * (b[1] - o2[1]) - (a[1] - o2[1]) * (b[0] - o2[0]), lo = [], up = [];
      for (const q of P2) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of P2.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); })(pts);
    const c = O.cen(hull), grown = hull.map(q => { const d = O.norm([q[0] - c[0], q[1] - c[1]]); return [q[0] + d[0] * 4, q[1] + d[1] * 4]; }), cid = 'ar' + C.id_();
    C.def(`<clipPath id="${cid}"><path d="M-50,-50H1170V700H-50Z ${O.D(grown, true)}" clip-rule="evenodd"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})">`); hy.foe(C, 'or_kneel_back', fo); C.raw('</g>'); P.ground(C, fo.at[0] - 20, 150, 606, 0.55); }
  // the wound: a slanting gash across its belly, the blood that has run from it down to the floor
  const gp = O.gash(C, [[wound[0] - 10, wound[1] - 18], [wound[0] + 2, wound[1]], [wound[0] + 22, wound[1] + 14]], 14, { well: false });
  O.bloodRun(C, [[wound[0] + 8, wound[1] + 14], [wound[0] + 6, wound[1] + 48], [wound[0], wound[1] + 86], [wound[0] - 2, 596]], 7, 4);
  require('../parts_tu').flatPool(C, [wound[0] - 10, 598], 104, 11, { seed: 5 });
  // the quill: a long flight feather; bare horn shaft below the fist to the cut nib, the vane above
  const nAx = [-g[1], g[0]], top = [fist[0] + g[0] * 135, fist[1] + g[1] * 135], at = (t, w = 0) => [nib[0] + (top[0] - nib[0]) * t + nAx[0] * w, nib[1] + (top[1] - nib[1]) * t + nAx[1] * w];
  (fn => fn())(() => {
    // the vane: one broad side and one narrow, curving a little, the tip rounded
    const L = [], Rr = []; for (let k = 0; k <= 20; k++) { const t = 0.42 + 0.58 * k / 20, sw = Math.sin(Math.PI * Math.min(1, (t - 0.42) / 0.58 * 1.05)) ** 0.6, bend = (t - 0.42) ** 2 * 30; L.push(at(t, -(20 * sw) - bend)); Rr.push(at(t, 9 * sw - bend)); }
    const vane = [...L, ...Rr.reverse()];
    C.raw(`<path d="${smooth(vane, true, 0.5)}" fill="${C.lin('#f2ede2', '#8a8478', 0)}" stroke="#1a1410" stroke-width="2.2" stroke-linejoin="round"/>`);
    for (let k = 0; k < 14; k++) { const t = 0.46 + k * 0.038, a = at(t, -1), bb = at(t + 0.05, -16 * Math.sin(Math.PI * (t - 0.42) / 0.6)); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(bb[0])},${f(bb[1])}" stroke="#6a6458" stroke-width="1" opacity="0.6"/>`); }
    // a split in the vane where the barbs have parted
    { const a = at(0.7, -1), bb = at(0.74, -17); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(bb[0])},${f(bb[1])}" stroke="#1a1410" stroke-width="1.6"/>`); }
    // the shaft (rachis and bare quill), translucent horn, darker toward the nib
    C.raw(`<path d="${O.D([at(0, 0), at(1, -6)])}" stroke="#1a1410" stroke-width="6" stroke-linecap="round"/><path d="${O.D([at(0, 0), at(1, -6)])}" stroke="#d8c8a0" stroke-width="3.6" stroke-linecap="round"/><path d="${O.D([at(0.05, -1), at(0.9, -6)])}" stroke="#fff8e8" stroke-width="1.2" opacity="0.8"/>`);
    // the nib wet with red for its last stretch
    C.raw(`<path d="${O.D([at(0, 0), at(0.2, 0)])}" stroke="#7a0a08" stroke-width="4.6" stroke-linecap="round"/><path d="${O.D([at(0.02, -0.8), at(0.17, -0.8)])}" stroke="#ff9a88" stroke-width="1.2" opacity="0.8"/>`);
  });
  R.over(['hand_f'], true);
  // the wound's lower lip over the nib's point, so the nib is in it; a wet bead on the shaft just above
  { const lo = gp.slice(Math.floor(gp.length * 0.35), Math.floor(gp.length * 0.8)); C.raw(`<path d="${O.D(lo.map(q => [q[0], q[1] + 4]))}" fill="none" stroke="#3a0604" stroke-width="7" stroke-linecap="round"/><path d="${O.D(lo.map(q => [q[0], q[1] + 6]))}" fill="none" stroke="#d8a890" stroke-width="2" opacity="0.7"/>`);
    const bd = at(0.24, 3); P.bloodDrop(C, [bd[0] + 4, bd[1] + 6], 4.5); }
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_ri.txt', JSON.stringify({ wound, nib, fist, d: b.d, head: R.bbox('head'), fhead: Fm.head }));
  C._R = R; return C.svg();
};
