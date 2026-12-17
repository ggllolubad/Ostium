'use strict';
// Solve et Coagula (al_solve_et_coagula). Remove every course from every foe; that many Fire to the target.
// Chain: the alchemist plants his staff, crowned with a bronze serpent biting its own tail (the ouroboros: dissolve
// and bind) -> from all three foes the courses they carry are drawn off their hoods as streams (water blue, rot
// green, frost pale) -> the streams pour into the serpent's ring and are bound into one -> it leaves the ring as a
// single twisted rope of fire that strikes the nearest foe. One idea: many courses in, one fire out.
// Stance STAFF (2nd and last): full figure standing; far fist at the chest on the upright staff planted beside him;
// near arm low.
// Anchor: the floor line (598); the staff stands on it and runs up through the far fist (solved to a point before his
// chest); the ring is set on the staff's measured top; every stream starts on a foe's measured hood crown and ends
// in the ring's measured centre; the fire starts in the ring and ends on the target foe's measured chest.
// Layers: floor glow -> the foes -> the streams leaving their hoods (behind the ring) -> the alchemist -> the staff
// through his fist, his fist again -> the ring (its far half, the streams' ends, its near half over them) -> the
// rope of fire from the ring to the target -> its burst on the target, the target's eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_solve_et_coagula', { land: [560, 200] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- the alchemist at the left with his staff
  const scale = 0.94, base = { torso: -2, head: 4 }, o0 = { scale, hide: ['flask'], hand: 'hand_f' };
  const R00 = A.hero(C, base, Object.assign({ at: [230, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 8;
  const o = Object.assign({ at: [230, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), shf = R0.J('upperarm_f'), pel = R0.J('pelvis');
  const bf = A.reach(C, base, 'f', [shf[0] + 92, shf[1] + 78], Object.assign({ bend: [-150, -30] }, o), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  const bn = A.reach(C, bf.pose, 'n', [pel[0] + 14, pel[1] + 36], Object.assign({ bend: [-60, 0] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, bn.pose, o), ff = R.fist('f');
  const sx = ff[0] + 2, sTop = 150, ringC = [sx, sTop - 58], ringR = 54;
  // ---- the foes at the right
  const foes = [[690, 330, 'stand'], [870, 360, 'stand'], [1030, 330, 'cower']];
  { const gg = 'fg' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="760" cy="420" r="380"><stop offset="0" stop-color="#e08a40" stop-opacity="0.5"/><stop offset="1" stop-color="#e08a40" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="760" cy="430" rx="420" ry="300" fill="url(#${gg})"/>`); }
  const FS = foes.map(([x, h, pose]) => { P.ground(C, x, 160, floorY + 4, 0.45); return hy.foe(C, pose, { at: [x, floorY + 10], h }); });
  const tgt = FS[0];
  require('fs').appendFileSync(dbg, `solve ff ${ff.map(Math.round)} bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} heads ${FS.map(F => F.head.map(Math.round).join(',')).join(' ')}\n`);
  // ---- the courses drawn off the hoods: each a stream of its own stuff, leaving the crown and arcing to the ring
  const COURSES = [{ body: '#3a7ac8', core: '#cfe6ff', shade: '#102a5a' }, { body: '#5aa03a', core: '#d6f0a0', shade: '#1e3a10' }, { body: '#c8dce6', core: '#ffffff', shade: '#5a7888' }];
  const order = [1, 2, 0];   // far foes first (drawn behind), the target's own last
  for (const i of order) { const F = FS[i], top = [F.head[0] + 4, F.head[1] - 40], col = COURSES[i];
    // the course lying on the hood (a glaze of its stuff over the crown), lifting off in a haze
    A.onFoe(C, F, () => C.raw(`<ellipse cx="${f(top[0])}" cy="${f(top[1] + 4)}" rx="64" ry="34" fill="${col.body}" opacity="0.55" filter="${A.blurF(C, 6)}"/>`));
    C.raw(`<ellipse cx="${f(top[0])}" cy="${f(top[1] - 14)}" rx="46" ry="26" fill="${col.body}" opacity="0.35" filter="${A.blurF(C, 10)}"/>`);
    const pts = A.arc([top[0], top[1] - 18], [ringC[0] + 10, ringC[1] + 8 * (i - 1)], 70 + i * 30, 8);
    // a soft glow of the course along its way, then the stuff itself as a few thin strands twisting round each other,
    // fanned where they tear off the crown, drawn together where they enter the ring (no solid body: never a hose)
    C.raw(`<path d="${smooth(pts, false, 0.6)}" fill="none" stroke="${col.body}" stroke-width="26" stroke-linecap="round" opacity="0.22" filter="${A.blurF(C, 9)}"/>`);
    const Pp = []; for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < 6; j++) { const t = j / 6; Pp.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t]); } Pp.push(pts[pts.length - 1]);
    for (let sN = 0; sN < 4; sN++) { const ph = sN * 1.6 + i, line = Pp.map((q, j) => { const t = j / (Pp.length - 1), a0 = j > 0 ? Pp[j - 1] : Pp[0], b0 = Pp[Math.min(Pp.length - 1, j + 1)], dx = b0[0] - a0[0], dy = b0[1] - a0[1], l = Math.hypot(dx, dy) || 1, amp = 22 * (1 - t) * (1 - t) + 4;
        const off = amp * Math.sin(t * 9 + ph); return [q[0] - dy / l * off, q[1] + dx / l * off]; });
      const w = 5 - sN * 0.8;
      C.raw(`<path d="${smooth(line, false, 0.5)}" fill="none" stroke="${col.shade}" stroke-width="${f(w + 2.4)}" stroke-linecap="round" opacity="0.55"/><path d="${smooth(line, false, 0.5)}" fill="none" stroke="${sN % 2 ? col.body : col.core}" stroke-width="${f(w)}" stroke-linecap="round" opacity="0.9"/>`); }
    for (let k = 0; k < 4; k++) { const q = Pp[Math.round((0.1 + k * 0.18) * (Pp.length - 1))]; A.bead(C, [q[0] + (r() - 0.5) * 40, q[1] + 12 + r() * 14], 2.6 + r() * 2, [0, 1], col); } }
  FS.forEach(F => A.foeEyes(C, F));
  // ---- the alchemist, the staff through his fist
  P.ground(C, pel[0] + 10, 200, floorY + 4, 0.55);
  R.put();
  A.tube(C, [[sx, floorY + 2], [sx + 1, (floorY + sTop) / 2], [sx, sTop]], 15, 13, { col: '#6a4a2a', dark: '#1e120a', lite: '#b08a5a', spec: '#f0d8b0', lx: -1, cap: 'butt' });
  C.raw(`<path d="M${sx - 9},${floorY - 6}h18v10h-18z" fill="#4a4a4e" stroke="${INK}" stroke-width="2.6"/>`);   // an iron shoe on its foot
  R.over(['hand_f']);
  // ---- the ring: a bronze serpent coiled into a circle, its jaws on its own tail
  { const N = 64, gapA = -0.55, body = []; for (let i = 0; i <= N; i++) { const a = gapA + 0.32 + (Math.PI * 2 - 0.5) * i / N; body.push([ringC[0] + ringR * Math.cos(a), ringC[1] + ringR * Math.sin(a)]); }
    // the staff's head: a socket of iron the ring stands in
    C.raw(`<path d="M${sx - 12},${sTop + 6}L${sx - 8},${sTop - 8}L${sx + 8},${sTop - 8}L${sx + 12},${sTop + 6}Z" fill="#4a4a4e" stroke="${INK}" stroke-width="2.6"/>`);
    // the bound stuff swirling in the ring: the three colours twisting into one fire-coloured knot
    for (const [k, c] of [[0, '#3a7ac8'], [1, '#5aa03a'], [2, '#c8dce6']]) { const pts = []; for (let i = 0; i <= 14; i++) { const a = k * 2.1 + i * 0.32, rr = (ringR - 22) * (1 - i / 16); pts.push([ringC[0] + rr * Math.cos(a), ringC[1] + rr * Math.sin(a)]); }
      C.raw(`<path d="${smooth(pts, false, 0.6)}" fill="none" stroke="${c}" stroke-width="${f(8 - k)}" stroke-linecap="round"/>`); }
    C.glow(ringC[0], ringC[1], 46, '#ffb050', 0.9);
    C.raw(`<circle cx="${ringC[0]}" cy="${ringC[1]}" r="7" fill="#fff0c0"/>`);
    A.tube(C, body, 18, 9, { col: '#8a7a3a', dark: '#2a220a', lite: '#d8c27a', spec: '#fff0c0', lx: -1, cap: 'round' });
    // scales: little crescent marks along the back, following the coil
    for (let i = 2; i < N - 4; i += 3) { const p0 = body[i], p1 = body[i + 1], a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), w = 8 - 4 * i / N;
      C.raw(`<path d="M${f(p0[0] - Math.sin(a) * w * 0.6)},${f(p0[1] + Math.cos(a) * w * 0.6)}q${f(Math.cos(a) * 5)},${f(Math.sin(a) * 5)} ${f(Math.sin(a) * w * 1.2)},${f(-Math.cos(a) * w * 1.2)}" stroke="#3a300e" stroke-width="1.4" fill="none"/>`); }
    // the head: a wedge with an eye, its open jaws closed on the tail's tip
    const hp = body[0], a0 = gapA + 0.32, ta = a0 - Math.PI / 2, hc = [hp[0] + Math.cos(ta) * 14, hp[1] + Math.sin(ta) * 14];
    const tip = body[body.length - 1];
    C.raw(`<path d="${smooth([[hp[0] - Math.cos(a0) * 11, hp[1] - Math.sin(a0) * 11], [hc[0] - Math.cos(a0) * 13, hc[1] - Math.sin(a0) * 13], [tip[0] + Math.cos(ta) * 4, tip[1] + Math.sin(ta) * 4], [hc[0] + Math.cos(a0) * 13, hc[1] + Math.sin(a0) * 13], [hp[0] + Math.cos(a0) * 11, hp[1] + Math.sin(a0) * 11]], true, 0.6)}" fill="#8a7a3a" stroke="${INK}" stroke-width="2.8"/>`);
    C.raw(`<circle cx="${f(hc[0] + Math.cos(a0) * 5)}" cy="${f(hc[1] + Math.sin(a0) * 5)}" r="3.2" fill="#1a0a00"/><circle cx="${f(hc[0] + Math.cos(a0) * 5 - 1)}" cy="${f(hc[1] + Math.sin(a0) * 5 - 1)}" r="1" fill="#fff"/>`); }
  // ---- the one fire: from the ring, a twisted rope of flame down onto the target's chest
  { const end = [tgt.head[0] - 6, tgt.head[1] + 110], start = [ringC[0] + ringR - 4, ringC[1] + 10];
    const pts = A.arc(start, end, 40, 9);
    C.raw(`<path d="${smooth(pts, false, 0.6)}" fill="none" stroke="#ff9a3a" stroke-width="44" stroke-linecap="round" opacity="0.3" filter="${A.blurF(C, 10)}"/>`);
    A.ribbon(C, pts, 5, 10, { body: '#f8a040', core: '#fff4c8', shade: '#a04010' });
    // the fire rolls along it, growing as it goes: tongues of flame leaning back along its path
    for (let k = 1; k < pts.length - 1; k++) { const q = pts[k], t = k / (pts.length - 1); A.fireO(C, [q[0], q[1] + 8], 26 + 40 * t, 30 + 40 * t); }
    A.fireO(C, [end[0] + 4, end[1] + 30], 96, 70);
    for (let k = 0; k < 5; k++) S.ember(C, [end[0] - 50 + r() * 110, end[1] + 10 + r() * 50], 3 + r() * 3); }
  A.foeEyes(C, tgt);
  return C.svg();
};
