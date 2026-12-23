'use strict';
// Philosopher's Egg (al_the_great_work). Rite: whenever a hero turns one course into another, that foe takes 3 and a
// flask improves.
// Chain: the sealed glass egg (the philosopher's egg, its neck melted shut) sits in a sand bath on a brazier of coals
// -> inside it the matter turns from one course into the next as it climbs (blue water -> green rot -> pale frost ->
// fire at its crown), the bands twisting into each other -> the alchemist, hands clasped behind his back, bends in to
// watch it, his face lit by it. One idea: the egg in which one thing becomes another. Not the Red/White/Black Work (no
// pelican, no rosewater, no skull) and not Magnum Opus (no chest): a sealed egg, watched, never touched.
// Stance PEER (new): full figure bent forward at the hips, near upper arm down and back with the forearm going behind
// his back (hidden), far arm hidden.
// Anchor: the brazier stands on the floor line (598); the sand bath is its top; the egg sits IN the sand (its foot is
// clipped by the sand's surface and sand is heaped round it after); the alchemist is placed so his measured nose
// lands a set gap from the egg's measured outline at that height.
// Layers: floor glow -> brazier body (iron drum), its fire mouth with coals -> sand surface (the far part of the bath)
// -> the egg: its contents, glass, neck, seal -> sand heaped round its foot -> the brazier's near rim -> the alchemist
// (beside it, not overlapping) -> the egg's light on his face.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), M4 = require('../parts_al4'), PV = require('../parts_pv'), Z = require('../parts_al6'), AR = require('../parts_alr'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const egC = [740, 268];
  const C = hy.card('al_the_great_work', { land: egC });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- the place (AR, 2026-12-23): his laboratory under a brick roof by night: a round window with the full moon in it, shelves of jars, a chart of the furnace pinned to the wall, a stack of charcoal sacks
  { const c = AR.chamber(C, { v: [420, 240], H: 1.42, zb: 4.0, hw: 3.6, h: 3.1, wall: 'brick', col: '#7c5644', floor: 'flags', fcol: '#5c4e42', ccol: '#4a3424', L: [2.2, 1.2, 2.2], R: 6.4, warm: '#ffc080', cold: '#0b090b', amb: 0.2, seed: 51, spill: 0.05, wins: [{ x: -0.9, y: 1.5, w: 1.0, h: 1.0, kind: 'round', sky: ['#18243c', '#40587c'], bars: [2, 2], glow: 0, view: c => { const p = c.P(-0.72, 2.12, 3.9); PV.halo(C, p, 60, 0.9, '#dce8ff'); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="21" fill="#f2f4ea"/><circle cx="${f(p[0] - 6)}" cy="${f(p[1] + 3)}" r="5" fill="#c8ccc4"/><circle cx="${f(p[0] + 7)}" cy="${f(p[1] - 6)}" r="3.4" fill="#ccd0c8"/>`); } }] });
    AR.jars(C, c, -3.1, -1.8, 1.9, 3.85, { seed: 6 }); AR.jars(C, c, -3.1, -1.8, 1.3, 3.85, { seed: 19 }); AR.jars(C, c, 0.05, 0.95, 1.95, 3.85, { seed: 12 }); for (const [x, z, s] of [[-2.7, 3.3, 7], [-2.1, 3.5, 9]]) { const p = c.P(x, 0, z), k = c.s(z) / 300; AR.standSack(C, p, 170 * k, 250 * k, { seed: s, col: '#6e5a48' }); }
    PV.halo(C, [740, 330], 420, 0.6, '#ffb060'); }
  // ---- the brazier: a squat iron drum on three feet; its top is the sand bath
  const bx = 742, bBase = 572, bH = 120;
  const prof = [[0, 112], [10, 120], [60, 124], [104, 122], [bH, 128]];
  const Lb = A.lathe(C, [bx, bBase], prof, { draw: false, e: 0.24 });
  // the floor lit by the coals and the egg
  { const gg = 'fl' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="${bx}" cy="${floorY}" r="420"><stop offset="0" stop-color="#e09048" stop-opacity="0.55"/><stop offset="1" stop-color="#e09048" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="${bx}" cy="${floorY + 6}" rx="430" ry="70" fill="url(#${gg})"/>`); }
  P.ground(C, bx, 300, floorY + 2, 0.6);
  // feet
  for (const u of [-0.8, 0.05, 0.78]) { const q = Lb.at(2, u); C.raw(`<path d="${poly([[q[0] - 14, q[1] - 6], [q[0] + 14, q[1] - 6], [q[0] + 10, floorY + 4], [q[0] - 12, floorY + 4]])}" fill="#2a2420" stroke="${INK}" stroke-width="3"/>`); }
  A.lathe(C, [bx, bBase], prof, { e: 0.24, col: '#4a4440', dark: '#141010', lite: '#a08a78', spec: '#e0c0a0', bounce: '#e07a30', kb: 0.35, lx: 1 });
  // two iron hoops round the drum
  for (const h of [22, 98]) { const ring = Lb.ring(h, -1, 1, 30); C.raw(`<path d="${smooth(ring, false, 0.6)}" fill="none" stroke="${INK}" stroke-width="7"/><path d="${smooth(ring, false, 0.6)}" fill="none" stroke="#6a625a" stroke-width="3"/>`); }
  // the fire mouth: an arched opening in the drum's front, coals glowing in it
  { const m0 = Lb.at(34, -0.34), m1 = Lb.at(34, 0.34), top = Lb.at(84, 0);
    const mouth = [m0, ...Array.from({ length: 11 }, (_, i) => { const t = i / 10, a = Math.PI * (1 - t); return [bx + Math.cos(a) * (m1[0] - m0[0]) / 2, (m0[1] + m1[1]) / 2 - Math.sin(a) * ((m0[1] + m1[1]) / 2 - top[1])]; }), m1];
    const mid = 'mo' + C.id_(); C.def(`<clipPath id="${mid}"><path d="${poly(mouth)}"/></clipPath>`);
    C.raw(`<path d="${poly(mouth)}" fill="#1a0804"/><g clip-path="url(#${mid})">`);
    C.glow(bx, m0[1] - 6, 70, '#ff9a3a', 0.9);
    for (let i = 0; i < 9; i++) S.ember(C, [m0[0] + 10 + (m1[0] - m0[0] - 20) * (i / 8) + (r() - 0.5) * 6, m0[1] - 8 - r() * 16 - (i % 2) * 8], 9 + r() * 5, { glow: false });
    C.raw(`</g><path d="${poly(mouth)}" fill="none" stroke="${INK}" stroke-width="4"/><path d="${smooth(mouth.slice(1, -1), false, 0.6)}" fill="none" stroke="#ffb070" stroke-width="2" opacity="0.6" transform="translate(0,3)"/>`); }
  // the sand bath: the drum's open top filled with sand, lit warm
  const sT = Lb.top, sandY = sT.c[1] + 4;
  C.raw(`<ellipse cx="${f(sT.c[0])}" cy="${f(sT.c[1])}" rx="${f(sT.rx)}" ry="${f(sT.ry)}" fill="#8a6a44" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<ellipse cx="${f(sT.c[0] - 10)}" cy="${f(sT.c[1] - 3)}" rx="${f(sT.rx * 0.8)}" ry="${f(sT.ry * 0.6)}" fill="#b08a5c" opacity="0.7"/>`);
  // ---- the egg: an ovoid glass body, a long neck sealed at its tip in a melted knob
  const eBase = [bx - 4, sandY + 26];   // its round foot is sunk 26 px below the sand's surface
  const eprof = [[0, 0], [8, 62], [30, 112], [80, 146], [140, 150], [200, 132], [250, 96], [286, 50], [304, 22], [318, 15], [400, 13], [452, 11]];
  const Le = A.lathe(C, eBase, eprof, { draw: false, e: 0.18 });
  const sandClip = 'sc' + C.id_();   // everything above the sand's near surface (the egg's foot is in the sand)
  { const near = []; for (let i = 0; i <= 30; i++) { const u = -1 + 2 * i / 30; near.push([sT.c[0] + sT.rx * u, sT.c[1] + sT.ry * Math.sqrt(1 - u * u) - 4]); }
    C.def(`<clipPath id="${sandClip}"><path d="${poly([[0, 0], [1120, 0], [1120, near[30][1]], ...near.slice().reverse(), [0, near[0][1]]])}"/></clipPath>`); }
  C.raw(`<g clip-path="url(#${sandClip})">`);
  // its contents: four courses in twisting bands, each climbing into the next, clipped to the body
  const ec = 'ec' + C.id_(); C.def(`<clipPath id="${ec}"><path d="${Le.d}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${ec})"><rect x="${eBase[0] - 170}" y="${eBase[1] - 470}" width="340" height="480" fill="#0c1820"/>`);
  // the matter: a whirl filling the egg, turning from one course into the next as it climbs (deep water-blue at the
  // foot -> green rot -> pale frost -> fire at the crown); each turn of it is a ring round the inside of the glass, its
  // far half dim behind, its near half bright in front
  const mix = A.mixC, cols = [[0, '#163e86'], [0.28, '#2f78c0'], [0.42, '#4ea83c'], [0.6, '#d6ecf2'], [0.78, '#f09a40'], [1, '#ffd27a']];
  const colAt = t => { for (let i = 1; i < cols.length; i++) if (t <= cols[i][0]) return mix(cols[i - 1][1], cols[i][1], (t - cols[i - 1][0]) / (cols[i][0] - cols[i - 1][0])); return cols[cols.length - 1][1]; };
  const vg = 'vg' + C.id_(); C.def(`<linearGradient id="${vg}" gradientUnits="userSpaceOnUse" x1="0" y1="${eBase[1] - 20}" x2="0" y2="${eBase[1] - 290}">${cols.map(([t, c]) => `<stop offset="${t}" stop-color="${c}"/>`).join('')}</linearGradient>`);
  C.raw(`<rect x="${eBase[0] - 170}" y="${eBase[1] - 300}" width="340" height="300" fill="url(#${vg})" opacity="0.5"/>`);
  const turns = 4.5, N = 420, sp = []; for (let i = 0; i <= N; i++) { const s0 = i / N, h = 26 + s0 * 252, th = s0 * Math.PI * 2 * turns - 0.6, R = Le.rAt(h) * (0.18 + 0.66 * Math.pow(s0, 0.7));
    sp.push({ p: [eBase[0] + R * Math.sin(th), eBase[1] - h + R * 0.34 * Math.cos(th)], front: Math.cos(th) > 0, t: s0 }); }
  const runs = []; let cur = null; for (const q of sp) { if (!cur || cur.front !== q.front) { if (cur) cur.pts.push(q.p); cur = { front: q.front, pts: [], t: q.t }; runs.push(cur); } cur.pts.push(q.p); }
  // ONE ribbon of liquid climbing from the foot to the crown: broad where it crosses in front, narrowing as it goes round behind, never cut; its far side first, then the stone, then its near side
  const wAt = i => { const q = sp[i], th = q.t * Math.PI * 2 * turns - 0.6; return (7 + 15 * q.t) * (0.76 + 0.24 * Math.cos(th)) * Math.min(1, 0.25 + q.t * 6); }, rib = (i0, i1, k = 1, off = 0) => { const U = [], V = []; for (let i = i0; i <= i1; i += 3) { const a = sp[Math.max(0, i - 2)].p, b = sp[Math.min(N, i + 2)].p, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wAt(i) * k / 2, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], p = [sp[i].p[0], sp[i].p[1] + off * wAt(i)]; U.push([p[0] + n[0] * w, p[1] + n[1] * w]); V.unshift([p[0] - n[0] * w, p[1] - n[1] * w]); } return 'M' + [...U, ...V].map(p => p.map(f).join(',')).join('L') + 'Z'; };
  const segs = []; { let s0 = 0; for (let i = 1; i <= N; i++) if (i === N || sp[i].front !== sp[s0].front) { segs.push([Math.max(0, s0 - 5), Math.min(N, i + 5), sp[s0].front]); s0 = i; } }
  for (const [a, b, fr] of segs) if (!fr) C.raw(`<path d="${rib(a, b, 1.25)}" fill="#081014" opacity="0.55"/><path d="${rib(a, b)}" fill="url(#${vg})"/><path d="${rib(a, b)}" fill="#081420" opacity="0.2"/>`);
  // at the heart of the whirl, the stone being born: a white-hot kernel with a fiery skin, the courses wheeling round it
  { const kc = [eBase[0] + 4, eBase[1] - 150]; { const kg = 'kg' + C.id_(); C.def(`<radialGradient id="${kg}"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.9"/><stop offset="0.4" stop-color="#ffa040" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8020" stop-opacity="0"/></radialGradient>`); C.raw(`<circle cx="${kc[0]}" cy="${kc[1]}" r="105" fill="url(#${kg})"/>`); }
    C.raw(`<ellipse cx="${kc[0]}" cy="${kc[1]}" rx="30" ry="36" fill="#d0601c" stroke="${INK}" stroke-width="3"/><ellipse cx="${kc[0] - 4}" cy="${kc[1] - 4}" rx="21" ry="26" fill="#f6a040"/><ellipse cx="${kc[0] - 7}" cy="${kc[1] - 8}" rx="12" ry="15" fill="#fff4d8"/><path d="M${kc[0] + 16},${kc[1] + 14}q-8,10 -22,10" stroke="#7a2a08" stroke-width="3" fill="none"/>`); }
  for (const [a, b, fr] of segs) if (fr) C.raw(`<path d="${rib(a, b, 1.22)}" fill="#081014" opacity="0.75"/><path d="${rib(a, b)}" fill="url(#${vg})"/><path d="${rib(a, b, 0.34, -0.2)}" fill="#ffffff" opacity="0.5"/><path d="${rib(a, b, 0.24, 0.3)}" fill="#0a1a2a" opacity="0.3"/>`);
  // bubbles caught in the whirl near its foot
  for (let i = 0; i < 12; i++) { const h = 40 + r() * 100, u = (r() - 0.5) * 1.4, q = Le.at(h, u * 0.7); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1] - 6)}" r="${f(2 + r() * 3.5)}" fill="none" stroke="#cfe6ff" stroke-width="1.4" opacity="0.75"/>`); }
  A.fireO(C, [eBase[0], eBase[1] - 270], 64, 40);
  // the bright heart where the courses meet, then the glass's darker band where the wall turns away
  C.glow(eBase[0], eBase[1] - 250, 90, '#ffd8a0', 0.6);
  C.raw(`<path d="${Le.d}" fill="none" stroke="#06141a" stroke-width="26" opacity="0.55"/><path d="${Le.d}" fill="none" stroke="#b8dce4" stroke-width="5" opacity="0.35" transform="translate(4,2)"/>`);
  C.raw(`</g>`);
  // the neck above the body: thin glass, see-through, a little of the fire's vapour in it
  const nk0 = Le.at(304, 0), nkT = [eBase[0], eBase[1] - 452];
  C.raw(`<path d="M${f(nk0[0])},${f(nk0[1] - 6)}L${f(nkT[0])},${f(nkT[1] + 4)}" stroke="#d0805a" stroke-width="10" opacity="0.35"/>`);
  // the egg's ink outline, the catch-lights (a long one down the lit side, a window on the shoulder), the rim light
  C.raw(`<path d="${Le.d}" fill="none" stroke="${INK}" stroke-width="4"/>`);
  { const s1 = [Le.at(110, 0.9), Le.at(150, 0.9), Le.at(190, 0.84)];
    C.raw(`<path d="${smooth(s1, false, 0.6)}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`);
    const s2 = [Le.at(200, -0.62), Le.at(232, -0.5), Le.at(258, -0.34)];
    C.raw(`<path d="${smooth(s2, false, 0.6)}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`);
    const s3 = [Le.at(330, 0.5), Le.at(430, 0.5)];
    C.raw(`<path d="M${f(s3[0][0])},${f(s3[0][1])}L${f(s3[1][0])},${f(s3[1][1])}" stroke="#ffffff" stroke-width="2.5" opacity="0.7"/>`); }
  // the seal: the neck's tip melted shut into a round knob, darker where it thickened, a hard glint
  C.raw(`<circle cx="${f(nkT[0])}" cy="${f(nkT[1] - 6)}" r="17" fill="#6a8a90" stroke="${INK}" stroke-width="3.4"/><circle cx="${f(nkT[0] + 3)}" cy="${f(nkT[1] - 4)}" r="10" fill="#2a3e44" opacity="0.7"/><circle cx="${f(nkT[0] - 5)}" cy="${f(nkT[1] - 12)}" r="4.5" fill="#ffffff"/>`);
  // a stamped seal of wax over the melt (the hermetic seal), red-brown, its edge pressed out
  C.raw(`</g>`);
  // sand heaped round the egg's foot, in front of it
  { const ft0 = Le.at(26, -1), ft1 = Le.at(26, 1); const heap = []; for (let i = 0; i <= 20; i++) { const t = i / 20, x = ft0[0] - 30 + (ft1[0] - ft0[0] + 60) * t; heap.push([x, sandY + 8 - 22 * Math.sin(Math.PI * t) - 4 * Math.sin(t * 17)]); }
    const near = [[ft1[0] + 30, sandY + 12], [eBase[0], sandY + 20], [ft0[0] - 30, sandY + 12]];
    C.raw(`<path d="${smooth([...heap, ...near], true, 0.5)}" fill="#a07c50" stroke="${INK}" stroke-width="2.6"/><path d="${smooth(heap.slice(2, -2).map(([x, y]) => [x, y + 3]), false, 0.5)}" fill="none" stroke="#e0b880" stroke-width="3"/>`);
    for (let i = 0; i < 18; i++) C.raw(`<circle cx="${f(ft0[0] - 20 + r() * (ft1[0] - ft0[0] + 40))}" cy="${f(sandY + 2 + r() * 12)}" r="1.4" fill="#5a4024"/>`); }
  // the drum's near rim over the sand
  { const ring = Lb.ring(bH, -1, 1, 34); C.raw(`<path d="${smooth(ring, false, 0.6)}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${smooth(ring, false, 0.6)}" fill="none" stroke="#7a6a5c" stroke-width="4"/><path d="${smooth(ring.slice(4, 16), false, 0.6)}" fill="none" stroke="#f0b880" stroke-width="2" transform="translate(0,-2)"/>`); }
  // ---- the alchemist: bent at the hips and a little at the knees, both hands braced on them, his nose a hand's breadth from the glass
  const pose = { torso: 52, head: -34, thigh_n: -26, shin_n: 34, thigh_f: -12, shin_f: 20 }, o = { at: [400, 400], scale: 0.9, hide: ['flask', 'apron'], fore: [1, 1.3], lit: { dx: 7, dy: 4, rim: '#ffd8a0' } }, R0 = M4.man(C, pose, o, {}); o.at = [400, 400 + floorY - Math.max(R0.J('foot_n')[1], R0.J('foot_f')[1]) - 18];
  const R1 = M4.man(C, pose, o, {}), nz0 = R1.P('head', [366, 232]); let ex = 1e9; for (const q of Le.outline) if (Math.abs(q[1] - nz0[1]) < 8) ex = Math.min(ex, q[0]); o.at[0] += ex - 40 - nz0[0];
  const R2 = M4.man(C, pose, o, {}), kn = R2.J('shin_n'), kf = R2.J('shin_f'), R = M4.man(C, pose, o, { n: { to: [kn[0] - 16, kn[1] - 48], hand: 'open', turn: -8 }, f: { to: [kf[0] + 8, kf[1] - 26], hand: 'open' } });
  C.raw(`<ellipse cx="${f(o.at[0] + 6)}" cy="${floorY + 2}" rx="120" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`); R.put(); PV.halo(C, [ex - 20, nz0[1]], 80, 0.4, '#ffc890');
  return C.svg();
};
