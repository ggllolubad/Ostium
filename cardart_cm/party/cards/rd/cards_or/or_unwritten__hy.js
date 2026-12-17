'use strict';
// Erasure (or_unwritten). Chain: the Oracle holds one leaf of her wax tablet up before her in her far fist -> with the
// flat end of her stylus, in her near fist, she scrapes one written line off the wax (the line is scratched as a
// thorned cane: the foe's Thorns, written) -> the scraped wax curls up off the stylus's blade, the wax behind it
// smoothed bare -> in the same moment, beyond her, the foe's thorns drop off it: torn from its hood and shoulders, in
// the air, and lying at its feet (it loses its Might and Thorns).
// Anchor: her far fist (O.reach) holds the leaf: the leaf (trace/or__or_unwritten2.json: the left leaf's outline, its
// corners and its six scratched lines, from t_or_unwritten2.py) is pinned so a point on its left edge (45% down) sits
// in that fist with the edge along the fist's grip axis. The scraped line is its traced line l2; the stylus's flat end
// sits on that line 55% along it, and the near fist is solved (O.reach, two passes for the grip axis) to the stylus's
// grip 52 px below that end, the stylus square to the forearm as the rig grips. The thorns are placed on the foe's
// measured outline (O.foePoly) and fall from where they stood.
// Layers: sky -> floor shadows -> the foe -> its thorn sockets, falling and fallen thorns -> the Oracle (near arm hidden)
// -> the leaf (clipped to its outline) -> the smoothed track and the thorned line ahead of the stylus -> her far fist
// again over the leaf's edge -> the stylus -> the wax curl -> her near arm and fist on top.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_unwritten', TI = 'or_unwritten2', F = O.feats(TI);
  const C = hy.card(id, { land: [700, 300] }); P.inkDefs(C);
  const floor = 604, ink = C.pal[3];
  // ---- the foe at the right, shedding its thorns
  P.ground(C, 860, 170, floor + 2, 0.5);
  const Fm = hy.foe(C, 'stand', { at: [860, floor], h: 460 }), fp = O.foePoly(Fm);
  // a thorn: a hooked cone, broad at its foot, red-brown bark with a lit edge and a pale tip (k = size, a = its pointing)
  const thorn = (p, a, k = 1) => P.at(C, p, a, k * 1.3, C2 => C2.raw(`<path d="M0,-9 C10,-8 24,-6 36,-1 C30,1 22,3 14,4 C8,5 3,7 0,9 Z" fill="#6e3a2a" stroke="#120806" stroke-width="2.2" stroke-linejoin="round"/><path d="M2,-6 C12,-6 24,-4 34,-1" fill="none" stroke="#d89a78" stroke-width="2" stroke-linecap="round"/><path d="M28,-2 L36,-1 L30,1 Z" fill="#f0dcc0"/>`));
  // where they stood: hood crown and shoulders (outline points of the measured foe), as small torn pale sockets
  const top = Fm.top, sh = Fm.shoulder, cx = (fp.reduce((a, q) => a + q[0], 0) / fp.length);
  const cy0 = Fm.chest[1] + 20, up = fp.filter(q => q[1] < Fm.chest[1] + 40).sort((a, b) => Math.atan2(a[1] - cy0, a[0] - cx) - Math.atan2(b[1] - cy0, b[0] - cx)), sockets = [0.04, 0.16, 0.3, 0.44, 0.56, 0.7, 0.84, 0.96].map(t => up[Math.round(t * (up.length - 1))]);
  for (const q of sockets) { const n = O.norm([q[0] - cx, q[1] - (Fm.chest[1] + 20)]); C.raw(`<ellipse cx="${f(q[0] - n[0] * 3)}" cy="${f(q[1] - n[1] * 3)}" rx="4" ry="2.4" transform="rotate(${f(Math.atan2(n[1], n[0]) * 180 / Math.PI + 90)},${f(q[0] - n[0] * 3)},${f(q[1] - n[1] * 3)})" fill="#9a5a48" opacity="0.85"/>`); }
  // falling: each well off its socket and lower, tumbling, the streak of its fall back up to where it stood
  sockets.forEach((q, i) => { if (i === 3) return; const n = O.norm([q[0] - cx, q[1] - (Fm.chest[1] + 20)]); let d = 40 + 30 * (i % 3), p = [q[0] + n[0] * 30, q[1] + d + n[1] * 12];
    // a crown thorn pops up off the hood instead (a falling one would cross the foe); a side one falls clear of it
    if (Math.abs(n[0]) < 0.55) { p = [q[0] + n[0] * 26, q[1] - 26]; while (O.inside(p, fp) || Math.hypot(p[0] - Fm.head[0], p[1] - Fm.head[1]) < 60) p = [p[0] + n[0] * 8, p[1] + n[1] * 8]; } else while (O.inside(p, fp)) p = [p[0] + n[0] * 8, p[1]];
    if (Math.abs(n[0]) >= 0.55) for (const dd of [-3, 3]) C.raw(`<path d="M${f(q[0] + n[0] * 10 + dd)},${f(q[1] + 8)}L${f(p[0] + dd)},${f(p[1] - 10)}" stroke="#e8b89a" stroke-width="1.6" opacity="0.45" stroke-dasharray="10 5"/>`); thorn(p, Math.atan2(n[1], n[0]) * 180 / Math.PI + 70 + 50 * i, 0.95); });
  // fallen at its feet, on the floor
  [[790, floor - 4, 170], [835, floor - 2, 200], [905, floor - 4, -20], [950, floor - 3, 10]].forEach(([x, y, a], i) => thorn([x, y], a, 0.85 + 0.1 * (i % 2)));
  // ---- the Oracle, standing at the left, head bowed to the tablet
  const o = { at: [300, 345], scale: 0.94, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: 4, head: 20, hand_n: 0, hand_f: 0 };
  const bn = O.reach(C, base, 'n', [432, 318], o, { ua: [-90, 60], fa: [-40, 100] });
  let R = O.hero(C, bn.pose, o); const fNh = R.fist('n'), ax = R.gripAxis('n');   // ax: up along the grip (thumb side)
  // the leaf: its left edge (tl -> bl) along -ax through her near fist, the grip 62% down that edge, 40 px in from it
  const tl = F.points.tl, bl = F.points.bl, tr = F.points.tr, eL = Math.hypot(bl[0] - tl[0], bl[1] - tl[1]), sc = 205 / eL;
  const inw = O.norm([tr[0] - tl[0], tr[1] - tl[1]]), gI = [tl[0] + (bl[0] - tl[0]) * 0.8 + inw[0] * 40, tl[1] + (bl[1] - tl[1]) * 0.8 + inw[1] * 40];
  const aImg = Math.atan2(bl[1] - tl[1], bl[0] - tl[0]) * 180 / Math.PI, aWant = Math.atan2(-ax[1], -ax[0]) * 180 / Math.PI, H = O.place(id, gI, fNh, aWant - aImg, sc);
  // the line she scrapes: the stylus's flat end on it, as far along it as her far fist can reach (two passes per
  // candidate: the grip axis depends on the pose); the stylus held square to the far forearm, flat end 52 px from the fist
  const Ln = O.tracedAt(TI, 'l1', H); let best = null;
  const tries = []; for (const t of [0.25, 0.35, 0.45, 0.55]) { const iS = Math.round(Ln.length * t), Sp = Ln[iS];
    let bf = O.reach(C, bn.pose, 'f', [Sp[0], Sp[1] + 52], o, { ua: [-120, 40], fa: [-140, 20] }), Rq = O.hero(C, bf.pose, o), axf = Rq.gripAxis('f');
    bf = O.reach(C, bn.pose, 'f', [Sp[0] - axf[0] * 52, Sp[1] - axf[1] * 52], o, { ua: [-120, 40], fa: [-140, 20] }); Rq = O.hero(C, bf.pose, o); axf = Rq.gripAxis('f');
    const q = Rq.fist('f'), e = [q[0] + axf[0] * 52, q[1] + axf[1] * 52], miss = Math.hypot(e[0] - Sp[0], e[1] - Sp[1]); tries.push([t, Math.round(miss)]);
    if (miss < 8 && (!best || best.miss >= 8 || t > best.t)) best = { t, iS, Sp, bf, miss }; else if (!best || (best.miss >= 8 && miss < best.miss)) best = { t, iS, Sp, bf, miss }; }
  const { iS, Sp, bf } = best, tS = best.t; R = O.hero(C, bf.pose, o); const axn = R.gripAxis('f'), fN = R.fist('f'), Se = [fN[0] + axn[0] * 52, fN[1] + axn[1] * 52];
  P.ground(C, 300, 180, floor + 2, 0.5);
  // the near arm is drawn last (over the leaf); the body now with it hidden
  const hideN = Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }), Rb = O.hero(C, bf.pose, hideN); Rb.put();
  // ---- the leaf, clipped to its traced outline (the hinge ties and the other leaf left out)
  O.drawLit(C, H, { clip: F.regions.leaf });
  O.inImg(C, H, C2 => {
    // the scraped part of l2 (from its start to the stylus): wax smoothed bare, a soft lighter track wider than the line
    const done = F.lines.l1.slice(0, Math.round(F.lines.l1.length * tS) + 1), ahead = F.lines.l1.slice(Math.round(F.lines.l1.length * tS));
    C2.raw(`<path d="${O.D(done)}" fill="none" stroke="#5a4c20" stroke-width="34" stroke-linecap="round" opacity="0.95"/><path d="${O.D(done.map(q => [q[0], q[1] - 6]))}" fill="none" stroke="#8a7a3c" stroke-width="12" stroke-linecap="round" opacity="0.6"/><path d="${O.D(done.map(q => [q[0], q[1] + 13]))}" fill="none" stroke="#2e260c" stroke-width="3" opacity="0.5"/>`);
    // ahead of it the line is still there, scratched as a thorned cane
    C2.raw(`<path d="${O.D(ahead)}" fill="none" stroke="#e4d6a0" stroke-width="7" stroke-linecap="round"/>`);
    for (let i = 2; i < ahead.length - 1; i += 4) { const a = ahead[i], b = ahead[i + 1], u = O.norm([b[0] - a[0], b[1] - a[1]]), sd = (i / 4) % 2 ? 1 : -1, n = [-u[1] * sd, u[0] * sd];
      C2.raw(`<path d="M${f(a[0] - u[0] * 8)},${f(a[1] - u[1] * 8)}L${f(a[0] + n[0] * 24 + u[0] * 10)},${f(a[1] + n[1] * 24 + u[1] * 10)}L${f(a[0] + u[0] * 6)},${f(a[1] + u[1] * 6)}" fill="none" stroke="#e4d6a0" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`); }
  });
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // ---- the stylus: flat end on the line, square to the near forearm through the fist, its point beyond the fist
  O.stylus(C, [Se[0] - axn[0] * 140, Se[1] - axn[1] * 140], axn, 140, { w: 5 });
  // the wax curl springing up ahead of the blade (toward the line's unscraped end)
  { const nx = Ln[Math.min(Ln.length - 1, iS + 2)], a = Math.atan2(nx[1] - Se[1], nx[0] - Se[0]) * 180 / Math.PI; O.shaving(C, [Se[0] + 3, Se[1] - 2], a - 40, 1.7, 1.15, { face: '#c8b462', under: '#6a5a22', lite: '#f4ecc0' }); }
  // ---- her near arm and fist on top
  R.over(['upperarm_f', 'forearm_f', 'hand_f'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ gIc: H.at(gI), leafL: O.tracedAt(TI, "leaf", H).sort((a, b) => a[0] - b[0]).slice(0, 3), hn: R.bbox("hand_n"), fNh, fN, Se, Sp, df: bf.d, dn: bn.d, best: [best.t, best.miss], tries }));
  C._R = R; return C.svg();
};
