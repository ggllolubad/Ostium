// ---- relics, round two (relic brief 2026-12-10): ten objects drawn in the grim icon style, injected with the fixes.
// Shared bits: a path sampler, chain links laid along a path, a cast shadow under the object.
const R2 = {
  // Catmull-Rom through pts, sampled every ~1 px
  path(pts) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]))); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } } o.push(pts[pts.length - 1]); return o; },
  // chain links along pts; col(t) gives each link's colour (t 0..1 along the chain)
  chain(pts, step, col, w = 1.7) {
    const s = R2.path(pts); let acc = 0, i = 0, out = ''; const L = [];
    for (let k = 1; k < s.length; k++) { acc += Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]); if (acc >= step) { L.push(k); acc = 0; } }
    for (const k of L) {
      const p = s[k], q = s[Math.max(0, k - 2)], ang = Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI, c = typeof col === 'function' ? col(k / s.length) : col;
      const rx = step * 0.62, ry = i % 2 ? step * 0.18 : step * 0.36;
      out += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(ang)} ${f(p[0])} ${f(p[1])})" fill="none" stroke="${INK}" stroke-width="${f(w + 2)}"/>` +
        `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(ang)} ${f(p[0])} ${f(p[1])})" fill="none" stroke="${c}" stroke-width="${f(w)}"/>`;
      i++;
    }
    return out;
  },
  shadow(x, y, rx, ry = 4.5, op = 0.45) { return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="${op}"/>`; },
  lerp(c1, c2, t) { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = h(c1), B = h(c2); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); },
  ell(cx, cy, rx, ry, rot = 0, n = 48, notch) { const r = rot * Math.PI / 180, o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; let k = 1; if (notch && Math.abs(((t - notch[0] + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < notch[1]) k = notch[2]; const x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k; o.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]); } return o; },
};

// ---- Censer Chain: three brass chains and no censer, gathered into one pull ring, coiled loosely below, the lowest third
// black with soot, three empty end-hooks
I.rl_censer_chain = (a, P) => {
  a.raw(R2.shadow(68, 112, 42, 5));
  const brass = G.gold, soot = '#2a2420', col = t => t < 0.55 ? brass : R2.lerp(brass, soot, (t - 0.55) / 0.2);
  const runs = [
    [[46, 24], [34, 46], [26, 72], [24, 94], [36, 108], [58, 110], [70, 100], [60, 90], [48, 96], [52, 106]],
    [[52, 26], [50, 52], [50, 78], [58, 96], [80, 106], [100, 102], [104, 88], [92, 82], [80, 88]],
    [[56, 24], [64, 46], [76, 70], [92, 86], [108, 100], [112, 110], [96, 112]],
  ];
  for (const r of runs) {
    a.raw(R2.chain(r, 5.6, col, 1.9));
    // an empty end-hook: a short shank then an open curl, turned along the chain's last direction
    const [x, y] = r[r.length - 1], [px, py] = r[r.length - 2], ang = Math.atan2(y - py, x - px) * 180 / Math.PI;
    const hk = 'M0 0 L7 0 C13 0 14 -8 8 -9 C4 -9 3 -6 4 -4';
    a.raw(`<g transform="translate(${x} ${y}) rotate(${f(ang)})"><path d="${hk}" stroke="${INK}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="${hk}" stroke="#3a3028" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`);
  }
  // the pull ring the three are gathered into
  a.raw(`<path d="M44 24 Q52 32 58 24" stroke="${INK}" stroke-width="6.4" fill="none"/><path d="M44 24 Q52 32 58 24" stroke="${brass}" stroke-width="3.2" fill="none"/>`);
  a.raw(`<ellipse cx="51" cy="14" rx="12" ry="9" fill="none" stroke="${INK}" stroke-width="8.4"/><ellipse cx="51" cy="14" rx="12" ry="9" fill="none" stroke="${brass}" stroke-width="4.6"/><path d="M41 10 A12 9 0 0 1 56 5.4" stroke="${G.goldL}" stroke-width="1.8" fill="none"/>`);
};

// ---- Smoked Glass: a palm-sized disc of near-black glass in a grey lead rim, a thumb streak wiped clear through the soot,
// a chipped edge, a brown leather thong
I.rl_smoked_glass = (a, P) => {
  a.raw(R2.shadow(66, 112, 36, 5));
  // the thong: looped through the rim at the top, trailing down to the left
  a.raw(`<path d="M58 22 C40 10 18 22 20 48 C22 70 14 86 22 104" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M58 22 C40 10 18 22 20 48 C22 70 14 86 22 104" stroke="#6a4a2e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 104 l-3 6 M22 104 l3 5" stroke="#6a4a2e" stroke-width="1.6"/>`);
  const notch = [-0.75, 0.16, 0.9];
  const rim = R2.ell(66, 66, 40, 37, -12, 64), glass = R2.ell(66, 66, 32, 29.5, -12, 64, [notch[0], 0.2, 0.86]);
  P.S(smooth(rim, true, 0.3), '#6e6c70', { depth: 6, mottle: 0.6, ink: 1.8, outline: 4 });
  // lead's soft dents on the rim
  a.raw(`<circle cx="30" cy="80" r="1.6" fill="${INK}" opacity="0.5"/><circle cx="48" cy="102" r="1.4" fill="${INK}" opacity="0.5"/><circle cx="100" cy="54" r="1.5" fill="${INK}" opacity="0.5"/>`);
  P.S(smooth(glass, true, 0.3), '#17141a', { depth: 4, mottle: 0.2, hatch: 0, ink: 1.6,
    decals: `<path d="M38 86 C52 72 72 60 96 50" stroke="#6a5e52" stroke-width="11" fill="none" stroke-linecap="round" opacity="0.75"/><path d="M40 85 C54 72 72 61 94 52" stroke="#8a7e70" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>` +
      `<path d="M46 50 C50 44 56 40 62 38" stroke="#c8c8d0" stroke-width="1.6" fill="none" opacity="0.55"/>` });
  // the chip: lit fracture facets at the glass edge
  a.raw(`<path d="M93 54 L88 60 L95 63" stroke="#a8a4b0" stroke-width="1.4" fill="#3a3640" stroke-linejoin="round"/>`);
  // the loop of lead the thong passes through
  a.raw(`<ellipse cx="58" cy="27" rx="5" ry="4" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="58" cy="27" rx="5" ry="4" fill="none" stroke="#6e6c70" stroke-width="2.4"/>`);
};

// ---- Whetstone Psalter: a small prayer book in dark oak boards, a grey-green whetstone strapped across the cover by a
// cracked leather strap with an iron buckle, a long groove worn down the stone
I.rl_whetstone_psalter = (a, P) => {
  a.raw(R2.shadow(66, 110, 44, 5));
  // page block (side) and spine
  P.S(poly([[34, 88], [106, 70], [106, 82], [34, 101]]), '#cfc2a0', { depth: 3, mottle: 0.5, hatch: 0, ink: 1.6, lines: [0, 1, 2, 3].map(i => ({ d: `M36 ${91 + i * 2.6} L104 ${73 + i * 2.6}`, w: 0.7, op: 0.6 })) });
  P.S(poly([[18, 60], [34, 88], [34, 101], [18, 73]]), '#2e2018', { depth: 3, ink: 1.6 });
  // the cover board
  P.S(poly([[18, 58], [88, 40], [108, 68], [34, 88]]), '#4a3424', { depth: 8, mottle: 0.6, tex: 'url(#grain)', texOp: 0.5, ink: 1.8, outline: 4,
    decals: `<path d="M24 62 L88 46 L102 66 L38 83 Z" stroke="#2a1c12" stroke-width="1.2" fill="none" opacity="0.8"/>` + a.stain(92, 54, 7, '#1c130c', 0.6) });
  // the whetstone along the cover
  P.S(smooth([[26, 66], [84, 50], [94, 56], [92, 64], [36, 80], [26, 76]], true, 0.35), '#6a786a', { depth: 6, mottle: 0.8, ink: 1.8, outline: 3,
    decals: `<path d="M32 72 C50 67 70 61 88 56" stroke="#2e3830" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M32 70 C50 65 70 59 88 54" stroke="#a8b4a4" stroke-width="1" fill="none" opacity="0.8"/>`, spec: ['M34 67 L60 60'] });
  // the strap round book and stone, with its buckle
  P.S(poly([[58, 46], [68, 43], [83, 76], [83, 89], [73, 92], [73, 79]]), '#5a3e26', { depth: 3, mottle: 0.6, ink: 1.6, outline: 3,
    decals: `<path d="M62 50 l4 2 M66 60 l5 1 M70 70 l3 3 M75 84 l5 -1" stroke="#2a1a10" stroke-width="1" opacity="0.9"/>` });
  a.raw(`<rect x="62" y="58" width="13" height="11" rx="1.6" transform="rotate(-24 68 63)" fill="none" stroke="${INK}" stroke-width="5"/><rect x="62" y="58" width="13" height="11" rx="1.6" transform="rotate(-24 68 63)" fill="none" stroke="${G.steel}" stroke-width="2.2"/><path d="M66 63 L74 60" stroke="${INK}" stroke-width="2"/>`);
};

// ---- Knotted Cord: a pale hemp penitent's cord, greyed, doubled over at a loop; five knots down the doubled run, the
// tails parting, three knots at one frayed end, a rust-brown stain on one knot
I.rl_knotted_cord = (a, P) => {
  a.raw(R2.shadow(66, 112, 42, 5));
  const hemp = '#a8a28e', cordW = 6.4;
  const draw = pts => { const d = smooth(pts, false, 0.5); a.raw(`<path d="${d}" stroke="${INK}" stroke-width="${cordW + 3.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${hemp}" stroke-width="${cordW}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#6a6250" stroke-width="${cordW}" fill="none" stroke-dasharray="1.2 3.6" opacity="0.45"/>`); };
  // the loop and the doubled run (two strands side by side)
  draw([[32, 12], [18, 20], [16, 36], [28, 48], [38, 52], [52, 58], [66, 70], [78, 84]]);
  draw([[32, 12], [46, 18], [46, 34], [40, 48], [44, 54], [58, 62], [72, 72], [82, 80]]);
  // the tails parting below the last knot
  draw([[78, 84], [76, 96], [70, 108]]);
  draw([[82, 80], [96, 90], [108, 104]]);
  const knot = (x, y, r, stain) => P.S(blob(x, y, r, P.R, 8, 0.12), hemp, { depth: r * 0.5, mottle: 0.6, ink: 1.8, outline: 3,
    decals: `<path d="M${x - r} ${y - 1} Q${x} ${y + r * 0.6} ${x + r} ${y - 2} M${x - r * 0.7} ${y - r * 0.6} Q${x} ${y} ${x + r * 0.6} ${y - r * 0.8}" stroke="${INK}" stroke-width="1.2" fill="none" opacity="0.8"/>` + (stain ? a.stain(x + 1, y + 1, r * 0.9, '#6a2a16', 0.95) : '') });
  [[38, 52], [50, 59], [62, 67], [72, 75], [81, 83]].forEach(([x, y], i) => knot(x, y, 7.2, i === 2));
  [[95, 91], [100, 96], [105, 101]].forEach(([x, y]) => knot(x, y, 4.6));
  // frayed ends
  a.raw([[70, 108, [[-6, 6], [-2, 8], [2, 7], [4, 4]]], [108, 104, [[4, 6], [7, 3], [8, 0], [2, 7]]]].map(([x, y, fs]) => fs.map(([dx, dy]) => `<path d="M${x} ${y} l${dx} ${dy}" stroke="${hemp}" stroke-width="1.4" stroke-linecap="round"/>`).join('')).join(''));
};

// ---- Thurible: a censer hanging from its three chains and an iron ring; a brass bowl and a pierced lid, ember light in the
// piercings, one thin thread of smoke
I.rl_thurible = (a, P) => {
  a.raw(R2.shadow(64, 116, 26, 4, 0.35));
  // the chains from the ring to the bowl's lugs (the middle one runs through the finial)
  a.raw(R2.chain([[64, 14], [44, 50], [36, 74]], 5, G.gold, 1.7) + R2.chain([[64, 14], [84, 50], [92, 74]], 5, G.gold, 1.7) + R2.chain([[64, 14], [64, 40]], 5, G.gold, 1.7));
  a.raw(`<ellipse cx="64" cy="10" rx="8" ry="6" fill="none" stroke="${INK}" stroke-width="6.4"/><ellipse cx="64" cy="10" rx="8" ry="6" fill="none" stroke="${G.iron}" stroke-width="3.4"/>`);
  // the bowl and foot
  P.S(poly([[54, 100], [74, 100], [80, 110], [48, 110]]), G.gold, { depth: 4, ink: 1.8, outline: 3 });
  P.S(smooth([[32, 76], [96, 76], [92, 90], [78, 102], [50, 102], [36, 90]], true, 0.5), G.gold, { depth: 10, mottle: 0.5, ink: 1.8, outline: 4, spec: ['M40 82 C44 92 52 98 60 100'], specOp: 0.6,
    decals: a.stain(78, 92, 8, '#3a2a14', 0.6) });
  P.S(poly([[30, 72], [98, 72], [98, 78], [30, 78]]), G.goldL, { depth: 2, ink: 1.6 });
  // the pierced lid, lit from within
  const lid = smooth([[34, 72], [94, 72], [88, 58], [74, 48], [64, 44], [54, 48], [40, 58]], true, 0.5);
  P.S(lid, G.gold, { depth: 8, mottle: 0.4, ink: 1.8, outline: 4, decals: [[46, 64], [56, 60], [66, 58], [76, 60], [86, 64], [52, 52 + 16], [62, 67], [72, 67], [82, 68]].map(([x, y]) => `<path d="M${x} ${y - 3} l2.4 3 l-2.4 3 l-2.4 -3 Z" fill="#ffb050" stroke="#1a0e06" stroke-width="1"/>`).join('') });
  a.raw(a.glow(64, 62, 22, '#ff9a3a', 0.35));
  P.S(blob(64, 42, 5, P.R, 7, 0.05), G.goldL, { depth: 2, ink: 1.6, outline: 2 });
  // one thread of smoke from a piercing
  a.raw(`<path d="M76 56 C82 46 74 38 82 28 C88 20 82 12 88 4" stroke="#8a8078" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.75"/>`);
};

// ---- Warding Salt: a small unbleached linen pouch lying open, a twine drawstring, coarse grey-white salt poured out of
// its mouth in a broken curve (never a full circle)
I.rl_warding_salt = (a, P) => {
  a.raw(R2.shadow(40, 106, 30, 5) + R2.shadow(80, 104, 34, 3, 0.25));
  // the salt: a broad curve from the pouch mouth sweeping right and up round, broken in two places
  const arc = t => { const ang = 2.3 - t * 3.3; return [70 + Math.cos(ang) * 40, 70 + Math.sin(ang) * 32]; };
  const runs = [[0, 0.34], [0.43, 0.7], [0.79, 1]];
  for (const [t0, t1] of runs) { const pts = []; for (let i = 0; i <= 10; i++) pts.push(arc(t0 + (t1 - t0) * i / 10)); const d = smooth(pts, false, 0.5), w = 4.6 - t0 * 2.4;
    a.raw(`<path d="${d}" stroke="${INK}" stroke-width="${f(w + 2.4)}" fill="none" stroke-linecap="round" opacity="0.7"/><path d="${d}" stroke="#a8a49a" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`); }
  let salt = '';
  for (let i = 0; i < 200; i++) { const t = P.R(); if (!runs.some(([a0, a1]) => t > a0 + 0.01 && t < a1 - 0.01)) continue;
    const [x0, y0] = arc(t), x = x0 + (P.R() - 0.5) * 8, y = y0 + (P.R() - 0.5) * 6, s = 1.4 + P.R() * 1.8;
    salt += `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" transform="rotate(${f(P.R() * 90)} ${f(x)} ${f(y)})" fill="${P.R() < 0.35 ? '#b4b0a6' : '#f2f0ea'}" stroke="${INK}" stroke-width="0.5"/>`; }
  a.raw(salt);
  // the pouch lying on its side, the slack mouth turned to the right where the salt runs out
  P.S(smooth([[10, 96], [8, 74], [18, 56], [38, 52], [52, 60], [56, 84], [46, 102], [24, 106]], true, 0.5), '#c4b896', { depth: 12, mottle: 0.6, tex: 'url(#weave)', texOp: 0.45, ink: 1.8, outline: 4.4,
    decals: a.fold(20, 62, 22, 100, 5) + a.fold(34, 58, 38, 100, 4) + a.stain(24, 96, 10, '#8a7a5a', 0.4) });
  P.S(smooth([[42, 56], [56, 54], [64, 68], [58, 84], [48, 80]], true, 0.5), '#3a3226', { depth: 2, hatch: 0, ink: 1.8, outline: 3 });
  // the twine drawstring round the mouth, its ends trailing
  const tw = 'M42 56 C52 50 62 58 62 70 M44 58 C38 74 40 90 52 98 C58 102 66 102 70 106';
  a.raw(`<path d="${tw}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${tw}" stroke="#9a8a62" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
};

// ---- Barbed Rosary: a loop of black-brown wooden beads in groups, a dark iron thorn standing proud between each group, a
// small iron cross, one bead stained red
I.rl_barbed_rosary = (a, P) => {
  a.raw(R2.shadow(64, 116, 30, 4, 0.35));
  const cx = 62, cy = 50, rx = 38, ry = 32, groups = 5, per = 4, slots = groups * (per + 1), pts = [];
  for (let i = 0; i < slots; i++) { const t = -Math.PI / 2 + (i + 0.5) / slots * Math.PI * 2 + 0.12; pts.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, t, i % (per + 1) === per]); }
  const loop = smooth(pts.map(p => [p[0], p[1]]), true, 1);
  a.raw(`<path d="${loop}" stroke="${INK}" stroke-width="5" fill="none"/><path d="${loop}" stroke="#6a5a42" stroke-width="2" fill="none"/>`);
  // the tail down to the cross
  const bot = [cx, cy + ry];
  a.raw(`<path d="M${bot[0]} ${bot[1]} L64 92" stroke="${INK}" stroke-width="5"/><path d="M${bot[0]} ${bot[1]} L64 92" stroke="#6a5a42" stroke-width="2"/>`);
  let k = 0;
  for (const [x, y, t, thorn] of pts) {
    if (thorn) {
      // an iron thorn: a barbed spike standing outward from the loop
      const ox = Math.cos(t), oy = Math.sin(t) * ry / rx, l = Math.hypot(ox, oy), ux = ox / l, uy = oy / l, nx = -uy, ny = ux;
      P.S(poly([[x - nx * 4, y - ny * 4], [x + ux * 14, y + uy * 14], [x + nx * 4, y + ny * 4], [x - ux * 4, y - uy * 4]]), '#3a3836', { depth: 2, ink: 1.6, outline: 3 });
      P.S(poly([[x + ux * 5 + nx * 2, y + uy * 5 + ny * 2], [x + ux * 7 + nx * 8, y + uy * 7 + ny * 8], [x + ux * 9 + nx * 2, y + uy * 9 + ny * 2]]), '#3a3836', { depth: 1, ink: 1.4 });
    } else {
      const red = k === 6; k++;
      P.S(`M${f(x - 6)} ${f(y)} a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0`, red ? '#5a1e14' : '#3a2a1e', { depth: 3, ink: 1.6, spec: [`M${f(x - 3)} ${f(y - 2.6)} l2.4 -1.4`], specOp: 0.6,
        decals: red ? a.stain(x + 1, y + 1, 4.4, '#8a2a1a', 0.9) : '' });
    }
  }
  // the small iron cross, plain
  P.S(poly([[60, 88], [68, 88], [68, 96], [78, 96], [78, 103], [68, 103], [68, 118], [60, 118], [60, 103], [50, 103], [50, 96], [60, 96]]), '#4a4644', { depth: 4, mottle: 0.5, ink: 1.8, outline: 4, decals: a.stain(64, 110, 5, G.rust, 0.7), spec: ['M62 91 L62 114'] });
};

// ---- Door Wedge: a thick weathered oak wedge with one iron band near the thick end; the struck end mushroomed and split,
// bite marks along the thin edge
I.rl_door_wedge = (a, P) => {
  a.raw(R2.shadow(62, 106, 50, 5));
  const oak = '#5e4632', oakL = '#7e6246', grain = { tex: 'url(#grain)', texOp: 0.55 };
  // the sloped top face (the long bevel), then the side face (the wedge's triangle)
  P.S(poly([[10, 100], [84, 40], [98, 30], [24, 96]]), oakL, Object.assign({ depth: 4, mottle: 0.6, ink: 1.8, outline: 4, lines: [{ d: 'M22 96 L92 36', w: 0.9, op: 0.6 }, { d: 'M34 86 L90 40', w: 0.8, op: 0.5 }] }, grain));
  P.S(poly([[10, 100], [84, 40], [92, 104], [14, 104]]), oak, Object.assign({ depth: 8, mottle: 0.6, ink: 1.8, outline: 4,
    lines: [{ d: 'M18 100 L80 52', w: 1, op: 0.6 }, { d: 'M34 102 L84 68', w: 0.9, op: 0.5 }, { d: 'M56 103 L88 86', w: 0.9, op: 0.5 }], decals: a.stain(40, 98, 10, '#2a1c12', 0.4) }, grain));
  // the iron band near the thick end, round side and bevel
  P.S(poly([[66, 54], [74, 48], [80, 104], [70, 104]]), '#55524e', { depth: 3, mottle: 0.6, ink: 1.8, outline: 3, decals: a.stain(74, 86, 6, G.rust, 0.8), spec: ['M70 58 L74 100'], specOp: 0.5 });
  P.S(poly([[66, 54], [74, 48], [88, 38], [80, 44]]), '#6a6662', { depth: 2, ink: 1.6 });
  a.raw(a.rivet(72, 64, 1.8) + a.rivet(75, 94, 1.8));
  // the struck end: mushroomed past the body and split
  P.S(smooth([[80, 36], [90, 26], [102, 26], [104, 40], [100, 72], [100, 104], [94, 110], [88, 106], [86, 56]], true, 0.45), '#6e5440', { depth: 6, mottle: 0.7, ink: 1.8, outline: 4.4,
    decals: `<path d="M96 28 L94 44 L98 52 M100 74 L94 84 L96 94 M86 36 l8 -6" stroke="${INK}" stroke-width="1.8" fill="none"/>` + a.stain(96, 62, 7, '#2a1c12', 0.6), spec: ['M90 30 C96 28 100 30 102 36'], specOp: 0.5 });
  // bite marks along the thin edge
  a.raw([[22, 90], [32, 82], [44, 72]].map(([x, y]) => `<path d="M${x - 2} ${y + 2} q1 -4 5 -4" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join(''));
};

// ---- Tithe Box: a small dark-oak alms box with black iron straps, a slot in the lid and a heavy padlock, a lead badge
// half through the slot
I.rl_tithe_box = (a, P) => {
  a.raw(R2.shadow(64, 112, 44, 5));
  const oak = '#4a3424';
  // front, side, lid
  P.S(poly([[22, 56], [82, 64], [82, 108], [22, 100]]), oak, { depth: 8, mottle: 0.6, tex: 'url(#grain)', texOp: 0.5, ink: 1.8, outline: 4 });
  P.S(poly([[82, 64], [106, 52], [106, 94], [82, 108]]), '#36261a', { depth: 6, mottle: 0.6, tex: 'url(#grain)', texOp: 0.5, ink: 1.8, outline: 4 });
  P.S(poly([[22, 56], [48, 44], [106, 52], [82, 64]]), '#5a4230', { depth: 4, mottle: 0.6, tex: 'url(#grain)', texOp: 0.5, ink: 1.8, outline: 4 });
  // the lead badge half through the slot, then the slot's lip over it
  P.S(smooth([[58, 34], [70, 32], [72, 46], [64, 55], [56, 46]], true, 0.4), '#8a8c90', { depth: 3, ink: 1.6, outline: 3, decals: `<path d="M60 40 C62 46 66 46 68 40" stroke="${INK}" stroke-width="1.4" fill="none"/>` });
  a.raw(`<path d="M48 53 L80 57" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M48 51.6 L80 55.6" stroke="#7a5e42" stroke-width="1" opacity="0.7"/>`);
  // the iron straps, wrapping front, lid and side, with rivets
  for (const [x, dx] of [[32, 0], [68, 0]]) {
    const t = (x - 22) / 60;
    P.S(poly([[x, 56 + t * 8 + 0], [x + 7, 57 + t * 8 + 0.6], [x + 7, 102 + t * 7], [x, 101 + t * 7]]), '#2a2826', { depth: 2, ink: 1.4, decals: a.stain(x + 3, 90, 4, G.rust, 0.6) });
    a.raw(a.rivet(x + 3.5, 64 + t * 8, 1.6) + a.rivet(x + 3.5, 94 + t * 8, 1.6));
  }
  P.S(poly([[90, 60], [96, 57], [96, 99], [90, 102]]), '#22201e', { depth: 2, ink: 1.4 });
  // the hasp and the heavy padlock on the front
  a.raw(`<path d="M52 62 L52 72" stroke="${INK}" stroke-width="7"/><path d="M52 62 L52 72" stroke="#2a2826" stroke-width="4"/>`);
  a.raw(`<path d="M45 82 L45 74 Q52 64 59 74 L59 82" stroke="${INK}" stroke-width="6" fill="none"/><path d="M45 82 L45 74 Q52 64 59 74 L59 82" stroke="${G.steel}" stroke-width="2.8" fill="none"/>`);
  P.S(smooth([[40, 80], [64, 80], [64, 98], [52, 102], [40, 98]], true, 0.3), '#3a3836', { depth: 5, mottle: 0.6, ink: 1.8, outline: 3, decals: a.stain(56, 94, 6, G.rust, 0.7) + `<path d="M52 86 a2.4 2.4 0 1 0 0.1 0 M52 88 L52 94" stroke="${INK}" stroke-width="2" fill="${INK}"/>`, spec: ['M43 84 L43 96'] });
};

// ---- Beggar's Bowl: a greasy dark turned wooden bowl, cracked and mended with three iron staples, a chipped rim, two lead
// badges inside
I.rl_beggars_bowl = (a, P) => {
  a.raw(R2.shadow(64, 108, 46, 6));
  const wood = '#4a3626';
  // the outer bowl, the chip cut into its rim at the upper left
  const rimPts = R2.ell(64, 60, 46, 22, 0, 60, [Math.PI * 1.22, 0.1, 0.9]);
  const body = [...rimPts.filter(p => p[1] >= 58), [96, 92], [80, 102], [48, 102], [32, 92]];
  P.S(smooth([[18, 60], [22, 78], [36, 96], [52, 104], [76, 104], [92, 96], [106, 78], [110, 60]], false, 0.5) + ' Z', wood, { depth: 12, mottle: 0.6, tex: 'url(#grain)', texOp: 0.45, ink: 1.8, outline: 4,
    spec: ['M26 70 C32 84 42 94 54 98'], specOp: 0.7, decals: a.stain(86, 88, 10, '#1c130c', 0.6) + a.stain(40, 80, 8, '#2a1a10', 0.4) });
  // the rim and the dark interior
  P.S(smooth(rimPts, true, 0.3), '#5a4432', { depth: 2, ink: 1.8, outline: 3 });
  P.S(smooth(R2.ell(64, 61, 40, 18, 0, 60, [Math.PI * 1.22, 0.12, 0.88]), true, 0.3), '#241810', { depth: 6, hatch: 0, ink: 1.4, spec: ['M80 50 C88 52 94 56 98 60'], specOp: 0.5 });
  // two lead badges lying inside
  P.S(smooth([[48, 56], [58, 52], [62, 62], [54, 70], [46, 64]], true, 0.4), '#7e8084', { depth: 3, ink: 1.6, outline: 2.4, decals: `<path d="M50 58 C52 64 56 64 58 58" stroke="${INK}" stroke-width="1.2" fill="none"/>` });
  P.S(`M68 64 a8 6 0 1 0 16 0 a8 6 0 1 0 -16 0`, '#8a8c90', { depth: 3, ink: 1.6, outline: 2.4, decals: `<path d="M72 64 l8 0 M76 60 l0 8" stroke="${INK}" stroke-width="1.2"/>` });
  // the chip out of the rim: raw paler wood in a V
  a.raw(`<path d="M92 74 L97 81 L103 70 L100 67 Z" fill="#9a7a56" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M97 81 L99 72" stroke="${INK}" stroke-width="0.8"/>`);
  // the crack down the front, and three iron staples across it
  a.raw(`<path d="M70 82 L67 88 L71 94 L68 103" stroke="${INK}" stroke-width="2.2" fill="none"/>`);
  for (const [x, y] of [[69, 86], [70, 93], [69, 99]]) a.raw(`<path d="M${x - 6} ${y + 1} L${x - 5} ${y - 1} L${x + 5} ${y - 1} L${x + 6} ${y + 1}" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linejoin="round"/><path d="M${x - 6} ${y + 1} L${x - 5} ${y - 1} L${x + 5} ${y - 1} L${x + 6} ${y + 1}" stroke="#5a5652" stroke-width="2" fill="none" stroke-linejoin="round"/>`);
};
