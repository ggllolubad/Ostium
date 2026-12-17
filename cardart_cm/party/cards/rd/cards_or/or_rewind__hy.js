'use strict';
// Winding Key (or_rewind). Chain: the Bulwark stands slumped, hurt: frost crusted on his shoulders, a bleeding cut in
// his back -> a great brass winding key is set in his back; the Oracle, behind him, turns it back by its bow -> the
// key winds him backward: the frost cracks off him and falls, the blood runs back up into the cut (cleansed of
// ailments, healed).
// Anchor: her near fist (O.reach, forearm level toward his back): the key (trace/or__or_rewind.json: the ring's centre
// and radii, the shaft's traced centre line) is pinned so its shaft runs along her forearm's line through the fist, the
// ring's near rim in the fist; the shaft's far end lies inside his torso (the bit hidden by drawing him after it). The
// escutcheon sits where the shaft line crosses his torso's drawn outline (R.pts). The frost lies on the upper chain of
// his torso and helm outlines; the cut is on his back outline below the key.
// Layers: sky -> floor shadows -> the Oracle (near arm left for later) -> the key -> the Bulwark (hides the bit) ->
// the escutcheon -> frost on him and chips falling -> the cut, blood running back up into it -> the turning arcs round
// the bow -> her near arm and fist on the bow.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_rewind', F = O.feats(id), floor = 600;
  const C = hy.card(id, { land: [480, 200] }); P.inkDefs(C);
  // ---- the Bulwark, slumped, facing right (his back to her); no door, so his far arm is not drawn
  const B = O.hero(C, { torso: 14, head: 6, upperarm_n: -10, forearm_n: 90, hand_n: 0 }, { cls: 'bulwark', at: [730, 405], scale: 1.0, hide: ['door', 'upperarm_f', 'forearm_f', 'hand_f', 'bedroll'] });
  const tor = B.pts('torso'), tb = B.bbox('torso');
  // ---- the Oracle behind him, leaning in, near forearm level toward his back
  const o = { at: [262, 462], scale: 1.2, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' }, base = { torso: 12, head: 14, hand_n: 0 };
  const target = [tb[0] - 170, tb[1] + (tb[3] - tb[1]) * 0.38];
  const bn = O.reach(C, base, 'n', target, o, { ua: [-60, 60], fa: [-40, 88], score: R => 120 * Math.abs(O.norm([R.J('hand_n')[0] - R.J('forearm_n')[0], R.J('hand_n')[1] - R.J('forearm_n')[1]])[1]) });
  const R = O.hero(C, bn.pose, o), fN = R.fist('n'), fa = O.norm([R.J('hand_n')[0] - R.J('forearm_n')[0], R.J('hand_n')[1] - R.J('forearm_n')[1]]);
  // ---- the key: shaft along the forearm's line, the ring centred a little behind the fist (its near rim in the fingers)
  const sk = 0.4, c = F.points.c, sh = F.lines.shaft, tip = sh[1], ro = F.ro * sk, rc = [fN[0] - fa[0] * ro * 0.15, fN[1] - fa[1] * ro * 0.15];
  // the image's axis from the ring's centre to the shaft's far end is laid along fa
  const H = O.along(id, c, tip, rc, Math.atan2(fa[1], fa[0]) * 180 / Math.PI, Math.hypot(tip[0] - c[0], tip[1] - c[1]) * sk);
  P.ground(C, 330, 180, floor + 2, 0.5); P.ground(C, 700, 200, floor + 2, 0.5);
  const Rb = O.hero(C, bn.pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })); Rb.put();
  O.drawLit(C, H, { clip: F.regions.key });
  B.put();
  // where the shaft enters him: the first point along it inside his torso's drawn outline
  const inside = (p, pg) => { let k = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const a = pg[i], b = pg[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) k = !k; } return k; };
  let ent = null; for (let t = 0; t <= 1; t += 0.01) { const p = O.lerp(H.at(F.lines.shaft[0]), H.at(tip), t); if (inside(p, tor)) { ent = p; break; } }
  if (!ent) throw new Error('the key shaft does not reach his torso');
  // the escutcheon: a brass plate round the keyhole, riveted to his back plate
  O.litG(C, () => C.raw(`<ellipse cx="${f(ent[0] + 4)}" cy="${f(ent[1])}" rx="9" ry="17" fill="#b08a3a" stroke="#1a1006" stroke-width="2.4"/><circle cx="${f(ent[0] + 4)}" cy="${f(ent[1] - 11)}" r="2" fill="#f0d890"/><circle cx="${f(ent[0] + 4)}" cy="${f(ent[1] + 11)}" r="2" fill="#f0d890"/><rect x="${f(ent[0])}" y="${f(ent[1] - 3)}" width="6" height="6" fill="#1a1006"/>`));
  // ---- frost on his shoulders and helm (the upper chain of their outlines), cracking off: chips falling from it
  const upper = pg => { const xs = pg.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), out = []; for (let i = 0; i <= 16; i++) { const x = x0 + (x1 - x0) * i / 16, ys = []; for (let a = 0, b = pg.length - 1; a < pg.length; b = a++) { const p = pg[a], q = pg[b]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) ys.push(p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])); } if (ys.length) out.push([x, Math.min(...ys)]); } return out; };
  // only where the chain lies near level (the helm's crown, the pauldron's top): frost settles on tops, not down a back
  const level = ch => { const out = []; for (let i = 1; i < ch.length; i++) if (Math.abs(ch[i][1] - ch[i - 1][1]) < Math.abs(ch[i][0] - ch[i - 1][0]) * 0.7) out.push(ch[i - 1], ch[i]); return out; };
  const helm = level(upper(B.pts('head'))), paul = level(upper(B.pts('upperarm_n')));
  if (helm.length > 2) P.rime(C, helm.slice(0, Math.ceil(helm.length * 0.7)), 14);
  if (paul.length > 2) P.rime(C, paul, 14);
  const crust = helm.length > 2 ? helm : paul;
  // where it has already cracked away, the bare plate shows; chips of it falling clear
  [[0.7, 30, 0.8], [0.8, 64, 1], [0.9, 40, 0.7], [0.75, 100, 0.9]].forEach(([t, dy, k], i) => { const q = crust[Math.min(crust.length - 1, Math.floor(crust.length * t))], p = [q[0] + 14 + 10 * i, q[1] + dy];
    C.raw(`<path d="M${f(p[0] - 8 * k)},${f(p[1])}L${f(p[0] - 2 * k)},${f(p[1] - 7 * k)}L${f(p[0] + 9 * k)},${f(p[1] - 3 * k)}L${f(p[0] + 5 * k)},${f(p[1] + 6 * k)}Z" fill="#e4f2fa" stroke="#2a3a48" stroke-width="1.6"/><path d="M${f(p[0])},${f(p[1] - 10 * k)}l0,${f(-18 * k)}" stroke="#e4f2fa" stroke-width="1.4" opacity="0.4"/>`); });
  // ---- a cut in his back plate just below the key; beads of his blood flying back UP into it, each with the streak of
  // its rise below it (rewound), none left on the plate under it
  const cutC = [ent[0] + 16, ent[1] + 46], cut = [[cutC[0] - 4, cutC[1] - 12], [cutC[0] + 20, cutC[1] + 10]];
  C.raw(`<path d="M${f(cut[0][0])},${f(cut[0][1])}Q${f(cutC[0] + 2)},${f(cutC[1] + 2)} ${f(cut[1][0])},${f(cut[1][1])}" stroke="#2a0402" stroke-width="7" stroke-linecap="round"/><path d="M${f(cut[0][0])},${f(cut[0][1])}Q${f(cutC[0] + 2)},${f(cutC[1] + 2)} ${f(cut[1][0])},${f(cut[1][1])}" stroke="#a01410" stroke-width="3" stroke-linecap="round"/>`);
  [[-18, 22, 4.5], [-6, 44, 4], [-24, 66, 3.5], [-10, 92, 3]].forEach(([dx, dy, rr]) => { const p = [cutC[0] + dx, cutC[1] + dy];
    C.raw(`<path d="M${f(p[0])},${f(p[1] + rr + 2)}L${f(p[0] - 2)},${f(p[1] + rr + 20)}" stroke="#c02a1e" stroke-width="${f(rr * 0.7)}" stroke-linecap="round" opacity="0.35"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(rr)}" fill="#8a0a06" stroke="#240302" stroke-width="1.4"/><circle cx="${f(p[0] - rr * 0.35)}" cy="${f(p[1] - rr * 0.35)}" r="${f(rr * 0.3)}" fill="#f4d0c8"/>`); });
  // ---- the turn: two arcs round the bow, the way it is being wound (back)
  const bc = H.at(c), rr = ro * 1.35; [[-200, -110], [-20, 70]].forEach(([a0, a1]) => { const pts = []; for (let i = 0; i <= 12; i++) { const a = (a0 + (a1 - a0) * i / 12) * Math.PI / 180; pts.push([bc[0] + Math.cos(a) * rr, bc[1] + Math.sin(a) * rr * 1.1]); }
    O.wake(C, pts.slice().reverse(), 7, '#f0d890', { lines: 2, op: 0.55, lite: '#fff4d0' }); });
  // ---- her near arm and fist on the bow
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ fN, fa, d: bn.d, ent, tb, bc }));
  C._R = R; return C.svg();
};
