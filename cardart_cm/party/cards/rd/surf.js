'use strict';
// surf.js: effects laid on the REAL surfaces of a library cut-out. Nothing here is placed by a guessed coordinate: every
// line and region comes from trace/<id>.json, which trace/trace.py measures from the cut-out's own pixels (its iron
// hoops, its rim, its water, its lid) and which is checked by eye in trace/<id>_dbg.jpg. (Cole, 2026-12-11: the snow
// layers "still do not wrap with the curvature of the barrel. They still read as just horizontal lines.")
const P = require('./r2parts'), CK = require('../card_kit'), { f, INK } = require('./kit');
const CM = '/home/claude/cardart_cm';
const feats = id => require(`${CM}/trace/${id}.json`);
// pl = the placement the object was drawn with: { at, h, rot, flip }
const map = (id, pl, pts) => pts.map(q => P.objPt(id, pl.at, pl.h, pl.rot || 0, q, pl.flip));
// a traced band's edge ('top' | 'bot') as card points; a..b is the part of its length to keep
function bandLine(id, pl, i, key = 'top', { a = 0, b = 1 } = {}) { const L = feats(id).bands[i][key], n = L.length; return map(id, pl, L.slice(Math.round(a * (n - 1)), Math.round(b * (n - 1)) + 1)); }
function line(id, pl, name, { a = 0, b = 1 } = {}) { const L = feats(id).lines[name], n = L.length; return map(id, pl, L.slice(Math.round(a * (n - 1)), Math.round(b * (n - 1)) + 1)); }
function region(id, pl, name) { return map(id, pl, feats(id).regions[name]); }
const D = (pp, close) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (close ? 'Z' : '');
// smooth random along a polyline: a value 0..1 per point that drifts slowly (lumps, not jitter)
function lumps(r, n, every = 4) { const k = []; for (let i = 0; i <= Math.ceil(n / every) + 1; i++) k.push(r()); return Array.from({ length: n }, (_, i) => { const t = i / every, a = Math.floor(t), u = t - a, s = (1 - Math.cos(u * Math.PI)) / 2; return k[a] * (1 - s) + k[a + 1] * s; }); }
const upNormals = q => q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]) || 1; let n = [d[1] / L, -d[0] / L]; if (n[1] > 0) n = [-n[0], -n[1]]; return n; });

// snow lying on a ledge: it sits ON the line pts (the ledge's real upper edge), heaped in soft lumps, thinning to
// nothing at both ends, with a cold shadow along its foot and a lit top
function snowLedge(C, pts, w = 12, { ends = 0.14, out } = {}) { const r = C.r, q0 = CK.catmull(pts, 4); if (q0.length < 3) return;
  // resample evenly (every ~7 px) so the heap's lumps are soft and regular in size whatever the trace's spacing
  const q = [q0[0]]; let acc = 0; for (let i = 1; i < q0.length; i++) { acc += Math.hypot(q0[i][0] - q0[i - 1][0], q0[i][1] - q0[i - 1][1]); if (acc >= 7) { q.push(q0[i]); acc = 0; } } const n = q.length; if (n < 3) return;
  let N = upNormals(q); if (out) N = N.map((nn, i) => (nn[0] * (q[i][0] - out[0]) + nn[1] * (q[i][1] - out[1]) < 0 ? [-nn[0], -nn[1]] : nn));
  const lm = lumps(r, n, 4), topS = [], foot = [];
  q.forEach((p, i) => { const t = i / (n - 1), e = Math.min(1, Math.min(t, 1 - t) / ends), h = w * (0.5 + 0.7 * lm[i]) * Math.sqrt(e);
    topS.push([p[0] + N[i][0] * h, p[1] + N[i][1] * h]); foot.push([p[0] - N[i][0] * 1.5, p[1] - N[i][1] * 1.5]); });
  const top = CK.catmull(topS, 3), footS = CK.catmull(foot, 3), m = Math.min(top.length, footS.length);
  const mid = top.slice(0, m).map((p, i) => [footS[i][0] + (p[0] - footS[i][0]) * 0.36, footS[i][1] + (p[1] - footS[i][1]) * 0.36]);
  C.raw(`<path d="${D(top.concat(footS.slice().reverse()), true)}" fill="#f2f6f8" stroke="#27323c" stroke-width="2.2" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D(mid.concat(footS.slice(0, m).reverse()), true)}" fill="#9db3c4" opacity="0.8"/>`);
  C.raw(`<path d="${D(top.slice(3, top.length - 3).map((p, i) => [p[0], p[1] + 3]))}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>`);
}
// hoar frost over a band of metal or wood between its two real edges: a pale glaze, thicker toward the upper edge, with
// small frost crystals scattered in it
function frostBand(C, top, bot, { op = 0.62, n = 0.5 } = {}) { const r = C.r, a = CK.catmull(top, 3), b = CK.catmull(bot, 3), m = Math.min(a.length, b.length);
  const A = a.slice(0, m), B = b.slice(0, m), half = A.map((p, i) => [(p[0] + B[i][0]) / 2, (p[1] + B[i][1]) / 2]);
  C.raw(`<path d="${D(A.concat(B.slice().reverse()), true)}" fill="#d6e4ed" opacity="${op}"/><path d="${D(A.concat(half.slice().reverse()), true)}" fill="#f4f8fa" opacity="${f(op * 0.55)}"/>`);
  let s = ''; for (let i = 1; i < m - 1; i++) for (let k = 0; k < 2; k++) { if (r() > n) continue; const t = r(), p = [A[i][0] + (B[i][0] - A[i][0]) * t + (r() - 0.5) * 6, A[i][1] + (B[i][1] - A[i][1]) * t], z = 1.2 + r() * 1.8;
    s += `<path d="M${f(p[0] - z)},${f(p[1])}L${f(p[0])},${f(p[1] - z)}L${f(p[0] + z)},${f(p[1])}L${f(p[0])},${f(p[1] + z)}Z"/>`; }
  C.raw(`<g fill="#ffffff" opacity="0.8">${s}</g>`);
}
// a layer of snow lying on a flat face (a lid, a table top): poly is the face's real outline. The layer has thickness:
// its top is the face lifted by t, its near edge shows the cold side of the layer, and its outline is lumpy
function snowCap(C, poly, { t = 26, droop = 7 } = {}) { const r = C.r;
  // split the face's outline at its leftmost and rightmost points into the far rim (upper chain) and near rim (lower)
  let il = 0, ir = 0; poly.forEach((p, i) => { if (p[0] < poly[il][0]) il = i; if (p[0] > poly[ir][0]) ir = i; });
  const chain = (a, b) => { const o = []; for (let i = a; ; i = (i + 1) % poly.length) { o.push(poly[i]); if (i === b) break; } return o; };
  let c1 = chain(il, ir), c2 = chain(ir, il).reverse(); const my = a => a.reduce((s2, p) => s2 + p[1], 0) / a.length; if (my(c1) > my(c2)) [c1, c2] = [c2, c1];
  const far = CK.catmull(c1, 3), near = CK.catmull(c2, 3), lf = lumps(r, far.length, 7), ln = lumps(r, near.length, 6);
  // the heap's crest: the far rim lifted into a low dome, in two or three soft lobes; its foot: the near rim, where the
  // snow droops a little over the edge in places
  const crest = far.map((p, i) => { const u = i / (far.length - 1); return [p[0], p[1] - t * Math.pow(Math.sin(Math.PI * u), 0.72) * (0.78 + 0.3 * lf[i])]; });
  const foot = near.map((p, i) => { const u = i / (near.length - 1); return [p[0], p[1] + droop * Math.sin(Math.PI * u) * (ln[i] > 0.55 ? (ln[i] - 0.3) * 2.2 : 0.25)]; });
  const body = crest.concat(foot.slice().reverse());
  const xs = body.map(p => p[0]), ys = body.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0;
  const cid = 'sc' + Math.round(r() * 1e6); C.def(`<clipPath id="${cid}"><path d="${D(body, true)}"/></clipPath>`);
  C.raw(`<path d="${D(body, true)}" fill="#f6f9fb" stroke="#27323c" stroke-width="2.4" stroke-linejoin="round"/>`);
  // shade: the heap turns away from the light along its foot and its right side; hollows between the lobes; lit crest
  let s = `<path d="${D(foot.map(p => [p[0], p[1] - H * 0.02]))}" fill="none" stroke="#9db3c4" stroke-width="${f(H * 0.34)}" stroke-linecap="round" opacity="0.75"/>`;
  s += `<ellipse cx="${f(x1 - W * 0.1)}" cy="${f(y0 + H * 0.5)}" rx="${f(W * 0.2)}" ry="${f(H * 0.5)}" fill="#9db3c4" opacity="0.55"/>`;
  s += `<ellipse cx="${f(x0 + W * 0.42)}" cy="${f(y0 + H * 0.62)}" rx="${f(W * 0.16)}" ry="${f(H * 0.1)}" fill="#b4c7d5" opacity="0.5"/>`;
  s += `<path d="${D(crest.slice(4, Math.round(crest.length * 0.62)).map(p => [p[0] + 2, p[1] + 5]))}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`;
  C.raw(`<g clip-path="url(#${cid})">${s}</g>`);
}
// a bank of snow lying on the floor from x0 to x1: heaped, lumpy, lit along its top, cold underneath; its foot runs off
// the bottom of the frame so it never shows a straight lower edge
function bank(C, x0, x1, y = 596, hgt = 26) { const r = C.r, n = Math.max(8, Math.round((x1 - x0) / 30)), lm = lumps(r, n + 1, 2), top = [];
  for (let i = 0; i <= n; i++) { const t = i / n; top.push([x0 + (x1 - x0) * t, y - hgt * Math.pow(Math.sin(Math.PI * t), 0.9) * (0.45 + 0.85 * lm[i])]); }
  top[0][1] = 640; top[n][1] = 640; top[1][1] = Math.max(top[1][1], y + 4); top[n - 1][1] = Math.max(top[n - 1][1], y + 4); const T = CK.catmull(top, 5), body = T.concat([[x1, 640], [x0, 640]]);
  C.raw(`<path d="${D(body, true)}" fill="#f4f7f9" stroke="#27323c" stroke-width="2.4" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D(T.map(p => [p[0], p[1] + 10]).concat([[x1, 640], [x0, 640]]), true)}" fill="#a3b8c8" opacity="0.65"/>`);
  C.raw(`<path d="${D(T.slice(2, T.length - 2).map(p => [p[0], p[1] + 3.2]))}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`);
}
// snow settled on a foe: a thin layer along the top of its hood (and never its face), following the hood's outline
function snowFoe(C, F, d = 1) { const r = C.r, { smooth } = require('./kit'), H = 600 * F.s, top = F.top, bk = -F.facing;   // bk: +1 when the back of its hood is to the right
  // clipped to the foe's own silhouette, so the snow is exactly as wide as the hood it lies on: a cap over the crown,
  // running further down the back of the hood than the face side, its lower edge lumpy
  const cid = 'sf' + Math.round(r() * 1e6); C.def(`<clipPath id="${cid}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`);
  const n = 9, lm = lumps(r, n + 1, 2), low = []; for (let i = 0; i <= n; i++) { const u = i / n, x = top[0] + (u - 0.5) * 0.36 * H * bk, dep = (0.028 + 0.075 * u * u) * H * d * (0.75 + 0.5 * lm[i]); low.push([x, top[1] + dep]); }
  const L = CK.catmull(low, 4), body = L.concat([[L[L.length - 1][0], top[1] - 30], [L[0][0], top[1] - 30]]);
  C.raw(`<g clip-path="url(#${cid})"><path d="${D(body, true)}" fill="#f4f7f9"/><path d="${D(L)}" fill="none" stroke="#9db3c4" stroke-width="${f(0.022 * H)}" stroke-linecap="round" opacity="0.9"/><path d="${D(L.map(p => [p[0], p[1] + 0.012 * H]))}" fill="none" stroke="#27323c" stroke-width="1.6" opacity="0.8"/></g>`);
}
// water frozen in a vessel: poly is the water's real outline. Hard pale ice with its thickness showing as a darker
// ring just inside the edge, cracks running out from one point, a sheen, and snow dusted along its far side
function iceFace(C, poly, { cracks = 5 } = {}) { const r = C.r, q = CK.catmull(poly.concat([poly[0]]), 3).slice(0, -1), c = q.reduce((s2, p) => [s2[0] + p[0] / q.length, s2[1] + p[1] / q.length], [0, 0]);
  const xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0;
  const cid = 'if' + Math.round(r() * 1e6); C.def(`<clipPath id="${cid}"><path d="${D(q, true)}"/></clipPath>`);
  const inner = k => q.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]);
  let s = `<path d="${D(q, true)}" fill="#6f8fa6"/><path d="${D(inner(0.93).map(p => [p[0], p[1] - H * 0.03]), true)}" fill="#b4d4e6"/><path d="${D(inner(0.55).map(p => [p[0] - W * 0.08, p[1] - H * 0.02]), true)}" fill="#cfe6f2" opacity="0.7"/>`;
  // snow dust lying along the far side, lumpy
  const far = q.filter(p => p[1] < c[1]).sort((a, b) => a[0] - b[0]), lm = lumps(r, far.length, 5);
  s += `<path d="${D(far.concat(far.slice().reverse().map((p, i) => [p[0], p[1] + H * (0.05 + 0.1 * lm[far.length - 1 - i])])), true)}" fill="#f6f9fb" opacity="0.95"/>`;
  // cracks: from one point, each a broken line with a branch, darker than the ice, with a white edge beside it
  const o = [c[0] - W * 0.08, c[1] + H * 0.08];
  for (let k = 0; k < cracks; k++) { const a = (k / cracks) * 6.283 + r() * 0.7, L = (0.25 + 0.3 * r()), pts = [o]; for (let j = 1; j <= 3; j++) pts.push([o[0] + Math.cos(a + (r() - 0.5) * 0.5) * W * L * j / 3, o[1] + Math.sin(a + (r() - 0.5) * 0.5) * H * L * 1.5 * j / 3]);
    s += `<path d="${D(pts)}" fill="none" stroke="#ffffff" stroke-width="3.4" opacity="0.7" stroke-linejoin="round"/><path d="${D(pts)}" fill="none" stroke="#3f5a6c" stroke-width="1.7" stroke-linejoin="round"/>`;
    const m = pts[2]; s += `<path d="M${f(m[0])},${f(m[1])}l${f(Math.cos(a + 0.9) * W * 0.07)},${f(Math.sin(a + 0.9) * H * 0.14)}" fill="none" stroke="#3f5a6c" stroke-width="1.3"/>`; }
  s += `<path d="M${f(x0 + W * 0.2)},${f(c[1] + H * 0.2)}L${f(x0 + W * 0.5)},${f(c[1] + H * 0.12)}" stroke="#ffffff" stroke-width="${f(H * 0.05)}" stroke-linecap="round" opacity="0.8"/>`;
  C.raw(`<g clip-path="url(#${cid})">${s}</g><path d="${D(q, true)}" fill="none" stroke="#27323c" stroke-width="2.4" stroke-linejoin="round"/>`);
}
// the lower (near) or upper (far) chain of a region's outline, left to right: its near rim or far rim
function chainOf(poly, which = 'near') { let il = 0, ir = 0; poly.forEach((p, i) => { if (p[0] < poly[il][0]) il = i; if (p[0] > poly[ir][0]) ir = i; });
  const ch = (a, b) => { const o2 = []; for (let i = a; ; i = (i + 1) % poly.length) { o2.push(poly[i]); if (i === b) break; } return o2; };
  let c1 = ch(il, ir), c2 = ch(ir, il).reverse(); const my = a => a.reduce((s2, p) => s2 + p[1], 0) / a.length; if (my(c1) > my(c2)) [c1, c2] = [c2, c1]; return which === 'near' ? c2 : c1; }
// hoar frost glazing a thin part (a leg, a bar, a chain) along its traced centre line pts; w is the part's width
function frostLine(C, pts, w = 8, { op = 0.6 } = {}) { const r = C.r, q = CK.catmull(pts, 3); let s = '';
  for (let i = 1; i < q.length - 1; i++) { if (r() > 0.45) continue; const z = 1.2 + r() * 1.6, p = [q[i][0] + (r() - 0.5) * w * 0.7, q[i][1]]; s += `<path d="M${f(p[0] - z)},${f(p[1])}L${f(p[0])},${f(p[1] - z)}L${f(p[0] + z)},${f(p[1])}L${f(p[0])},${f(p[1] + z)}Z"/>`; }
  C.raw(`<path d="${D(q)}" fill="none" stroke="#d6e4ed" stroke-width="${f(w)}" stroke-linecap="round" opacity="${op}"/><path d="${D(q.map(p => [p[0] - w * 0.22, p[1]]))}" fill="none" stroke="#ffffff" stroke-width="${f(w * 0.3)}" stroke-linecap="round" opacity="${f(op * 0.9)}"/><g fill="#ffffff" opacity="0.85">${s}</g>`);
}
// a slab of stone to lay things on: a top face seen from a little above (far edge shorter than the near edge) and a
// front face below it going off the bottom of the frame. The top face is lit and even, the front face is the shadow
// side; a worn lit edge between them, a few cracks and chips. Never a rectangle split down the middle.
// bottom: where the front face ends (default off the frame; give it for a ledge, sill or step: yNear + its thickness)
function slab(C, x0, x1, yFar, yNear, { col = '#77736a', inset = 54, bottom = 650 } = {}) { const r = C.r, j = a => a + (r() - 0.5) * 8;
  const far = [], near = []; for (let i = 0; i <= 6; i++) { const t = i / 6; far.push([x0 + inset + (x1 - x0 - 2 * inset) * t, j(yFar)]); near.push([x0 + (x1 - x0) * t, j(yNear)]); }
  const front = near.concat([[x1 - 6, bottom], [x0 + 6, bottom]]);
  C.cel(D(far.concat([near[6], [x1 - 6, bottom], [x0 + 6, bottom], near[0]]), true), col, { w: 5, shadow: D(front, true), sh: 'rgba(16,10,6,0.5)', hatch: 0.3, tone: 0.18 });
  C.raw(`<path d="${D(near)}" fill="none" stroke="#c9c2b2" stroke-width="3" stroke-linecap="round" opacity="0.7"/><path d="${D(near.map(p => [p[0], p[1] + 4]))}" fill="none" stroke="#140c08" stroke-width="2" opacity="0.6"/>`);
  for (let k = 0; k < 3; k++) { const x = x0 + (x1 - x0) * (0.15 + 0.3 * k + 0.1 * r()), y = yNear + 6, sc = Math.min(1, (bottom - yNear) / 60); C.raw(`<path d="M${f(x)},${f(y)}l${f(-6 + r() * 12)},${f((16 + r() * 10) * sc)}l${f(-8 + r() * 16)},${f((14 + r() * 12) * sc)}" fill="none" stroke="#140c08" stroke-width="2" opacity="0.7"/>`); }
  for (let k = 0; k < 2; k++) { const x = x0 + (x1 - x0) * (0.3 + 0.45 * k), y = yFar + (yNear - yFar) * 0.5; C.raw(`<path d="M${f(x)},${f(y)}l${f(30 + r() * 30)},${f(-4 + r() * 8)}l${f(20 + r() * 20)},${f(6 + r() * 6)}" fill="none" stroke="#2a221c" stroke-width="1.6" opacity="0.5"/>`); }
  return { yFar, yNear };
}
// a twisted rope along pts: inked, a shaded side, a lit side, and the lay of its strands as short slanted strokes
function rope(C, pts, w = 9, { col = '#b08c58', dark = '#4e3820', lite = '#e6d0a0', res = 10 } = {}) { const Pp = CK.catmull(pts, res), N = CK.normals(Pp), d = D(Pp);
  C.raw(`<path d="${d}" fill="none" stroke="#140a06" stroke-width="${f(w + 4.5)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D(Pp.map((q, i) => [q[0] + N[i][0] * w * 0.24, q[1] + N[i][1] * w * 0.24]))}" fill="none" stroke="${dark}" stroke-width="${f(w * 0.4)}" opacity="0.65"/><path d="${D(Pp.map((q, i) => [q[0] - N[i][0] * w * 0.26, q[1] - N[i][1] * w * 0.26]))}" fill="none" stroke="${lite}" stroke-width="${f(Math.max(1.2, w * 0.16))}" opacity="0.8"/>`);
  let acc = 0, s2 = ''; for (let i = 1; i < Pp.length; i++) { acc += Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]); if (acc > w * 0.8) { acc = 0; const q = Pp[i], n = N[i], u = [-n[1], n[0]];
    s2 += `M${f(q[0] + n[0] * w * 0.46 - u[0] * w * 0.28)},${f(q[1] + n[1] * w * 0.46 - u[1] * w * 0.28)}L${f(q[0] - n[0] * w * 0.46 + u[0] * w * 0.28)},${f(q[1] - n[1] * w * 0.46 + u[1] * w * 0.28)}`; } }
  C.raw(`<path d="${s2}" stroke="${dark}" stroke-width="1.3" opacity="0.85" fill="none"/>`); return Pp; }
// a knot in a rope at p: a tight lump of two crossing turns
function knot(C, p, r = 8, a = 0, { col = '#b08c58', dark = '#4e3820' } = {}) { P.at(C, p, a, r / 8, C2 => { C2.raw(`<ellipse cx="0" cy="0" rx="9.5" ry="8" fill="${col}" stroke="#140a06" stroke-width="2.6"/><path d="M-7,-3Q0,-8 7,-3M-7,3Q0,-2 7,3" fill="none" stroke="${dark}" stroke-width="1.8"/><path d="M-5,-5Q-1,-7 3,-6" fill="none" stroke="#e6d0a0" stroke-width="1.3"/>`); }); }
// a rope wound round a limb of a posed rig: turns of it cross the limb from edge to edge between joints a (near the
// body) and b, each slanting a little along the limb and bowed toward b so it reads as going round a cylinder; the
// ends of every turn tuck just past the limb's real edges. half = the limb's half-width (measured from its drawn
// polygons). Returns each turn's { c, p0, p1, n, u } for barbs and blood.
function wind(C, R, bone, ja, jb, { turns = 5, t0 = 0.14, t1 = 0.9, w = 9, slant = 0.5 } = {}) { const A = R.J(ja), B = R.J(jb), L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-u[1], u[0]];
  const pts = R.pts(bone), half = Math.max(...pts.map(q => Math.abs((q[0] - A[0]) * n[0] + (q[1] - A[1]) * n[1]))) * 0.92, out = [];
  for (let i = 0; i < turns; i++) { const t = t0 + (t1 - t0) * i / (turns - 1), c = [A[0] + u[0] * L * t, A[1] + u[1] * L * t], sl = w * slant * 1.6;
    const p0 = [c[0] - n[0] * (half + 2) - u[0] * sl, c[1] - n[1] * (half + 2) - u[1] * sl], p1 = [c[0] + n[0] * (half + 2) + u[0] * sl, c[1] + n[1] * (half + 2) + u[1] * sl], m = [c[0] + u[0] * w * 0.7, c[1] + u[1] * w * 0.7];
    rope(C, [p0, [(p0[0] + m[0]) / 2 + u[0] * w * 0.3, (p0[1] + m[1]) / 2 + u[1] * w * 0.3], m, [(p1[0] + m[0]) / 2 + u[0] * w * 0.2, (p1[1] + m[1]) / 2 + u[1] * w * 0.2], p1], w); out.push({ c, p0, p1, m, n, u }); }
  return out; }
// find the two arm angles that put a rig's hand nearest a target: scans the shoulder and elbow within their limits.
// base = the rest of the pose; side '_n' or '_f'; target = card point for the centre of the fist. Returns the pose.
function reach(cls, base, o, side, target, { sh = [-150, 40], el = [0, 135], step = 5 } = {}) { const { rigFig } = require('./rig'), Kit = require('./kit'); let best = null;
  for (let a = sh[0]; a <= sh[1]; a += step) for (let b = el[0]; b <= el[1]; b += step) { const pose = Object.assign({}, base, { ['upperarm' + side]: a, ['forearm' + side]: b }), R = rigFig(new Kit.Card('x', { back: false }), cls, pose, o), bb = R.bbox('hand' + side), c = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2], d = Math.hypot(c[0] - target[0], c[1] - target[1]);
    if (!best || d < best.d) best = { d, pose, c }; }
  return best; }
// one icicle that has snapped off and is falling (or has just struck): the same ice as the hanging ones, point down
// from p, its broken top jagged, and the streak of its fall above it. fall = length of that streak (0 = at rest)
function iceDart(C, p, L = 60, { fall = 70, w = 9, lean = 0 } = {}) { const r = C.r, A = [], B = []; for (let m = 0; m <= 10; m++) { const t = m / 10, ww = w * Math.pow(1 - t, 0.6) * (1 + 0.14 * Math.sin(t * 12 + p[0])), y = p[1] + L * t, x = p[0] + lean * L * t; A.push([x - ww, y]); B.push([x + ww, y]); }
  const topJ = [[p[0] - w, p[1]], [p[0] - w * 0.4, p[1] - 5], [p[0], p[1] + 1], [p[0] + w * 0.5, p[1] - 6], [p[0] + w, p[1]]];
  if (fall) for (const dx of [-w * 0.5, w * 0.4]) C.raw(CK.drybrush(r, [[p[0] + dx - lean * fall, p[1] - 10 - fall * (0.7 + 0.5 * r())], [p[0] + dx, p[1] - 10]], 3.5, '#e8f0f4', { dry: 1, body: false, op: 0.5, bristles: 3 }));
  C.raw(`<path d="${D(topJ.concat(B.slice(1), A.slice(1).reverse()), true)}" fill="#dcecf4" fill-opacity="0.95" stroke="#1a2630" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f(p[0] + w * 0.2)},${f(p[1] + 4)}L${f(p[0] + lean * L * 0.8 + w * 0.1)},${f(p[1] + L * 0.8)}" stroke="#7a9aac" stroke-width="${f(w * 0.5)}" opacity="0.5"/><path d="M${f(p[0] - w * 0.5)},${f(p[1] + 5)}L${f(p[0] - w * 0.15 + lean * L * 0.6)},${f(p[1] + L * 0.6)}" stroke="#ffffff" stroke-width="1.6" opacity="0.9"/>`); }
// ==== the exhaust set's materials (house rules: embers orange, about rgb 178,86,26, never red; char black-brown with a
// broken ember line; ash grey and lying on a surface)
const EMBER = '#b2561a', EMBER_HOT = '#f0a040', CHAR = '#1e1410', ASH = '#74777c', ASH_D = '#3e4046', ASH_L = '#b4b8be';
// one live coal or cinder at p: a dark crusted lump, orange showing through the cracks between its plates, a soft glow
function ember(C, p, r = 9, { glow = true } = {}) { const rr = C.r, body = CK.blob(rr, p, r, 9, 0.5, 0.85);
  if (glow) C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * 3.2)}" fill="${EMBER_HOT}" opacity="0.4" filter="url(#soft)"/>`);
  let s = `<path d="${D(body, true)}" fill="${EMBER}" stroke="#140a06" stroke-width="2"/><path d="${D(CK.blob(rr, [p[0] - r * 0.1, p[1] - r * 0.1], r * 0.55, 7, 0.4, 0.8), true)}" fill="${EMBER_HOT}" opacity="0.9"/>`;
  for (let k = 0; k < 3; k++) { const a = rr() * 6.283, q = [p[0] + Math.cos(a) * r * 0.45, p[1] + Math.sin(a) * r * 0.4]; s += `<path d="${D(CK.blob(rr, q, r * (0.3 + rr() * 0.18), 6, 0.5, 0.8), true)}" fill="#2a1a12" stroke="#140a06" stroke-width="1"/>`; }
  C.raw(s); }
// a heap of ash and cinders on the floor from x0 to x1 (or against the foot of something): grey, lumpy, lit along its
// top, darker underneath, clinker lumps in it; live = how many cinders still glow in it
function ashBank(C, x0, x1, y = 596, hgt = 30, { live = 4, peak = 0.5 } = {}) { const r = C.r, n = Math.max(8, Math.round((x1 - x0) / 34)), lm = lumps(r, n + 1, 3), top = [];
  for (let i = 0; i <= n; i++) { const t = i / n, sh = Math.pow(Math.sin(Math.PI * Math.pow(t, peak < 0.5 ? 0.6 : peak > 0.5 ? 1.5 : 1)), 0.8); top.push([x0 + (x1 - x0) * t, y - hgt * sh * (0.72 + 0.4 * lm[i])]); }
  top[0][1] = 640; top[n][1] = 640; const T = CK.catmull(top, 5);
  C.raw(`<path d="${D(T.concat([[x1, 640], [x0, 640]]), true)}" fill="${ASH}" stroke="#1a1410" stroke-width="2.6" stroke-linejoin="round"/><path d="${D(T.map(p => [p[0], p[1] + hgt * 0.42]).concat([[x1, 640], [x0, 640]]), true)}" fill="${ASH_D}" opacity="0.75"/><path d="${D(T.slice(3, T.length - 3).map(p => [p[0], p[1] + 3.4]))}" fill="none" stroke="${ASH_L}" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>`);
  // clinker and flakes lying in it
  for (let k = 0; k < Math.round((x1 - x0) / 46); k++) { const i = 4 + Math.floor(r() * (T.length - 8)), q = [T[i][0], T[i][1] + 8 + r() * hgt * 0.5]; C.raw(`<path d="${D(CK.blob(r, q, 4 + r() * 5, 6, 0.5, 0.8), true)}" fill="${r() < 0.5 ? '#3a342e' : '#6a655e'}" stroke="#1a1410" stroke-width="1.2"/>`); }
  const lives = []; for (let k = 0; k < live; k++) { const i = 5 + Math.floor(r() * (T.length - 10)), q = [T[i][0], T[i][1] + 7 + r() * hgt * 0.35]; ember(C, q, 6 + r() * 5); lives.push(q); }
  return { top: T, lives }; }
// char along a real edge of something burnt (card points): a ragged black-brown band on the inner side of the line,
// with a broken line of ember along its border
function charOn(C, pts, w = 16, { inward } = {}) { const r = C.r, q = CK.catmull(pts, 4), n = q.length; if (n < 3) return; let N = upNormals(q); if (inward) N = N.map((nn, i) => (nn[0] * (inward[0] - q[i][0]) + nn[1] * (inward[1] - q[i][1]) < 0 ? [-nn[0], -nn[1]] : nn));
  const lm = lumps(r, n, 3), inn = q.map((p, i) => [p[0] + N[i][0] * w * (0.5 + 0.9 * lm[i]), p[1] + N[i][1] * w * (0.5 + 0.9 * lm[i])]);
  C.raw(`<path d="${D(q.concat(inn.slice().reverse()), true)}" fill="${CHAR}" stroke="#0c0806" stroke-width="1.6" stroke-linejoin="round"/>`);
  let s = ''; for (let i = 1; i < n - 2; i++) { if (r() < 0.45) continue; s += `M${f(inn[i][0])},${f(inn[i][1])}L${f(inn[i + 1][0])},${f(inn[i + 1][1])}`; }
  C.raw(`<path d="${s}" fill="none" stroke="${EMBER_HOT}" stroke-width="2.6" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/><path d="${s}" fill="none" stroke="${EMBER}" stroke-width="2" stroke-linecap="round"/>`); }
// smoke drifting along pts (from its source to where it thins out): soft rolling billows that grow and fade along the
// way, painted with the dry-brush billow; col = its colour (grey by default; a course's colour for inked smoke)
function smoke(C, pts, w = 36, { col = '#8a857c', shade = '#3a3530', op = 0.55, lit = null } = {}) { const r = C.r, q = CK.catmull(pts, 8), m = Math.max(5, Math.round(q.length / 2)); let a = '', b = '', c = '';
  // lit top = the smoke's own colour lifted toward white (a fixed warm cream turned grey smoke tan on dark cards)
  const hi = lit || (/^#[0-9a-f]{6}$/i.test(col) ? '#' + [1, 3, 5].map(k => { const v = parseInt(col.slice(k, k + 2), 16); return Math.round(v + (255 - v) * 0.45).toString(16).padStart(2, '0'); }).join('') : '#e8e2d6');
  // soft overlapping rolls that swell and thin out along the drift: a shaded underside, a lighter body, a pale lit top
  for (let k = 0; k < m; k++) { const t = k / (m - 1), p = q[Math.round(t * (q.length - 1))], ww = w * (0.45 + 1.0 * Math.sqrt(t)) * (0.8 + 0.4 * r()), x = p[0] + (r() - 0.5) * ww * 0.5, y = p[1] + (r() - 0.5) * ww * 0.3, o2 = op * (1 - t * 0.75);
    a += `<ellipse cx="${f(x + ww * 0.1)}" cy="${f(y + ww * 0.16)}" rx="${f(ww * 0.62)}" ry="${f(ww * 0.5)}" fill="${shade}" opacity="${f(o2 * 0.7)}"/>`; b += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(ww * 0.6)}" ry="${f(ww * 0.48)}" fill="${col}" opacity="${f(o2)}"/>`; c += `<ellipse cx="${f(x - ww * 0.16)}" cy="${f(y - ww * 0.16)}" rx="${f(ww * 0.3)}" ry="${f(ww * 0.2)}" fill="${hi}" opacity="${f(o2 * 0.5)}"/>`; }
  C.raw(`<g filter="url(#soft)">${a}${b}</g><g filter="url(#soft)">${c}</g>`); }
// icicles hanging from a real lower edge (card points), straight down
function iciclesOn(C, pts, L = 40) { P.icicles(C, pts, L); }
module.exports = { ember, ashBank, charOn, smoke, EMBER, EMBER_HOT, CHAR, ASH, iceDart, rope, knot, wind, reach, slab, frostLine, iceFace, chainOf, bank, snowFoe, feats, map, bandLine, line, region, snowLedge, frostBand, snowCap, iciclesOn, lumps, D };
// ---- a floor that dissolves into the backdrop (Cole, 2026-12-17: never a hard ruled horizon). Fills from the far edge
// y to the card's foot with col; the far band (band px) fades in from nothing, so no line marks where the floor ends.
// Returns the mask id, so a card can draw its own floor marks (boards, joints) under the same fade: C.raw(`<g mask=..>`).
function floorFade(C, y, { col = '#4a3826', op = 0.8, band = 70, foot = 612 } = {}) {
  const gid = 'ff' + C.id_(), mid = 'ffm' + C.id_(), mg = 'ffmg' + C.id_(), y0 = y - band * 0.45, y1 = y + band * 0.55;
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0.toFixed(1)}" x2="0" y2="${y1.toFixed(1)}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.6" stop-color="${col}" stop-opacity="${(op * 0.7).toFixed(2)}"/><stop offset="1" stop-color="${col}" stop-opacity="${op}"/></linearGradient>`
    + `<linearGradient id="${mg}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0.toFixed(1)}" x2="0" y2="${y1.toFixed(1)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>`
    + `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-20" y="${(y0 - 2).toFixed(1)}" width="1160" height="${(foot - y0 + 4).toFixed(1)}"><rect x="-20" y="${(y0 - 2).toFixed(1)}" width="1160" height="${(foot - y0 + 4).toFixed(1)}" fill="url(#${mg})"/></mask>`);
  C.raw(`<rect x="-20" y="${y0.toFixed(1)}" width="1160" height="${(foot - y0).toFixed(1)}" fill="url(#${gid})"/>`);
  return mid;
}
module.exports.floorFade = floorFade;
// the same fade as a mask alone, for a floor a card draws itself: C.raw(`<g mask="url(#${fadeMask(C, y)})">`) ... '</g>'
function fadeMask(C, y, band = 80) { const mid = 'fdm' + C.id_(), mg = 'fdmg' + C.id_(), y0 = y - band * 0.15, y1 = y + band;
  C.def(`<linearGradient id="${mg}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0.toFixed(1)}" x2="0" y2="${y1.toFixed(1)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="1200" height="700"><rect x="-40" y="-40" width="1200" height="700" fill="url(#${mg})"/></mask>`);
  return mid; }
module.exports.fadeMask = fadeMask;
