'use strict';
// Starlight (fourth attempt: two figures, one idea). Chain: the Bulwark kneels, spent, head bowed, door and mace laid
// down -> the Oracle stands over him from behind and holds up a lantern in which no flame burns but a night sky -> the
// starlight falls from it in a soft cone straight down onto him -> it pales the crown of his helm and its motes settle on
// his armour (a hero gains 3 Ward and sheds 3 stress).
// Anchor: the Bulwark's helm (rig: his head's drawn polygons). The lantern's foot is set a hand's breadth above the
// helm's top centre; the lantern hangs plumb from its traced ring (trace/or__or_starlit_ward.json: ring, foot, pane), and
// her far fist is solved to the ring; what the solve leaves over moves her whole figure (she stands in). The cone runs
// from the traced pane's lower edge to his shoulders; the settled motes sit on his own upper outline (the
// highest drawn point of his head and torso polygons in each column).
// Layers: floor -> the Oracle (behind him) -> the Bulwark kneeling (nearer) -> the cone of light (three layered
// wedges, screen) -> the glow on his helm and the motes on his outline -> her far arm again over his back -> the lantern -> the night sky in its glass -> her fist.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
const { rigFig } = require('../rig'), Kit = require('../kit');
module.exports = () => {
  const id = 'or_starlit_ward', F = O.feats(id), sc = 0.125;
  // the Bulwark kneeling right of centre, facing right, head bowed; his far arm does not exist without the door
  const bp = { upperarm_n: 26, forearm_n: 56, hand_n: 0, torso: 14, head: 30, thigh_n: -74, shin_n: 104, thigh_f: -14, shin_f: 96 };
  const bo = { at: [620, 660], scale: 1.12, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const Bp = rigFig(new Kit.Card('x', { back: false }), 'bulwark', bp, bo);
  // his upper outline: the upper convex hull of his head's and torso's drawn polygon points (the line the light from
  // above meets: over the helm's crown and down across the near shoulder)
  const pts = Bp.pts('head').concat(Bp.pts('torso')), hb = Bp.bbox('head');
  const srt = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), hull = [];
  for (const q of srt) { while (hull.length > 1) { const a = hull[hull.length - 2], b = hull[hull.length - 1]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) <= 0) hull.pop(); else break; } hull.push(q); }
  const ridge = hull.filter(q => q[0] > hb[0] - 110 && q[0] < hb[2] + 4);
  const topAt = x => { for (let i = 0; i < hull.length - 1; i++) if (hull[i][0] <= x && hull[i + 1][0] >= x) return hull[i][1] + (hull[i + 1][1] - hull[i][1]) * (x - hull[i][0]) / ((hull[i + 1][0] - hull[i][0]) || 1); return hb[1]; };
  const helm = [(hb[0] + hb[2]) / 2, topAt((hb[0] + hb[2]) / 2)];
  // the lantern: its foot 74 px above the helm's top centre, hanging plumb from its ring
  const foot0 = [helm[0] - 6, helm[1] - 74], H = O.place(id, F.points.foot, foot0, 0, sc), ring = H.at(F.points.ring), pane = O.tracedAt(id, 'pane', H), pc = O.cen(pane);
  const C = hy.card(id, { land: pc }); P.inkDefs(C);
  O.flags(C, 380, { vp: [560, -300], lp: [helm[0], 560], lr: 360, col: '#5e5a62', lop: 0.55 });
  // the Oracle behind him at the left, leaning in, her far arm raised high over him to the ring
  const o = { at: [400, 470], scale: 1.14, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: 24, head: 2, upperarm_n: 34, forearm_n: 74, hand_n: 0, hand_f: 0 };
  const tF = [ring[0], ring[1] + 4];
  let bf, R; for (let it = 0; it < 3; it++) { bf = O.reach(C, base, 'f', tF, o, { ua: [-175, 0], fa: [-140, 10] }); R = O.hero(C, bf.pose, o); const q = R.fist('f'); if (bf.d < 4) break; o.at = [o.at[0] + (tF[0] - q[0]), o.at[1] + (tF[1] - q[1])]; }
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_sw.txt', JSON.stringify({ helm, ring, at: o.at, miss: bf.d, head: R.bbox('head') }));
  R.put();
  P.ground(C, bo.at[0] + 20, 180, 604, 0.55);
  const B = P.bulwark(C, bp, bo.at, bo.scale, { hide: bo.hide }); B.put();
  // the cone: from the glass's lower edge down over him, pale and soft, widening, dying out at his chest
  const ps = pane.map(q => q[1]), pb = Math.max(...ps), pxs = pane.map(q => q[0]), pl = Math.min(...pxs), pr = Math.max(...pxs), yEnd = helm[1] + 230;
  { const gid = 'cn' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(pb)}" x2="0" y2="${f(yEnd)}"><stop offset="0" stop-color="#eef2ff" stop-opacity="0.75"/><stop offset="0.55" stop-color="#c8d4ff" stop-opacity="0.3"/><stop offset="1" stop-color="#c8d4ff" stop-opacity="0"/></linearGradient>`);
    const cone = (k, op) => C.raw(`<path d="${O.D([[pl + 6 + (1 - k) * 8, pb - 6], [pr - 6 - (1 - k) * 8, pb - 6], [pc[0] + 170 * k, yEnd], [pc[0] - 170 * k, yEnd]], true)}" fill="url(#${gid})" opacity="${op}" style="mix-blend-mode:screen"/>`);
    cone(1.15, 0.25); cone(0.95, 0.3); cone(0.75, 0.35); }
  // where it lands: a pale glow on the crown of his helm, and motes settled on his upper outline (more under the lantern)
  { const Rp = CK.catmull(ridge, 6), near = q => Math.max(0, 1 - Math.abs(q[0] - pc[0]) / 200);
    C.glow(helm[0], helm[1] + 20, 120, '#dfe6ff', 0.4);
    // motes settled on him: on his upper outline, more under the light, each its own size
    for (let k = 0; k < 16; k++) { const q = Rp[Math.floor(C.r() * Rp.length)], w = near(q); if (C.r() > 0.3 + w) continue; const rr = 1.2 + C.r() * 2.2; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1] + 3)}" r="${f(rr * 3)}" fill="#e8eeff" opacity="0.35" filter="url(#soft)"/><circle cx="${f(q[0])}" cy="${f(q[1] + 3)}" r="${f(rr)}" fill="#fff"/>`); }
    // and a few still falling in the cone
    for (let k = 0; k < 7; k++) { const t = 0.1 + 0.8 * C.r(), y = pb + (helm[1] - pb) * t, half = (pr - pl) / 2 + 60 * t, q = [pc[0] + (C.r() - 0.5) * 2 * half, y], rr = 0.9 + C.r() * 1.6; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr * 2.8)}" fill="#e8eeff" opacity="0.3" filter="url(#soft)"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="#fff" opacity="0.9"/>`); } }
  // her far arm again (it reaches over his back), the lantern, the night sky in its glass, her fist
  R.over(['upperarm_f', 'forearm_f'], true);
  O.drawLit(C, H);
  const gid = 'sg' + C.id_(), cid = 'sp' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${O.D(pane, true)}"/></clipPath><radialGradient id="${gid}" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#5a6cb8" stop-opacity="1"/><stop offset="0.65" stop-color="#26306a" stop-opacity="1"/><stop offset="1" stop-color="#121634" stop-opacity="1"/></radialGradient>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${O.D(pane, true)}" fill="url(#${gid})"/>`);
  const ys = pane.map(q => q[1]);
  for (let k = 0; k < 22; k++) { const q = [pl + C.r() * (pr - pl), Math.min(...ys) + C.r() * (Math.max(...ys) - Math.min(...ys))], r = 0.7 + Math.pow(C.r(), 3) * 2.6; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r * 2.6)}" fill="#fff" opacity="0.25" filter="url(#soft)"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="#fff"/>`); }
  C.raw('</g>');
  C.glow(pc[0], pc[1], 150, '#dfe6ff', 0.55);
  R.over(['hand_f'], true);
  C._R = R; return C.svg();
};
