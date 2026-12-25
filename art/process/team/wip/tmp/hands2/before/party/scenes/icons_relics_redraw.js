// ---- the first fourteen relics redrawn to the relic brief's rules (Cole, 2026-12-10): one object turned off upright, heavy
// ink outline, material told by its surface, a soft cast shadow, no glow except where the object makes light. Each keeps its
// object; the hourglass now lies on its side and the anchor relic is one link, so neither reads as the Doom or Anchor status.
R2.halfRing = (cx, cy, rx, ry, t, rot, a0, a1) => { const r = rot * Math.PI / 180, o = [], i = [], P = (k, rr, qq) => { const x = Math.cos(k) * rr, y = Math.sin(k) * qq; return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]; };
  for (let s = 0; s <= 24; s++) { const k = a0 + (a1 - a0) * s / 24; o.push(P(k, rx, ry)); i.unshift(P(k, rx - t, ry - t)); } return [...o, ...i]; };
R2.xf = (pts, x, y, ang, s = 1, flip = false) => { const r = ang * Math.PI / 180; return pts.map(([px, py]) => { px *= flip ? -s : s; py *= s; return [x + px * Math.cos(r) - py * Math.sin(r), y + px * Math.sin(r) + py * Math.cos(r)]; }); };

// ---- Anchor Link: one heavy iron link off a ship's cable, stud across its waist, rust, barnacles and a strand of weed
I.rl_anchor_link = (a, P) => {
  a.raw(R2.shadow(64, 114, 34, 5));
  const cx = 64, cy = 62, rot = -24, iron = '#4a4846';
  P.S(poly(R2.halfRing(cx, cy, 25, 46, 13, rot, Math.PI, Math.PI * 2)), iron, { depth: 5, mottle: 0.7, ink: 1.8, outline: 4.4, decals: a.stain(52, 30, 9, G.rust, 0.8), spec: ['M44 34 C46 24 54 18 62 16'], specOp: 0.5 });
  P.S(poly(R2.halfRing(cx, cy, 25, 46, 13, rot, 0, Math.PI)), iron, { depth: 7, mottle: 0.7, ink: 1.8, outline: 4.4, decals: a.stain(78, 96, 12, G.rust, 0.9) + a.stain(86, 80, 6, '#8a4a22', 0.7) });
  // the stud across the waist
  const sr = rot * Math.PI / 180, ux = Math.cos(sr), uy = Math.sin(sr);
  P.bar(cx - ux * 15, cy - uy * 15, cx + ux * 15, cy + uy * 15, 9, '#3e3c3a', { ink: 1.8, outline: 3 });
  // barnacles on the lower bend, weed hanging off the top
  a.raw(P.D.weed(46, 22, 30));
};

// ---- Bell Clapper: an iron clapper lying diagonal, an eye at its top with the cut leather baldric still through it, the
// pear-shaped ball with a bright worn strike face, rust
I.rl_bell_clapper = (a, P) => {
  a.raw(R2.shadow(70, 112, 40, 5));
  // the shaft, tapering to the ball
  a.limb([[34, 32], [52, 52], [70, 70], [80, 80]], [9, 8, 8, 10], { fill: '#3e3c3a', depth: 3, mottle: 0.6, outline: 4, ink: 1.8 });
  // the eye
  a.raw(`<ellipse cx="28" cy="26" rx="10" ry="8" transform="rotate(45 28 26)" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="28" cy="26" rx="10" ry="8" transform="rotate(45 28 26)" fill="none" stroke="#3e3c3a" stroke-width="5"/>`);
  // the ball, its strike face worn bright
  P.S(smooth([[74, 76], [90, 68], [106, 76], [112, 94], [104, 108], [86, 110], [74, 100], [70, 88]], true, 0.6), '#3a3836', { depth: 12, mottle: 0.7, ink: 1.8, outline: 4.4,
    decals: a.stain(84, 98, 10, G.rust, 0.9) + `<path d="M104 80 C110 88 110 98 106 104" stroke="#9a9690" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/>`, spec: ['M80 78 C86 72 94 70 100 72'], specOp: 0.5 });
  // the cut leather baldric through the eye, a frayed end
  const st = 'M20 18 C10 28 12 44 24 50 C34 56 30 68 18 76';
  a.raw(`<path d="${st}" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="butt"/><path d="${st}" stroke="#6a4a2e" stroke-width="5.6" fill="none"/><path d="M14 30 l4 2 M16 44 l4 0 M24 60 l4 -2" stroke="#3a2614" stroke-width="1.2"/>` +
    `<path d="M18 76 l-4 4 M18 76 l-1 6 M18 76 l3 5" stroke="#6a4a2e" stroke-width="1.6" stroke-linecap="round"/><path d="M28 12 C34 14 38 22 34 30" stroke="${INK}" stroke-width="9" fill="none"/><path d="M28 12 C34 14 38 22 34 30" stroke="#6a4a2e" stroke-width="5.6" fill="none"/>`);
};

// ---- Black Pearl: a rough oyster open on its hinge, nacre inside, a black pearl with a violet sheen in the lower valve
I.rl_black_pearl = (a, P) => {
  a.raw(R2.shadow(60, 108, 48, 5));
  // the oyster it came from, shut and rough, lying behind
  P.S(smooth([[14, 76], [20, 54], [40, 38], [66, 32], [92, 40], [104, 58], [96, 76], [70, 86], [36, 88]], true, 0.5), '#4e463e', { depth: 12, mottle: 0.9, ink: 1.8, outline: 4.4,
    lines: [0, 1, 2, 3].map(i => ({ d: `M${22 + i * 6} ${74 - i * 2} C${40 + i * 4} ${56 - i * 4} ${66} ${46 - i * 3} ${96 - i * 6} ${54 + i * 2}`, w: 1.4, op: 0.7 })),
    decals: a.stain(40, 66, 10, '#6a5e4e', 0.6) + a.stain(76, 50, 8, '#3a3a2e', 0.5), spec: ['M28 62 C36 50 48 42 60 40'], specOp: 0.5 });
  // a flake of nacre broken off its lip
  P.S(smooth([[30, 96], [42, 90], [52, 96], [42, 102]], true, 0.5), '#d2cabe', { depth: 2, hatch: 0, ink: 1.6, outline: 3, decals: a.stain(42, 96, 5, '#9a8cb0', 0.5) });
  // the pearl in front, on the ground, with its shadow
  a.raw(`<ellipse cx="84" cy="106" rx="18" ry="4.4" fill="${INK}" opacity="0.5"/>`);
  P.S('M66 88 a17 16.5 0 1 0 34 0 a17 16.5 0 1 0 -34 0', '#1c1a22', { depth: 10, ink: 1.8, outline: 4 });
  a.raw(`<ellipse cx="76" cy="80" rx="5.4" ry="3.4" fill="#d8d4e0" transform="rotate(-35 76 80)"/><circle cx="72" cy="86" r="1.4" fill="#d8d4e0" opacity="0.6"/><path d="M95 98 q5 -5 5 -12" stroke="#6a4a8a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
};

// ---- Drowned Lantern: an iron lantern pulled from the sea, its panes lit a cold green from inside, weed and barnacles on
// the frame, sea water dripping off the base
I.rl_drowned_lantern = (a, P) => {
  a.raw(R2.shadow(66, 114, 34, 5));
  const iron = '#3e3c3a';
  // the panes, front and side, then the light
  P.S(poly([[40, 46], [72, 52], [72, 98], [40, 94]]), '#7ec4b2', { depth: 4, hatch: 0, ink: 1.6, mottle: 0.3, decals: `<path d="M48 58 L56 72 L52 84" stroke="#2a5a50" stroke-width="1.4" fill="none"/>` + a.stain(46, 88, 8, '#3a5a3a', 0.6) });
  P.S(poly([[72, 52], [90, 44], [90, 90], [72, 98]]), '#5a9a8a', { depth: 4, hatch: 0, ink: 1.6, mottle: 0.3 });
  a.raw(a.glow(60, 74, 30, '#a8f0d8', 0.35) + `<path d="M56 86 C52 78 58 70 58 64 C62 70 66 78 62 86 Z" fill="#e8fff4" stroke="#2a5a50" stroke-width="1"/>`);
  // the iron frame: corner posts, base and cap
  for (const [x1, y1, x2, y2] of [[40, 44, 40, 96], [72, 50, 72, 100], [90, 42, 90, 92], [56, 48, 56, 96]]) P.bar(x1, y1, x2, y2, x1 === 56 ? 3 : 6, iron, { ink: 1.6, outline: x1 === 56 ? 0 : 3 });
  P.S(poly([[34, 94], [72, 100], [96, 90], [96, 98], [72, 108], [34, 102]]), iron, { depth: 4, mottle: 0.7, ink: 1.8, outline: 4, decals: a.stain(60, 102, 8, G.rust, 0.9) });
  P.S(poly([[36, 46], [64, 22], [94, 40], [72, 52]]), '#4a4846', { depth: 5, mottle: 0.7, ink: 1.8, outline: 4, decals: a.stain(70, 38, 8, G.rust, 0.8) });
  P.S(poly([[36, 46], [72, 52], [72, 56], [36, 50]]), iron, { depth: 2, ink: 1.6 });
  a.raw(`<ellipse cx="64" cy="14" rx="9" ry="7" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="64" cy="14" rx="9" ry="7" fill="none" stroke="${iron}" stroke-width="3.6"/>`);
  // weed over the cap and down the side, barnacles on the base, drips
  a.raw(P.D.weed(84, 44, 34) + P.D.weed(44, 48, 22) + P.D.barnacles(48, 100, 3, 6) + P.D.drips(44, 92, 106, 3, 8, '#6f9cbc'));
};

// ---- Eel-skin Gloves: a pair of slick grey-green gloves, one laid over the other, eel-mottled with a wet sheen, stitched cuffs
I.rl_eel_skin = (a, P) => {
  a.raw(R2.shadow(64, 112, 42, 5));
  const hand = [[-13, 16], [-15, 0], [-24, -8], [-28, -16], [-23, -19], [-14, -10], [-14, -30], [-10, -33], [-7, -30], [-7, -35], [-3, -38], [0, -35], [0, -33], [4, -36], [7, -33], [7, -26], [10, -28], [13, -25], [13, 0], [13, 16]];
  const cuff = [[-15, 13], [15, 13], [17, 34], [-17, 34]];
  const glove = (x, y, ang, flip, col) => {
    const tr = p => R2.xf(p, x, y, ang, 1.15, flip), sk = (p, q) => { const [[x1, y1], [x2, y2]] = tr([p, q]); return `M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}`; };
    const spots = Array.from({ length: 7 }, () => { const [[sx, sy]] = tr([[(P.R() - 0.5) * 22, -20 + P.R() * 32]]); return `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(1.4 + P.R() * 2)}" ry="${f(1 + P.R() * 1.4)}" fill="#1e2620" opacity="0.6"/>`; }).join('');
    P.S(poly(tr(cuff)), '#2e3a30', { depth: 4, mottle: 0.5, ink: 1.8, outline: 4, lines: [{ d: sk([-15, 18], [15, 18]), w: 1.2, op: 0.7, col: '#8a9a80' }] });
    P.S(smooth(tr(hand), true, 0.3), col, { depth: 8, mottle: 0.6, ink: 1.8, outline: 4.4,
      decals: spots + [sk([-7, -30], [-7, -12]), sk([0, -33], [0, -12]), sk([7, -26], [7, -12])].map(d => `<path d="${d}" stroke="${INK}" stroke-width="1.4" opacity="0.8"/>`).join(''),
      spec: [sk([-11, -28], [-11, 6]), sk([-4, -32], [-4, -16])], specOp: 0.7 });
  };
  glove(84, 64, 28, true, '#405044');
  glove(46, 70, -26, false, '#3a4a3c');
};

// ---- Hooked Heart: a dark heart with its cut vessels, run through by an iron fish hook on a length of line, the barb
// standing out of its side
I.rl_hooked_heart = (a, P) => {
  a.raw(R2.shadow(62, 114, 32, 5));
  // the vessels at the top
  a.limb([[56, 50], [54, 36], [60, 26], [72, 24]], [14, 13, 12, 12], { fill: '#9a4a3a', depth: 4, mottle: 0.5, outline: 4, ink: 1.8 });
  a.limb([[78, 50], [82, 38], [84, 30]], [10, 9, 9], { fill: '#7a3a46', depth: 3, mottle: 0.5, outline: 4, ink: 1.8 });
  a.raw(`<ellipse cx="73" cy="24" rx="3" ry="5.6" fill="#2a0a08" stroke="${INK}" stroke-width="1.2"/><ellipse cx="84" cy="29" rx="4.4" ry="2.4" fill="#2a0a08" stroke="${INK}" stroke-width="1.2"/>`);
  // the heart
  P.S(smooth([[42, 58], [58, 46], [82, 46], [96, 58], [96, 80], [82, 100], [64, 112], [50, 102], [38, 80]], true, 0.6), '#7a2620', { depth: 12, mottle: 0.7, ink: 1.8, outline: 4.4,
    decals: `<path d="M64 50 C60 66 64 82 60 104 M64 66 C72 72 80 70 88 76" stroke="#3a0e0a" stroke-width="2" fill="none"/>` + a.stain(80, 90, 10, '#4a1210', 0.6), spec: ['M46 62 C50 54 56 50 62 50'], specOp: 0.5 });
  // the hook: shank over the heart from the top right, the bend inside, the barbed point out of the left side
  const sh = 'M104 10 L98 58', pt = 'M56 70 C46 72 40 64 42 56 L48 60';
  a.raw(`<path d="${sh}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="${sh}" stroke="#5a5856" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="${pt}" stroke="${INK}" stroke-width="7.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${pt}" stroke="#5a5856" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="98" cy="58" r="3.4" fill="#2a0a08"/>` + a.drip(96, 62, 14, 2.4, '#5a0e0a') + a.drip(52, 72, 12, 2, '#5a0e0a'));
  // the line tied to the eye, going off the top
  a.raw(`<ellipse cx="104" cy="9" rx="4" ry="3.2" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="104" cy="9" rx="4" ry="3.2" fill="none" stroke="#5a5856" stroke-width="2.2"/><path d="M106 6 C112 0 116 -2 124 -4" stroke="#b4ac96" stroke-width="1.8" fill="none"/>`);
};

// ---- Cracked Hourglass: an hourglass fallen on its side, oak end plates and turned spindles, one bulb cracked and its sand
// running out onto the ground
I.rl_hourglass = (a, P) => {
  a.raw(R2.shadow(64, 112, 48, 5));
  const oak = '#5a4230';
  P.bar(26, 36, 102, 36, 6, '#4a3424', { ink: 1.6, outline: 3 });
  // the glass and the sand in its low sides
  const gl = smooth([[30, 50], [44, 40], [58, 52], [64, 62], [70, 52], [84, 40], [98, 50], [100, 66], [98, 82], [84, 90], [70, 76], [64, 68], [58, 76], [44, 90], [30, 82], [28, 66]], true, 0.5);
  const cid = 'hg' + a.seed;
  a.raw(`<defs><clipPath id="${cid}"><path d="${gl}"/></clipPath></defs><g clip-path="url(#${cid})"><path d="M20 72 Q42 66 62 70 L62 100 L20 100 Z" fill="#c8a870" stroke="${INK}" stroke-width="1.2"/><path d="M66 82 Q84 78 104 80 L104 100 L66 100 Z" fill="#c8a870" stroke="${INK}" stroke-width="1.2"/></g>`);
  P.S(gl, 'rgba(200,216,216,0.22)', { ink: 1.8, spec: ['M36 50 C40 46 46 44 50 46', 'M78 48 C82 44 88 44 92 46'], specOp: 0.9 });
  a.raw(`<path d="${gl}" fill="none" stroke="${INK}" stroke-width="2.2"/>`);
  // the crack and the sand running out
  a.raw(`<path d="M88 88 L92 78 L90 70 M92 78 L98 74" stroke="#f4fbff" stroke-width="1.2" fill="none"/><path d="M88 88 L92 78 L90 70 M92 78 L98 74" stroke="${INK}" stroke-width="0.6" fill="none" transform="translate(0.8 0.8)"/>` +
    `<path d="M90 88 C91 94 92 98 92 102" stroke="#c8a870" stroke-width="2" fill="none"/><path d="${smooth([[80, 108], [92, 100], [106, 106], [96, 110]], true, 0.6)}" fill="#c8a870" stroke="${INK}" stroke-width="1.4"/>`);
  // the front spindle and the end plates
  P.bar(26, 92, 102, 92, 6.4, oak, { ink: 1.8, outline: 3.4 });
  for (const x of [40, 64, 88]) a.raw(`<ellipse cx="${x}" cy="92" rx="2.6" ry="4.6" fill="${oak}" stroke="${INK}" stroke-width="1.4"/>`);
  for (const x of [22, 106]) P.S(`M${x - 8} 64 a8 33 0 1 0 16 0 a8 33 0 1 0 -16 0`, x < 64 ? '#4a3424' : oak, { depth: 4, mottle: 0.6, tex: 'url(#grain)', texOp: 0.5, ink: 1.8, outline: 4, spec: [`M${x - 4} 40 L${x - 4} 86`], specOp: 0.4 });
};

// ---- Kraken's Beak: the two black chitin mandibles of a great squid, hooked upper over the lower, amber where the chitin
// thins, a rag of grey-pink flesh still at the base
I.rl_kraken_beak = (a, P) => {
  a.raw(R2.shadow(64, 108, 40, 5));
  // a rag of flesh at the base
  P.S(smooth([[86, 30], [104, 28], [116, 50], [112, 80], [96, 92], [86, 62]], true, 0.6), '#8a6a68', { depth: 8, mottle: 0.7, ink: 1.8, outline: 4, decals: a.stain(104, 60, 8, '#5a2a28', 0.6) });
  // the lower mandible, its point turned up toward the hook
  P.S('M96 62 C84 62 68 68 52 80 C62 92 80 98 96 90 Z', '#2a221e', { depth: 8, mottle: 0.4, ink: 1.8, outline: 4.4,
    decals: a.stain(86, 82, 10, '#7a5430', 0.75), spec: ['M60 84 C68 90 78 92 88 90'], specOp: 0.5 });
  // the upper mandible, like a parrot's: a curved crown running down to a sharp point that hooks back under
  P.S('M98 28 C76 16 46 22 34 44 C26 60 28 82 40 100 C40 86 44 72 54 64 C66 56 82 54 98 58 Z', '#221c18', { depth: 10, mottle: 0.4, ink: 1.8, outline: 4.6,
    decals: a.stain(88, 40, 11, '#7a5430', 0.8) + `<path d="M58 34 C70 30 82 32 92 38" stroke="${INK}" stroke-width="1.4" fill="none" opacity="0.7"/>`, spec: ['M34 66 C34 50 44 36 60 30'], specOp: 0.7 });
};

// ---- Mourning Veil: black lace hanging from a jet-beaded comb and pooling on the ground, a net of lace, a scalloped hem
I.rl_mourning_veil = (a, P) => {
  a.raw(R2.shadow(70, 110, 46, 5));
  // the veil falls from the comb at the upper left and sweeps down to pool on the right
  const hem = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = 116 - t * 88, y = 100 + Math.sin(t * Math.PI * 2.4) * 5 + t * 2; hem.push([x, y]); }
  const veil = [[26, 30], [58, 18], [72, 30], [90, 52], [106, 76], [118, 92], ...hem, [32, 84], [30, 56]];
  const lace = Array.from({ length: 16 }, () => { const t = P.R(), [x0, y0] = hem[Math.floor(t * 12)], x = x0 + (P.R() - 0.5) * 6, y = y0 - 6 - P.R() * 12; return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + P.R() * 1.4)}"/><circle cx="${f(x)}" cy="${f(y)}" r="0.8" fill="#7a7470"/>`; }).join('');
  P.S(smooth(veil, true, 0.4), '#221e20', { depth: 12, mottle: 0.3, ink: 1.8, outline: 4.4,
    decals: `<g stroke="#7a7470" stroke-width="0.9" fill="none" opacity="0.6">${lace}</g>` + a.fold(40, 28, 40, 96, 7) + a.fold(50, 24, 66, 100, 6) + a.fold(60, 26, 92, 100, 7) + a.fold(68, 34, 108, 92, 5) });
  a.raw(hem.slice(0, -1).map(([x, y], i) => `<path d="M${f(x)} ${f(y)} A4 4 0 0 1 ${f(hem[i + 1][0])} ${f(hem[i + 1][1])}" stroke="#8a8078" stroke-width="1.4" fill="none"/>`).join(''));
  // the comb, tilted, and its jet bead
  P.S(smooth([[18, 34], [42, 16], [66, 18], [66, 24], [44, 24], [22, 40]], true, 0.4), '#2e2622', { depth: 3, ink: 1.8, outline: 4, spec: ['M26 32 C34 24 44 20 54 19'], specOp: 0.6 });
  a.raw(Array.from({ length: 6 }, (_, i) => { const x = 26 + i * 7.6, y = 36 - i * 2.6; return `<path d="M${f(x)} ${f(y)} l1 7" stroke="${INK}" stroke-width="3"/>`; }).join(''));
  P.S('M36 20 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0', '#0e0c10', { depth: 3, ink: 1.6, outline: 3 });
  a.raw('<circle cx="40.6" cy="17" r="1.8" fill="#e8e4f0" opacity="0.85"/>');
};

// ---- Pilgrim's Badge: a cast lead badge from a shrine, a scallop shell in relief inside a pointed oval border, sewing loops
// at its edge, one corner bent, white bloom in its hollows
I.rl_pilgrim_badge = (a, P) => {
  a.raw(R2.shadow(64, 114, 32, 5));
  const lead = '#82848a', frame = R2.ell(64, 64, 36, 40, -12, 40);
  // sewing loops
  for (const [x, y] of R2.xf([[0, -44]], 64, 64, -12)) a.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="none" stroke="${lead}" stroke-width="2.2"/>`);
  P.S(smooth(frame, true, 0.55), lead, { depth: 8, mottle: 0.7, ink: 1.8, outline: 4.4, spec: ['M38 44 C42 34 50 28 58 26'], specOp: 0.5,
    decals: R2.ell(64, 64, 31, 35, -12, 30).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#a4a6ac" stroke="${INK}" stroke-width="0.8"/>`).join('') });
  // the shell in relief: a fan of ribs over a hinge
  const sh = R2.xf([[0, 20], [-20, -2], [-18, -20], [0, -28], [18, -20], [20, -2]], 64, 62, -12);
  P.S(smooth(sh, true, 0.5), '#9a9ca2', { depth: 4, mottle: 0.5, ink: 1.6,
    decals: R2.xf([[-16, -18], [-8, -24], [0, -26], [8, -24], [16, -18], [-18, -6], [18, -6]], 64, 62, -12).map(([x, y]) => { const [[hx, hy]] = R2.xf([[0, 18]], 64, 62, -12); return `<path d="M${f(hx)} ${f(hy)} L${f(x)} ${f(y)}" stroke="${INK}" stroke-width="1.2" opacity="0.8"/>`; }).join('') +
      a.stain(56, 74, 6, '#d8d8d0', 0.6) + a.stain(74, 50, 4, '#d8d8d0', 0.5) });
  // the bent edge at the right
  a.raw(`<path d="${smooth(R2.xf([[30, 4], [36, -8], [34, 18], [26, 22]], 64, 64, -12), true, 0.4)}" fill="#5e6066" stroke="${INK}" stroke-width="1.6"/>`);
};

// ---- Reliquary of Bones: a small gilt house-shaped shrine on ball feet, a crystal window in its front with a skull behind
// it, a crested roof ridge and a cross at the gable
I.rl_reliquary = (a, P) => {
  a.raw(R2.shadow(66, 114, 42, 5));
  // one box in two-point view: every edge runs along the front direction (56, 8), the depth direction (26, -12) or straight
  // down, and the window, side panel, ridge and roof seams are all laid out on those same lines
  const F = [[24, 58], [80, 66], [80, 108], [24, 100]], S = [[80, 66], [106, 54], [106, 96], [80, 108]];
  const at = (q, u, v) => { const top = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], bot = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v]; };
  const inset = (q, u0, u1, v0, v1) => [at(q, u0, v0), at(q, u1, v0), at(q, u1, v1), at(q, u0, v1)];
  const pth = pts => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ' Z';
  for (const [x, y] of [at(F, 0.08, 1), at(F, 0.92, 1), at(S, 0.9, 1)]) P.S(`M${f(x - 5)} ${f(y + 2)} a5 4.4 0 1 0 10 0 a5 4.4 0 1 0 -10 0`, G.gold, { depth: 2, ink: 1.6, outline: 2.4 });
  // body: front and side, the side with a sunk panel
  P.S(poly(F), G.goldL, { depth: 8, mottle: 0.6, ink: 1.8, outline: 4.4, decals: a.stain(34, 96, 8, '#5a4220', 0.6) });
  P.S(poly(S), G.gold, { depth: 6, mottle: 0.6, ink: 1.8, outline: 4.4, lines: [{ d: pth(inset(S, 0.2, 0.8, 0.16, 0.84)), w: 1.2, op: 0.8 }], decals: a.stain(94, 82, 7, '#5a4220', 0.5) });
  // the crystal window and the skull behind it
  const win = inset(F, 0.2, 0.8, 0.26, 0.86);
  P.S(poly(win), '#16120e', { depth: 2, hatch: 0, ink: 1.8 });
  const wc = at(F, 0.5, 0.57); P.skull(wc[0], wc[1] + 1, 10);
  const g1 = at(F, 0.26, 0.34), g2 = at(F, 0.44, 0.34), g3 = at(F, 0.24, 0.46), g4 = at(F, 0.33, 0.46);
  a.raw(`<path d="${pth(inset(F, 0.22, 0.78, 0.29, 0.83))}" fill="#c8e0e8" opacity="0.14"/><path d="M${f(g1[0])} ${f(g1[1])} L${f(g2[0])} ${f(g2[1])} M${f(g3[0])} ${f(g3[1])} L${f(g4[0])} ${f(g4[1])}" stroke="#f4fbff" stroke-width="1.6" opacity="0.7"/>`);
  // the roof: a front gable over the window, the ridge running back in the depth direction, the slope's eave over the side
  const dx = 28, dy = -13, apex = [50, 28], eL = [18, 58], eR = [84, 67];
  const ridgeB = [apex[0] + dx, apex[1] + dy], eaveB = [eR[0] + dx, eR[1] + dy];
  P.S(poly([apex, ridgeB, eaveB, eR]), G.gold, { depth: 6, mottle: 0.6, ink: 1.8, outline: 4.4,
    lines: [0.2, 0.4, 0.6, 0.8].map(t => { const x = apex[0] + dx * t, y = apex[1] + dy * t; return { d: `M${f(x)} ${f(y)} L${f(x + eR[0] - apex[0])} ${f(y + eR[1] - apex[1])}`, w: 1, op: 0.6 }; }) });
  P.S(poly([eL, apex, eR]), G.goldL, { depth: 4, mottle: 0.6, ink: 1.8, outline: 3, decals: `<circle cx="${apex[0]}" cy="${apex[1] + 22}" r="5" fill="none" stroke="${INK}" stroke-width="1.4"/>` });
  // cresting along the ridge, and the cross on the gable
  a.raw([0.2, 0.4, 0.6, 0.8].map(t => { const x = apex[0] + dx * t, y = apex[1] + dy * t; return `<path d="M${f(x - 3)} ${f(y + 1)} l3 -7 l3 7 Z" fill="${G.goldL}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`; }).join(''));
  const cx = apex[0], cy = apex[1] - 6;
  P.S(poly([[cx - 3, cy - 10], [cx + 3, cy - 10], [cx + 3, cy - 5], [cx + 8, cy - 5], [cx + 8, cy], [cx + 3, cy], [cx + 3, cy + 6], [cx - 3, cy + 6], [cx - 3, cy], [cx - 8, cy], [cx - 8, cy - 5], [cx - 3, cy - 5]]), G.goldL, { depth: 2, ink: 1.6, outline: 3 });
};

// ---- Saint's Finger: a dried saint's finger, knuckled and long-nailed, a gold ring on it, laid on a small red cushion
// with gilt tassels
I.rl_saints_finger = (a, P) => {
  a.raw(R2.shadow(64, 112, 46, 5));
  // the cushion
  P.S(smooth([[14, 84], [52, 64], [114, 72], [116, 92], [74, 108], [16, 98]], true, 0.5), '#5a1e1c', { depth: 12, mottle: 0.6, tex: 'url(#weave)', texOp: 0.4, ink: 1.8, outline: 4.4,
    decals: a.fold(30, 88, 64, 96, 4) + `<path d="M18 90 C50 84 84 88 114 82" stroke="#d8b860" stroke-width="1.2" fill="none" stroke-dasharray="2 2" opacity="0.8"/>` });
  for (const [x, y] of [[14, 86], [116, 74], [74, 108]]) a.raw(`<path d="M${x} ${y} l-3 10 M${x} ${y} l0 11 M${x} ${y} l3 10" stroke="${INK}" stroke-width="3"/><path d="M${x} ${y} l-3 10 M${x} ${y} l0 11 M${x} ${y} l3 10" stroke="${G.goldL}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="3.4" fill="${G.gold}" stroke="${INK}" stroke-width="1.2"/>`);
  // the finger, root to tip
  a.limb([[26, 78], [44, 70], [64, 62], [84, 54], [100, 48]], [16, 15, 14, 12, 10], { fill: '#a8957a', depth: 6, mottle: 0.7, hatch: 80, outline: 4.4, ink: 1.8,
    decals: `<path d="M50 62 q2 6 0 12 M74 54 q2 5 0 10" stroke="${INK}" stroke-width="1.6" fill="none"/><path d="M47 64 q2 4 0 8 M71 56 q2 4 0 7" stroke="#6a5a48" stroke-width="1" fill="none"/>` + a.stain(36, 76, 7, '#5a4632', 0.6) });
  a.raw(`<ellipse cx="24" cy="78" rx="5" ry="7.4" fill="#5a3a2a" stroke="${INK}" stroke-width="1.6"/><ellipse cx="24" cy="78" rx="2" ry="3" fill="#d8ccb0"/>`);
  // the long yellowed nail
  P.S(smooth([[94, 44], [104, 40], [112, 42], [106, 50], [98, 52]], true, 0.4), '#c8b890', { depth: 2, ink: 1.6, spec: ['M98 45 L106 42'], specOp: 0.6 });
  // the gold ring on the second joint
  a.raw(`<ellipse cx="62" cy="63" rx="4.6" ry="9.6" transform="rotate(-22 62 63)" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="62" cy="63" rx="4.6" ry="9.6" transform="rotate(-22 62 63)" fill="none" stroke="${G.gold}" stroke-width="3.6"/><path d="M60 55 l2 -1" stroke="${G.goldL}" stroke-width="2"/>`);
};

// ---- Crown of Salt: a circlet grown of coarse salt, its points cubic crystal spires, crusted and flecked, seen from a
// little above
I.rl_salt_crown = (a, P) => {
  a.raw(R2.shadow(64, 108, 46, 5));
  const salt = '#e6e2d8', shade = '#a8a49a', spire = (x, y, h, w, back) => {
    // a squared salt column with a stepped hopper top: lit face left, shaded face right, the top face palest
    const c1 = back ? '#c8c4ba' : salt, c2 = back ? '#8a867e' : shade, o = { depth: 2, hatch: 0, ink: 1.6, outline: back ? 0 : 3 };
    const lean = (x - 64) * 0.16, tx = x + lean + w * 0.0, ty = y - h - w * 1.4;
    P.S(poly([[x - w, y], [x - w + lean, y - h], [tx, ty], [x + lean, y - h + w * 0.3], [x, y]]), c1, o);
    P.S(poly([[x, y], [x + lean, y - h + w * 0.3], [tx, ty], [x + w * 0.8 + lean, y - h - w * 0.1], [x + w * 0.8, y - w * 0.4]]), c2, o);
    a.raw(`<path d="M${f(x - w * 0.6)} ${f(y - h * 0.5)} l${f(w * 0.4)} ${f(w * 0.16)}" stroke="${INK}" stroke-width="0.8" opacity="0.6"/>`);
  };
  // the back of the band and its points
  P.S(poly(R2.halfRing(64, 72, 48, 20, 9, 0, Math.PI, Math.PI * 2)), '#bcb8ae', { depth: 3, mottle: 0.8, ink: 1.6, outline: 3 });
  for (const [x, h] of [[44, 20], [66, 26], [88, 18]]) spire(x, 58 + Math.abs(x - 64) * 0.18, h, 7, true);
  // the front band, crusted, and its points
  P.S(poly([...R2.halfRing(64, 72, 48, 20, 0.01, 0, 0, Math.PI).slice(0, 25), ...R2.halfRing(64, 90, 48, 20, 0.01, 0, 0, Math.PI).slice(0, 25).reverse()]), salt, { depth: 6, mottle: 0.9, ink: 1.8, outline: 4.4,
    decals: Array.from({ length: 26 }, () => `<rect x="${f(20 + P.R() * 88)}" y="${f(80 + P.R() * 22)}" width="2.6" height="2.6" transform="rotate(${f(P.R() * 90)} 64 90)" fill="${P.R() < 0.5 ? '#fff' : shade}" stroke="${INK}" stroke-width="0.4"/>`).join('') });
  for (const [x, h] of [[24, 20], [44, 28], [66, 36], [88, 26], [106, 18]]) spire(x, 80 + (1 - Math.abs(x - 64) / 48) * 10, h, 9, false);
};

// ---- Tidestone: a sea-worn stone with a hole worn through it, wet and grey-green, a carved wave on its face, a hemp cord
// knotted through the hole, barnacles on its underside
I.rl_tidestone = (a, P) => {
  a.raw(R2.shadow(62, 112, 40, 5));
  P.S(smooth([[22, 62], [34, 34], [62, 22], [94, 30], [108, 58], [100, 90], [70, 104], [38, 98]], true, 0.6), '#4a6266', { depth: 14, mottle: 0.8, ink: 1.8, outline: 4.4,
    decals: `<path d="M38 74 q7 -6 14 0 t14 0 t14 0" stroke="#22343a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M38 72.6 q7 -6 14 0 t14 0 t14 0" stroke="#8ab4b8" stroke-width="1" fill="none" opacity="0.7"/>` + a.stain(80, 92, 10, '#2a3a3a', 0.5),
    spec: ['M34 46 C40 36 50 30 60 28', 'M92 40 C96 46 98 52 98 58'], specOp: 0.8 });
  // the hole: dark through, its lower inner rim lit
  P.S('M70 50 a11 9 0 1 0 22 0 a11 9 0 1 0 -22 0', '#121a1c', { depth: 2, hatch: 0, ink: 1.8 });
  a.raw(`<path d="M72 54 A11 9 0 0 0 90 54" stroke="#6a8a8c" stroke-width="2" fill="none"/>`);
  // the cord through the hole, knotted
  const cd = 'M80 44 C76 30 86 16 100 14 C112 12 118 22 112 32 C108 40 98 46 88 52';
  a.raw(`<path d="${cd}" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${cd}" stroke="#a8a28e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${cd}" stroke="#6a6250" stroke-width="3" fill="none" stroke-dasharray="1.2 3.4" opacity="0.5"/>`);
  P.S(blob(102, 14, 5, P.R, 7, 0.15), '#a8a28e', { depth: 2, ink: 1.6, outline: 2.4 });
  a.raw(`<path d="M102 18 l-4 10 M104 18 l2 10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M102 18 l-4 10 M104 18 l2 10" stroke="#a8a28e" stroke-width="2.4" stroke-linecap="round"/>`);
};
