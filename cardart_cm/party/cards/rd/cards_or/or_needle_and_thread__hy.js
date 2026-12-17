'use strict';
// Needlework (or_needle_and_thread, Fatebinder). Chain: the Duelist sits at a board table and lays his sword arm flat
// along it, still -> the Fatebinder, standing over the table, bends to his sleeve and sews -> a line of red running
// stitches runs along the sleeve, the needle low in her fist just above the last of them, the slack thread drawn up from
// the cloth in a soft arc to the needle's eye -> the line on his sleeve is his fate, sewn to him (Focus and Block).
// Anchor: the Duelist's near forearm (rig, solved level along the table, measured): the table's top is placed so its
// surface passes under the forearm's lowest drawn points (the arm lies ON it, with a contact shadow); the stitch line
// follows the sleeve's drawn upper edge (slices across the upper arm and forearm, resampled by length); she stands at a
// fixed place clear of him and her lean is searched with her near fist (O.reach) to a point 22 px past and 72 px above
// the last stitch; the needle runs through the fist along the rig's grip axis, point down, and the thread is a cubic
// from the last stitch bowing round the right of the fist (its measured box) into the eye.
// Layers: floor -> the Fatebinder (near arm left for later) -> the Duelist, mirrored (near arm left for later) -> the
// table (hides both from the waist down) -> his near arm on it, its shadow first -> the stitches -> the needle -> the
// thread from the last stitch up to the eye -> her near arm and fist over the needle's middle.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_needle_and_thread', C = hy.card(id, { land: [560, 200] }); P.inkDefs(C);
  O.flags(C, 380, { vp: [560, -300], lp: [560, 470], lr: 560, col: '#5c5652', lop: 0.45 });
  const RED = { col: '#b0261c', dark: '#4e0a0a', lite: '#f09080' };
  // ---- the Duelist, seated at the right behind the table, mirrored (facing her), head bowed to his arm
  const od = { cls: 'duelist', at: [870, 600], scale: 1.4, mirror: true, hide: ['dagger', 'rapier', 'upperarm_f', 'forearm_f', 'hand_f', 'thigh_n', 'shin_n', 'foot_n', 'thigh_f', 'shin_f', 'foot_f'] }, dBase = { torso: 6, head: 16 };
  const D0 = O.hero(C, dBase, od), sh = D0.J('upperarm_n');
  const level = (R) => { const a = R.J('forearm_n'), b = R.J('hand_n'); return Math.abs(b[1] - a[1]) * 2; };
  const rd = O.reach(C, dBase, 'n', [sh[0] - 270, sh[1] + 120], od, { score: level }), dPose = Object.assign({}, dBase, rd.pose);
  // seat him so the resting forearm lies at y 512 (the table's near edge then falls near the frame's foot)
  const lowOf = Rq => Math.max(...Rq.pts('forearm_n').map(q => q[1]));
  od.at = [od.at[0], od.at[1] + 512 - lowOf(O.hero(C, dPose, od))]; const Dr = O.hero(C, dPose, od);
  // the sleeve, measured: for a bone between joints j0 -> j1, slices across its axis give its drawn upper edge (the side
  // facing up, toward her) and its lowest points (where the forearm rests on the boards)
  const limb = (bone, j0, j1) => { const e = Dr.J(j0), w = Dr.J(j1), L = Math.hypot(w[0] - e[0], w[1] - e[1]), ax = O.norm([w[0] - e[0], w[1] - e[1]]);
    let nUp = [ax[1], -ax[0]]; if (nUp[1] > 0) nUp = [-nUp[0], -nUp[1]]; const fp = Dr.pts(bone);
    const ext = (t, s) => { const c = [e[0] + ax[0] * L * t, e[1] + ax[1] * L * t], q = fp.filter(q => Math.abs((q[0] - c[0]) * ax[0] + (q[1] - c[1]) * ax[1]) < 9); if (!q.length) return c;
      return q.reduce((b, p) => s * ((p[0] - c[0]) * nUp[0] + (p[1] - c[1]) * nUp[1]) > s * ((b[0] - c[0]) * nUp[0] + (b[1] - c[1]) * nUp[1]) ? p : b, q[0]); };
    return { ext, top: (t, k = 8) => { const p = ext(t, 1); return [p[0] - nUp[0] * k, p[1] - nUp[1] * k]; } }; };
  const FA = limb('forearm_n', 'forearm_n', 'hand_n'), UA = limb('upperarm_n', 'upperarm_n', 'forearm_n');
  const hb = Dr.bbox('hand_n'), rest = Math.max(...[0.2, 0.4, 0.6, 0.8].map(t => FA.ext(t, -1)[1]), hb[3] - 4);
  // ---- the table: its top passes under the arm at 40 % of its depth
  const dep = 74, yFar = rest - dep * 0.4, yNear = rest + dep * 0.6;
  // the stitch line: down the upper arm's upper edge from near the shoulder, round the elbow, along the forearm to the
  // last stitch near the wrist (the end nearest her); resampled by length so the stitches run evenly
  const seam = (() => { const raw = [0.3, 0.45, 0.6, 0.75, 0.9].map(t => UA.top(t)).concat([0.12, 0.3, 0.5, 0.7, 0.84].map(t => FA.top(t))), Pp = require('../../card_kit').catmull(raw, 8);
    const cum = [0]; for (let i = 1; i < Pp.length; i++) cum.push(cum[i - 1] + Math.hypot(Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]));
    return { len: cum[cum.length - 1], at: d => { let i = 1; while (i < Pp.length - 1 && cum[i] < d) i++; const k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return O.lerp(Pp[i - 1], Pp[i], Math.max(0, Math.min(1, k))); } }; })();
  const last = seam.at(seam.len);
  // ---- the Fatebinder at the left, standing, bent over the table to his sleeve
  const o = { cls: 'oracle_fatebinder', at: [395, 450], scale: 1.4, hide: ['hourglass', 'robe_front', 'quill', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 16, head: 22 };
  const tN = [last[0] + 22, last[1] - 72];
  // she stays clear of him (a gap of air between her robe and his shoulder): her place is fixed and the lean is searched
  let rn = null; for (const tl of [16, 20, 24, 28, 32]) { const b2 = Object.assign({}, base, { torso: tl }), r2 = O.reach(C, b2, 'n', tN, o); if (!rn || r2.d < rn.d - 2) { rn = r2; base.torso = tl; } }
  const pose = Object.assign({}, base, rn.pose), R = O.hero(C, pose, o), qf = R.fist('n');
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  O.hero(C, dPose, Object.assign({}, od, { hide: [...od.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  const T = O.boardTable(C, 90, 1100, yFar, yNear, { thick: 30 });
  // his arm's shadow on the boards (just under and nearer than the arm), then the arm
  { const lo = [0.05, 0.3, 0.55, 0.8, 1].map(t => FA.ext(t, -1)); const sh2 = lo.map(p => [p[0], p[1] + 6]).concat([[hb[0] + 6, hb[3] + 8]]);
    C.raw(`<path d="${O.D(sh2)}" fill="none" stroke="#0a0402" stroke-width="18" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/>`); }
  Dr.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // ---- the stitches: running stitches along the seam line, now and then a cross-stitch, each bedded at both ends
  O.litG(C, () => { let s = ''; const r = C.r; let d = 4, k = 0;
    while (d < seam.len - 4) { const kind = k % 4 === 2 ? 'x' : 'run', len = kind === 'x' ? 13 : 17, a = seam.at(d), b = seam.at(Math.min(seam.len, d + len));
      if (kind === 'x') { const m = O.lerp(a, b, 0.5), dd = 6; s += `<path d="M${f(m[0] - dd)},${f(m[1] - dd)} L${f(m[0] + dd)},${f(m[1] + dd)} M${f(m[0] - dd)},${f(m[1] + dd)} L${f(m[0] + dd)},${f(m[1] - dd)}" stroke="#1a0404" stroke-width="5.6" stroke-linecap="round"/><path d="M${f(m[0] - dd)},${f(m[1] - dd)} L${f(m[0] + dd)},${f(m[1] + dd)} M${f(m[0] - dd)},${f(m[1] + dd)} L${f(m[0] + dd)},${f(m[1] - dd)}" stroke="${RED.col}" stroke-width="3.2" stroke-linecap="round"/>`; }
      else { s += `<path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="#1a0404" stroke-width="6.2" stroke-linecap="round"/><path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="${RED.col}" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(a[0])},${f(a[1] - 1)} L${f(b[0])},${f(b[1] - 1)}" stroke="${RED.lite}" stroke-width="1.1" opacity="0.8"/>`;
        for (const p of [a, b]) s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.3" fill="#140606" opacity="0.85"/>`; }
      d += len + 9 + r() * 3; k++; }
    C.raw(s); });
  // ---- the needle through her fist, point down toward the sleeve, the eye above the fist
  const gx = R.gripAxis('n'), up = gx[1] < 0 ? gx : [-gx[0], -gx[1]], eye = [qf[0] + up[0] * 44, qf[1] + up[1] * 44], pt = [qf[0] - up[0] * 46, qf[1] - up[1] * 46];
  O.litG(C, () => { const nn = [-up[1], up[0]];
    C.raw(`<path d="M${f(eye[0] + nn[0] * 4.6)},${f(eye[1] + nn[1] * 4.6)} L${f(pt[0])},${f(pt[1])} L${f(eye[0] - nn[0] * 4.6)},${f(eye[1] - nn[1] * 4.6)} Q${f(eye[0] + up[0] * 8)},${f(eye[1] + up[1] * 8)} ${f(eye[0] + nn[0] * 4.6)},${f(eye[1] + nn[1] * 4.6)} Z" fill="#c8ccd4" stroke="#101014" stroke-width="1.6" stroke-linejoin="round"/><path d="M${f(eye[0] + nn[0] * 1)},${f(eye[1] + nn[1] * 1)} L${f(pt[0])},${f(pt[1])}" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/><ellipse cx="${f(eye[0] - up[0] * 1)}" cy="${f(eye[1] - up[1] * 1)}" rx="1.4" ry="3.6" transform="rotate(${f(Math.atan2(up[1], up[0]) * 180 / Math.PI - 90)} ${f(eye[0])} ${f(eye[1])})" fill="#101014"/>`); });
  // the thread: out of the last stitch, up in a soft slack arc over the fist, down through the eye
  // (a cubic curve: out of the cloth, bowing out round the right of the fist (never behind it) and in to the eye from the right; no kinks)
  { const fb = R.bbox('hand_n'), c1 = [fb[2] + 34, last[1] - 4], c2 = [fb[2] + 40, eye[1] - 4], q = []; for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      q.push([a * last[0] + b * c1[0] + c * c2[0] + d * eye[0], a * last[1] + b * c1[1] + c * c2[1] + d * eye[1]]); }
    O.thread(C, q, 3.2, RED); }
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ rest, last, tN, qf, d: rn.d, at: o.at, torso: base.torso, dd: rd.d, sh, yFar, yNear, eye, pt }));
  return C.svg();
};
