'use strict';
// Helpers for the batch-2 cards (docs/design/art-new-cards-02.md): night and lamplight, fires, rows of foes, and the
// props the kit lacks, all in the hybrid manner (ink line, cel tone, the figures' halo).
const { f, smooth, capsule, INK } = require('./kit');
const hy = require('./hy');
const P = require('./parts');

const id = (() => { let n = 0; return p => p + (++n); })();
const pt = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' L');
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };

// darkness over the whole frame, open around one or more lights: [[x, y, r], ...]; strength 0..1
function night(C, lights, strength = 0.72, col = '6,5,10') {
  const m = id('nm');
  const holes = lights.map(([x, y, r]) => { const g = id('ng'); return `<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"><stop offset="0" stop-color="#000"/><stop offset="0.45" stop-color="#000" stop-opacity="0.85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${g})"/>`; }).join('');
  C.def(`<mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/>${holes}</mask>`);
  C.raw(`<rect width="1120" height="612" fill="rgb(${col})" opacity="${strength}" mask="url(#${m})"/>`);
}
// a soft warm pool of light (screen blend, not dulled)
function glow(C, p, r, col = '#ffb050', op = 0.5) { C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="${col}" opacity="${op}" filter="url(#soft2)" style="mix-blend-mode:screen"/>`); }

// an open fire on the ground: crossed logs, tongues of flame, a few sparks
function fire(C, at, s = 1, { col = ['#ff9a2a', '#ffd060', '#fff2c0'] } = {}) {
  const [x, y] = at, k = s;
  glow(C, [x, y - 40 * k], 170 * k, '#ff8a2a', 0.45);
  for (const [a, b] of [[[-70, 6], [60, -10]], [[-56, -12], [70, 8]], [[-20, 10], [30, -18]]]) C.cel(capsule([x + a[0] * k, y + a[1] * k], [x + b[0] * k, y + b[1] * k], 11 * k, 10 * k), '#4a3020', { w: 3.5, rough: false });
  const tongue = (dx, hh, w, c) => C.fill(smooth([[x + (dx - w) * k, y - 4 * k], [x + (dx - w * 0.6) * k, y - hh * 0.5 * k], [x + (dx + w * 0.2) * k, y - hh * k], [x + (dx + w * 0.4) * k, y - hh * 0.45 * k], [x + (dx + w) * k, y - 4 * k]], true, 0.6), c, 1, `stroke="${INK}" stroke-width="${f(3 * k)}" stroke-linejoin="round"`);
  tongue(-26, 90, 26, col[0]); tongue(22, 110, 30, col[0]); tongue(-2, 150, 34, col[0]); tongue(0, 100, 20, col[1]); tongue(-16, 60, 12, col[2]); tongue(14, 70, 12, col[2]);
  for (const [dx, dy, r] of [[-40, -170, 3], [30, -200, 2.5], [8, -240, 2], [-14, -210, 2.2]]) C.raw(`<circle cx="${f(x + dx * k)}" cy="${f(y + dy * k)}" r="${f(r * k + 1)}" fill="${col[2]}"/>`);
}

// a row of foes: [{ pose, x, h, flip, ... }], drawn back to front (right to left, the far ones first)
function foes(C, list, feet = 610) { return list.slice().sort((a, b) => b.x - a.x).map(o => Object.assign({ o }, hy.foe(C, o.pose || 'stand', Object.assign({ at: [o.x, o.feet || feet], h: o.h || 420 }, o)))).sort((a, b) => a.o.x - b.o.x); }

// a strip of bandage across a part, from a to b, w wide
function bandage(C, a, b, w = 14) { C.cel(capsule(a, b, w / 2, w / 2), '#e8e0cc', { w: 3, rough: false }); const m = lerp(a, b, 0.5), u = unit(a, b); C.line(`M${f(m[0] - u[1] * w * 0.4)},${f(m[1] + u[0] * w * 0.4)}L${f(m[0] + u[1] * w * 0.4)},${f(m[1] - u[0] * w * 0.4)}`, { w: 1.6, col: '#8a7a60' }); }

// an open book seen from above and in front: two pages bowed up at the gutter, boards under them, lines of text
function book(C, c, w = 150, rot = -6, { pic = true, flat = 0.34 } = {}) {
  C.g(`translate(${f(c[0])},${f(c[1])}) rotate(${rot})`, G => {
    const hw = w / 2, hh = w * flat;
    G.cel(`M${-hw - 8},${hh * 0.2}L${-hw - 4},${hh + 10}L0,${hh + 16}L${hw + 4},${hh + 10}L${hw + 8},${hh * 0.2}L0,${hh * 0.5}Z`, '#5a2e1c', { w: 4, rough: false });
    for (const s of [-1, 1]) G.cel(`M0,${-hh + 6}C${s * hw * 0.3},${-hh - 8} ${s * hw * 0.8},${-hh - 4} ${s * hw},${-hh + 4}L${s * hw},${hh}C${s * hw * 0.7},${hh - 8} ${s * hw * 0.3},${hh - 4} 0,${hh + 8}Z`, '#e8dcc0', { w: 3.5, rough: false, shadow: `M0,${-hh + 6}C${s * 10},${-hh} ${s * 14},0 ${s * 12},${hh}L0,${hh + 8}Z`, sh: 'rgba(90,60,30,0.35)' });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { if (pic && s > 0 && i < 4) continue; const y = -hh + 14 + i * (hh * 2 - 22) / 6, x0 = s * 12, x1 = s * (hw - 10); G.line(`M${x0},${y}Q${(x0 + x1) / 2},${y - 4} ${x1},${y + (s > 0 ? -2 : 2)}`, { w: 2, col: '#6a5a48', op: 0.75 }); }
    if (pic) { const x = hw * 0.5, y = -hh * 0.35; G.raw(`<path d="M${x - 24},${y + 6}C${x - 14},${y - 10} ${x + 6},${y + 14} ${x + 24},${y - 4}" stroke="#3a2a20" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x - 24},${y + 6}C${x - 14},${y - 10} ${x + 6},${y + 14} ${x + 24},${y - 4}" stroke="#7a4a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`); }
    G.line(`M0,${-hh + 6}L0,${hh + 8}`, { w: 2.5, col: '#3a2a20' });
  });
}

// a small brass balance hanging from a ring: beam, two chains each side, two pans; tilt > 0 drops the right pan
function balance(C, ring, s = 1, tilt = 14) {
  const k = s, a = tilt * Math.PI / 180, top = [ring[0], ring[1] + 22 * k], hw = 64 * k;
  const L = [top[0] - Math.cos(a) * hw, top[1] - Math.sin(a) * hw], R = [top[0] + Math.cos(a) * hw, top[1] + Math.sin(a) * hw];
  const BR = '#b08a3a';
  C.raw(`<circle cx="${f(ring[0])}" cy="${f(ring[1])}" r="${f(8 * k)}" fill="none" stroke="${INK}" stroke-width="${f(6 * k)}"/><circle cx="${f(ring[0])}" cy="${f(ring[1])}" r="${f(8 * k)}" fill="none" stroke="${BR}" stroke-width="${f(3 * k)}"/>`);
  C.line(`M${f(ring[0])},${f(ring[1] + 8 * k)}L${f(top[0])},${f(top[1])}`, { w: 4 * k, col: BR });
  C.cel(capsule(L, R, 5 * k, 5 * k), BR, { w: 3, rough: false });
  C.raw(`<path d="M${f(top[0])},${f(top[1] - 16 * k)}L${f(top[0] - 5 * k)},${f(top[1])}L${f(top[0] + 5 * k)},${f(top[1])}Z" fill="${BR}" stroke="${INK}" stroke-width="2.5"/>`);
  const pans = [];
  for (const e of [L, R]) { const pan = [e[0], e[1] + 70 * k]; pans.push(pan);
    for (const s2 of [-1, 1]) C.line(`M${f(e[0])},${f(e[1])}L${f(pan[0] + s2 * 26 * k)},${f(pan[1])}`, { w: 2 * k, col: '#3a2a14' });
    C.cel(`M${f(pan[0] - 30 * k)},${f(pan[1])}Q${f(pan[0])},${f(pan[1] + 22 * k)} ${f(pan[0] + 30 * k)},${f(pan[1])}Z`, BR, { w: 3, rough: false }); }
  return { L: pans[0], R: pans[1], top };
}

// an hourglass: two glass bulbs between turned wooden ends, upright; sand 0..1 in the lower bulb (0 = empty)
function hourglass(C, c, h = 260, { sand = 0, upperSand = 0 } = {}) {
  const k = h / 260, x = c[0], y = c[1], hw = 70 * k, cap = 18 * k, bulb = (h - 2 * cap) / 2;
  const glassPath = `M${f(x - hw * 0.8)},${f(y - h / 2 + cap)}C${f(x - hw)},${f(y - bulb * 0.3)} ${f(x - 6 * k)},${f(y - 18 * k)} ${f(x - 6 * k)},${f(y)}C${f(x - 6 * k)},${f(y + 18 * k)} ${f(x - hw)},${f(y + bulb * 0.3)} ${f(x - hw * 0.8)},${f(y + h / 2 - cap)}L${f(x + hw * 0.8)},${f(y + h / 2 - cap)}C${f(x + hw)},${f(y + bulb * 0.3)} ${f(x + 6 * k)},${f(y + 18 * k)} ${f(x + 6 * k)},${f(y)}C${f(x + 6 * k)},${f(y - 18 * k)} ${f(x + hw)},${f(y - bulb * 0.3)} ${f(x + hw * 0.8)},${f(y - h / 2 + cap)}Z`;
  C.raw(`<path d="${glassPath}" fill="rgba(200,220,230,0.16)" stroke="${INK}" stroke-width="${f(5 * k)}" stroke-linejoin="round"/>`);
  if (sand > 0) C.fill(`M${f(x - hw * 0.8)},${f(y + h / 2 - cap)}L${f(x + hw * 0.8)},${f(y + h / 2 - cap)}C${f(x + hw * 0.7)},${f(y + h / 2 - cap - bulb * sand)} ${f(x - hw * 0.7)},${f(y + h / 2 - cap - bulb * sand)} ${f(x - hw * 0.8)},${f(y + h / 2 - cap)}Z`, '#c8a870');
  C.raw(`<path d="M${f(x - hw * 0.55)},${f(y - h / 2 + cap + 16 * k)}C${f(x - hw * 0.75)},${f(y - bulb * 0.5)} ${f(x - hw * 0.5)},${f(y - bulb * 0.25)} ${f(x - 14 * k)},${f(y - 16 * k)}" stroke="#ffffff" stroke-width="${f(4 * k)}" fill="none" opacity="0.5" stroke-linecap="round"/>`);
  for (const s of [-1, 1]) {
    const yy = y + s * (h / 2 - cap / 2);
    C.cel(`M${f(x - hw - 10 * k)},${f(yy - cap / 2)}L${f(x + hw + 10 * k)},${f(yy - cap / 2)}L${f(x + hw + 10 * k)},${f(yy + cap / 2)}L${f(x - hw - 10 * k)},${f(yy + cap / 2)}Z`, '#6e4a2c', { w: 4, rough: false });
    for (const sx of [-1, 1]) C.cel(capsule([x + sx * (hw + 2 * k), y - h / 2 + cap], [x + sx * (hw + 2 * k), y + h / 2 - cap], 5 * k, 5 * k), '#5a3a22', { w: 3, rough: false });
  }
  return { top: [x, y - h / 2], neck: [x, y], bottom: [x, y + h / 2] };
}

// a hand mirror, round glass in a frame with a handle, facing the viewer; returns the glass centre and radius
function handMirror(C, c, r = 70, rot = 0, { frame = '#3a2a22', glass = '#9fb0b8' } = {}) {
  C.g(`translate(${f(c[0])},${f(c[1])}) rotate(${rot})`, G => {
    G.cel(capsule([0, r + 6], [0, r + 80], 12, 10), frame, { w: 4, rough: false });
    G.cel(`M${-r - 14},0a${r + 14},${r + 14} 0 1,0 ${2 * r + 28},0a${r + 14},${r + 14} 0 1,0 ${-2 * r - 28},0Z`, frame, { w: 4.5, rough: false });
    G.cel(`M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`, glass, { w: 3.5, rough: false, light: `M${-r * 0.7},${-r * 0.2}C${-r * 0.6},${-r * 0.7} ${-r * 0.1},${-r * 0.8} ${r * 0.2},${-r * 0.75}L${-r * 0.5},${r * 0.3}Z`, li: 'rgba(255,255,255,0.35)' });
  });
  return { c, r };
}

// a briar: a thorny stem along points, thorns raked one way; rime: white frost on the thorns' tips
function briar(C, pts, { w = 7, col = '#3a2a1c', thorn = 12, every = 26, rime = false, seed = 1 } = {}) {
  const d = smooth(pts, false, 0.6);
  C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${f(w + 4)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`);
  let acc = 0, side = seed % 2 ? 1 : -1;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), n = [-u[1], u[0]];
    for (let s = (every - acc); s < L; s += every) { const p = lerp(a, b, s / L), tip = [p[0] + n[0] * side * thorn - u[0] * thorn * 0.5, p[1] + n[1] * side * thorn - u[1] * thorn * 0.5];
      C.raw(`<path d="M${pt([[p[0] - u[0] * 4, p[1] - u[1] * 4], tip, [p[0] + u[0] * 4, p[1] + u[1] * 4]])}Z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
      if (rime) C.raw(`<path d="M${pt([[tip[0] - u[0] * thorn * 0.5, tip[1] - u[1] * thorn * 0.5], [tip[0] + n[0] * side * 4, tip[1] + n[1] * side * 4], tip, [tip[0] + n[0] * side * 2 + u[0] * thorn * 0.4, tip[1] + n[1] * side * 2 + u[1] * thorn * 0.4]])}Z" fill="#f2f8ff" stroke="#6a8aa8" stroke-width="1.8" stroke-linejoin="round"/><circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="${f(thorn * 0.34)}" fill="#ffffff" stroke="#6a8aa8" stroke-width="1.5"/>`);
      side = -side; }
    acc = (acc + L) % every; }
}

// a plume of fume rising from p: soft layered lobes drifting up and to one side
function fume(C, p, { h = 260, w = 70, col = '#7a9a3a', op = 0.42, drift = 30, seed = 1 } = {}) {
  for (let i = 0; i < 6; i++) { const t = i / 5, x = p[0] + drift * t + Math.sin(seed * 3 + i * 1.7) * 14, y = p[1] - h * t, r = w * (0.45 + t * 0.55);
    C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.75)}" fill="${col}" opacity="${f(op * (1 - t * 0.6))}" filter="url(#soft)"/>`); }
}
// a cluster of flame tongues standing on p (h tall): soft wavering tongues whose tips curl aside, a darker edge rather
// than the ink line (an ink line turns small flames into shards), outer and inner colours
function flame(C, p, h = 60, col = ['#2a5ad8', '#8ad0ff', '#1a2c80'], lean = 0) {
  const [x, y] = p;
  const tongue = (dx, hh, w, c, curl, edge) => { const tx = x + dx + lean + curl;
    C.fill(`M${f(x + dx - w)},${f(y)}C${f(x + dx - w * 1.3)},${f(y - hh * 0.35)} ${f(x + dx - w * 0.2 + curl * 0.2)},${f(y - hh * 0.55)} ${f(x + dx - w * 0.1 + curl * 0.6)},${f(y - hh * 0.75)}C${f(tx - w * 0.6)},${f(y - hh * 0.9)} ${f(tx)},${f(y - hh * 0.95)} ${f(tx + w * 0.2)},${f(y - hh)}C${f(tx + w * 0.4)},${f(y - hh * 0.75)} ${f(x + dx + w * 1.2)},${f(y - hh * 0.4)} ${f(x + dx + w)},${f(y)}Q${f(x + dx)},${f(y + w * 0.4)} ${f(x + dx - w)},${f(y)}Z`, c, 1, edge ? `stroke="${edge}" stroke-width="2.2" stroke-linejoin="round"` : ''); };
  const w = h * 0.16;
  tongue(-w * 1.2, h * 0.6, w * 0.75, col[0], -w, col[2]); tongue(w * 1.2, h * 0.75, w * 0.75, col[0], w * 0.9, col[2]); tongue(0, h, w, col[0], -w * 0.7, col[2]);
  tongue(0, h * 0.62, w * 0.5, col[1], -w * 0.4); tongue(w * 1.1, h * 0.4, w * 0.35, col[1], w * 0.4);
  C.raw(`<ellipse cx="${f(x)}" cy="${f(y - 2)}" rx="${f(w * 1.8)}" ry="${f(w * 0.5)}" fill="${col[1]}" opacity="0.7"/>`);
}
// a sheet of flame burning along a contour (base: points left to right on the body): a body of fire hugging the
// contour, broken at the top into rounded tongues of uneven height whose tips lean and curl with the draught, a paler
// core inside and a soft glow round it; no ink line (it turns small flames into shards), only a darker edge
function flameSheet(C, base, { h = 80, seed = 1, drift = 0.35, gap = 34, col = ['#2f4cd0', '#5ca4f4', '#121a58', '#b8e6ff'] } = {}) {
  const S = []; for (let i = 1; i < base.length; i++) { const a = base[i - 1], b = base[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 4)); for (let k = 0; k < n; k++) S.push(lerp(a, b, k / n)); }
  S.push(base[base.length - 1]);
  const rnd = k => { const x = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); };
  const len = S.length, step = Math.max(3, Math.round(gap / 4)), peaks = [];
  for (let i = Math.round(step / 2); i < len - 1; i += step + Math.round(rnd(i) * step * 0.6)) peaks.push(i);
  const env = i => 0.35 + 0.65 * Math.sin(Math.PI * (i + 0.5) / len) ** 0.7;
  const layer = (scale, fill, edge, op, blur) => {
    const top = [];
    S.forEach((p, i) => { let hh = h * scale * env(i) * 0.32;   // the body of the fire
      for (const k of peaks) { const d = (i - k) / (step * 0.62), tip = h * scale * env(k) * (0.62 + 0.5 * rnd(k)); hh = Math.max(hh, tip * Math.max(0, 1 - d * d) ** 0.85); }
      const lean = hh * drift + Math.sin(hh / (h * scale + 1) * 3.2 + seed) * hh * 0.12;
      top.push([p[0] + lean, p[1] - hh]); });
    const pts = top.concat(S.slice().reverse().map(p => [p[0], p[1] + 8]));
    C.fill(smooth(pts, true, 0.5), fill, op, (edge ? `stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"` : '') + (blur ? ` filter="url(#soft)"` : ''));
    return top; };
  layer(1.15, col[1], '', 0.45, true);
  layer(1, col[0], col[2], 0.92); layer(0.62, col[1], '', 0.88); layer(0.26, col[3], '', 0.85);
  // a few dark flecks of soot lifting off the tongues
  peaks.forEach(k => { if (rnd(k + 11) > 0.6) { const p = S[k]; C.raw(`<circle cx="${f(p[0] + h * 0.2)}" cy="${f(p[1] - h * (0.9 + rnd(k) * 0.4))}" r="${f(1.6 + rnd(k + 2) * 1.8)}" fill="#0e0c14" opacity="0.8"/>`); } });
  // a few tongues torn loose above the tallest peaks
  peaks.filter((k, j) => rnd(k + 3) > 0.5).forEach(k => { const p = S[k], hh = h * env(k) * (0.62 + 0.5 * rnd(k)), q = [p[0] + hh * drift * 1.2 + 6, p[1] - hh - 10 - rnd(k) * 16], w = 4 + rnd(k + 1) * 4;
    C.fill(`M${f(q[0] - w)},${f(q[1])}Q${f(q[0] - w)},${f(q[1] - w * 2.4)} ${f(q[0] + w * 0.8)},${f(q[1] - w * 3.2)}Q${f(q[0] + w * 0.2)},${f(q[1] - w * 1.4)} ${f(q[0] + w)},${f(q[1])}Q${f(q[0])},${f(q[1] + w * 0.8)} ${f(q[0] - w)},${f(q[1])}Z`, col[0], 0.85, `stroke="${col[2]}" stroke-width="1.6"`); });
}
// a mass of fire standing on a short base (a to b, on a body): several S-curved tongues of uneven height and lean merged
// into one silhouette (every tongue stroked first, then every tongue filled, so only the outer contour carries the
// line), a middle tone and a hot core inside, and a lick or two torn off the top. Seeded, so no two are alike.
function fireMass(C, a, b, { h = 110, seed = 1, lean = 0.25, n = 5, col = ['#2c46c4', '#5c9ff0', '#9fe4ff', '#0c1238'] } = {}) {
  const rnd = k => { const x = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); };
  const W = Math.hypot(b[0] - a[0], b[1] - a[1]), tongues = [];
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = lerp(a, b, t), mid = 1 - Math.abs(t - 0.4) * 1.3;
    tongues.push({ p, w: W / n * (0.8 + rnd(i) * 0.5), hh: h * (0.35 + 0.65 * mid) * (0.7 + rnd(i + 7) * 0.45), curl: (rnd(i + 13) - 0.5) * 30 }); }
  const path = (T, k) => { const { p, w } = T, hh = T.hh * k, ww = w * (0.4 + 0.6 * k), tx = p[0] + hh * lean + T.curl * k, ty = p[1] - hh;
    return `M${f(p[0] - ww)},${f(p[1])}C${f(p[0] - ww * 1.4)},${f(p[1] - hh * 0.35)} ${f(tx - ww * 1.1 + T.curl * 0.3)},${f(ty + hh * 0.45)} ${f(tx - ww * 0.2)},${f(ty + hh * 0.15)}Q${f(tx - ww * 0.15)},${f(ty + hh * 0.05)} ${f(tx)},${f(ty)}C${f(tx + ww * 0.35)},${f(ty + hh * 0.3)} ${f(p[0] + ww * 1.4)},${f(p[1] - hh * 0.45)} ${f(p[0] + ww)},${f(p[1])}Q${f(p[0])},${f(p[1] + ww * 0.5)} ${f(p[0] - ww)},${f(p[1])}Z`; };
  glow(C, [lerp(a, b, 0.5)[0] + h * lean * 0.5, lerp(a, b, 0.5)[1] - h * 0.45], h * 1.1, col[1], 0.4);
  // the root: a low swell of fire hugging the body along the base, part of the same silhouette
  const m = lerp(a, b, 0.5), u = [(b[0] - a[0]) / W, (b[1] - a[1]) / W], nn = [u[1], -u[0]];
  const root = smooth([[a[0] - u[0] * 8, a[1] - u[1] * 8 + 6], [a[0] + nn[0] * h * 0.16, a[1] + nn[1] * h * 0.16], [m[0] + nn[0] * h * 0.24, m[1] + nn[1] * h * 0.24], [b[0] + nn[0] * h * 0.14, b[1] + nn[1] * h * 0.14], [b[0] + u[0] * 8, b[1] + u[1] * 8 + 6], [m[0] - nn[0] * 8, m[1] - nn[1] * 8 + 4]], true, 0.6);
  C.raw(`<path d="${root}" fill="none" stroke="${col[3]}" stroke-width="5" stroke-linejoin="round"/>`);
  for (const T of tongues) C.raw(`<path d="${path(T, 1)}" fill="none" stroke="${col[3]}" stroke-width="5" stroke-linejoin="round"/>`);
  C.fill(root, col[0]); for (const T of tongues) C.fill(path(T, 1), col[0]);
  // one middle tone through the tall tongues and one hot core low in the mass, not a copy in every tongue
  const tall = tongues.slice().sort((x, y) => y.hh - x.hh);
  for (const T of tall.slice(0, Math.min(3, tall.length))) C.fill(path(T, 0.62), col[1]);
  // the ink's grit: a broken inner contour in each tongue, and short hatches at the root
  for (const T of tongues) C.raw(`<path d="${path(T, 0.84)}" fill="none" stroke="${col[3]}" stroke-width="1.6" stroke-dasharray="${f(10 + rnd(T.hh) * 14)} ${f(6 + rnd(T.w) * 8)}" opacity="0.55"/>`);
  for (let i = 0; i < 6; i++) { const p = lerp(a, b, 0.1 + i * 0.16); C.raw(`<path d="M${f(p[0] - 4)},${f(p[1] - 4)}l${f(6 + rnd(i + 40) * 6)},${f(-10 - rnd(i + 41) * 8)}" stroke="${col[3]}" stroke-width="1.6" opacity="0.5"/>`); }
  C.fill(smooth([[m[0] - W * 0.2, m[1] + 2], [m[0] - W * 0.14 + nn[0] * h * 0.18, m[1] + nn[1] * h * 0.18], [tall[0].p[0] + tall[0].hh * lean * 0.25 - 6, tall[0].p[1] - tall[0].hh * 0.36], [tall[0].p[0] + tall[0].hh * lean * 0.3 + 6, tall[0].p[1] - tall[0].hh * 0.3], [m[0] + W * 0.14 + nn[0] * h * 0.16, m[1] + nn[1] * h * 0.16], [m[0] + W * 0.2, m[1] + 2]], true, 0.6), col[2], 0.9);
  glow(C, [m[0], m[1] - h * 0.2], h * 0.5, col[2], 0.35);
  // a lick torn from the tallest tongue, and a few sparks
  const top = tongues.reduce((m, T) => T.hh > m.hh ? T : m), q = [top.p[0] + top.hh * lean * 1.2 + top.curl + 6, top.p[1] - top.hh - 14 - rnd(3) * 12], w = 5 + rnd(4) * 3;
  C.raw(`<path d="M${f(q[0] - w)},${f(q[1])}Q${f(q[0] - w)},${f(q[1] - w * 2.4)} ${f(q[0] + w * 0.8)},${f(q[1] - w * 3.2)}Q${f(q[0] + w * 0.2)},${f(q[1] - w * 1.4)} ${f(q[0] + w)},${f(q[1])}Q${f(q[0])},${f(q[1] + w * 0.8)} ${f(q[0] - w)},${f(q[1])}Z" fill="${col[0]}" stroke="${col[3]}" stroke-width="2.5"/>`);
  for (let i = 0; i < 4; i++) { const sp = [top.p[0] + (rnd(i + 20) - 0.3) * h * 0.8, top.p[1] - h * (0.9 + rnd(i + 30) * 0.6)]; C.raw(`<circle cx="${f(sp[0])}" cy="${f(sp[1])}" r="${f(1.8 + rnd(i) * 1.6)}" fill="${col[2]}"/>`); }
}
// two-joint reach by search: the pose's upperarm/forearm for one side (n or f) that puts that wrist nearest target,
// keeping the elbow inside the anatomy check's range (it bends one way only). Returns the pose; pose._miss is the gap
function ik(C, rig, base, O, side, target, { u = [-200, 200], fo = [-140, 160], step = 5, off = [0, 0] } = {}) {
  let best = null; const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  for (let a = u[0]; a <= u[1]; a += step) for (let b = fo[0]; b <= fo[1]; b += step) {
    const R = hy.heroProbe(C, rig, Object.assign({}, base, { ['upperarm_' + side]: a, ['forearm_' + side]: b }), O), sh = R.J('upperarm_' + side), el = R.J('forearm_' + side), w = R.J('hand_' + side);
    let rel = ang(el, w) - ang(sh, el); while (rel > 180) rel -= 360; while (rel < -180) rel += 360;
    if (rel > 8 || rel < -150) continue;
    const d = Math.hypot(w[0] + off[0] - target[0], w[1] + off[1] - target[1]);
    if (!best || d < best.d) best = { d, a, b }; }
  const pose = Object.assign({}, base, { ['upperarm_' + side]: best.a, ['forearm_' + side]: best.b });
  Object.defineProperty(pose, '_miss', { value: best.d, enumerable: false });
  return pose;
}
module.exports = { fireMass, flameSheet, ik, fume, flame, night, glow, fire, foes, bandage, book, balance, hourglass, handMirror, briar, pt, lerp, unit, P, hy };
