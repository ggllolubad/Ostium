'use strict';
// Sand Funnel (or_run_back_the_sand, Chronomancer; fourth attempt). Chain: the Bulwark kneels, wounded, his breastplate
// rent -> the Chronomancer, upright, holds a copper funnel up at her shoulder's height by its strap handle, spout down,
// over the gap between them -> the sand of the last minute runs BACK: a column of it lifts off the wound (its first
// grains red with his blood, rising drops of it with their tails below them, grains largest and loosest at the foot),
// narrows as it climbs and bends into the spout -> the bowl brims, the sand heaped in a dome above the rim, glowing
// (the most wounded hero heals).
// Anchor: the wound (the front edge of the kneeling Bulwark's drawn torso polygon at the chest). The spout's tip is set
// up and to the left of it; the funnel is drawn plumb up from that tip; the strap handle is riveted to the cone's drawn
// wall (the same quadratic the wall is drawn with) on her side; her near fist is solved (O.reach, forearm kept near
// level so the grip lies along the upright strap) to the strap's outer curve, and her whole figure is moved by what the
// solve leaves over. Her far arm is hidden.
// Layers: floor -> shadows -> the Chronomancer (near arm left for later) -> the Bulwark kneeling (nearer; the frame cuts
// him at the knees) -> the wound -> the column (glow, body, swirl backs, grains, swirl fronts, rising drops) -> the funnel
// (strap, cone, spout, inside, dome, front rim) -> her near arm, the fist round the strap.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_run_back_the_sand';
  // ---- the Bulwark kneeling at right, turned to face her (mirrored), sitting back, chest lifted, head back; door, mace
  // and his far arm (which does not exist without the door) left off
  const HB = ['door', 'mace', 'bedroll', 'upperarm_f', 'forearm_f', 'hand_f'];
  const bp = { upperarm_n: 10, forearm_n: 30, hand_n: 0, torso: -6, head: -24, thigh_n: -74, shin_n: 104, thigh_f: -14, shin_f: 96 };
  const bo = { cls: 'bulwark', at: [790, 600], scale: 0.96, mirror: true, rot: 0, hide: HB };
  const C0 = hy.card(id, { land: [560, 200] }); let B0 = O.hero(C0, bp, bo);
  // set down so that his near knee (the bottom of the near shin) is just under the frame's foot: the rig's kneel leaves the
  // feet hanging below the knee, so the frame cuts him at the knees (as on the passed Starlight card)
  { const low = B0.bbox('shin_n')[3]; bo.at = [bo.at[0], bo.at[1] + 740 - low]; B0 = O.hero(C0, bp, bo); }
  // the wound: on the breastplate's front edge, a third of the way from the shoulder to the pelvis
  const sh = B0.J('upperarm_n'), pv = B0.J('pelvis'), wy = O.lerp(sh, pv, 0.36)[1];
  const tp = B0.pts('torso').filter(q => Math.abs(q[1] - wy) < 10), front = tp.reduce((b, q) => q[0] < b[0] ? q : b, tp[0]);
  const wound = [front[0] + 16, wy];
  // ---- the funnel's geometry, worked out upright about its tip and then turned TILT degrees about the tip (its bowl
  // leaning away from her face, toward him); the column comes into the spout from below along its axis
  const TILT = 0, tip = [wound[0] - 92, wound[1] - 178], k = 0.74, ua = [Math.sin(TILT * Math.PI / 180), -Math.cos(TILT * Math.PI / 180)];
  const neck = [tip[0], tip[1] - 96 * k], Rc = [tip[0], neck[1] - 112 * k], rx = 82 * k, ry = 21 * k;
  const wall = t => { const p0 = [Rc[0] - rx, Rc[1]], c = [Rc[0] - rx * 0.5, neck[1] - 40], p1 = [neck[0] - 11, neck[1]], u = 1 - t; return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]; };
  const sA = wall(0.12), sB = wall(0.72), ring = [Math.min(sA[0], sB[0]) - 20, (sA[1] + sB[1]) / 2];   // a strap handle riveted to the cone's wall on her side
  const rot = q => { const c = Math.cos(TILT * Math.PI / 180), s2 = Math.sin(TILT * Math.PI / 180), d = [q[0] - tip[0], q[1] - tip[1]]; return [tip[0] + d[0] * c - d[1] * s2, tip[1] + d[0] * s2 + d[1] * c]; };
  const C = hy.card(id, { land: rot([Rc[0], Rc[1] + 10]) }); P.inkDefs(C);
  O.flags(C, 392, { vp: [560, -300], lp: [rot(Rc)[0], 540], lr: 520, col: '#5e5652', lop: 0.5 });
  // ---- the Chronomancer at left, upright, her near fist up at her shoulder's height round the spout; far arm hidden
  const o = { cls: 'oracle_chronomancer', at: [290, 470], scale: 1.3, hide: ['hourglass', 'robe_front', 'staff', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 2, head: -16 };
  // the grip: on the spout a little under the neck band; the fist's grip axis (square to the forearm) along the spout's
  // tilted axis; what the solve leaves over moves her whole figure
  const sOut = 0.125 * (sA[0] + 4) + 0.75 * (ring[0] - 6) + 0.125 * (sB[0] + 3), wN = [sOut + 15, ring[1] + 2];
  const sc = (R, p) => { if (p.forearm_n - p.upperarm_n > 10) return 999; const a = R.J('forearm_n'), b = R.J('hand_n'); return Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 8) * 1.2; };
  let rn; for (let it = 0; it < 4; it++) { rn = O.reach(C, base, 'n', wN, o, { score: sc }); const q = rn.q; if (Math.hypot(q[0] - wN[0], q[1] - wN[1]) < 3) break; o.at = [o.at[0] + (wN[0] - q[0]), o.at[1] + (wN[1] - q[1]) * 0.4]; }
  const pose = Object.assign({}, base, rn.pose), R = O.hero(C, pose, o);
  P.ground(C, o.at[0], 220, 606, 0.5); P.ground(C, bo.at[0] - 10, 170, 602, 0.55);
  const ARMS = ['upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'];
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, ...ARMS] })).put();
  const B = O.hero(C, bp, bo); B.put();
  // ---- the wound: a rent in the breastplate, its torn lips bent out, dark blood in it and a run down the plate
  O.litG(C, () => { const w = wound; C.raw(`<path d="M${f(w[0] - 9)},${f(w[1] - 24)} L${f(w[0] - 2)},${f(w[1] - 8)} L${f(w[0] - 7)},${f(w[1] + 4)} L${f(w[0] + 1)},${f(w[1] + 22)} L${f(w[0] + 10)},${f(w[1] + 6)} L${f(w[0] + 6)},${f(w[1] - 8)} Z" fill="#3a0606" stroke="#0a0604" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<path d="M${f(w[0] - 11)},${f(w[1] - 22)} L${f(w[0] - 4)},${f(w[1] - 8)} L${f(w[0] - 9)},${f(w[1] + 4)} L${f(w[0] - 1)},${f(w[1] + 21)}" fill="none" stroke="#d8d4cc" stroke-width="2" opacity="0.85"/>`); });
  O.bloodRun(C, [[wound[0] + 4, wound[1] + 16], [wound[0] + 6, wound[1] + 40], [wound[0] + 3, wound[1] + 62]], 6, 3.5);
  // ---- the column: a whirl of sand sucked up out of the wound into the spout, like a funnel cloud turned to sand. It
  // rises straight off the wound, then leans over into the spout, narrowing as it climbs; strands of grains wind round it
  // in a tightening spiral (a pour never spirals: this is drawn UP); grains largest and loosest at its foot, packed small
  // at the spout; each grain's tail hangs below it; the first grains off the wound are red with his blood.
  { const r = C.r, A = [wound[0] - 2, wound[1] - 6], c1 = [A[0] - 30, A[1] - 90], c2 = [tip[0], tip[1] + 80];
    const ax = t => { const u = 1 - t; return [u * u * u * A[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * tip[0], u * u * u * A[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * (tip[1] + 2)]; };
    const nrm = t => { const a = ax(Math.max(0, t - 0.01)), b = ax(Math.min(1, t + 0.01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const W = t => (30 * Math.pow(1 - t, 1.4) + 4) * (t < 0.06 ? Math.sqrt(Math.max(0.3, t / 0.06)) : 1);
    const edge = sd => Array.from({ length: 25 }, (_, i) => { const t = i / 24, p = ax(t), n = nrm(t); return [p[0] + n[0] * W(t) * sd, p[1] + n[1] * W(t) * sd]; });
    const gid = 'sg' + C.id_();
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(tip[0])}" y2="${f(tip[1])}"><stop offset="0" stop-color="#e0a040" stop-opacity="0.12"/><stop offset="0.5" stop-color="#f0c860" stop-opacity="0.4"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0.9"/></linearGradient>`);
    C.raw(`<path d="${smooth(Array.from({ length: 13 }, (_, i) => ax(i / 12)), false, 0.6)}" fill="none" stroke="#f0c860" stroke-width="64" opacity="0.12" filter="url(#soft)"/>`);
    C.raw(`<path d="${O.D([...edge(1), ...edge(-1).reverse()], true)}" fill="url(#${gid})"/>`);
    { const e2 = sd => Array.from({ length: 25 }, (_, i) => { const t = i / 24, p = ax(t), n = nrm(t); return [p[0] + n[0] * W(t) * 0.42 * sd, p[1] + n[1] * W(t) * 0.42 * sd]; });
      C.raw(`<path d="${O.D([...e2(1), ...e2(-1).reverse()], true)}" fill="url(#${gid})" opacity="0.9" filter="url(#soft)"/>`); }
    // the whirl: short broken swirl strokes winding round it (the front of each turn bright, its back dim), tightening as
    // it climbs; they are never continuous strands (that read as a rope)
    const hel = (th, t) => { const p = ax(t), n = nrm(t), w = W(t) * 1.04; return [p[0] + n[0] * w * Math.cos(th), p[1] + n[1] * w * Math.cos(th) - w * 0.28 * Math.sin(th)]; };
    let back = '', front = '';
    for (let i = 0; i < 12; i++) { const t = 0.04 + Math.pow(r(), 0.85) * 0.86, frontSide = r() < 0.62, th0 = (frontSide ? 0.25 : Math.PI + 0.25) + r() * 0.6, span = 1.0 + r() * 1.3, pts = [];
      for (let j = 0; j <= 8; j++) { const th = th0 + span * j / 8; pts.push(hel(th, Math.min(1, t + 0.05 * j / 8))); }
      const w = (1 - t) * 1.6 + 0.8, d = smooth(pts, false, 0.5);
      if (frontSide) front += `<path d="${d}" fill="none" stroke="#fff4c8" stroke-width="${f(w)}" stroke-linecap="round" opacity="0.75"/>`;
      else back += `<path d="${d}" fill="none" stroke="#8a5a18" stroke-width="${f(w * 0.8)}" stroke-linecap="round" opacity="0.5"/>`; }
    C.raw(`<g>${back}</g>`);
    // loose grains through and round the column: large and spread at its foot, small and packed at the spout; tails below
    let g = ''; for (let i = 0; i < 560; i++) { const t = Math.pow(r(), 0.7), p = ax(t), n = nrm(t), sd = (r() * 2 - 1) * (r() < 0.15 ? 1.4 : 1), q = [p[0] + n[0] * W(t) * sd, p[1] + n[1] * W(t) * sd];
      const rr = (1 - t) * 1.8 + 0.6 + r() * (1 - t) * 1.0, red = t < 0.3 && r() < 0.55 - t * 1.6, col = red ? (r() < 0.5 ? '#8a1a10' : '#b02a16') : r() < 0.3 ? '#fff0b8' : r() < 0.65 ? '#e8b850' : '#b88830';
      const d = ax(Math.max(0, t - 0.04)), dl = Math.hypot(p[0] - d[0], p[1] - d[1]) || 1, tl = (1 - t * 0.4) * (8 + r() * 12);
      if (t < 0.7 && r() < 0.35) g += `<path d="M${f(q[0])},${f(q[1])} l${f((d[0] - p[0]) / dl * tl)},${f((d[1] - p[1]) / dl * tl)}" stroke="${red ? '#7a1a10' : '#e8b850'}" stroke-width="${f(rr * 0.8)}" stroke-linecap="round" opacity="0.4"/>`;
      g += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${col}"/>`; }
    C.raw(`<g>${g}</g><g>${front}</g>`);
    // drops of his blood lifted with it, drawn out upward (round head above, tail hanging below: it is climbing)
    for (const [t0, sd] of [[0.06, -0.3], [0.14, 0.4], [0.24, -0.5], [0.34, 0.2]]) { const p = ax(t0), n = nrm(t0), q = [p[0] + n[0] * W(t0) * sd, p[1] + n[1] * W(t0) * sd], d = ax(Math.max(0, t0 - 0.06)), L0 = Math.hypot(p[0] - d[0], p[1] - d[1]) || 1, u = [(p[0] - d[0]) / L0, (p[1] - d[1]) / L0], m = [-u[1], u[0]], rr = 3.6 - t0 * 4, tl = 13;
      C.raw(`<path d="M${f(q[0] + u[0] * rr)},${f(q[1] + u[1] * rr)} A${f(rr)},${f(rr)} 0 1 1 ${f(q[0] + m[0] * rr)},${f(q[1] + m[1] * rr)} L${f(q[0] - u[0] * tl)},${f(q[1] - u[1] * tl)} L${f(q[0] - m[0] * rr)},${f(q[1] - m[1] * rr)} A${f(rr)},${f(rr)} 0 0 1 ${f(q[0] + u[0] * rr)},${f(q[1] + u[1] * rr)} Z" fill="#9a140e" stroke="#2a0402" stroke-width="1"/><circle cx="${f(q[0] + u[0] * rr * 0.3 - m[0] * rr * 0.3)}" cy="${f(q[1] + u[1] * rr * 0.3 - m[1] * rr * 0.3)}" r="${f(rr * 0.3)}" fill="#f0a090"/>`); }
    // the wound lit from inside where the sand leaves it
    C.raw(`<ellipse cx="${f(wound[0])}" cy="${f(wound[1] - 2)}" rx="9" ry="18" fill="#ffd070" opacity="0.5" filter="url(#soft)"/>`); }
  // ---- the funnel: copper, a rolled rim, a riveted seam, a ring handle; the inside dark with the sand heaped in it
  O.litG(C, () => { C.raw(`<g transform="rotate(${TILT} ${f(tip[0])} ${f(tip[1])})">`);
    const cone = [[Rc[0] - rx, Rc[1]], [neck[0] - 11, neck[1]], [tip[0] - 6, tip[1]], [tip[0] + 6, tip[1]], [neck[0] + 11, neck[1]], [Rc[0] + rx, Rc[1]]];
    const cg = 'cg' + C.id_();
    C.def(`<linearGradient id="${cg}" gradientUnits="userSpaceOnUse" x1="${f(Rc[0] - rx)}" y1="0" x2="${f(Rc[0] + rx)}" y2="0"><stop offset="0" stop-color="#5a2a12"/><stop offset="0.25" stop-color="#8a4a24"/><stop offset="0.6" stop-color="#c47a44"/><stop offset="0.72" stop-color="#f0b888"/><stop offset="0.82" stop-color="#b06a38"/><stop offset="1" stop-color="#6a3418"/></linearGradient>`);
    // the ring handle behind the wall's right edge
    { const a = sA, b = sB, xo = ring[0] - 6, hd = `M${f(a[0] + 4)},${f(a[1])} C${f(xo)},${f(a[1] - 2)} ${f(xo)},${f(b[1] + 2)} ${f(b[0] + 3)},${f(b[1])}`;
      C.raw(`<path d="${hd}" fill="none" stroke="#1a0c04" stroke-width="13" stroke-linecap="round"/><path d="${hd}" fill="none" stroke="#9a5228" stroke-width="8" stroke-linecap="round"/><path d="M${f(a[0] - 8)},${f(a[1] + 1)} C${f(a[0] - 24)},${f(a[1] + 4)} ${f(b[0] - 26)},${f(b[1] - 8)} ${f(b[0] - 18)},${f(b[1] - 4)}" fill="none" stroke="#f0b888" stroke-width="1.6" opacity="0.8"/>`); }
    // body: the cone and spout
    C.raw(`<path d="M${f(Rc[0] - rx)},${f(Rc[1])} Q${f(Rc[0] - rx * 0.5)},${f(neck[1] - 40)} ${f(neck[0] - 11)},${f(neck[1])} L${f(tip[0] - 6)},${f(tip[1])} Q${f(tip[0])},${f(tip[1] + 4)} ${f(tip[0] + 6)},${f(tip[1])} L${f(neck[0] + 11)},${f(neck[1])} Q${f(Rc[0] + rx * 0.5)},${f(neck[1] - 40)} ${f(Rc[0] + rx)},${f(Rc[1])} A${f(rx)},${f(ry)} 0 0 1 ${f(Rc[0] - rx)},${f(Rc[1])} Z" fill="url(#${cg})" stroke="#1a0c04" stroke-width="3" stroke-linejoin="round"/>`);
    // the spout again, darker (a narrow pipe in the bowl's shade), so it does not melt into the sand under it
    C.raw(`<path d="M${f(neck[0] - 7)},${f(neck[1] + 2)} L${f(tip[0] - 5)},${f(tip[1])} Q${f(tip[0])},${f(tip[1] + 3)} ${f(tip[0] + 5)},${f(tip[1])} L${f(neck[0] + 7)},${f(neck[1] + 2)} Z" fill="#6a3418" stroke="#1a0c04" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="${f(tip[0])}" cy="${f(tip[1])}" rx="5" ry="2" fill="#140802"/>`);
    // hammer facets (soft vertical bands following the cone toward the neck) and the soldered seam with rivets
    for (const s of [-0.62, -0.3, 0.12, 0.42]) C.raw(`<path d="M${f(Rc[0] + rx * s)},${f(Rc[1] + ry * Math.sqrt(1 - s * s) - 2)} Q${f(Rc[0] + rx * s * 0.5)},${f(neck[1] - 40)} ${f(neck[0] + 11 * s)},${f(neck[1])}" fill="none" stroke="${s > 0 ? '#fbd0a0' : '#3a1a08'}" stroke-width="${s > 0 ? 1.4 : 1.8}" opacity="0.45"/>`);
    C.raw(`<path d="M${f(Rc[0] - rx * 0.78)},${f(Rc[1] + ry * 0.6)} Q${f(Rc[0] - rx * 0.4)},${f(neck[1] - 40)} ${f(neck[0] - 7)},${f(neck[1])}" fill="none" stroke="#2a1006" stroke-width="2.2" opacity="0.8"/>`);
    for (const t of [0.15, 0.45]) { const q = O.lerp([Rc[0] - rx * 0.78, Rc[1] + ry * 0.6], [neck[0] - 7, neck[1]], t); C.raw(`<circle cx="${f(q[0] + 2)}" cy="${f(q[1])}" r="3.4" fill="#6a3418" stroke="#1a0c04" stroke-width="1.2"/><circle cx="${f(q[0] + 3)}" cy="${f(q[1] - 1)}" r="1.2" fill="#fbd0a0"/>`); }
    // the neck band and the spout's lit streak
    C.raw(`<path d="M${f(neck[0] - 13)},${f(neck[1] - 4)} L${f(neck[0] + 13)},${f(neck[1] - 4)} L${f(neck[0] + 12)},${f(neck[1] + 4)} L${f(neck[0] - 12)},${f(neck[1] + 4)} Z" fill="#7a3e1c" stroke="#1a0c04" stroke-width="2"/><path d="M${f(neck[0] + 3)},${f(neck[1] + 6)} L${f(tip[0] + 2)},${f(tip[1] - 5)}" stroke="#e8a070" stroke-width="1.6" opacity="0.8"/>`);
    // the open mouth: the far inside wall dark, the sand heaped on the near side and glowing, the rolled rim round it
    const mid = 'mo' + C.id_();
    C.def(`<clipPath id="${mid}"><ellipse cx="${f(Rc[0])}" cy="${f(Rc[1])}" rx="${f(rx - 4)}" ry="${f(ry - 3)}"/></clipPath>`);
    C.raw(`<ellipse cx="${f(Rc[0])}" cy="${f(Rc[1])}" rx="${f(rx - 4)}" ry="${f(ry - 3)}" fill="#2a1408"/>`
      + `<g clip-path="url(#${mid})"><path d="M${f(Rc[0] - rx)},${f(Rc[1] + ry)} Q${f(Rc[0] - rx * 0.5)},${f(Rc[1] - ry * 1.3)} ${f(Rc[0] + rx * 0.1)},${f(Rc[1] - ry * 1.05)} Q${f(Rc[0] + rx * 0.6)},${f(Rc[1] - ry * 0.9)} ${f(Rc[0] + rx)},${f(Rc[1] + ry)} Z" fill="#d8a040"/>`
      + `<path d="M${f(Rc[0] - rx * 0.62)},${f(Rc[1] + ry * 0.2)} Q${f(Rc[0] - rx * 0.3)},${f(Rc[1] - ry * 0.95)} ${f(Rc[0] + rx * 0.08)},${f(Rc[1] - ry * 0.78)} Q${f(Rc[0] + rx * 0.4)},${f(Rc[1] - ry * 0.6)} ${f(Rc[0] + rx * 0.62)},${f(Rc[1] + ry * 0.3)}" fill="none" stroke="#fff4c8" stroke-width="5" opacity="0.8"/>`
      + Array.from({ length: 40 }, () => { const u = C.r() * 2 - 1, v = C.r(); return `<circle cx="${f(Rc[0] + u * rx * 0.85)}" cy="${f(Rc[1] - ry * 0.4 + v * ry * 1.2)}" r="${f(0.8 + C.r() * 1.4)}" fill="${C.r() < 0.5 ? '#fff0b8' : '#9a6a20'}"/>`; }).join('') + `</g>`
      + `<ellipse cx="${f(Rc[0])}" cy="${f(Rc[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="#1a0c04" stroke-width="7"/><ellipse cx="${f(Rc[0])}" cy="${f(Rc[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="#b06a38" stroke-width="4"/>`
      + `<path d="M${f(Rc[0] + rx * 0.2)},${f(Rc[1] + ry - 1)} A${f(rx)},${f(ry)} 0 0 0 ${f(Rc[0] + rx * 0.92)},${f(Rc[1] + ry * 0.4)}" fill="none" stroke="#fbd8b0" stroke-width="2" opacity="0.9"/>`);
    // the bowl brims: the sand heaped up in a dome above the rim (filled from below), its crest lit, a few grains jumping
    // off the top; the rim's front half over the dome's foot
    { const mh = ry + 40 * k, dome = `M${f(Rc[0] - rx + 5)},${f(Rc[1] + 2)} C${f(Rc[0] - rx * 0.6)},${f(Rc[1] - mh * 1.25)} ${f(Rc[0] + rx * 0.6)},${f(Rc[1] - mh * 1.25)} ${f(Rc[0] + rx - 5)},${f(Rc[1] + 2)} A${f(rx - 5)},${f(ry - 2)} 0 0 1 ${f(Rc[0] - rx + 5)},${f(Rc[1] + 2)} Z`;
      const dg = 'dg' + C.id_();
      C.def(`<radialGradient id="${dg}" cx="0.45" cy="0.3" r="0.7"><stop offset="0" stop-color="#fff4c8"/><stop offset="0.45" stop-color="#f0c860"/><stop offset="1" stop-color="#a87024"/></radialGradient>`);
      C.raw(`<path d="${dome}" fill="url(#${dg})" stroke="#3a2406" stroke-width="1.6"/>`);
      let gg = ''; for (let i = 0; i < 70; i++) { const u = C.r() * 2 - 1, y0 = Rc[1] - mh * 0.95 * (1 - u * u) + C.r() * ry * 1.4; gg += `<circle cx="${f(Rc[0] + u * rx * 0.85)}" cy="${f(y0)}" r="${f(0.8 + C.r() * 1.3)}" fill="${C.r() < 0.5 ? '#fff8dc' : '#9a6a20'}"/>`; }
      C.raw(gg + `<path d="M${f(Rc[0] - rx)},${f(Rc[1])} A${f(rx)},${f(ry)} 0 0 0 ${f(Rc[0] + rx)},${f(Rc[1])}" fill="none" stroke="#1a0c04" stroke-width="7"/><path d="M${f(Rc[0] - rx)},${f(Rc[1])} A${f(rx)},${f(ry)} 0 0 0 ${f(Rc[0] + rx)},${f(Rc[1])}" fill="none" stroke="#b06a38" stroke-width="4"/>`
        + `<path d="M${f(Rc[0] + rx * 0.2)},${f(Rc[1] + ry - 1)} A${f(rx)},${f(ry)} 0 0 0 ${f(Rc[0] + rx * 0.92)},${f(Rc[1] + ry * 0.4)}" fill="none" stroke="#fbd8b0" stroke-width="2" opacity="0.9"/>`); }
    // the rivet plate of the ring under the rim
    for (const q0 of [sA, sB]) { const q = q0; C.raw(`<circle cx="${f(q[0] + 6)}" cy="${f(q[1])}" r="3.6" fill="#7a3e1c" stroke="#1a0c04" stroke-width="1.4"/>`); }
    C.raw('</g>'); });
  // a glow over the brimming bowl
  C.raw(`<ellipse cx="${f(Rc[0])}" cy="${f(Rc[1] - 10)}" rx="${f(rx * 1.3)}" ry="${f(ry * 2.6)}" fill="#ffe0a0" opacity="0.22" filter="url(#soft)" transform="rotate(${TILT} ${f(tip[0])} ${f(tip[1])})"/>`);
  // ---- her near arm, the fist round the spout
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ pose: rn.pose, Rc, wound, tip, ring, at: o.at, dn: rn.d, qn: R.fist('n'), wN, head: R.bbox('head'), bhead: B.bbox('head') }));
  return C.svg();
};
