'use strict';
// parts_joint.js (2026-12-22): shoulders, elbows and hips that are joined. The rigs of the Hexweaver, the Elementalist and the Billman draw the near upper arm as a
// loose piece with a free top laid over the shoulder: past its rest angle it reads as a board. Here the top of the arm is trimmed and a fold of the hero's OWN shoulder
// cloth (shawl, mantle, brigandine) is laid over it: it turns with the joint, melts into the cloth on the body side, and ends in its own hem across the arm.
//   mend(h, key, pose, o)   called by rig.js on what card_kit.hero returns: same joints, same maps, only h.body and h.defs change. Any other figure comes back as it is.
//   cap(F, S, E, kind)      the fold alone, for the arms that are drawn afresh (parts_el2 mage, parts_bm man): F an engine Fig in the space of S and E.
// Every id is this file's own counter, never C.id_(): the ids and seeds of a card do not move.
const E = require('../../engine'), { add, sub, mul, lerp, norm, rot, limb, mix, f1 } = E;
let N = 0; const uid = () => 'jt' + (N++), D2 = Math.PI / 180;
const figLike = (F0, seedR) => { const F = new E.Fig(F0.o); F.n = 60000 + (N++) * 100; if (seedR) F.r = E.rng(seedR); return F; };   // shares the rig's own patterns and filters (same seed), its part ids are new
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), P2 = q => 'M' + q.map(p => f1(p[0]) + ',' + f1(p[1])).join('L') + 'Z';

// ---- the fold over a shoulder. Local frame: u down the arm from the joint, v across it.
const KIND = {
  // the Hexweaver's bone shawl: a torn, pointed hem
  shawl: { pts: () => [[-34, -13], [-20, -23], [0, -27], [20, -27], [27, -26], [42, -21, 1], [31, -11], [45, -1, 1], [32, 8], [43, 20, 1], [27, 25], [16, 26], [0, 25], [-20, 22], [-34, 13]], fade: [-24, -2], fill: '#cbbf9f', o: { shadow: '#5a5040', texOp: 0.45 }, folds: [[[0, -9], [14, -12], [30, -11]], [[2, 9], [16, 9], [31, 8]]], fold: '#5a5040' },
  // the Elementalist's wool mantle: a plain heavy hem with a stitched edge
  mantle: { pts: () => [[-36, -14], [-22, -27], [0, -32], [18, -31], [38, -28], [44, -14], [47, 0], [45, 14], [38, 27], [18, 30], [0, 30], [-22, 26], [-36, 14]], fade: [-26, -2], fill: '#5f5546', o: { texOp: 0.6 }, folds: [[[-4, -10], [16, -13], [40, -13]], [[0, 10], [18, 12], [41, 10]]], fold: '#14100c', hem: '#8f8268' } };
KIND.cope = Object.assign({}, KIND.mantle, { fill: '#34303e', hem: '#6a6478' });   // the Prismatic's dark cope
// the hookman's quilted jack: the same fold as a padded wing over the armhole
KIND.jack = Object.assign({}, KIND.mantle, { fill: '#8a6636', o: { texOp: 0.45 }, hem: '#c8a468' });
function cap(F, S, El, kind, { k = 1, tex = 'weave' + F.o.seed, fill } = {}) {
  const K = KIND[kind], u = norm(sub(El, S)), v = [-u[1], u[0]], Q = p => { const q = [S[0] + (u[0] * p[0] + v[0] * p[1]) * k, S[1] + (u[1] * p[0] + v[1] * p[1]) * k]; return p[2] ? [q[0], q[1], 1] : q; };
  const i0 = F.out.length;
  F.part(K.pts().map(Q), Object.assign({ fill: fill || K.fill, tex }, K.o));
  for (const l of K.folds) F.line(l.map(Q), 1.5, K.fold, { op: 0.6 });
  if (K.hem) F.line([[37, -25], [42, -13], [44, 0], [42, 13], [36, 24]].map(Q), 1.2, K.hem, { op: 0.75, dash: '4 3' });
  F.raw(soft(F, S, u, K.fade[0] * k, K.fade[1] * k, F.out.splice(i0).join('\n'), 160 * k)); }

// soft: s shown from b on, melting away towards a (both along the way u from the point p)
function soft(F, p, u, a, b, s, r = 160) { const id = uid(), A = add(p, mul(u, a)), B = add(p, mul(u, b)), box = `x="${f1(p[0] - r)}" y="${f1(p[1] - r)}" width="${2 * r}" height="${2 * r}"`; F.defs.push(`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="url(#${id}g)"/></mask>`); return `<g mask="url(#${id})">${s}</g>`; }

// An arm drawn by itself under a rim light (r2kit lit): the light runs round every edge, so round the melting edge of the fold too. whole: the fold with its round back uncut;
// rooted: fn (that arm, lit) with the part behind the joint faded out AFTER the light. sh, el on the card, k card px per rig px
const whole = s => s.replace(/<g mask="url\(#jt\d+\)">/g, '<g>');
function rooted(C, sh, el, k, fn) { const id = uid(), u = norm(sub(el, sh)), v = [-u[1], u[0]], Q = (a, b) => add(sh, add(mul(u, a * k), mul(v, b * k)));
  C.def(`<filter id="${id}b" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1920" height="1412"><feGaussianBlur stdDeviation="${f1(4.5 * k)}"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1920" height="1412"><rect x="-400" y="-400" width="1920" height="1412" fill="#fff"/><path d="${P2([Q(-14, -52), Q(-14, 52), Q(-70, 52), Q(-70, -52)])}" fill="#000" filter="url(#${id}b)"/></mask>`);
  C.raw(`<g mask="url(#${id})">`); fn(); C.raw('</g>'); }

// farCap: a shoulder cap for the Billman that turns with the arm: the russet brigandine cap of the rig's near shoulder (hero_billman.js), a shade darker for the far one, for an arm laid over his chest.
// Returns svg in the space of S and E; Fa = the Fig the arm was drawn with (its patterns are shared), def = where the part's clips go
function farCap(def, Fa, S, El, { k = 1.02, fill = mix('#6a3526', '#000', 0.16) } = {}) { const F = figLike(Fa), a = Math.atan2(El[1] - S[1], El[0] - S[0]) - Math.PI / 2, SP = q => q.map(p => { const v = add(add(S, [0, -3]), rot([p[0] * k, p[1] * k], a)); return p[2] ? [v[0], v[1], 1] : v; }), sd = F.o.seed;
  F.part(SP([[-32, 8], [-29, -12], [-14, -25], [8, -27], [25, -17], [34, 2], [32, 22], [23, 30, 1], [13, 24], [4, 34, 1], [-6, 26], [-15, 34, 1], [-25, 24], [-32, 26, 1]]), { fill, tex: 'weave' + sd, texOp: 0.5, shade: 0.5, k: 0.85 });
  F.line(SP([[-32, 25], [-25, 23], [-15, 32], [-6, 25], [4, 32], [13, 23], [23, 28], [32, 21]]), 2.6, '#3d2a1c'); F.line(SP([[-28, 8], [-19, 0], [0, -6], [21, 0], [30, 10]]), 1.4, '#3a140e', { op: 0.8 });
  for (const [y, n] of [[-12, 4], [4, 5], [16, 5]]) for (let i = 0; i < n; i++) F.rivet(SP([[-23 + i * (46 / (n - 1)), y + (i % 2) * 1.5]])[0], 1.9, '#a88a4c');
  def(F.defs.join('\n')); return wobG(sd, F.out.join('\n')); }

// ---- mending a rig
const wobG = (seed, s) => `<g filter="url(#wob${seed})">${s}</g>`;
function hexweaver(h, X) { const { f, J } = h, s0 = f.o.seed, SLV = '#475341', SO = { shade: 0.27, hi: 0.12, shadow: '#1a2018' }, rep = {}, defs = [];
  const RG = (fill, o = {}) => Object.assign({ fill, tex: 'weave53', texOp: 0.5, shadow: '#10140e' }, o);
  for (const z of ['n', 'f']) { const up = 'upperarm_' + z, fo = 'forearm_' + z, S = X.at(J[up].parent, J[up].pivot), El = X.at(up, J[fo].pivot), Wr = X.at(fo, J['hand_' + z].pivot), u = norm(sub(El, S)), w = norm(sub(Wr, El)), nw = [-w[1], w[0]];
    // the sleeve: from under the shawl to the elbow, round there
    const A = figLike(f, 531), top = z === 'n' ? 0.1 : 0; A.part(limb(lerp(S, El, top), El, 44, 41, { capA: z !== 'n', p: [[0.3, 0.06, 0.25]], q: [[0.3, 0.06, 0.25]] }), RG(SLV, SO));
    { const v = [-u[1], u[0]], L = len(S, El); for (const o of [-8, 7]) A.line([add(lerp(S, El, 0.45), mul(v, o)), add(lerp(S, El, 0.72), mul(v, o * 0.7)), add(lerp(S, El, 0.95), mul(v, o * 1.2))], 1.5, '#10140e', { op: 0.6 }); void L; }
    const lift = Math.abs(((Math.atan2(u[1], u[0]) / D2 - X.torsoTurn - 90) % 360 + 540) % 360 - 180);   // 0 = hanging along her side, 90 = level, 180 = straight up
    if (z === 'n') { const i0 = A.out.length; cap(A, S, El, 'shawl', { tex: 'weave53' });
      if (X.only && lift < 80) { const id = uid(), T = q => X.at('torso', q); defs.push(`<clipPath id="${id}"><path d="${P2([[100, 445], [440, 349], [440, 700], [100, 700]].map(T))}"/></clipPath>`); A.raw(`<g clip-path="url(#${id})">${A.out.splice(i0).join('\n')}</g>`); } }   // drawn again without her candles: the fold stops at the top of the plate they stand on
    let upG = wobG(s0, A.out.join('\n')); defs.push(...A.defs);
    // the wax plate and its candles sit on top of the shoulder: over the shawl's fold again, unless the arm is lifted past them
    if (z === 'n' && X.plate) upG += lift < 105 && !X.only ? X.plate : X.plateLow;   // plateLow: without the candles, for a lifted arm and for an arm drawn again over a thing she holds
    rep[up] = { first: upG };
    // the forearm: the rig's own, cut square at the elbow; then the sleeve's torn end over that cut, its near end open into the sleeve above
    const cid = uid(), e0 = J[fo].pivot, w0 = J['hand_' + z].pivot, d0 = norm(sub(w0, e0)), n0 = [-d0[1], d0[0]], c0 = add(e0, mul(d0, 1)); defs.push(`<clipPath id="${cid}"><path d="${P2([add(c0, mul(n0, 90)), add(add(c0, mul(n0, 90)), mul(d0, 400)), add(add(c0, mul(n0, -90)), mul(d0, 400)), add(c0, mul(n0, -90))])}"/></clipPath>`);
    const B = figLike(f, 537), a = add(El, mul(w, -1)), Lf = len(El, Wr), q = limb(a, add(El, mul(w, 17)), 41, 40, { steps: 6, capB: false, capK: 1 }), R = q.slice(0, 7), T = q.slice(7), e = add(El, mul(w, 17)), rag = [[17, 11], [9, -3], [2, 13], [-6, -1], [-13, 10]].map(([y, x]) => [...add(add(e, mul(nw, y)), mul(w, x)), 1]); void Lf;
    const i0 = B.out.length; B.part([...R, ...rag, ...T], RG(SLV, Object.assign({ inkW: 0.01, inkHeavy: 0 }, SO))); const edge = q2 => { B.line(q2, 2.6); }; edge([...R.slice(1), ...rag, ...T.slice(0, 6)]);
    const bend = ((Math.atan2(w[1], w[0]) - Math.atan2(u[1], u[0])) / D2 % 360 + 540) % 360 - 180;   // the crease in the crook, on the inside of the bend
    if (Math.abs(bend) > 25) { const sd = bend > 0 ? 1 : -1, m = norm(sub(w, u)); B.line([add(El, mul(m, 24)), add(add(El, mul(m, 10)), mul([-m[1], m[0]], 3 * sd)), add(El, mul(m, -3))], 1.8, '#10140e', { op: 0.75 }); }
    const alone = X.only && X.only.includes(fo) && !X.only.includes(up), cuff = soft(B, El, w, alone ? 5 : -19, alone ? 15 : -3, B.out.splice(i0).join('\n'));   // alone: only this forearm is drawn once more, over the whole arm that is there already: it starts below the elbow, so a rim light on it has no end to run round
    defs.push(...B.defs);
    rep[fo] = { each: r => { const s = r.body.replace(/^(<g filter="[^"]*">)([\s\S]*)<\/g>$/, (m, a0, b0) => `${a0}<g clip-path="url(#${cid})">${b0}</g></g>`), H = { defs }; return alone ? soft(H, e0, d0, 5, 15, s, 260) : s; }, last: wobG(s0, cuff) }; }
  // the skirt: its four front strips lie over the raised front thigh as she was first drawn; with that thigh lowered they stood in the air beside her. They follow it in under the hem.
  // The strips that hang from the belt are cut off along the belt when the skirt is swung, so no ends stick up over it.
  const drop = Math.max(0, Math.min(1, ((X.pose.thigh_f || 0) - 8) / 34)), swing = X.turn('torso') - X.turn('skirt'), WB = J.skirt.pivot, lifted = (X.pose.thigh_f || 0) < -3; let nS = 0;   // lifted higher: they ride up on it
  rep.skirt = { each: r => { const k = nS++; if (k === 0 && (drop > 0 || lifted)) { const it = X.items('skirt', 0); if (it.length !== 9) return r.body; const tuck = [0, 1, 2, 3].map(i => { const t = (i + 0.5) / 4, c = lerp([304, 584], [408, 612], t); if (lifted) return sub(X.inv('skirt', X.at('thigh_f', c)), c); const g = add(WB, rot(sub(lerp([296, 572], [346, 574], t), WB), swing * D2)); return mul(sub(g, c), drop); });
      return wobG(s0, [...it.slice(0, 5), ...it.slice(5).map((s, i) => `<g transform="translate(${f1(tuck[i][0])},${f1(tuck[i][1])})">${s}</g>`)].join('\n')); }
    if (k === 1 && Math.abs(swing) > 2) { const id = uid(), q = [[120, 531], [208, 533], [288, 545], [372, 541], [480, 541], [480, 900], [120, 900]].map(p => add(WB, rot(sub(p, WB), swing * D2))); defs.push(`<clipPath id="${id}"><path d="${P2(q)}"/></clipPath>`); return `<g clip-path="url(#${id})">${r.body}</g>`; }
    return r.body; } };
  return { rep, defs }; }
// the Elementalist as the rig draws him: his own sleeve, its top cut off square at the joint, the mantle's edge over it
const elem = kind => function elementalist(h, X) { const { J } = h, S0 = J.upperarm_n.pivot, E0 = J.forearm_n.pivot, u = norm(sub(E0, S0)), n = [-u[1], u[0]], a = add(S0, mul(u, 2)), id = uid(), A = figLike(h.f); cap(A, X.at('torso', S0), X.at('upperarm_n', E0), kind, { k: 0.86 });
  A.defs.push(`<clipPath id="${id}"><path d="${P2([add(a, mul(n, 90)), add(add(a, mul(n, 90)), mul(u, 500)), add(add(a, mul(n, -90)), mul(u, 500)), add(a, mul(n, -90))])}"/></clipPath>`);
  return { rep: { upperarm_n: { each: r => `<g clip-path="url(#${id})">${r.body}</g>`, last: wobG(h.f.o.seed, A.out.join('\n')) } }, defs: A.defs }; };
const MEND = { hexweaver, elementalist: elem('mantle'), elementalist_prismatic: elem('cope') }; for (const c of ['fire', 'frost', 'lightning', 'water', 'toxin', 'void']) { MEND['elementalist_' + c] = MEND.elementalist; MEND['elementalist_prismatic_' + c] = MEND.elementalist_prismatic; }
function mend(h, key, pose, o = {}) { if (!MEND[key] || process.env.JOINT_OFF) return h;
  try { const { f, J } = h, wrap = /^<g transform="([^"]*)">/.exec(h.body)[1]; if (pose.vary && pose.vary[key]) pose = Object.assign({}, pose, pose.vary[key]);
    const chain = b => { const c = []; while (b && J[b]) { c.push(b); b = J[b].parent; } return c.reverse(); }, ops = b => (b === 'root' || !J[b] ? [] : chain(b).filter(q => pose[q]).map(q => `rotate(${pose[q]} ${J[q].pivot[0]} ${J[q].pivot[1]})`));
    const at = (bone, p) => { let q = p.slice(0, 2); for (const b of chain(bone).reverse()) if (pose[b]) q = add(J[b].pivot, rot(sub(q, J[b].pivot), pose[b] * D2)); return q; }, inG = (b, s) => { const t = ops(b); return t.length ? `<g transform="${t.join(' ')}">${s}</g>` : s; };
    const runs = f.runs(), iU = runs.findIndex(r => r.bone === 'upperarm_n'), turn = b => chain(b).reduce((a, q) => a + (pose[q] || 0), 0), ext = f.marks.map((m, k) => ({ bone: m.bone, i: m.i, e: k + 1 < f.marks.length ? f.marks[k + 1].i : f.out.length })).filter(m => m.e > m.i), inv = (bone, p) => { let q = p; for (const b of chain(bone)) if (pose[b]) q = add(J[b].pivot, rot(sub(q, J[b].pivot), -pose[b] * D2)); return q; }, X = { at, inv, pose, turn, only: o.only, torsoTurn: turn('torso'), items: (b, k) => { const m = ext.filter(q => q.bone === b)[k]; return f.out.slice(m.i, m.e); } };
    if (key === 'hexweaver' && iU > 0 && runs[iU - 1].bone === 'torso') { const m = f.marks.filter(q => q.bone === 'torso').pop(), e = f.marks[f.marks.indexOf(m) + 1].i, it = f.out.slice(m.i, e).filter(s => !/^<circle/.test(s) && !/stroke-width="1"[^>]*opacity="0.5"/.test(s)); X.plate = inG('torso', wobG(f.o.seed, it.join('\n'))); X.plateLow = inG('torso', wobG(f.o.seed, [it[0], ...it.slice(-5)].join('\n'))); }
    const M = MEND[key](h, X), done = {}, last = {}; for (const r of runs) last[r.bone] = r; let body = '';   // R: { first (posed, once), each (a run of the rig's own, changed), last (posed, after the bone's last run) }
    for (const r of runs) { if ((o.hide || []).includes(r.bone) || (o.only && !o.only.includes(r.bone))) continue; const R = M.rep[r.bone];
      if (!R) { body += inG(r.bone, r.body); continue; } if (R.each) body += inG(r.bone, R.each(r)); if (R.first && !done[r.bone]) body += R.first; done[r.bone] = 1; if (R.last && r === last[r.bone]) body += R.last; }
    return Object.assign({}, h, { body: `<g transform="${wrap}">${body}</g>`, defs: h.defs + '\n' + M.defs.join('\n') });
  } catch (e) { if (process.env.JOINT_DEBUG) throw e; return h; } }   // never stops a render: the rig as it was
module.exports = { mend, cap, soft, whole, rooted, farCap, KIND, figLike };
