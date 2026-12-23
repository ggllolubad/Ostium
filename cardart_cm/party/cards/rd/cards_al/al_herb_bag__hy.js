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
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), M4 = require('../parts_al4'), PV = require('../parts_pv'), AR = require('../parts_alr'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_herb_bag', { land: [700, 330] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // ---- the place (AR, 2026-12-23): the brewhouse cellar: casks on their stillage across the back, a candle, brick
  require('../parts_bm4').caskCellar(C, { L: [660, 170] });
  // ---- the alchemist from the thighs up at the left
  const scale = 1.42, base = { torso: 4, head: 14 }, o = { at: [400, 556], scale, hide: ['flask'], fore: [1, 1.3], lit: { dx: 6, dy: 4, rim: '#ffdca4' } }, nf = [584, 262];
  // ---- the pouch hangs under the fist; the cask is set from it
  const cordL = 100, neck = [nf[0] + 4, nf[1] + cordL], pouchH = 160, pouchW = 156;
  const surfY = neck[1] + pouchH * 0.84;   // the beer's surface: the pouch is sunk to a little over a third of its height
  const cx = neck[0] + 40, rimRx = 210, rimRy = 44, rimY = surfY - 22;
  // the alchemist stands behind the cask (it hides him from the belt down)
  const R = M4.man(C, base, o, { n: { to: nf, grip: -88 }, f: { to: [cx - 60, rimY + 26], hand: 'none' } }); R.put();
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
  // the brew: ONE brown surface, a rim of small froth against the staves, rings running out from where the pouch goes in, green bleeding from it
  const bx = top.rx - 12, by = top.ry - 3, beerC = [top.c[0], top.c[1] + 10], pu = (neck[0] - beerC[0]) / bx; AR.brewTop(C, beerC, bx, by, { brew: '#8a5a24', hi: '#f0c070', rings: [], seed: 7, n: 12 });
  { const fc = 'fc' + C.id_(); C.def(`<clipPath id="${fc}"><ellipse cx="${f(beerC[0])}" cy="${f(beerC[1])}" rx="${f(bx)}" ry="${f(by)}"/></clipPath>`); C.raw(`<g clip-path="url(#${fc})">`);
    // what is under the surface shows dimly; the green clouds out of it, unevenly
    C.raw(`<ellipse cx="${f(neck[0] + 2)}" cy="${f(surfY + 10)}" rx="74" ry="22" fill="#3a2008" opacity="0.55" filter="${A.blurF(C, 3)}"/>`); for (const [dx, dy, a, b, o] of [[-60, 10, 60, 12, 0.6], [58, 12, 52, 11, 0.55], [0, 24, 70, 10, 0.6], [-112, 2, 40, 8, 0.4], [112, 6, 44, 7, 0.4], [30, 30, 60, 7, 0.4], [-20, -12, 90, 8, 0.4]]) C.raw(`<ellipse cx="${f(neck[0] + dx)}" cy="${f(surfY + dy)}" rx="${a}" ry="${b}" fill="#6f9c34" opacity="${o}" filter="${A.blurF(C, 6)}"/>`); for (const q of [[[-70, 14], [-104, 20], [-128, 12], [-150, 16]], [[60, 18], [96, 26], [126, 18], [150, 20]], [[-10, 28], [16, 34], [50, 32]]]) C.raw(`<path d="${smooth(q.map(e => [neck[0] + e[0], surfY + e[1]]), false)}" stroke="#a8c860" stroke-width="3" fill="none" opacity="0.5" filter="${A.blurF(C, 1.6)}"/>`);
    for (const [k, w, op] of [[1.22, 5, 0.9], [1.56, 3.6, 0.7], [1.98, 2.8, 0.5], [2.46, 2, 0.35]]) C.raw(`<ellipse cx="${f(neck[0])}" cy="${f(surfY + 1)}" rx="${f(pouchW / 2 * k)}" ry="${f(pouchW / 2 * k * 0.2)}" fill="none" stroke="#3a200a" stroke-width="${w + 1}" opacity="${op * 0.7}"/><ellipse cx="${f(neck[0])}" cy="${f(surfY + 3)}" rx="${f(pouchW / 2 * k)}" ry="${f(pouchW / 2 * k * 0.2)}" fill="none" stroke="#f8d898" stroke-width="${w * 0.7}" opacity="${op}"/>`);
    for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, k = 0.9 + r() * 0.09, z = 1.5 + r() * r() * 5; C.raw(`<ellipse cx="${f(beerC[0] + bx * Math.cos(a) * k)}" cy="${f(beerC[1] + by * Math.sin(a) * k)}" rx="${f(z * 1.2)}" ry="${f(z * 0.8)}" fill="#f0e2be" stroke="#8a6a3c" stroke-width="0.9" opacity="0.9"/>`); } C.raw('</g>'); void pu; }
  // ---- the pouch: soft tanned leather, gathered at the neck by its drawstring, sagging round its load of herbs;
  // drawn only above the beer's surface
  const sc = 'sp' + C.id_(); C.def(`<clipPath id="${sc}"><path d="M0,0H1120V${f(surfY - 16)}H${f(neck[0] + 92)}Q${f(neck[0])},${f(surfY + 30)} ${f(neck[0] - 92)},${f(surfY - 16)}H0Z"/></clipPath>`);   // the waterline runs round the pouch in a curve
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
  { const w = `M${f(neck[0] - pouchW / 2 + 1)},${f(surfY - 9)}Q${f(neck[0])},${f(surfY + 26)} ${f(neck[0] + pouchW / 2 - 1)},${f(surfY - 9)}`; C.raw(`<path d="${w}" stroke="#2a1606" stroke-width="7" fill="none" opacity="0.8"/><path d="${w}" stroke="#f8e0a8" stroke-width="3" fill="none" opacity="0.9" transform="translate(0,3)"/>`); }
  // herb sprigs poking up out of the neck (sage and a frond of yarrow), bent by the pouch's mouth
  for (const [dx, a, k] of [[-14, -168, 0.3], [14, -14, 0.28]]) A.herbBunch(C, [neck[0] + dx, neck[1] + 12], a, k, { len: 100 });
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
  R.put({ arms: 'n' });
  return C.svg();
};
