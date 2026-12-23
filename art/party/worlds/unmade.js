// The holes the void leaves, drawn one way for every world that has them (2026-12-22). They were clean circles with a
// pale ring, and at the size the game shows them read as white stickers or portholes (and as eyes). A hole is now an
// unmade place in the thing: a slightly uneven mouth eaten into the surface, the thickness of what is left catching the
// light on the side away from the key light, black behind it, the lip bruised dark, a few hairline cracks running out
// with a broken violet glint. No ring runs all the way round.
// unmade(f, c, rx, ry, a): c the middle, rx / ry the hole's radii, a its tilt in radians. Uses its own random numbers, so
// the rest of the figure is drawn as before.
'use strict';
const n1 = v => (+v).toFixed(1);
function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function closed(p) {   // a smooth closed path through points
  const n = p.length; let d = `M${n1(p[0][0])},${n1(p[0][1])}`;
  for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += ` C${n1(b[0] + (c[0] - a[0]) / 6)},${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)},${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])},${n1(c[1])}`; }
  return d + 'Z';
}
function unmade(f, c, rx, ry = rx, a = 0) {
  const R = rng(Math.round(c[0] * 131 + c[1] * 977 + rx * 53)), N = 13, ca = Math.cos(a), sa = Math.sin(a);
  const w = Array.from({ length: N }, () => 1.04 + R() * 0.2);   // never inside the circle that was cut away
  const at = (k, t, dx = 0, dy = 0) => { const x = Math.cos(t) * rx * k + dx, y = Math.sin(t) * ry * k + dy; return [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca]; };
  const mouth = closed(w.map((k, i) => at(k, i / N * 6.2832)));
  const m = Math.min(rx, ry), id = f.id('um');
  // what lies behind, pushed toward the key light (foes are built facing right with the key at the upper right, then
  // mirrored): the strip left over on the far side is the thickness
  const back = closed(w.map((k, i) => at(k * 0.86, i / N * 6.2832, m * 0.17, -m * 0.17)));
  f.defs.push(`<clipPath id="${id}"><path d="${mouth}"/></clipPath>`);
  f.defs.push(`<radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="${n1(c[0])}" cy="${n1(c[1])}" r="${n1(m * 1.75)}"><stop offset="0.55" stop-color="#0d0812" stop-opacity="0.62"/><stop offset="1" stop-color="#0d0812" stop-opacity="0"/></radialGradient>`);
  let s = `<path d="${closed(w.map((k, i) => at(k * 1.5, i / N * 6.2832)))}" fill="url(#${id}g)"/>`;
  const nc = m > 7 ? 4 : 3, t0 = R() * 6.28;
  for (let i = 0; i < nc; i++) {   // cracks: thin from the lip outward, each with one kink
    const t = t0 + i / nc * 6.2832 + (R() - 0.5) * 0.9, L = 1.5 + R() * 0.55, k = (R() - 0.5) * 0.34, A = at(1.08, t), B = at((1.08 + L) / 2, t + k * 0.5), C = at(L, t + k);
    s += `<path d="M${n1(A[0])},${n1(A[1])} L${n1(B[0])},${n1(B[1])} L${n1(C[0])},${n1(C[1])}" fill="none" stroke="#120b16" stroke-width="${n1(Math.max(1, m * 0.1))}" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
    if (i % 2 === 0) s += `<path d="M${n1(A[0])},${n1(A[1])} L${n1(B[0])},${n1(B[1])}" fill="none" stroke="#8a5cc0" stroke-width="${n1(Math.max(0.6, m * 0.045))}" stroke-linecap="round" opacity="0.75"/>`;
  }
  s += `<path d="${mouth}" fill="#4b4152"/>`;
  s += `<g clip-path="url(#${id})"><path d="${back}" fill="#050307" stroke="#1a1220" stroke-width="${n1(Math.max(0.8, m * 0.08))}"/>`;
  // the broken violet glint along the far lip, a third of the way round and no more
  const g = [4, 5, 6].map(i => at(0.9, (i - 4.6) / N * 6.2832 + 0.5)); s += `<path d="M${g.map(p => n1(p[0]) + ',' + n1(p[1])).join(' L')}" fill="none" stroke="#9a6fd0" stroke-width="${n1(Math.max(0.7, m * 0.07))}" stroke-linecap="round" opacity="0.7"/></g>`;
  s += `<path d="${mouth}" fill="none" stroke="#140d14" stroke-width="${n1(Math.max(1.3, m * 0.13))}" stroke-linejoin="round"/>`;
  f.raw(s);
}
module.exports = { unmade };
