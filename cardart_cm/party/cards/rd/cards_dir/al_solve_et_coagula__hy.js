// Solve et Coagula (al_solve_et_coagula). Remove every course from every foe; that many Fire to the target.
// Chain (redo 2; one foe, short paths): the alchemist holds his staff upright, crowned with a bronze serpent biting its
// own tail (the ouroboros: dissolve and bind) -> the courses on the foe (water blue, rot green, frost pale) are torn
// off its hood as short twisting threads drawn into the ring -> inside the ring they wind together and are bound into
// one fire -> the fire leaves the ring as a few burning gobs on a short arc and sets the foe alight at the chest, and
// it burns up from the hem.
// Stance STAFF (unchanged; 2nd of 2): full figure standing; far fist at the chest gripping the upright staff (the
// staff runs through the measured fist and the fist is drawn again over it); near arm low.
// Anchor: the floor line; the staff stands on it and runs up through the far fist; the ring sits on the staff's top;
// the foe's fire stands on its measured hem and front edge.
// Layers: floor (faded) -> glow -> the foe -> its fire (coloured roots first) -> the foe's eyes -> the alchemist ->
// the staff -> his fist over it -> the ring (the swirl inside, then the serpent).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_solve_et_coagula', { land: [640, 200] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 578;
  S.floorFade(C, floorY - 10, { col: '#4a3020', op: 0.75, band: 100 });
  // ---- the alchemist at the left with his staff (new rest)
  const scale = 0.84, base = { newRest: true, torso: 10, head: 10 }, o0 = { scale, hide: ['flask'], hand: 'hand_f' };
  const R00 = A.hero(C, base, Object.assign({ at: [330, 400] }, o0)), low = Math.max(R00.bbox('shin_n')[3], R00.bbox('shin_f')[3]);
  const o = Object.assign({ at: [330, 400 + floorY + 14 - low] }, o0), R0 = A.hero(C, base, o), shf = R0.J('upperarm_f'), pel = R0.J('pelvis');
  const bf = A.reach(C, base, 'f', [shf[0] + 86, shf[1] + 84], Object.assign({ bend: [-150, -30] }, o), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  const R = A.hero(C, bf.pose, o), ff = R.fist('f'), hb = R.bbox('hand_f');
  const sx = (hb[0] + hb[2]) / 2, fc = [sx, (hb[1] + hb[3]) / 2], foot = [fc[0] - 96, floorY + 6], sl = Math.hypot(fc[0] - foot[0], fc[1] - foot[1]), su = [(fc[0] - foot[0]) / sl, (fc[1] - foot[1]) / sl];
  // the staff leans forward through his fist, thrust toward the foe, its ring held out over the gap
  const top = [fc[0] + su[0] * 96, fc[1] + su[1] * 96], sTop = top[1], ringR = 56, ringC = [top[0] + su[0] * 58, top[1] + su[1] * 58], sAng = Math.atan2(su[1], su[0]) * 180 / Math.PI + 90;
  // ---- the target, burning, at the right
  { const gg = 'fg' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="790" cy="400" r="340"><stop offset="0" stop-color="#e08a40" stop-opacity="0.55"/><stop offset="1" stop-color="#e08a40" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="790" cy="410" rx="380" ry="300" fill="url(#${gg})"/>`); }
  P.ground(C, 790, 200, floorY + 10, 0.5);
  const F = hy.foe(C, 'stand', { at: [790, floorY + 24], h: 420 });
  // its fire: tongues rooted on the hem and up the front edge; each root still the colour of the course it was
  const COL = ['#3a7ac8', '#5aa03a', '#c8dce6'];
  const flame = (b, h, w, lean, root) => { const gid = 'sf' + C.id_(), T = (x, y, k) => [b[0] + x + lean * k, b[1] + y];
    const tg = [[-0.26 * w, 0.72 * h, -0.14 * w], [0.04 * w, h, 0.1 * w], [0.3 * w, 0.56 * h, 0.16 * w]];
    let d = `M${b[0] - w / 2},${b[1]}`;
    tg.forEach(([x, hh, c], i) => { const tip = T(x + c, -hh, hh / h), up = T(x - 0.2 * w, -hh * 0.5, hh / h * 0.5); d += ` Q${up[0].toFixed(1)},${up[1].toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)}`;
      const nn = i < 2 ? T((x + tg[i + 1][0]) / 2, -0.4 * h, 0.4) : [b[0] + w / 2, b[1]], back = T(x + c * 0.2 + 0.12 * w, -hh * 0.55, hh / h * 0.6); d += ` Q${back[0].toFixed(1)},${back[1].toFixed(1)} ${nn[0].toFixed(1)},${nn[1].toFixed(1)}`; });
    d += ` Q${b[0]},${b[1] + h * 0.12} ${b[0] - w / 2},${b[1]}Z`;
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${b[1]}" x2="0" y2="${b[1] - h}"><stop offset="0" stop-color="${root}"/><stop offset="0.3" stop-color="${root}"/><stop offset="0.5" stop-color="#e8762a"/><stop offset="0.8" stop-color="#ffb24a"/><stop offset="1" stop-color="#fff0b0"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="url(#${gid})" stroke="#3a1606" stroke-width="2.2" stroke-linejoin="round"/>`); };
  const hem = A.edgePts(F.outline).filter(q => q[1] > floorY - 10).sort((a, b) => a[0] - b[0]), x0 = hem[0][0], x1 = hem[hem.length - 1][0];
  A.fireO(C, [(x0 + x1) / 2, floorY + 10], (x1 - x0) * 0.9, 130, { n: 4, smoke: 0.1, embers: 3 });
//   for (const [dy, k] of [[230, 0]]) { const fp = A.frontAt(F, F.head[1] + dy).p; A.fireO(C, [fp[0] + 26, fp[1] + 20], 54, 110, { n: 3, smoke: 0, embers: 2 }); }
  // ---- solve: the foe's courses drawn off its hood (water blue, rot green, frost pale): each a few thin strands of
  // its own colour twisting round each other, torn off the crown in a fan and drawn together where they enter the ring
  const COURSES = [{ body: '#3a7ac8', core: '#cfe6ff', shade: '#102a5a' }, { body: '#5aa03a', core: '#d6f0a0', shade: '#1e3a10' }, { body: '#c8dce6', core: '#ffffff', shade: '#5a7888' }];
  const crown = A.edgePts(F.outline).reduce((m, q) => (q[1] < m[1] ? q : m)), ringIn = [ringC[0] + ringR * 0.55, ringC[1] + 6];
  // each course torn off the hood as a short wisp of its own material, drawn up into the ring:
  // water as a twisting rope that breaks into beads, rot as a green fume that rolls and thins, frost as a stream of
  // small ice crystals shed off a rime crust
  // the wisps leave the top of the hood, rise in a short arc and come down into the top of the ring (the fire leaves
  // the ring's lower side, so the two never cross)
  const pathFrom = (i, lift) => A.arc([crown[0] - 30 + i * 26, crown[1] + 22 + Math.abs(i - 1) * 8], [ringC[0] + 10 - i * 14, ringC[1] - 6], lift, 9);
  A.onFoe(C, F, () => { C.raw(`<ellipse cx="${crown[0] - 30}" cy="${crown[1] + 30}" rx="24" ry="16" fill="#3a7ac8" opacity="0.55" filter="${A.blurF(C, 5)}"/><ellipse cx="${crown[0]}" cy="${crown[1] + 24}" rx="24" ry="16" fill="#5aa03a" opacity="0.55" filter="${A.blurF(C, 5)}"/><ellipse cx="${crown[0] + 24}" cy="${crown[1] + 32}" rx="24" ry="16" fill="#c8e4f0" opacity="0.5" filter="${A.blurF(C, 5)}"/>`); });
  // each course pulled off the hood as one gob of its own stuff (water, green rot, a shard of frost) flying into the
  // ring, its streak trailing back to the stain it was torn from
  const CC = [{ body: '#4a8ad0', core: '#e4f2ff', shade: '#123060' }, { body: '#6aac3a', core: '#e6fab8', shade: '#1e3a10' }, { body: '#d8eef6', core: '#ffffff', shade: '#6a8ea0' }];
  CC.forEach((col, i) => { const fp = pathFrom(i, 110 + i * 16), n = fp.length, t = [0.36, 0.56, 0.76][i], k = Math.round(t * (n - 1)), head = fp[k], prev = fp[k - 1], dir = [head[0] - prev[0], head[1] - prev[1]], dl = Math.hypot(dir[0], dir[1]), u = [dir[0] / dl, dir[1] / dl];
    { const sid = 'st' + C.id_(), tail = fp.slice(0, k + 1); C.def(`<linearGradient id="${sid}" gradientUnits="userSpaceOnUse" x1="${tail[0][0]}" y1="${tail[0][1]}" x2="${head[0]}" y2="${head[1]}"><stop offset="0" stop-color="${col.body}" stop-opacity="0.45"/><stop offset="0.6" stop-color="${col.body}" stop-opacity="0.75"/><stop offset="1" stop-color="${col.body}" stop-opacity="1"/></linearGradient>`);
      C.raw(`<path d="${smooth(tail, false, 0.6)}" fill="none" stroke="url(#${sid})" stroke-width="18" stroke-linecap="round" filter="${A.blurF(C, 3)}"/>`); }
    require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', 'gob ' + i + ' ' + head.map(Math.round) + ' ring ' + ringC.map(Math.round) + ' crown ' + crown.map(Math.round) + '\n');
    if (i < 2) A.bead(C, head, 22, u, col);
    else A.inImg(C, [0, 0], head, Math.atan2(u[1], u[0]) * 180 / Math.PI, 2.2, C2 => { C2.cel(poly([[-16, -6], [6, -11], [18, 0], [4, 10], [-14, 6]]), '#d8eef6', { w: 2.2, hatch: 0, rough: false }); C2.raw(`<path d="M-10,0L14,-1" stroke="#7aa0b4" stroke-width="2"/><path d="M-8,-4L8,-8" stroke="#fff" stroke-width="2"/>`); }); });
  A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `solve ff ${ff.map(Math.round)} hb ${hb.map(Math.round)} bf ${bf.d.toFixed(1)}\n`);
  // ---- the alchemist, the staff through his fist
  P.ground(C, pel[0] + 10, 200, floorY + 10, 0.55);
  R.put();
  A.tube(C, [foot, fc, top], 12, 11, { col: '#6a4a2a', dark: '#1e120a', lite: '#b08a5a', spec: '#f0d8b0', lx: -1, cap: 'butt' });
  C.raw(`<path d="M${foot[0] - 9},${floorY - 4}h18v10h-18z" fill="#4a4a4e" stroke="${INK}" stroke-width="2.6"/>`);   // an iron shoe on its foot
  // the fist's shadow on the staff just above and below the grip, so the hand reads as closed round it
  false && C.raw(`<rect x="${sx - 6}" y="${hb[1] - 6}" width="12" height="8" fill="#120a04" opacity="0.55" filter="url(#soft)"/><rect x="${sx - 6}" y="${hb[3] - 2}" width="12" height="9" fill="#120a04" opacity="0.6" filter="url(#soft)"/>`);
  R.over(['hand_f']);
  // ---- the ring: a bronze serpent coiled into a circle, its jaws on its own tail
  { const N = 64, gapA = 2.25, body = []; for (let i = 0; i <= N; i++) { const a = gapA + 0.32 + (Math.PI * 2 - 0.5) * i / N; body.push([ringC[0] + ringR * Math.cos(a), ringC[1] + ringR * Math.sin(a)]); }
    // the staff's head: a socket of iron the ring stands in
    C.raw(`<path transform="rotate(${sAng.toFixed(2)} ${top[0].toFixed(1)} ${top[1].toFixed(1)})" d="M${top[0] - 12},${top[1] + 6}L${top[0] - 8},${top[1] - 8}L${top[0] + 8},${top[1] - 8}L${top[0] + 12},${top[1] + 6}Z" fill="#4a4a4e" stroke="${INK}" stroke-width="2.6"/>`);
    // the bound stuff swirling in the ring: the three colours twisting into one fire-coloured knot
    for (const [k, c] of [[0, '#3a7ac8'], [1, '#5aa03a'], [2, '#c8dce6']]) { const pts = []; for (let i = 0; i <= 14; i++) { const a = k * 2.1 + i * 0.32, rr = (ringR - 22) * (1 - i / 16); pts.push([ringC[0] + rr * Math.cos(a), ringC[1] + rr * Math.sin(a)]); }
      C.raw(`<path d="${smooth(pts, false, 0.6)}" fill="none" stroke="${c}" stroke-width="${f(8 - k)}" stroke-linecap="round"/>`); }
    C.glow(ringC[0], ringC[1], 46, '#ffb050', 0.9);
    A.fireO(C, [ringC[0], ringC[1] + 16], 34, 44, { n: 2, smoke: 0, embers: 0 });
    A.tube(C, body, 18, 9, { col: '#8a7a3a', dark: '#2a220a', lite: '#d8c27a', spec: '#fff0c0', lx: -1, cap: 'round' });
    // scales: little crescent marks along the back, following the coil
    for (let i = 2; i < N - 4; i += 3) { const p0 = body[i], p1 = body[i + 1], a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), w = 8 - 4 * i / N;
      C.raw(`<path d="M${f(p0[0] - Math.sin(a) * w * 0.6)},${f(p0[1] + Math.cos(a) * w * 0.6)}q${f(Math.cos(a) * 5)},${f(Math.sin(a) * 5)} ${f(Math.sin(a) * w * 1.2)},${f(-Math.cos(a) * w * 1.2)}" stroke="#3a300e" stroke-width="1.4" fill="none"/>`); }
    // the head: a wedge with an eye, its open jaws closed on the tail's tip
    const hp = body[0], a0 = gapA + 0.32, ta = a0 - Math.PI / 2, hc = [hp[0] + Math.cos(ta) * 14, hp[1] + Math.sin(ta) * 14];
    const tip = body[body.length - 1];
    C.raw(`<path d="${smooth([[hp[0] - Math.cos(a0) * 11, hp[1] - Math.sin(a0) * 11], [hc[0] - Math.cos(a0) * 13, hc[1] - Math.sin(a0) * 13], [tip[0] + Math.cos(ta) * 4, tip[1] + Math.sin(ta) * 4], [hc[0] + Math.cos(a0) * 13, hc[1] + Math.sin(a0) * 13], [hp[0] + Math.cos(a0) * 11, hp[1] + Math.sin(a0) * 11]], true, 0.6)}" fill="#8a7a3a" stroke="${INK}" stroke-width="2.8"/>`);
    C.raw(`<circle cx="${f(hc[0] + Math.cos(a0) * 5)}" cy="${f(hc[1] + Math.sin(a0) * 5)}" r="3.2" fill="#1a0a00"/><circle cx="${f(hc[0] + Math.cos(a0) * 5 - 1)}" cy="${f(hc[1] + Math.sin(a0) * 5 - 1)}" r="1" fill="#fff"/>`); }
  // ---- coagula: the bound fire leaves the ring as a few burning gobs flung on a short arc to the foe's chest
  { const st = [ringC[0] + ringR * 0.55, ringC[1] + ringR * 0.5], hit = A.frontAt(F, F.head[1] + 140).p, dv = [hit[0] - st[0], hit[1] - st[1]], L = Math.hypot(dv[0], dv[1]);
    const rotA = Math.atan2(dv[1], dv[0]) * 180 / Math.PI + 90;   // the fire's local "up" turned to point at the foe
    C.raw(`<g transform="rotate(${rotA.toFixed(2)} ${st[0].toFixed(1)} ${st[1].toFixed(1)})">`);
    A.fireO(C, [st[0], st[1] + 10], 46, L + 30, { n: 3, smoke: 0, embers: 0 });
    C.raw('</g>');
    A.fireO(C, [hit[0] + 26, hit[1] + 22], 70, 96, { n: 3, smoke: 0, embers: 3 });
    A.foeEyes(C, F); }
  return C.svg();
};
