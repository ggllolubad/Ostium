'use strict';
// Last Ditch (exhaust set). Chain: the ground is ash, what is left of everything he has burnt -> he has cut his last
// ditch through it and stands down in it, mace shouldered: he is not going anywhere -> on the bank he threw up toward
// them he has planted stakes, their points hardened in the fire (char, a broken ember line), raked out -> at the eyes
// that have all turned on him (Taunt; Thorns that grow with the exhausted pile).
// Anchor: the ditch's profile (one line: bank, cut face, floor, cut face, bank). He stands on its floor line, each
// stake is rooted under a point of the bank's own crest line, the ditch's back wall hangs from its two rims.
// Layers: eyes -> the ditch's back wall, seen between its cut faces -> the stakes -> him -> the ash ground itself,
// drawn last, so the stakes' roots are in the bank and his boots are in the floor.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_last_ditch', { land: [440, 260] }); P.inkDefs(C); const r = C.r, D = S.D;
  K.eyes(C, [[1004, 196, 1.2, 0.95], [1078, 330, 1.3, 1], [930, 92, 0.85, 0.8], [1090, 84, 0.7, 0.6]]);
  // the profile, left to right: the bank behind him, its cut face, the floor, the cut face before him, the bank he
  // threw up toward the foe, falling away to the right
  const yF = 584, rimL = [256, 378], footL = [290, yF - 2], footR = [580, yF - 2], rimR = [616, 366];
  // (a cut in loose ash and earth does not stand clean: the face is ragged, with small ledges where lumps have come away)
  const face = (a, b) => [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].map((t, i) => { const p = X.lerp(a, b, t), sg = b[1] > a[1] ? 1 : -1; return [p[0] + sg * (i % 2 ? 7 : -5) * (0.5 + r()) , p[1] + (r() - 0.5) * 6]; });
  const prof = [...X.lumpRun(C, [-40, 452], [214, 368], 9, 11), [232, 366], [246, 369], rimL, [263, 390], ...face(rimL, footL), [footL[0] + 2, yF - 30], [footL[0] + 14, yF - 15], [footL[0] + 34, yF - 3],
    ...X.lumpRun(C, [332, yF + 4], [540, yF + 4], 7, 3), [footR[0] - 30, yF - 3], [footR[0] - 12, yF - 14], [footR[0] - 2, yF - 30], ...face(footR, rimR), [610, 380], rimR, [626, 357], [640, 352],
    ...X.lumpRun(C, [660, 350], [1160, 500], 14, 12)];
  // the back wall of the ditch between the two cut faces: dark, in the banks' shadow, the spade's cuts and the layers
  // of ash showing in it; along its top the far rim, a strip of the ash ground beyond
  const wall = [[rimL[0] - 6, rimL[1] - 4], [rimR[0] + 6, rimR[1] - 4], [footR[0] + 8, yF + 12], [footL[0] - 8, yF + 12]];
  const wid = 'bw' + C.id_(); C.def(`<clipPath id="${wid}"><path d="${D(wall, true)}"/></clipPath>`);
  let st = `<path d="${D(wall, true)}" fill="#403e40"/>`;
  for (const [dy, op, w] of [[26, 0.55, 2.4], [58, 0.42, 2], [96, 0.3, 2], [132, 0.2, 1.8]]) { const pts = []; for (let x = rimL[0] - 10; x <= rimR[0] + 12; x += 38) pts.push([x, rimL[1] + dy - (x - rimL[0]) * 0.03 + (r() - 0.5) * 6]); st += `<path d="${D(CK.catmull(pts, 4))}" fill="none" stroke="#7c7e84" stroke-width="${w}" opacity="${op}"/>`; }
  for (let x = rimL[0] + 30; x < rimR[0] - 16; x += 44 + r() * 40) st += `<path d="M${f(x)},${f(rimL[1] + 12 + r() * 20)}l${f(-5 + r() * 10)},${f(34 + r() * 44)}" stroke="#0e0a08" stroke-width="2.6" opacity="0.6" fill="none" stroke-linecap="round"/>`;
  st += `<path d="${D([[rimL[0] - 6, rimL[1] + 40], [rimR[0] + 6, rimR[1] + 40], [footR[0] + 8, yF + 12], [footL[0] - 8, yF + 12]], true)}" fill="#0c0806" opacity="0.22"/>`;
  C.raw(`<g clip-path="url(#${wid})">${st}</g>`);
  const far = X.lumpRun(C, [rimL[0] - 8, rimL[1] - 6], [rimR[0] + 8, rimR[1] - 6], 9, 7);
  C.raw(`<path d="${D(far.concat(far.slice().reverse().map(p => [p[0], p[1] + 13])), true)}" fill="${X.ASH}" stroke="#1a1410" stroke-width="2.2" stroke-linejoin="round"/><path d="${D(far.slice(1, -1).map(p => [p[0], p[1] + 3]))}" fill="none" stroke="${X.ASH_L}" stroke-width="1.8" opacity="0.8"/><path d="${D(far.map(p => [p[0], p[1] + 10]))}" fill="none" stroke="${X.ASH_D}" stroke-width="5" opacity="0.7"/>`);
  // the stakes: each rooted well under a point of the bank's own crest line, raked out toward the eyes
  const iR = prof.findIndex(p => p === rimR), crest = prof.slice(iR + 1), rootAt = u => { const p = crest[Math.round(u * (crest.length - 1))]; return [p[0] - 14, p[1] + 34]; };
  for (const [u, an, L, hw] of [[0.04, -60, 196, 10.5], [0.1, -46, 252, 12.5], [0.2, -35, 214, 11], [0.32, -24, 270, 13], [0.45, -13, 220, 11.5]]) { const p = rootAt(u), a = an * Math.PI / 180;
    X.timber(C, p, [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], hw, { point: true, char: [0.6 + r() * 0.08, 1], rough: 1 }); }
  // him, down in it, boots on the floor line
  const pose = { torso: 2, head: -2, upperarm_n: -16, forearm_n: -58, hand_n: 0, mace: -20, thigh_n: 6, shin_n: -2, thigh_f: -6 };
  const o = { at: [0, 0], scale: 0.8, rot: 0, hide: ['door', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const R0 = X.fig(C, 'bulwark', pose, o), sole = Math.max(R0.bbox('foot_n')[3], R0.bbox('foot_f')[3]), midx = (R0.bbox('foot_n')[0] + R0.bbox('foot_f')[2]) / 2;
  o.at = [(footL[0] + footR[0]) / 2 - 8 - midx, yF + 12 - sole];
  const R = X.fig(C, 'bulwark', pose, o); R.draw();
  // the ash ground, over the stakes' roots and his soles
  X.ashGround(C, prof, { live: 5, shade: 34, clinker: 22, liveIn: [640, 1000], ridges: 3 });
  // the cut faces: dug ash over earth, not masonry. Each face is a band lying behind its ragged edge: pale loose ash at
  // the top, wavy layers through it, a darker damp band of earth low down, clinker lumps bedded in it; the rim above
  // it crumbling (lumps breaking away and hanging over), fallen crumbs heaped at its foot
  for (const [a, b, sg] of [[rimL, footL, -1], [rimR, footR, 1]]) { const band = [[a[0] - sg * 10, a[1] - 6], [b[0] - sg * 12, b[1] + 6], [b[0] + sg * 70, b[1] + 16], [a[0] + sg * 70, a[1] + 10]], bid = 'cf' + C.id_(), gid = 'cg' + C.id_(), mg = 'cm' + C.id_(), mx = (a[0] + b[0]) / 2;
    // (the band dies away into the bank behind it: no outer edge, or it reads as a squared block)
    C.def(`<linearGradient id="${mg}" gradientUnits="userSpaceOnUse" x1="${f(mx - sg * 6)}" y1="0" x2="${f(mx + sg * 50)}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="0.45" stop-color="#bbb"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${bid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="700"><path d="${D([[a[0] - sg * 14, a[1] - 6], [b[0] - sg * 14, b[1] + 8], [b[0] + sg * 70, b[1] + 16], [a[0] + sg * 70, a[1] + 10]], true)}" fill="url(#${mg})"/></mask><linearGradient id="${gid}" x1="0" y1="${f(a[1])}" x2="0" y2="${f(b[1])}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#55565a" stop-opacity="0.5"/><stop offset="0.5" stop-color="#3c3a3a" stop-opacity="0.7"/><stop offset="0.62" stop-color="#2c231c" stop-opacity="0.86"/><stop offset="1" stop-color="#1c140e" stop-opacity="0.92"/></linearGradient>`);
    let s2 = `<path d="${D(band, true)}" fill="url(#${gid})"/>`;
    // layers: wavy, broken, following the face down its slope
    for (const [t, op, w, col] of [[0.16, 0.5, 1.8, '#9a9da2'], [0.3, 0.4, 1.6, '#8a8d92'], [0.44, 0.45, 2, '#1a1410'], [0.6, 0.6, 2.6, '#120c08'], [0.76, 0.45, 1.8, '#4a3a2c'], [0.9, 0.4, 1.6, '#4a3a2c']]) { const p = X.lerp(a, b, t), pts = []; for (let k = -1; k <= 5; k++) pts.push([p[0] + sg * k * 10, p[1] + k * 1.5 + (r() - 0.5) * 6]); s2 += `<path d="${D(CK.catmull(pts, 4))}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}" stroke-dasharray="${f(10 + r() * 14)} ${f(3 + r() * 6)}" stroke-linecap="round"/>`; }
    // clinker and stones bedded in the face
    for (const t of [0.2, 0.38, 0.55, 0.7, 0.86]) { const p = X.lerp(a, b, t + (r() - 0.5) * 0.06), q = [p[0] + sg * (10 + r() * 16), p[1] + (r() - 0.5) * 8], z = 3 + r() * 3.6; s2 += `<path d="${D(CK.blob(r, q, z, 6, 0.5, 0.8), true)}" fill="${t > 0.6 ? '#4e463e' : '#77726a'}" stroke="#120c08" stroke-width="1.3"/><path d="M${f(q[0] - z * 0.5)},${f(q[1] - z * 0.4)}l${f(z * 0.7)},${f(-z * 0.2)}" stroke="#b4b8be" stroke-width="1.1" opacity="0.7"/>`; }
    C.raw(`<g mask="url(#${bid})">${s2}</g>`);
    // the rim: lumps of the bank breaking off over the edge, one hanging, crumbs on their way down
    for (const [dx, dy, z] of [[-sg * 6, -2, 6.5], [sg * 5, 5, 5], [sg * 2, 16, 3.6], [-sg * 2, 30, 2.6], [sg * 6, 52, 2.2]]) C.raw(`<path d="${D(CK.blob(r, [a[0] + dx, a[1] + dy], z, 7, 0.55, 0.85), true)}" fill="${z > 4 ? X.ASH : '#6c6e74'}" stroke="#1a1410" stroke-width="1.4"/>`);
    // the foot: a small heap of what has fallen, pale crumbs on the darker floor
    for (let k = 0; k < 7; k++) C.raw(`<path d="${D(CK.blob(r, [b[0] - sg * (2 + k * 6 + r() * 5), b[1] - 2 - r() * (16 - k * 2)], 2.4 + r() * 3.4, 6, 0.5, 0.8), true)}" fill="${k % 3 ? '#8a8d92' : '#5a5c62'}" stroke="#1a1410" stroke-width="1.1"/>`); }
  C._R = R; return C.svg();
};
