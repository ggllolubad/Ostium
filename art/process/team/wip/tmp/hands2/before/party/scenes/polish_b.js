// polish_b.js: ground and light passes used by the B pass of the environment review (2026-12-10).
// Rooms graded B- were mostly let down by one thing: a floor or ground that was a flat sheet. These lay structure on a
// ground plane in perspective: wind-cut snow, ice with its cracks and glaze, wet sand at a tideline, cast shadows, and
// soft light pools. All take world coordinates (X, Z on the ground at height Y) and use the scene's own camera (S.P).
// Usage: const PB = require('./polish_b')(S); raw(PB.snow(-20, 20, 4, 60, { Y: 0 }));
'use strict';
module.exports = function (S) {
  const { P, K, R, f1, smooth, mix } = S, INK = S.INK;
  const ln = (pts, w, col, op = 1) => `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ')}" stroke="${col}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  const sm = (pts, w, col, op = 1) => `<path d="${smooth(pts, false, 0.5)}" stroke="${col}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  const zAt = (Z0, Z1, p = 1.2) => Z0 + Math.pow(R(), p) * (Z1 - Z0);

  // wind-cut snow: sastrugi crescents (a lit crest, a blue shadow in its lee), drift banks, and the faint wind streaks;
  // denser and larger near, thinning to nothing at distance. o: { Y, lit, shade, n, ang (wind direction, radians) }
  function snow(X0, X1, Z0, Z1, o = {}) {
    const Y = o.Y || 0, lit = o.lit || '#ffffff', sh = o.shade || '#8a9cb4', ang = o.ang ?? -0.35; let s = '';
    for (let i = 0; i < (o.n ?? 160); i++) {
      const Z = zAt(Z0, Z1, 1.6), X = X0 + R() * (X1 - X0), k = K(Z), l = (0.6 + R() * 1.6), c = P(X, Y, Z);
      if (c[0] < -40 || c[0] > S.W + 40) continue;
      const a = P(X - Math.cos(ang) * l / 2, Y, Z - Math.sin(ang) * l / 2), b = P(X + Math.cos(ang) * l / 2, Y, Z + Math.sin(ang) * l / 2), h = Math.max(0.8, k * (0.025 + R() * 0.03));
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h];
      s += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1] + h * 1.6)} ${f1(b[0])} ${f1(b[1])} Q${f1(m[0])} ${f1(m[1] - h * 0.2)} ${f1(a[0])} ${f1(a[1])} Z" fill="${sh}" opacity="${f1(0.35 + R() * 0.25)}"/>`;
      s += `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}" stroke="${lit}" stroke-width="${f1(Math.max(0.7, k * 0.012))}" fill="none" opacity="0.8"/>`;
    }
    // long wind streaks of blown snow lying along the ground (perspective lines)
    for (let i = 0; i < (o.streaks ?? 40); i++) { const Z = zAt(Z0, Z1, 1.3), X = X0 + R() * (X1 - X0), L = 1 + R() * 4, a = P(X, Y, Z), b = P(X + Math.cos(ang) * L, Y, Z + Math.sin(ang) * L); s += ln([a, b], Math.max(0.5, K(Z) * 0.01), lit, 0.35); }
    // drift banks: soft low mounds, lit on the windward side, shadowed in the lee
    for (let i = 0; i < (o.drifts ?? 8); i++) { const Z = zAt(Z0 + 1, Math.min(Z1, Z0 + 20), 1), X = X0 + R() * (X1 - X0), w = 1.5 + R() * 3.5, h = 0.12 + R() * 0.2, pts = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(P(X - w / 2 + w * t, Y + Math.sin(t * Math.PI) * h * (1 + 0.3 * Math.sin(t * 7)), Z)); }
      const base = [P(X + w / 2, Y, Z), P(X - w / 2, Y, Z)]; s += `<path d="${smooth([...pts, ...base], true, 0.4)}" fill="${mix(sh, lit, 0.55)}" opacity="0.7"/>` + sm(pts.slice(0, 6), Math.max(0.8, K(Z) * 0.015), lit, 0.9) + sm(pts.slice(5), Math.max(0.8, K(Z) * 0.015), sh, 0.7); }
    return s;
  }
  // sea ice / lake ice: a network of cracks (forking, converging to the horizon), wind-polished bare patches that take the
  // light, snow lying in the lee of every ridge. o: { Y, col, glaze, n }
  function ice(X0, X1, Z0, Z1, o = {}) {
    const Y = o.Y || 0, crack = o.crack || '#3a4a5a', glaze = o.glaze || '#ffffff'; let s = '';
    for (let i = 0; i < (o.n ?? 26); i++) { let X = X0 + R() * (X1 - X0), Z = zAt(Z0, Z1, 1.5); const pts = [P(X, Y, Z)], dir = (R() - 0.5) * 2.4;
      for (let k = 0; k < 8; k++) { X += Math.sin(dir + (R() - 0.5)) * (0.8 + R()); Z += Math.cos(dir + (R() - 0.5)) * (0.6 + R()) * (R() < 0.5 ? 1 : -0.4); pts.push(P(X, Y, Math.max(Z0, Z))); }
      s += ln(pts, Math.max(0.6, K(Z) * 0.02), crack, 0.65) + ln(pts.map(([x, y]) => [x, y + 1]), 0.6, glaze, 0.35); }
    for (let i = 0; i < (o.patches ?? 14); i++) { const Z = zAt(Z0, Z1, 1.4), X = X0 + R() * (X1 - X0), w = 1.2 + R() * 3, d = 0.4 + R() * 1, pts = []; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, m = 0.7 + R() * 0.4; pts.push(P(X + Math.cos(a) * w * m, Y, Z + Math.sin(a) * d * m)); }
      s += `<path d="${smooth(pts, true, 0.6)}" fill="${o.bare || '#9ab0c4'}" opacity="0.45"/>`; const st = pts.slice(8, 12); s += sm(st, 1, glaze, 0.5); }
    return s;
  }
  // wet sand between the tide and the strand: bands of wetness following the waterline, a sheen that takes the sky, tide
  // lines of wrack, ripples, and a scatter of shell. o: { Y, wet, sheen, wrack }
  function sand(X0, X1, Z0, Z1, o = {}) {
    const Y = o.Y || 0, wet = o.wet || '#4a4438', sheen = o.sheen || '#c8ccd0'; let s = '';
    for (const [z, op] of [[Z1 - 1.5, 0.35], [Z1 - 3.5, 0.22]]) { const pts = []; for (let X = X0; X <= X1; X += 0.8) pts.push(P(X, Y, z + Math.sin(X * 0.4) * 0.5 + Math.sin(X * 1.3) * 0.2)); s += `<path d="${smooth([...pts, P(X1, Y, Z1), P(X0, Y, Z1)], true, 0.3)}" fill="${wet}" opacity="${op}"/>`; }
    for (let i = 0; i < (o.sheens ?? 30); i++) { const Z = zAt(Z1 - 5, Z1, 1), X = X0 + R() * (X1 - X0), a = P(X, Y, Z), l = K(Z) * (0.5 + R() * 1.8); s += ln([a, [a[0] + l, a[1]]], Math.max(0.8, K(Z) * 0.015), sheen, 0.25 + R() * 0.25); }
    for (let w = 0; w < 3; w++) { const z0 = Z0 + (Z1 - Z0) * (0.3 + w * 0.2), pts = []; for (let X = X0; X <= X1; X += 0.6) pts.push(P(X, Y, z0 + Math.sin(X * 0.5 + w) * 0.4 + (R() - 0.5) * 0.15)); s += sm(pts, Math.max(1.2, K(z0) * 0.03), o.wrack || '#2a2a20', 0.65); s += sm(pts.map(([x, y]) => [x, y - 1.5]), 0.7, '#d8d0bc', 0.35); }
    for (let i = 0; i < (o.ripples ?? 60); i++) { const Z = zAt(Z0, Z1, 1.4), X = X0 + R() * (X1 - X0), a = P(X, Y, Z), b = P(X + 0.6 + R() * 0.8, Y, Z + 0.05); s += sm([a, [(a[0] + b[0]) / 2, a[1] - 1], b], 0.7, '#2a261e', 0.35); }
    return s;
  }
  // a soft shadow cast on the ground from an object at (X, Z), width w (m), toward (dx, dz) per metre of length L
  function shadow(X, Z, w, dx, dz, L, o = {}) {
    const Y = o.Y || 0, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n, px = -uz, pz = ux;
    const q = [P(X - px * w / 2, Y, Z - pz * w / 2), P(X + px * w / 2, Y, Z + pz * w / 2), P(X + px * w * 0.7 + ux * L, Y, Z + pz * w * 0.7 + uz * L), P(X - px * w * 0.7 + ux * L, Y, Z - pz * w * 0.7 + uz * L)];
    const g = S.id('sh'); S.DEFS.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${f1((q[0][0] + q[1][0]) / 2)}" y1="${f1((q[0][1] + q[1][1]) / 2)}" x2="${f1((q[2][0] + q[3][0]) / 2)}" y2="${f1((q[2][1] + q[3][1]) / 2)}"><stop offset="0" stop-color="${o.col || '#000000'}" stop-opacity="${o.op ?? 0.4}"/><stop offset="1" stop-color="${o.col || '#000000'}" stop-opacity="0"/></linearGradient>`);
    return `<path d="${smooth(q, true, 0.2)}" fill="url(#${g})"/>`;
  }
  // a pool of light lying on the ground at (X, Z), rx, rz in metres
  function pool(X, Z, rx, rz, col, op = 0.35, Y = 0) { const c = P(X, Y, Z), k = K(Z); return S.glow(c[0], c[1], k * rx, Math.max(4, k * rz * (652 * 1.2 / Z) / k * 0.5 + k * rz * 0.15), col, op); }
  // leaf and twig litter, petals or ash: a scatter of small marks on the ground. o: { cols, n, Y }
  function litter(X0, X1, Z0, Z1, o = {}) { let s = ''; const cols = o.cols || ['#3a2e22', '#5a4a34']; for (let i = 0; i < (o.n ?? 200); i++) { const Z = zAt(Z0, Z1, 1.5), X = X0 + R() * (X1 - X0), c = P(X, o.Y || 0, Z), r = Math.max(0.6, K(Z) * (0.03 + R() * 0.04)), a = R() * 180; if (c[0] < -10 || c[0] > S.W + 10) continue; s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r)}" ry="${f1(r * 0.35)}" transform="rotate(${f1(a * 0.2 - 18)} ${f1(c[0])} ${f1(c[1])})" fill="${cols[i % cols.length]}" opacity="${f1(0.5 + R() * 0.4)}"/>`; } return s; }
  return { snow, ice, sand, shadow, pool, litter };
};
