'use strict';
// Hippocras (al_hippocras). Chain: a hippocras sleeve (a long cone of linen, its mouth sewn to a wooden hoop) rests in the iron
// ring of a tall ring stand, full of red wine and spices (cinnamon bark, cloves floating at its
// mouth) -> the alchemist squeezes the cone's lower half in his near fist -> the spiced wine, strained through the
// cloth, runs from the cone's tip in a thin stream that breaks into drops -> into the green glass goblet he holds
// under it in his far fist, already half full (Rite: each flask a hero uses steadies them; the drink for the front).
// Stance PUMP (2nd and last; Foul Bellows is the first): from the thighs up, standing; near fist at the chest
// squeezing the cone, elbow down; far fist at the hip, the goblet's stem in it.
// Anchors: the cone's tip T is set from his near shoulder (in reach); the hoop sits plumb over T and rests in the
// stand's ring (the same ellipse); the goblet's mouth is set plumb under T, its stem grip under the bowl; the far fist is
// solved onto the stem grip; the near fist is solved onto the cone's side 70% of the way down; the stream runs from T
// to the wine's surface in the goblet.
// Layers: the alchemist -> the ring stand -> the hoop's far rim -> the cone (linen, wine stain,
// folds round the fist) -> the hoop's near rim and the wine at its mouth with the spices -> the near fist again ->
// the goblet -> the far fist again round its stem -> the stream and drops -> the ripple on the wine.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_hippocras', { land: [700, 140] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const WINE = { body: '#8a1a22', core: '#f0a0a0', shade: '#3a0408' };
  // ---- the alchemist (placed first by the rig; everything else from his reach)
  const scale = 1.2, o = { at: [400, 520], scale, hide: ['flask'], hand: 'hand_n' };
  const R0 = A.hero(C, { head: 6 }, o), sh = R0.J('upperarm_n'), pel = R0.J('pelvis');
  // the cone's tip and the goblet: in front of him, the goblet held at hip height
  const T = [sh[0] + 196, sh[1] + 166];
  const gMouth = [T[0], T[1] + 22], gH = 112, gBase = [gMouth[0], gMouth[1] + gH];
  const stem = [gMouth[0], gMouth[1] + 88];
  const bf = A.reach(C, { head: 6 }, 'f', stem, o, { ua: [-180, 180, 5], fa: [-160, 100, 5] });
  // the cone: hoop centre H, radius rx, cone length Lc down to T
  const Lc = 200, H = [T[0], T[1] - Lc], rx = 58, ry = 16;
  const squeeze = [T[0] - 18, T[1] - Lc * 0.32];
  const bn = A.reach(C, bf.pose, 'n', squeeze, Object.assign({ bend: [-160, -40] }, o), { ua: [-180, 180, 4], fa: [-170, 60, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n'), ff = R.fist('f');
  // the whole scene is drawn 1.15x and moved right (the rig's reach is solved in the scene's own frame)
  C.raw('<g transform="translate(40,-74) scale(1.15)">');
  P.ground(C, pel[0] + 60, 380, 640, 0.4);
  R.put();
  // ---- the ring stand: an iron ring on three splayed legs (their feet off the bottom edge); the hoop rests in it
  A.tripod(C, H, rx + 3, 700);
  // the hoop's far rim (behind the cone's mouth)
  C.raw(`<path d="M${f(H[0] - rx)},${f(H[1])}A${rx},${ry} 0 0 1 ${f(H[0] + rx)},${f(H[1])}" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${f(H[0] - rx)},${f(H[1])}A${rx},${ry} 0 0 1 ${f(H[0] + rx)},${f(H[1])}" stroke="#8a5a30" stroke-width="7" fill="none"/>`);
  // the wine's surface inside the mouth: dark red, spices floating
  C.raw(`<ellipse cx="${f(H[0])}" cy="${f(H[1] + 2)}" rx="${f(rx - 6)}" ry="${f(ry - 4)}" fill="#3a0408"/><ellipse cx="${f(H[0] - 10)}" cy="${f(H[1])}" rx="${f(rx * 0.5)}" ry="${f(ry * 0.4)}" fill="#7a1018" opacity="0.8"/>`);
  for (let i = 0; i < 3; i++) { const x = H[0] - 34 + i * 28, y = H[1] - 2 + (i % 2) * 3, a = -20 + i * 25; C.raw(`<g transform="translate(${f(x)},${f(y)}) rotate(${a})"><rect x="-22" y="-5" width="44" height="10" rx="4" fill="#8a4a22" stroke="${INK}" stroke-width="1.8"/><path d="M-20,-1l40,0" stroke="#c8804a" stroke-width="2"/><path d="M-21,3q4,-6 8,0" stroke="#5a2a10" stroke-width="1.6" fill="none"/></g>`); }
  for (let i = 0; i < 5; i++) { const x = H[0] - 40 + r() * 80, y = H[1] - 4 + r() * 8; C.raw(`<g transform="translate(${f(x)},${f(y)})"><path d="M0,0l6,-2" stroke="#2a1408" stroke-width="2.4"/><circle cx="7" cy="-2.4" r="2.6" fill="#4a2410" stroke="${INK}" stroke-width="1"/></g>`); }
  // ---- the cone of linen: from the hoop to the tip, pinched where the fist squeezes it
  const pinch = 1 - 0.3;   // the fist's station down the cone
  const halfW = t => { let w = rx * (1 - t) * (1 - 0.06 * Math.sin(t * Math.PI)); const d = t - pinch; w *= 1 - 0.32 * Math.exp(-d * d / 0.004); return Math.max(3, w); };
  const Lq = [], Rq = []; for (let i = 0; i <= 30; i++) { const t = i / 30, y = H[1] + Lc * t; Lq.push([H[0] - halfW(t) + (t > 0.95 ? 0 : (r() - 0.5) * 2), y]); Rq.push([H[0] + halfW(t) + (t > 0.95 ? 0 : (r() - 0.5) * 2), y]); }
  const coneD = smooth([...Lq, ...Rq.slice().reverse()], true, 0.5), cid = 'cn' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${coneD}"/></clipPath>`);
  { const gi = 'lg' + C.id_(); C.def(`<linearGradient id="${gi}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a7a60"/><stop offset="0.3" stop-color="#e8dcc0"/><stop offset="0.55" stop-color="#f6eedc"/><stop offset="1" stop-color="#7a6a50"/></linearGradient>`);
    C.raw(`<path d="${coneD}" fill="url(#${gi})"/><g clip-path="url(#${cid})">`);
    // the wine soaking down through the cloth: a dark wet stain from the tip up past the fist, ragged on top
    const st = []; for (let i = 0; i <= 12; i++) { const x = H[0] - rx + 2 * rx * i / 12; st.push([x, H[1] + Lc * 0.46 + Math.sin(i * 1.7) * 10 + r() * 8]); }
    const gs = 'ws' + C.id_(); C.def(`<linearGradient id="${gs}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a0206"/><stop offset="0.4" stop-color="#8a1a22"/><stop offset="0.6" stop-color="#a02830"/><stop offset="1" stop-color="#2a0206"/></linearGradient>`);
    C.raw(`<path d="${smooth([...st, [H[0] + rx, T[1] + 20], [H[0] - rx, T[1] + 20]], true, 0.4)}" fill="url(#${gs})" opacity="0.92"/><path d="${smooth(st, false, 0.4)}" stroke="#5a0a10" stroke-width="3" fill="none" opacity="0.7"/>`);
    // the weave: faint crossing hatch; a seam down the front; folds drawn into the pinch
    let wv = ''; for (let y = H[1]; y < T[1]; y += 7) wv += `M${f(H[0] - rx)},${f(y)}L${f(H[0] + rx)},${f(y + 3)}`;
    C.raw(`<path d="${wv}" stroke="#5a4a30" stroke-width="0.8" opacity="0.25"/><path d="M${f(H[0] + 8)},${f(H[1] + 6)}L${f(T[0] + 1)},${f(T[1] - 6)}" stroke="#6a5a40" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.6"/>`);
    const py = H[1] + Lc * pinch; let fo = '';
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x0 = H[0] + s * (halfW(pinch - 0.12) - 4), y0 = py - 34 + k * 10, x1 = H[0] + s * 6, y1 = py - 4 + k * 4; fo += `M${f(x0)},${f(y0)}Q${f((x0 + x1) / 2)},${f(y0 + 16)} ${f(x1)},${f(y1)}`; }
    C.raw(`<path d="${fo}" stroke="#3a0a0a" stroke-width="2.2" fill="none" opacity="0.6"/>`);
    // wet beads standing out on the stained cloth
    for (let j = 0; j < 7; j++) { const t = 0.55 + r() * 0.4, x = H[0] + (r() - 0.5) * halfW(t) * 1.5, y = H[1] + Lc * t; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 + r() * 1.4)}" fill="#f0a0a0" opacity="0.8"/>`); }
    C.raw('</g>'); }
  C.raw(`<path d="${coneD}" fill="none" stroke="${INK}" stroke-width="3"/>`);
  // the hoop's near rim, over the cloth's mouth
  C.raw(`<path d="M${f(H[0] - rx)},${f(H[1])}A${rx},${ry} 0 0 0 ${f(H[0] + rx)},${f(H[1])}" stroke="${INK}" stroke-width="13" fill="none"/><path d="M${f(H[0] - rx)},${f(H[1])}A${rx},${ry} 0 0 0 ${f(H[0] + rx)},${f(H[1])}" stroke="#a06a38" stroke-width="8" fill="none"/><path d="M${f(H[0] - rx + 8)},${f(H[1] + 5)}A${rx},${ry} 0 0 0 ${f(H[0] + rx - 14)},${f(H[1] + 6)}" stroke="#e0a868" stroke-width="2" fill="none"/>`);
  require('../rig').rigFig(C, 'alchemist', bn.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['forearm_n', 'hand_n'] });   // no halo: its pale rim read as a loop round the fist
  // ---- the goblet: green glass, a deep bowl on a knopped stem and a wide foot; the wine in it
  { // drawn in three turned parts (the lathe's outline is convex per column, so a waisted goblet is built up): the
    // foot, the stem with its knop, then the bowl over the stem's top
    const GL = { lx: -1, e: 0.22, col: '#4a7a46', dark: '#16301a', lite: '#a8d0a0', spec: '#f2fff0', w: 3, rough: false };
    A.lathe(C, gBase, [[0, 30], [4, 31], [7, 24], [9, 8]], Object.assign({}, GL, { top: 'none' }));
    A.lathe(C, [gBase[0], gBase[1] - 8], [[0, 7], [12, 6], [20, 11], [28, 6], [38, 7], [40, 9]], Object.assign({}, GL, { top: 'none' }));
    const bowlB = [gBase[0], gBase[1] - 44], bowlH = gH - 44;
    const gb = A.lathe(C, bowlB, [[0, 8], [8, 20], [26, 32], [48, 37], [bowlH, 38]], Object.assign({}, GL, { top: 'open', inside: '#2a0a0a', rimLit: '#c8f0c0' }));
    // the wine: a dark red body in the bowl (seen through the glass) and its surface
    const sY = gBase[1] - 94, wr2 = gb.rAt(94 - 44);
    C.raw(`<g clip-path="${gb.clip}"><rect x="${f(gBase[0] - 50)}" y="${f(sY)}" width="100" height="${f(gBase[1] - 44 - sY + 2)}" fill="#6a0e16" opacity="0.82"/><path d="M${f(gBase[0] - 26)},${f(sY + 10)}q-6,20 4,34" stroke="#f0a0a0" stroke-width="3" fill="none" opacity="0.5"/></g><ellipse cx="${f(gBase[0])}" cy="${f(sY)}" rx="${f(wr2 - 3)}" ry="${f((wr2 - 3) * 0.22)}" fill="#a02028" stroke="#3a0408" stroke-width="1.6"/>`);
    // a ripple where the drops land
    C.raw(`<ellipse cx="${f(gBase[0])}" cy="${f(sY)}" rx="12" ry="3" fill="none" stroke="#f0a0a0" stroke-width="1.4" opacity="0.9"/>`);
    // the knop and foot's glints are the lathe's; the far fist round the stem
    require('../rig').rigFig(C, 'alchemist', bn.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['hand_f'] });
    // ---- the stream: thin from the cone's tip, breaking into drops above the wine
    A.ribbon(C, [[T[0], T[1] - 2], [T[0] + 1, T[1] + 16], [T[0], T[1] + 34]], 5, 3, { body: WINE.body, core: WINE.core, shade: WINE.shade });
    
    A.bead(C, [T[0] + 1, sY - 12], 3.4, [0, 1], WINE); }
  C.raw('</g>');
  require('fs').appendFileSync(dbg, `hippocras bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} T ${T.map(Math.round)} stem ${stem.map(Math.round)} squeeze ${squeeze.map(Math.round)}\n`);
  return C.svg();
};
