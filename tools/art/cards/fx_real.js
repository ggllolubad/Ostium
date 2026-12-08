// The courses drawn with more of their real look (Cole, 2026-12-07: the card effects "look plain and cartoony, they
// need to be more detailed and realistic but still matching the game style"). Each effect keeps the game's ink (a fine
// dark contour where a woodcut would cut one) but is built from what the real thing shows: a flame's colour running
// from a white root to red tips with smoke off it; a bolt's channel forked and branching, white in its core with its
// glow round it; rime as feathered crystal, icicles clear and ringed; water as clear drops that catch the light; a fume
// as layered see-through billows; the void as a dark that pulls light into it.
// All in card px; for a card's fx layer (drawn upright, not turned with the object).
'use strict';
const f1 = v => (+v).toFixed(1);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const D = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
// a smooth closed or open path through points (Catmull-Rom to cubic)
function S(pts, close = true, k = 1) {
  const n = pts.length, P = i => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) * k / 6)} ${f1(p1[1] + (p2[1] - p0[1]) * k / 6)} ${f1(p2[0] - (p3[0] - p1[0]) * k / 6)} ${f1(p2[1] - (p3[1] - p1[1]) * k / 6)} ${f1(p2[0])} ${f1(p2[1])}`; }
  return d + (close ? ' Z' : '');
}
const uid = (r, p) => p + Math.floor(r() * 1e9).toString(36);
const blurF = (id, sd) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`;

// ============================================================================================ FIRE
// A body of flame on a base W wide, H tall at its tallest: its glow; smoke rolling off the top; the tongues in three
// ranks (dark red ones behind, the main orange ones with their fine dark-red contour, the white-yellow cores), each
// coloured from a hot root to cooler tips; flamelets torn off above; embers lifting and drifting.
// o: drift (the lean of the heat, -1..1), smoke (0..1), n (tongues), embers, gas (a blue root), bare (no glow)
function fire(r, base, W, H, o = {}) {
  const id = uid(r, 'fr'), drift = o.drift ?? 0, by = base[1], bx = base[0];
  const tongue = (x, w, h, lean, curl) => { const y = by; return [[x - w / 2, y], [x - w * 0.62, y - h * 0.18], [x - w * 0.42 + lean * 0.2, y - h * 0.42], [x - w * 0.12 + lean * 0.55, y - h * 0.7], [x + lean * 0.85 - curl * w * 0.1, y - h * 0.9], [x + lean + curl * w * 0.35, y - h], [x + lean * 0.8 + curl * w * 0.3 + w * 0.08, y - h * 0.84], [x + w * 0.12 + lean * 0.5, y - h * 0.58], [x + w * 0.4 + lean * 0.2, y - h * 0.3], [x + w * 0.58, y - h * 0.12], [x + w / 2, y]]; };
  let defs = `<linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(by)}" x2="0" y2="${f1(by - H)}"><stop offset="0" stop-color="#ffd27a"/><stop offset="0.3" stop-color="#ee7a28"/><stop offset="0.65" stop-color="#b8360e"/><stop offset="1" stop-color="#5a1206"/></linearGradient>`
    + `<linearGradient id="${id}m" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(by)}" x2="0" y2="${f1(by - H)}"><stop offset="0" stop-color="#fff6d8"/><stop offset="0.16" stop-color="#ffe08a"/><stop offset="0.38" stop-color="#ffa238"/><stop offset="0.66" stop-color="#e2561a"/><stop offset="0.9" stop-color="#a02a0c"/><stop offset="1" stop-color="#6a1808"/></linearGradient>`
    + `<linearGradient id="${id}c" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(by)}" x2="0" y2="${f1(by - H * 0.7)}"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#fff4c0"/><stop offset="0.75" stop-color="#ffd468" stop-opacity="0.85"/><stop offset="1" stop-color="#ffb040" stop-opacity="0"/></linearGradient>`
    + blurF(id + 'g', H * 0.16) + blurF(id + 's', H * 0.035) + blurF(id + 'e', 2.2);
  if (o.gas) defs += `<linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(by)}" x2="0" y2="${f1(by - H * 0.22)}"><stop offset="0" stop-color="#3a5ad8"/><stop offset="0.6" stop-color="#6a8aee"/><stop offset="1" stop-color="#9ab4ff" stop-opacity="0"/></linearGradient>`;
  let s = `<defs>${defs}</defs>`;
  // the glow the fire throws round itself
  if (!o.bare) s += `<ellipse cx="${f1(bx + drift * H * 0.2)}" cy="${f1(by - H * 0.42)}" rx="${f1(W * 0.75 + H * 0.25)}" ry="${f1(H * 0.62)}" fill="#ff8a30" opacity="0.42" filter="url(#${id}g)"/>`;
  // smoke rolling up off the tips: soft dark billows, thinning as they rise, carried with the heat
  const sm = o.smoke ?? 0.7; if (sm > 0) { let sx = bx + drift * H * 0.5, sy = by - H * 0.95; for (let i = 0; i < 6; i++) { const rr = H * (0.13 + i * 0.045); sx += (drift * 0.35 + (r() - 0.5) * 0.25) * H * 0.18; sy -= rr * 0.8;
    s += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(rr)}" fill="#2a2420" opacity="${f1((0.5 - i * 0.07) * sm)}" filter="url(#${id}s)"/><path d="M${f1(sx - rr * 0.8)} ${f1(sy - rr * 0.2)} Q${f1(sx - rr * 0.3)} ${f1(sy - rr * 0.95)} ${f1(sx + rr * 0.5)} ${f1(sy - rr * 0.7)}" stroke="#5a504a" stroke-width="1.6" fill="none" opacity="${f1((0.5 - i * 0.07) * sm)}"/>`; } }
  // the flame as a body: one contour rising into several licking tips with deep valleys between, each tip leaning and
  // curling with the heat; four bodies one inside another, deep red behind, orange, yellow, the white core low in it
  const crown = (Wc, Hc, k, inset) => { const tips = []; let tall = Math.floor(r() * k);
    for (let i = 0; i < k; i++) { const u = k === 1 ? 0.5 : i / (k - 1), edge = 1 - Math.abs(u - 0.5) * 1.5, h = Hc * (i === tall ? 1 : Math.max(0.3, (0.5 + 0.45 * edge) * (0.7 + r() * 0.35))), x = bx + (u - 0.5) * Wc * 0.8 + (r() - 0.5) * Wc * 0.06, lean = (drift * 0.3 + (r() - 0.5) * 0.22 + (u - 0.5) * 0.3) * h; tips.push({ x, h, lean, curl: (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), w: Wc / k * (1.25 + r() * 0.35) }); }
    const pts = [[bx - Wc * 0.22, by], [bx - Wc * 0.46, by - Hc * 0.1], [bx - Wc * 0.52, by - Hc * 0.26]];
    tips.forEach((t, i) => { const vy = by - Math.min(t.h, (tips[i + 1] || t).h) * (0.5 + r() * 0.16);
      pts.push([t.x - t.w * 0.48 + t.lean * 0.3, by - t.h * 0.58], [t.x - t.w * 0.3 + t.lean * 0.6, by - t.h * 0.76], [t.x + t.lean * 0.85 - t.curl * t.w * 0.12, by - t.h * 0.92], [t.x + t.lean + t.curl * t.w * 0.2, by - t.h], [t.x + t.lean * 0.8 + t.w * 0.16, by - t.h * 0.8], [t.x + t.w * 0.36 + t.lean * 0.5, by - t.h * 0.6]);
      if (i < k - 1) pts.push([(t.x + tips[i + 1].x) / 2 + (r() - 0.5) * t.w * 0.2, vy]); });
    pts.push([bx + Wc * 0.52, by - Hc * 0.26], [bx + Wc * 0.46, by - Hc * 0.1], [bx + Wc * 0.22, by], [bx, by + Hc * 0.05 * inset]);
    return S(pts, true, 0.75); };
  const n = o.n || 4;
  s += `<g filter="url(#kRag)"><path d="${crown(W * 1.08, H * 0.86, n + 1, 1)}" fill="url(#${id}b)" opacity="0.95"/>`;
  s += `<path d="${crown(W, H, n, 1)}" fill="url(#${id}m)" stroke="#5a1606" stroke-width="${f1(Math.max(1.4, W * 0.012))}" stroke-linejoin="round"/>`;
  // the fire's inner working: darker red licks and bright seams running up through the body
  for (let i = 0; i < n + 2; i++) { const x = bx + (r() - 0.5) * W * 0.6, y0 = by - H * (0.15 + r() * 0.25), h = H * (0.25 + r() * 0.3), w = W * 0.05, ln = (drift * 0.3 + (r() - 0.5) * 0.3) * h, dark = i % 2 === 0;
    s += `<path d="${S([[x - w, y0], [x - w * 0.6 + ln * 0.4, y0 - h * 0.5], [x + ln, y0 - h], [x + w * 0.5 + ln * 0.5, y0 - h * 0.45], [x + w * 0.6, y0]], true, 0.8)}" fill="${dark ? '#c0400f' : '#ffe9a8'}" opacity="${dark ? 0.55 : 0.6}"/>`; }
  s += `<path d="${crown(W * 0.72, H * 0.62, Math.max(2, n - 2), 0.6)}" fill="url(#${id}c)" opacity="0.95"/>`;
  s += `<path d="${crown(W * 0.42, H * 0.34, 2, -1.5)}" fill="#fffdf0" opacity="0.55"/>`;
  if (o.gas) s += `<path d="${crown(W * 0.45, H * 0.13, 2, 0.4)}" fill="url(#${id}a)" opacity="0.9"/>`;
  s += '</g>';
  // a few tongues licking up past the body on its flanks, S-curved
  for (let i = 0; i < (o.licks ?? 0); i++) { const sd = i % 2 ? 1 : -1, x = bx + sd * W * (0.18 + r() * 0.16), h = H * (0.75 + r() * 0.35), w = W * 0.12, ln = (drift * 0.3 + sd * 0.15) * h;
    const pts = [[x - w / 2, by - H * 0.25], [x - w * 0.55 + ln * 0.3, by - h * 0.55], [x + ln * 0.7 - sd * w * 0.3, by - h * 0.85], [x + ln + sd * w * 0.4, by - h], [x + ln * 0.75 + w * 0.15, by - h * 0.8], [x + w * 0.3 + ln * 0.35, by - h * 0.5], [x + w / 2, by - H * 0.25]];
    s += `<path d="${S(pts, true, 0.8)}" fill="url(#${id}m)" stroke="#5a1606" stroke-width="1.4" opacity="0.95"/>`; }
  // flamelets torn off over the tips, licking up into the smoke
  for (let i = 0; i < (o.lets ?? 2); i++) { const x = bx + (r() - 0.5) * W * 0.7 + drift * H * 0.3, y = by - H * (1.06 + r() * 0.2), h = H * (0.06 + r() * 0.06), w = h * 0.4;
    s += `<path d="M${f1(x)} ${f1(y - h)} Q${f1(x + w)} ${f1(y - h * 0.3)} ${f1(x)} ${f1(y)} Q${f1(x - w)} ${f1(y - h * 0.3)} ${f1(x)} ${f1(y - h)} Z" fill="#e2561a" stroke="#5a1606" stroke-width="1.2" opacity="0.9"/>`; }
  // embers: lifting on the heat in curling paths, a glowing head and a fading trail
  for (let i = 0; i < (o.embers ?? 18); i++) { const x = bx + (r() - 0.5) * W * 1.1 + drift * H * 0.4, y = by - H * (0.5 + r() * 1.1), rr = 1 + r() * 1.8, dx = (r() - 0.5) * 18 + drift * 12, dy = 10 + r() * 16;
    s += `<path d="M${f1(x)} ${f1(y)} q${f1(-dx * 0.2)} ${f1(dy * 0.5)} ${f1(-dx)} ${f1(dy)}" stroke="#ff9a40" stroke-width="${f1(rr * 0.9)}" fill="none" opacity="0.45" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 2.6)}" fill="#ffb050" opacity="0.5" filter="url(#${id}e)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="#fff0c0"/>`; }
  return s;
}

// ============================================================================================ LIGHTNING
// A bolt from a to b: its channel jagged at every scale (midpoint displacement), forking; each fork thinner; drawn as a
// wide soft glow, a pale-gold sheath and a white core, a faint dark ink under the main channel to seat it in the style.
// o: w (main width), forks, glow colour, impact (a flash and sparks at b)
function zig(r, a, b, depth, amp) { if (depth === 0) return [a, b]; const m = lerp(a, b, 0.5), d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l], off = (r() - 0.5) * 2 * amp; const mm = [m[0] + n[0] * off, m[1] + n[1] * off]; return [...zig(r, a, mm, depth - 1, amp * 0.55).slice(0, -1), ...zig(r, mm, b, depth - 1, amp * 0.55)]; }
function bolt(r, a, b, o = {}) {
  const id = uid(r, 'lt'), w = o.w || 6, len = Math.hypot(b[0] - a[0], b[1] - a[1]), glow = o.glow || '#f4dc78';
  const main = zig(r, a, b, 7, len * (o.amp ?? 0.16)), paths = [[main, w]];
  const fork = (pts, wd, depth, k) => { for (let i = 0; i < k; i++) { const j = 2 + Math.floor(r() * (pts.length * 0.75)), p = pts[Math.min(j, pts.length - 2)], q = pts[Math.min(j + 3, pts.length - 1)], d0 = Math.atan2(q[1] - p[1], q[0] - p[0]), ang = d0 + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.6), L = len * (0.12 + r() * 0.26) * (depth === 1 ? 1 : 0.55);
      const e = [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L], br = zig(r, p, e, 5, L * 0.22); paths.push([br, wd]); if (depth < 2) fork(br, wd * 0.5, depth + 1, 1 + Math.floor(r() * 2)); } };
  fork(main, w * 0.45, 1, o.forks ?? 4);
  let s = `<defs>${blurF(id + 'g', w * 2.4)}${blurF(id + 'h', w * 0.8)}</defs>`;
  for (const [p, wd] of paths) s += `<path d="${D(p)}" stroke="${glow}" stroke-width="${f1(wd * 5)}" fill="none" opacity="0.45" stroke-linejoin="round" filter="url(#${id}g)"/>`;
  s += `<path d="${D(main)}" stroke="#2a2010" stroke-width="${f1(w * 1.9)}" fill="none" opacity="0.4" stroke-linejoin="round"/>`;
  for (const [p, wd] of paths) s += `<path d="${D(p)}" stroke="#fff2b8" stroke-width="${f1(wd * 1.6)}" fill="none" opacity="0.8" stroke-linejoin="round" filter="url(#${id}h)"/><path d="${D(p)}" stroke="#f8e8a0" stroke-width="${f1(wd)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${D(p)}" stroke="#ffffff" stroke-width="${f1(Math.max(0.8, wd * 0.42))}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (o.impact !== false) s += strike(r, b, o.R || w * 6, glow);
  return s;
}
// where a bolt strikes: a white flash, a hot ring, sparks thrown out in short bright streaks, tiny arcs crawling round
function strike(r, c, R, glow = '#f4dc78') {
  const id = uid(r, 'st'); let s = `<defs>${blurF(id, R * 0.35)}</defs><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R * 1.5)}" ry="${f1(R * 1.1)}" fill="${glow}" opacity="0.55" filter="url(#${id})"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R * 0.45)}" fill="#ffffff" filter="url(#${id})"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(R * 0.22)}" fill="#ffffff"/>`;
  for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.05 + r() * 0.9) + (r() < 0.25 ? Math.PI : 0), d0 = R * (0.4 + r() * 0.3), d1 = d0 + R * (0.4 + r() * 0.9); s += `<path d="M${f1(c[0] + Math.cos(a) * d0)} ${f1(c[1] + Math.sin(a) * d0)} L${f1(c[0] + Math.cos(a) * d1)} ${f1(c[1] + Math.sin(a) * d1)}" stroke="#fff6d0" stroke-width="${f1(1.2 + r() * 1.6)}" stroke-linecap="round"/>`; }
  for (let i = 0; i < 3; i++) { const a = r() * Math.PI * 2, e = [c[0] + Math.cos(a) * R * 1.2, c[1] + Math.sin(a) * R * 0.8], p = zig(r, c, e, 3, R * 0.3); s += `<path d="${D(p)}" stroke="#fff2b8" stroke-width="1.6" fill="none"/>`; }
  return s;
}

// ============================================================================================ FROST
// An icicle hanging from top: clear ice, whitest at its root, ringed where it grew drip by drip, a highlight down its
// lit side, its tip clear with a bead of meltwater; a fine blue-grey contour.
function icicle(r, top, len, w) {
  const id = uid(r, 'ic'), n = 7, L = [], R2 = []; for (let k = 0; k <= n; k++) { const u = k / n, ww = w / 2 * Math.pow(1 - u, 0.85) * (1 + (k % 2 ? 0.08 : -0.04)) + 0.4; L.push([top[0] - ww + u * w * 0.06, top[1] + len * u]); R2.push([top[0] + ww + u * w * 0.06, top[1] + len * u]); }
  const tip = [top[0] + w * 0.06, top[1] + len + w * 0.15], pts = [...L, tip, ...R2.reverse()];
  let s = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(top[1])}" x2="0" y2="${f1(top[1] + len)}"><stop offset="0" stop-color="#eef6fb"/><stop offset="0.4" stop-color="#b8d8ea" stop-opacity="0.9"/><stop offset="1" stop-color="#7ab0d0" stop-opacity="0.6"/></linearGradient></defs>`;
  s += `<path d="${S(pts, true, 0.6)}" fill="url(#${id})" stroke="#4a6a80" stroke-width="1.1" stroke-linejoin="round"/>`;
  for (let k = 1; k < 4; k++) { const y = top[1] + len * k * 0.22, ww = w / 2 * Math.pow(1 - k * 0.22, 0.85); s += `<path d="M${f1(top[0] - ww)} ${f1(y)} Q${f1(top[0])} ${f1(y + ww * 0.5)} ${f1(top[0] + ww)} ${f1(y)}" stroke="#ffffff" stroke-width="0.9" fill="none" opacity="0.7"/>`; }
  s += `<path d="M${f1(top[0] - w * 0.22)} ${f1(top[1] + 2)} L${f1(top[0] - w * 0.03)} ${f1(top[1] + len * 0.75)}" stroke="#ffffff" stroke-width="${f1(Math.max(0.8, w * 0.14))}" stroke-linecap="round" opacity="0.9"/>`;
  if (r() < 0.4) s += `<circle cx="${f1(tip[0])}" cy="${f1(tip[1] + 2.4)}" r="${f1(Math.max(1.2, w * 0.18))}" fill="#bfe0f0" stroke="#4a6a80" stroke-width="0.8"/>`;
  return s;
}
function icicles(r, A, B, n, max, o = {}) { let s = ''; const us = []; for (let i = 0; i < n; i++) us.push(r()); us.sort(); for (const u0 of us) { const u = 0.05 + u0 * 0.9, p = lerp(A, B, u), l = max * (0.15 + Math.pow(r(), 2.2) * 0.85); s += icicle(r, [p[0], p[1] - 1], l, Math.max(3, l * (o.wk || 0.2) + 1.5)); } return s; }
// hoarfrost grown along an edge (screen points, the frost growing out on the left of the path's direction): a crust of
// rime, and feathered crystals off it, each a spine with barbs at sixty degrees, longest into the wind
function rime(r, pts, o = {}) {
  const w = o.w || 7, len = o.len || 22; let crust = [], base = [], s = '', cl = '';
  for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1, n = [d[1] / l, -d[0] / l], t = [d[0] / l, d[1] / l], k = Math.max(1, Math.round(l / 7));
    for (let j = 0; j < k; j++) { const p = lerp(A, B, j / k), ww = w * (0.5 + r() * 0.8); crust.push([p[0] + n[0] * ww, p[1] + n[1] * ww]); base.push([p[0] - n[0] * w * 0.25, p[1] - n[1] * w * 0.25]);
      // a clump of crystals: three or four facets, lit on the face toward the light, blue in the shade
      if (r() < 0.45) { const c = [p[0] + n[0] * ww * 0.9, p[1] + n[1] * ww * 0.9], z = w * (0.7 + r() * 0.7), a0 = Math.atan2(n[1], n[0]);
        for (let f = 0; f < 3; f++) { const a = a0 + (f - 1) * 0.6 + (r() - 0.5) * 0.3, L = z * (1 + r() * 0.8), tip = [c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L], s1 = [c[0] + Math.cos(a + 1.4) * z * 0.35, c[1] + Math.sin(a + 1.4) * z * 0.35], s2 = [c[0] + Math.cos(a - 1.4) * z * 0.35, c[1] + Math.sin(a - 1.4) * z * 0.35], lit = Math.cos(a + 2.2) > 0;
          cl += `<path d="${D([s1, tip, s2])} Z" fill="${lit ? '#f6fbff' : '#b8d4e4'}" stroke="#4a6a80" stroke-width="0.9" stroke-linejoin="round"/><path d="${D([c, tip])}" stroke="${lit ? '#c8dce8' : '#e8f4fa'}" stroke-width="0.8"/>`; } }
      // a feather of hoar grown out from the crust: a spine with barbs at sixty degrees, longest into the wind
      if (r() < 0.3) { const L = len * (0.5 + r() * 0.7), st = [p[0] + n[0] * ww * 0.7, p[1] + n[1] * ww * 0.7], tip = [st[0] + n[0] * L + t[0] * L * 0.3, st[1] + n[1] * L + t[1] * L * 0.3], sp = [tip[0] - st[0], tip[1] - st[1]], sl = Math.hypot(...sp), su = [sp[0] / sl, sp[1] / sl];
        s += `<path d="M${f1(st[0])} ${f1(st[1])} L${f1(tip[0])} ${f1(tip[1])}" stroke="#4a6a80" stroke-width="2.8" stroke-linecap="round" opacity="0.6"/><path d="M${f1(st[0])} ${f1(st[1])} L${f1(tip[0])} ${f1(tip[1])}" stroke="#f6fbff" stroke-width="1.8" stroke-linecap="round"/>`;
        for (let b = 1; b <= 5; b++) { const q = lerp(st, tip, b / 6), bl = sl * 0.36 * (1 - b / 7); for (const sg of [-1, 1]) { const a = Math.atan2(su[1], su[0]) + sg * Math.PI / 3; s += `<path d="M${f1(q[0])} ${f1(q[1])} l${f1(Math.cos(a) * bl)} ${f1(Math.sin(a) * bl)}" stroke="#eef6fb" stroke-width="1.2" stroke-linecap="round"/>`; } } } } }
  const last = pts[pts.length - 1]; base.push(last); crust.push(last);
  return `<path d="${S([...crust, ...base.reverse()], true, 0.5)}" fill="#e8f2f8" stroke="#4a6a80" stroke-width="1.2" opacity="0.97"/>` + s + cl;
}
// a sheath of clear ice grown along an edge (screen pts; it thickens out on the left of the path's direction): glassy,
// pale blue, whiter where it is thick, its outer edge lumpy, cracks and trapped bubbles in it, a hard highlight along it
function iceSheath(r, pts, w) {
  const id = uid(r, 'is'), out = [], inn = [];
  for (let i = 0; i < pts.length; i++) { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1, n = [d[1] / l, -d[0] / l], ww = w * (0.6 + r() * 0.7) * (i === 0 || i === pts.length - 1 ? 0.4 : 1);
    out.push([pts[i][0] + n[0] * ww, pts[i][1] + n[1] * ww]); inn.push([pts[i][0] - n[0] * w * 0.35, pts[i][1] - n[1] * w * 0.35]); }
  const d = S([...out, ...inn.slice().reverse()], true, 0.7);
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4faff" stop-opacity="0.95"/><stop offset="0.5" stop-color="#c4e0f0" stop-opacity="0.8"/><stop offset="1" stop-color="#8ab8d4" stop-opacity="0.75"/></linearGradient></defs>`;
  s += `<path d="${d}" fill="url(#${id})" stroke="#3e6078" stroke-width="1.3" stroke-linejoin="round"/>`;
  s += `<path d="${S(out.slice(1, -1).map((p, i) => lerp(p, inn[i + 1], 0.3)), false)}" stroke="#ffffff" stroke-width="${f1(Math.max(1.2, w * 0.16))}" fill="none" opacity="0.9" stroke-linecap="round"/>`;
  for (let i = 1; i < pts.length - 1; i += 2) { const p = lerp(out[i], inn[i], 0.5), q = lerp(out[i + 1] || out[i], inn[i + 1] || inn[i], 0.2); if (r() < 0.6) s += `<path d="M${f1(p[0])} ${f1(p[1])} L${f1((p[0] + q[0]) / 2 + (r() - 0.5) * 4)} ${f1((p[1] + q[1]) / 2 + (r() - 0.5) * 4)} L${f1(q[0])} ${f1(q[1])}" stroke="#6a90a8" stroke-width="0.9" fill="none" opacity="0.8"/>`; else s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1.2 + r() * 1.4)}" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>`; }
  return s;
}
// cold breath: pale wisps streaming along dir, some flakes in them
function coldWisps(r, c, dir, L, n = 6) { const id = uid(r, 'cw'); let s = `<defs>${blurF(id, 3)}</defs>`; const nn = [-dir[1], dir[0]];
  for (let i = 0; i < n; i++) { const o = (r() - 0.5) * L * 0.3, a = [c[0] + nn[0] * o, c[1] + nn[1] * o], l = L * (0.5 + r() * 0.6), pts = [a]; let ph = r() * 6;
    for (let k = 1; k <= 8; k++) { const u = k / 8, sw = Math.sin(ph + u * 5) * L * 0.07 * (0.3 + u); pts.push([a[0] + dir[0] * l * u + nn[0] * (sw + o * u * 0.6), a[1] + dir[1] * l * u + nn[1] * (sw + o * u * 0.6)]); }
    const wd = 7 + r() * 9; s += `<path d="${S(pts, false)}" stroke="#eef6fa" stroke-width="${f1(wd)}" fill="none" opacity="0.32" stroke-linecap="round" filter="url(#${id})"/><path d="${S(pts.slice(0, 6), false)}" stroke="#ffffff" stroke-width="1.4" fill="none" opacity="0.55" stroke-linecap="round"/>`;
    const e = pts[pts.length - 1]; s += `<path d="M${f1(e[0])} ${f1(e[1])} a${f1(wd * 0.8)} ${f1(wd * 0.8)} 0 1 1 ${f1(wd * 0.6)} ${f1(-wd * 0.6)}" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.5"/>`; }
  for (let i = 0; i < n * 4; i++) { const d = r() * L, o = (r() - 0.5) * L * 0.45, p = [c[0] + dir[0] * d + nn[0] * o, c[1] + dir[1] * d + nn[1] * o]; s += flake(r, p, 2.4 + r() * 3.4); }
  return s; }
// a snowflake small enough to read as one: six arms, short barbs
function flake(r, p, R) { const a0 = r() * Math.PI; let d = ''; for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; d += `M${f1(p[0])} ${f1(p[1])} l${f1(Math.cos(a) * R)} ${f1(Math.sin(a) * R)} `; } return `<path d="${d}" stroke="#ffffff" stroke-width="${f1(Math.max(0.8, R * 0.3))}" stroke-linecap="round" opacity="0.9"/>`; }

// ============================================================================================ WATER
// a clear drop: dark at its rim where the glass of water bends the light away, lighter in its body, a sharp highlight
// to the upper left and a bright caustic in its lower belly; a fine dark-blue contour. s: size (its height in px / 14)
// the liquids a drop or a stream can be: water, blood, the red ink, a toxin; each its light, body, rim and contour
const LIQ = { water: { hi: '#d8ecf8', mid: '#5f9ac8', rim: '#1e3a58', ink: '#12263a', glint: '#e8f6ff', band: '#7aa8cc' }, blood: { hi: '#e06a58', mid: '#8a160e', rim: '#3a0604', ink: '#1a0604', glint: '#f4b0a0', band: '#b03020' },
  ink: { hi: '#f08a6a', mid: '#b02818', rim: '#4a0a04', ink: '#1a0604', glint: '#f8c0a8', band: '#d04830' }, toxin: { hi: '#eef4b0', mid: '#7a8a2a', rim: '#2a3010', ink: '#1e2410', glint: '#f4f8c8', band: '#a8b850' } };
const liq = col => LIQ[col] || (col === '#7a8a2a' ? LIQ.toxin : LIQ.water);
function drop(r, p, s = 1, col = 'water') {
  const L = liq(col), id = uid(r, 'dr'), h = 14 * s, w = h * 0.62, pts = [[p[0], p[1] - h * 0.6], [p[0] + w * 0.28, p[1] - h * 0.12], [p[0] + w * 0.5, p[1] + h * 0.18], [p[0] + w * 0.36, p[1] + h * 0.38], [p[0], p[1] + h * 0.45], [p[0] - w * 0.36, p[1] + h * 0.38], [p[0] - w * 0.5, p[1] + h * 0.18], [p[0] - w * 0.28, p[1] - h * 0.12]];
  return `<defs><radialGradient id="${id}" cx="0.45" cy="0.62" r="0.6"><stop offset="0" stop-color="${L.hi}"/><stop offset="0.55" stop-color="${L.mid}"/><stop offset="1" stop-color="${L.rim}"/></radialGradient></defs><path d="${S(pts, true, 0.9)}" fill="url(#${id})" stroke="${L.ink}" stroke-width="${f1(Math.max(0.9, s))}"/><ellipse cx="${f1(p[0] - w * 0.18)}" cy="${f1(p[1] - h * 0.02)}" rx="${f1(w * 0.1)}" ry="${f1(h * 0.12)}" fill="#ffffff" opacity="0.95"/><path d="M${f1(p[0] - w * 0.22)} ${f1(p[1] + h * 0.3)} Q${f1(p[0])} ${f1(p[1] + h * 0.4)} ${f1(p[0] + w * 0.25)} ${f1(p[1] + h * 0.25)}" stroke="${L.glint}" stroke-width="${f1(Math.max(0.8, s * 1.2))}" fill="none" opacity="0.8"/>`;
}
// a stream falling from a: a clear band, narrowing as it falls, catching the light down its edge, breaking into drops
function stream(r, a, len, w, col = 'water') {
  const L = liq(col), id = uid(r, 'sw'), b = [a[0] + (r() - 0.5) * 3, a[1] + len], wb = w * 0.42, pts = [[a[0] - w / 2, a[1]], [a[0] - w * 0.36, a[1] + len * 0.35], [b[0] - wb * 0.5 - 1, b[1] - wb * 1.6], [b[0] - wb * 0.62, b[1] - wb * 0.4], [b[0], b[1] + wb * 0.5], [b[0] + wb * 0.62, b[1] - wb * 0.4], [b[0] + wb * 0.5 + 1, b[1] - wb * 1.6], [a[0] + w * 0.36, a[1] + len * 0.35], [a[0] + w / 2, a[1]]];
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${L.rim}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${L.mid}" stop-opacity="0.8"/><stop offset="0.55" stop-color="${L.band}" stop-opacity="0.85"/><stop offset="1" stop-color="${L.rim}" stop-opacity="0.9"/></linearGradient></defs><path d="${S(pts, true, 0.7)}" fill="url(#${id})" stroke="${L.ink}" stroke-width="1.2"/><path d="M${f1(a[0] - w * 0.15)} ${f1(a[1] + 3)} L${f1(b[0] - w * 0.05)} ${f1(b[1] - 8)}" stroke="${L.glint}" stroke-width="${f1(Math.max(0.8, w * 0.1))}" opacity="0.7"/>`;
  for (let j = 0; j < (o2(len) ? 3 : 2); j++) s += drop(r, [b[0] + (r() - 0.5) * w * 0.4, b[1] + wb + 12 + j * (12 + w * 1.1)], Math.max(0.4, w / 11 * (1 - j * 0.22)), col);
  return s;
}
const o2 = len => len > 40;
// spray thrown from c along dir: drops of many sizes, the fast ones streaked along their flight, white foam where it
// breaks, a fine mist of beads
function spray(r, c, dir, R, n = 30) { const id = uid(r, 'sp'); let s = `<defs>${blurF(id, R * 0.06)}</defs>`;
  s += `<defs><linearGradient id="${id}q" gradientUnits="userSpaceOnUse" x1="${f1(c[0])}" y1="${f1(c[1])}" x2="${f1(c[0] + dir[0] * R)}" y2="${f1(c[1] + dir[1] * R)}"><stop offset="0" stop-color="#2e5a80" stop-opacity="0.85"/><stop offset="0.7" stop-color="#8ab8d8" stop-opacity="0.6"/><stop offset="1" stop-color="#e8f4fa" stop-opacity="0.8"/></linearGradient></defs>`;
  const a0 = Math.atan2(dir[1], dir[0]), edge = []; for (let i = 0; i <= 12; i++) { const a = a0 - 0.75 + 1.5 * i / 12, d = R * (0.7 + 0.25 * Math.sin(i * 1.9) + r() * 0.15); edge.push([c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d]); }
  s += `<path d="${S([c, ...edge], true, 0.6)}" fill="url(#${id}q)" stroke="#12263a" stroke-width="1.2" stroke-linejoin="round"/><path d="${S(edge, false)}" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.85" stroke-linecap="round"/>`;
  for (const p of edge) if (r() < 0.7) s += `<circle cx="${f1(p[0] + dir[0] * 6)}" cy="${f1(p[1] + dir[1] * 6)}" r="${f1(2 + r() * 3)}" fill="#f4faff" stroke="#12263a" stroke-width="0.8"/>`;
  for (let i = 0; i < 5; i++) { const a = a0 + (r() - 0.5) * 1.2, d0 = R * (0.15 + r() * 0.4), p = [c[0] + Math.cos(a) * d0, c[1] + Math.sin(a) * d0]; s += `<path d="M${f1(p[0])} ${f1(p[1])} l${f1(Math.cos(a) * R * 0.25)} ${f1(Math.sin(a) * R * 0.25)}" stroke="#e8f4fa" stroke-width="1.6" opacity="0.7" stroke-linecap="round"/>`; }
  for (let i = 0; i < n; i++) { const a = Math.atan2(dir[1], dir[0]) + (r() - 0.5) * 1.8, d = R * (0.2 + r() * 1.1), p = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d], sz = 0.4 + Math.pow(r(), 1.5) * 1.1;
    if (r() < 0.3) s += `<path d="M${f1(p[0])} ${f1(p[1])} l${f1(-Math.cos(a) * 14 * sz)} ${f1(-Math.sin(a) * 14 * sz)}" stroke="#d8ecf6" stroke-width="${f1(2 * sz + 0.6)}" stroke-linecap="round" opacity="0.7"/>`;
    s += r() < 0.35 ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1 + sz * 1.6)}" fill="#f4faff" opacity="0.85"/>` : drop(r, p, sz * 0.6); }
  return s; }

// ============================================================================================ TOXIN
// a fume rising from c: billows of see-through yellow-green, darker in their hearts and lit on their tops, layered and
// thinning upward, curls of vapour off their edges; o: R (size), rise (px), drift
function fume(r, c, R, o = {}) {
  // ribbons of vapour rising from c, twisting and widening as they climb, fading into the air; a sickly yellow-green
  // lit along one edge, darker in its folds; where they gather higher, soft billows
  const id = uid(r, 'fm'), rise = o.rise ?? R * 3, drift = o.drift ?? 0.15, n = o.n || 6;
  let s = `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(c[1])}" x2="0" y2="${f1(c[1] - rise)}"><stop offset="0" stop-color="#a8b850" stop-opacity="0.85"/><stop offset="0.5" stop-color="#8a9a3a" stop-opacity="0.55"/><stop offset="1" stop-color="#6a7a2a" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="${id}l" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(c[1])}" x2="0" y2="${f1(c[1] - rise)}"><stop offset="0" stop-color="#eef4b8" stop-opacity="0.95"/><stop offset="0.6" stop-color="#d8e490" stop-opacity="0.5"/><stop offset="1" stop-color="#d8e490" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="${id}d" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(c[1])}" x2="0" y2="${f1(c[1] - rise)}"><stop offset="0" stop-color="#2a3010" stop-opacity="0.6"/><stop offset="1" stop-color="#2a3010" stop-opacity="0"/></linearGradient>${blurF(id + 'b', R * 0.12)}${blurF(id + 's', 1.2)}</defs>`;
  for (let i = 0; i < 2; i++) { const p = [c[0] + drift * rise * 0.8 + (r() - 0.5) * R, c[1] - rise * (0.7 + i * 0.15)]; s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(R * (1.1 + r() * 0.5))}" ry="${f1(R * 0.55)}" fill="#9aaa48" opacity="0.18" filter="url(#${id}b)"/>`; }
  for (let i = 0; i < n; i++) { const x0 = c[0] + (r() - 0.5) * R * 0.8, ph = r() * 6, fr = 2 + r() * 2, amp = R * (0.25 + r() * 0.35), L = [], Rt = [], top = rise * (0.65 + r() * 0.35);
    for (let k = 0; k <= 16; k++) { const u = k / 16, x = x0 + drift * top * u + Math.sin(ph + u * fr * Math.PI) * amp * u, y = c[1] - top * u, w = R * (0.07 + 0.3 * u) * (0.7 + 0.3 * Math.sin(ph * 2 + u * 9)); L.push([x - w, y]); Rt.push([x + w, y]); }
    const d = S([...L, ...Rt.reverse()], true, 0.8);
    s += `<path d="${d}" fill="url(#${id}g)" filter="url(#${id}s)"/><path d="${S(L, false)}" stroke="url(#${id}l)" stroke-width="${f1(Math.max(1.2, R * 0.05))}" fill="none" stroke-linecap="round"/><path d="${S(Rt.slice().reverse(), false)}" stroke="url(#${id}d)" stroke-width="${f1(Math.max(1, R * 0.035))}" fill="none"/>`; }
  return s;
}
// a bubble on a toxic surface: a skin catching the light in a rim and a highlight, see-through in its middle
function bubble(r, p, R) { return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(R)}" fill="#9aaa40" fill-opacity="0.35" stroke="#2a3410" stroke-width="${f1(Math.max(0.8, R * 0.12))}"/><path d="M${f1(p[0] - R * 0.7)} ${f1(p[1] - R * 0.1)} A${f1(R * 0.75)} ${f1(R * 0.75)} 0 0 1 ${f1(p[0] + R * 0.1)} ${f1(p[1] - R * 0.72)}" stroke="#eef4b0" stroke-width="${f1(Math.max(0.8, R * 0.16))}" fill="none"/><circle cx="${f1(p[0] - R * 0.35)}" cy="${f1(p[1] - R * 0.4)}" r="${f1(R * 0.14)}" fill="#ffffff"/>`; }
// an ooze drip hanging from p: thick, glossy, its bead swelling at the end; or a drop of it falling
function ooze(r, p, len, w) { const b = [p[0], p[1] + len], pts = [[p[0] - w * 0.6, p[1]], [p[0] - w * 0.35, p[1] + len * 0.5], [b[0] - w * 0.55, b[1] - w * 0.2], [b[0], b[1] + w * 0.75], [b[0] + w * 0.55, b[1] - w * 0.2], [p[0] + w * 0.35, p[1] + len * 0.5], [p[0] + w * 0.6, p[1]]];
  return `<path d="${S(pts, true, 0.8)}" fill="#6a7a28" stroke="#1e2410" stroke-width="1.4"/><path d="M${f1(p[0] - w * 0.15)} ${f1(p[1] + 2)} L${f1(b[0] - w * 0.2)} ${f1(b[1])}" stroke="#d8e490" stroke-width="${f1(Math.max(0.8, w * 0.22))}" opacity="0.8" stroke-linecap="round"/><circle cx="${f1(b[0] - w * 0.2)}" cy="${f1(b[1] + w * 0.1)}" r="${f1(w * 0.14)}" fill="#ffffff"/>`; }

// ============================================================================================ VOID
// the light round a void hole (d: its path, c: its centre, R: its size): a violet glow at its rim, filaments of violet
// crackling out from it, motes of the world being drawn in to it in short streaks
function voidAura(r, c, R, d) {
  const id = uid(r, 'va'); let s = `<defs>${blurF(id, R * 0.18)}${blurF(id + 'f', 1.6)}</defs>`;
  if (d) s += `<path d="${d}" fill="none" stroke="#9a6ad8" stroke-width="${f1(R * 0.35)}" opacity="0.55" filter="url(#${id})"/><path d="${d}" fill="none" stroke="#d8c0ff" stroke-width="1.4" opacity="0.8"/>`;
  for (let i = 0; i < 6; i++) { const a = r() * Math.PI * 2, e = [c[0] + Math.cos(a) * R * (1.6 + r() * 1.4), c[1] + Math.sin(a) * R * (1.6 + r() * 1.4)], st = [c[0] + Math.cos(a) * R * 0.95, c[1] + Math.sin(a) * R * 0.95], p = zig(r, st, e, 4, R * 0.35);
    s += `<path d="${D(p)}" stroke="#8a5ac8" stroke-width="3" fill="none" opacity="0.6" filter="url(#${id}f)"/><path d="${D(p)}" stroke="#e0d0ff" stroke-width="1" fill="none" opacity="0.9"/>`; }
  for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d0 = R * (1.4 + r() * 2.2), p = [c[0] + Math.cos(a) * d0, c[1] + Math.sin(a) * d0], l = 4 + r() * 10; s += `<path d="M${f1(p[0])} ${f1(p[1])} l${f1(-Math.cos(a) * l)} ${f1(-Math.sin(a) * l)}" stroke="#c8b0f0" stroke-width="${f1(1 + r() * 1.4)}" stroke-linecap="round" opacity="0.75"/>`; }
  return s;
}
// violet-black veins spreading through a surface from a point (screen pts per vein given by the caller), lit inside
function vein(r, pts, w = 3.4) { const id = uid(r, 'vn'); return `<defs>${blurF(id, 1.6)}</defs><path d="${S(pts, false)}" stroke="#1a0c28" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/><path d="${S(pts, false)}" stroke="#a07ae0" stroke-width="${f1(w * 0.4)}" fill="none" opacity="0.85" filter="url(#${id})"/>`; }

module.exports = { LIQ, fire, bolt, strike, zig, icicle, icicles, rime, iceSheath, coldWisps, flake, drop, stream, spray, fume, bubble, ooze, voidAura, vein, S };
