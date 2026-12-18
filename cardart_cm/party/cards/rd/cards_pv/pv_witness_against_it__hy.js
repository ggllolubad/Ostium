'use strict';
// Witness Against It. Stance STAND (new): mirrored, the rig's rest, still; the loaded bow hanging nose-down along his
// near leg from his near fist, far arm down. Reversed, wide, dark.
// Chain: the foe (left) stands cowering in a thin shaft of cold light -> out of the dark behind the Pursuivant (right)
// three tall hooded witnesses have stood up, solid black, faceless, each with one long arm out ending in a pale bony
// hand, index finger pointing at it -> the three arms converge on the foe -> where they point, the courses it carries
// flare on its cloak (a few embers, frost crystals, green rot-spots): it Confesses -> he stands still between them and
// it, bow down: they speak for him.
// 3D: two witnesses a step or two behind him on his left (deeper: feet higher, smaller), one taller behind his right
// shoulder pointing over his hat; their arms pass clear of him. The foe four strides to his left in its light.
// Anchors: arms from each witness's measured front shoulder toward the foe's measured head; his near fist measured for
// the bow's grip.
// Layers: floor -> dark wash (right) -> witnesses + arms + hands -> light shaft -> foe + motes -> him -> bow -> fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_witness_against_it', { land: [310, 230] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3a2e24', op: 0.85, band: 100 });
  let z = 31; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  // the dark the witnesses stand in: a soft wash over the right two-thirds
  C.def(`<linearGradient id="wdk" x1="0" y1="0" x2="1" y2="0"><stop offset="0.38" stop-color="#0a0604" stop-opacity="0"/><stop offset="0.62" stop-color="#0a0604" stop-opacity="0.55"/><stop offset="1" stop-color="#0a0604" stop-opacity="0.7"/></linearGradient>`);
  C.raw(`<rect width="1120" height="612" fill="url(#wdk)"/>`);
  // ---- the foe, measured first (the arms aim at it)
  const Fm = hy.foe(C, 'cower', { at: [250, 600], h: 470, flip: true, measure: true }), aimP = [Fm.head[0] + 10, Fm.head[1] + 40];
  // ---- the witnesses: solid black, cold rim, no faces; one long arm each, a pale bony pointing hand
  // a long grey-bone hand pointing along u from the wrist: a narrow palm, the index finger long and thin in three
  // knuckled joints, the other fingers curled under, the thumb tucked (never a white mitt: gallery bad_thumb_witness)
  const BONE = '#a49e90', BONE_L = '#d8d2c4';
  const pointHand = (wr, u, k) => { const n = [-u[1], u[0]], Q = (a, b) => [wr[0] + u[0] * a * k + n[0] * b * k, wr[1] + u[1] * a * k + n[1] * b * k], Dq = pp => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L');
    const seg = (pp, w) => C.raw(`<path d="${Dq(pp)}" stroke="${INK}" stroke-width="${f((w + 2.4) * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${Dq(pp)}" stroke="${BONE}" stroke-width="${f(w * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
    for (const [y, l] of [[1, 10], [4.5, 9], [8, 7]]) seg([Q(15, y - 3), Q(15 + l, y), Q(14 + l * 0.5, y + 4.5)], 3.6);   // curled fingers
    const palm = [Q(-2, -7), Q(10, -8), Q(19, -6), Q(20, 6), Q(10, 8), Q(-2, 6)];
    C.raw(`<path d="${K.smooth(palm, true, 0.4)}" fill="${BONE}" stroke="${INK}" stroke-width="${f(2 * k)}"/><path d="M${f(Q(0, -6)[0])},${f(Q(0, -6)[1])}L${f(Q(18, -5)[0])},${f(Q(18, -5)[1])}" stroke="${BONE_L}" stroke-width="${f(1.4 * k)}"/>`);
    for (const y of [-3, 1, 4]) C.raw(`<path d="M${f(Q(4, y)[0])},${f(Q(4, y)[1])}L${f(Q(17, y - 1)[0])},${f(Q(17, y - 1)[1])}" stroke="#5a564c" stroke-width="${f(0.9 * k)}" opacity="0.8"/>`);   // tendons
    seg([Q(4, 6), Q(12, 11), Q(17, 9)], 3.6);   // thumb tucked
    const j = [Q(18, -5), Q(34, -6), Q(47, -6.5), Q(57, -6)]; seg(j, 3.8);
    for (const [i, q] of j.slice(0, 3).entries()) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f((3.4 - i * 0.5) * k)}" ry="${f((2.8 - i * 0.4) * k)}" fill="${BONE_L}" stroke="${INK}" stroke-width="${f(1.1 * k)}"/>`);   // knuckles
    C.raw(`<path d="${Dq(j.map(q => [q[0] - n[0] * 1.2 * k, q[1] - n[1] * 1.2 * k]))}" stroke="${BONE_L}" stroke-width="${f(1 * k)}" fill="none" opacity="0.8"/>`);
    C.raw(`<circle cx="${f(Q(56, -6)[0])}" cy="${f(Q(56, -6)[1])}" r="${f(14 * k)}" fill="#dce8f4" opacity="0.16" filter="url(#soft)"/>`); };
  // a cowled witness (facing left): a robe falling to the floor, a clear shoulder line, a cowl narrower than the
  // shoulders with its peak tipped back, the face a black hollow; returns its front shoulder
  const witness = (x, y, h) => { const k = h / 450, P_ = (a, b) => [x + a * k, y + b * k], RIMW = '#b8c8dc';
    const robe = [P_(80, 0), P_(66, -200), P_(56, -320), P_(54, -362), P_(36, -378), P_(-30, -374), P_(-50, -362), P_(-62, -300), P_(-70, -150), P_(-84, 0)];
    C.raw(`<path d="${K.smooth(robe, true, 0.45)}" fill="#0c0908" stroke="${RIMW}" stroke-width="3" stroke-opacity="0.45" stroke-linejoin="round"/>`);
    C.raw(`<path d="${K.smooth([P_(-10, -330), P_(-14, -160), P_(-20, 0)], false, 0.5)}" stroke="#000" stroke-width="${f(5 * k)}" fill="none" opacity="0.6"/><path d="${K.smooth([P_(30, -330), P_(34, -160), P_(40, 0)], false, 0.5)}" stroke="#000" stroke-width="${f(5 * k)}" fill="none" opacity="0.6"/>`);
    const cowl = [P_(42, -372), P_(50, -404), P_(70, -424), P_(92, -432), P_(66, -444), P_(30, -456), P_(2, -452), P_(-22, -432), P_(-36, -396), P_(-38, -370), P_(-10, -358), P_(20, -360)];   // the peak droops back, never an upright cone
    C.raw(`<path d="${K.smooth(cowl, true, 0.4)}" fill="#0e0a09" stroke="${RIMW}" stroke-width="3" stroke-opacity="0.5" stroke-linejoin="round"/>`);
    C.raw(`<path d="${K.smooth([P_(-30, -396), P_(-20, -428), P_(-2, -432), P_(4, -404), P_(-4, -376), P_(-26, -374)], true, 0.7)}" fill="#000"/><path d="${K.smooth([P_(-34, -394), P_(-22, -432), P_(4, -438), P_(10, -400), P_(0, -370)], false, 0.6)}" stroke="${RIMW}" stroke-width="${f(1.8 * k)}" fill="none" opacity="0.35"/>`);
    return P_(-46, -352); };
  // a wide robe sleeve from the shoulder to a cuff at the wrist (the cuff a turned band with a lit edge)
  const sleeve = (sh, el, wr, k) => { const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], nz = v => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
    const u1 = nz(sub(el, sh)), u2 = nz(sub(wr, el)), n1 = [-u1[1], u1[0]], n2 = [-u2[1], u2[0]], ne = nz([n1[0] + n2[0], n1[1] + n2[1]]);
    const Lf = [[sh[0] + n1[0] * 20 * k, sh[1] + n1[1] * 20 * k], [el[0] + ne[0] * 17 * k, el[1] + ne[1] * 17 * k], [wr[0] + n2[0] * 19 * k, wr[1] + n2[1] * 19 * k]], Rt = [[sh[0] - n1[0] * 20 * k, sh[1] - n1[1] * 20 * k], [el[0] - ne[0] * 17 * k, el[1] - ne[1] * 17 * k], [wr[0] - n2[0] * 22 * k, wr[1] - n2[1] * 22 * k]];
    C.raw(`<path d="${K.smooth([...Lf, ...Rt.reverse()], true, 0.4)}" fill="#0e0a09" stroke="#b8c8dc" stroke-width="2.6" stroke-opacity="0.45" stroke-linejoin="round"/>`);
    const c0 = [wr[0] + n2[0] * 19 * k, wr[1] + n2[1] * 19 * k], c1 = [wr[0] - n2[0] * 22 * k, wr[1] - n2[1] * 22 * k], b0 = [c0[0] - u2[0] * 9 * k, c0[1] - u2[1] * 9 * k], b1 = [c1[0] - u2[0] * 9 * k, c1[1] - u2[1] * 9 * k];
    C.raw(`<path d="M${f(c0[0])},${f(c0[1])}L${f(c1[0])},${f(c1[1])}L${f(b1[0])},${f(b1[1])}L${f(b0[0])},${f(b0[1])}Z" fill="#2a2420" stroke="${INK}" stroke-width="1.8"/><path d="M${f(c0[0])},${f(c0[1])}L${f(c1[0])},${f(c1[1])}" stroke="#b8c8dc" stroke-width="2" opacity="0.6"/>`);
    // the dark inside of the sleeve mouth, where the wrist comes out
    C.raw(`<ellipse cx="${f(wr[0])}" cy="${f(wr[1])}" rx="${f(6 * k)}" ry="${f(14 * k)}" transform="rotate(${f(Math.atan2(u2[1], u2[0]) * 180 / Math.PI)} ${f(wr[0])} ${f(wr[1])})" fill="#000"/>`); };
  // deepest (left, smallest) first; each nearer one's arm passes in front of the deeper ones; the three arms fan in
  // from different heights to different points on the foe (head, chest, crown)
  const WD = [[566, 488, 340, 0.8, [Fm.head[0] + 30, Fm.head[1] + 20]], [672, 500, 395, 0.88, [Fm.chest[0] + 50, Fm.chest[1] + 10]], [772, 514, 460, 0.95, [Fm.head[0] + 34, Fm.head[1] - 40]]];
  for (const [x, y, h, k, tg] of WD) {
    const sh = witness(x, y, h), d = [tg[0] - sh[0], tg[1] - sh[1]], D = Math.hypot(d[0], d[1]), u = [d[0] / D, d[1] / D];
    const L = Math.max(120, Math.min(300, D - 140)), el = [sh[0] + u[0] * L * 0.48 - u[1] * 10, sh[1] + u[1] * L * 0.48 + 16], wr = [sh[0] + u[0] * L, sh[1] + u[1] * L];
    sleeve(sh, el, wr, k);
    const v = [tg[0] - wr[0], tg[1] - wr[1]], vl = Math.hypot(v[0], v[1]);
    pointHand(wr, [v[0] / vl, v[1] / vl], 1.2 * k);
    A.log('pv_witness_against_it', `W ${x} sh ${sh.map(Math.round)} wr ${wr.map(Math.round)}`);
  }
  // ---- the shaft of cold light on the foe
  C.def(`<linearGradient id="wsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dce8f4" stop-opacity="0.22"/><stop offset="1" stop-color="#dce8f4" stop-opacity="0.08"/></linearGradient>`);
  C.raw(`<path d="M190,0L340,0L410,612L110,612Z" fill="url(#wsh)" filter="url(#soft)"/><ellipse cx="260" cy="598" rx="150" ry="16" fill="#dce8f4" opacity="0.14"/>`);
  P.ground(C, 260, 200, 600, 0.55);
  const F = A.darkFoe(C, 'cower', { at: [250, 600], h: 470, flip: true }, { k: 0.4, rim: '#e4eef8', op: 0.7 });
  // what it carries, flaring where they point: embers, frost, rot spots on its cloak
  for (let i = 0; i < 18; i++) { const t = i % 3, p = [F.chest[0] - 50 + rnd() * 100, F.chest[1] - 40 + rnd() * 200];
    if (t === 0) S.ember(C, p, 3.5 + rnd() * 3); else if (t === 1) C.raw(`<path d="M${f(p[0] - 5)},${f(p[1])}L${f(p[0] + 5)},${f(p[1])}M${f(p[0])},${f(p[1] - 5)}L${f(p[0])},${f(p[1] + 5)}M${f(p[0] - 3.5)},${f(p[1] - 3.5)}L${f(p[0] + 3.5)},${f(p[1] + 3.5)}" stroke="#e8f4ff" stroke-width="1.6" opacity="0.85"/>`);
    else C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(6 + rnd() * 5)}" ry="${f(4 + rnd() * 3)}" fill="#8aaa3a" opacity="0.55" filter="url(#soft)"/>`); }
  // ---- him, still, the bow hanging nose-down from his near fist
  const s = 0.72, o = { at: [968, 392], scale: s, mirror: true, hide: ['crossbow'] }, base = { head: 6 };
  const rn = A.reach(C, base, 'n', [968 - 10 * s, 392 - 6 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const rf = A.reach(C, rn.pose, 'f', [968 + 30 * s, 392 + 0 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, rf.pose, o); R.put();
  const fn = R.fist('n');
  A.xbow(C, [fn[0] + 6, fn[1] - 30], [fn[0] - 30, fn[1] + 170], { k: 0.72, cant: 0.35, bend: 26, loosed: false, string: true, seed: 5 });
  R.over(['hand_n']);
  A.log('pv_witness_against_it', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} fn ${fn.map(Math.round)} foe ${F.head.map(Math.round)}`);
  return C.svg();
};
