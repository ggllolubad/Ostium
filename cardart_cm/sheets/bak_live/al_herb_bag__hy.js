'use strict';
// Herb Pouch (al_herb_bag). A hero heals 3. Brew a Small Beer.
// Chain: the alchemist -> holds his leather herb pouch up by its drawstring -> dunks it in an open cask of small beer
// like a gruit bag -> the herbs steep: green bleeds out of the pouch into the foam, leaves float off it. One idea: the
// pouch of herbs steeping in the beer (the healing draught being brewed).
// Stance DANGLE (new): from the thighs up beside the cask; near upper arm down at his side and a little forward, the
// forearm raised, the fist at shoulder height with the drawstring; far arm hanging.
// Anchor: the near fist (solved with reach to a point ahead of the shoulder); the cords hang straight down from the
// measured fist; the pouch hangs from the cords; the cask is placed from the pouch (its centre under the fist, its
// beer surface a set depth below the fist so the pouch is half sunk).
// Layers: cask body (staves, hoops) -> the beer's surface inside the far rim -> green bleeding out round the pouch ->
// the pouch (only above the beer: clipped to the surface) -> ripple ring and foam round where it enters, leaves
// floating -> the cask's near rim -> the alchemist -> the cords from the pouch up into the fist -> the fist again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_herb_bag', { land: [700, 330] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // ---- the alchemist from the thighs up at the left
  const scale = 1.42, base = { torso: 4, head: 14 }, o = { at: [420, 556], scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, o), pel = R00.J('pelvis');
  const bf = A.reach(C, base, 'f', [pel[0] + 4, pel[1] + 34], Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R0 = A.hero(C, bf.pose, o), sh = R0.J('upperarm_n');
  const tgt = [sh[0] + 185, sh[1] + 20];
  const bn = A.reach(C, bf.pose, 'n', tgt, Object.assign({ bend: [-160, -60] }, o), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  require('fs').appendFileSync(dbg, `herb sh ${sh.map(Math.round)} tgt ${tgt.map(Math.round)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} bf ${bf.d.toFixed(1)}\n`);
  // ---- the pouch hangs under the fist; the cask is set from it
  const cordL = 100, neck = [nf[0] + 4, nf[1] + cordL], pouchH = 160, pouchW = 156;
  const surfY = neck[1] + pouchH * 0.84;   // the beer's surface: the pouch is sunk to a little over a third of its height
  const cx = neck[0] + 40, rimRx = 210, rimRy = 44, rimY = surfY - 22;
  // the alchemist stands behind the cask (it hides him from the belt down)
  R.put();
  // the cask: a bellied barrel standing below the frame, its open head just above the beer
  const prof = [[0, 190], [90, 222], [200, 226], [300, 214], [340, rimRx]];
  const Lc = A.lathe(C, [cx, rimY + 340], prof, { draw: false, e: rimRy / rimRx });
  A.lathe(C, [cx, rimY + 340], prof, { e: rimRy / rimRx, col: '#7a5434', dark: '#2a160a', lite: '#c89a68', spec: '#f0d0a0', sp: 10, ks: 0.3, lx: -1 });
  // staves: seams running up the body, foreshortened toward the sides
  for (let i = -5; i <= 5; i++) { const u = Math.sin(i * 0.27); const pts = []; for (let h = 0; h <= 340; h += 20) pts.push(Lc.at(h, u));
    C.raw(`<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="#2a160a" stroke-width="2.4" opacity="0.8"/><path d="${smooth(pts.map(([x, y]) => [x + 3, y]), false, 0.5)}" fill="none" stroke="#c89a68" stroke-width="1.2" opacity="0.5"/>`); }
  // iron hoops
  for (const h of [250, 318]) { const ring = Lc.ring(h, -1, 1, 30); C.raw(`<path d="${smooth(ring, false, 0.6)}" fill="none" stroke="${INK}" stroke-width="14"/><path d="${smooth(ring, false, 0.6)}" fill="none" stroke="#5a5650" stroke-width="9"/><path d="${smooth(ring.slice(3, 12), false, 0.6)}" fill="none" stroke="#b0a89a" stroke-width="2.4" transform="translate(0,-3)"/>`); }
  // the open head: the staves' cut ends round the rim, the beer standing a little below it
  const top = Lc.top;
  C.raw(`<ellipse cx="${f(top.c[0])}" cy="${f(top.c[1])}" rx="${f(top.rx)}" ry="${f(top.ry)}" fill="#3a2210" stroke="${INK}" stroke-width="3.4"/>`);
  const bx = top.rx - 12, by = top.ry - 3, beerC = [top.c[0], top.c[1] + 10];
  const bg = 'bg' + C.id_(); C.def(`<radialGradient id="${bg}" cx="0.42" cy="0.4" r="0.7"><stop offset="0" stop-color="#d6a24a"/><stop offset="0.6" stop-color="#9a6a24"/><stop offset="1" stop-color="#4a2c0c"/></radialGradient>`);
  C.raw(`<ellipse cx="${f(beerC[0])}" cy="${f(beerC[1])}" rx="${f(bx)}" ry="${f(by)}" fill="url(#${bg})"/>`);
  // the foam: a lumpy pale head lying on it, thickest against the far staves
  { const fm = []; for (let i = 0; i <= 36; i++) { const a = Math.PI * 2 * i / 36, k = 0.92 + 0.08 * Math.sin(i * 2.3) + (r() - 0.5) * 0.04; fm.push([beerC[0] + bx * Math.cos(a) * k, beerC[1] + by * Math.sin(a) * k]); }
    const inner = fm.map(([x, y]) => [beerC[0] + 30 + (x - beerC[0]) * 0.34, beerC[1] + 4 + (y - beerC[1]) * 0.36]);
    const fc = 'fc' + C.id_(); C.def(`<clipPath id="${fc}"><ellipse cx="${f(beerC[0])}" cy="${f(beerC[1])}" rx="${f(bx)}" ry="${f(by)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${fc})"><path d="${smooth(fm, true, 0.7)} ${smooth(inner, true, 0.8)}" fill="#efe2c0" fill-rule="evenodd"/><path d="${smooth(inner, true, 0.8)}" fill="none" stroke="#a08050" stroke-width="2"/>`);
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, k = 0.72 + r() * 0.26; C.raw(`<circle cx="${f(beerC[0] + bx * Math.cos(a) * k)}" cy="${f(beerC[1] + by * Math.sin(a) * k)}" r="${f(1.5 + r() * 2.5)}" fill="#fff8e8" stroke="#b09060" stroke-width="0.8"/>`); }
    // the herbs' green bleeding out into the beer round the pouch, in curls
    C.raw(`<g filter="${A.blurF(C, 6)}">`);
    for (let i = 0; i < 7; i++) { const a = -0.4 + i * 0.5, L = 50 + r() * 40, q0 = [neck[0] + Math.cos(a) * 40, surfY + Math.sin(a) * 9], q1 = [neck[0] + Math.cos(a + 0.5) * (40 + L), surfY + Math.sin(a + 0.5) * (9 + L * 0.2)];
      C.raw(`<path d="M${f(q0[0])},${f(q0[1])}Q${f((q0[0] + q1[0]) / 2 + 20)},${f((q0[1] + q1[1]) / 2 - 8)} ${f(q1[0])},${f(q1[1])}" stroke="#6a9a38" stroke-width="${f(10 + r() * 6)}" stroke-linecap="round" fill="none" opacity="0.75"/>`); }
    C.raw(`</g></g>`); }
  // ---- the pouch: soft tanned leather, gathered at the neck by its drawstring, sagging round its load of herbs;
  // drawn only above the beer's surface
  const sc = 'sp' + C.id_(); C.def(`<clipPath id="${sc}"><path d="M0,0H1120V${f(surfY)}H0Z"/></clipPath>`);
  const pc = [neck[0], neck[1] + pouchH * 0.6];
  const pouch = [[neck[0] - 14, neck[1] + 8], [neck[0] - 58, neck[1] + 34], [pc[0] - pouchW / 2, pc[1] - 10], [pc[0] - pouchW / 2 + 4, pc[1] + 30], [pc[0] - 30, neck[1] + pouchH], [pc[0] + 28, neck[1] + pouchH + 2], [pc[0] + pouchW / 2, pc[1] + 26], [pc[0] + pouchW / 2 - 2, pc[1] - 14], [neck[0] + 56, neck[1] + 32], [neck[0] + 14, neck[1] + 8]];
  const pd = smooth(pouch, true, 0.8);
  C.raw(`<g clip-path="url(#${sc})">`);
  A.vol(C, pd, '#b07a48', '#3a1e0a', { light: [0.3, 0.22], w: 4, hatch: 0.2 });
  // wet dark band where the beer has soaked up it
  { const pp = 'pp' + C.id_(); C.def(`<clipPath id="${pp}"><path d="${pd}"/></clipPath>`);
    C.raw(`<path d="M${f(pc[0] - pouchW)},${f(surfY - 18)}Q${f(pc[0])},${f(surfY - 26)} ${f(pc[0] + pouchW)},${f(surfY - 16)}V${f(surfY)}H${f(pc[0] - pouchW)}Z" fill="#1e0e04" opacity="0.5" clip-path="url(#${pp})"/>`); }
  // pleats running down from the gathered neck, a stitched seam, a scuff
  for (const dx of [-26, -10, 8, 24]) C.raw(`<path d="M${f(neck[0] + dx * 0.4)},${f(neck[1] + 12)}Q${f(neck[0] + dx * 1.3)},${f(neck[1] + 36)} ${f(neck[0] + dx * 1.6)},${f(neck[1] + 58)}" stroke="#2a1408" stroke-width="2.6" fill="none" opacity="0.8"/>`);
  C.raw(`<path d="M${f(pc[0] + pouchW / 2 - 14)},${f(pc[1] - 20)}Q${f(pc[0] + pouchW / 2 - 4)},${f(pc[1] + 10)} ${f(pc[0] + 30)},${f(neck[1] + pouchH - 8)}" stroke="#e0b880" stroke-width="2" stroke-dasharray="0" fill="none" opacity="0.5"/>`);
  C.raw(`<path d="M${f(pc[0] - 30)},${f(pc[1] - 16)}q14,-12 30,-6" stroke="#e8c090" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>`);
  // the gathered neck: a ruff of puckered leather above the drawstring
  C.raw(`<path d="${smooth([[neck[0] - 22, neck[1] + 10], [neck[0] - 16, neck[1] - 6], [neck[0] - 4, neck[1] - 2], [neck[0] + 6, neck[1] - 8], [neck[0] + 18, neck[1] - 2], [neck[0] + 22, neck[1] + 10]], true, 0.6)}" fill="#7a4c28" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`</g>`);
  // herb sprigs poking up out of the neck (sage and a frond of yarrow), bent by the pouch's mouth
  for (const [dx, a, k] of [[-14, -168, 0.3], [14, -14, 0.28]]) A.herbBunch(C, [neck[0] + dx, neck[1] + 12], a, k, { len: 100 });
  // the ripple ring where the pouch enters the beer, a lip of foam pressed up against it
  { const a1 = pouchW / 2 + 16, a2 = pouchW / 2 + 36;
    C.raw(`<path d="M${f(pc[0] - a1)},${f(surfY)}A${f(a1)},10 0 0 0 ${f(pc[0] + a1)},${f(surfY)}" fill="none" stroke="#fff4dc" stroke-width="6" stroke-linecap="round"/><path d="M${f(pc[0] - a2)},${f(surfY + 2)}A${f(a2)},15 0 0 0 ${f(pc[0] + a2)},${f(surfY + 2)}" fill="none" stroke="#d8bc80" stroke-width="2.4" opacity="0.7"/>`); }
  // a few leaves come loose and float on the foam
  for (const [dx, dy, a] of [[-112, 6, 20], [96, 14, -30], [140, -2, 60]]) { const q = [pc[0] + dx, surfY + dy]; C.raw(`<path d="${smooth([[q[0] - 12, q[1]], [q[0], q[1] - 5], [q[0] + 12, q[1]], [q[0], q[1] + 4]], true, 0.8)}" fill="#6a9150" stroke="${INK}" stroke-width="1.8" transform="rotate(${a} ${f(q[0])} ${f(q[1])})"/>`); }
  // the cask's near rim over the beer
  { const ring = Lc.ring(340, -1, 1, 34); C.raw(`<path d="${smooth(ring, false, 0.6)}" fill="none" stroke="${INK}" stroke-width="13"/><path d="${smooth(ring, false, 0.6)}" fill="none" stroke="#8a6040" stroke-width="8"/><path d="${smooth(ring.slice(4, 18), false, 0.6)}" fill="none" stroke="#e8c090" stroke-width="2.4" transform="translate(0,-3)"/>`); }
  // ---- the cords up from the pouch into his fist, then the fist again over them
  for (const dx of [-5, 4]) { const a = [neck[0] + dx * 1.6, neck[1] + 2], b = [nf[0] + dx, nf[1] + 6];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f((a[0] + b[0]) / 2 + 3)},${f((a[1] + b[1]) / 2)} ${f(b[0])},${f(b[1])}" stroke="${INK}" stroke-width="5" fill="none"/><path d="M${f(a[0])},${f(a[1])}Q${f((a[0] + b[0]) / 2 + 3)},${f((a[1] + b[1]) / 2)} ${f(b[0])},${f(b[1])}" stroke="#c8a070" stroke-width="2.6" fill="none"/>`); }
  // the drawstring wound round the neck, its knot
  C.raw(`<path d="M${f(neck[0] - 20)},${f(neck[1] + 10)}Q${f(neck[0])},${f(neck[1] + 18)} ${f(neck[0] + 20)},${f(neck[1] + 10)}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${f(neck[0] - 20)},${f(neck[1] + 10)}Q${f(neck[0])},${f(neck[1] + 18)} ${f(neck[0] + 20)},${f(neck[1] + 10)}" stroke="#c8a070" stroke-width="3" fill="none"/>`);
  S.knot(C, [neck[0] + 2, neck[1] + 14], 6, 0.3, { col: '#c8a070' });
  // a loose cord end hanging from the fist
  C.raw(`<path d="M${f(nf[0] - 6)},${f(nf[1] + 10)}q-10,30 -4,52" stroke="${INK}" stroke-width="5" fill="none"/><path d="M${f(nf[0] - 6)},${f(nf[1] + 10)}q-10,30 -4,52" stroke="#c8a070" stroke-width="2.6" fill="none"/>`);
  R.over(['hand_n']);
  return C.svg();
};
