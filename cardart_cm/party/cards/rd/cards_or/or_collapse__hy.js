'use strict';
// Collapse. Chain: the foe stands crusted with what the Oracle laid on it (frost on its hood, void in it), its cleaver
// raised at her -> she closes both fists together at her breast -> a point of starless dark opens in the foe's chest
// -> the whole foe folds in toward that point: its outline bent inward in curved pleats, its hood dragged down onto it,
// its cleaver arm bent round toward it, and its frost torn off in shards that stream in with violet wisps (spend all
// Void and Frost; damage for each stack spent).
// Anchor: the dark point V, measured from the foe's own frame (O.foeMap, the same maths as hy.foe; checked against
// hy.foe's measured outline). Every part of the foe (its outline, its arm as a tube, its cleaver, its eyes) is built as
// points in that frame and passed through ONE warp: pulled toward V (more above it, so the hood drops; deeper at six
// pleat valleys, so the outline folds), swung round V (more near it, so the folds curve), the hem held on the floor.
// The pleat creases are the warped images of the straight lines from each valley to V, so they follow the same fold.
// The frost crust lies along the warped hood's own top chain; shards start on that crust and run in on spirals to V.
// Her two fists are solved (O.reach) to one point before her breast.
// Layers: sky -> floor shadows -> the warped body (fill, shade toward V, ridge light, pleat creases) -> the frost crust
// -> its eyes -> the warped arm and cleaver -> the dark point's glow -> wisps and shards on their spirals -> the dark
// point -> the Oracle -> her near fist again.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_collapse';
  const C = hy.card(id, { land: [400, 300] }); P.inkDefs(C);
  const floor = 606, at = [420, floor], h = 540, flip = true, M = O.foeMap('raise', at, h, flip), Fm = hy.foe(C, 'raise', { at, h, flip, measure: true });
  // check the frame against hy.foe's own measured outline
  { const bad = Fm.outline.map((q, i) => Math.hypot(q[0] - M.T([[-92, 0], [-98, -150], [-82, -320], [-62, -420], [-46, -462]][i] || [0, 0])[0], q[1] - M.T([[-92, 0], [-98, -150], [-82, -320], [-62, -420], [-46, -462]][i] || [0, 0])[1])).slice(0, 5); if (Math.max(...bad) > 0.5) throw new Error('foeMap off ' + bad); }
  const V = M.T([-4, -330]);
  const adiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  // ---- the body outline in the foe's frame (control points as hy.foe, a floor point closing the hem), dense
  const ctl = [...[[-92, 0], [-98, -150], [-82, -320], [-62, -420], [-46, -462]].map(M.T), ...[[-50, -500], [-44, -566], [-12, -600], [26, -592], [50, -548], [54, -486]].map(M.Hd), ...[[64, -430], [86, -320], [100, -150], [96, 0], [0, 0]].map(M.T)];
  const NS = 14, raw = CK.catmull([...ctl, ctl[0]], NS);
  // how far each outline point is pulled in (fraction of its distance to V): low at the corners (hem ends, shoulders),
  // the hood dragged in as one piece, and each side between two corners bowed deep in (a curved pleat)
  const segs = [[0, 3, 0.3, 0.44, 0.5], [3, 5, 0.44, 0.46, 0.06], [5, 10, 0.46, 0.46, 0.04], [10, 11, 0.46, 0.44, 0.06], [11, 14, 0.44, 0.3, 0.5], [14, 16, 0.3, 0.3, 0.05]], R0 = 34;
  const Aof = sp => { for (const [s0, s1, a0, a1, dp] of segs) if (sp >= s0 && sp <= s1) { const u = (sp - s0) / (s1 - s0); return a0 + (a1 - a0) * u + dp * Math.pow(Math.sin(Math.PI * u), 1.3); } return 0.1; };
  const prof = raw.map((q, i) => ({ th: Math.atan2(q[1] - V[1], q[0] - V[0]), r: Math.hypot(q[0] - V[0], q[1] - V[1]), A: Aof(i / NS) }));
  const field = th => prof.reduce((b, p) => Math.abs(adiff(p.th, th)) < Math.abs(adiff(b.th, th)) ? p : b, prof[0]);
  // the pull is toward the dark point's rim (R0): a point's distance beyond the rim shrinks by A (its direction's share),
  // fully at the outline and less inside it (k), so the sides pinch in to the rim and nothing crosses
  const warp = (q, sA = 1, sS = 1) => { const dx = q[0] - V[0], dy = q[1] - V[1], r = Math.hypot(dx, dy), th = Math.atan2(dy, dx); if (r <= R0) return q.slice();
    const pr = field(th), k = Math.pow(Math.min(1, (r - R0) / Math.max(1, pr.r - R0)), 0.3), r2 = R0 + (r - R0) * (1 - Math.min(0.74, pr.A) * k * sA), t2 = th + 0.8 * sS * Math.exp(-Math.pow((r - R0) / 120, 2)) * (flip ? 1 : -1);
    const p = [V[0] + Math.cos(t2) * r2, V[1] + Math.sin(t2) * r2], fy = Math.max(0, Math.min(1, (q[1] - V[1]) / (floor - V[1]))); p[1] += (q[1] - p[1]) * Math.pow(fy, 2.2) * Math.min(1, sA * 3); return p; };
  const ol = raw.map(q => warp(q)), d = smooth(ol, true, 0.5), fill = O.foeFill(C), ink = C.pal[3];
  const pole = sp => raw[Math.round(sp * NS) % raw.length];
  P.ground(C, at[0], 120, floor + 2, 0.55);
  // where it stood: its whole outline left as a faint after-image, and the drag of each part of its edge from there in
  // to where it is now (the same warp run from 0 to full strength), so the folding-in reads as a movement
  C.raw(`<path d="${smooth(raw, true, 0.5)}" fill="${fill}" opacity="0.16" stroke="${ink}" stroke-width="2" stroke-opacity="0.22" stroke-dasharray="10 8"/>`);
  for (let i = 0; i < raw.length; i += 9) { const q = raw[i]; if (q[1] > floor - 30) continue; const tr = []; for (let j = 0; j <= 12; j++) tr.push(warp(q, j / 12, j / 12));
    if (Math.hypot(tr[12][0] - q[0], tr[12][1] - q[1]) < 22) continue; O.wake(C, tr.slice().reverse(), 6, ink, { lines: 1, op: 0.22 }); }
  C.raw(`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="5" stroke-opacity="0.6" stroke-linejoin="round"/>`);
  const cid = 'fc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  C.raw(`<circle cx="${f(V[0])}" cy="${f(V[1])}" r="170" fill="${C.rad('rgba(0,0,0,0.85)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  // pleats: a crease from the deepest point of each bowed side runs in to V, and a ridge from each corner; both are the
  // warped images of the straight lines from those outline points to V, so they curve with the fold
  const ray = (q0, t1 = 0.9) => { const pts = []; for (let j = 0; j <= 24; j++) { const t = j / 24 * t1; pts.push(warp([q0[0] + (V[0] - q0[0]) * t, q0[1] + (V[1] - q0[1]) * t])); } return pts; };
  for (const sp of [0, 3, 5, 10, 11, 14]) { const rp = ray(pole(sp), 0.85); C.raw(`<path d="${O.D(CK.catmull(rp, 4))}" fill="none" stroke="${ink}" stroke-width="16" opacity="0.1" stroke-linecap="round"/><path d="${O.D(CK.catmull(rp, 4))}" fill="none" stroke="${ink}" stroke-width="3" opacity="0.5" stroke-linecap="round"/>`); }
  for (const sp of [1.5, 1.0, 2.2, 7.5, 12.5, 12.0, 13.2]) { const rp = ray(pole(sp)), off = sp < 7 ? [-4, -2] : [3, -3];
    C.raw(`<path d="${O.D(CK.catmull(rp, 4))}" fill="none" stroke="#050308" stroke-width="${sp % 1.5 === 0 || sp === 12.5 ? 7 : 4}" opacity="0.85" stroke-linecap="round"/><path d="${O.D(CK.catmull(rp.map(q => [q[0] + off[0], q[1] + off[1]]), 4))}" fill="none" stroke="${ink}" stroke-width="1.4" opacity="0.4"/>`); }
  C.raw('</g>');
  // ---- the frost crust along the warped hood's top chain
  const hoodW = ol.slice(5 * NS, 10 * NS + 1);
  const topC = hoodW.filter(q => q[1] < cenY(hoodW) + 6).sort((a, b) => a[0] - b[0]);
  function cenY(pp) { return pp.reduce((a, q) => a + q[1], 0) / pp.length; }
  P.rime(C, topC.filter((q, i) => i % 2 === 0), 12);
  // ---- its eyes, carried by the same warp
  const er = [7.5, 6.5]; [[-20, -532], [8, -534]].forEach(([x, y], i) => { const p = warp(M.Hd([x, y])); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(er[i] * M.s * 1.1)}" fill="${ink}" opacity="0.97"/>`); });
  // ---- the cleaver arm: shoulder -> elbow -> hand as a tube in the foe's frame, and the cleaver on the same frame;
  // both warped, so the raised arm is dragged round and down toward the point
  const F = [[-165, -505], [-112, -405]], sh = [-40, -430], aw = q => warp(q, 0.45, 1.2), jt = [], rr = []; for (let j = 0; j <= 16; j++) { const t = j / 16, a = t < 0.5 ? sh : F[0], b = t < 0.5 ? F[0] : F[1], u = t < 0.5 ? t * 2 : t * 2 - 1; jt.push(M.T([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); rr.push((t < 0.5 ? 30 - 6 * u : 24 - 6 * u) * M.s); }
  const armW = CK.catmull([...O.tube(jt, rr, 8), O.tube(jt, rr, 8)[0]], 3).map(aw);
  const w0 = F[1], e0 = F[0], uu = O.norm([w0[0] - e0[0], w0[1] - e0[1]]), nn = [-uu[1], uu[0]], cq = (a, b) => M.T([w0[0] + uu[0] * a + nn[0] * b, w0[1] + uu[1] * a + nn[1] * b]);
  const dens = (pp, n = 8) => { const out = []; for (let i = 0; i < pp.length; i++) { const a = pp[i], b = pp[(i + 1) % pp.length]; for (let j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return out; };
  const blade = dens([cq(4, -7), cq(100, -7), cq(112, 44), cq(34, 40), cq(8, 8)]).map(aw), bevel = dens([cq(30, 32), cq(104, 34), cq(112, 44), cq(34, 40)]).map(aw), edgeL = [cq(34, 40), cq(70, 42), cq(112, 44)].map(aw);
  if (process.env.OR_DBG) console.error(JSON.stringify({ V, blade: blade.filter((q, i) => i % 8 === 0).map(q => q.map(Math.round)), arm: armW.filter((q, i) => i % 10 === 0).map(q => q.map(Math.round)) }));
  K.lit(C, () => C.raw(`<path d="${smooth(armW, true, 0.5)}" fill="${fill}" stroke="${ink}" stroke-width="4" stroke-opacity="0.55"/>`
    + `<path d="${O.D(blade, true)}" fill="#a9afb8" stroke="#0a0a0c" stroke-width="3" stroke-linejoin="round"/><path d="${O.D(bevel, true)}" fill="#e4e8ee"/><path d="${smooth(edgeL, false, 0.5)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`));
  // the arm's own crease where it bends round
  { const mid = jt.slice(4, 14).map(aw); C.raw(`<path d="${O.D(CK.catmull(mid, 4))}" fill="none" stroke="#050308" stroke-width="2.5" opacity="0.5"/>`); }
  // ---- the dark point's glow, then the shards of frost and violet wisps streaming in along spirals
  C.raw(`<circle cx="${f(V[0])}" cy="${f(V[1])}" r="80" fill="${C.rad('rgba(190,140,255,0.5)', 'rgba(60,20,120,0)', 0.5, 0.5, 0.5)}"/>`);
  const spiral = (p0, turn, n = 18, r1 = 24) => { const r0 = Math.hypot(p0[0] - V[0], p0[1] - V[1]), a0 = Math.atan2(p0[1] - V[1], p0[0] - V[0]), pts = []; for (let j = 0; j <= n; j++) { const t = j / n, r = r0 * (1 - t) + r1 * t, a = a0 + turn * t; pts.push([V[0] + Math.cos(a) * r, V[1] + Math.sin(a) * r]); } return pts; };
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.9, r = 120, sp = spiral([V[0] + Math.cos(a) * r, V[1] + Math.sin(a) * r], 1.7, 22);
    O.wake(C, sp.slice(2).reverse(), 11, '#a070e0', { lines: 2, op: 0.5, lite: '#f0e0ff' }); }
  // a shard of frost: a long thin sliver of ice, jagged at its broken end, lit along one face, travelling point first
  const shard = (p, a, s) => { const pts = [[16, 0], [4, -4.5], [-6, -3.5], [-11, -6], [-14, -1], [-10, 3], [-3, 5]].map(q => [p[0] + (q[0] * Math.cos(a) - q[1] * Math.sin(a)) * s, p[1] + (q[0] * Math.sin(a) + q[1] * Math.cos(a)) * s]);
    C.raw(`<path d="${O.D(pts, true)}" fill="#d8eef8" stroke="#2a3a48" stroke-width="1.8" stroke-linejoin="round"/><path d="${O.D([pts[0], pts[1], pts[2], pts[3], p], true)}" fill="#ffffff" opacity="0.8"/><path d="${O.D([pts[0], p, pts[5], pts[6]], true)}" fill="#8aa8c0" opacity="0.55"/>`); };
  // shards leave the crust (its two ends and middle) and the shoulders, torn off and on their way in
  const eyes = [[-20, -532], [8, -534]].map(q => warp(M.Hd(q)));
  const src = [pole(1.2), pole(2.4), pole(12.2), pole(13.2), hoodW[0], hoodW[hoodW.length - 1]];
  src.forEach((q, k) => { const sp = spiral([q[0] + (q[0] < V[0] ? -14 : 14), q[1]], 1.0 + 0.1 * k, 18, 30); let i = Math.round((0.5 + 0.1 * (k % 3)) * (sp.length - 1));
    while (i < sp.length - 2 && eyes.some(e => Math.hypot(e[0] - sp[i][0], e[1] - sp[i][1]) < 34)) i++;
    O.wake(C, sp.slice(0, i + 1).reverse(), 10, '#cfe6f4', { lines: 2, op: 0.45, lite: '#ffffff' }); shard(sp[i], Math.atan2(sp[i + 1][1] - sp[i][1], sp[i + 1][0] - sp[i][0]), 1.3 + 0.35 * (k % 2)); });
  // its eyes again, over the wakes (they stay open)
  eyes.forEach((p, i) => C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f([7.5, 6.5][i] * M.s * 1.1)}" fill="${ink}" opacity="0.97"/>`));
  // ---- the point of starless dark: pure black with a hard edge, a thin bright ring where light bends round it
  C.raw(`<circle cx="${f(V[0])}" cy="${f(V[1])}" r="33" fill="none" stroke="#e8d4ff" stroke-width="3" opacity="0.85"/><circle cx="${f(V[0])}" cy="${f(V[1])}" r="30" fill="#000"/><circle cx="${f(V[0])}" cy="${f(V[1])}" r="40" fill="none" stroke="#b890f0" stroke-width="1.4" opacity="0.5"/>`);
  // ---- the Oracle at the right, turned to face it, both fists closed together before her breast
  const o = { at: [930, 470], scale: 1.22, mirror: true, hide: ['hourglass', 'robe_front'], hand: 'hand_n' }, base = { torso: -2, head: -10, hand_n: 0, hand_f: 0 };
  const tg = [852, 318], bn = O.reach(C, base, 'n', [tg[0] - 4, tg[1] - 6], o, { ua: [-90, 70], fa: [-40, 120] }), bf = O.reach(C, bn.pose, 'f', [tg[0] + 6, tg[1] + 8], o, { ua: [-120, 60], fa: [-140, 40] });
  const R = O.hero(C, bf.pose, o);
  P.ground(C, 930, 150, floor, 0.5);
  R.put(); R.over(['forearm_n', 'hand_n'], true);
  C._R = R; return C.svg();
};
