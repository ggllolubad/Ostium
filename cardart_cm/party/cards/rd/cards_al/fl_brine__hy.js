'use strict';
// Brine Flask (redo). Chain (medium, no figure): the alchemist's green bottle holds the Drowned Kingdom's own sea ->
// it bursts on the crown of the eelkin's hood: the belly cracked open, the neck rebounding, green shards flying -> the
// sea in it comes out as far more than a bottle holds, a burst of water over the hood that soaks it through and runs
// off it in sheets -> a crab and a torn strand of kelp tumble out with it ("it remembers") (Apply 4 Water).
// Stance: none (one of the two flask cards without the alchemist; Fire is the other).
// 3D: the foe stands right of centre facing left; the bottle came from the left, lobbed, and struck the front of the
// crown; what is left of it rebounds up and back, broken end toward the strike.
// Anchors: the floor line; the crown's measured drawn outline; the strike a little forward of the crown's top; the
// broken bottle above the strike along the way it came; the drench laid on the foe's own outline from the strike; the
// kelp draped from the strike over the hood's measured front edge; the pool centred under the foe.
// Layers: backdrop -> floor (faded) -> the pool's far half -> the foe -> the drench (clipped) -> draped kelp -> the foe's
// eyes -> shards behind -> the broken bottle with the sea still in it -> the burst of water off the strike -> the crab
// and the flying kelp -> shards in front -> drips into the pool.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const KK = require('../../card_kit');
const SEA = { body: '#4c8c84', core: '#e4f6f0', shade: '#16423e', foam: '#d2ece4' };
const g = v => (+v).toFixed(2);
// a blade of kelp along pts: a long olive-brown ribbon, w wide, its two edges ruffled (fine waves), a darker midrib,
// lit along the side facing the light, inked
function kelp(C, pts, w, { lx = -1 } = {}) {
  const Pp = KK.catmull(pts, 6), n = Pp.length, L = [], R = [], mid = [], N = Pp.map((q, i) => { const a = Pp[Math.max(0, i - 1)], b = Pp[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  for (let i = 0; i < n; i++) { const t = i / (n - 1), hw = w * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08))) * 0.5, rf = 2.2 * Math.sin(i * 2.1);
    L.push([Pp[i][0] + N[i][0] * (hw + rf), Pp[i][1] + N[i][1] * (hw + rf)]); R.push([Pp[i][0] - N[i][0] * (hw - rf), Pp[i][1] - N[i][1] * (hw - rf)]); mid.push(Pp[i]); }
  const d = smooth([...L, ...R.reverse()], true, 0.5);
  C.raw(`<path d="${d}" fill="#5e5a22"/>`);
  C.raw(`<path d="${smooth(L, false, 0.5)}" stroke="#a8a24c" stroke-width="${g(w * 0.22)}" fill="none" opacity="0.8"/>`);
  C.raw(`<path d="${smooth(mid, false, 0.5)}" stroke="#2e2c0e" stroke-width="${g(Math.max(1.5, w * 0.12))}" fill="none" opacity="0.8"/>`);
  C.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="2"/>`);
  // the wet sheen: a broken bright streak along the lit side
  const sh = L.slice(Math.floor(n * 0.2), Math.floor(n * 0.45)).map(q => q);
  if (sh.length > 2) C.raw(`<path d="${smooth(sh, false, 0.5)}" stroke="#eef6d8" stroke-width="1.8" fill="none" opacity="0.75" stroke-linecap="round"/>`);
}
// a small shore crab seen from above-front, legs splayed as it falls: a rounded shell, two claws, eight legs
function crab(C, p, a, k) {
  C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})`, C2 => {
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const y0 = -4 + i * 5, x0 = sd * 14; C2.raw(`<path d="M${x0},${y0}L${sd * (24 + i * 2)},${y0 - 6 + i * 4}L${sd * (30 + i)},${y0 + 4 + i * 4}" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linejoin="round"/><path d="M${x0},${y0}L${sd * (24 + i * 2)},${y0 - 6 + i * 4}L${sd * (30 + i)},${y0 + 4 + i * 4}" stroke="#c0582a" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`); }
    for (const sd of [-1, 1]) { C2.raw(`<path d="M${sd * 10},-10L${sd * 20},-24" stroke="${INK}" stroke-width="5"/><path d="M${sd * 10},-10L${sd * 20},-24" stroke="#c0582a" stroke-width="3"/>`);
      C2.cel(`M${sd * 14},-22C${sd * 30},-34 ${sd * 30},-20 ${sd * 22},-16C${sd * 26},-26 ${sd * 18},-26 ${sd * 20},-20Z`, '#c8602c', { w: 1.8, hatch: 0, tone: 0.2 }); }
    C2.cel('M-18,0C-18,-14 18,-14 18,0C18,10 -18,10 -18,0Z', C2.rad('#e88a4a', '#7a2a10', 0.4, 0.3, 0.8), { w: 2, hatch: 0, tone: 0.1 });
    C2.raw(`<path d="M-9,-6Q0,-10 9,-6" stroke="#ffd0a8" stroke-width="2" fill="none" opacity="0.8"/><circle cx="-5" cy="-11" r="1.8" fill="${INK}"/><circle cx="5" cy="-11" r="1.8" fill="${INK}"/>`);
  });
}
module.exports = () => {
  const C = hy.card('fl_brine', { land: [620, 190] });
  P.inkDefs(C);
  const FL = 556;
  S.floorFade(C, FL - 20, { col: '#22302f', op: 0.8, band: 100 });
  C.raw(`<ellipse cx="700" cy="250" rx="280" ry="240" fill="${C.rad('rgba(190,230,220,0.22)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  const at = [730, FL + 34];
  A.puddle(C, [at[0] - 10, FL + 30], 230, 22, { body: '#122a2a', lit: '#4a7c74', glint: '#d0ece4' });
  const F = hy.foe(C, 'stand', { at, h: 390 });
  const E = A.edgePts(F.outline), top = E.reduce((m, q) => q[1] < m[1] ? q : m, [0, 1e9]);
  const crownY = x => { let yt = Infinity; for (const p of E) if (Math.abs(p[0] - x) < 5 && p[1] < F.head[1]) yt = Math.min(yt, p[1]); return yt; };
  const hit = [top[0] - 18, crownY(top[0] - 18)];
  A.drench(C, F, hit, 250, { col: SEA, runs: 8, drips: 3, film: 0.3 });
  // a strand of kelp come down over the hood: from the crown over the front edge, hanging down the face's side
  const fr = A.frontAt(F, hit[1] + 90).p;
  kelp(C, [[hit[0] + 30, hit[1] + 4], [hit[0] - 8, hit[1] + 8], [fr[0] - 4, fr[1] - 40], [fr[0] - 10, fr[1] + 20], [fr[0] - 2, fr[1] + 80]], 20);
  // ---- the bottle: green glass, the sea inside it, its belly burst on the crown, the rest rebounding up and back
  const k = 1.2, prof = [[0, 46], [8, 58], [40, 64], [70, 56], [92, 34], [104, 16], [132, 14], [140, 17]].map(([h, r]) => [h * k, r * k]);
  const dir = [0.75, 0.66], a = Math.atan2(-dir[0], dir[1]) * 180 / Math.PI, base = [hit[0] - 6, hit[1] - 26];
  const SH = [[-130, -30, 20, 30, 0], [50, -160, -40, 26, 1], [-50, -180, 70, 22, 2], [170, -50, 120, 30, 0], [-150, 70, -30, 20, 1], [140, 60, 30, 18, 2]];
  const gl = { tint: '#4a9a6a', dark: '#123a22' };
  SH.filter((_, i) => i % 2).forEach(([dx, dy, an, L, v]) => A.glassShard(C, [hit[0] + dx, hit[1] + dy], an, L, Object.assign({ v }, gl)));
  A.glassVessel(C, base, a, prof, { brk: { h: 44 * k, amp: 8, n: 7 }, cork: '#a87a4a', tint: '#3e9a6a', far: '#0e3424', rimDark: '#08261a', lite: '#eafff0',
    inside: (C2, L) => { C2.raw(`<path d="M-90,${g(-76 * k)}Q-30,${g(-92 * k)} 20,${g(-80 * k)}Q60,${g(-70 * k)} 90,${g(-86 * k)}L90,40L-90,40Z" fill="${C.lin('#8ad0c0', '#123c38', 90)}"/>`);
      C2.raw(`<path d="M-90,${g(-76 * k)}Q-30,${g(-92 * k)} 20,${g(-80 * k)}Q60,${g(-70 * k)} 90,${g(-86 * k)}" stroke="#eaf8f2" stroke-width="4" fill="none"/>`); } });
  // the sea bursting out over the hood from the strike
  const bk = A.frontAt(F, hit[1] + 70, true).p, bk2 = A.frontAt(F, hit[1] + 150, true).p;
  A.slosh(C, [[hit[0] + 6, hit[1] - 12], [hit[0] + 50, hit[1] - 16], [bk[0] + 18, bk[1] - 20], [bk[0] + 40, bk[1] + 40], [bk2[0] + 56, bk2[1] + 60]], 46, { col: SEA, fingers: 4, drops: 4, head: 0.4, sag: 0.5 });
  for (const [dx, dy, r] of [[-40, -40, 5], [20, -70, 4], [70, -60, 6], [-70, -10, 3.5], [100, -100, 4], [-10, -100, 3]]) A.clearBead(C, [hit[0] + dx, hit[1] + dy], r, [dx / 80, dy / 80]);
  // the crab and a strand of kelp thrown out with it
  crab(C, [hit[0] + 170, hit[1] - 60], 40, 1.25);
  kelp(C, [[hit[0] + 40, hit[1] - 100], [hit[0] + 80, hit[1] - 140], [hit[0] + 130, hit[1] - 150], [hit[0] + 170, hit[1] - 130]], 16);
  SH.filter((_, i) => !(i % 2)).forEach(([dx, dy, an, L, v]) => A.glassShard(C, [hit[0] + dx, hit[1] + dy], an, L, Object.assign({ v }, gl)));
  A.foeEyes(C, F);
  return C.svg();
};
