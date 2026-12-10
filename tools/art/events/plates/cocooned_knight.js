'use strict';
// The Cocooned Knight (Venom Spires): "A knight wrapped in silk, still breathing. His sword hangs outside the cocoon."
// A cocoon the shape of a man hung from the comb overhead on ropes of silk, a little off centre: the silk wound round
// and round him, thin enough over the face and chest that the steel of his helm and breastplate shows through. At the
// mouth the silk puffs out and in with his breath, a faint mist through it. His sword hangs outside, by its belt, from
// the cocoon's middle, turning slowly.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('cocooned_knight', { room: 'hive_brood', crop: { cx: 0.6, zoom: 1.4, cy: 0.45, dim: 0.42 }, light: '#e8d8b0' });
  // the comb wall behind, in shadow
  const R = 56, hx = R * Math.sqrt(3);
  for (let row = -1; row < 14; row++) for (let col = -1; col < 14; col++) { const x = col * hx + (row % 2) * hx / 2, y = row * R * 1.5;
    const pts = Array.from({ length: 6 }, (_, i) => [x + Math.cos(Math.PI / 6 + i * Math.PI / 3) * R, y + Math.sin(Math.PI / 6 + i * Math.PI / 3) * R]);
    C.raw(`<path d="${poly(pts)}" fill="#2a1c0e" stroke="${INK}" stroke-width="4"/><path d="${poly(pts.map(([px, py]) => [x + (px - x) * 0.66 + 4, y + (py - y) * 0.66 + 6]))}" fill="#0c0804"/>`); }
  C.raw(`<rect x="0" y="0" width="1200" height="1080" fill="#000" opacity="0.35"/>`);
  C.lightPool(520, 520, 520, '#e8d8b0', 0.35);
  // the silk ropes it hangs from, out of the comb above
  const K = [520, 140];
  for (const dx of [-60, -20, 30, 70]) C.raw(`<path d="M${K[0] + dx * 2.4},-10Q${K[0] + dx * 1.2},${K[1] - 40} ${K[0] + dx * 0.6},${K[1] + 30}" stroke="#e8e0cc" stroke-width="${dx % 20 ? 5 : 3}" fill="none" opacity="0.85"/>`);
  // the cocoon: a man's shape, head and shoulders, narrowing to the feet, hanging a little askew
  const sh = [[K[0] - 60, K[1] + 40], [K[0] - 20, K[1] + 4], [K[0] + 40, K[1] + 10], [K[0] + 70, K[1] + 60], [K[0] + 66, K[1] + 130], [K[0] + 150, K[1] + 190], [K[0] + 160, K[1] + 330], [K[0] + 120, K[1] + 520], [K[0] + 90, K[1] + 700], [K[0] + 60, K[1] + 800], [K[0] + 10, K[1] + 830], [K[0] - 40, K[1] + 790], [K[0] - 70, K[1] + 690], [K[0] - 110, K[1] + 500], [K[0] - 150, K[1] + 320], [K[0] - 140, K[1] + 190], [K[0] - 66, K[1] + 130]];
  C.cel(smooth(sh, true, 0.6), '#d8d0bc', { w: 6, shadow: F.crescent(sh, 90), hatch: 0.2, rim: [-4, -4], rimW: 6 });
  // the steel showing through where the silk is thin: the helm's brow and the breastplate's ridge, dull blue-grey
  C.raw(`<path d="M${K[0] - 40},${K[1] + 70}Q${K[0] + 4},${K[1] + 30} ${K[0] + 50},${K[1] + 70}L${K[0] + 46},${K[1] + 110}L${K[0] - 36},${K[1] + 110}Z" fill="#6a7480" opacity="0.5"/><path d="M${K[0] - 34},${K[1] + 96}L${K[0] + 44},${K[1] + 96}" stroke="#1a1e24" stroke-width="7" opacity="0.6"/>`);
  C.raw(`<path d="M${K[0] - 90},${K[1] + 220}Q${K[0] + 6},${K[1] + 180} ${K[0] + 100},${K[1] + 220}L${K[0] + 80},${K[1] + 380}Q${K[0] + 6},${K[1] + 410} ${K[0] - 70},${K[1] + 380}Z" fill="#6a7480" opacity="0.4"/><path d="M${K[0] + 6},${K[1] + 200}L${K[0] + 6},${K[1] + 400}" stroke="#c8d0d8" stroke-width="4" opacity="0.5"/>`);
  // the silk wound round him in bands, slanting, curving round the body
  const ck = 'ck' + C.id_(); C.def(`<clipPath id="${ck}"><path d="${smooth(sh, true, 0.6)}"/></clipPath>`); C.raw(`<g clip-path="url(#${ck})">`);
  // wound round and round him: each band dips across the front, the turns slanting the same way like a spool
  for (let i = 0; i < 24; i++) { const y = K[1] + 30 + i * 34, w = 220, a = [K[0] - w, y + 26], b = [K[0] + w, y - 26], m = [K[0], y + 46];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f(m[0])},${f(m[1])} ${f(b[0])},${f(b[1])}" stroke="#f4f0e4" stroke-width="3.5" fill="none" opacity="0.75"/><path d="M${f(a[0])},${f(a[1] + 5)}Q${f(m[0])},${f(m[1] + 5)} ${f(b[0])},${f(b[1] + 5)}" stroke="#7a725e" stroke-width="2.4" fill="none" opacity="0.6"/>`); }
  C.raw('</g>');
  // breath: the silk over the mouth puffed out, a faint mist through it
  C.raw(`<ellipse cx="${K[0] + 62}" cy="${K[1] + 124}" rx="16" ry="12" fill="#e8e2d0" stroke="${INK}" stroke-width="3"/>`);
  T.puffs(C, K[0] + 82, K[1] + 120, 90, 26, { op: 0.4, n: 6, drift: 40, col: '#f0ece4' });
  // the sword outside, hanging by its belt from the cocoon's middle, a little turned
  const B = [K[0] + 140, K[1] + 420];
  C.raw(`<path d="M${B[0] - 20},${B[1] - 30}Q${B[0] + 10},${B[1]} ${B[0] + 30},${B[1] + 30}" stroke="${INK}" stroke-width="14" fill="none"/><path d="M${B[0] - 20},${B[1] - 30}Q${B[0] + 10},${B[1]} ${B[0] + 30},${B[1] + 30}" stroke="#5a3a22" stroke-width="8" fill="none"/>`);
  const S0 = [B[0] + 34, B[1] + 34], S1 = [B[0] + 84, B[1] + 430];
  C.raw(`<path d="M${S0[0]},${S0[1]}L${S1[0]},${S1[1]}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${S0[0]},${S0[1]}L${S1[0]},${S1[1]}" stroke="#3a2a1c" stroke-width="20" stroke-linecap="round"/>`);
  C.raw(`<path d="M${S0[0] - 50},${S0[1] + 10}L${S0[0] + 54},${S0[1] - 4}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M${S0[0] - 50},${S0[1] + 10}L${S0[0] + 54},${S0[1] - 4}" stroke="#9a9a94" stroke-width="10" stroke-linecap="round"/>`);
  C.raw(`<path d="M${S0[0]},${S0[1]}L${S0[0] - 8},${S0[1] - 70}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M${S0[0]},${S0[1]}L${S0[0] - 8},${S0[1] - 70}" stroke="#5a4030" stroke-width="11"/><circle cx="${S0[0] - 10}" cy="${S0[1] - 80}" r="16" fill="#9a9a94" stroke="${INK}" stroke-width="5"/>`);
  C.safe('sword', S1[0], S1[1]); C.safe('head', K[0], K[1] + 60);
  return C.svg();
};
