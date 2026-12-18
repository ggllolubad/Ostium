'use strict';
// Auto-da-fe. OBJECT layout (new: a wide scene, no hero; the card is a Rite still life). Legendary.
// Chain: dusk, a town square -> in its centre a tall stake stands on a heaped pyre of bound faggots, an iron chain and
// an open neck-ring hanging from it, unlit -> beside it a hooded executioner holds up a burning torch, the only fire and
// the only warm light, on the faggots and the cobbles -> the crowd packed across the foreground and round the square,
// black silhouettes from behind (hats, hoods, coifs, a child on a man's shoulders, two raised pikes), all turned to it.
// 3D: the crowd 2-4 m off (cut by the frame bottom, overlapping), a second rank of smaller heads at 8 m, the pyre at
// ~12 m (stake ~3x a man above the heap), house gables and the church tower 25 m+ and dim against a cold dusk sky.
// Light: the torch (land) from the right of the pyre; the sky a cold rim on the roofs.
// Layers: sky -> buildings (dim) -> square floor (fades into the house fronts) -> far crowd -> pyre heap -> stake,
// chain -> executioner + torch + glow -> near crowd.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_auto_da_fe', { land: [790, 210] });
  P.inkDefs(C);
  let z = 41; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  // ---- dusk sky (cold, last light low) over the card's own backdrop
  C.def(`<linearGradient id="adsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2030" stop-opacity="0.85"/><stop offset="0.55" stop-color="#3a3a48" stop-opacity="0.7"/><stop offset="0.75" stop-color="#6a5a54" stop-opacity="0.5"/></linearGradient>`);
  C.raw(`<rect width="1120" height="400" fill="url(#adsky)"/>`);
  // ---- buildings: half-timbered gables (left), the church with its tower (right), dim, a cold rim on the roofs
  const bld = '#1e1c24', rimc = '#8a96b0';
  const house = (x0, x1, base, eave, ridge) => { const m = (x0 + x1) / 2; C.raw(`<path d="${Dp([[x0, base], [x0, eave], [m, ridge], [x1, eave], [x1, base]])}" fill="${bld}" stroke="#0a0a0e" stroke-width="2"/><path d="M${x0},${eave}L${m},${ridge}L${x1},${eave}" stroke="${rimc}" stroke-width="2" fill="none" opacity="0.5"/>`);
    for (let i = 1; i < 4; i++) C.raw(`<path d="M${f(x0 + (x1 - x0) * i / 4)},${eave}L${f(x0 + (x1 - x0) * i / 4)},${base}" stroke="#2c2830" stroke-width="3"/>`);
    C.raw(`<path d="M${x0},${f(eave + (base - eave) * 0.45)}L${x1},${f(eave + (base - eave) * 0.45)}M${x0},${eave}L${f(m)},${f(eave + (base - eave) * 0.45)}L${x1},${eave}" stroke="#2c2830" stroke-width="3" fill="none"/>`);
    if (rnd() < 0.6) { const wx = x0 + 18 + rnd() * (x1 - x0 - 50), wy = eave + 20; C.raw(`<rect x="${f(wx)}" y="${f(wy)}" width="14" height="18" fill="#c88a40" opacity="0.45"/>`); } };
  house(-20, 110, 360, 190, 120); house(105, 215, 356, 220, 150); house(212, 330, 358, 200, 136); house(325, 420, 352, 240, 186);
  house(690, 770, 352, 250, 200);
  // church: nave gable and tower with a pointed spire, a dark arched door, a round window
  C.raw(`<path d="${Dp([[760, 354], [760, 210], [860, 130], [960, 210], [960, 354]])}" fill="${bld}" stroke="#0a0a0e" stroke-width="2"/><path d="M760,210L860,130L960,210" stroke="${rimc}" stroke-width="2" fill="none" opacity="0.5"/>`);
  C.raw(`<path d="${Dp([[960, 354], [960, 120], [1040, 120], [1040, 354]])}" fill="#1a1820" stroke="#0a0a0e" stroke-width="2"/><path d="${Dp([[952, 122], [1000, 10], [1048, 122]])}" fill="#16141c" stroke="#0a0a0e" stroke-width="2"/><path d="M952,122L1000,10" stroke="${rimc}" stroke-width="2" opacity="0.5"/>`);
  C.raw(`<path d="M985,180L985,160Q1000,146 1015,160L1015,180Z" fill="#0a0a0e"/><circle cx="860" cy="200" r="20" fill="#0e0c12" stroke="#2c2830" stroke-width="3"/><path d="M836,354L836,300Q860,276 884,300L884,354Z" fill="#0a0a0e"/>`);
  C.raw(`<path d="${Dp([[1040, 354], [1040, 240], [1130, 200], [1130, 354]])}" fill="${bld}"/>`);
  // ---- the square: cobbles, fading into the house fronts (FAULTS 8: a soft corner shadow, no ruled line)
  const mk = S.floorFade(C, 330, { col: '#2a2420', op: 0.92, band: 60 });
  C.raw(`<g mask="url(#${mk})">`);
  for (let row = 0; row < 14; row++) { const y = 352 + row * row * 1.9 + row * 6, sz = 4 + row * 1.6; for (let x = -10 + (row % 2) * sz; x < 1130; x += sz * 2.4) C.raw(`<ellipse cx="${f(x + rnd() * 3)}" cy="${f(y)}" rx="${f(sz)}" ry="${f(sz * 0.38)}" fill="#3a322c" stroke="#16120e" stroke-width="1" opacity="0.55"/>`); }
  C.raw('</g>');
  C.raw(`<rect x="0" y="346" width="1120" height="16" fill="#000" opacity="0.35" filter="url(#soft)"/>`);
  // the torch's light pool on the cobbles round the pyre
  C.raw(`<ellipse cx="700" cy="430" rx="340" ry="70" fill="#ff9a40" opacity="0.2" filter="url(#soft2)"/>`);
  // ---- far crowd (second rank round the square), small
  const person = (x, y, k, type, rim = 0.35) => { const fill = '#0c0809', R = `stroke="#e8a060" stroke-opacity="${rim}" stroke-width="${f(2.2)}"`;
    const sh = [[x - 34 * k, y + 60 * k], [x - 30 * k, y + 22 * k], [x - 16 * k, y + 8 * k], [x + 16 * k, y + 8 * k], [x + 30 * k, y + 22 * k], [x + 34 * k, y + 60 * k]];
    C.raw(`<path d="${K.smooth(sh, false, 0.5)}Z" fill="${fill}" ${R}/>`);
    if (type === 'hat') C.raw(`<circle cx="${f(x)}" cy="${f(y - 6 * k)}" r="${f(13 * k)}" fill="${fill}"/><ellipse cx="${f(x)}" cy="${f(y - 14 * k)}" rx="${f(26 * k)}" ry="${f(6 * k)}" fill="${fill}" ${R}/><path d="M${f(x - 12 * k)},${f(y - 16 * k)}L${f(x - 10 * k)},${f(y - 36 * k)}L${f(x + 11 * k)},${f(y - 38 * k)}L${f(x + 12 * k)},${f(y - 16 * k)}Z" fill="${fill}" ${R}/>`);
    else if (type === 'hood') C.raw(`<path d="${K.smooth([[x - 18 * k, y + 12 * k], [x - 17 * k, y - 12 * k], [x - 4 * k, y - 30 * k], [x + 6 * k, y - 34 * k], [x + 10 * k, y - 22 * k], [x + 18 * k, y - 4 * k], [x + 18 * k, y + 12 * k]], true, 0.6)}" fill="${fill}" ${R}/>`);
    else if (type === 'coif') C.raw(`<path d="${K.smooth([[x - 15 * k, y + 8 * k], [x - 15 * k, y - 14 * k], [x, y - 26 * k], [x + 15 * k, y - 14 * k], [x + 15 * k, y + 8 * k]], true, 0.7)}" fill="${fill}" ${R}/><path d="M${f(x - 15 * k)},${f(y - 2 * k)}L${f(x - 22 * k)},${f(y + 14 * k)}M${f(x + 15 * k)},${f(y - 2 * k)}L${f(x + 22 * k)},${f(y + 14 * k)}" stroke="${fill}" stroke-width="${f(6 * k)}"/>`);
    else C.raw(`<circle cx="${f(x)}" cy="${f(y - 8 * k)}" r="${f(14 * k)}" fill="${fill}" ${R}/><path d="M${f(x - 12 * k)},${f(y - 16 * k)}q${f(4 * k)},${f(-8 * k)} ${f(10 * k)},${f(-7 * k)}q${f(6 * k)},${f(-2 * k)} ${f(12 * k)},${f(4 * k)}" stroke="${fill}" stroke-width="${f(4 * k)}" fill="none"/>`); };
  const TY = ['hat', 'hood', 'coif', 'bare'];
  for (const x of [18, 60, 92, 150, 196, 262, 300, 352, 412, 890, 934, 990, 1040, 1072, 1110]) person(x + rnd() * 14, 348 + rnd() * 14, 0.5 + rnd() * 0.14, TY[Math.floor(rnd() * 4)], 0.2);
  // ---- the pyre: faggots (bundles of rough sticks, uneven lengths, twigs poking out, two cord bindings each) leaning
  // in round the stake's foot, back ring darker; a few lying along the front and a few seen end-on as irregular clusters
  // of dark-cored stick ends (never a neat rosette: gallery bad_cookie_faggots); lit on the torch side (right)
  const faggot = (a, b, w, lit) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], m = 7;
    const Q = (t, o) => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o], sticks = [];
    for (let i = 0; i < m; i++) { const o = (i / (m - 1) - 0.5) * w * (0.8 + rnd() * 0.2), t0 = -rnd() * 16, t1 = L + rnd() * 20 - 8, sw = 3.4 + rnd() * 2.6; sticks.push([o, t0, t1, sw]); }
    sticks.sort((x, y) => x[0] - y[0]);
    for (const [o, t0, t1, sw] of sticks) { const p0 = Q(t0, o), p1 = Q(t1, o + (rnd() - 0.5) * 3), mid = Q((t0 + t1) / 2, o + (rnd() - 0.5) * 3);
      const col = lit ? ['#9a7448', '#b08858', '#c8a068'][Math.floor(rnd() * 3)] : ['#4a3420', '#5a4028', '#6a4a30'][Math.floor(rnd() * 3)];
      const d = `M${f(p0[0])},${f(p0[1])}Q${f(mid[0])},${f(mid[1])} ${f(p1[0])},${f(p1[1])}`;
      C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${f(sw + 2.2)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${f(sw)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${lit ? '#f0c890' : '#8a6a48'}" stroke-width="1" fill="none" opacity="0.6" transform="translate(${f(-n[0] * sw * 0.3)},${f(-n[1] * sw * 0.3)})"/>`);
      if (rnd() < 0.45) { const e = rnd() < 0.5 ? p1 : p0, sg = rnd() < 0.5 ? 1 : -1, tw = [e[0] + (u[0] * 0.7 + n[0] * sg * 0.7) * 16 * (e === p1 ? 1 : -1), e[1] + (u[1] * 0.7 + n[1] * sg * 0.7) * 16 * (e === p1 ? 1 : -1)];
        C.raw(`<path d="M${f(e[0])},${f(e[1])}L${f(tw[0])},${f(tw[1])}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${f(e[0])},${f(e[1])}L${f(tw[0])},${f(tw[1])}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`); } }
    for (const t of [0.3, 0.72]) { const c0 = Q(L * t, -w * 0.55), c1 = Q(L * t + 3, w * 0.55), cm = Q(L * t + 5, 0);
      C.raw(`<path d="M${f(c0[0])},${f(c0[1])}Q${f(cm[0])},${f(cm[1])} ${f(c1[0])},${f(c1[1])}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${f(c0[0])},${f(c0[1])}Q${f(cm[0])},${f(cm[1])} ${f(c1[0])},${f(c1[1])}" stroke="#a88a58" stroke-width="3.4" fill="none"/>`); } };
  const endOn = (c, rr, lit) => { const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = rr * (0.8 + rnd() * 0.35); pts.push([c[0] + Math.cos(a) * r * 1.1, c[1] + Math.sin(a) * r * 0.85]); }
    C.raw(`<path d="${K.smooth(pts, true, 0.6)}" fill="#1e140a" stroke="${INK}" stroke-width="2"/>`);
    const ends = []; for (let tries = 0; tries < 80 && ends.length < 11; tries++) { const q = [c[0] + (rnd() - 0.5) * rr * 1.8, c[1] + (rnd() - 0.5) * rr * 1.4], r0 = rr * (0.12 + rnd() * 0.2);
      if (ends.every(e => Math.hypot(e[0] - q[0], e[1] - q[1]) > e[2] + r0 - 1) && Math.hypot((q[0] - c[0]) / 1.1, (q[1] - c[1]) / 0.85) < rr * 0.85) ends.push([q[0], q[1], r0]); }
    for (const [x, y, r0] of ends) C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r0)}" ry="${f(r0 * (0.75 + rnd() * 0.3))}" fill="${lit ? '#b08a5a' : '#7a5a38'}" stroke="#2a1a0c" stroke-width="1.4"/><circle cx="${f(x + (rnd() - 0.5) * r0 * 0.4)}" cy="${f(y + (rnd() - 0.5) * r0 * 0.4)}" r="${f(r0 * 0.32)}" fill="#2a1a0c"/>`);
    C.raw(`<path d="M${f(c[0] - rr * 1.05)},${f(c[1] - rr * 0.1)}Q${f(c[0])},${f(c[1] + rr * 0.25)} ${f(c[0] + rr * 1.05)},${f(c[1] - rr * 0.1)}" stroke="#a88a58" stroke-width="3" fill="none" opacity="0.85"/>`); };
  C.raw('<g transform="translate(600,470) scale(1.3) translate(-600,-470)">');
  C.raw(`<path d="${K.smooth([[420, 474], [480, 420], [560, 370], [640, 370], [720, 420], [780, 474]], false, 0.6)}Z" fill="#1a1008" stroke="${INK}" stroke-width="2"/>`);
  // back ring, leaning in to the stake from behind it (darker)
  for (const [x0, y0, x1, y1] of [[470, 440, 584, 340], [530, 430, 592, 330], [670, 430, 608, 330], [730, 444, 614, 342]]) faggot([x0, y0], [x1, y1], 26, x0 > 600);
  // the stake: a squared timber up out of the heap, a crossbar, an iron chain and an open neck-ring hanging from it
  A.fbar(C, [[600, 392], [598, 260], [597, 150]], [24, 22, 20], { pal: A.PAL.wood, t: 7, grain: 8, dents: 3, seed: 9 });
  A.fbar(C, [[590, 182], [612, 182]], 8, { pal: A.PAL.iron, t: 3 });   // the iron staple the chain hangs from
  { let p = [606, 188]; for (let i = 0; i < 7; i++) { const q = [p[0] + 3 + Math.sin(i * 0.8) * 2, p[1] + 11]; C.raw(`<ellipse cx="${f((p[0] + q[0]) / 2)}" cy="${f((p[1] + q[1]) / 2)}" rx="${i % 2 ? 2.4 : 5}" ry="7" fill="none" stroke="${INK}" stroke-width="4.4"/><ellipse cx="${f((p[0] + q[0]) / 2)}" cy="${f((p[1] + q[1]) / 2)}" rx="${i % 2 ? 2.4 : 5}" ry="7" fill="none" stroke="#8a8e94" stroke-width="2.2"/>`); p = q; }
    C.raw(`<path d="M${f(p[0] - 16)},${f(p[1] + 16)}A16,13 0 1 1 ${f(p[0] + 14)},${f(p[1] + 20)}" stroke="${INK}" stroke-width="8" fill="none"/><path d="M${f(p[0] - 16)},${f(p[1] + 16)}A16,13 0 1 1 ${f(p[0] + 14)},${f(p[1] + 20)}" stroke="#7a7e84" stroke-width="4.5" fill="none"/><path d="M${f(p[0] - 10)},${f(p[1] + 4)}A16,13 0 0 1 ${f(p[0] + 10)},${f(p[1] + 2)}" stroke="#e8c090" stroke-width="1.6" fill="none"/>`); }
  { let p = [588, 186]; for (let i = 0; i < 5; i++) { const q = [p[0] - 4, p[1] + 11]; C.raw(`<ellipse cx="${f((p[0] + q[0]) / 2)}" cy="${f((p[1] + q[1]) / 2)}" rx="${i % 2 ? 2.4 : 5}" ry="7" fill="none" stroke="${INK}" stroke-width="4.4"/><ellipse cx="${f((p[0] + q[0]) / 2)}" cy="${f((p[1] + q[1]) / 2)}" rx="${i % 2 ? 2.4 : 5}" ry="7" fill="none" stroke="#6a6e74" stroke-width="2.2"/>`); p = q; } }
  // front ring, leaning in over the stake's foot
  for (const [x0, y0, x1, y1, w] of [[440, 474, 570, 368, 30], [500, 482, 584, 360, 30], [560, 486, 600, 356, 28], [648, 486, 614, 356, 28], [706, 482, 622, 362, 30], [764, 474, 634, 372, 30]]) faggot([x0, y0], [x1, y1], w, x0 > 600);
  // lying along the front
  faggot([420, 482], [520, 492], 26, false); faggot([680, 494], [790, 484], 26, true);
  // (end-on bundles tried: at this size their stick-end clusters still read as spotted biscuits, so none are shown)
  C.raw('</g>');
  // ---- the executioner (hooded, by the pyre) with the torch held high: the only fire
  const ex = [880, 372];
  C.raw(`<path d="${K.smooth([[ex[0] - 40, ex[1] + 110], [ex[0] - 34, ex[1] + 30], [ex[0] - 24, ex[1] - 40], [ex[0] - 18, ex[1] - 84], [ex[0] - 4, ex[1] - 108], [ex[0] + 14, ex[1] - 96], [ex[0] + 22, ex[1] - 60], [ex[0] + 32, ex[1] + 20], [ex[0] + 42, ex[1] + 110]], true, 0.6)}" fill="#0c0809" stroke="#ffa860" stroke-width="2.6" stroke-opacity="0.6"/>`);
  C.raw(`<path d="M${ex[0] + 14},${ex[1] - 62}L${ex[0] + 34},${ex[1] - 96}L${ex[0] + 38},${ex[1] - 128}" stroke="#0c0809" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  const tb = [ex[0] + 40, ex[1] - 140], tt = [ex[0] + 52, ex[1] - 206];
  A.fbar(C, [[ex[0] + 36, ex[1] - 112], tt], [8, 11], { pal: A.PAL.wood, t: 3, grain: 3, seed: 12 });
  C.raw(`<circle cx="${f(tt[0])}" cy="${f(tt[1])}" r="80" fill="#ffa040" opacity="0.28" filter="url(#soft2)"/><ellipse cx="${f(tt[0])}" cy="${f(tt[1] + 4)}" rx="9" ry="7" fill="#3a2414" stroke="${INK}" stroke-width="2"/>`);
  AL.fireO(C, [tt[0], tt[1] + 2], 30, 70, { n: 3, smoke: 0, embers: 1 });
  S.smoke(C, [[tt[0] + 2, tt[1] - 66], [tt[0] - 10, tt[1] - 110], [tt[0] - 4, tt[1] - 150]], 18, { op: 0.4 });
  void tb;
  // ---- near crowd across the foreground: varied heads, overlaps, a child on shoulders, two raised pikes
  const pike = (x, y0, y1, lean) => { A.fbar(C, [[x, y0], [x + lean, y1]], 7, { pal: { base: '#1a1410', dark: '#0a0806', lite: '#4a3a2a', edge: '#e8a060' }, t: 2 });
    C.raw(`<path d="M${f(x + lean - 7)},${f(y1 + 4)}L${f(x + lean)},${f(y1 - 34)}L${f(x + lean + 7)},${f(y1 + 4)}Z" fill="#14100e" stroke="#e8a060" stroke-opacity="0.5" stroke-width="2"/>`); };
  pike(214, 612, 300, -8); pike(1010, 612, 316, 10);
  const NEAR = [[30, 520, 2.1, 'hat'], [118, 548, 2.4, 'hood'], [196, 506, 1.8, 'bare'], [262, 530, 2.2, 'coif'], [352, 552, 2.5, 'hat'], [440, 512, 1.9, 'hood'], [512, 538, 2.2, 'bare'], [600, 556, 2.6, 'hood'], [688, 516, 2.0, 'bare'], [764, 540, 2.3, 'hat'], [846, 508, 1.8, 'coif'], [920, 548, 2.5, 'hood'], [1012, 524, 2.1, 'hat'], [1096, 552, 2.4, 'bare']];
  // the child on shoulders sits above one man (drawn before the near rank so it rises behind the others)
  { const x = 196, y = 506, k = 2.0; person(x, y - 76, 1.2, 'bare', 0.4); C.raw(`<path d="M${f(x - 24)},${f(y - 6)}L${f(x - 30)},${f(y + 30)}M${f(x + 24)},${f(y - 6)}L${f(x + 30)},${f(y + 30)}" stroke="#0c0809" stroke-width="12" stroke-linecap="round"/>`); void k; }
  for (const [x, y, k, t] of NEAR) person(x, y, k * 0.62, t, 0.5);
  return C.svg();
};
