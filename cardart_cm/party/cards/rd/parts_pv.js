'use strict';
// Helpers for the Pursuivant batch (pv). Nothing here draws a body part: hands and arms are the rig's.
//   hero(C, pose, o)   the pursuivant rig posed and probed: R.fist(s), R.fa(s), R.put(), R.over(bones), plus the crossbow's
//                      measured points (R.bow: butt, nut, tip, prodN, prodF, bolt) on the card
//   reach(C, base, s, target, o, ranges)   arm angles that put the fist of side s nearest a card point (cached)
const K = require('./r2kit'), P = require('./r2parts'), { hy, f, poly, smooth, INK } = K;
const { rigFig } = require('./rig');
const fs = require('fs');
const g = v => (Math.round(v * 10000) / 10000).toString();
const cen = pts => [pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length];
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const CLS = 'pursuivant';
function heroM(C, cls, pose, o = {}) { const Kit = require('./kit'), oo = { at: o.at, scale: o.scale ?? 1.1, rot: o.rot ?? C.tilt ?? 0, hide: o.hide || [], mirror: true };
  const R = rigFig(new Kit.Card('x', { back: false }), cls, pose, oo); R.draw = () => rigFig(C, cls, pose, Object.assign({ filter: 'url(#fig)' }, oo)); return R; }
function hero(C, pose, o = {}) {
  const cls = o.cls || CLS, opts = Object.assign({}, o); delete opts.cls; delete opts.bow; delete opts.skip;
  // o.free: the figure turned by o.rot exactly (hy.hero clamps rotation to the card's tilt): for prone or rolled figures
  const R = opts.free ? (() => { const Kit = require('./kit'), oo = { at: opts.at, scale: opts.scale ?? 1.1, rot: opts.rot ?? 0, hide: opts.hide || [], mirror: !!opts.mirror }; const r = rigFig(new Kit.Card('x', { back: false }), cls, pose, oo); r.draw = () => rigFig(C, cls, pose, Object.assign({ filter: 'url(#fig)' }, oo)); return r; })()
    : opts.mirror ? heroM(C, cls, pose, opts) : hy.heroProbe(C, cls, pose, opts);
  R.fist = s => cen(R.pts('hand_' + s));
  R.fa = s => ang(R.J('forearm_' + s), R.J('hand_' + s));
  const fo = { hide: o.hide || [], skip: o.skip || [], bow: o.bow || 'spanned' };
  R.put = () => module.exports.figDraw(C, R, pose, fo);
  R.over = bones => module.exports.figDraw(C, R, pose, Object.assign({}, fo, { only: bones }));
  return R;
}
const RC_FILE = '/home/claude/cardart_cm/out/pv/reach_cache.json';
let RC = null;
function reach(C, base, s, target, o = {}, { ua = [-180, 180, 10], fa = [-150, 150, 10], score } = {}) {
  if (!RC) { try { RC = JSON.parse(fs.readFileSync(RC_FILE, 'utf8')); } catch (e) { RC = {}; } }
  const key = JSON.stringify([C.cardId || C.id, C.tilt, base, s, target.map(v => Math.round(v * 10) / 10), o, ua, fa, score ? score.toString() : 0]);
  if (RC[key]) return RC[key];
  let best = null;
  for (let u = ua[0]; u <= ua[1]; u += ua[2]) for (let a = fa[0]; a <= fa[1]; a += fa[2]) {
    const pose = Object.assign({}, base, { ['upperarm_' + s]: u, ['forearm_' + s]: a });
    const R = hero(C, pose, o);
    const q = R.fist(s); let d = Math.hypot(q[0] - target[0], q[1] - target[1]);
    const mx = q => o.mirror ? [-q[0], q[1]] : q;   // the checks are written for a right-facing figure
    const sh = mx(R.J('upperarm_' + s)), el = mx(R.J('forearm_' + s)), wr = mx(R.J('hand_' + s)), bend = ((ang(el, wr) - ang(sh, el)) % 360 + 540) % 360 - 180;
    if (bend < (o.bend || [-145, 0])[0] || bend > (o.bend || [-145, 0])[1]) d += 1000;
    const down = ang(mx(R.J('head')), mx(R.J('torso'))), shd = -(((ang(sh, el) - down) % 360 + 540) % 360 - 180);
    if (shd < -60 || shd > 175) d += 1000;
    if (score) d += score(R, pose);
    if (!best || d < best.d) best = { d, pose, q };
  }
  RC[key] = best; try { fs.writeFileSync(RC_FILE, JSON.stringify(RC)); } catch (e) {}
  return best;
}
module.exports = { hero, heroM, reach, cen, ang, lerp2, g };
// ---- the crossbow, measured from hero_pursuivant.js (figure space, rest): the tiller runs from the butt BT along cb
// (-26 deg on screen); a point x head-heights along it is at(x). Spanned: nut at 2.65, prod (bow) at 3.4, stirrup 3.4..4.1,
// bolt in its groove 11 px above the tiller's axis from the nut to its head at ~3.9. All mapped through the crossbow bone.
const CB = [Math.cos(-26 * Math.PI / 180), Math.sin(-26 * Math.PI / 180)], CN = [-CB[1], CB[0]], UH = 101.28 * 0.847;
const BT0 = [360.53 - CB[0] * 0.8 * UH, 467.77 - CB[1] * 0.8 * UH];
const bowAt = (x, y = 0) => [BT0[0] + CB[0] * x * UH + CN[0] * y, BT0[1] + CB[1] * x * UH + CN[1] * y];
function bow(R) { const m = (x, y) => R.P('crossbow', bowAt(x, y));
  return { butt: m(0, 0), wrist: m(0.8, 0), nut: m(2.65, -6), prod: m(3.4, 0), stir: m(4.1, 0), boltTail: m(2.67, -11), boltTip: m(3.9, -11), at: m,
    dir: (() => { const a = m(0, 0), b = m(4, 0), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })() }; }
module.exports.bow = bow; module.exports.bowAt = bowAt;
const rotAbout = (p, c, d) => { const r = d * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };
const wrapD = d => ((d % 360) + 540) % 360 - 180;
// aim the crossbow: find the near arm (upperarm_n, forearm_n) and the wrist turn (hand_n: the fist and the bow turn
// together, so the grip never slides) that put the bow's BUTT on card point `butt` with the tiller at `deg` (screen
// degrees, 0 = level toward the foes, negative = muzzle up); then solve the far arm so its cradling hand sits under the
// fore-end exactly where it sits at rest (the hand turned to match). Returns { pose, R, B, d } (d: butt miss in px).
// key point: o.key, 'butt' (default) or another bow point name ('wrist', 'nut') to place instead of the butt.
const AC_FILE = '/home/claude/cardart_cm/out/pv/aim_cache.json'; let AC = null;
function aim(C, base, o, { butt, deg, key = 'butt', ua = [-180, 180, 6], fa = [-160, 40, 6], wrist = [-70, 70], far = true, bend = [-150, 5], step, score, slides = [0, 0.15, 0.3, 0.45, 0.6] } = {}) {
  if (!AC) { try { AC = JSON.parse(fs.readFileSync(AC_FILE, 'utf8')); } catch (e) { AC = {}; } }
  const ck = JSON.stringify([C.cardId || C.id, C.tilt, base, o, butt.map(v => Math.round(v)), deg, key, ua, fa, wrist, far, bend, score ? score.toString() : 0, slides]);
  let res = AC[ck];
  if (!res) {
    let best = null;
    const tryN = (u, a) => {
      const pose = Object.assign({}, base, { upperarm_n: u, forearm_n: a, hand_n: 0 });
      const R = hero(C, pose, o), B = bow(R), a0 = Math.atan2(B.dir[1], B.dir[0]) * 180 / Math.PI, ct = wrapD(deg - a0), hn = o.mirror ? -ct : ct;   // a mirrored figure turns the other way on the card
      const w = R.J('hand_n'), q = rotAbout(B[key], w, ct); let d = Math.hypot(q[0] - butt[0], q[1] - butt[1]);
      if (hn < wrist[0] || hn > wrist[1]) d += 1000;
      const mx = q => o.mirror ? [-q[0], q[1]] : q, sh = mx(R.J('upperarm_n')), el = mx(R.J('forearm_n')), bd = wrapD(ang(el, mx(w)) - ang(sh, el));   // checks as for a right-facing figure
      if (bd < bend[0] || bd > bend[1]) d += 1000;
      if (score) d += score(R, pose, hn);
      if (!best || d < best.d) best = { d, pose: Object.assign({}, pose, { hand_n: hn }) };
    };
    for (let u = ua[0]; u <= ua[1]; u += ua[2]) for (let a = fa[0]; a <= fa[1]; a += fa[2]) tryN(u, a);
    { const u0 = best.pose.upperarm_n, a0 = best.pose.forearm_n, st = ua[2] / 3; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) tryN(u0 + i * st, a0 + j * st); }
    res = best;
    if (far) {   // the far hand: its fist centre relative to the bow at rest, carried to the aimed bow
      const R0 = hero(C, {}, o), B0 = bow(R0), f0 = R0.fist('f'), a0 = Math.atan2(B0.dir[1], B0.dir[0]);
      const loc = [(f0[0] - B0.butt[0]) * Math.cos(-a0) - (f0[1] - B0.butt[1]) * Math.sin(-a0), (f0[0] - B0.butt[0]) * Math.sin(-a0) + (f0[1] - B0.butt[1]) * Math.cos(-a0)];
      const Ra = hero(C, res.pose, o), Ba = bow(Ra), a1 = Math.atan2(Ba.dir[1], Ba.dir[0]), s1 = Math.hypot(Ba.stir[0] - Ba.butt[0], Ba.stir[1] - Ba.butt[1]) / Math.hypot(B0.stir[0] - B0.butt[0], B0.stir[1] - B0.butt[1]);
      const bt = (res.pose.torso || 0) + res.pose.upperarm_n + res.pose.forearm_n + res.pose.hand_n;   // the bow's turn from rest
      // the hand may slide back along the fore-end (toward the nut) by up to 0.8h when the arm cannot reach its rest place
      const L0 = Math.hypot(Ba.stir[0] - Ba.butt[0], Ba.stir[1] - Ba.butt[1]) / 4.1, ub = [Math.cos(a1), Math.sin(a1)];
      let bf = null, tgt;
      for (const k of (far === 'fixed' ? [0] : slides)) {
        const tg = [Ba.butt[0] + (loc[0] * Math.cos(a1) - loc[1] * Math.sin(a1)) * s1 - ub[0] * k * L0, Ba.butt[1] + (loc[0] * Math.sin(a1) + loc[1] * Math.cos(a1)) * s1 - ub[1] * k * L0];
        let b = null;
        const tryF = (u, a) => {
          const pose = Object.assign({}, res.pose, { upperarm_f: u, forearm_f: a, hand_f: bt - (res.pose.torso || 0) - u - a });
          const R = hero(C, pose, o), q = R.fist('f'); let d = Math.hypot(q[0] - tg[0], q[1] - tg[1]);
          const mx = q => o.mirror ? [-q[0], q[1]] : q, sh = mx(R.J('upperarm_f')), el = mx(R.J('forearm_f')), wr = mx(R.J('hand_f')), bend = wrapD(ang(el, wr) - ang(sh, el));
          if (bend < -155 || bend > 5) d += 1000;
          if (Math.abs(wrapD(pose.hand_f)) > 80) d += 1000;
          if (!b || d < b.d) b = { d, pose };
        };
        for (let u = -180; u <= 180; u += 8) for (let a = -150; a <= 60; a += 8) tryF(u, a);
        { const u0 = b.pose.upperarm_f, a0 = b.pose.forearm_f; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) tryF(u0 + i * 2, a0 + j * 2); }
        if (!bf || b.d + k * 6 < bf.d + bf.k * 6) { bf = Object.assign(b, { k }); tgt = tg; }
        if (b.d < 4) break;
      }
      res = { d: res.d, df: bf.d, slide: bf.k, pose: bf.pose, tgtF: tgt };
    }
    AC[ck] = res; try { fs.writeFileSync(AC_FILE, JSON.stringify(AC)); } catch (e) {}
  }
  const R = hero(C, res.pose, o);
  return Object.assign({}, res, { R, B: bow(R) });
}
// ---- the figure drawn by our own runner (same drawing as the rig), so that parts the rig's `hide` cannot reach can go:
//   skip: drawing runs to leave out (RUN.pavise the pavise slung on his back, RUN.guige its strap across the chest;
//         the rig's `hide` works by bone and the pavise shares the torso bone with the body)
//   bow:  'spanned' (as the rig: string on the nut, silvered bolt in the groove), 'empty' (spanned, no bolt),
//         'loosed' (no bolt, the string straight from prod tip to prod tip: just shot)
// The draw calls are dropped or changed by the source line they come from (hero_pursuivant.js), so a change to that file's
// crossbow block must be checked here (the line numbers are listed in SRC below).
const SRC = { strF: 614, strN: 720, bolt: [640, 642, 643, 644, 645, 646, 647, 649, 650, 652] };
const RUN = { pavise: 0, guige: 16 };
function buildFig(key, pose, { hide = [], only, skip = [], bow = 'spanned', runMask = {} } = {}) {
  const path = require('path'), E = require('../../engine');
  const Dm = require(path.join(__dirname, '..', '..', 'worlds', 'hero_pursuivant'));
  const hh = Dm.heroes.find(q => q.key === key), proto = E.Fig.prototype, orig = {}, M = ['line', 'part', 'flat', 'rivet'];
  let tips = {};
  const lineOf = () => { const m = /hero_pursuivant\.js:(\d+)/.exec(new Error().stack); return m ? +m[1] : 0; };
  for (const k of M) { orig[k] = proto[k]; proto[k] = function (...a) { const L = lineOf();
    if (bow !== 'spanned' && SRC.bolt.includes(L)) return this;
    if (bow === 'loosed' && (L === SRC.strF || L === SRC.strN)) { tips[L === SRC.strF ? 'f' : 'n'] = a[0][0];
      if (L === SRC.strN && k === 'line' && tips.f) return orig.line.call(this, [tips.n, tips.f], a[1], a[2], a[3]);
      return this; }
    return orig[k].apply(this, a); }; }
  let fg; try { fg = hh.build(); } finally { for (const k of M) proto[k] = orig[k]; }
  const J = fg.joints, chain = b => { const c = []; while (b && J[b]) { c.push(b); b = J[b].parent; } return c.reverse(); };
  let body = ''; fg.runs().forEach((run, i) => { if (skip.includes(i) || hide.includes(run.bone) || (only && !only.includes(run.bone))) return;
    const ops = run.bone === 'root' || !J[run.bone] ? [] : chain(run.bone).filter(b => pose[b]).map(b => `rotate(${pose[b]} ${J[b].pivot[0]} ${J[b].pivot[1]})`);
    const rb = ops.length ? `<g transform="${ops.join(' ')}">${run.body}</g>` : run.body; body += runMask[i] ? `<g mask="url(#${runMask[i]})">${rb}</g>` : rb; });
  return { body, defs: fg.sharedDefs() + fg.defs.join('\n'), J };
}
// draw it where probe R put it (R's own transform, read back from R.map), lit, with the figure halo
function figDraw(C, R, pose, o = {}) {
  let b = buildFig(R.key || CLS, pose, o); const A0 = b.J.pelvis.pivot, at = R.map(A0), v = R.map([A0[0] + 100, A0[1]]), w = R.map([A0[0], A0[1] + 100]);
  const sx = Math.hypot(v[0] - at[0], v[1] - at[1]) / 100, sy = Math.hypot(w[0] - at[0], w[1] - at[1]) / 100, mir = ((v[0] - at[0]) * (w[1] - at[1]) - (v[1] - at[1]) * (w[0] - at[0])) < 0;
  const r = Math.atan2(mir ? -(v[1] - at[1]) : v[1] - at[1], mir ? -(v[0] - at[0]) : v[0] - at[0]) * 180 / Math.PI;
  C.def(b.defs);
  // o.cut: { run index: polygon in card points } taken out of that ONE run of the rig (a stray point of a sleeve), before the
  // halo and rim are made, so nothing else is touched and no edge shows
  if (o.cut) { const M = [[(v[0] - at[0]) / 100, (w[0] - at[0]) / 100], [(v[1] - at[1]) / 100, (w[1] - at[1]) / 100]], dt = M[0][0] * M[1][1] - M[0][1] * M[1][0], inv = p => { const x = p[0] - at[0], y = p[1] - at[1]; return [A0[0] + (M[1][1] * x - M[0][1] * y) / dt, A0[1] + (-M[1][0] * x + M[0][0] * y) / dt]; }, runMask = {};
    for (const [i, q] of Object.entries(o.cut)) { const id = runMask[i] = 'ct' + C.id_(); C.def(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000"><rect x="-3000" y="-3000" width="6000" height="6000" fill="#fff"/><path d="M${q.map(p => inv(p).map(g).join(',')).join('L')}Z" fill="#000"/></mask>`); } b = buildFig(R.key || CLS, pose, Object.assign({}, o, { runMask })); }
  K.lit(C, () => C.raw(`<g transform="translate(${g(at[0])},${g(at[1])}) rotate(${g(r)}) scale(${g(mir ? -sx : sx)},${g(sy)}) translate(${g(-A0[0])},${g(-A0[1])})"${o.filter === null ? '' : ' filter="url(#fig)"'}>${b.body}</g>`));
}
Object.assign(module.exports, { aim, buildFig, figDraw, RUN, SRC, rotAbout, wrapD });
// ---- blockout placeholders (PLAN step only; never in a finished card): a flat shape with an ink edge and a label
function blk(C, pts, col, label, { close = true, w = 3 } = {}) {
  const d = 'M' + pts.map(p => g(p[0]) + ',' + g(p[1])).join('L') + (close ? 'Z' : '');
  C.raw(`<path d="${d}" fill="${close ? col : 'none'}" stroke="${close ? '#111' : col}" stroke-width="${close ? 2.5 : w}" opacity="0.85"/>`);
  if (label) { const c = cen(pts); C.raw(`<text x="${g(c[0])}" y="${g(c[1])}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" font-size="15" text-anchor="middle">${label}</text>`); }
}
const ellP = (c, rx, ry, a = 0, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry, r = a * Math.PI / 180; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; });
const LOGF = '/home/claude/cardart_cm/out/pv/log.txt';
const log = (id, m) => fs.appendFileSync(LOGF, id + ' ' + m + '\n');
Object.assign(module.exports, { blk, ellP, log });
// ---- a crossbow bolt (quarrel), tip at card point `tip`, flying along dir; L its whole length. Local frame: +x forward,
// the tip at 0. Shaft of turned ash (inked, a shade side below, a lit streak above), two stiff vanes of leather near the
// tail seen side-on (one above, one below, low and long, as a bolt's are), the head forged on a socket:
//   head 'iron' (plain, dark steel, a pyramidal point with a lit upper facet), 'heavy' (a big square-section iron head,
//   thicker shaft), 'silver' (bright silver with a hard glint).
// keep: [from, to] distances back from the tip to draw (for a bolt through a body: draw the two visible lengths).
function bolt(C, tip, dir, L = 140, { head = 'iron', w = 7, keep = [0, 1e9], vane = '#c8b48a', shaft = '#a8824e', halo = 0 } = {}) {
  const l = Math.hypot(dir[0], dir[1]), an = Math.atan2(dir[1] / l, dir[0] / l) * 180 / Math.PI;
  const H = head === 'heavy' ? L * 0.26 : head === 'broad' ? L * 0.24 : L * 0.2, hw = head === 'heavy' ? w * 1.55 : head === 'broad' ? w * 2.6 : w * 1.15, cid = 'bk' + C.id_();
  P.at(C, tip, an, 1, C2 => {
    C2.def(`<clipPath id="${cid}"><rect x="${-keep[1]}" y="-60" width="${keep[1] - keep[0]}" height="120"/></clipPath>`);
    C2.raw(`<g clip-path="url(#${cid})">`);
    const r = w / 2;
    // a pale rim of the card's light round it, so it does not sink into a dark cloak (FAULTS 2)
    if (halo) C2.raw(`<path d="M${-L - 3},0L${-H},0" stroke="#efe2c6" stroke-width="${f(w + 2 * halo)}" stroke-linecap="round" opacity="0.4"/><path d="M${-H - 2},${-hw - halo}L${halo},0L${-H - 2},${hw + halo}Z" fill="#efe2c6" opacity="0.4"/>`);
    // shaft
    C2.cel(`M${-H + 2},${-r}L${-L},${-r * 0.9}L${-L},${r * 0.9}L${-H + 2},${r}Z`, shaft, { w: 2.6, shadow: `M${-H},${r * 0.15}L${-L},${r * 0.15}L${-L},${r + 2}L${-H},${r + 2}Z`, hatch: 0, tone: 0.12, rough: false });
    C2.raw(`<path d="M${-H - 4},${-r * 0.45}L${-L + 8},${-r * 0.4}" stroke="#f0dcb0" stroke-width="${f(Math.max(1, w * 0.18))}" opacity="0.75"/>`);
    // vanes: long, low, cut square at the back, set a little in from the nock
    const v0 = -L + w * 0.8, v1 = -L + L * 0.4, vh = w * 1.15;
    for (const sg of [-1, 1]) C2.cel(`M${v1},${sg * r * 0.8}C${v1 - (v1 - v0) * 0.45},${sg * (r + vh * 0.55)} ${v0 + (v1 - v0) * 0.2},${sg * (r + vh)} ${v0 + 3},${sg * (r + vh)}L${v0 - 2},${sg * (r + vh * 0.7)}L${v0},${sg * r * 0.8}Z`, Array.isArray(vane) ? vane[sg > 0 ? 1 : 0] : vane, { w: 2, tone: 0.1, rough: false, hatch: 0, shadow: sg > 0 ? `M${v1},${r * 0.2}L${v0},${r * 0.2}L${v0},${r + vh + 2}L${v1},${r + vh + 2}Z` : undefined });
    C2.raw(`<path d="M${v1 - 4},${-r - 2}L${v0 + 4},${-r - vh * 0.8}" stroke="#f4ead0" stroke-width="1.1" opacity="0.6"/>`);
    // a binding of thread just ahead of the vanes, the nock at the tail
    C2.raw(`<path d="M${v1 + 2},${-r - 0.5}L${v1 + 2},${r + 0.5}M${v1 + 5},${-r - 0.5}L${v1 + 5},${r + 0.5}" stroke="#2a1a10" stroke-width="1.6"/><path d="M${-L},${-r * 0.9}L${-L - 3},${-r * 0.6}L${-L - 3},${r * 0.6}L${-L},${r * 0.9}" fill="#3a2a1a" stroke="${INK}" stroke-width="1.4"/>`);
    // head
    const met = head === 'silver' ? { b: '#c8ced2', d: '#6a7278', l: '#ffffff' } : { b: '#949aa0', d: '#3a3f44', l: '#e8ecf0' };
    const sk = -H, sock = `M${sk - 4},${-r * 1.05}L${sk + H * 0.35},${-hw * 0.62}L${sk + H * 0.35},${hw * 0.62}L${sk - 4},${r * 1.05}Z`;
    C2.cel(sock, met.d, { w: 2.2, tone: 0.1, hatch: 0, rough: false });
    // a broadhead: a wide flat blade, its two edges running back from the point to barbs swept back past the socket
    const pt = head === 'broad' ? `M${sk - H * 0.18},${-hw}L${sk + H * 0.3},${-hw * 0.55}L0,0L${sk + H * 0.3},${hw * 0.55}L${sk - H * 0.18},${hw}L${sk + H * 0.1},${r * 1.1}L${sk + H * 0.1},${-r * 1.1}Z` : `M${sk + H * 0.32},${-hw}L0,0L${sk + H * 0.32},${hw}Z`;
    C2.cel(pt, met.b, { w: 2.4, tone: 0.08, hatch: 0, rough: false, shadow: `M${sk - H * 0.3},0L0,0L${sk - H * 0.3},${hw * 1.2}Z` });
    C2.raw(`<path d="M${sk + H * 0.36},${-hw * 0.82}L${-2},${-0.6}" stroke="${met.l}" stroke-width="${head === 'silver' ? 2 : 1.4}" opacity="0.95"/><path d="M${sk + H * 0.34},0L-1,0" stroke="${met.d}" stroke-width="1" opacity="0.8"/>`);
    if (head === 'heavy') C2.raw(`<path d="M${sk + H * 0.06},${-hw * 0.6}L${sk + H * 0.06},${hw * 0.6}" stroke="${INK}" stroke-width="1.6"/>`);
    C2.raw('</g>');
  });
  const u = [dir[0] / l, dir[1] / l];
  return { tail: [tip[0] - u[0] * L, tip[1] - u[1] * L], at: d => [tip[0] - u[0] * d, tip[1] - u[1] * d], u };
}
// speed: a few soft dry strokes trailing back from p against u (the line a bolt came along), thinning out
function trailBack(C, p, u, len = 160, { n = 3, spread = 10, col = '#e8dcc4', op = 0.35 } = {}) { const nn = [-u[1], u[0]];
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * spread, L = len * (0.6 + 0.4 * ((i * 7) % 3) / 2), s0 = [p[0] + nn[0] * o, p[1] + nn[1] * o];
    P.dry(C, [s0, [s0[0] - u[0] * L * 0.5, s0[1] - u[1] * L * 0.5], [s0[0] - u[0] * L, s0[1] - u[1] * L]], 4 - Math.abs(o) * 0.12, col, { dry: 1, body: false, op: op * (1 - Math.abs(o) / (spread * n)), bristles: 3 }); } }
// sparks off struck steel at p, thrown out round direction d (unit) within +-sp degrees: short orange-to-white streaks,
// a hot white heart, a few loose sparks (orange, never red)
function sparks(C, p, d, R = 70, { n = 11, sp = 70, seed = 1 } = {}) { let z = seed * 9301 + 49297; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  C.glow(p[0], p[1], R * 1.3, '#ffb050', 0.55);
  const a0 = Math.atan2(d[1], d[0]);
  for (let i = 0; i < n; i++) { const a = a0 + (rnd() - 0.5) * 2 * sp * Math.PI / 180, L = R * (0.35 + rnd() * 0.75), q0 = [p[0] + Math.cos(a) * L * 0.15, p[1] + Math.sin(a) * L * 0.15], q1 = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L + L * L * 0.0016];
    const qm = [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2 + L * 0.03];
    C.raw(`<path d="M${f(q0[0])},${f(q0[1])}Q${f(qm[0])},${f(qm[1])} ${f(q1[0])},${f(q1[1])}" stroke="#d87a22" stroke-width="${f(2.6 + rnd() * 1.6)}" stroke-linecap="round" fill="none" opacity="0.9"/><path d="M${f(q0[0])},${f(q0[1])}Q${f(qm[0])},${f(qm[1])} ${f((q0[0] + q1[0] * 2) / 3)},${f((q0[1] + q1[1] * 2) / 3)}" stroke="#fff2c0" stroke-width="1.4" stroke-linecap="round" fill="none"/>`); }
  C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.14)}" fill="#fff6d8"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R * 0.24)}" fill="#ffc46a" opacity="0.5"/>`); }
// where the line p + t*u crosses a closed polygon: sorted t values
function crossings(poly, p, u) { const ts = [];
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], e = [b[0] - a[0], b[1] - a[1]], den = u[0] * e[1] - u[1] * e[0]; if (Math.abs(den) < 1e-9) continue;
    const w = [a[0] - p[0], a[1] - p[1]], t = (w[0] * e[1] - w[1] * e[0]) / den, s = (w[0] * u[1] - w[1] * u[0]) / den; if (s >= 0 && s <= 1) ts.push(t); }
  return ts.sort((x, y) => x - y); }
Object.assign(module.exports, { bolt, trailBack, sparks, crossings });
// cloth torn outward where something has burst through a cloak at p, going along u: a few ragged flaps of the cloak's
// own dark cloth bent out along u, each with a lit edge, and threads
function tear(C, p, u, R = 26, { col = '#1e1714', lit = '#8a7660', n = 4, seed = 2 } = {}) { const nn = [-u[1], u[0]];
  for (let i = 0; i < n; i++) { const o = (i / (n - 1) - 0.5) * R * 1.3, len = R * (0.6 + ((i * 37 + seed) % 5) / 8), b0 = [p[0] + nn[0] * o * 0.6, p[1] + nn[1] * o * 0.6], b1 = [p[0] + nn[0] * (o * 0.6 + 7), p[1] + nn[1] * (o * 0.6 + 7)], tp = [p[0] + u[0] * len + nn[0] * o * 1.25, p[1] + u[1] * len + nn[1] * o * 1.25];
    C.cel(`M${f(b0[0])},${f(b0[1])}L${f(tp[0])},${f(tp[1])}L${f(b1[0])},${f(b1[1])}Z`, col, { w: 1.8, tone: 0.1, hatch: 0, rough: true });
    C.raw(`<path d="M${f(b0[0])},${f(b0[1])}L${f(tp[0])},${f(tp[1])}" stroke="${lit}" stroke-width="1.3" opacity="0.8"/>`); } }
module.exports.tear = tear;
// ---- a foe's arm drawn as a limb, in the foes' own silhouette style (hy.foe: a dark fill with the card's light as a
// rim): shoulder -> elbow -> wrist with a real taper (a fuller upper arm, the forearm swelling below the elbow and
// narrowing to the wrist) and a hand: 'fist' (closed), 'open' (palm and splayed fingers, e.g. a grip just lost) or
// 'grip' (fingers curled round a handle running along gdir). k = the foe's scale (h/600). Returns the forearm's line
// (el, wr), the hand's centre and a point at t along the forearm (for a fist closing round it).
function foeArm(C, sh, el, wr, k = 0.85, { hand = 'fist', gdir, back = false, dark } = {}) {
  const DK = require('../dyn_kit'), pal = C.pal, D = DK.mix(DK.mix(pal[1], pal[0], 0.3), '#000000', dark ?? (back ? 0.4 : 0.1));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], nrm = v => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
  const u1 = nrm(sub(el, sh)), u2 = nrm(sub(wr, el)), n1 = [-u1[1], u1[0]], n2 = [-u2[1], u2[0]];
  const L = [], R = [];
  const push = (p, n, r) => { L.push([p[0] + n[0] * r, p[1] + n[1] * r]); R.push([p[0] - n[0] * r, p[1] - n[1] * r]); };
  for (let i = 0; i <= 5; i++) { const t = i / 5; push(lerp2(sh, el, t), n1, (31 - 7 * t) * k * (i === 0 ? 1.05 : 1)); }
  const ne = nrm([n1[0] + n2[0], n1[1] + n2[1]]); push(el, ne, 23 * k);
  for (let i = 1; i <= 6; i++) { const t = i / 6; push(lerp2(el, wr, t), n2, (23 + 4 * Math.sin(Math.PI * Math.min(1, t * 1.6)) - 11 * t) * k); }
  if (hy.CLOAK()) {   // the draped foe's arm: a loose sleeve and a real hand on the same shoulder, elbow and wrist
    sleeve(C, sh, el, wr, k * 0.92, { col: hy.cloakCol(C, back), rim: pal[3], op: back ? 0.45 : 0.8, hand: hand === 'open' ? 'open' : 'fist', drop: 20, lw: 3, flip: (el[0] - sh[0]) * (wr[1] - el[1]) - (el[1] - sh[1]) * (wr[0] - el[0]) < 0 });
    return { el, wr, hand: [wr[0] + u2[0] * 15 * k, wr[1] + u2[1] * 15 * k], u: u2, n: n2, at: t => lerp2(el, wr, t) }; }
  const armP = [...L, ...R.slice().reverse()];
  const d = K.smooth(armP, true, 0.6);
  // the hand, beyond the wrist along the forearm
  const hc = [wr[0] + u2[0] * 15 * k, wr[1] + u2[1] * 15 * k], hs = [];
  let handD = '';
  if (hand === 'open') {   // a flat palm and four splayed fingers, the thumb off to one side
    const pts = []; const pr = (a, b) => [hc[0] + u2[0] * a * k + n2[0] * b * k, hc[1] + u2[1] * a * k + n2[1] * b * k];
    pts.push(pr(-8, -15), pr(8, -17), pr(30, -22), pr(36, -17), pr(16, -9), pr(40, -9), pr(44, -3), pr(18, 0), pr(40, 5), pr(42, 11), pr(17, 8), pr(32, 15), pr(31, 21), pr(10, 16), pr(-2, 26), pr(-9, 22), pr(-8, 14));
    handD = K.smooth(pts, true, 0.35);
  } else {   // a fist: a rounded block, the knuckles as a row of bumps on its far side, the thumb across
    const pr = (a, b) => [hc[0] + u2[0] * a * k + n2[0] * b * k, hc[1] + u2[1] * a * k + n2[1] * b * k];
    handD = K.smooth([pr(-10, -16), pr(6, -19), pr(18, -17), pr(24, -10), pr(26, -2), pr(25, 6), pr(22, 13), pr(12, 18), pr(-2, 17), pr(-10, 14)], true, 0.7);
  }
  C.raw(`<g><path d="${d}" fill="${D}" stroke="${pal[3]}" stroke-width="5" stroke-opacity="${back ? 0.3 : 0.6}" stroke-linejoin="round"/><path d="${handD}" fill="${D}" stroke="${pal[3]}" stroke-width="4" stroke-opacity="${back ? 0.3 : 0.6}" stroke-linejoin="round"/><path d="${d}" fill="${D}"/>`
    + `<path d="M${f(L[L.length - 2][0])},${f(L[L.length - 2][1])}L${f(L[L.length - 1][0])},${f(L[L.length - 1][1])}" stroke="none"/></g>`);
  // a soft lit edge along the arm's upper side (toward the card's light) and the knuckles' lit edge: form, not a flat bar
  C.raw(`<path d="M${L.slice(1, -1).map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${pal[3]}" stroke-width="2.4" fill="none" opacity="0.35" stroke-linecap="round"/>`);
  if (hand !== 'open') { const pr = (a, b) => [hc[0] + u2[0] * a * k + n2[0] * b * k, hc[1] + u2[1] * a * k + n2[1] * b * k];
    C.raw(`<path d="M${[pr(20, -12), pr(24, -4), pr(24, 4), pr(20, 11)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${pal[3]}" stroke-width="1.6" fill="none" opacity="0.5"/><path d="M${[pr(2, -14), pr(14, -4), pr(18, 6)].map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#000" stroke-width="2" fill="none" opacity="0.35"/>`); }
  return { el, wr, hand: hc, u: u2, n: n2, at: t => lerp2(el, wr, t) };
}
module.exports.foeArm = foeArm;
// the crossbow alone (the rig's own drawing, only: crossbow), placed with its butt at card point `butt` and its tiller
// at `deg` (screen degrees, 0 = pointing right, 90 = straight down), at scale s; not clamped to the card's tilt.
// Returns { R (probe for figDraw), B (bow points), draw(o) } ; draw({ bow: 'empty' | 'loosed' | 'spanned' }).
function bowPiece(C, butt, deg, s, { mirror = false } = {}) { const Kit = require('./kit');
  const P0 = rigFig(new Kit.Card('x', { back: false }), CLS, {}, { at: [0, 0], scale: s, rot: 0, mirror }), b0 = bow(P0), a0 = Math.atan2(b0.dir[1], b0.dir[0]) * 180 / Math.PI;
  const r = (mirror ? -1 : 1) * 0 + (deg - a0);
  const P1 = rigFig(new Kit.Card('x', { back: false }), CLS, {}, { at: [0, 0], scale: s, rot: r, mirror }), b1 = bow(P1);
  const R = rigFig(new Kit.Card('x', { back: false }), CLS, {}, { at: [butt[0] - b1.butt[0], butt[1] - b1.butt[1]], scale: s, rot: r, mirror });
  return { R, B: bow(R), draw: (o = {}) => figDraw(C, R, {}, Object.assign({ only: ['crossbow'] }, o)) }; }
module.exports.bowPiece = bowPiece;
// ---- a flat bar with volume, in card points (forged iron, a wooden tiller, a strap): pts its centre line, ws its
// width at each point (a number for all). Its thickness shows as a strip on the side away from the light (offset `t`
// toward `down`, a unit card vector), its face shaded across (lit toward the light's edge, darker toward the other), a
// lit edge, a dark edge, a few dents or grain marks. pal: { base, dark, lite, edge }. Returns { up, dn } edges.
const PAL = { iron: { base: '#4a4e52', dark: '#1a1c1e', lite: '#a8aeb4', edge: '#dfe4e8' }, wood: { base: '#6a4a32', dark: '#2a1a0e', lite: '#a88262', edge: '#d0a878' }, steel: { base: '#7f868d', dark: '#2e3236', lite: '#c8ced4', edge: '#f0f4f6' } };
function fbar(C, pts, ws, { pal = PAL.iron, t = 8, down = [0.3, 0.95], dents = 0, grain = 0, seed = 1, ink = 2.6 } = {}) {
  const n = pts.length, W = i => Array.isArray(ws) ? ws[i] : ws;
  const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
  // 'up' is the side toward the light (screen up-right)
  const sgn = (() => { const q = nrm(Math.floor(n / 2)); return (q[0] * 0.5 - q[1] * 0.85) >= 0 ? 1 : -1; })();
  const up = pts.map((p, i) => { const q = nrm(i); return [p[0] + sgn * q[0] * W(i) / 2, p[1] + sgn * q[1] * W(i) / 2]; });
  const dn = pts.map((p, i) => { const q = nrm(i); return [p[0] - sgn * q[0] * W(i) / 2, p[1] - sgn * q[1] * W(i) / 2]; });
  const Dp = (a, z = true) => 'M' + a.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  if (t > 0) { const side = [...dn, ...dn.slice().reverse().map(p => [p[0] + down[0] * t, p[1] + down[1] * t])];
    C.raw(`<path d="${Dp(side)}" fill="${pal.dark}" stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"/>`); }
  const m = Math.floor(n / 2), gid = 'fb' + C.id_();
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(up[m][0])}" y1="${f(up[m][1])}" x2="${f(dn[m][0])}" y2="${f(dn[m][1])}"><stop offset="0" stop-color="${pal.lite}"/><stop offset="0.4" stop-color="${pal.base}"/><stop offset="1" stop-color="${pal.dark}"/></linearGradient>`);
  C.raw(`<path d="${Dp([...up, ...dn.slice().reverse()])}" fill="url(#${gid})" stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"/>`);
  let z = Math.abs(seed * 131) + 7; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < grain; k++) { const o = (rnd() - 0.5) * 0.8, a = Math.floor(rnd() * n * 0.4), b = Math.min(n - 1, a + 2 + Math.floor(rnd() * n * 0.6)); const L = []; for (let i = a; i <= b; i++) L.push(lerp2(up[i], dn[i], 0.5 + o));
    C.raw(`<path d="${Dp(L, false)}" stroke="${pal.dark}" stroke-width="1.1" fill="none" opacity="0.5"/>`); }
  for (let k = 0; k < dents; k++) { const i = Math.floor(rnd() * (n - 1)), c = lerp2(up[i], dn[i], 0.3 + rnd() * 0.4), r = 2.2 + rnd() * 2.6;
    C.raw(`<path d="M${f(c[0] - r)},${f(c[1])}A${f(r)},${f(r * 0.6)} 0 0 1 ${f(c[0] + r)},${f(c[1])}" stroke="${pal.dark}" stroke-width="1.2" fill="none" opacity="0.7"/><path d="M${f(c[0] - r)},${f(c[1] + 0.6)}A${f(r)},${f(r * 0.6)} 0 0 0 ${f(c[0] + r)},${f(c[1] + 0.6)}" stroke="${pal.lite}" stroke-width="0.9" fill="none" opacity="0.6"/>`); }
  C.raw(`<path d="${Dp(up, false)}" stroke="${pal.edge}" stroke-width="2" fill="none" opacity="0.8" stroke-linecap="round"/>`);
  return { up, dn };
}
// a domed rivet or boss at p, radius r, lit from the upper right
function rivet(C, p, r = 5, col = '#5a5f64') { C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="${col}" stroke="${INK}" stroke-width="${f(Math.max(1, r * 0.3))}"/><circle cx="${f(p[0] + r * 0.28)}" cy="${f(p[1] - r * 0.3)}" r="${f(r * 0.38)}" fill="#e4e8ec" opacity="0.85"/><path d="M${f(p[0] - r * 0.75)},${f(p[1] + r * 0.2)}A${f(r)},${f(r)} 0 0 0 ${f(p[0] + r * 0.5)},${f(p[1] + r * 0.75)}" stroke="#101214" stroke-width="${f(Math.max(1, r * 0.25))}" fill="none" opacity="0.6"/>`); }
Object.assign(module.exports, { fbar, rivet, PAL });
// ---- a sheet of parchment held up by one corner region at `grip` (the fist), hanging down and turned to show its face
// at `turn` (0..1 of its width seen), its lower end curling forward into a roll; ink lines of writing (illegible
// strokes, never letters); a red wax seal on a ribbon from its lower edge. w, h: its size in px. lean: degrees off
// vertical (the hang). Returns { seal, bottom, poly }.
function parchment(C, grip, w, h, { turn = 0.8, lean = -8, seal = true, sway = 10 } = {}) {
  const a = lean * Math.PI / 180, dn = [Math.sin(-a), Math.cos(a)], ac = [Math.cos(a) * turn, Math.sin(a) * turn];
  const top0 = [grip[0] - ac[0] * w * 0.15, grip[1] - ac[1] * w * 0.15 - 6];
  const Pt = (x, y) => { const wob = Math.sin(y * 3.1) * 3 + Math.sin(x * 5 + y * 2) * 1.5; return [top0[0] + ac[0] * w * x + dn[0] * h * y + wob * 0.5, top0[1] + ac[1] * w * x + dn[1] * h * y + wob * 0.3]; };
  const N = 10, L = [], R2 = []; for (let i = 0; i <= N; i++) { const y = i / N * 0.86; L.push(Pt(0 + Math.sin(i * 1.7) * 0.01, y)); R2.push(Pt(1 + Math.sin(i * 2.3) * 0.012, y)); }
  const body = [...L, ...R2.slice().reverse()];
  const Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  const gid = 'pc' + C.id_(), g0 = Pt(0, 0.4), g1 = Pt(1, 0.4);
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="#b8a47c"/><stop offset="0.5" stop-color="#e4d6b2"/><stop offset="0.8" stop-color="#f2e8cc"/><stop offset="1" stop-color="#c8b48c"/></linearGradient>`);
  C.raw(`<path d="${Dp(body)}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
  // a fold crease across it and its shadowed half
  { const c0 = Pt(0, 0.42), c1 = Pt(1, 0.4); C.raw(`<path d="${Dp([c0, c1, Pt(1, 0.48), Pt(0, 0.5)])}" fill="#6a5434" opacity="0.18"/><path d="M${f(c0[0])},${f(c0[1])}L${f(c1[0])},${f(c1[1])}" stroke="#8a7450" stroke-width="1.2" opacity="0.8"/>`); }
  // the writing: rows of short, uneven ink strokes (no letters)
  for (let r = 0; r < 8; r++) { const y = 0.1 + r * 0.085; if (Math.abs(y - 0.42) < 0.03) continue; let x = 0.1 + (r === 0 ? 0.15 : 0);
    while (x < 0.86) { const l = 0.05 + ((r * 7 + x * 13) % 1) * 0.12, p0 = Pt(x, y), p1 = Pt(Math.min(0.9, x + l), y + 0.004);
      C.raw(`<path d="M${f(p0[0])},${f(p0[1])}Q${f((p0[0] + p1[0]) / 2)},${f((p0[1] + p1[1]) / 2 - 2)} ${f(p1[0])},${f(p1[1])}" stroke="#3a2a1a" stroke-width="${r === 0 ? 2.4 : 1.5}" fill="none" opacity="0.8" stroke-linecap="round"/>`); x += l + 0.05; } }
  // the lower end curls forward into a roll: a tube across the bottom, its inside showing dark
  const b0 = Pt(-0.02, 0.86), b1 = Pt(1.02, 0.86), rr = h * 0.06;
  C.raw(`<path d="${Dp([b0, b1, [b1[0] + dn[0] * rr * 2, b1[1] + dn[1] * rr * 2], [b0[0] + dn[0] * rr * 2, b0[1] + dn[1] * rr * 2]])}" fill="#d8c8a0" stroke="${INK}" stroke-width="2.2"/>`);
  C.raw(`<path d="M${f(b0[0] + dn[0] * rr)},${f(b0[1] + dn[1] * rr)}L${f(b1[0] + dn[0] * rr)},${f(b1[1] + dn[1] * rr)}" stroke="#f6eed6" stroke-width="2" opacity="0.8"/><ellipse cx="${f(b0[0] + dn[0] * rr)}" cy="${f(b0[1] + dn[1] * rr)}" rx="${f(rr * 0.5)}" ry="${f(rr)}" fill="#4a3a24" stroke="${INK}" stroke-width="1.6"/>`);
  let sl = null;
  if (seal) { const at0 = Pt(0.62, 0.86 + 0.08), sp = [at0[0] + sway, at0[1] + h * 0.2];
    C.raw(`<path d="M${f(at0[0] - 4)},${f(at0[1])}Q${f(at0[0] + sway * 0.2)},${f((at0[1] + sp[1]) / 2)} ${f(sp[0] - 3)},${f(sp[1])}" stroke="#2a0a08" stroke-width="6" fill="none"/><path d="M${f(at0[0] - 4)},${f(at0[1])}Q${f(at0[0] + sway * 0.2)},${f((at0[1] + sp[1]) / 2)} ${f(sp[0] - 3)},${f(sp[1])}" stroke="#7a1a14" stroke-width="3.6" fill="none"/>`);
    const sr = Math.max(9, w * 0.13), pts = []; for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, r = sr * (0.9 + 0.12 * Math.sin(i * 2.7)); pts.push([sp[0] + Math.cos(t) * r, sp[1] + sr * 0.6 + Math.sin(t) * r]); }
    const gs = 'sl' + C.id_(); C.def(`<radialGradient id="${gs}" cx="0.62" cy="0.32" r="0.8"><stop offset="0" stop-color="#e05a40"/><stop offset="0.5" stop-color="#9a1e14"/><stop offset="1" stop-color="#4a0a06"/></radialGradient>`);
    const sc = [sp[0], sp[1] + sr * 0.6];
    C.raw(`<path d="${Dp(pts)}" fill="url(#${gs})" stroke="${INK}" stroke-width="2"/><circle cx="${f(sc[0])}" cy="${f(sc[1])}" r="${f(sr * 0.55)}" fill="none" stroke="#5a0e0a" stroke-width="1.6"/><path d="M${f(sc[0] - sr * 0.25)},${f(sc[1] + sr * 0.2)}L${f(sc[0] - sr * 0.25)},${f(sc[1] - sr * 0.15)}A${f(sr * 0.25)},${f(sr * 0.25)} 0 0 1 ${f(sc[0] + sr * 0.25)},${f(sc[1] - sr * 0.15)}L${f(sc[0] + sr * 0.25)},${f(sc[1] + sr * 0.2)}" stroke="#5a0e0a" stroke-width="1.6" fill="none"/><ellipse cx="${f(sc[0] + sr * 0.35)}" cy="${f(sc[1] - sr * 0.4)}" rx="${f(sr * 0.22)}" ry="${f(sr * 0.14)}" fill="#ffc8b0" opacity="0.8"/>`);
    sl = sc; }
  return { seal: sl, bottom: Pt(0.5, 0.9), poly: body, Pt };
}
module.exports.parchment = parchment;
// the aspergill held in the fist of side s (its handle through the fist, the pierced ball out along deg), scale k;
// copied from pv_aspergill (passed). Returns the ball's centre and radius.
function aspergill(C, R, side, deg, k = 1) { const AL = require('./parts_al');
  const fist = R.fist(side), da = deg * Math.PI / 180, d = [Math.cos(da), Math.sin(da)], n = [-d[1], d[0]];
  const hb = [fist[0] - d[0] * 26 * k, fist[1] - d[1] * 26 * k], ht = [fist[0] + d[0] * 66 * k, fist[1] + d[1] * 66 * k], Rb2 = 23 * k, bc = [ht[0] + d[0] * (Rb2 + 4), ht[1] + d[1] * (Rb2 + 4)];
  const GLD = { col: '#9a8456', dark: '#3e321e', lite: '#e0cc94', spec: '#fff4d0' };
  AL.tube(C, [hb, lerp2(hb, ht, 0.5), ht], 13 * k, 11 * k, Object.assign({ lx: 1, w: 2.4 }, GLD));
  // a knop at the grip's end and a collar under the ball
  for (const [p, rr] of [[hb, 9], [ht, 10]]) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(rr)}" ry="${f(rr * 0.62)}" transform="rotate(${f(da * 180 / Math.PI + 90)} ${f(p[0])} ${f(p[1])})" fill="#8a7448" stroke="${INK}" stroke-width="2.2"/>`);
  R.over(['hand_' + side]);   // the fist closed over the handle
  // the ball: a hollow sphere of tarnished gilt, lit from the upper right, pierced with holes in rings that follow its
  // curve (round at the middle, squeezed to slits toward its edge), a seam round its middle
  { const gid = 'ab' + C.id_(); C.def(`<radialGradient id="${gid}" cx="0.66" cy="0.3" r="0.8"><stop offset="0" stop-color="#f4e2a8"/><stop offset="0.35" stop-color="#b89c62"/><stop offset="0.8" stop-color="#5a4628"/><stop offset="1" stop-color="#2e2414"/></radialGradient>`);
    C.raw(`<circle cx="${f(bc[0])}" cy="${f(bc[1])}" r="${Rb2}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.8"/>`);
    for (const lat of [-0.75, -0.38, 0, 0.38, 0.75]) for (let j = 0; j < 9; j++) { const lon = -1.4 + j * 0.35 + (lat * 3 % 1) * 0.17, x = Math.sin(lon) * Math.cos(lat * 1.1), y = Math.sin(lat * 1.1), z = Math.cos(lon) * Math.cos(lat * 1.1); if (z < 0.2) continue;
      const p = [bc[0] + x * Rb2 * 0.88, bc[1] + y * Rb2 * 0.88], rx = 2.4 * Math.max(0.35, Math.sqrt(1 - x * x)), ry = 2.4 * Math.max(0.35, Math.sqrt(1 - y * y));
      C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="#1a1208"/><path d="M${f(p[0] - rx)},${f(p[1] + ry * 0.4)}A${f(rx)},${f(ry)} 0 0 0 ${f(p[0] + rx)},${f(p[1] + ry * 0.4)}" stroke="#f0dca0" stroke-width="0.9" fill="none" opacity="0.7"/>`); }
    C.raw(`<path d="M${f(bc[0] - Rb2)},${f(bc[1])}A${f(Rb2)},${f(Rb2 * 0.3)} 0 0 0 ${f(bc[0] + Rb2)},${f(bc[1])}" stroke="#2e2414" stroke-width="1.6" fill="none" opacity="0.8"/><ellipse cx="${f(bc[0] + Rb2 * 0.35)}" cy="${f(bc[1] - Rb2 * 0.45)}" rx="${f(Rb2 * 0.22)}" ry="${f(Rb2 * 0.14)}" fill="#fff8e0" opacity="0.85"/>`); }
  return { bc, r: Rb2, d };
}
module.exports.aspergill = aspergill;
// the planted pavise as passed in pv_pavise: face toward the foes (screen right, turned to us), two boards at a ridge
// shaded from their normals, ochre field, red chevron, abbey roundel, chips, gouges, mud, iron edging and nails, the near
// edge's thickness, mud heaped at its foot. xL: its left edge; Wp: its width on the card; rimY(x): its top edge's y;
// floorY: the floor line. Returns { at(u, v), outline, top }. Draw the prop stick and anything behind it first.
function paviseFace(C, xL, Wp, rimY, floorY) { const HX = require('./parts_hx'), xR = xL + Wp;
  const bulge = 0.16 * Wp;   // how far the ridge stands out (toward the foes and us); shows as a shift to the right
  const dep = xi => bulge * (1 - Math.pow(Math.abs(xi), 1.25));   // the face's depth across it: a ridge at the middle
  // a point of the face: u 0..1 left to right, v 0..1 top to bottom
  const at = (uu, v) => { const xi = uu * 2 - 1, x = xL + uu * Wp, yT = rimY(x) - dep(xi) * 0.1, yB = floorY + 6 - 4 * uu;
    return [x + dep(xi) * 0.17, yT + (yB - yT) * v]; };
  // its outline, with rounded top corners
  const N = 40, top = [], RC = 0.07;
  for (let i = 0; i <= N; i++) { const uu = i / N; let v = 0; if (uu < RC) v = RC * 2.2 * (1 - Math.sqrt(1 - Math.pow((RC - uu) / RC, 2))); if (uu > 1 - RC) v = RC * 2.2 * (1 - Math.sqrt(1 - Math.pow((uu - 1 + RC) / RC, 2))); top.push(at(uu, v * 0.35)); }
  const outline = [...top, at(1, 1), at(0, 1)];
  const Dp = (pts, z = true) => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  // the near edge: the boards' thickness, in shade
  const th = 10, e0 = at(0, 0.03), e1 = at(0, 1);
  C.cel(Dp([e0, [e0[0] - th, e0[1] + 4], [e1[0] - th, e1[1] - 2], e1]), '#3e3024', { w: 3, hatch: 0.25, tone: 0.15 });
  const cid = 'pvf' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Dp(outline)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  // the paint: a dull ochre field, a faded red-brown chevron, a roundel with the abbey door in tarnished gold, all laid
  // in the face's frame (so they bend over the ridge)
  const quad = (u0, u1, v0, v1, n = 8) => { const a = []; for (let i = 0; i <= n; i++) a.push(at(u0 + (u1 - u0) * i / n, v0)); for (let i = n; i >= 0; i--) a.push(at(u0 + (u1 - u0) * i / n, v1)); return a; };
  C.raw(`<path d="${Dp(quad(-0.05, 1.05, -0.05, 1.05, 20))}" fill="#a08a62"/>`);
  { const chev = [], n = 20; for (let i = 0; i <= n; i++) { const uu = i / n; chev.push(at(uu, 0.5 - 0.18 * (1 - Math.abs(uu * 2 - 1)))); } for (let i = n; i >= 0; i--) { const uu = i / n; chev.push(at(uu, 0.66 - 0.18 * (1 - Math.abs(uu * 2 - 1)))); }
    C.raw(`<path d="${Dp(chev)}" fill="#6e2a1e" opacity="0.85"/>`); }
  { const ring = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; ring.push(at(0.5 + Math.cos(a) * 0.17, 0.2 + Math.sin(a) * 0.105)); }
    C.raw(`<path d="${Dp(ring)}" fill="#3a2418" opacity="0.85"/><path d="${Dp(ring)}" fill="none" stroke="#a88a48" stroke-width="4" opacity="0.8"/>`);
    const door = [at(0.44, 0.27)]; for (let i = 0; i <= 8; i++) { const a = Math.PI + Math.PI * i / 8; door.push(at(0.5 + Math.cos(a) * 0.06, 0.18 + Math.sin(a) * 0.035)); } door.push(at(0.56, 0.27));
    C.raw(`<path d="${Dp(door)}" fill="#9a7c40" opacity="0.85"/>`); }
  // chipped paint down to pale gesso and grey wood, mostly near the edges and the ridge
  for (const [uu, v, r] of [[0.08, 0.3, 0.04], [0.92, 0.18, 0.05], [0.72, 0.72, 0.035], [0.18, 0.8, 0.05], [0.95, 0.55, 0.03], [0.5, 0.42, 0.025], [0.3, 0.1, 0.03]]) {
    const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = r * (0.6 + C.r() * 0.7); pts.push(at(uu + Math.cos(a) * rr, v + Math.sin(a) * rr * 0.7)); }
    C.raw(`<path d="${Dp(pts)}" fill="#cbbb94" opacity="0.85"/><path d="${Dp(pts)}" fill="none" stroke="#3a2c1c" stroke-width="1.2" opacity="0.7"/>`); }
  // mud splashed up its foot
  { const m = [], n = 16; for (let i = 0; i <= n; i++) m.push(at(i / n, 0.86 + 0.025 * Math.sin(i * 0.9) + 0.012 * Math.sin(i * 2.3))); m.push(at(1, 1.1), at(0, 1.1));
    C.raw(`<path d="${Dp(m)}" fill="#3a2a1c" opacity="0.8"/>`); for (let i = 0; i < 22; i++) { const c = at(C.r(), 0.68 + C.r() * 0.17); C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(1.5 + C.r() * 3.2)}" fill="#3a2a1c" opacity="0.75"/>`); } }
  // FORM SHADING over the paint, strip by strip across the face: each strip's normal from the face's own curve (the left
  // board turns toward us and away from the light, the right board toward the light); shade and light laid over
  const n0 = [Math.cos(80 * Math.PI / 180), 0, Math.sin(80 * Math.PI / 180)], ax = [Math.sin(80 * Math.PI / 180), 0, -Math.cos(80 * Math.PI / 180)], Lt = [0.62, 0.45, 0.64];
  // (laid as one smooth gradient across the face: no strips, no seams)
  const stops = [], NS = 24; let maxL = 0, minL = 1; const lams = [];
  for (let i = 0; i <= NS; i++) { const uu = i / NS, xi = uu * 2 - 1, dd = -Math.sign(xi || 1e-6) * 1.25 * Math.pow(Math.abs(xi) + 1e-6, 0.25) * bulge / (Wp / 2) * 2.2;
    let nn = [n0[0] - ax[0] * dd, 0, n0[2] - ax[2] * dd]; const nl = Math.hypot(...nn); nn = nn.map(v => v / nl);
    const lam = Math.max(0, (nn[0] * Lt[0] + nn[2] * Lt[2]) / Math.hypot(...Lt)); lams.push(lam); }
  lams.forEach((lam, i) => { const uu = i / NS, edge = Math.pow(Math.abs(uu * 2 - 1), 3) * 0.25;   // each board darkens a little toward its outer edge
    const sh = Math.max(0, 0.66 - lam) * 1.9 + edge, li = Math.max(0, lam - 0.66) * 1.7;
    stops.push(`<stop offset="${f(uu)}" stop-color="${sh > li ? '#140c06' : '#fff2d4'}" stop-opacity="${f(Math.min(0.72, sh > li ? sh : li))}"/>`); });
  const gsh = 'pvs' + C.id_(); C.def(`<linearGradient id="${gsh}" gradientUnits="userSpaceOnUse" x1="${f(at(0, 0.5)[0])}" y1="0" x2="${f(at(1, 0.5)[0])}" y2="0">${stops.join('')}</linearGradient>`);
  C.raw(`<path d="${Dp(quad(-0.05, 1.05, -0.05, 1.05, 20))}" fill="url(#${gsh})"/>`);
  // the ridge: a lit crease on its right, a dark line on its left; the board joints showing faintly
  { const a = at(0.5, 0), b = at(0.5, 1); C.raw(`<path d="M${f(a[0] - 2)},${f(a[1])}L${f(b[0] - 2)},${f(b[1])}" stroke="#1e140a" stroke-width="3" opacity="0.7"/><path d="M${f(a[0] + 2)},${f(a[1])}L${f(b[0] + 2)},${f(b[1])}" stroke="#fff0cc" stroke-width="2.2" opacity="0.75"/>`);
    for (const uu of [0.25, 0.75]) { const p = [at(uu, 0), at(uu, 1)]; C.raw(`<path d="${Dp(p, false)}" stroke="#2a1e12" stroke-width="1.2" opacity="0.3"/>`); } }
  // old gouges: cuts with a dark groove and a pale lip
  HX.cracks(C, at(0.22, 0.52), 28, 2, { lip: '#e0d0a8', groove: '#20160e', w: 2.6, a0: -30 });
  HX.cracks(C, at(0.82, 0.84), 22, 2, { lip: '#e0d0a8', groove: '#20160e', w: 2.4, a0: 200 });
  C.raw('</g>');
  // the iron edging: a flat band round its top and sides, nails along it, a lit lip on the top edge
  C.raw(`<path d="${Dp(outline)}" fill="none" stroke="${INK}" stroke-width="15" stroke-linejoin="round" clip-path="url(#${cid})"/><path d="${Dp(outline)}" fill="none" stroke="#4e4e50" stroke-width="10" stroke-linejoin="round" clip-path="url(#${cid})"/><path d="${Dp(outline)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  { const tt = top.slice(2, -2); C.raw(`<path d="${Dp([...tt, ...tt.slice().reverse().map(p => [p[0] - 3, p[1] - 6])])}" fill="#6a6a68" stroke="${INK}" stroke-width="2"/>`); }
  C.raw(`<path d="${Dp(top.slice(3, -3), false)}" stroke="#b8b8b4" stroke-width="1.8" fill="none" opacity="0.75"/>`);
  for (let i = 0; i <= 12; i++) { const t = i / 12; for (const c of [at(0.025, 0.05 + t * 0.85), at(0.975, 0.05 + t * 0.85), at(0.07 + t * 0.86, 0.018)]) C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="2.8" fill="#8a8a88" stroke="${INK}" stroke-width="1"/><circle cx="${f(c[0] - 0.8)}" cy="${f(c[1] - 0.9)}" r="1" fill="#e8e8e4"/>`); }
  // the mud heaped against its foot
  { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, x = xL - 24 + (Wp + 50) * t; pts.push([x, floorY + 4 - Math.sin(Math.PI * t) * 13 - (i % 3) * 2]); }
    C.cel(Dp([...pts, [xR + 26, 640], [xL - 24, 640]]), '#3e2e20', { w: 2.4, hatch: 0, tone: 0.18 }); C.raw(`<path d="${Dp(pts.slice(2, 13), false)}" stroke="#8a6c4c" stroke-width="2" fill="none" opacity="0.7"/>`); }
  return { at, outline, top };
}
module.exports.paviseFace = paviseFace;
// ---- a burnt-out page/card hanging in the air: a parchment sheet (w x h, centre c, turned a degrees) curling at its
// corners, its edges eaten away by char: the remaining paper pale with a faint ink line or two, a ragged black-brown
// char band inside the burnt edge with an orange ember line along it, a curled-up corner showing its back, ash flakes
// lifting off. burn: 0..1 how much of its outer edge has gone. Returns { edge: points of its burnt edge }.
function burntPage(C, c, w, h, a = 0, { burn = 0.35, seed = 3 } = {}) {
  let z = seed * 53 + 11; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const r = a * Math.PI / 180, T = (x, y) => [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
  const Dp = (pp, zz = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (zz ? 'Z' : '');
  // the sheet's outline: a rectangle whose edge has been eaten in ragged bites (deepest at one burning corner)
  const pts = [], N = 48;
  for (let i = 0; i < N; i++) { const t = i / N, per = 2 * (w + h), d = t * per; let x, y;
    if (d < w) { x = -w / 2 + d; y = -h / 2; } else if (d < w + h) { x = w / 2; y = -h / 2 + (d - w); } else if (d < 2 * w + h) { x = w / 2 - (d - w - h); y = h / 2; } else { x = -w / 2; y = h / 2 - (d - 2 * w - h); }
    const cornerDist = Math.hypot(x - w / 2, y + h / 2) / Math.hypot(w, h), bite = burn * (1 - cornerDist) * Math.min(w, h) * 0.9 + rnd() * 8 * burn;
    const nx = -x, ny = -y, nl = Math.hypot(nx, ny) || 1; pts.push([x + nx / nl * bite, y + ny / nl * bite]); }
  // the curl: one corner (lower left) lifts and rolls, showing the paper's darker back
  const body = pts.map(p => T(...p));
  const gid = 'bp' + C.id_(); const g0 = T(-w / 2, 0), g1 = T(w / 2, 0);
  C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="#b8a47c"/><stop offset="0.55" stop-color="#e2d4b0"/><stop offset="1" stop-color="#c2a878"/></linearGradient>`);
  C.raw(`<path d="${K.smooth(body, true, 0.3)}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.4"/>`);
  // faint lines of writing and a ruled border, cut off by the burn (clipped to the sheet)
  const cid = 'bc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(body, true, 0.3)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  C.raw(`<path d="${Dp([T(-w * 0.4, -h * 0.42), T(w * 0.4, -h * 0.42), T(w * 0.4, h * 0.42), T(-w * 0.4, h * 0.42)])}" fill="none" stroke="#7a2a1e" stroke-width="2" opacity="0.5"/>`);
  for (let i = 0; i < 6; i++) { const y = -h * 0.3 + i * h * 0.11; let x = -w * 0.32; while (x < w * 0.3) { const l = w * (0.08 + rnd() * 0.16), p0 = T(x, y), p1 = T(Math.min(w * 0.32, x + l), y + 1); C.raw(`<path d="M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}" stroke="#3a2a1a" stroke-width="1.5" opacity="0.6" stroke-linecap="round"/>`); x += l + w * 0.05; } }
  // scorching: a brown tide inside the burnt edge
  C.raw(`<path d="${K.smooth(body, true, 0.3)}" fill="none" stroke="#6a3a14" stroke-width="${f(Math.min(w, h) * 0.16)}" opacity="0.55" filter="url(#soft)"/><path d="${K.smooth(body, true, 0.3)}" fill="none" stroke="#1a0e08" stroke-width="${f(Math.min(w, h) * 0.14)}" opacity="0.95"/>`);
  C.raw('</g>');
  // the ember line along the burnt edge (broken, orange, hot white in places)
  for (let i = 0; i < body.length; i++) { if (rnd() < 0.25) continue; const p = body[i], q = body[(i + 1) % body.length]; C.raw(`<path d="M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}" stroke="#d87a22" stroke-width="3" stroke-linecap="round"/>${rnd() < 0.3 ? `<path d="M${f(p[0])},${f(p[1])}L${f(q[0])},${f(q[1])}" stroke="#ffe0a0" stroke-width="1.2"/>` : ''}`); }
  // the curled corner: a rolled lip with its back showing
  { const k = T(-w / 2 + w * 0.1, h / 2 - h * 0.12), k2 = T(-w / 2 + w * 0.34, h / 2 - h * 0.02), k3 = T(-w / 2 + w * 0.04, h / 2 - h * 0.4);
    C.raw(`<path d="M${f(k2[0])},${f(k2[1])}Q${f(k[0] - 16)},${f(k[1] + 6)} ${f(k3[0])},${f(k3[1])}Q${f(k[0] + 6)},${f(k[1] - 4)} ${f(k2[0])},${f(k2[1])}Z" fill="#8a7454" stroke="${INK}" stroke-width="2"/><path d="M${f(k2[0])},${f(k2[1])}Q${f(k[0] - 10)},${f(k[1] + 2)} ${f(k3[0])},${f(k3[1])}" stroke="#d87a22" stroke-width="2" fill="none"/>`); }
  // ash flakes lifting off the burning corner
  const bc = T(w * 0.42, -h * 0.42);
  for (let i = 0; i < 9; i++) { const p = [bc[0] + (rnd() - 0.3) * 60, bc[1] - rnd() * 70], s = 3 + rnd() * 5; C.raw(`<path d="M${f(p[0] - s)},${f(p[1])}L${f(p[0])},${f(p[1] - s * 0.6)}L${f(p[0] + s)},${f(p[1] + s * 0.2)}L${f(p[0])},${f(p[1] + s * 0.5)}Z" fill="${rnd() < 0.5 ? '#5a5650' : '#8a857c'}" stroke="${INK}" stroke-width="0.8" opacity="${f(0.9 - i * 0.05)}"/>`); }
  return { edge: body, T };
}
module.exports.burntPage = burntPage;
// ---- an open book seen from above and in front, floating: spine at s, W the width of one page, H its height (on the
// card), lift: how high the pages bow up from the gutter. Each page block is a curved surface (rising from the gutter,
// rounding over, dropping to its outer edge), the stacked page edges showing at the outer and lower edges, the leather
// boards under them, the near corners curling up. Pages carry rows of ink strokes and red rubric marks (no letters).
function bookOpen(C, s, W = 260, H = 300, { lift = 40, tilt = 0.18, seed = 1 } = {}) {
  let z = seed * 31 + 7; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, zz = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (zz ? 'Z' : '');
  // P(side, u, v): side -1 left / +1 right page; u 0 at the gutter .. 1 at the outer edge; v 0 top .. 1 bottom
  const P = (sd, u, v) => { const bow = lift * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.25 * u) - lift * 0.15 * u; return [s[0] + sd * W * u, s[1] - H / 2 + H * v - bow + sd * W * u * tilt * (sd > 0 ? -1 : 1) * 0.15]; };
  const T = 14;   // the page block's thickness at its outer edge
  // the boards (cover) under both blocks, a little larger, dark leather
  const board = [P(-1, 1.04, -0.03), P(-1, 0, -0.03), P(1, 1.04, -0.03).map((v, i) => v), P(1, 1.04, 1.04), P(1, 0, 1.04), P(-1, 1.04, 1.04)].map(p => [p[0], p[1] + T + 4]);
  C.raw(`<path d="${Dp([[s[0] - W * 1.05, s[1] - H / 2 + T], [s[0], s[1] - H / 2 + T + 10], [s[0] + W * 1.05, s[1] - H / 2 + T], [s[0] + W * 1.05, s[1] + H / 2 + T + 10], [s[0], s[1] + H / 2 + T + 18], [s[0] - W * 1.05, s[1] + H / 2 + T + 10]])}" fill="#3a1e12" stroke="${INK}" stroke-width="3"/>`);
  for (const sd of [-1, 1]) {
    const N = 16, top = [], bot = []; for (let i = 0; i <= N; i++) { const u = i / N; top.push(P(sd, u, 0)); bot.push(P(sd, u, 1)); }
    // the page block's outer edge thickness (stacked page edges), and the lower edge
    const oe = [P(sd, 1, 0), P(sd, 1, 1), [P(sd, 1, 1)[0], P(sd, 1, 1)[1] + T], [P(sd, 1, 0)[0], P(sd, 1, 0)[1] + T]];
    C.raw(`<path d="${Dp(oe)}" fill="#c8b48a" stroke="${INK}" stroke-width="2"/>`);
    const le = [...bot, ...bot.slice().reverse().map(p => [p[0], p[1] + T])];
    C.raw(`<path d="${Dp(le)}" fill="#bca880" stroke="${INK}" stroke-width="2"/>`);
    for (let k = 1; k < 4; k++) C.raw(`<path d="${Dp(bot.map(p => [p[0], p[1] + T * k / 4]), false)}" stroke="#8a7656" stroke-width="1" fill="none"/>`);
    // the page surface: shaded across its bow (darker in the gutter, lit on the rise toward the light, soft at the edge)
    const gid = 'bo' + C.id_(), g0 = P(sd, 0, 0.5), g1 = P(sd, 1, 0.5);
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="0" x2="${f(g1[0])}" y2="0"><stop offset="0" stop-color="#8a7656"/><stop offset="0.25" stop-color="${sd > 0 ? '#f2e8cc' : '#d8c8a2'}"/><stop offset="0.8" stop-color="${sd > 0 ? '#e8dcbc' : '#cbb994'}"/><stop offset="1" stop-color="#b8a47c"/></linearGradient>`);
    C.raw(`<path d="${Dp([...top, ...bot.slice().reverse()])}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.4"/>`);
    // writing: rows of ink strokes following the page's bow, a red rubric mark at some rows' starts
    for (let r = 0; r < 12; r++) { const v = 0.1 + r * 0.068; let u = 0.12; while (u < 0.88) { const l = 0.06 + rnd() * 0.14, a = P(sd, u, v), b = P(sd, Math.min(0.88, u + l), v); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="${u < 0.15 && r % 4 === 0 ? '#9a2a1a' : '#3a2a1a'}" stroke-width="${u < 0.15 && r % 4 === 0 ? 3.4 : 1.6}" opacity="0.75" stroke-linecap="round"/>`); u += l + 0.04; } }
    // the near outer corner curling up
    const c0 = P(sd, 1, 1), c1 = P(sd, 0.82, 1), c2 = P(sd, 1, 0.84);
    C.raw(`<path d="M${f(c1[0])},${f(c1[1])}Q${f(c0[0] - sd * 6)},${f(c0[1] - 22)} ${f(c2[0])},${f(c2[1])}L${f(c0[0])},${f(c0[1])}Z" fill="#c8b48a" stroke="${INK}" stroke-width="2"/><path d="M${f(c1[0])},${f(c1[1])}Q${f(c0[0] - sd * 6)},${f(c0[1] - 22)} ${f(c2[0])},${f(c2[1])}" stroke="#f4ead4" stroke-width="1.4" fill="none"/>`);
  }
  // the gutter: a dark crease down the middle
  C.raw(`<path d="M${f(s[0])},${f(s[1] - H / 2)}L${f(s[0])},${f(s[1] + H / 2)}" stroke="#3a2a1a" stroke-width="5" opacity="0.75"/>`);
  return { P };
}
module.exports.bookOpen = bookOpen;
// a broken rubble-stone wall (as passed in pv_brace_and_loose): wx0..wx1 across, topAt(x) its broken top's y, floorY its
// foot; stones of varied tone with lit top/left bevels and shadowed bottom/right, on a dark recessed mortar mass.
function rubbleWall(C, wx0, wx1, topAt, floorY, seed = 13) { let z = seed; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, zz = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (zz ? 'Z' : ''), wTop = Math.min(...Array.from({ length: 20 }, (_, i) => topAt(wx0 + (wx1 - wx0) * i / 19)));
  const TONES = ['#6e685c', '#625c52', '#7a7266', '#565148', '#6a6456', '#5e5a4e'];
  const stone = (x0, x1, y0, y1) => { const j = () => (rnd() - 0.5) * 5, g = 3, q = [[x0 + g + j(), y0 + g + j()], [x1 - g + j(), y0 + g + j()], [x1 - g + j(), y1 - g + j()], [x0 + g + j(), y1 - g + j()]];
    const base = TONES[Math.floor(rnd() * TONES.length)], b = 5, inn = [[q[0][0] + b, q[0][1] + b], [q[1][0] - b, q[1][1] + b], [q[2][0] - b, q[2][1] - b], [q[3][0] + b, q[3][1] - b]];
    const DKm = require('../dyn_kit').mix;
    C.raw(`<path d="${K.smooth(q, true, 0.18)}" fill="${DKm(base, '#000000', 0.45)}" stroke="${INK}" stroke-width="2.2"/>`);   // the shadowed bevels (bottom, right)
    C.raw(`<path d="${K.smooth([q[0], q[1], inn[1], inn[0]], true, 0.1)}" fill="${DKm(base, '#f0e8d8', 0.45)}"/><path d="${K.smooth([q[0], inn[0], inn[3], q[3]], true, 0.1)}" fill="${DKm(base, '#f0e8d8', 0.25)}"/>`);   // lit bevels (top, left)
    const gid = 'sf' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${DKm(base, '#ffffff', 0.1)}"/><stop offset="1" stop-color="${DKm(base, '#000000', 0.25)}"/></linearGradient>`);
    C.raw(`<path d="${K.smooth(inn, true, 0.15)}" fill="url(#${gid})"/>`);
    for (let k = 0; k < 1; k++) { const c = [x0 + 8 + rnd() * (x1 - x0 - 16), y0 + 8 + rnd() * (y1 - y0 - 16)], r = 1.2 + rnd() * 1.8; C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="#2a2620" opacity="0.7"/><circle cx="${f(c[0] - 0.6)}" cy="${f(c[1] - 0.6)}" r="${f(r * 0.5)}" fill="#c8c0ae" opacity="0.5"/>`); }
    C.raw(`<path d="${K.smooth(q, true, 0.18)}" fill="none" stroke="${INK}" stroke-width="2.2"/>`); };
  { const tp = []; for (let x = wx0; x <= wx1; x += 10) tp.push([x, topAt(x) + 4 + (rnd() - 0.5) * 8]); C.raw(`<path d="${Dp([...tp, [wx1, floorY + 6], [wx0, floorY + 6]])}" fill="#1e1a16" stroke="${INK}" stroke-width="2.6"/>`); }
  for (let y = floorY - 44, row = 0, hh = 40; y > wTop - 50; row++, hh = 28 + rnd() * 22, y -= hh) { let x = wx0 + (row % 2 ? 0 : -14);
    while (x < wx1) { const w = 30 + rnd() * 70, x1 = Math.min(wx1 + 6, x + w), xm = (x + x1) / 2, ty = topAt(xm); if (y + 40 > ty + 6) { const yy = Math.max(y, ty); if (y + 40 - yy > 12) stone(x + 2, x1 - 2, yy + 2, y + 40 - 2); } x = x1; } }
  // rubble fallen at its foot and a broken stone on the floor
  for (const [x, w, h] of [[wx0 - 60, 54, 30], [wx0 - 10, 34, 18], [wx1 + 20, 30, 16]]) stone(x, x + w, floorY - h, floorY + 4);
}
module.exports.rubbleWall = rubbleWall;
// ===================== batch 6 helpers =====================
// xbow: a crossbow drawn by hand off the aiming line (nose-down, nose-up, diagonal, lying, foot-drawn), so its prod can
// be seen at an angle. butt, nose: card points of the tiller's ends. cant: how much of the prod's true span shows across
// the tiller (1 = broadside, ~0.5 = seen 30 deg off its edge); side flips which way the prod's near half lies. bend: how
// far the prod tips are pulled back toward the butt (px). strTo: where the string meets (default the nut); string false
// for none. k: size (1 = the rig's bow at scale ~1.2). Returns the tiller frame T(a, b) (a px along from the butt, b px
// across), the tips, the prod centre, the nut point, u, n, L.
function xbow(C, butt, nose, { k = 1, cant = 0.85, bend = 34, side = 1, nutAt = 0.6, strTo, string = true, loosed = false, pdir, stir = true, tiller = true, prodOnly = false, seed = 3 } = {}) {
  const L = Math.hypot(nose[0] - butt[0], nose[1] - butt[1]), u = [(nose[0] - butt[0]) / L, (nose[1] - butt[1]) / L], n = [-u[1] * side, u[0] * side];
  const T = (a, b = 0) => [butt[0] + u[0] * a + n[0] * b, butt[1] + u[1] * a + n[1] * b];
  const ctr = T(L - 16 * k), span = 128 * k, prod = [];
  const pd = pdir || [n[0] * cant, n[1] * cant];
  for (let i = 0; i <= 14; i++) { const t = i / 7 - 1; prod.push([ctr[0] + pd[0] * span * t - u[0] * bend * Math.pow(Math.abs(t), 1.6), ctr[1] + pd[1] * span * t - u[1] * bend * Math.pow(Math.abs(t), 1.6)]); }
  const tipA = prod[0], tipB = prod[14], nutP = T(L * nutAt), sTo = strTo || nutP;
  const strD = (a, b) => { C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#2e2416" stroke-width="${f(7 * k)}" stroke-linecap="round"/><path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#cbbd98" stroke-width="${f(4.4 * k)}" stroke-linecap="round"/>`);
    const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]), nn = [-d[1] / l * 2.6 * k, d[0] / l * 2.6 * k]; for (let i = 1; i < l / (11 * k); i++) { const q = lerp2(a, b, i * 11 * k / l); C.raw(`<path d="M${f(q[0] - nn[0])},${f(q[1] - nn[1])}L${f(q[0] + nn[0] + d[0] / l * 3)},${f(q[1] + nn[1] + d[1] / l * 3)}" stroke="#6a5a3a" stroke-width="1" opacity="0.8"/>`); } };
  if (!prodOnly && stir) { const s0 = T(L - 4 * k, 16 * k * cant), s1 = T(L - 4 * k, -16 * k * cant), tp = T(L + 46 * k);
    fbar(C, [s0, T(L + 30 * k, 20 * k * cant), lerp2(T(L + 30 * k, 20 * k * cant), tp, 0.7), tp, lerp2(T(L + 30 * k, -20 * k * cant), tp, 0.7), T(L + 30 * k, -20 * k * cant), s1], 9 * k, { pal: PAL.iron, t: 3 * k }); }
  if (!prodOnly && tiller) {
    fbar(C, [T(-4 * k), T(L * 0.35), T(L * 0.75), T(L + 6 * k)], [23 * k, 22 * k, 19 * k, 17 * k], { pal: PAL.wood, t: 6 * k, grain: 6, seed });
    fbar(C, [T(-6 * k), T(10 * k)], 25 * k, { pal: { base: '#2a2420', dark: '#120e0c', lite: '#6a5e56', edge: '#a89a8a' }, t: 7 * k });   // horn butt-plate
    C.raw(`<path d="M${f(T(L * nutAt + 10 * k)[0])},${f(T(L * nutAt + 10 * k)[1])}L${f(T(L - 20 * k)[0])},${f(T(L - 20 * k)[1])}" stroke="#1a0e06" stroke-width="${f(3.4 * k)}" opacity="0.8"/>`);   // the groove
    fbar(C, [T(L * nutAt - 4 * k, 15 * k), T(L * 0.25, 22 * k), T(L * 0.12, 20 * k)], 7 * k, { pal: PAL.iron, t: 2 * k });   // trigger lever under the stock
    for (const a of [L * 0.3, L * 0.82]) fbar(C, [T(a, -12 * k), T(a, 12 * k)], 5 * k, { pal: PAL.iron, t: 0 });   // iron bands
  }
  if (string && !prodOnly && !loosed) strD(tipA, sTo);
  fbar(C, prod, prod.map((_, i) => (17 - 8 * Math.abs(i / 7 - 1)) * k), { pal: PAL.steel, t: 5 * k, dents: 3, seed: seed + 2 });
  for (const tp of [tipA, tipB]) C.raw(`<circle cx="${f(tp[0])}" cy="${f(tp[1])}" r="${f(4.5 * k)}" fill="#3a3e42" stroke="${INK}" stroke-width="1.6"/>`);
  if (string && !prodOnly) { if (loosed) strD(tipA, tipB); else strD(tipB, sTo); }
  if (!prodOnly) { for (let i = 0; i < 6; i++) { const a = T(L - 30 * k + i * 6 * k, -13 * k), b = T(L - 34 * k + i * 6 * k, 13 * k); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#3a3020" stroke-width="${f(5 * k)}"/><path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#cbbd98" stroke-width="${f(3 * k)}"/>`); }   // hemp bridle
    const np = nutP; C.raw(`<circle cx="${f(np[0])}" cy="${f(np[1])}" r="${f(8 * k)}" fill="#d8ccb0" stroke="${INK}" stroke-width="2"/><path d="M${f(np[0] - 3 * k)},${f(np[1] - 4 * k)}A${f(5 * k)},${f(5 * k)} 0 0 1 ${f(np[0] + 5 * k)},${f(np[1])}" stroke="#fff6e0" stroke-width="1.6" fill="none"/>`); }
  return { T, u, n, L, tipA, tipB, ctr, nutP, prod, span: span * cant };
}
// the string between two points (whipped hemp), for strings a card routes itself (through a claw's hooks, to fists)
function xstring(C, pts, k = 1) { const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L');
  C.raw(`<path d="${d}" stroke="#2e2416" stroke-width="${f(7 * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#cbbd98" stroke-width="${f(4.4 * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#f4ead0" stroke-width="${f(1.2 * k)}" fill="none" opacity="0.6" transform="translate(0,-${f(1.2 * k)})"/>`); }
// a squat iron drum (a cranequin's gear-case) seen three-quarter: face ellipse at c (rx = R*sq, ry = R), its body running
// back along bv (the drum's depth, toward the shadow side), riveted bands round it. Returns face points by angle.
function drum(C, c, R, { sq = 0.62, bv = [-0.55, 0.08], rivets = 9, rot = 0 } = {}) {
  const r = rot * Math.PI / 180, E = (cc, t, s = 1) => { const x = Math.cos(t) * R * sq * s, y = Math.sin(t) * R * s; return [cc[0] + x * Math.cos(r) - y * Math.sin(r), cc[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const b = [c[0] + bv[0] * R, c[1] + bv[1] * R], N = 40, ring = (cc, s = 1) => Array.from({ length: N }, (_, i) => E(cc, i / N * Math.PI * 2, s));
  const Dp = a => 'M' + a.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
  // body: the hull between the back rim and the face rim (back half of the back ellipse + the face's far side)
  const back = ring(b), face = ring(c), hull = [];
  for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2; if (Math.cos(t) <= 0.02) hull.push(back[i]); }
  const top = E(c, -Math.PI / 2), bot = E(c, Math.PI / 2), hullP = [E(b, -Math.PI / 2), ...hull.slice().reverse().filter(() => true), E(b, Math.PI / 2), bot, top];
  const gid = 'dr' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(b[0] - R * sq)}" y1="${f(c[1] - R)}" x2="${f(c[0])}" y2="${f(c[1] + R)}"><stop offset="0" stop-color="#121416"/><stop offset="0.6" stop-color="#34383c"/><stop offset="1" stop-color="#1c1e20"/></linearGradient>`);
  C.raw(`<path d="${Dp(back)}" fill="#0e1012" stroke="${INK}" stroke-width="3"/>`);
  C.raw(`<path d="${Dp([E(b, -Math.PI / 2), ...ring(b).filter((_, i) => Math.cos(i / N * Math.PI * 2) < 0).sort((p, q) => p[1] - q[1]), E(b, Math.PI / 2), bot, ...face.filter((_, i) => Math.cos(i / N * Math.PI * 2) < 0).sort((p, q) => q[1] - p[1]), top])}" fill="url(#${gid})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  // a forged band round the body, half way back, with rivets where it is seen
  const mid = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], bandL = ring(mid).filter((_, i) => Math.cos(i / N * Math.PI * 2) < 0).sort((p, q) => p[1] - q[1]);
  C.raw(`<path d="M${bandL.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#0a0b0c" stroke-width="${f(R * 0.16)}" fill="none"/><path d="M${bandL.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#4a4e52" stroke-width="${f(R * 0.11)}" fill="none"/>`);
  for (let i = 1; i < bandL.length - 1; i += 3) rivet(C, bandL[i], R * 0.045, '#5a5f64');
  // the face: dished iron, lit toward the upper right, a raised rim, rivets round it
  const fid = 'df' + C.id_(); C.def(`<radialGradient id="${fid}" cx="0.66" cy="0.3" r="0.8"><stop offset="0" stop-color="#a4aab0"/><stop offset="0.45" stop-color="#565b60"/><stop offset="1" stop-color="#1e2022"/></radialGradient>`);
  C.raw(`<path d="${Dp(face)}" fill="url(#${fid})" stroke="${INK}" stroke-width="3.4"/><path d="${Dp(ring(c, 0.8))}" fill="none" stroke="#24272a" stroke-width="${f(R * 0.05)}"/><path d="M${ring(c, 0.97).slice(26, 40).map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#e8ecf0" stroke-width="${f(R * 0.03)}" fill="none" opacity="0.85"/>`);
  for (let i = 0; i < rivets; i++) rivet(C, E(c, i / rivets * Math.PI * 2 + 0.2, 0.89), R * 0.05);
  return { E: (t, s) => E(c, t, s), back: b, top, bot };
}
// a forged claw (a cranequin's or a goat's-foot's): a neck from `root` along u, then a crossbar and two J-hooks whose bowls
// hold the string; returns the two bowl points (the string runs through them).
function claw(C, root, u, w = 70, { k = 1, neck = 40 } = {}) {
  const n = [-u[1], u[0]], P = (a, b) => [root[0] + u[0] * a + n[0] * b, root[1] + u[1] * a + n[1] * b];
  fbar(C, [P(0, 0), P(neck, 0)], 22 * k, { pal: PAL.iron, t: 5 * k, dents: 1 });
  fbar(C, [P(neck, -w / 2), P(neck + 4 * k, 0), P(neck, w / 2)], 20 * k, { pal: PAL.iron, t: 5 * k, dents: 2, seed: 4 });
  const bowls = [];
  for (const sg of [-1, 1]) { const pts = [P(neck, sg * w / 2), P(neck + 26 * k, sg * (w / 2 + 4 * k)), P(neck + 40 * k, sg * (w / 2 - 4 * k)), P(neck + 34 * k, sg * (w / 2 - 16 * k)), P(neck + 22 * k, sg * (w / 2 - 18 * k))];
    fbar(C, pts, [16 * k, 15 * k, 13 * k, 11 * k, 9 * k], { pal: PAL.iron, t: 4 * k, seed: 6 + sg }); bowls.push(P(neck + 32 * k, sg * (w / 2 - 4 * k))); }
  rivet(C, P(neck, 0), 6 * k);
  return { bowls, P };
}
Object.assign(module.exports, { xbow, xstring, drum, claw, PAL, fbar, rivet });
// a goat's-foot lever (his spanning tool) held at `grip`, pointing along dir, L px from the grip to the fork's root:
// a long flat forged handle with a ring end behind the fist; at its head the forked double claw (the "goat's foot"):
// two broad flat prongs splitting from the handle, each bent into a hooked toe, a pivot hole in each, a cross-pin at
// the fork's root. Bright steel so it reads against his dark coat.
function goatLever(C, grip, dir, L = 160, { k = 1 } = {}) {
  const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l], n = [-u[1], u[0]], Q = (x, y) => [grip[0] + u[0] * x + n[0] * y, grip[1] + u[1] * x + n[1] * y];
  const pal = { base: '#8a9096', dark: '#2a2d30', lite: '#d8dee4', edge: '#f4f8fa' };
  C.raw(`<circle cx="${f(Q(-46 * k, 0)[0])}" cy="${f(Q(-46 * k, 0)[1])}" r="${f(10 * k)}" fill="none" stroke="${INK}" stroke-width="${f(7 * k)}"/><circle cx="${f(Q(-46 * k, 0)[0])}" cy="${f(Q(-46 * k, 0)[1])}" r="${f(10 * k)}" fill="none" stroke="#a8aeb4" stroke-width="${f(3.6 * k)}"/>`);
  fbar(C, [Q(-36 * k, 0), Q(0, 0), Q(L * 0.6, 0), Q(L, 0)], [11 * k, 13 * k, 12 * k, 14 * k], { pal, t: 4 * k, dents: 3, seed: 21 });
  for (const sg of [-1, 1]) { const pts = [Q(L - 4 * k, sg * 3 * k), Q(L + 20 * k, sg * 12 * k), Q(L + 42 * k, sg * 18 * k), Q(L + 58 * k, sg * 21 * k), Q(L + 63 * k, sg * 30 * k), Q(L + 56 * k, sg * 38 * k)];
    fbar(C, pts, [13 * k, 14 * k, 14 * k, 12 * k, 10 * k, 7 * k], { pal, t: 4 * k, dents: 1, seed: 22 + sg });
    const h = Q(L + 32 * k, sg * 15 * k); C.raw(`<circle cx="${f(h[0])}" cy="${f(h[1])}" r="${f(3.4 * k)}" fill="#141618" stroke="${INK}" stroke-width="1.2"/>`); }
  rivet(C, Q(L + 4 * k, 0), 6 * k, '#6a7076');
  return { head: Q(L + 60 * k, 0), Q };
}
Object.assign(module.exports, { goatLever });
// a ward breaking: part of a see-through sphere of pale light round cc (radius Rd, half-angle hal), its cap facing angle
// `face` (radians, screen); seen side-on: the front arc bright, the rim behind faint. A ragged hole opens where it is
// struck (the arc point nearest `hit`), branching cracks run out from the hole (clipped to the shell), flakes fall away
// below it. No rings, spokes or stars. Returns { hole: the hole's centre, arc }.
function wardShell(C, cc, Rd, face, hit, { hal = 0.85, seed = 5, flakes = 10, holeR = 30 } = {}) {
  const AL = require('./parts_al'); let z = seed; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const arc = []; for (let i = 0; i <= 28; i++) { const a = face - hal + 2 * hal * i / 28; arc.push([cc[0] + Rd * Math.cos(a), cc[1] + Rd * Math.sin(a)]); }
  const rimC = [cc[0] + Rd * Math.cos(hal) * Math.cos(face), cc[1] + Rd * Math.cos(hal) * Math.sin(face)], rh = Rd * Math.sin(hal), tv = [-Math.sin(face), Math.cos(face)], fv = [Math.cos(face), Math.sin(face)];
  const rim = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * i / 14; rim.push([rimC[0] + tv[0] * Math.cos(t) * rh - fv[0] * Math.sin(t) * rh * 0.28, rimC[1] + tv[1] * Math.cos(t) * rh - fv[1] * Math.sin(t) * rh * 0.28]); }
  const gp = arc.reduce((a, q) => (Math.hypot(q[0] - hit[0], q[1] - hit[1]) < Math.hypot(a[0] - hit[0], a[1] - hit[1]) ? q : a));
  const hole = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = (i % 2 ? holeR * 0.6 : holeR) + rnd() * holeR * 0.6; hole.push([gp[0] - fv[0] * 12 + Math.cos(a) * r * 0.6, gp[1] - fv[1] * 12 + Math.sin(a) * r]); }
  const Dp = a => 'M' + a.map(p => f(p[0]) + ',' + f(p[1])).join('L'), shellD = Dp([...arc, ...rim.slice().reverse()]) + 'Z';
  const sid = 'wsg' + C.id_(), mid = 'wsm' + C.id_(), cid = 'wsc' + C.id_();
  C.def(`<radialGradient id="${sid}" gradientUnits="userSpaceOnUse" cx="${f(cc[0])}" cy="${f(cc[1])}" r="${f(Rd)}"><stop offset="0.6" stop-color="#cfe0f0" stop-opacity="0.05"/><stop offset="0.95" stop-color="#e4eef8" stop-opacity="0.32"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.5"/></radialGradient>`);
  C.def(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/><path d="${Dp(hole)}Z" fill="#000"/></mask><clipPath id="${cid}"><path d="${shellD}"/></clipPath>`);
  C.raw(`<g mask="url(#${mid})"><path d="${shellD}" fill="url(#${sid})"/><path d="${Dp(rim)}" stroke="#cfe0f0" stroke-width="2" fill="none" opacity="0.35"/><path d="${Dp(arc)}" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.75"/><g clip-path="url(#${cid})">`);
  for (let i = 0; i < 7; i++) { let p = [gp[0] + (rnd() - 0.5) * 30, gp[1] + (rnd() - 0.5) * 50], a = Math.atan2(tv[1], tv[0]) * (i % 2 ? 1 : -1) + (rnd() - 0.5) * 1.6 + (i % 2 ? 0 : Math.PI); const pts = [p];
    for (let k = 0; k < 5; k++) { a += (rnd() - 0.5) * 0.9; p = [p[0] + Math.cos(a) * (14 + rnd() * 18) - fv[0] * 5, p[1] + Math.sin(a) * (14 + rnd() * 18) - fv[1] * 5]; pts.push(p); if (rnd() < 0.35) { const b = a + (rnd() - 0.5) * 2; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(Math.cos(b) * 16)},${f(Math.sin(b) * 16)}" stroke="#ffffff" stroke-width="1.4" opacity="0.8"/>`); } }
    C.raw(`<path d="${Dp(pts)}" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.85"/>`); }
  C.raw('</g></g>');
  C.raw(`<path d="${Dp(hole)}Z" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/>`);
  for (let i = 0; i < flakes; i++) { const p = [gp[0] + (rnd() - 0.5) * 60, gp[1] + 30 + rnd() * 150]; AL.glassShard(C, p, rnd() * 360, 7 + rnd() * 9, { tint: '#dbe8f4', dark: '#6a7c90', glint: '#ffffff', v: i, op: 0.75 - i * 0.04 }); }
  return { hole: gp, arc };
}
Object.assign(module.exports, { wardShell });
// ---- batch 9 helpers ----------------------------------------------------------------------------------------------
// a stock foe repainted solid (FAULTS 5): its outline filled with the foe dark, a lit rim (rim colour, opacity op), eyes
function solidFoe(C, F, { rim, op = 0.55, eyes = true, dark = 0.42, w = 4 } = {}) {
  const DK = require('../dyn_kit'), AL = require('./parts_al'), col = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', F.cloak ? Math.max(dark, 0.6) : dark);
  if (F.cloak) { F.dress(C, { col, rim, op, lw: w, eyes }); return col; }
  C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="${col}" stroke="${rim || C.pal[3]}" stroke-width="${w}" stroke-opacity="${op}" stroke-linejoin="round"/>`);
  if (eyes) AL.foeEyes(C, F);
  return col;
}
// a ward lying on a foe as a pale skin of light, breaking up: a soft pale glow along the inside of its upper outline
// (clipped to the body), a thin bright edge where it still holds, and shards of it lifting off along dir
function wardSkin(C, F, { amt = 0.7, seed = 3, dir = [0.2, -1], n = 9, k = 1, from = 0.15, to = 0.85, spread = 70 } = {}) {
  const AL = require('./parts_al'); let z = seed * 97 + 13; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const O = F.outline, top = Math.min(...O.map(p => p[1])), bot = Math.max(...O.map(p => p[1])), cut = top + (bot - top) * 0.62;
  const cid = 'wk' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(O, true, 0.75)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${K.smooth(O, true, 0.75)}" fill="none" stroke="#dce8f4" stroke-width="${g(30 * k)}" opacity="${g(0.32 * amt)}" filter="url(#soft)"/></g>`);
  // the edge that still holds: broken runs of a thin bright line along the upper outline
  const up = O.filter(p => p[1] < cut);
  for (let i = 0; i < up.length - 1; i++) if (rnd() < amt) C.raw(`<path d="M${g(up[i][0])},${g(up[i][1])}L${g(up[i + 1][0])},${g(up[i + 1][1])}" stroke="#eef4fc" stroke-width="${g(2.4 * k)}" opacity="0.75" stroke-linecap="round"/>`);
  // shards lifting off
  const dl = Math.hypot(dir[0], dir[1]), u = [dir[0] / dl, dir[1] / dl];
  for (let i = 0; i < n; i++) { const q = up[Math.floor((from + (to - from) * rnd()) * up.length)] || up[0], d = (10 + rnd() * spread) * k, p = [q[0] + u[0] * d + (rnd() - 0.5) * 30 * k, q[1] + u[1] * d + (rnd() - 0.5) * 20 * k];
    AL.glassShard(C, p, rnd() * 360, (6 + rnd() * 9) * k, { tint: '#dbe8f4', dark: '#6a7c90', glint: '#ffffff', v: i, op: 0.8 - i * 0.03 }); }
}
// a foe's ward-light going out like a snuffed candle: what is left of the glow round it, shrinking to a thin bright edge
// on its upper outline, and short pale wisps lifting off its crown (FAULTS 3: smoke short)
function wardGutter(C, F, { k = 1, seed = 5, amt = 1 } = {}) {
  const S = require('./surf'); let z = seed * 71 + 3; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const O = F.outline, top = Math.min(...O.map(p => p[1])), bot = Math.max(...O.map(p => p[1])), cut = top + (bot - top) * 0.32, up = O.filter(p => p[1] < cut);
  // the last of the glow: a faint soft halo round the hood only
  C.raw(`<ellipse cx="${g(F.top[0])}" cy="${g(F.top[1] + 50 * k)}" rx="${g(80 * k)}" ry="${g(70 * k)}" fill="#dce8f4" opacity="${g(0.12 * amt)}" filter="url(#soft2)"/>`);
  // the thin bright edge where it still clings: broken runs along the crown, brightest at the top
  for (let i = 0; i < up.length - 1; i++) { if (rnd() < 0.3) continue; const t = 1 - Math.abs(up[i][1] - top) / (cut - top + 1);
    C.raw(`<path d="M${g(up[i][0])},${g(up[i][1])}L${g(up[i + 1][0])},${g(up[i + 1][1])}" stroke="#f4f8ff" stroke-width="${g(2.6 * k)}" opacity="${g((0.25 + 0.7 * t) * amt)}" stroke-linecap="round"/>`); }
  // one short wisp curling off the crown, drifting (FAULTS 3: smoke short)
  const tp = F.top;
  { const x0 = tp[0], y0 = tp[1] + 2, dr = (rnd() < 0.5 ? 1 : -1) * 6;
    const pts = [[x0, y0]]; for (let j = 1; j <= 5; j++) pts.push([x0 + dr * j * k + Math.sin(j * 1.4) * 9 * k, y0 - j * 22 * k]);
    S.smoke(C, pts, 13 * k, { col: '#e8eef6', shade: '#7a8696', op: 0.45 }); }
}
// a warding charm, hung or flying, at p turned a deg, scale k: type 'doll' (twig poppet bound with red thread, round
// bound head, splayed arms/legs), 'bone' (a knuckle-bone), 'bag' (a little cloth bag tied at the neck), 'nail' (a bent
// iron nail), 'disc' (a pierced lead token). lit: the pale ward-glow still on it (0..1)
function charm(C, p, a, k = 1, type = 'doll', { lit = 0 } = {}) {
  const P = require('./r2parts'); const ink = INK;
  P.at(C, p, a, k, C2 => {
    if (lit > 0) C2.raw(`<circle cx="0" cy="0" r="22" fill="#dce8f4" opacity="${g(0.35 * lit)}" filter="url(#soft)"/>`);
    if (type === 'doll') {
      C2.raw(`<path d="M-3,-6L-14,-12M3,-6L15,-13M-2,8L-10,24M2,8L9,24" stroke="#5a4028" stroke-width="5" stroke-linecap="round"/><path d="M-3,-6L-14,-12M3,-6L15,-13M-2,8L-10,24M2,8L9,24" stroke="#a8825a" stroke-width="2.4" stroke-linecap="round"/>`);
      C2.raw(`<path d="M-6,-8L6,-8L5,10L-5,10Z" fill="#8a6a44" stroke="${ink}" stroke-width="1.8"/><circle cx="0" cy="-15" r="7" fill="#9a7a50" stroke="${ink}" stroke-width="1.8"/><path d="M-6,-6L6,-6M-5,2L5,2" stroke="#b02a1e" stroke-width="2.2"/><path d="M-4,-17L3,-13" stroke="#c8a878" stroke-width="1.2"/>`);
    } else if (type === 'bone') {
      C2.raw(`<path d="M-14,-3Q-18,-9 -12,-9Q-9,-5 -6,-4L6,-4Q9,-5 12,-9Q18,-9 14,-3Q18,3 12,3Q9,-1 6,0L-6,0Q-9,-1 -12,3Q-18,3 -14,-3Z" fill="#e4dcc4" stroke="${ink}" stroke-width="1.8"/><path d="M-6,-3L6,-3" stroke="#fff" stroke-width="1" opacity="0.7"/>`);
    } else if (type === 'bag') {
      C2.raw(`<path d="M-3,-10Q-12,-2 -11,8Q-8,15 0,15Q8,15 11,8Q12,-2 3,-10Z" fill="#6a5a44" stroke="${ink}" stroke-width="1.8"/><path d="M-5,-9L5,-9" stroke="#b02a1e" stroke-width="2.6"/><path d="M-3,-10L-6,-15M3,-10L5,-16" stroke="#6a5a44" stroke-width="2.4"/><path d="M-7,6Q-3,11 4,9" stroke="#3a2e22" stroke-width="1.2" fill="none"/><path d="M-8,0Q-7,-5 -3,-7" stroke="#a8967a" stroke-width="1.4" fill="none"/>`);
    } else if (type === 'nail') {
      C2.raw(`<path d="M-12,-2L6,-2L12,6" stroke="${ink}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M-12,-2L6,-2L12,6" stroke="#6a6e74" stroke-width="2.8" fill="none" stroke-linejoin="round"/><path d="M-14,-6L-14,2" stroke="${ink}" stroke-width="5"/><path d="M-12,-3L4,-3" stroke="#c8ced4" stroke-width="1" opacity="0.7"/>`);
    } else {
      C2.raw(`<circle cx="0" cy="0" r="9" fill="#8a8e8a" stroke="${ink}" stroke-width="1.8"/><circle cx="0" cy="-4" r="2" fill="${ink}"/><path d="M-5,3L5,3M0,-1L0,6" stroke="#4a4e4a" stroke-width="1.4"/><path d="M-6,-4Q-4,-7 0,-8" stroke="#e0e4e0" stroke-width="1.2" fill="none"/>`);
    }
  });
}
// a cord along pts (thin, twisted hemp), optionally with frayed loose fibres at its end
function cord(C, pts, { w = 3.4, col = '#b8a07a', fray = false } = {}) {
  const d = 'M' + pts.map(p => g(p[0]) + ',' + g(p[1])).join('L');
  C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${g(w + 2.4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${g(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  if (fray) { const e = pts[pts.length - 1], q = pts[pts.length - 2], u = [(e[0] - q[0]), (e[1] - q[1])], l = Math.hypot(u[0], u[1]) || 1;
    for (let i = -2; i <= 2; i++) { const a = Math.atan2(u[1], u[0]) + i * 0.35; C.raw(`<path d="M${g(e[0])},${g(e[1])}q${g(Math.cos(a) * 6)},${g(Math.sin(a) * 6)} ${g(Math.cos(a) * 11)},${g(Math.sin(a) * 11 + 2)}" stroke="${col}" stroke-width="1.2" fill="none"/>`); } }
}
// a smooth curve through pts, sampled to n points (for cords that sag or whip)
function curve(pts, n = 30) { const out = []; const c = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return [0, 1].map(i => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); };
  const P = [pts[0], ...pts, pts[pts.length - 1]], seg = pts.length - 1; for (let i = 0; i <= n; i++) { const t = i / n * seg, s = Math.min(seg - 1, Math.floor(t)); out.push(c(P[s], P[s + 1], P[s + 2], P[s + 3], t - s)); } return out; }
Object.assign(module.exports, { solidFoe, wardSkin, wardGutter, charm, cord, curve });
// a stock foe drawn in its pose (arms included) but darkened to the solid foe dark (FAULTS 5), its body rim and eyes
// put back bright: returns hy.foe's measure
function darkFoe(C, pose, o, { k = 0.42, rim, op = 0.55, eyes = true } = {}) {
  if (hy.CLOAK()) { const F = hy.foe(C, pose, Object.assign({}, o, { measure: true })); F.dress(C, { col: foeBlack(C, k), rim, op, lw: 3.4, eyes }); return F; }
  const AL = require('./parts_al'); if (!C._dkf) { C._dkf = 1; C.def(`<filter id="dkfoe" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="${k} 0 0 0 0  0 ${k} 0 0 0  0 0 ${k} 0 0  0 0 0 1 0"/></filter>`); }
  C.raw('<g filter="url(#dkfoe)">'); const F = hy.foe(C, pose, o); C.raw('</g>');
  C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="none" stroke="${rim || C.pal[3]}" stroke-width="3" stroke-opacity="${op}" stroke-linejoin="round"/>`);
  if (eyes) AL.foeEyes(C, F);
  return F;
}
module.exports.darkFoe = darkFoe;
// ---- charms a stranger reads as charms (B9 attempt 2; the stick poppet read as a gingerbread man). Each hangs from
// its top at p (the tie point), turned a deg, scale k: 'medal' (an oval tin saint medal on a loop, a raised figure),
// 'exvoto' (a little stamped tin plaque shaped as a heart), 'corn' (a straw corn-dolly: a plaited straw body with a
// twine-bound neck and waist, straw ends splayed below, straw texture), 'rag' (knotted rag strips), 'bell' (a small
// bronze bell with a clapper). lit: the pale ward-glow still on it.
function charm2(C, p, a, k = 1, type = 'medal', { lit = 0 } = {}) {
  const P = require('./r2parts'), ink = INK;
  P.at(C, p, a, k, C2 => {
    if (lit > 0) C2.raw(`<circle cx="0" cy="16" r="24" fill="#dce8f4" opacity="${g(0.32 * lit)}" filter="url(#soft)"/>`);
    if (type === 'medal') {
      C2.raw(`<ellipse cx="0" cy="3" rx="3.4" ry="4" fill="none" stroke="${ink}" stroke-width="3.4"/><ellipse cx="0" cy="3" rx="3.4" ry="4" fill="none" stroke="#a8acb0" stroke-width="1.6"/>`);
      C2.raw(`<ellipse cx="0" cy="19" rx="10" ry="13" fill="#9aa0a4" stroke="${ink}" stroke-width="2"/><ellipse cx="0" cy="19" rx="7.4" ry="10" fill="none" stroke="#5a6064" stroke-width="1.2"/><path d="M-1.6,26L-2.6,17Q0,11 2.6,17L1.6,26Z" fill="#c8ccd0" stroke="#4a5054" stroke-width="1"/><circle cx="0" cy="13.4" r="2.4" fill="#c8ccd0" stroke="#4a5054" stroke-width="1"/><path d="M-6,12Q-3,8 1,8" stroke="#eef2f4" stroke-width="1.4" fill="none"/>`);
    } else if (type === 'exvoto') {
      C2.raw(`<path d="M0,2L0,7" stroke="${ink}" stroke-width="2.4"/><path d="M0,30C-14,20 -16,10 -10,7C-5,4 -1,8 0,11C1,8 5,4 10,7C16,10 14,20 0,30Z" fill="#b8a46a" stroke="${ink}" stroke-width="2"/><path d="M0,25C-9,18 -10,12 -7,10" stroke="#6a5a2a" stroke-width="1.2" fill="none"/><path d="M-8,10Q-5,7 -2,10" stroke="#f0e4b0" stroke-width="1.4" fill="none"/>`);
      for (const [x, y] of [[-6, 14], [6, 14], [0, 20]]) C2.raw(`<circle cx="${x}" cy="${y}" r="1" fill="#6a5a2a"/>`);
    } else if (type === 'corn') {
      for (let i = -3; i <= 3; i++) C2.raw(`<path d="M${i * 1.6},30L${i * 3.4},${40 + Math.abs(i) * 0.6}" stroke="#c8a858" stroke-width="1.6"/>`);   // splayed straw ends
      C2.raw(`<path d="M-4,8Q-8,18 -6,30L6,30Q8,18 4,8Z" fill="#d4b464" stroke="${ink}" stroke-width="1.8"/>`);
      for (let i = 0; i < 6; i++) C2.raw(`<path d="M-5,${11 + i * 3.2}l5,2l5,-2" stroke="#8a6a2a" stroke-width="1" fill="none"/>`);   // the plait
      C2.raw(`<ellipse cx="0" cy="3" rx="5.4" ry="6" fill="#d8bc6c" stroke="${ink}" stroke-width="1.8"/><path d="M-3,0L-1,7M1,-1L2,7" stroke="#9a7a34" stroke-width="0.9"/>`);
      for (const y of [8.5, 21]) C2.raw(`<path d="M-6,${y}L6,${y}" stroke="${ink}" stroke-width="3.4"/><path d="M-6,${y}L6,${y}" stroke="#8a4a2a" stroke-width="2"/>`);   // twine bindings
      C2.raw(`<path d="M-5,9Q-12,12 -14,20M5,9Q12,12 14,20" stroke="#c8a858" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-5,9Q-12,12 -14,20M5,9Q12,12 14,20" stroke="${ink}" stroke-width="0.8" fill="none" opacity="0.5"/>`);   // straw arms
    } else if (type === 'rag') {
      C2.raw(`<circle cx="0" cy="3" r="4" fill="#8a3a2a" stroke="${ink}" stroke-width="1.6"/>`);
      for (const [dx, L, col, sw] of [[-3, 30, '#8a3a2a', -4], [1, 36, '#c8b898', 3], [4, 26, '#5a6a8a', 7]]) C2.raw(`<path d="M${dx},5Q${dx + sw * 0.4},${L * 0.5} ${dx + sw},${L}L${dx + sw + 3},${L - 2}Q${dx + 4},${L * 0.5} ${dx + 3},5Z" fill="${col}" stroke="${ink}" stroke-width="1.4"/>`);
    } else {   // bell
      C2.raw(`<path d="M0,0L0,6" stroke="${ink}" stroke-width="2.4"/><path d="M-3,8Q-4,6 0,5Q4,6 3,8" fill="none" stroke="${ink}" stroke-width="2"/><path d="M-4,9Q-5,17 -10,22L10,22Q5,17 4,9Q0,6 -4,9Z" fill="#a87a32" stroke="${ink}" stroke-width="2"/><ellipse cx="0" cy="22" rx="10" ry="2.6" fill="#5a3a12" stroke="${ink}" stroke-width="1.6"/><circle cx="1.6" cy="25" r="2.4" fill="#6a4a1a" stroke="${ink}" stroke-width="1.2"/><path d="M-3,11Q-4,16 -7,20" stroke="#f0d090" stroke-width="1.4" fill="none"/>`);
    }
  });
}
module.exports.charm2 = charm2;
// ---- batch 10 helpers ---------------------------------------------------------------------------------------------
// a low heap of straw on the floor round c (w wide, h high): many thin stalks lying every way but mostly flat, a few
// bent ones sticking up, ink-edged, pale gold on top, dark underneath; burning: embers glowing among the stalks and
// charred black ends; wet: darkened, flattened, glistening, no embers
function strawHeap(C, c, w, h, { burning = true, wet = false, seed = 3, n = 70 } = {}) {
  const S = require('./surf'); let z = seed * 131 + 7; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  C.raw(`<ellipse cx="${g(c[0])}" cy="${g(c[1] - h * 0.25)}" rx="${g(w * 0.5)}" ry="${g(h * 0.55)}" fill="${wet ? '#2a2418' : '#3a2c14'}"/>`);
  for (let i = 0; i < n; i++) { const t = rnd(), x = c[0] + (rnd() - 0.5) * w * (1 - 0.35 * t), y = c[1] - h * t * (0.6 + rnd() * 0.4), a = (rnd() - 0.5) * (rnd() < 0.15 ? 2.4 : 0.9), L = 16 + rnd() * 26;
    const p0 = [x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2], p1 = [x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2];
    const col = wet ? ['#6a5a34', '#7a6a40', '#5a4a2a'][i % 3] : ['#c8a858', '#d8b868', '#a8883e', '#e4c878'][i % 4];
    C.raw(`<path d="M${g(p0[0])},${g(p0[1])}L${g(p1[0])},${g(p1[1])}" stroke="#2a1e0c" stroke-width="3.6" stroke-linecap="round"/><path d="M${g(p0[0])},${g(p0[1])}L${g(p1[0])},${g(p1[1])}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`);
    if (wet && rnd() < 0.2) C.raw(`<path d="M${g(p0[0] + 2)},${g(p0[1] - 1)}L${g((p0[0] + p1[0]) / 2)},${g((p0[1] + p1[1]) / 2 - 1)}" stroke="#e8f4fa" stroke-width="1" opacity="0.8"/>`);
    if (burning && !wet && rnd() < 0.12) C.raw(`<path d="M${g(p1[0] - Math.cos(a) * 6)},${g(p1[1] - Math.sin(a) * 6)}L${g(p1[0])},${g(p1[1])}" stroke="#1a0e06" stroke-width="3" stroke-linecap="round"/>`); }
  if (burning && !wet) { C.raw(`<ellipse cx="${g(c[0])}" cy="${g(c[1] - h * 0.3)}" rx="${g(w * 0.45)}" ry="${g(h * 0.6)}" fill="#ff8a30" opacity="0.2" filter="url(#soft)"/>`);
    for (let i = 0; i < 7; i++) S.ember(C, [c[0] + (rnd() - 0.5) * w * 0.7, c[1] - h * rnd() * 0.6], 3 + rnd() * 3); }
}
module.exports.strawHeap = strawHeap;
// a faggot seen side-on (B9 auto_da_fe lesson: never end-on rosettes): rough sticks of uneven length, twigs poking out,
// two cord bindings; lit: warm light on it; charred: sticks blackened toward one end (b) with ember cracks there
function faggot(C, a, b, w, { lit = false, charred = 0, seed = 1 } = {}) { let z = seed * 77 + 5; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], m = 7, Q = (t, o) => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o];
  const sticks = []; for (let i = 0; i < m; i++) sticks.push([(i / (m - 1) - 0.5) * w * (0.8 + rnd() * 0.2), -rnd() * 16, L + rnd() * 20 - 8, 3.4 + rnd() * 2.6]);
  for (const [o, t0, t1, sw] of sticks) { const p0 = Q(t0, o), p1 = Q(t1, o + (rnd() - 0.5) * 3), mid = Q((t0 + t1) / 2, o + (rnd() - 0.5) * 3);
    const col = lit ? ['#9a7448', '#b08858', '#c8a068'][Math.floor(rnd() * 3)] : ['#4a3420', '#5a4028', '#6a4a30'][Math.floor(rnd() * 3)], d = `M${g(p0[0])},${g(p0[1])}Q${g(mid[0])},${g(mid[1])} ${g(p1[0])},${g(p1[1])}`;
    C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${g(sw + 2.2)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${g(sw)}" fill="none" stroke-linecap="round"/>`);
    if (charred > 0) { const c0 = Q(t1 - (t1 - t0) * charred, o), d2 = `M${g(c0[0])},${g(c0[1])}L${g(p1[0])},${g(p1[1])}`; C.raw(`<path d="${d2}" stroke="#120c08" stroke-width="${g(sw)}" stroke-linecap="round"/>`);
      if (rnd() < 0.5) { const e = Q(t1 - (t1 - t0) * charred * rnd(), o); C.raw(`<path d="M${g(e[0] - u[0] * 4)},${g(e[1] - u[1] * 4)}L${g(e[0] + u[0] * 4)},${g(e[1] + u[1] * 4)}" stroke="#ff8a30" stroke-width="1.6" stroke-linecap="round"/>`); } }
    else C.raw(`<path d="${d}" stroke="${lit ? '#f0c890' : '#8a6a48'}" stroke-width="1" fill="none" opacity="0.6" transform="translate(${g(-n[0] * sw * 0.3)},${g(-n[1] * sw * 0.3)})"/>`);
    if (rnd() < 0.4) { const e = rnd() < 0.5 ? p1 : p0, sg = rnd() < 0.5 ? 1 : -1, dd = e === p1 ? 1 : -1, tw = [e[0] + (u[0] * 0.7 + n[0] * sg * 0.7) * 16 * dd, e[1] + (u[1] * 0.7 + n[1] * sg * 0.7) * 16 * dd];
      C.raw(`<path d="M${g(e[0])},${g(e[1])}L${g(tw[0])},${g(tw[1])}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${g(e[0])},${g(e[1])}L${g(tw[0])},${g(tw[1])}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`); } }
  for (const t of [0.3, 0.72]) { const c0 = Q(L * t, -w * 0.55), c1 = Q(L * t + 3, w * 0.55), cm = Q(L * t + 5, 0);
    C.raw(`<path d="M${g(c0[0])},${g(c0[1])}Q${g(cm[0])},${g(cm[1])} ${g(c1[0])},${g(c1[1])}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${g(c0[0])},${g(c0[1])}Q${g(cm[0])},${g(cm[1])} ${g(c1[0])},${g(c1[1])}" stroke="${charred > 0.6 && t > 0.5 ? '#3a2a1a' : '#a88a58'}" stroke-width="3.4" fill="none"/>`); }
}
// an iron chain along pts (sampled to link spacing): oval links alternating face-on and edge-on, inked, lit on top
function chainLinks(C, pts, { lk = 13, w = 4.2, col = '#7a7e84' } = {}) { const out = [];
  let acc = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < L; d += 1) { acc += 1; if (acc >= lk) { acc = 0; out.push([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI]); } } }
  out.forEach(([x, y, an], i) => { const face = i % 2 === 0, rx = lk * 0.72, ry = face ? lk * 0.42 : lk * 0.14;
    C.raw(`<ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(rx)}" ry="${g(ry)}" transform="rotate(${g(an)} ${g(x)} ${g(y)})" fill="none" stroke="${INK}" stroke-width="${g(w + 2.4)}"/><ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(rx)}" ry="${g(ry)}" transform="rotate(${g(an)} ${g(x)} ${g(y)})" fill="none" stroke="${col}" stroke-width="${g(w)}"/>`);
    if (face) C.raw(`<path d="M${g(x - rx * 0.6)},${g(y - ry * 0.9)}L${g(x + rx * 0.2)},${g(y - ry * 1.05)}" transform="rotate(${g(an)} ${g(x)} ${g(y)})" stroke="#d8dee4" stroke-width="1.2" opacity="0.8"/>`); });
  return out;
}
// a hanging chain between a and b sagging by `sag` px: a catenary-like curve (cosh), n points
function catenary(a, b, sag, n = 40) { return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y0 = a[1] + (b[1] - a[1]) * t, c = 2.2, s = (Math.cosh(c * (2 * t - 1)) - Math.cosh(c)) / (1 - Math.cosh(c)); return [x, y0 + sag * s]; }); }
Object.assign(module.exports, { faggot, chainLinks, catenary });
// ---- the pv WATER and STEAM standard (B10 attempt 2; see cheat/pv.md) ------------------------------------------------
// One round drop of water at p moving along dir (r its radius): a teardrop, light and translucent, NO dark outline; a
// faint cool shade on its lower side, a white glint on its upper side, a soft halo so it reads on the dark.
function waterDrop(C, p, r, dir = [0, 1], { op = 0.8, long = 1.5 } = {}) { const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], n = [-u[1], u[0]];
  const T = (a, b) => [p[0] + u[0] * a + n[0] * b, p[1] + u[1] * a + n[1] * b], pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI * 2, x = Math.cos(t), y = Math.sin(t); pts.push(T(x < 0 ? x * r * long : x * r, y * r * (x < 0 ? 1 + x * 0.55 : 1))); }
  const d = K.smooth(pts, true, 0.8);
  C.raw(`<path d="${d}" fill="#e4f4ff" opacity="${g(op * 0.3)}" filter="url(#soft)"/><path d="${d}" fill="#8cc8f0" opacity="${g(op)}" stroke="#5aa0d4" stroke-width="1" stroke-opacity="0.8"/>`);
  C.raw(`<path d="M${g(T(-r * 0.2, r * 0.7)[0])},${g(T(-r * 0.2, r * 0.7)[1])}Q${g(T(r * 0.7, r * 0.6)[0])},${g(T(r * 0.7, r * 0.6)[1])} ${g(T(r * 0.9, 0)[0])},${g(T(r * 0.9, 0)[1])}" stroke="#4e7c9a" stroke-width="${g(Math.max(0.8, r * 0.28))}" fill="none" opacity="${g(op * 0.6)}" stroke-linecap="round"/>`);
  const gl = T(r * 0.15, -r * 0.42); C.raw(`<circle cx="${g(gl[0])}" cy="${g(gl[1])}" r="${g(Math.max(0.9, r * 0.28))}" fill="#ffffff" opacity="${g(Math.min(1, op + 0.15))}"/>`);
}
// A thrown sheet of water along pts (source first), wMax its greatest width: translucent and light with no dark
// outline; thin at the source, swelling, its edges ragged; at `tear` of the way it splits into `ropes` thinning ropes
// that fan out and break into rows of round drops, with spray and a few big blobs, all thinning as they fly.
function waterSheet(C, pts, wMax, { tear = 0.5, ropes = 5, fan = 0.9, seed = 4, op = 0.62, spray = 18, blobs = 3, ropeLen = [0.08, 0.2], jag = 1 } = {}) {
  let z = seed * 97 + 11; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Pp = curve(pts, 60), N = Pp.length - 1, tan = i => { const a = Pp[Math.max(0, i - 1)], b = Pp[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const iT = Math.round(N * tear), Lf = [], Rt = [];
  for (let i = 0; i <= iT; i++) { const t = i / iT, w = wMax * (0.12 + 0.88 * Math.sin(Math.PI / 2 * Math.min(1, t * 1.25))), u = tan(i), n = [-u[1], u[0]], jl = 1 + (rnd() - 0.5) * 0.35 * t * jag, jr = 1 + (rnd() - 0.5) * 0.35 * t * jag;
    Lf.push([Pp[i][0] + n[0] * w / 2 * jl, Pp[i][1] + n[1] * w / 2 * jl]); Rt.push([Pp[i][0] - n[0] * w / 2 * jr, Pp[i][1] - n[1] * w / 2 * jr]); }
  // the ragged torn front edge of the sheet (scallops where the ropes leave)
  const uT = tan(iT), nT = [-uT[1], uT[0]], front = []; for (let k = 0; k <= ropes * 2; k++) { const o = (k / (ropes * 2) - 0.5) * wMax * 0.95, dd = k % 2 ? -wMax * 0.12 : wMax * 0.05; front.push([Pp[iT][0] + nT[0] * o + uT[0] * dd, Pp[iT][1] + nT[1] * o + uT[1] * dd]); }
  const body = [...Lf, ...front.slice().reverse().filter((_, i) => i > 0 && i < front.length - 1), ...Rt.slice().reverse()];
  const d = K.smooth(body, true, 0.5);
  const mi = Math.floor(iT * 0.6), wg = 'ws' + C.id_(); C.def(`<linearGradient id="${wg}" gradientUnits="userSpaceOnUse" x1="${g(Lf[mi][0])}" y1="${g(Lf[mi][1])}" x2="${g(Rt[mi][0])}" y2="${g(Rt[mi][1])}"><stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#9fd4f6"/><stop offset="1" stop-color="#3f8ec8"/></linearGradient>`);
  C.raw(`<path d="${d}" fill="#e4f4ff" opacity="${g(op * 0.4)}" filter="url(#soft)"/><path d="${d}" fill="url(#${wg})" opacity="${g(op)}" stroke="#7ab4d8" stroke-width="1.6" stroke-opacity="0.8"/>`);
  // light falling through it: a broad pale core and a few bright streaks along the flow, the far edge a touch cooler
  C.raw(`<path d="M${Pp.slice(1, iT).map(q => g(q[0]) + ',' + g(q[1])).join('L')}" stroke="#eef8ff" stroke-width="${g(wMax * 0.3)}" fill="none" opacity="${g(op * 0.55)}" stroke-linecap="round" filter="url(#fig)"/>`);
  for (let s = 0; s < 4; s++) { const o = (rnd() - 0.5) * 0.6, a0 = Math.floor(iT * (0.2 + rnd() * 0.3)), a1 = Math.min(iT, a0 + Math.floor(iT * 0.35)), seg = [];
    for (let i = a0; i <= a1; i++) { const w = wMax * (0.12 + 0.88 * Math.sin(Math.PI / 2 * Math.min(1, i / iT * 1.25))), u = tan(i), n = [-u[1], u[0]]; seg.push([Pp[i][0] + n[0] * w * o, Pp[i][1] + n[1] * w * o]); }
    C.raw(`<path d="M${seg.map(q => g(q[0]) + ',' + g(q[1])).join('L')}" stroke="#ffffff" stroke-width="${g(1.4 + rnd() * 1.4)}" fill="none" opacity="0.8" stroke-linecap="round"/>`); }
  C.raw(`<path d="M${Rt.slice(Math.floor(iT * 0.3)).map(q => g(q[0]) + ',' + g(q[1])).join('L')}" stroke="#6a9ab8" stroke-width="2" fill="none" opacity="${g(op * 0.6)}"/>`);
  // ropes: from the torn front, fanning out, thinning, waving, each breaking into a row of round drops
  const endDir = tan(N);
  for (let k = 0; k < ropes; k++) { const o = ((k + 0.5) / ropes - 0.5), st = [Pp[iT][0] + nT[0] * o * wMax * 0.9, Pp[iT][1] + nT[1] * o * wMax * 0.9];
    const remain = Pp.slice(iT, iT + Math.floor((Pp.length - iT) * (0.55 + rnd() * 0.45))), Lr = remain.length, rope = [], amp = 2 + rnd() * 4, ph = rnd() * 6;
    for (let i = 0; i < Lr; i++) { const t = i / (Lr - 1), base = remain[i], spread = o * wMax * (0.9 + fan * 2.2 * t), u = tan(iT + i), n = [-u[1], u[0]], wav = Math.sin(t * (5 + k) + ph) * amp * t;
      rope.push([base[0] + n[0] * (spread + wav) + u[0] * (rnd() - 0.5) * 4, base[1] + n[1] * (spread + wav) + u[1] * (rnd() - 0.5) * 4 + t * t * 18]); }
    const brk = Math.floor(Lr * (ropeLen[0] + rnd() * ropeLen[1])), solid = rope.slice(0, brk + 1);
    for (let i = 1; i < solid.length; i++) { const t = i / Lr, w = Math.max(1.6, wMax * 0.13 * (1 - t * 1.4)); C.raw(`<path d="M${g(solid[i - 1][0])},${g(solid[i - 1][1])}L${g(solid[i][0])},${g(solid[i][1])}" stroke="#8cc8f0" stroke-width="${g(w)}" stroke-linecap="round" opacity="${g(op + 0.15)}"/>`); }
    C.raw(`<path d="M${solid.map(q => g(q[0]) + ',' + g(q[1])).join('L')}" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.7"/>`);
    for (let i = brk + 2; i < Lr; i += 2 + Math.floor(rnd() * 2)) { const t = i / Lr, rr = Math.max(2, wMax * 0.1 * (1.15 - t) * (0.6 + rnd() * 0.6)); waterDrop(C, rope[i], rr, [rope[i][0] - rope[i - 1][0], rope[i][1] - rope[i - 1][1]], { op: op + 0.15 }); } }
  // spray: small drops round the front and the ropes; and a few big blobs flung ahead
  for (let i = 0; i < spray; i++) { const j = iT + Math.floor(rnd() * (N - iT)), u = tan(j), n = [-u[1], u[0]], o = (rnd() - 0.5) * wMax * 2.6 * (j - iT) / (N - iT + 1) + (rnd() - 0.5) * wMax * 0.8;
    waterDrop(C, [Pp[j][0] + n[0] * o, Pp[j][1] + n[1] * o + rnd() * 10], 1.6 + rnd() * 2.2, u, { op: 0.75 }); }
  for (let i = 0; i < blobs; i++) { const j = Math.min(N, iT + Math.floor((0.3 + 0.6 * rnd()) * (N - iT))), u = tan(j), n = [-u[1], u[0]], o = (rnd() - 0.5) * wMax * 1.6;
    waterDrop(C, [Pp[j][0] + n[0] * o, Pp[j][1] + n[1] * o], wMax * (0.16 + rnd() * 0.08), u, { op: 0.8, long: 1.3 }); }
  return { Pp, end: Pp[N], endDir };
}
// Drops flung along a curve pts (from the source): round teardrops spaced along it, oriented to the flight, big and
// close near the source, smaller and scattered further on; a fraction drifts off either side.
function dropsArc(C, pts, { n = 40, r0 = 6, r1 = 2.6, spread = 30, seed = 5 } = {}) { let z = seed * 71 + 3; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Pp = curve(pts, 120), N = Pp.length - 1;
  for (let k = 0; k < n; k++) { const t = (k + rnd() * 0.8) / n, i = Math.min(N - 1, Math.floor(t * N)), a = Pp[i], b = Pp[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], nn = [-u[1], u[0]], o = (rnd() - 0.5) * spread * (0.3 + t * 1.4);
    waterDrop(C, [a[0] + nn[0] * o, a[1] + nn[1] * o], Math.max(1.8, (r0 + (r1 - r0) * t) * (0.7 + rnd() * 0.5)), u, { long: 1.4 + rnd() * 0.5 }); }
  return Pp;
}
// Small splash where a drop lands on a surface at p: a few short droplet arcs flung up and out, a wet glint; no outline
function splashSmall(C, p, s = 1, { seed = 2 } = {}) { let z = seed * 37 + 1; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  C.raw(`<ellipse cx="${g(p[0])}" cy="${g(p[1])}" rx="${g(6 * s)}" ry="${g(2 * s)}" fill="#cfe6f4" opacity="0.3"/><path d="M${g(p[0] - 6 * s)},${g(p[1] - 1)}L${g(p[0] + 2 * s)},${g(p[1] - 2)}" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>`);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 4 - 0.5) * 2.2, L = (8 + rnd() * 8) * s, q = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L * 0.9]; waterDrop(C, q, (1.3 + rnd() * 1.2) * s, [Math.cos(a), Math.sin(a)], { op: 0.85, long: 1.3 }); }
}
// Soft steam along pts (from its source): no outlines; overlapping blurred lobes of white with low alpha, densest at
// the source, growing and fading along the way, with a few thin wispy curls on its edges.
function steamSoft(C, pts, w, { op = 0.6, seed = 3, curls = 3, dense = 1 } = {}) { let z = seed * 53 + 9; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Pp = curve(pts, 40), N = Pp.length - 1;
  for (let i = 0; i <= N; i += 1) { const t = i / N; if (rnd() < 0.3) continue; const r = w * (0.35 + t * 0.9) * (0.7 + rnd() * 0.6), q = [Pp[i][0] + (rnd() - 0.5) * w * 0.5 * (0.3 + t), Pp[i][1] + (rnd() - 0.5) * w * 0.4 * (0.3 + t)];
    C.raw(`<ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(r)}" ry="${g(r * (0.7 + rnd() * 0.3))}" fill="#f4f7fa" opacity="${g(Math.min(0.9, op * dense * (1 - t * 0.75) * 0.7))}" filter="url(#soft)"/>`); }
  C.raw(`<path d="M${Pp.map(q => g(q[0]) + ',' + g(q[1])).join('L')}" stroke="#ffffff" stroke-width="${g(w * 0.7)}" fill="none" opacity="${g(op * 0.55)}" stroke-linecap="round" filter="url(#soft)"/>`);   // the dense core, soft
  for (let c = 0; c < curls; c++) { const i0 = Math.floor(N * (0.2 + rnd() * 0.6)), q = Pp[i0], R = w * (0.3 + rnd() * 0.4), sg = rnd() < 0.5 ? 1 : -1;
    C.raw(`<path d="M${g(q[0])},${g(q[1])}q${g(R * sg)},${g(-R * 0.6)} ${g(R * 1.4 * sg)},${g(R * 0.1)}q${g(R * 0.3 * sg)},${g(R * 0.5)} ${g(-R * 0.2 * sg)},${g(R * 0.55)}" stroke="#ffffff" stroke-width="2" fill="none" opacity="${g(op * 0.55)}" stroke-linecap="round" filter="url(#soft)"/>`); }
}
Object.assign(module.exports, { waterDrop, waterSheet, dropsArc, splashSmall, steamSoft });
// ---- batch 11 helpers ---------------------------------------------------------------------------------------------
const rng11 = seed => { let z = (Math.abs(seed) * 131 + 17) % 233280; return () => ((z = (z * 9301 + 49297) % 233280) / 233280); };
// one tongue of flame's outline: root b, heading a (deg), length L, root width w, sway (px the body snakes sideways),
// k = the layer's share of the width, kl of the length. Fat low, necking, then a long torn tip: never a leaf or a cone.
function tongueD(b, a, L, w, sway, k = 1, kl = 1, ph = 0) { const u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], n = [-u[1], u[0]], l = [], r = [], m = 9, LL = L * kl;
  for (let i = 0; i <= m; i++) { const t = i / m, s = sway * Math.sin(t * 4.4 + ph) * t, wd = w * k * (0.1 + 0.9 * Math.sin(Math.PI * Math.min(1, 0.05 + t * 1.3 - t * t * 0.37))) * Math.pow(1 - t, 0.72) + 0.4, c = [b[0] + u[0] * LL * t + n[0] * s, b[1] + u[1] * LL * t + n[1] * s];
    l.push([c[0] + n[0] * wd / 2, c[1] + n[1] * wd / 2]); r.unshift([c[0] - n[0] * wd / 2, c[1] - n[1] * wd / 2]); }
  return smooth(l.concat(r), true, 0.8); }
// a body of fire made of many tongues: list of { b, a, L, w, s (sway), ph }. All the dark outer skins are drawn first,
// then all the orange, then all the hot cores, so they melt into one fire with dark rifts between the tips. No ink.
function flames(C, list, { cols = ['#a8561a', '#e2872c', '#ffd27a', '#fff3cc'], op = 1, core = 1, glow = 0.5 } = {}) {
  const lay = (k, kl, col, o, fl) => C.raw(`<g opacity="${g(o * op)}"${fl ? ` filter="url(#${fl})"` : ''}>` + list.map(q => `<path d="${tongueD(q.b, q.a, q.L, q.w, q.s || 0, k, kl, q.ph || 0)}" fill="${col}"/>`).join('') + '</g>');
  if (glow) lay(1.5, 1.04, '#ff8a30', glow * 0.5, 'soft');
  lay(1, 1, cols[0], 0.9); lay(0.78, 0.86, cols[1], 0.95); if (core > 0) { lay(0.5, 0.64, cols[2], 0.9 * core); lay(0.26, 0.42, cols[3], 0.9 * core); } }
// hot flecks: one ember at p, radius r, flying along dir with a short fading tail (a comet, not a dash)
function fleck(C, p, r, dir, tail = 4, op = 1) { const l = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / l, dir[1] / l], n = [-u[1], u[0]], e = [p[0] - u[0] * r * tail, p[1] - u[1] * r * tail], id = 'fk' + C.id_();
  C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${g(p[0])}" y1="${g(p[1])}" x2="${g(e[0])}" y2="${g(e[1])}"><stop offset="0" stop-color="#ff9a3a" stop-opacity="0.85"/><stop offset="1" stop-color="#d8661a" stop-opacity="0"/></linearGradient>`);
  halo(C, p, r * 5, 0.55 * op);
  C.raw(`<g opacity="${g(op)}"><path d="M${g(p[0] + n[0] * r * 0.8)},${g(p[1] + n[1] * r * 0.8)}L${g(e[0])},${g(e[1])}L${g(p[0] - n[0] * r * 0.8)},${g(p[1] - n[1] * r * 0.8)}Z" fill="url(#${id})"/><circle cx="${g(p[0])}" cy="${g(p[1])}" r="${g(r)}" fill="#f08a2c"/><circle cx="${g(p[0] + u[0] * r * 0.15)}" cy="${g(p[1] + u[1] * r * 0.15)}" r="${g(r * 0.55)}" fill="#ffe0a0"/></g>`); }
// a bed of live coals: a glowing heap covered by packed, crusted, angular lumps that nearly touch, so the heat shows only
// as jagged seams between them (hottest at the middle), dulling to grey ash at the edges. c = centre of its foot.
function coalBed(C, c, w, h, { seed = 4, size = 15, hot = 1 } = {}) { const r = rng11(seed), id = 'cb' + C.id_();
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${g(c[0])}" cy="${g(c[1] - h * 0.5)}" r="${g(w * 0.52)}" gradientTransform="translate(0 ${g((c[1] - h * 0.5) * (1 - Math.max(0.3, h / w * 1.3)))}) scale(1 ${g(Math.max(0.3, h / w * 1.3))})"><stop offset="0" stop-color="#ffe9a8"/><stop offset="0.4" stop-color="#ff9a34"/><stop offset="0.75" stop-color="#b0521a"/><stop offset="1" stop-color="#3a2418"/></radialGradient>`);
  const top = x => { const t = (x - c[0]) / (w / 2); return Math.abs(t) >= 1 ? 0 : h * Math.pow(1 - t * t, 0.8); };
  const out = []; for (let i = 0; i <= 24; i++) { const x = c[0] - w / 2 + w * i / 24; out.push([x, c[1] - top(x) * (0.9 + r() * 0.15)]); } for (let i = 24; i >= 0; i--) { const x = c[0] - w / 2 + w * i / 24, t = i / 12 - 1; out.push([x, c[1] + h * 0.28 * Math.sqrt(Math.max(0, 1 - t * t))]); }
  C.raw(`<path d="${smooth(out, true, 0.6)}" fill="#ff8a30" opacity="0.4" filter="url(#soft2)"/><path d="${smooth(out, true, 0.6)}" fill="url(#${id})"/>`);
  let row = 0; for (let y = c[1] + h * 0.24; y > c[1] - h * 1.02; y -= size * 0.62, row++) for (let x = c[0] - w / 2 + (row % 2) * size * 0.6; x < c[0] + w / 2; x += size * 1.22) {
    const t = (x - c[0]) / (w / 2), lo = c[1] + h * 0.26 * Math.sqrt(Math.max(0, 1 - t * t)); if (y < c[1] - top(x) * 0.96 || y > lo) continue;
    const cx = x + (r() - 0.5) * size * 0.3, cy = y + (r() - 0.5) * size * 0.2, R = size * (0.56 + r() * 0.12), m = 6 + Math.floor(r() * 2), a0 = r() * 6, P = []; for (let k = 0; k < m; k++) { const a = a0 + k / m * Math.PI * 2; P.push([cx + Math.cos(a) * R * (0.82 + r() * 0.3), cy + Math.sin(a) * R * 0.66 * (0.82 + r() * 0.3)]); }
    const e = Math.abs(t), hh = Math.max(0, 1 - e * 1.1) * hot, col = e > 0.78 ? ['#6f7074', '#5c5d62', '#83848a'][Math.floor(r() * 3)] : hh > 0.55 && r() < 0.35 ? '#8a3c12' : ['#2a1c16', '#34221a', '#201612'][Math.floor(r() * 3)];
    const d = 'M' + P.map(q => g(q[0]) + ',' + g(q[1])).join('L') + 'Z';
    C.raw(`<path d="${d}" fill="${col}"/><path d="M${g(P[0][0])},${g(P[0][1])}L${g(P[1][0])},${g(P[1][1])}L${g(cx)},${g(cy)}L${g(P[2][0])},${g(P[2][1])}" stroke="${e > 0.78 ? '#a8a9ae' : r() < hh ? '#ff9a3a' : '#5a4436'}" stroke-width="1.1" fill="none" opacity="0.75"/>`); }
  return { top }; }
// a mass of smoke as soft lobes, back to front: list of [x, y, r, depth 0..1 (1 = near)]; each lobe has no outline, its
// belly lit by the fire at `fire` (warm, fading with distance), its crown cold grey, and a soft dark under its near edge
// that parts it from the lobe behind.
function smokeMass(C, lobes, { fire, reach = 420, cold = '#a7a9ae', mid = '#6c6a6a', dark = '#2b2827', warm = '#e08a3e', op = 0.9 } = {}) {
  const mk = (stops, cx, cy) => { const id = 'sm' + C.id_(); C.def(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.5" fx="${cx}" fy="${cy}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}" stop-opacity="${s[2]}"/>`).join('')}</radialGradient>`); return id; };
  const gD = mk([[0, dark, 0.8], [0.6, dark, 0.55], [1, dark, 0]], 0.5, 0.5), gM = mk([[0, mid, 1], [0.62, mid, 0.85], [1, mid, 0]], 0.5, 0.5), gC = mk([[0, cold, 0.95], [0.5, cold, 0.5], [1, cold, 0]], 0.5, 0.5), gW = mk([[0, warm, 0.95], [0.5, warm, 0.45], [1, warm, 0]], 0.5, 0.5);
  const el = (x, y, rx, ry, id, o) => `<ellipse cx="${g(x)}" cy="${g(y)}" rx="${g(rx)}" ry="${g(ry)}" fill="url(#${id})" opacity="${g(o)}"/>`;
  for (const [x, y, r, dp = 0.5] of lobes) { const d = Math.hypot(x - fire[0], y - fire[1]), w = Math.max(0, 1 - d / reach), ux = (fire[0] - x) / (d || 1), uy = (fire[1] - y) / (d || 1);
    C.raw(`<g opacity="${g(op * (0.72 + 0.28 * dp))}">` + el(x + r * 0.05, y + r * 0.16, r * 1.12, r * 1.02, gD, 0.75) + el(x, y, r, r * 0.9, gM, 1) + el(x - ux * r * 0.28 - r * 0.08, y - r * 0.34, r * 0.66, r * 0.46, gC, 0.35 + 0.4 * dp) + (w > 0.02 ? el(x + ux * r * 0.4, y + uy * r * 0.42, r * 0.7, r * 0.5, gW, 0.95 * w) : '') + '</g>'); } }
Object.assign(module.exports, { rng11, tongueD, flames, fleck, coalBed, smokeMass });
// a soft round glow with a true fall-off (no disc edge)
function halo(C, p, r, op, col) { return r > 90 ? hy.keep(C, () => halo0(C, p, r, op, col), 0.4) : halo0(C, p, r, op, col); }
function halo0(C, p, r, op = 0.5, col = '#ff8a30') { const k = '_h' + col; if (!C[k]) { C[k] = 'hl' + C.id_(); C.def(`<radialGradient id="${C[k]}"><stop offset="0" stop-color="${col}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${col}" stop-opacity="0.35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`); }
  C.raw(`<circle cx="${g(p[0])}" cy="${g(p[1])}" r="${g(r)}" fill="url(#${C[k]})" opacity="${g(op)}"/>`); }
// the black a darkFoe body is painted in (its filter works in linear light), so an arm can match it exactly
function foeBlack(C, k = 0.42) { const DK = require('../dyn_kit'), D = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1), h = D.startsWith('#') ? [1, 3, 5].map(i => parseInt(D.slice(i, i + 2), 16)) : D.match(/\d+/g).map(Number);
  return 'rgb(' + h.slice(0, 3).map(v => { const l = v / 255 <= 0.04045 ? v / 255 / 12.92 : Math.pow((v / 255 + 0.055) / 1.055, 2.4), m = l * k; return Math.round(255 * (m <= 0.0031308 ? m * 12.92 : 1.055 * Math.pow(m, 1 / 2.4) - 0.055)); }).join(',') + ')'; }
// a foe's hand past the wrist wr, the forearm along u2: 'fist' = as wide as the sleeve, four finger rolls side by side
// under a knuckle line, the thumb laid across them; 'open' = a palm with four separate bent fingers and a thumb.
// flip puts the thumb on the other side. Same black as the body, a thin rim, dark grooves; no cuff ring.
function foeHand(C, wr, u, k = 1, { type = 'fist', col, rim = '#c8965a', op = 0.6, flip = false, lw = 2.2 } = {}) {
  const n = flip ? [u[1], -u[0]] : [-u[1], u[0]], q = (a, b) => [wr[0] + (u[0] * a + n[0] * b) * k, wr[1] + (u[1] * a + n[1] * b) * k], P2 = p => g(p[0]) + ',' + g(p[1]); let parts;
  if (type === 'open') { const fin = (b0, a1, b1, a2, b2, w) => { const c = [q(22, b0), q(a1, b1), q(a2, b2)], o = (p0, p1, r) => { const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; return [-(p1[1] - p0[1]) / l * r * k, (p1[0] - p0[0]) / l * r * k]; }, e0 = o(c[0], c[1], w), e1 = o(c[1], c[2], w * 0.86), l2 = Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) || 1, t = [(c[2][0] - c[1][0]) / l2 * w * k, (c[2][1] - c[1][1]) / l2 * w * k];
      return smooth([[c[0][0] + e0[0], c[0][1] + e0[1]], [c[1][0] + e1[0] * 1.08, c[1][1] + e1[1] * 1.08], [c[2][0] + e1[0] * 0.8, c[2][1] + e1[1] * 0.8], [c[2][0] + t[0], c[2][1] + t[1]], [c[2][0] - e1[0] * 0.8, c[2][1] - e1[1] * 0.8], [c[1][0] - e1[0] * 1.08, c[1][1] - e1[1] * 1.08], [c[0][0] - e0[0], c[0][1] - e0[1]]], true, 0.7); };
    parts = [smooth([q(-14, -17), q(8, -24), q(28, -25), q(36, -8), q(35, 12), q(24, 24), q(4, 22), q(-14, 16)], true, 0.8), fin(-20, 50, -34, 70, -30, 6.4), fin(-8, 60, -14, 84, -6, 6.8), fin(5, 60, 5, 82, 16, 6.6), fin(17, 50, 22, 68, 35, 6), fin(20, 26, 40, 46, 52, 7)]; }
  else parts = [smooth([q(-16, -20), q(4, -27), q(16, -31), q(20, 0), q(16, 30), q(2, 27), q(-16, 20)], true, 0.8), ...(type === 'point' ? [smooth([q(4, -29), q(34, -28), q(62, -25), q(88, -20), q(93, -14.5), q(87, -9.5), q(60, -11), q(30, -12), q(4, -12)], true, 0.75)] : []), ...(type === 'point' ? [-7.5, 7.5, 22.5] : [-22.5, -7.5, 7.5, 22.5]).map((b, i) => smooth([q(12, b - 8.6), q(34 - Math.abs(i - 1.3) * 2.4, b - 8), q(42 - Math.abs(i - 1.3) * 3, b), q(34 - Math.abs(i - 1.3) * 2.4, b + 8), q(12, b + 8.6)], true, 0.85))];
  C.raw(parts.map(d => `<path d="${d}" fill="${col}" stroke="${rim}" stroke-width="${g(lw * 2)}" stroke-opacity="${op}" stroke-linejoin="round"/>`).join('') + parts.map(d => `<path d="${d}" fill="${col}"/>`).join(''));
  if (type !== 'open') { // grooves between the finger rolls, the knuckle line, the thumb across the lower three
    const gr = [-15, 0, 15].map(b => `M${P2(q(38, b))}Q${P2(q(28, b + 1.5))} ${P2(q(16, b))}`).join('');
    C.raw(`<path d="${gr}" stroke="#000" stroke-width="${g(3.4 * k)}" fill="none" stroke-linecap="round"/><path d="${gr}" stroke="${rim}" stroke-width="${g(1.5)}" fill="none" stroke-linecap="round" opacity="${op * 0.8}" transform="translate(${g(n[0] * 2.4 * k)},${g(n[1] * 2.4 * k)})"/>`);
    C.raw(`<path d="M${P2(q(13, -27))}Q${P2(q(19, -14))} ${P2(q(14, -1))}Q${P2(q(18, 12))} ${P2(q(12, 27))}" stroke="${rim}" stroke-width="1.4" fill="none" opacity="${op * 0.55}"/>`);
    const th = smooth([q(-4, 29), q(8, 33), q(20, 25), q(27, 10), q(26, -3), q(19, -5), q(13, 8), q(4, 17)], true, 0.8); C.raw(`<path d="${th}" fill="${col}" stroke="${rim}" stroke-width="${g(lw * 0.9)}" stroke-opacity="${op * 0.9}"/>`); }
  else C.raw(`<path d="M${P2(q(6, 14))}Q${P2(q(18, 4))} ${P2(q(28, 6))}" stroke="#000" stroke-width="${g(2.6 * k)}" fill="none" opacity="0.7"/>`); }
// a foe's arm as one loose sleeve: shoulder -> elbow -> wrist in a single black outline, the body's own black, its root
// inside the body with no line there (it grows out of the cloak); the hand (foeHand) comes out of its dark mouth.
// drop: how far the mouth hangs (px at k 1) when the forearm runs level.
function sleeve(C, sh, el, wr, k = 1, { col, dk = 0.42, rim = '#c8965a', op = 0.6, drop = 26, hand = 'fist', flip = false, lw = 3 } = {}) {
  col = col || foeBlack(C, dk);
  const nr = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, u1 = nr(sh, el), u2 = nr(el, wr);
  const n1 = [-u1[1], u1[0]], n2 = [-u2[1], u2[0]], nm = nr([0, 0], [n1[0] + n2[0], n1[1] + n2[1]]), P1 = (p, n, r) => [p[0] + n[0] * r * k, p[1] + n[1] * r * k];
  // the outer side of the bend runs round the elbow; the inner side meets where the two inner edges cross
  const cr = u1[0] * u2[1] - u1[1] * u2[0], sg = cr > 0 ? 1 : -1, cosH = Math.max(0.42, Math.sqrt((1 + u1[0] * u2[0] + u1[1] * u2[1]) / 2)), L2 = Math.hypot(wr[0] - el[0], wr[1] - el[1]), rI = sg * Math.min(30 * k / cosH, L2 * 0.55);
  const inner = [P1(sh, n1, 38 * sg), [el[0] + nm[0] * rI, el[1] + nm[1] * rI], P1(lerp2(el, wr, 0.82), n2, 26 * sg), P1(wr, n2, 25 * sg)], outer = [P1(sh, n1, -40 * sg), P1(lerp2(sh, el, 0.6), n1, -36 * sg), P1(el, nm, -36 * sg), P1(lerp2(el, wr, 0.5), n2, -31 * sg), P1(wr, n2, -26 * sg)];
  // a sharp bend (the forearm folded back past square): the one outline would cross itself and leave a see-through hole, so it is
  // laid as two limbs, rimmed together and filled together
  if (u1[0] * u2[0] + u1[1] * u2[1] < 0.05) { const { capsule } = require('./kit'), d = [capsule(sh, el, 38 * k, 33 * k), capsule(el, wr, 33 * k, 25 * k)]; const m = 'sb' + C.id_(), cut = P1(sh, u1, -3); C.raw(`<path d="${d.join('')}" fill="${col}" stroke="${rim}" stroke-width="${g(lw * 2)}" stroke-opacity="${op}" stroke-linejoin="round"/><path d="${d.join('')}" fill="${col}"/><circle cx="${g(cut[0])}" cy="${g(cut[1])}" r="${g(47 * k)}" fill="${col}"/><path d="M${P1(sh, u1, 50).map(g)}Q${P1(el, u1, -12).map(g)} ${P1(el, u2, 26).map(g)}" stroke="#000" stroke-width="${g(5 * k)}" fill="none" stroke-linecap="round" opacity="0.6"/>`);
    // (2026-12-22) the hand lies OVER the forearm's end, not under it: drawn under, the round end covered the palm and the fingers
    // stuck out from behind a stump. The palm runs into the sleeve, one cuff line across the wrist
    if (hand) { const w = P1(wr, u2, 12), q = (a, b) => P1(P1(w, u2, a), n2, b); foeHand(C, w, u2, k, { type: hand, col, rim, op, flip, lw: lw * 0.75 });
      C.raw(`<path d="M${q(-30, -21).map(g)}L${q(0, -20).map(g)}L${q(0, 19).map(g)}L${q(-30, 21).map(g)}Z" fill="${col}"/><path d="M${q(-13, -25).map(g)}Q${q(-5, 0).map(g)} ${q(-13, 25).map(g)}" fill="none" stroke="${rim}" stroke-width="${g(lw * 0.8)}" stroke-opacity="${op * 0.45}" stroke-linecap="round"/>`); }   // the cuff line is fainter than the arm's rim, or the hand looks cut off
    return; }
  const low = outer[4][1] > inner[3][1] ? outer : inner, dp = drop * Math.max(0, Math.abs(u2[0]) - 0.35) * 1.5 * k, e = low.length - 1; low[e] = [low[e][0], low[e][1] + dp]; if (low === outer) low[e - 1] = [low[e - 1][0], low[e - 1][1] + dp * 0.5];
  if (hand) foeHand(C, P1(wr, u2, 4), u2, k, { type: hand, col, rim, op, flip, lw: lw * 0.75 });
  const side = q => smooth(q, false, 0.75);
  C.raw(`<path d="${smooth([...outer, ...inner.slice().reverse()], true, 0.75)}" fill="${col}"/><path d="${side(outer.slice(1))}" fill="none" stroke="${rim}" stroke-width="${g(lw)}" stroke-opacity="${op}" stroke-linecap="round"/><path d="${side(inner.slice(1))}" fill="none" stroke="${rim}" stroke-width="${g(lw)}" stroke-opacity="${op}" stroke-linecap="round"/>`);
  // the mouth of the sleeve: only a dark lip; one soft fold in the bend
  C.raw(`<path d="M${outer[4].map(g)}Q${g(wr[0] + u2[0] * 7 * k)},${g(wr[1] + u2[1] * 7 * k)} ${inner[3].map(g)}" stroke="#000" stroke-width="${g(4 * k)}" fill="none" opacity="0.8"/>`); }
Object.assign(module.exports, { foeBlack, foeHand });
Object.assign(module.exports, { halo, sleeve });
// ---- batch 12 round 2 ----------------------------------------------------------------------------------------------
// a bead of water in flight: round, or a little drawn out along dir (long 1..1.8), translucent, a thin highlight arc on
// its upper edge and a soft light gathered low (no dot in the middle, no outline)
function bead(C, p, r, dir = [0, 1], { long = 1.2, op = 0.8 } = {}) { const a = Math.atan2(dir[1], dir[0]) * 180 / Math.PI, id = '_bd', T = `transform="rotate(${g(a)} ${g(p[0])} ${g(p[1])})"`, el = (k, x) => `<ellipse cx="${g(p[0])}" cy="${g(p[1])}" rx="${g(r * long * k)}" ry="${g(r * k)}" ${T} ${x}/>`; if (!C[id]) { C[id] = 'bd' + C.id_(); C.def(`<linearGradient id="${C[id]}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4c94c4" stop-opacity="0.35"/><stop offset="0.55" stop-color="#86c8ee" stop-opacity="0.8"/><stop offset="1" stop-color="#d0eeff" stop-opacity="0.95"/></linearGradient>`); }
  if (r < 2.2) { C.raw(el(1, `fill="#b4defa" opacity="${g(op)}"`)); return; }
  C.raw(el(1.15, `fill="#7cc0ea" opacity="${g(op * 0.35)}" filter="url(#soft)"`) + el(1, `fill="url(#${C[id]})" opacity="${g(op)}"`)); if (r > 3.4) C.raw(`<path d="M${g(p[0] - r * 0.5)},${g(p[1] - r * 0.28)}Q${g(p[0] - r * 0.2)},${g(p[1] - r * 0.72)} ${g(p[0] + r * 0.32)},${g(p[1] - r * 0.6)}" stroke="#f4fcff" stroke-width="${g(Math.max(0.7, r * 0.15))}" fill="none" stroke-linecap="round" opacity="0.8"/>`); }
// a foe filled solid: its outline in near-black with a rim, eyes on top (FAULTS 5, on dark grounds where darkFoe sinks)
function blackFoe(C, pose, o, { col = '#0a0605', rim = '#ffb060', op = 0.85, lw = 3.4 } = {}) { const F = hy.foe(C, pose, Object.assign({}, o, { measure: true })); if (F.cloak) { F.dress(C, { col, rim, op, lw }); return F; } C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="${col}" stroke="${rim}" stroke-width="${lw}" stroke-opacity="${op}" stroke-linejoin="round"/>`); require('./parts_al').foeEyes(C, F); return F; }
// a wound burnt clean through cloth at c (scale s), its far lip toward u: a tall uneven oval, dark, fire showing low
// inside, a broken ember edge, charred flaps bent out along u (from burning_quarrel, passed)
function burntHole(C, c, u, s = 1, { seed = 5, rot = -0.2, flaps = true } = {}) { const r = rng11(seed), N = 26, jag = Array.from({ length: N }, () => 0.87 + r() * 0.27), E = k => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, x = Math.cos(a) * 19 * k * s * jag[i], y = Math.sin(a) * 37 * k * s * jag[i]; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; }), edge = E(1), d = smooth(edge, true, 0.7), id = 'bh' + C.id_(), sx = u[0] < 0 ? -1 : 1;
  halo(C, [c[0] + 8 * s * sx, c[1]], 100 * s, 0.6); C.raw(`<path d="${smooth(E(1.35), true, 0.8)}" fill="#040201" opacity="0.9" filter="url(#soft)"/>`);
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${g(c[0] + 7 * s * sx)}" cy="${g(c[1] + 10 * s)}" r="${g(32 * s)}"><stop offset="0" stop-color="#ffc060"/><stop offset="0.35" stop-color="#d0661c"/><stop offset="0.8" stop-color="#3a1206"/><stop offset="1" stop-color="#0c0402"/></radialGradient>`); C.raw(`<path d="${d}" fill="url(#${id})"/>`);
  edge.forEach((p, i) => { const b = edge[(i + 1) % N], w = (0.6 + 3 * Math.max(0, Math.sin(i * 0.9 + seed))) * s; if (w < 0.9 * s) return; C.raw(`<path d="M${p.map(g)}L${b.map(g)}" stroke="#f07a20" stroke-width="${g(w + 1)}" stroke-linecap="round" opacity="0.85"/>`); if (w > 2 * s) C.raw(`<path d="M${p.map(g)}L${b.map(g)}" stroke="#ffd890" stroke-width="${g(w * 0.45)}" stroke-linecap="round"/>`); });
  if (flaps) for (const q of [[[-2, -35], [14, -46], [33, -40], [40, -27], [31, -25], [22, -31], [15, -22]], [[13, 18], [28, 22], [41, 34], [38, 45], [29, 41], [23, 34], [4, 34]]]) { const p = q.map(e => [c[0] + e[0] * s * sx, c[1] + e[1] * s]); C.raw(`<path d="${smooth(p, true, 0.8)}" fill="#241008" stroke="#c0661e" stroke-width="1.2" stroke-opacity="0.7"/><path d="M${p[3].map(g)}L${p[4].map(g)}" stroke="#ffb050" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`); } }
// tongues whose own tips turn another colour: each has a gradient along its length (root -> mid -> tip fading out), so the
// colour sits in the flame's end and never rings it. list as for flames().
function tipFlames(C, list, { root = '#ffd98a', mid = '#e8c85c', tip = '#46a860', op = 0.85 } = {}) { for (const q of list) { const a = q.a * Math.PI / 180, id = 'tf' + C.id_(), e = [q.b[0] + Math.cos(a) * q.L, q.b[1] + Math.sin(a) * q.L]; C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${g(q.b[0])}" y1="${g(q.b[1])}" x2="${g(e[0])}" y2="${g(e[1])}"><stop offset="0" stop-color="${root}" stop-opacity="0"/><stop offset="0.3" stop-color="${root}" stop-opacity="0.9"/><stop offset="0.55" stop-color="${mid}" stop-opacity="0.85"/><stop offset="0.8" stop-color="${tip}" stop-opacity="0.8"/><stop offset="1" stop-color="${tip}" stop-opacity="0.15"/></linearGradient>`); C.raw(`<path d="${tongueD(q.b, q.a, q.L, q.w, q.s || 0, 0.8, 1, q.ph || 0)}" fill="url(#${id})" opacity="${op}"/>`); } }
// one quill stroke along q: a pen's thick and thin, tapering at both ends, in a gradient from c0 to c1 (from `at` on)
function quill(C, q, w, c0, c1 = c0, { at = 0.65, op = 0.97 } = {}) { const M = Math.max(24, q.length * 2), c = curve(q, M), U = [], D = []; c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(M, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], t = i / M, k = w * (0.3 + 0.7 * Math.abs(n[0] * 0.85 + n[1] * 0.3)) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.97 + 0.02)), 0.6) * 0.5 + 0.25; U.push([p[0] + n[0] * k, p[1] + n[1] * k]); D.unshift([p[0] - n[0] * k, p[1] - n[1] * k]); });
  const id = 'ql' + C.id_(), e = c[M]; C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${g(c[0][0])}" y1="${g(c[0][1])}" x2="${g(e[0])}" y2="${g(e[1])}"><stop offset="${at}" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`); C.raw(`<path d="${smooth(U.concat(D), true, 0.6)}" fill="url(#${id})" opacity="${op}"/>`); return c; }
Object.assign(module.exports, { bead, blackFoe, burntHole, tipFlames, quill });
// one arm of any rig on its own (from the frame's edge): the hand of side s placed at card point `hand`, its forearm
// lying at `deg` (elbow -> wrist, screen). Returns { draw(bones), J } ; bones default to forearm + hand (+ upper arm: up).
function limb(C, cls, s, hand, deg, scale = 1, { mirror = false, pose = {}, hide = [], up = false } = {}) { const Kit = require('./kit'), pz = cls === CLS ? pose : Object.assign({ newRest: true }, pose), mk = (at, rot) => rigFig(new Kit.Card('x', { back: false }), cls, pz, { at, scale, rot, mirror }), hc = R => cen(R.pts('hand_' + s).length ? R.pts('hand_' + s) : [R.J('hand_' + s)]);
  const R0 = mk([0, 0], 0), rot = deg - ang(R0.J('forearm_' + s), R0.J('hand_' + s)), R1 = mk([0, 0], rot), h1 = hc(R1), at = [hand[0] - h1[0], hand[1] - h1[1]], R = mk(at, rot), bones = [...(up ? ['upperarm_' + s] : []), 'forearm_' + s, 'hand_' + s];
  return { R, J: n => R.J(n), draw: (only = bones) => cls === CLS ? module.exports.figDraw(C, R, pz, { only, hide, bow: 'loosed' }) : K.lit(C, () => rigFig(C, cls, pz, { at, scale, rot, mirror, only, hide, filter: 'url(#fig)' })) }; }
Object.assign(module.exports, { limb });
// ===================== repairs, 2026-12-21: a real crossbow for figures seen from the side =====================
// bow3: a crossbow built in 3D and projected, laid on a measured stock line. OPT-IN: nothing calls it unless a card does.
//   B: { butt, dir } (A.bow(R) of the aimed figure) ; s: the figure's scale.
//   cant: degrees the bow is rolled toward us (0 = the old edge-on view, 40 = as a man tilts it to see the bolt), yaw:
//   degrees the nose turns toward us (+) or away (-). state 'loaded' | 'empty' (spanned, no bolt) | 'loosed'.
//   span: size of the prod (1 = 1.45 head-heights a side). len: length of the whole bow in head-heights.
//   Works for mirrored figures (it reads which way dir points). head: the loaded bolt's head (A.bolt). drop: px (at s 1) the
//   whole bow sits below the measured line, so it lies IN the far fist.
// Axes: U along the tiller, T its top, S sideways toward us. Rolled by cant: T leans toward us, so we see the top face
// (groove, nut, bolt), the near limb comes down and forward, the far limb goes up and back.
// Draw in this order: X.back() (far limb, stock, lock, string, bolt) ; far fist ; X.front() (near limb) ; near fist.
// Returns also X.P(a, t, l) (card point: a head-heights along, t px up, l px sideways), X.tip (the bolt's line), X.nutP.
function bow3(C, B, { s = 1, cant = 40, yaw = 0, state = 'loosed', span = 1.15, len = 4.1, head = 'iron', vane = '#e8dcb8', stock = '#8a6242', steel = '#9aa4ad', boltW = 11, nutAt = 2.2, halo = true, drop = 7 } = {}) {
  const uh = UH * s, sg = B.dir[0] < 0 ? -1 : 1, d = B.dir, t0 = [d[1] * sg, -d[0] * sg], b0 = [B.butt[0] - t0[0] * drop * s, B.butt[1] - t0[1] * drop * s], c = Math.cos(cant * Math.PI / 180), n = Math.sin(cant * Math.PI / 180), cy = Math.cos(yaw * Math.PI / 180), sy = Math.sin(yaw * Math.PI / 180);
  const U = [d[0] * cy, d[1] * cy, sy], T = [t0[0] * c - d[0] * sy * n, t0[1] * c - d[1] * sy * n, n * cy], S = [-t0[0] * n - d[0] * sy * c, -t0[1] * n - d[1] * sy * c, c * cy];
  const pr = v => { const k = 1 + v[2] / (1150 * s); return [b0[0] + v[0] * k, b0[1] + v[1] * k]; };
  const P = (a, t = 0, l = 0) => pr([0, 1, 2].map(i => U[i] * a * uh + T[i] * t * s + S[i] * l * s));
  const D = (q, z = true) => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : ''), ink = Math.max(1.6, 3 * s), DK = require('../dyn_kit'), mix = DK.mix;
  const PA = 3.42 * len / 4.1, sp = state !== 'loosed', H = 145 * span * (sp ? 0.93 : 1), bend = (sp ? 74 : 40) * span / 1.15, hT = 12;   // the prod: half its span, how far its tips come back, its height above the axis
  // tiller profile: [a, half width, top, bottom]
  const TP = [[-0.06, 10, 11, -17], [0.25, 10, 10, -15], [0.75, 8.5, 9, -9], [1.4, 9, 10, -9], [1.9, 11, 11, -13], [2.6, 11, 11, -13], [3.1, 10, 10, -10], [PA + 0.12, 9, 10, -9]];
  const gr = (a, b, st) => { const id = 'b3' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}">${st.map(q => `<stop offset="${q[0]}" stop-color="${q[1]}"/>`).join('')}</linearGradient>`); return `url(#${id})`; };
  const limbPts = side => { const out = []; for (let i = 0; i <= 16; i++) { const t = i / 16, l = side * H * (t - (sp ? 0.05 : 0.02) * t * t), back = bend * Math.pow(t, 1.75) - (t > 0.9 ? (t - 0.9) * 60 : 0), dl = side * H, db = bend * 1.75 * Math.pow(Math.max(t, 0.02), 0.75), q = Math.hypot(dl, db), nu = [Math.abs(dl) / q, side * db / q];   // nu: the limb's outward normal (along U, along S)
      out.push({ a: -back, l, nu, th: 8.5 - 4 * t, hh: 11 - 5 * t }); } return out; };
  const PL = (p, dn, dt) => pr([0, 1, 2].map(i => U[i] * (PA * uh + (p.a + p.nu[0] * dn) * s) + S[i] * (p.l + p.nu[1] * dn) * s + T[i] * (hT + dt) * s));
  const limb = side => { const L = limbPts(side), top = [...L.map(p => PL(p, p.th, p.hh)), ...L.slice().reverse().map(p => PL(p, -p.th, p.hh))], fs2 = side > 0 ? 1 : -1, face = [...L.map(p => PL(p, fs2 * p.th, p.hh)), ...L.slice().reverse().map(p => PL(p, fs2 * p.th, -p.hh))], tipP = PL(L[16], 0, 0), root = PL(L[0], 0, 0);
    C.raw(`<path d="${D(top)}${D(face)}" fill="${INK}" stroke="${INK}" stroke-width="${f(ink * 2)}" stroke-linejoin="round"/>`);
    C.raw(`<path d="${D(face)}" fill="${gr(root, tipP, [[0, mix(steel, '#101418', 0.62)], [0.45, mix(steel, '#101418', 0.3)], [0.7, mix(steel, '#101418', 0.5)], [1, mix(steel, '#101418', 0.35)]])}"/>`);
    C.raw(`<path d="${D(top)}" fill="${gr(root, tipP, [[0, mix(steel, '#101418', 0.2)], [0.35, mix(steel, '#ffffff', 0.35)], [0.6, steel], [1, mix(steel, '#ffffff', 0.25)]])}"/>`);
    C.raw(`<path d="${D(L.slice(1, 16).map(p => PL(p, p.th * 0.55, p.hh)), false)}" stroke="#ffffff" stroke-width="${f(1.7 * s)}" fill="none" opacity="0.75" stroke-linecap="round"/><path d="${D(L.map(p => PL(p, fs2 * p.th, p.hh)), false)}" stroke="${INK}" stroke-width="${f(1.3 * s)}" fill="none" opacity="0.8"/>`);
    // the nock: the tip's horn, turned up past the string's loop
    const e = L[16], q = L[15]; C.raw(`<path d="M${PL(q, 0, 0).map(f)}L${PL({ ...e, a: e.a + 7, l: e.l + side * 7 }, 0, 0).map(f)}" stroke="${INK}" stroke-width="${f(12 * s)}" stroke-linecap="round"/><path d="M${PL(q, 0, 0).map(f)}L${PL({ ...e, a: e.a + 7, l: e.l + side * 7 }, 0, 0).map(f)}" stroke="${mix(steel, '#ffffff', 0.2)}" stroke-width="${f(6.5 * s)}" stroke-linecap="round"/>`);
    return tipP; };
  const cord = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], w = 5.2 * s; C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="#241a0e" stroke-width="${f(w + 3.2)}" stroke-linecap="round"/><path d="M${a.map(f)}L${b.map(f)}" stroke="#e6d8b2" stroke-width="${f(w)}" stroke-linecap="round"/>`);
    let m = ''; for (let i = 6; i < l - 4; i += 7 * s) m += `M${f(a[0] + u[0] * i - u[1] * w * 0.5)},${f(a[1] + u[1] * i + u[0] * w * 0.5)}l${f(u[1] * w + u[0] * 3 * s)},${f(-u[0] * w + u[1] * 3 * s)}`; C.raw(`<path d="${m}" stroke="#7a6640" stroke-width="${f(1.1 * s)}" opacity="0.8"/>`); };
  const tipOf = side => PL(limbPts(side)[16], 0, 0), nutP = P(nutAt, 18, 0), bar = (pts, w, col, hi) => C.raw(`<path d="${D(pts, false)}" stroke="${INK}" stroke-width="${f((w + 4) * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(pts, false)}" stroke="${col}" stroke-width="${f(w * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(pts, false)}" stroke="${hi}" stroke-width="${f(w * 0.28 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8" transform="translate(0,${f(-w * 0.2 * s)})"/>`);
  const open = () => halo && C.raw('<g filter="url(#fig)">'), shut = () => halo && C.raw('</g>');
  const back = () => { open(); limb(-1);
    // stirrup: an iron loop at the nose, flat with the prod
    bar([P(PA + 0.02, 0, -13), P(PA + 0.2, 0, -24), P(PA + 0.5, 0, -24), P(PA + 0.62, 0, -12), P(PA + 0.62, 0, 12), P(PA + 0.5, 0, 24), P(PA + 0.2, 0, 24), P(PA + 0.02, 0, 13)], 7, '#565d64', '#d8e0e6');
    // the trigger: a long bar hanging under the stock from below the nut
    bar([P(nutAt - 0.05, -12, 0), P(nutAt - 0.2, -21, 0), P(1.45, -25, 0), P(0.95, -30, 0)], 6.5, '#4c5258', '#c8d0d6');
    // stock: near side, top
    const eT = TP.map(q => P(q[0], q[2], q[1])), eB = TP.map(q => P(q[0], q[3], q[1])), eF = TP.map(q => P(q[0], q[2], -q[1])), side = [...eT, ...eB.slice().reverse()], topF = [...eT, ...eF.slice().reverse()], m = 3;
    C.raw(`<path d="${D(side)}${D(topF)}" fill="${INK}" stroke="${INK}" stroke-width="${f(ink * 2)}" stroke-linejoin="round"/>`);
    C.raw(`<path d="${D(side)}" fill="${gr(eT[m], eB[m], [[0, mix(stock, '#1a0e06', 0.12)], [0.5, mix(stock, '#1a0e06', 0.38)], [1, mix(stock, '#0c0603', 0.72)]])}"/><path d="${D(topF)}" fill="${gr(eF[m], eT[m], [[0, mix(stock, '#ffe0b0', 0.12)], [1, mix(stock, '#ffe0b0', 0.34)]])}"/>`);
    let g1 = ''; for (const [a0, a1, k] of [[0.1, 1.3, 0.3], [0.5, 2.4, 0.55], [1.5, 3.2, 0.35], [0.2, 0.9, 0.75], [2.0, 3.3, 0.7]]) { const q = []; for (let i = 0; i <= 5; i++) { const a = a0 + (a1 - a0) * i / 5, j = Math.max(0, TP.findIndex(e => e[0] > a) - 1), e = TP[j]; q.push(P(a, e[2] + (e[3] - e[2]) * (k + 0.05 * Math.sin(i * 2 + a0 * 7)), e[1])); } g1 += D(q, false); }
    C.raw(`<path d="${g1}" stroke="#1c0f07" stroke-width="${f(1.4 * s)}" fill="none" opacity="0.6"/><path d="${D(eT, false)}" stroke="#ffe2b4" stroke-width="${f(2 * s)}" fill="none" opacity="0.75"/>`);
    // the groove the bolt lies in, horn butt-plate, two iron straps
    C.raw(`<path d="M${P(nutAt + 0.12, 14, 0).map(f)}L${P(PA + 0.1, 12, 0).map(f)}" stroke="#2a170a" stroke-width="${f(5 * s)}"/>`);
    const strap = (a0, a1, col) => { const i = Math.max(0, TP.findIndex(e => e[0] > a0) - 1), e = TP[i]; C.raw(`<path d="${D([P(a0, e[2] + 1, e[1] + 1), P(a1, e[2] + 1, e[1] + 1), P(a1, e[3] - 1, e[1] + 1), P(a0, e[3] - 1, e[1] + 1)])}" fill="${mix(col, '#000000', 0.35)}" stroke="${INK}" stroke-width="${f(1.8 * s)}"/><path d="${D([P(a0, e[2] + 1, e[1] + 1), P(a1, e[2] + 1, e[1] + 1), P(a1, e[2] + 1, -e[1] - 1), P(a0, e[2] + 1, -e[1] - 1)])}" fill="${col}" stroke="${INK}" stroke-width="${f(1.8 * s)}"/>`); };
    strap(-0.08, 0.1, '#7a7066'); strap(1.75, 1.84, '#8a9299'); strap(2.62, 2.71, '#8a9299');
    // the nut: a bone roller standing in its slot
    { const q = Array.from({ length: 16 }, (_, i) => P(nutAt + Math.cos(i / 8 * Math.PI) * 0.13, 17, Math.sin(i / 8 * Math.PI) * 8)); C.raw(`<path d="${D(q)}" fill="#e4d8b8" stroke="${INK}" stroke-width="${f(2.2 * s)}"/><path d="M${P(nutAt + 0.02, 17, -7).map(f)}L${P(nutAt + 0.02, 17, 7).map(f)}" stroke="#5a4a30" stroke-width="${f(2.4 * s)}"/>`); }
    // string: to the nut when spanned, straight across when loosed
    if (sp) { cord(tipOf(-1), P(nutAt + 0.05, 20, -6)); cord(tipOf(1), P(nutAt + 0.05, 20, 6)); cord(P(nutAt + 0.05, 20, -7), P(nutAt + 0.05, 20, 7)); } else cord(tipOf(-1), tipOf(1));
    if (state === 'loaded') { const p0 = P(nutAt + 0.12, 22, 0), p1 = P(PA + 0.42, 22, 0), l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); bolt(C, p1, [p1[0] - p0[0], p1[1] - p0[1]], l, { w: boltW * s, head, vane, halo: 0 }); }
    shut(); };
  const bridle = () => {
    // bridle: hemp turns crossing over the prod's middle and round the stock
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const o2 = (i - 1.5) * 0.045, a = P(PA + k * 0.15 + o2, 14, -13), b = P(PA + o2, 24, 0), e = P(PA - k * 0.15 + o2, 14, 13), g2 = P(PA - k * 0.13 + o2, -12, 13), d2 = `M${a.map(f)}Q${b.map(f)} ${e.map(f)}L${g2.map(f)}`; C.raw(`<path d="${d2}" stroke="#2a1e10" stroke-width="${f(6 * s)}" fill="none" stroke-linecap="round"/><path d="${d2}" stroke="#dccca2" stroke-width="${f(3.6 * s)}" fill="none" stroke-linecap="round"/>`); } };
  const front = () => { open(); limb(1); bridle(); { const t = tipOf(1), z = sp ? P(nutAt + 0.05, 20, 6) : tipOf(-1), l = Math.hypot(z[0] - t[0], z[1] - t[1]), e = Math.min(1, 26 * s / l); cord(lerp2(t, z, 0.01), lerp2(t, z, e)); } shut(); };
  return { P, U, T, S, u: [U[0] / cy, U[1] / cy], back, front, nutP, tipN: tipOf(1), tipF: tipOf(-1), nose: P(PA + 0.62), muzzle: P(PA + 0.45, 22, 0), rest: P(PA - bend / uh * s, 14, 0) };
}
// bowman: the posed figure with the rig's crossbow left out and bow3 in his hands, layered: figure, bow, far fist, near limb,
// near fist. Q: A.aim's result (pose, B). o: the figure options given to aim. b: bow3's options.
// over: which bones go over the stock on the near side; pre: a function run after the figure and before the bow.
function bowman(C, Q, o, b = {}, { overF = ['hand_f'], overN = ['hand_n'], pre, cut, fistHalo = false } = {}) {
  const h = [...(o.hide || []), 'crossbow'], fo = { hide: h, skip: o.skip || [], bow: 'loosed', cut }, R = Q.R || hero(C, Q.pose, o), B = b.B || Q.B || bow(R), X = bow3(C, B, Object.assign({ s: o.scale ?? 1.1 }, b)), ov = bones => figDraw(C, R, Q.pose, Object.assign({}, fo, { only: bones, filter: fistHalo ? undefined : null }));
  figDraw(C, R, Q.pose, fo); if (pre) pre(R, X); X.back(); if (overF.length) ov(overF); X.front(); if (overN.length) ov(overN);
  return Object.assign(X, { R, B, over: ov });
}
Object.assign(module.exports, { bow3, bowman });
// ===================== repairs, 2026-12-21: foes with life, and plain real settings =====================
// cloak: a foe as a hooded, draped body with folds, a mantle over its shoulders, a real face hollow and the light of the
// scene on it. Card points throughout.
//   spine: 4-6 points from the hem's middle up to the neck (bend it for a jolt, a fold, a lunge) ; w: half widths there
//   (at k 1: hem 100, hips 88, chest 80, shoulders 80, neck 42; default) ; k: size (foe height ~ 620 k) ; face: 1 right, -1 left
//   head: degrees the head tips forward (+) or back (-) from the spine's end ; L: where the light is ; lit: its colour
//   eyes: 'open' | 'wide' | 'slit' | 'shut' | 'none' ; near / far: { el, wr, hand, flip, sh, k } sleeves (sh defaults to
//   the shoulder) ; pre: function drawn after the body and near arm's cloth but before the mantle (a bolt's entry) ;
//   nearTop: draw the near arm over the mantle. hem: ragged floor hem. shadow: contact shadow.
// Returns { neck, chest, back, headC, at(i, o), eyesAt, outline, col, rim }.
function cloak(C, { spine, w = [102, 94, 88, 80, 42], k = 1, face = -1, head = 0, L = [560, 300], lit = '#ffb060', col0 = '#0c0807', eyes = 'open', near, far, pre, nearTop = false, hem = true, shadow = true, seed = 3, rimW = 3.4, glow = 0.55, folds = 5, wind = 0, rear = false } = {}) {
  const mix = require('../dyn_kit').mix, r = rng11(seed), N = 30, c = curve(spine, N), W = i => { const x = i / N * (w.length - 1), a = Math.min(w.length - 2, Math.floor(x)), t = x - a, e = t * t * (3 - 2 * t); return (w[a] + (w[a + 1] - w[a]) * e) * k; };
  const nr = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * -face, (b[0] - a[0]) / l * face]; };   // toward the foe's front
  const at = (i, o) => { const j = Math.max(0, Math.min(N, i)), a = Math.floor(j), b = Math.min(N, a + 1), t = j - a, p = lerp2(c[a], c[b], t), n = nr(Math.round(j)); return [p[0] + n[0] * o * W(j), p[1] + n[1] * o * W(j)]; };
  const mid = c[Math.round(N * 0.6)], lx = L[0] - mid[0], ly = L[1] - mid[1], ll = Math.hypot(lx, ly) || 1, lu = [lx / ll, ly / ll], R = 105 * k, side = (lu[0] * nr(18)[0] + lu[1] * nr(18)[1]) >= 0 ? 1 : -1;   // side: the light falls on the front (1) or the back (-1)
  const gid = 'ck' + C.id_(), rid = 'cr' + C.id_(), bx = Math.sign(lu[0] || 1); // body and rim gradients: bright toward the light
  const g0 = at(18, side * 1.05), g1 = at(18, -side * 1.05); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="${mix(col0, lit, 0.19 * glow / 0.55)}"/><stop offset="0.3" stop-color="${mix(col0, lit, 0.08 * glow / 0.55)}"/><stop offset="0.7" stop-color="${col0}"/><stop offset="1" stop-color="${col0}"/></linearGradient><linearGradient id="${rid}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="${mix(lit, '#ffffff', 0.25)}"/><stop offset="0.5" stop-color="${mix(lit, '#3a2418', 0.35)}"/><stop offset="1" stop-color="${mix(lit, '#2a1a12', 0.6)}"/></linearGradient>`);
  const col = `url(#${gid})`, rim = `url(#${rid})`, sm = (p, z = true, t = 0.8) => smooth(p, z, t);
  if (shadow) { const e = c[0]; C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1] + 2)}" rx="${f(W(0) * 1.35)}" ry="${f(15 * k)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); }
  const arm = (a, fs) => { const sh = a.sh || at(24.2, fs * 0.62); sleeve(C, sh, a.el, a.wr, (a.k || 1) * k, { col, rim, op: 0.85, hand: a.hand || 'fist', flip: !!a.flip, drop: a.drop ?? 30, lw: rimW * 0.9 }); };
  if (far) arm(far, 0.8);
  // body
  const F = [], K2 = []; for (let i = 0; i <= N; i += 2) { const j = i < 14 ? 1 + (r() - 0.5) * 0.07 : 1; F.push(at(i, j)); K2.push(at(i, -j - (wind && i < 12 ? wind * (1 - i / 12) : 0))); }
  const hemP = []; if (hem) { const a = K2[0], b = F[0]; for (let i = 1; i < 9; i++) { const q = lerp2(a, b, i / 9); hemP.push([q[0], q[1] + (i % 2 ? 7 : -3) * k * (0.6 + r() * 0.8)]); } }
  const outline = [...F, ...K2.slice().reverse(), ...hemP], bd = sm(outline, true, 0.7), cid = 'cc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${bd}"/></clipPath>`);
  C.raw(`<path d="${bd}" fill="${col}" stroke="${rim}" stroke-width="${f(rimW)}" stroke-linejoin="round"/><g clip-path="url(#${cid})">`);
  for (let q = 0; q < folds; q++) { const o = -0.72 + 1.44 * (q + 0.3 + r() * 0.4) / folds, i1 = 19 + r() * 6, i0 = r() < 0.3 ? 5 + r() * 5 : -0.5, p = []; for (let i = 0; i <= 7; i++) { const j = i1 + (i0 - i1) * i / 7; p.push(at(j, o * (0.5 + 0.5 * i / 7) + 0.05 * Math.sin(i * 1.3 + q))); }
    const d = sm(p, false, 0.85), sh = side * nr(10)[0] * 5 * k; C.raw(`<path d="${d}" stroke="#000" stroke-width="${f((9 + r() * 7) * k)}" fill="none" stroke-linecap="round" opacity="0.6" filter="url(#soft)"/><path d="${d}" stroke="#000" stroke-width="${f(4.5 * k)}" fill="none" stroke-linecap="round" opacity="0.75"/><path d="${d}" stroke="${rim}" stroke-width="${f(2.2 * k)}" fill="none" stroke-linecap="round" opacity="${f(0.25 + 0.35 * Math.max(0, o * side))}" transform="translate(${f(sh)},0)"/>`); }
  C.raw('</g>');
  if (near && !nearTop) arm(near, 0.1);
  const api = { neck: c[N], chest: at(20, 0.2), back: at(20, -1), front: at(20, 1), at, outline, col, rim, k, face };
  if (pre) pre(api);
  // mantle: a short cape over the shoulders, its edge ragged
  { const e0 = [], e1 = []; for (let i = 0; i <= 10; i++) { const o = 1.09 - 2.18 * i / 10, z = 20.0 + 2.4 * o * o + (i % 2 ? 0.34 : -0.28) * (0.4 + r() * 0.9); e0.push(at(z, o * (1.0 + 0.02 * r()))); } e1.push(at(26.5, -1.02), at(29.4, -1.1), at(29.4, 1.1), at(26.5, 1.02));
    const md = sm([...e0, ...e1], true, 0.75), mc = 'cm' + C.id_(); C.def(`<clipPath id="${mc}"><path d="${md}"/></clipPath>`); C.raw(`<path d="${sm(e0, false, 0.6)}" stroke="#000" stroke-width="${f(12 * k)}" fill="none" opacity="0.55" filter="url(#soft)"/><path d="${md}" fill="${col}" stroke="${rim}" stroke-width="${f(rimW * 0.8)}" stroke-linejoin="round"/><g clip-path="url(#${mc})">`);
    for (const o of [-0.6, -0.15, 0.3, 0.7]) { const d = sm([at(29, o * 0.5), at(25, o * 0.85), at(20.5, o)], false); C.raw(`<path d="${d}" stroke="#000" stroke-width="${f(6 * k)}" fill="none" opacity="0.6"/><path d="${d}" stroke="${rim}" stroke-width="${f(1.8 * k)}" fill="none" opacity="0.4" transform="translate(${f(side * nr(24)[0] * 4 * k)},0)"/>`); } C.raw('</g>'); }
  if (near && nearTop) arm(near, 0.1);
  // hood: soft peak a little back, a brim round a dark hollow, eyes in it
  const nk = c[N], e = c[N - 3], a0 = Math.atan2(nk[0] - e[0], -(nk[1] - e[1])) + face * head * Math.PI / 180, ca = Math.cos(a0), sa = Math.sin(a0), H = (x, y) => { const X = x * face * k * 1.02, Y = (y + 6) * k * 1.02; return [nk[0] + X * ca - Y * sa, nk[1] + X * sa + Y * ca]; }, HH = q => q.map(p => H(p[0], p[1]));
  const hd = rear ? sm(HH([[-46, 28], [-66, -10], [-73, -54], [-68, -98], [-46, -134], [-8, -160], [26, -142], [58, -102], [70, -56], [64, -12], [46, 28], [0, 38]]), true, 0.85) : sm(HH([[-46, 28], [-66, -18], [-74, -66], [-74, -112], [-66, -152], [-46, -178], [-22, -170], [10, -152], [42, -130], [62, -98], [69, -54], [60, -8], [38, 26], [0, 38]]), true, 0.85), hc = 'ch' + C.id_(); C.def(`<clipPath id="${hc}"><path d="${hd}"/></clipPath>`);
  C.raw(`<path d="${hd}" fill="${col}" stroke="${rim}" stroke-width="${f(rimW)}"/><g clip-path="url(#${hc})">`);
  for (const [q, o] of [[[[-40, -172], [-46, -110], [-46, -46], [-30, 22]], 0.35], [[[-26, -166], [-20, -108], [-22, -52], [-8, 6]], 0.45]]) { const d = sm(HH(q), false); C.raw(`<path d="${d}" stroke="#000" stroke-width="${f(8 * k)}" fill="none" opacity="0.6"/><path d="${d}" stroke="${rim}" stroke-width="${f(1.9 * k)}" fill="none" opacity="${o}" transform="translate(${f(bx * 4 * k)},0)"/>`); }
  if (rear) { for (const [q, o, w] of [[[[-8, -158], [4, -110], [-2, -50], [4, 34]], 0.75, 5], [[[-66, -66], [-40, -40], [-20, -6], [-14, 26]], 0.4, 7], [[[66, -70], [44, -44], [26, -10], [18, 26]], 0.4, 7]]) { const d = sm(HH(q), false); C.raw(`<path d="${d}" stroke="#000" stroke-width="${f(w * k)}" fill="none" opacity="0.75"/><path d="${d}" stroke="${rim}" stroke-width="${f(1.9 * k)}" fill="none" opacity="${o}" transform="translate(${f(bx * 4 * k)},0)"/>`); }
    C.raw('</g>'); return Object.assign(api, { headC: H(0, -66), eyesAt: [], H }); }
  const hol = HH([[22, -128], [50, -112], [64, -70], [60, -24], [38, 0], [12, -6], [0, -40], [2, -88]]), hs = sm(hol, true, 0.85);
  C.raw(`<path d="${hs}" fill="#040202" stroke="#000" stroke-width="${f(6 * k)}"/><path d="${sm(HH([[24, -130], [0, -90], [-3, -40], [11, -3], [38, 4]]), false)}" stroke="${rim}" stroke-width="${f(3 * k)}" fill="none" stroke-linecap="round" opacity="0.9"/></g>`);
  const eyesAt = [H(19, -66), H(46, -66)], ec = C.pal[3], an = a0 * 180 / Math.PI; if (eyes !== 'none') eyesAt.forEach((p, i) => { const rr = (i ? 6.6 : 7.8) * k; halo(C, p, rr * 3.4, 0.4, ec);
    if (eyes === 'shut') C.raw(`<path d="M${H(i ? 38 : 9, -64).map(f)}Q${H(i ? 46 : 19, -58).map(f)} ${H(i ? 53 : 28, -65).map(f)}" stroke="${ec}" stroke-width="${f(3.4 * k)}" fill="none" stroke-linecap="round"/>`);
    else { const ry = eyes === 'slit' ? 0.5 : eyes === 'wide' ? 1.3 : 1, rx = eyes === 'wide' ? 1.15 : 1; C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(rr * rx)}" ry="${f(rr * ry)}" fill="${ec}" transform="rotate(${f(an + (eyes === 'slit' ? (i ? -14 : 14) * face : 0))} ${f(p[0])} ${f(p[1])})"/>`); } });
  return Object.assign(api, { headC: H(0, -66), eyesAt, H });
}
// a dressed-stone wall and a flagged floor, lit from one place, the rest sinking into the dark. floorY: where they meet
// (null: wall only). L: the light, R its reach. warm / cold: stone in the light and out of it.
function stoneRoom(C, { floorY = 470, L = [700, 300], R = 620, warm = '#8a5c34', cold = '#15100d', bw = 96, bh = 46, seed = 7, floorWarm = '#7a5430', floorCold = '#120d0a', vx, joint = '#0c0806', x0 = -20, x1 = 1140, y0 = -10 } = {}) {
  const r = rng11(seed), id = 'sr' + C.id_(), fy = floorY ?? 640, near = (x, y) => Math.max(0, 1 - Math.hypot(x - L[0], y - L[1]) / R);
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(L[0])}" cy="${f(L[1])}" r="${R}"><stop offset="0" stop-color="${warm}"/><stop offset="0.45" stop-color="${require('../dyn_kit').mix(warm, cold, 0.55)}"/><stop offset="1" stop-color="${cold}"/></radialGradient>`);
  C.raw(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${f(fy - y0 + 4)}" fill="url(#${id})"/>`);
  let j = '', hi = ''; const rows = Math.ceil((fy - y0) / bh); for (let q = 0; q < rows; q++) { const y = fy - (q + 1) * bh; let x = x0 - r() * bw; while (x < x1) { const ww = bw * (0.7 + r() * 0.65), n = near(x + ww / 2, y + bh / 2), v = r(), jx = () => (r() - 0.5) * 3;
      const P4 = [[x + 3 + jx(), y + 3 + jx()], [x + ww - 3 + jx(), y + 3 + jx()], [x + ww - 3 + jx(), y + bh - 2 + jx()], [x + 3 + jx(), y + bh - 2 + jx()]], d = smooth(P4, true, 0.12); C.raw(`<path d="${d}" fill="${v < 0.5 ? '#000' : '#ffe0b0'}" opacity="${f(v < 0.5 ? 0.05 + v * 0.3 : (v - 0.5) * 0.18 * (0.25 + n)) }"/>`);
      j += d; if (n > 0.12) hi += `M${P4[0].map(f)}L${P4[1].map(f)}`; if (r() < 0.3) { const a = [x + ww * r(), y + bh * (0.3 + r() * 0.5)]; j += `M${a.map(f)}l${f(6 + r() * 14)},${f((r() - 0.5) * 10)}l${f(4 + r() * 8)},${f(r() * 8)}`; } x += ww; } }
  const mk = 'sm' + C.id_(); C.def(`<radialGradient id="${mk}g" gradientUnits="userSpaceOnUse" cx="${f(L[0])}" cy="${f(L[1])}" r="${f(R * 0.95)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="${mk}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1240" height="720"><rect x="-50" y="-50" width="1240" height="720" fill="url(#${mk}g)"/></mask>`);
  C.raw(`<path d="${j}" fill="none" stroke="${joint}" stroke-width="3" opacity="0.62"/><g mask="url(#${mk})"><path d="${hi}" fill="none" stroke="#ffd9a0" stroke-width="1.8" opacity="0.4"/></g>`);
  if (floorY != null) flagFloor(C, { floorY, L, R, floorWarm, floorCold, vx, joint, x0, x1, r });
}
// the flagged floor alone (floorY: its far edge; soft: fade the far edge into the dark instead of a wall's corner shadow)
function flagFloor(C, { floorY = 470, L = [700, 300], R = 620, floorWarm = '#7a5430', floorCold = '#120d0a', vx, joint = '#0c0806', x0 = -20, x1 = 1140, r = rng11(5), corner = 0.75 } = {}) {
  const fl = 'sf' + C.id_(), vp = [vx ?? L[0], floorY - 250];
  C.def(`<radialGradient id="${fl}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}" gradientTransform="translate(${f(L[0])},${f(floorY + 60)}) scale(1,0.36)"><stop offset="0" stop-color="${floorWarm}"/><stop offset="0.5" stop-color="${require('../dyn_kit').mix(floorWarm, floorCold, 0.55)}"/><stop offset="1" stop-color="${floorCold}"/></radialGradient>`);
  C.raw(`<rect x="${x0}" y="${floorY}" width="${x1 - x0}" height="${640 - floorY}" fill="url(#${fl})"/>`);
  let y = floorY, h = 17, d = '', e = ''; let row = 0; while (y < 640) { const y2 = y + h, t1 = (y - vp[1]), t2 = (y2 - vp[1]), sp = 150; d += `M${x0},${f(y2)}L${x1},${f(y2 + (r() - 0.5) * 3)}`; for (let q = -14; q <= 14; q++) { const bx = (q + (row % 2) * 0.5 + (r() - 0.5) * 0.2) * sp, xa = vp[0] + bx * t1 / 250, xb = vp[0] + bx * t2 / 250; if (Math.max(xa, xb) < x0 || Math.min(xa, xb) > x1) continue; d += `M${f(xa)},${f(y)}L${f(xb)},${f(y2)}`; if (r() < 0.25) e += `M${f(xa + 12)},${f(y + h * 0.6)}l${f(20 + r() * 26)},${f((r() - 0.5) * 6)}`; } y = y2; h *= 1.42; row++; }
  C.raw(`<path d="${d}" stroke="${joint}" stroke-width="3" fill="none" opacity="0.6"/><path d="${e}" stroke="${joint}" stroke-width="2" fill="none" opacity="0.5"/><rect x="${x0}" y="${floorY - 20}" width="${x1 - x0}" height="40" fill="#050302" opacity="${corner}" filter="url(#soft)"/>`);
}
// a bolt gone into cloth: dark puckered hole, the cloth dragged in toward it in short tucks, blood wet round the shaft and
// one or two uneven runs down. p entry, u the bolt's way. Draw it before the bolt's outer part.
function pierce(C, p, u, s = 1, { runs = [[0, 60]], lit = '#d8945a', seed = 4 } = {}) { const r = rng11(seed), n = [-u[1], u[0]], Q = (a, b) => [p[0] + (u[0] * a + n[0] * b) * s, p[1] + (u[1] * a + n[1] * b) * s];
  for (let i = 0; i < 9; i++) { const a = (i / 9 + r() * 0.06) * Math.PI * 2, l = 24 + r() * 26, e = [p[0] + Math.cos(a) * l * s, p[1] + Math.sin(a) * l * s], b = [p[0] + Math.cos(a) * 9 * s, p[1] + Math.sin(a) * 9 * s], m = [(e[0] + b[0]) / 2 - Math.sin(a) * 5 * s, (e[1] + b[1]) / 2 + Math.cos(a) * 5 * s]; C.raw(`<path d="M${e.map(f)}Q${m.map(f)} ${b.map(f)}" stroke="#000" stroke-width="${f(5 * s)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${e.map(f)}Q${m.map(f)} ${b.map(f)}" stroke="${lit}" stroke-width="${f(1.7 * s)}" fill="none" stroke-linecap="round" opacity="0.6" transform="translate(0,${f(-3 * s)})"/>`); }
  const hole = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, k = 0.8 + r() * 0.45; return Q(Math.cos(a) * 9 * k, Math.sin(a) * 15 * k); }); C.raw(`<path d="${smooth(hole, true, 0.6)}" fill="#3a0806" stroke="#0a0202" stroke-width="${f(2.5 * s)}"/>`);
  for (const [dx, Lr] of runs) bleed(C, [p[0] + dx * s, p[1] + 9 * s], Lr * s, 5.4 * s, seed + dx); }
// a run of blood down cloth from p: wavering, thick then thin, a heavy bead at the end, a wet light on it
function bleed(C, p, len, w = 5, seed = 1) { const r = rng11(Math.abs(Math.round(seed * 13)) + 3), pts = [p]; for (let i = 1; i <= 4; i++) pts.push([p[0] + (r() - 0.5) * 9, p[1] + len * i / 4]); const L2 = [], R2 = []; curve(pts, 16).forEach((q, i) => { const t = i / 16, k = w * (t > 0.86 ? 0.5 + (t - 0.86) * 3.2 : 0.75 - 0.35 * t); L2.push([q[0] - k, q[1]]); R2.unshift([q[0] + k, q[1]]); }); const e = pts[4], d = smooth([...L2, [e[0], e[1] + w * 0.9], ...R2], true, 0.7);
  C.raw(`<path d="${d}" fill="#a01c12" stroke="#3a0705" stroke-width="${f(w * 0.4)}"/><path d="M${f(p[0] - w * 0.25)},${f(p[1] + len * 0.1)}L${f(e[0] - w * 0.3)},${f(e[1] - w * 0.4)}" stroke="#ff8a70" stroke-width="${f(w * 0.24)}" stroke-linecap="round" opacity="0.6"/>`); }
// a bolt's flight: one clean tapering streak along its line from a to b (thin and faint at a, bright at b), with a few
// hair lines beside it; for speed without wavy threads
function streak(C, a, b, w = 16, { col = '#ffe6bc', op = 0.75, lines = 4, seed = 2 } = {}) { const r = rng11(seed), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], id = 'sk' + C.id_(), q = (t, o) => [a[0] + u[0] * l * t + n[0] * o, a[1] + u[1] * l * t + n[1] * o]; C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.5" stop-color="${col}" stop-opacity="0.35"/><stop offset="1" stop-color="${col}"/></linearGradient>`);
  C.raw(`<path d="M${q(0, 0).map(f)}L${q(1, -w * 0.9).map(f)}L${q(1, w * 0.9).map(f)}Z" fill="url(#${id})" opacity="${op * 0.4}" filter="url(#soft)"/><path d="M${q(0, 0).map(f)}L${q(1, -w * 0.32).map(f)}L${q(1, w * 0.32).map(f)}Z" fill="url(#${id})" opacity="${op}"/>`);
  for (let i = 0; i < lines; i++) { const o = (i - (lines - 1) / 2) * w * 0.8, t0 = 0.25 + r() * 0.4, t1 = t0 + 0.2 + r() * 0.3; C.raw(`<path d="M${q(t0, o).map(f)}L${q(Math.min(1, t1), o).map(f)}" stroke="url(#${id})" stroke-width="${f(1.4 + r() * 1.6)}" stroke-linecap="round" opacity="${op}"/>`); } }
Object.assign(module.exports, { cloak, stoneRoom, pierce, bleed, streak });
// the same foe measured without drawing it
const cloakAt = (C, o) => { const Kit = require('./kit'), X = new Kit.Card('x', { back: false }); X.pal = C.pal; return cloak(X, o); };
// a wall torch: iron ring and bracket, a pitch-soaked head, real flames, its light. p: the head's foot.
function torch(C, p, k = 1, { a = 0 } = {}) { const Q = (x, y) => [p[0] + x * k, p[1] + y * k];
  halo(C, Q(0, -40), 260 * k, 0.75, '#ff9a40'); fbar(C, [Q(-3, 92), Q(0, 0)], 13 * k, { pal: PAL.wood, t: 3 * k, grain: 2 }); for (const y of [34, 66]) { fbar(C, [Q(-15, y), Q(15, y)], 10 * k, { pal: PAL.iron, t: 3 * k }); rivet(C, Q(-10, y), 2.4 * k); rivet(C, Q(10, y), 2.4 * k); }
  C.cel(smooth([Q(-13, 4), Q(-17, -16), Q(-9, -30), Q(9, -30), Q(17, -14), Q(12, 5)], true, 0.8), '#3a2416', { w: 3, tone: 0.2, hatch: 0 }); for (const y of [-20, -10, 0]) C.raw(`<path d="M${Q(-15, y).map(f)}Q${Q(0, y + 6).map(f)} ${Q(15, y - 2).map(f)}" stroke="#160c06" stroke-width="${f(2.4 * k)}" fill="none"/>`);
  flames(C, [{ b: Q(-9, -16), a: -98 + a, L: 48 * k, w: 22 * k, s: 5, ph: 1 }, { b: Q(9, -16), a: -78 + a, L: 44 * k, w: 20 * k, s: -5, ph: 3 }, { b: Q(0, -14), a: -90 + a, L: 76 * k, w: 32 * k, s: 7, ph: 2 }]); }
Object.assign(module.exports, { cloakAt, torch });
// a lit doorway in a stone wall: the opening from x0 to x1, its springing at y1, its top at y0, its foot at fy; dressed jamb
// and arch stones, a room's warm light inside, light spilt on the floor before it (spill px long, slanting by lean).
function doorLit(C, { x0, x1, y0, y1, fy, jw = 34, hot = '#ffcf80', mid = '#c47a34', deep = '#5a3016', spill = 130, lean = -60, seed = 5, floor = true } = {}) {
  const r = rng11(seed), cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, arc = e => { const q = [[x0 - e, fy]]; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); q.push([cx + Math.cos(a) * (rx + e), y1 - Math.sin(a) * (y1 - y0 + e)]); } q.push([x1 + e, fy]); return q; }, D = q => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z', id = 'dl' + C.id_();
  halo(C, [cx, (y0 + fy) / 2], rx * 3.6, 0.7, '#ff9a48');
  C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(fy - (fy - y0) * 0.42)}" r="${f((fy - y0) * 0.72)}"><stop offset="0" stop-color="${hot}"/><stop offset="0.45" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></radialGradient>`);
  if (floor) { const sid = 'ds' + C.id_(); C.def(`<linearGradient id="${sid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(fy)}" x2="0" y2="${f(fy + spill)}"><stop offset="0" stop-color="${hot}" stop-opacity="0.6"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="${D([[x0, fy], [x1, fy], [x1 + 30 + lean, fy + spill], [x0 - 50 + lean, fy + spill]])}" fill="url(#${sid})" filter="url(#soft)"/>`); }
  // the stones round it
  const O = arc(jw), I = arc(0), W = (P0, n) => { const c = [0]; for (let i = 1; i < P0.length; i++) c.push(c[i - 1] + Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1])); const t = n * c[c.length - 1]; let i = 1; while (i < c.length - 1 && c[i] < t) i++; return lerp2(P0[i - 1], P0[i], (t - c[i - 1]) / (c[i] - c[i - 1] || 1)); };
  C.raw(`<path d="${D(arc(jw + 4))}" fill="#0c0806"/>`); const n = Math.round(((fy - y1) * 2 + rx * 3.2) / 52); for (let i = 0; i < n; i++) { const t0 = i / n + 0.004, t1 = (i + 1) / n - 0.004, q = [W(I, t0), W(I, (t0 + t1) / 2), W(I, t1), W(O, t1), W(O, (t0 + t1) / 2), W(O, t0)].map(p => [p[0] + (r() - 0.5) * 3, p[1] + (r() - 0.5) * 3]), v = 0.7 + r() * 0.4;
    C.cel(smooth(q, true, 0.15), `rgb(${[128, 92, 60].map(z => Math.round(z * v))})`, { w: 3, tone: 0.25, hatch: 0.1, rough: false }); C.raw(`<path d="M${q[0].map(f)}L${q[1].map(f)}L${q[2].map(f)}" stroke="#ffd9a0" stroke-width="4" fill="none" opacity="0.8"/>`); }
  C.raw(`<path d="${D(I)}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/>`);
  return { clip: D(I) }; }
Object.assign(module.exports, { doorLit });
// the near face of a low wall or parapet with a real top: top edge from a to b (its near lip), down to yb; coping stones with
// thickness, coursed stone under them, its end face dark where it stops at b
function slabWall(C, [a, b], yb, seed = 3, { cope = 24, lip = 15, col = [116, 86, 58], bh = 46, end = 26, lit = '#ffd9a0' } = {}) { const r = rng11(seed), D = q => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z', rgb = v => `rgb(${col.map(z => Math.round(z * v))})`;
  C.raw(`<path d="${D([[a[0], a[1]], [b[0], b[1]], [b[0] + end, b[1] - lip], [b[0] + end, yb], [a[0], yb]])}" fill="#0b0705" stroke="${INK}" stroke-width="5"/>`); if (end) C.cel(D([[b[0] - 6, b[1] + cope], [b[0] + end - 8, b[1] + cope - lip * 0.6], [b[0] + end - 8, yb], [b[0] - 6, yb]]), rgb(1.05), { w: 3, tone: 0.2, hatch: 0.12, rough: false });
  let y = a[1] + cope, row = 0; while (y < yb) { let x = a[0] - r() * 60; while (x < b[0] - 6) { const w = 62 + r() * 58, x1 = Math.min(b[0] - 6, x + w); if (x1 - x > 12) C.cel(smooth([[x + 2, y + 2 + r() * 2], [x1 - 2, y + 2 + r() * 2], [x1 - 2, y + bh - 2], [x + 2, y + bh - 2]], true, 0.14), rgb((0.55 + r() * 0.25) * (1 - row * 0.1)), { w: 3, tone: 0.22, hatch: 0.12, rough: false }); x = x1 + (x1 >= b[0] - 6 ? 99 : 0); } y += bh; row++; }
  let x = a[0] - 10; while (x < b[0]) { const w = 84 + r() * 50, x1 = Math.min(b[0], x + w) < b[0] - 30 ? x + w : b[0], ln = x1 >= b[0] ? end : 0; C.cel(D([[x + 2, a[1] - lip], [x1 + ln, a[1] - lip], [x1, a[1]], [x + 2, a[1]]]), rgb(1.18 + r() * 0.12), { w: 3, tone: 0.12, hatch: 0, rough: false }); C.cel(D([[x + 2, a[1]], [x1 - 1, a[1]], [x1 - 2, a[1] + cope], [x + 3, a[1] + cope]]), rgb(0.82 + r() * 0.12), { w: 3, tone: 0.24, hatch: 0.1, rough: false }); C.raw(`<path d="M${f(x + 5)},${f(a[1] + 1)}L${f(x1 - 4)},${f(a[1] + 1)}" stroke="${lit}" stroke-width="2.4" opacity="0.65"/>`); x = x1; } 
  C.raw(`<path d="${D([[a[0], a[1] + cope], [b[0] - 4, a[1] + cope], [b[0] - 4, a[1] + cope + 12], [a[0], a[1] + cope + 12]])}" fill="#000" opacity="0.4" filter="url(#soft)"/>`); }
Object.assign(module.exports, { slabWall });

// a night sky with a moon (or null), torn cloud and a skyline: roofs = list of closed silhouettes (card points), nearer last
function nightSky(C, { moon = [780, 170], mr = 74, top = '#141a22', low = '#4e4a44', hor = 470, glow = '#c8d0d0', roofs = [], stars = 40, seed = 3, clouds = 7, tone = ['#1c2026', '#14161a', '#0e0e10'] } = {}) { const r = rng11(seed), id = 'ns' + C.id_(), D = q => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
  C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="${f(hor / 612)}" stop-color="${low}"/><stop offset="1" stop-color="${low}"/></linearGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`);
  for (let i = 0; i < stars; i++) C.raw(`<circle cx="${f(r() * 1120)}" cy="${f(r() * hor * 0.7)}" r="${f(0.8 + r() * 1.1)}" fill="#dfe6ee" opacity="${f(0.3 + r() * 0.5)}"/>`);
  if (moon) { halo(C, moon, mr * 4.4, 0.55, glow); const m = 'mo' + C.id_(); C.def(`<radialGradient id="${m}" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#fbf4dc"/><stop offset="0.7" stop-color="#ddd2b0"/><stop offset="1" stop-color="#a89c80"/></radialGradient>`); C.raw(`<circle cx="${moon[0]}" cy="${moon[1]}" r="${mr}" fill="url(#${m})"/>`); for (const [a, b, k] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.17], [0.3, -0.35, 0.11], [-0.15, 0.45, 0.12]]) C.raw(`<ellipse cx="${f(moon[0] + a * mr)}" cy="${f(moon[1] + b * mr)}" rx="${f(k * mr)}" ry="${f(k * mr * 0.8)}" fill="#a89a78" opacity="0.4"/>`); }
  for (let i = 0; i < clouds; i++) { const x = r() * 1120, y = 60 + r() * (hor - 130), w = 120 + r() * 220; C.raw(`<path d="${smooth([[x - w, y], [x - w * 0.4, y - 13 - r() * 8], [x + w * 0.3, y - 9], [x + w, y + 3], [x + w * 0.3, y + 11], [x - w * 0.5, y + 9]], true, 0.9)}" fill="${r() < 0.6 ? '#2a2c30' : '#7c7a72'}" opacity="${f(0.3 + r() * 0.25)}" filter="url(#soft)"/>`); }
  roofs.forEach((q, i) => C.raw(`<path d="${D(q)}" fill="${tone[Math.min(tone.length - 1, i)]}" stroke="${glow}" stroke-width="1.6" stroke-opacity="0.28"/>`)); }
Object.assign(module.exports, { nightSky, flagFloor });
// a night wood: three depths of trunks in mist, roots, bare branches, leaf-littered ground from gy down. L: the light in the mist.
function woods(C, { gy = 470, L = [620, 280], lit = '#d8a868', mist = '#6a5238', dark = '#120f0d', seed = 5, near = [], n = [16, 9] } = {}) { const r = rng11(seed), mix = require('../dyn_kit').mix, id = 'wd' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="640"><stop offset="0" stop-color="${mix(mist, lit, 0.5)}"/><stop offset="0.4" stop-color="${mist}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`);
  const trunk = (x, w, foot, col, rim, op) => { const k = (r() - 0.5) * 46, A1 = [], B1 = []; for (let i = 0; i <= 7; i++) { const y = -20 + (foot + 20) * i / 7, c = x + k * (1 - i / 7) + Math.sin(i * 1.7 + x) * w * 0.12, ww = w * (0.72 + 0.28 * i / 7) * (i === 7 ? 1.5 : 1) * (0.94 + r() * 0.12); A1.push([c - ww, y]); B1.unshift([c + ww, y]); } const d = smooth([...A1, ...B1], true, 0.8), s = L[0] < x ? -1 : 1, ed = s < 0 ? A1 : B1.slice().reverse(); C.raw(`<path d="${d}" fill="${col}"/><path d="${smooth(ed.map(p => [p[0] - s * 2, p[1]]), false, 0.8)}" stroke="${rim}" stroke-width="${f(1.5 + w * 0.05)}" fill="none" opacity="${op}"/>`);
    if (w > 16) for (let i = 0; i < 9; i++) { const y = r() * foot, a = x + k * (1 - y / foot) + (r() - 0.5) * w * 1.3; C.raw(`<path d="M${f(a)},${f(y)}q${f((r() - 0.5) * 8)},18 ${f((r() - 0.5) * 6)},${f(26 + r() * 40)}" stroke="#050403" stroke-width="2.6" fill="none" opacity="0.6"/>`); }
    for (let i = 0; i < 2; i++) { const y = 30 + r() * foot * 0.4, sd = r() < 0.5 ? -1 : 1, x1 = x + k * (1 - y / foot), l = w * (2.4 + r() * 3); C.raw(`<path d="M${f(x1)},${f(y + w * 0.4)}Q${f(x1 + sd * l * 0.5)},${f(y - l * 0.05)} ${f(x1 + sd * l)},${f(y - l * 0.55)}M${f(x1 + sd * l * 0.55)},${f(y - l * 0.12)}q${f(sd * l * 0.3)},${f(-l * 0.02)} ${f(sd * l * 0.45)},${f(l * 0.1)}" stroke="${col}" stroke-width="${f(Math.max(2, w * 0.24))}" fill="none" stroke-linecap="round"/>`); } };
  for (let i = 0; i < n[0]; i++) trunk(i * 1120 / n[0] + r() * 50, 6 + r() * 6, gy - 6, mix(mist, dark, 0.42), lit, 0.18); C.raw(`<ellipse cx="${L[0]}" cy="${gy - 40}" rx="560" ry="70" fill="${mix(mist, lit, 0.4)}" opacity="0.35" filter="url(#soft2)"/>`);
  for (let i = 0; i < n[1]; i++) trunk(i * 1120 / n[1] + r() * 90, 14 + r() * 9, gy + 12, mix(mist, dark, 0.74), lit, 0.4);
  const g = 'wg' + C.id_(); C.def(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(mist, lit, 0.2)}" stop-opacity="0"/><stop offset="0.25" stop-color="${mix(mist, dark, 0.3)}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`); C.raw(`<rect x="-10" y="${gy - 14}" width="1140" height="${640 - gy}" fill="url(#${g})"/>`);
  for (let i = 0; i < 150; i++) { const y = gy + 6 + Math.pow(r(), 0.8) * (612 - gy), s = 0.35 + (y - gy) / 140, x = r() * 1120, a = r() * 3.1; C.raw(`<path d="M${f(x)},${f(y)}q${f(7 * s * Math.cos(a))},${f(-5 * s)} ${f(14 * s * Math.cos(a) + 3)},${f(2 * s)}q${f(-6 * s)},${f(4 * s)} ${f(-14 * s * Math.cos(a) - 3)},${f(-2 * s)}Z" fill="${r() < 0.5 ? '#0c0806' : mix(mist, lit, 0.25 + r() * 0.3)}" opacity="${f(0.35 + r() * 0.35)}"/>`); }
  for (const [x, w] of near) trunk(x, w, 640, mix(mist, dark, 0.92), lit, 0.6); }
// a broadhead big enough to be the picture: root (the socket's mouth, card point), tip, half width W of its barbs; the socket
// and shaft end sw px wide. Forged plate with a raised spine, ground edges, long barbs swept back with a notch inside them.
function broadBlade(C, root, tip, W, { sw = 30, seed = 2, blood = 1, squash = 1 } = {}) { const L = Math.hypot(tip[0] - root[0], tip[1] - root[1]), u = [(tip[0] - root[0]) / L, (tip[1] - root[1]) / L], n = [-u[1], u[0]], q = (a, b) => [root[0] + u[0] * a * L + n[0] * b * W * squash, root[1] + u[1] * a * L + n[1] * b * W * squash], D = (p, z = true) => 'M' + p.map(e => e.map(f).join(',')).join('L') + (z ? 'Z' : ''), r = rng11(seed), h = sw / 2 / W;
  const side = g2 => { const o = [q(1, 0), q(0.82, 0.15 * g2), q(0.55, 0.47 * g2), q(0.28, 0.76 * g2), q(0.0, 0.95 * g2), q(-0.3, 1.04 * g2)], inn = [q(-0.12, 0.76 * g2), q(0.05, 0.56 * g2), q(0.12, 0.36 * g2), q(0.08, h * 1.25 * g2)]; return { o, inn, outer: smooth(o, false, 0.8) }; }, a = side(-1), b = side(1), gid = 'bh' + C.id_(); const up = n[1] > 0 ? a : b, dn = n[1] > 0 ? b : a;
  C.raw(`<path d="${D([...a.o, ...a.inn, ...b.inn.slice().reverse(), ...b.o.slice().reverse()])}" fill="${INK}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`);
  C.def(`<linearGradient id="${gid}a" gradientUnits="userSpaceOnUse" x1="${f(q(0.2, 0)[0])}" y1="${f(q(0.2, 0)[1])}" x2="${f(up.o[4][0])}" y2="${f(up.o[4][1])}"><stop offset="0" stop-color="#8e979f"/><stop offset="0.6" stop-color="#c4ccd2"/><stop offset="1" stop-color="#eef3f6"/></linearGradient><linearGradient id="${gid}b" gradientUnits="userSpaceOnUse" x1="${f(q(0.2, 0)[0])}" y1="${f(q(0.2, 0)[1])}" x2="${f(dn.o[4][0])}" y2="${f(dn.o[4][1])}"><stop offset="0" stop-color="#3a4046"/><stop offset="0.7" stop-color="#5e666e"/><stop offset="1" stop-color="#7e878f"/></linearGradient>`);
  C.raw(`<path d="${D([...up.o, ...up.inn, q(0.08, 0)])}" fill="url(#${gid}a)"/><path d="${D([...dn.o, ...dn.inn, q(0.08, 0)])}" fill="url(#${gid}b)"/>`);
  // the ground edge: a bright bevel along each cutting side, nicked by the stone
  for (const [s, c1, c2] of [[up, '#ffffff', '#9aa4ac'], [dn, '#c8d2d8', '#2a2f34']]) { const ins = s.o.map((p, i) => lerp2(p, i ? q([1, 0.72, 0.47, 0.22, -0.02, -0.26][i], 0) : p, i ? 0.17 : 0)); C.raw(`<path d="${D([...s.o, ...ins.slice().reverse()])}" fill="${c1}" opacity="0.82"/><path d="${D(ins, false)}" stroke="${c2}" stroke-width="2.4" fill="none"/>`); for (let i = 0; i < 9; i++) { const t = 0.4 + r() * 4, k = Math.floor(t), p = lerp2(s.o[k], s.o[k + 1], t - k), e = lerp2(ins[k], ins[k + 1], t - k); C.raw(`<path d="M${p.map(f)}L${e.map(f)}" stroke="#5a646c" stroke-width="1.4" opacity="0.6"/>`); } }
  // hammer marks, a fuller either side of the spine, the spine itself
  for (let i = 0; i < 12; i++) { const p = q(0.05 + r() * 0.45, (r() - 0.5) * 0.7); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(4 + r() * 6)}" ry="${f(3 + r() * 3)}" fill="#20262a" opacity="0.18"/>`); }
  C.raw(`<path d="${D([q(1, 0), q(0.7, -0.05), q(0.1, -h * 0.9), q(0.1, h * 0.9), q(0.7, 0.05)])}" fill="#565e66" stroke="#1a1d20" stroke-width="2"/><path d="${D([q(0.96, 0), q(0.1, -h * 0.45)], false)}" stroke="#f4f8fa" stroke-width="3" opacity="0.85"/>`);
  // socket, riveted
  C.cel(D([q(0.2, -h * 0.75), q(0.2, h * 0.75), q(-0.2, h * 1.3), q(-0.2, -h * 1.3)]), '#4a5058', { w: 4, tone: 0.3, hatch: 0.1, rough: false }); C.raw(`<path d="${D([q(0.17, -h * 0.4), q(-0.19, -h * 0.75)], false)}" stroke="#dfe6ea" stroke-width="3" opacity="0.7"/>`); rivet(C, q(-0.05, 0.02), sw * 0.13, '#6a727a');
  if (blood) for (const s of [up, dn]) { // blood: a wet film lying along the edge and pooled on the barb, broken where the steel sheds it
    const e = [q(0.62, 0), ...[2, 3, 4, 5].map(i => s.o[i])], p = [s.o[2], s.o[3], s.o[4], s.o[5], s.inn[0], lerp2(s.inn[0], s.o[4], 0.45), lerp2(s.inn[1], s.o[3], 0.62), lerp2(s.inn[1], s.o[3], 0.85)]; C.raw(`<path d="${smooth(p, true, 0.5)}" fill="#9a160e" opacity="0.88" stroke="#3a0605" stroke-width="2"/><path d="M${lerp2(s.o[3], s.inn[1], 0.12).map(f)}L${lerp2(s.o[4], s.inn[0], 0.2).map(f)}" stroke="#ff9a84" stroke-width="3.4" stroke-linecap="round" opacity="0.75"/>`); }
  return { q, barbUp: up.o[5], barbDn: dn.o[5], u, n, L }; }
Object.assign(module.exports, { woods, broadBlade });
// rough ground from gy down (grass, mud, tufts), its far edge soft
function turf(C, { gy = 450, L = [560, 300], lit = '#b89868', mid = '#4a4030', dark = '#12100d', seed = 4, tufts = 120, op = 0.8 } = {}) { const r = rng11(seed), g = 'tf' + C.id_(), gm = 'tm' + C.id_(); C.def(`<linearGradient id="${gm}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mid}" stop-opacity="0"/><stop offset="0.16" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient><radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="480" gradientTransform="translate(${L[0]},${gy + 60}) scale(1,0.24)"><stop offset="0" stop-color="${lit}" stop-opacity="0.5"/><stop offset="1" stop-color="${lit}" stop-opacity="0"/></radialGradient>`); C.raw(`<rect x="-10" y="${gy - 16}" width="1140" height="${640 - gy}" fill="url(#${gm})"/><rect x="-10" y="${gy}" width="1140" height="${640 - gy}" fill="url(#${g})"/>`);
  for (let i = 0; i < tufts; i++) { const y = gy + 8 + Math.pow(r(), 0.75) * (604 - gy), s = 0.4 + (y - gy) / 130, x = r() * 1130; let d = ''; for (let j = -2; j <= 2; j++) d += `M${f(x + j * 3 * s)},${f(y)}q${f(j * 2 * s)},${f(-7 * s)} ${f((j * 4 + (r() - 0.5) * 5) * s)},${f((-10 - r() * 9) * s)}`; C.raw(`<path d="${d}" stroke="${r() < 0.55 ? '#0d0b08' : lit}" stroke-width="${f(1.1 + s * 0.9)}" fill="none" stroke-linecap="round" opacity="${f(op * (0.3 + r() * 0.5))}"/>`); } }
// a headstone standing in turf: foot centre p, width w, height h, lean in degrees; its near edge has thickness (side: 1 right,
// -1 left), chips, moss, a worn cross and lines. lit: the side the light is on.
function headstone(C, p, w, h, { lean = 0, side = 1, col = [104, 98, 86], lit = '#efe2bc', seed = 2, kind = 0, mark = true, w3 = 4 } = {}) { const r = rng11(seed), a = lean * Math.PI / 180, Q = (x, y) => [p[0] + x * Math.cos(a) - y * Math.sin(a), p[1] + x * Math.sin(a) + y * Math.cos(a)], hw = w / 2, t = Math.min(26, w * 0.2) * side, face = [Q(-hw, 0)], sh = h * 0.76; if (kind === 0) { for (let i = 0; i <= 10; i++) { const q = Math.PI * (1 - i / 10); face.push(Q(Math.cos(q) * hw, -sh - Math.sin(q) * (h - sh))); } } else face.push(Q(-hw, -sh), Q(-hw * 0.7, -sh - 4), Q(-hw * 0.6, -h), Q(hw * 0.6, -h), Q(hw * 0.7, -sh - 4), Q(hw, -sh)); face.push(Q(hw, 0)); const F = face.map(q => [q[0] + (r() - 0.5) * 2.4, q[1] + (r() - 0.5) * 2.4]), D = q => 'M' + q.map(e => e.map(f).join(',')).join('L') + 'Z', rgb = v => `rgb(${col.map(z => Math.round(z * v))})`;
  C.raw(`<ellipse cx="${f(p[0] + t)}" cy="${f(p[1] + 3)}" rx="${f(hw * 1.35)}" ry="${f(6 + w * 0.05)}" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="${D(F.map(q => [q[0] + t, q[1] - 5]))}" fill="${rgb(0.42)}" stroke="${INK}" stroke-width="${w3}" stroke-linejoin="round"/>`); C.cel(D(F), rgb(0.92), { w: w3, tone: 0.3, hatch: 0.12, rough: true });
  C.raw(`<path d="M${F.slice(1, -1).map(e => e.map(f).join(',')).join('L')}" stroke="${lit}" stroke-width="${f(w3 * 0.7)}" fill="none" opacity="0.65"/>`); if (mark) { const c = -h * 0.66, k = w * 0.16; C.raw(`<path d="M${Q(0, c - k * 1.4).map(f)}L${Q(0, c + k * 1.7).map(f)}M${Q(-k, c - k * 0.3).map(f)}L${Q(k, c - k * 0.3).map(f)}" stroke="#1c1812" stroke-width="${f(w * 0.06)}" stroke-linecap="round" opacity="0.85"/>`); for (let i = 0; i < 3; i++) C.raw(`<path d="M${Q(-hw * 0.6, -h * 0.36 + i * h * 0.09).map(f)}L${Q(hw * (0.3 + r() * 0.3), -h * 0.36 + i * h * 0.09).map(f)}" stroke="#1c1812" stroke-width="${f(Math.max(1.5, w * 0.025))}" opacity="0.55" stroke-dasharray="${f(w * 0.12)},${f(w * 0.05)}"/>`); }
  for (let i = 0; i < 9; i++) { const m = Q((r() - 0.5) * w * 0.9, -r() * h * 0.3); C.raw(`<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(4 + r() * w * 0.09)}" ry="${f(2 + r() * 5)}" fill="#3a3c22" opacity="0.5"/>`); } return Q; }
Object.assign(module.exports, { turf, headstone });
// the whole card turned left for right (his place, the light and the setting with it): call last, just before C.svg()
function flipCard(C) { C.body = ['<g transform="translate(1120,0) scale(-1,1)">', ...C.body, '</g>']; }
// inside a timber barn: upright boards with daylight showing in the gaps and slanting in as dusty shafts, a post and rails.
function barn(C, { L = [640, 120], seed = 3, base = [96, 80, 62], day = '#f4e6c2', slant = 210, posts = [560], rails = [118, 430], shafts = [180, 420, 640, 900] } = {}) { const r = rng11(seed), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z'; C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#100d0b"/>');
  for (let x = -20; x < 1130;) { const w = 50 + r() * 30, n = Math.max(0, 1 - Math.hypot(x + w / 2 - L[0], 200) / 720), v = (0.42 + r() * 0.2) * (0.6 + 0.7 * n), gap = r() < 0.4 ? 4 + r() * 4 : 1.5; if (gap > 2) C.raw(`<rect x="${f(x + w - 5)}" y="-10" width="${f(gap + 6)}" height="640" fill="${day}" opacity="${f(0.45 + 0.5 * n)}"/>`); C.cel(D([[x, -12], [x + w - gap, -12], [x + w - gap + (r() - 0.5) * 3, 640], [x, 640]]), `rgb(${base.map(z => Math.round(z * v * 1.5))})`, { w: 2.6, tone: 0.2, hatch: 0.08 }); for (let j = 0; j < 4; j++) { const a = x + 8 + r() * (w - 18), b = r() * 520; C.raw(`<path d="M${f(a)},${f(b)}q${f(5 - r() * 10)},50 ${f(3 - r() * 6)},${f(80 + r() * 130)}" stroke="#120c08" stroke-width="1.9" fill="none" opacity="0.55"/>`); } if (r() < 0.4) C.raw(`<ellipse cx="${f(x + w * 0.45)}" cy="${f(60 + r() * 480)}" rx="5" ry="8" fill="#140d08" opacity="0.7"/>`); x += w; }
  for (const y of rails) { fbar(C, [[-20, y], [560, y + 3], [1140, y - 2]], 40, { pal: { base: '#4a3c2e', dark: '#1a130d', lite: '#7a6650', edge: '#c8b48c' }, t: 10, grain: 9, seed: y }); }
  for (const x of posts) { fbar(C, [[x, -20], [x + 3, 300], [x, 640]], 58, { pal: { base: '#54432f', dark: '#1a130d', lite: '#8a7254', edge: '#d8c498' }, t: 9, down: [-0.9, 0.2], grain: 9, seed: x }); }
  for (const x of shafts) { const w = 26 + r() * 46, id = 'sh' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day}" stop-opacity="0.42"/><stop offset="1" stop-color="${day}" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="${D([[x, -10], [x + w, -10], [x + w * 2 - slant, 620], [x - slant, 620]])}" fill="url(#${id})" filter="url(#soft)"/>`); }
  for (let i = 0; i < 70; i++) C.raw(`<circle cx="${f(r() * 1120)}" cy="${f(r() * 600)}" r="${f(0.7 + r() * 1.5)}" fill="${day}" opacity="${f(0.2 + r() * 0.4)}"/>`); }
// a ruined nave under the moon: the far wall with pointed windows open to the sky, its top broken off, a flagged floor
function nave(C, { fy = 486, win = [[150, 150], [420, 150], [930, 150]], stone = '#3a3d40', moon = [470, 150], seed = 5, top = [[-20, 60], [120, 40], [260, 74], [340, 30], [520, 52], [600, 110], [690, 96], [760, 170], [830, 150], [900, 60], [1010, 84], [1140, 40]], L = [470, 200] } = {}) { const r = rng11(seed), mix = require('../dyn_kit').mix, P2 = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z';
  nightSky(C, { moon, mr: 50, hor: 480, top: '#161e28', low: '#56626a', glow: '#d0dce4', clouds: 6, seed }); const W = ([cx, w], e = 0) => { const h = w / 2 + e, y1 = 230, q = [[cx - h, 430 + e], [cx - h, y1]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 3; q.push([cx + h - Math.cos(a) * 2 * h, y1 - Math.sin(a) * 2 * h]); } for (let i = 7; i >= 0; i--) { const a = i / 8 * Math.PI / 3; q.push([cx - h + Math.cos(a) * 2 * h, y1 - Math.sin(a) * 2 * h]); } q.push([cx + h, 430 + e]); return q; };
  const T = top.flatMap((p, i) => i ? [[p[0] - 24, (p[1] + top[i - 1][1]) / 2 + r() * 14], p] : [p]), id = 'nv' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1] + 100}" r="720"><stop offset="0" stop-color="${mix(stone, '#ffffff', 0.12)}"/><stop offset="1" stop-color="${mix(stone, '#000000', 0.66)}"/></radialGradient><clipPath id="${id}c"><path clip-rule="evenodd" d="${P2([...T, [1140, fy + 4], [-20, fy + 4]])}${win.map(w => P2(W(w))).join('')}"/></clipPath>`);
  C.raw(`<path fill-rule="evenodd" d="${P2([...T, [1140, fy + 4], [-20, fy + 4]])}${win.map(w => P2(W(w))).join('')}" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g clip-path="url(#${id}c)">`); let d = ''; for (let y = fy; y > 20; y -= 72) { d += `M-20,${y}H1140`; for (let x = -20 + r() * 90; x < 1140; x += 130 + r() * 60) d += `M${f(x)},${y}v-72`; } C.raw(`<path d="${d}" stroke="#0c0d0f" stroke-width="2.4" fill="none" opacity="0.4"/>`); for (let i = 0; i < 40; i++) C.raw(`<ellipse cx="${f(r() * 1120)}" cy="${f(60 + r() * 420)}" rx="${f(14 + r() * 40)}" ry="${f(6 + r() * 16)}" fill="${r() < 0.6 ? '#0c0e10' : '#9aa6ac'}" opacity="0.1"/>`); C.raw('</g>');
  for (const w of win) { const o = W(w, 15), i2 = W(w); C.raw(`<path fill-rule="evenodd" d="${P2(o)}${P2(i2)}" fill="${mix(stone, '#c8d4dc', 0.3)}" stroke="${INK}" stroke-width="3"/><path d="M${i2.slice(9).map(p => p.map(f).join(',')).join('L')}" stroke="#e4eef4" stroke-width="3" fill="none" opacity="0.6"/><path d="M${w[0]},430V230M${w[0]},236Q${w[0] - w[1] * 0.12},160 ${w[0] - w[1] * 0.34},130M${w[0]},236Q${w[0] + w[1] * 0.12},160 ${w[0] + w[1] * 0.34},130" stroke="${INK}" stroke-width="13" fill="none"/><path d="M${w[0]},430V230M${w[0]},236Q${w[0] - w[1] * 0.12},160 ${w[0] - w[1] * 0.34},130M${w[0]},236Q${w[0] + w[1] * 0.12},160 ${w[0] + w[1] * 0.34},130" stroke="${mix(stone, '#c8d4dc', 0.3)}" stroke-width="7.5" fill="none"/>`); }
  flagFloor(C, { floorY: fy, L: [L[0], 400], R: 760, floorWarm: '#6a7074', floorCold: '#111315', joint: '#0a0b0c' }); }
Object.assign(module.exports, { flipCard, barn, nave });
// armUp: a rig arm that must read against his own dark coat: drawn again over everything, a stop lighter, with a hard light
// rim. bones: e.g. ['forearm_n', 'hand_n'] ; o: the figure options (hide, skip) ;
// cut: as in figDraw (the stray sleeve point of run 22).
function armUp(C, R, pose, bones, o = {}, cut, k = 1.55) { if (!C._lift) { C._lift = 'lf' + C.id_(); C.def(`<filter id="${C._lift}" x="-150%" y="-150%" width="400%" height="400%"><feColorMatrix type="matrix" values="${k} 0 0 0 0.03  0 ${k} 0 0 0.025  0 0 ${k} 0 0.02  0 0 0 1 0" result="c"/><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="#120a06"/><feComposite in2="d" operator="in" result="ink"/><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="e"/><feFlood flood-color="#f0c890" flood-opacity="0.5"/><feComposite in2="e" operator="in" result="rim"/><feMerge><feMergeNode in="rim"/><feMergeNode in="ink"/><feMergeNode in="c"/></feMerge></filter>`); }
  // a forearm on its own: the lift fades out before the elbow, where the sleeve's open end would show as a pale wedge
  const fb = bones.length === 1 && /^forearm_/.test(bones[0]) && bones[0].slice(-1); let mk = '';
  if (fb) { const w = R.J('hand_' + fb), e = R.J('forearm_' + fb); mk = 'lm' + C.id_(); C.def(`<linearGradient id="${mk}g" gradientUnits="userSpaceOnUse" x1="${f(w[0])}" y1="${f(w[1])}" x2="${f(e[0])}" y2="${f(e[1])}"><stop offset="0.3" stop-color="#fff"/><stop offset="0.72" stop-color="#000"/></linearGradient><mask id="${mk}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="url(#${mk}g)"/></mask>`); C.raw(`<g mask="url(#${mk})">`); }
  C.raw(`<g filter="url(#${C._lift})">`); figDraw(C, R, pose, { hide: [...(o.hide || []), 'crossbow'], skip: o.skip || [], bow: 'loosed', only: bones, filter: null, cut }); C.raw('</g>'); if (mk) C.raw('</g>'); }
Object.assign(module.exports, { armUp });

// a foe's fist closed round a handle at c, the handle running along g: four fingers side by side across it, each its own roll
// with its knuckle lit, the thumb folded over the top one; the handle shows past it at both ends. k as for sleeve.
function gripFist(C, c, g0, k = 0.8, { col, rim = '#c8965a', op = 0.8, lw = 2.4 } = {}) { const l = Math.hypot(g0[0], g0[1]) || 1, u = [g0[0] / l, g0[1] / l], n = [-u[1], u[0]], q = (a, b) => [c[0] + (u[0] * a + n[0] * b) * k, c[1] + (u[1] * a + n[1] * b) * k], { capsule } = require('./kit'); col = col || foeBlack(C);
  const fg = [-21, -7, 7, 21].map((a, i) => capsule(q(a, -13 + (i === 0 ? 3 : 0)), q(a + 1.5, 15 - Math.abs(i - 1.6) * 2.2), 8.6 * k, 7.8 * k)), th = capsule(q(4, -17), q(29, 2), 8 * k, 6.6 * k), all = [...fg, th];
  C.raw(`<path d="${all.join('')}" fill="${col}" stroke="${rim}" stroke-width="${g(lw * 2)}" stroke-opacity="${op}" stroke-linejoin="round"/>` + all.map(d => `<path d="${d}" fill="${col}"/>`).join(''));
  C.raw(`<path d="${[-14, 0, 14].map(a => `M${q(a, -4).map(g)}Q${q(a + 2, 8).map(g)} ${q(a + 1, 19).map(g)}`).join('')}" stroke="${rim}" stroke-width="${g(lw * 0.62)}" stroke-opacity="${op * 0.8}" fill="none" stroke-linecap="round"/><path d="${th}" fill="${col}" stroke="${rim}" stroke-width="${g(lw * 0.7)}" stroke-opacity="${op * 0.85}"/>`); }
Object.assign(module.exports, { gripFist });

// one fire on a thing: roots staggered over an area W wide at p, tall tongues behind, short ones in front, all leaning `lean`
// degrees off upright, over cloth scorched black. H: the tallest tongue. (from incendiary_quarrel, passed)
function blaze(C, p, H, W, n = 11, { seed = 3, lean = 0, char = true, cols } = {}) { const q = rng11(seed), l = []; if (char) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1] - 4)}" rx="${f(W * 1.15)}" ry="${f(Math.min(W * 1.2, H * 0.4))}" fill="#020101" opacity="0.7" filter="url(#soft)"/>`); halo(C, [p[0] + lean, p[1] - H * 0.35], H * 1.05, 0.55);
  for (let i = 0; i < n; i++) { const t = q() * 2 - 1, k = Math.pow(1 - Math.abs(t), 0.6) * (1 - 0.6 * i / n); l.push({ b: [p[0] + t * W, p[1] + (i / n) * W * 0.35], a: -90 + lean + t * 10 + (q() - 0.5) * 18, L: H * (0.28 + 0.8 * k), w: W * (0.5 + 0.45 * k), s: (q() - 0.5) * W * 0.9, ph: q() * 6 }); } flames(C, l, Object.assign({ glow: 0.35 }, cols ? { cols } : {})); }
// fire rolling along a path (a burning gust, an arc of flame): dark smoke over it, tongues streaming along the way it goes,
// longest on its upper side, a hot core that breaks up; w0 -> w1 its thickness
function fireRoll(C, pts, w0, w1, { n = 24, seed = 5, smoke = true } = {}) { const q = rng11(seed), c = curve(pts, 60), N = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, W = t => w0 + (w1 - w0) * t;
  if (smoke) smokeMass(C, Array.from({ length: 12 }, (_, i) => { const t = (i + q()) / 12, j = Math.round(t * 60), p = c[j]; return [p[0], p[1] - W(t) * (0.55 + q() * 0.4), W(t) * (0.6 + q() * 0.4), q()]; }), { fire: c[20], reach: 260, op: 0.6 });
  for (let i = 0; i <= 60; i += 6) halo(C, c[i], W(i / 60) * 2, 0.35);
  const l = []; for (let i = 0; i < n; i++) { const t = (i + q() * 0.9) / n, j = Math.round(t * 60), u = N(j), o = (q() - 0.5) * W(t) * 0.8, p = [c[j][0] - u[1] * o, c[j][1] + u[0] * o]; l.push({ b: p, a: Math.atan2(u[1], u[0]) * 180 / Math.PI + (q() - 0.5) * 16, L: W(t) * (1.7 + q() * 1.6), w: W(t) * (0.62 + q() * 0.4), s: (q() - 0.5) * W(t) * 0.34, ph: q() * 6 }); } l.sort((a, b) => b.L - a.L); flames(C, l, { glow: 0.3 }); }
Object.assign(module.exports, { blaze, fireRoll });

// ===================== repairs, second batch, 2026-12-21 =====================
// cloak({ rear: true }): the same foe seen from behind (no face, a seam down the hood).
// mail: riveted links filling the closed path d (card units), rows laid like scales; r: a link's radius; L: the light
function mail(C, d, box, { r = 9, L = [600, 200], R = 420, lit = '#dfe6ea', base = '#15181c', mid = '#5c646c', bend = 0.12 } = {}) { const id = 'ml' + C.id_(), mix = require('../dyn_kit').mix, [x0, y0, x1, y1] = box; C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><path d="${d}" fill="${base}"/>`);
  let row = 0; const cx = (x0 + x1) / 2; for (let y = y0; y < y1 + r; y += r * 1.3, row++) for (let x = x0 - r + (row % 2) * r * 0.85; x < x1 + r; x += r * 1.7) { const yy = y + bend * Math.pow((x - cx) / 40, 2) * 6, n = Math.max(0, 1 - Math.hypot(x - L[0], yy - L[1]) / R), c = mix(mix(mid, lit, n * 0.9), '#0c0e10', 0.4 * (1 - n)), e = `cx="${f(x)}" cy="${f(yy)}" rx="${f(r * 0.98)}" ry="${f(r * 0.86)}" transform="rotate(${row % 2 ? -14 : 14} ${f(x)} ${f(yy)})" fill="none"`;
    C.raw(`<ellipse ${e} stroke="#050607" stroke-width="${f(r * 0.56)}"/><ellipse ${e} stroke="${c}" stroke-width="${f(r * 0.27)}"/>`); if (n > 0.3) C.raw(`<path d="M${f(x - r * 0.6)},${f(yy - r * 0.62)}q${f(r * 0.6)},${f(-r * 0.3)} ${f(r * 1.2)},0" stroke="#ffffff" stroke-width="${f(r * 0.15)}" fill="none" opacity="${f(n)}"/>`); }
  C.raw(`</g>`); }
// needle: a bodkin's head big enough to be the picture: a long four-square spike from the socket's mouth (root) to tip, W its
// half width at the shoulder; two faces show, lit from above; the socket sw half wide with a rivet.
function needle(C, root, tip, W, { sw = 12, sock = 0.2, steel = ['#eef3f6', '#a4aeb6', '#59626a', '#262b30'] } = {}) { const L = Math.hypot(tip[0] - root[0], tip[1] - root[1]), u = [(tip[0] - root[0]) / L, (tip[1] - root[1]) / L], n0 = [-u[1], u[0]], n = n0[1] > 0 ? [-n0[0], -n0[1]] : n0, q = (a, b) => [root[0] + u[0] * a * L + n[0] * b, root[1] + u[1] * a * L + n[1] * b], D = (p, z = true) => 'M' + p.map(e => e.map(f).join(',')).join('L') + (z ? 'Z' : ''), s = sock, id = 'nd' + C.id_();
  const up = [q(s * 0.8, sw * 0.62), q(s * 1.35, W), q(0.62, W * 0.62), q(1, 0)], dn = [q(s * 0.8, -sw * 0.62), q(s * 1.35, -W), q(0.62, -W * 0.62), q(1, 0)], ri = [q(s * 0.8, 0), q(s * 1.35, -W * 0.12), q(0.62, -W * 0.08), q(1, 0)];
  C.def(`<linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="${f(root[0])}" y1="${f(root[1])}" x2="${f(tip[0])}" y2="${f(tip[1])}"><stop offset="0.2" stop-color="${steel[1]}"/><stop offset="0.5" stop-color="${steel[0]}"/><stop offset="0.75" stop-color="${steel[1]}"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="${f(root[0])}" y1="${f(root[1])}" x2="${f(tip[0])}" y2="${f(tip[1])}"><stop offset="0.2" stop-color="${steel[3]}"/><stop offset="0.55" stop-color="${steel[2]}"/><stop offset="1" stop-color="${steel[1]}"/></linearGradient><linearGradient id="${id}c" gradientUnits="userSpaceOnUse" x1="${f(q(0, sw)[0])}" y1="${f(q(0, sw)[1])}" x2="${f(q(0, -sw)[0])}" y2="${f(q(0, -sw)[1])}"><stop offset="0" stop-color="#707a82"/><stop offset="0.35" stop-color="#aab4bc"/><stop offset="1" stop-color="#1c2024"/></linearGradient>`);
  C.raw(`<path d="${D([...up, ...dn.slice(0, 3).reverse()])}" fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D([q(-0.04, sw), q(s * 0.95, sw * 0.72), q(s * 0.95, -sw * 0.72), q(-0.04, -sw)])}" fill="url(#${id}c)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${D([q(-0.0, sw * 1.08), q(0.03, sw * 1.04), q(0.03, -sw * 1.04), q(0, -sw * 1.08)])}" fill="#4a5258" stroke="${INK}" stroke-width="2"/>`);
  C.raw(`<path d="${D([...up, ...ri.slice(0, 3).reverse()])}" fill="url(#${id}a)"/><path d="${D([...dn, ...ri.slice(0, 3).reverse()])}" fill="url(#${id}b)"/><path d="${D(ri, false)}" stroke="#ffffff" stroke-width="2.4" fill="none" opacity="0.9"/><path d="${D(up, false)}" stroke="#ffffff" stroke-width="1.8" fill="none" opacity="0.7"/>`);
  const e = q(s * 0.45, 0); rivet(C, e, sw * 0.24, '#7a848c'); return { q, u, n, L }; }
Object.assign(module.exports, { mail, needle });
// crypt: a low vaulted undercroft seen from inside: squat round piers with cushion capitals, round arches springing between
// them, two rows deep, a flagged floor. Only what the light at L reaches is seen. xs: [x, half width] of the near piers.
function crypt(C, { L = [560, 300], R = 520, lit = '#c89a58', stone = '#2c3230', dark = '#07090a', fy = 500, far = [150, 400, 650, 900, 1150], near = [], spring = 196 } = {}) { const mix = require('../dyn_kit').mix, D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z', n = (x, y, k = 1) => Math.max(0, 1 - Math.hypot(x - L[0], (y - L[1]) * 0.9) / (R * k)), id = 'cy' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="${R}"><stop offset="0" stop-color="${mix(stone, lit, 0.62)}"/><stop offset="0.4" stop-color="${mix(stone, lit, 0.2)}"/><stop offset="0.75" stop-color="${mix(stone, dark, 0.45)}"/><stop offset="1" stop-color="${dark}"/></radialGradient><radialGradient id="${id}f" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="${R * 0.72}"><stop offset="0" stop-color="${mix(dark, lit, 0.34)}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`);
  C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id}f)"/>`);
  const row = (xs, hw, sp, foot, op, w) => { for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + hw, b = xs[i + 1] - hw, cx = (a + b) / 2, rx = (b - a) / 2, arc = (e, m = 18) => Array.from({ length: m + 1 }, (_, j) => { const t = Math.PI * (1 - j / m); return [cx + Math.cos(t) * (rx + e), sp - Math.sin(t) * (rx * 0.92 + e)]; });
      const o = arc(w), q = arc(0); if (i === 0) C.raw(''); for (let j = 0; j < 18; j += 2) { const p = [o[j], o[j + 1], o[j + 2], q[j + 2], q[j + 1], q[j]], c = n((q[j + 1][0]), q[j + 1][1]); C.raw(`<path d="${smooth(p, true, 0.1)}" fill="${mix(mix(stone, dark, 0.55), lit, c * 0.75 * op)}" stroke="#050606" stroke-width="3"/><path d="M${q[j].map(f)}L${q[j + 1].map(f)}L${q[j + 2].map(f)}" stroke="${lit}" stroke-width="3" fill="none" opacity="${f(c * op)}"/>`); } }
    for (const x of xs) { const c = n(x, 300), g = 'cp' + C.id_(), s = L[0] < x ? 0 : 1; C.def(`<linearGradient id="${g}" x1="${s}" y1="0" x2="${1 - s}" y2="0"><stop offset="0" stop-color="${mix(mix(stone, dark, 0.3), lit, Math.min(1, c * 1.0) * op)}"/><stop offset="0.45" stop-color="${mix(mix(stone, dark, 0.6), lit, c * 0.32 * op)}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`);
      const cap = [[x - hw * 1.5, sp - 30], [x + hw * 1.5, sp - 30], [x + hw * 1.5, sp - 8], [x + hw * 1.02, sp + 30], [x - hw * 1.02, sp + 30], [x - hw * 1.5, sp - 8]], base = [[x - hw, foot - 40], [x + hw, foot - 40], [x + hw * 1.2, foot - 22], [x + hw * 1.45, foot - 20], [x + hw * 1.45, foot + 6], [x - hw * 1.45, foot + 6], [x - hw * 1.45, foot - 20], [x - hw * 1.2, foot - 22]];
      C.raw(`<ellipse cx="${x}" cy="${foot + 6}" rx="${hw * 2}" ry="12" fill="#000" opacity="0.7" filter="url(#soft)"/><path d="M${x - hw},${sp}V${foot - 30}H${x + hw}V${sp}Z" fill="url(#${g})" stroke="#050606" stroke-width="4"/>`); let j = ''; for (let y = sp + 86, m = 0; y < foot - 50; y += 66, m++) j += `M${x - hw},${y}q${hw},9 ${2 * hw},0M${f(x + (m % 2 ? -0.3 : 0.35) * hw)},${y + 6}v56`; C.raw(`<path d="${j}" stroke="#050606" stroke-width="3" fill="none" opacity="0.65"/><path d="${D(cap)}" fill="url(#${g})" stroke="#050606" stroke-width="4" stroke-linejoin="round"/><path d="${D(base)}" fill="url(#${g})" stroke="#050606" stroke-width="4" stroke-linejoin="round"/><path d="M${x - hw * 1.5},${sp - 28}H${x + hw * 1.5}M${x - hw * 1.4},${foot - 18}H${x + hw * 1.4}" stroke="${lit}" stroke-width="2.4" opacity="${f(0.75 * c * op)}"/>`); } };
  row(far, 26, spring + 24, fy + 2, 0.75, 30); flagFloor(C, { floorY: fy, L: [L[0], fy - 20], R: R * 1.15, floorWarm: mix(stone, lit, 0.5), floorCold: dark, joint: '#050606', corner: 0.5 }); if (near.length) row(near, 48, spring, 590, 1, 44); }
// a caged lantern hung from p by a short chain, swung back by a degrees; k: size (about 120 k high); its light
function cageLantern(C, p, k = 1, a = 0, { col = '#ffb04a', glow = 330 } = {}) { const r = a * Math.PI / 180, Q = (x, y) => [p[0] + (x * Math.cos(r) - y * Math.sin(r)) * k, p[1] + (x * Math.sin(r) + y * Math.cos(r)) * k], D = (q, z = true) => 'M' + q.map(e => e.map(f).join(',')).join('L') + (z ? 'Z' : ''), st = (q, w, c = '#3a3c3e', h = '#c8b48a') => C.raw(`<path d="${smooth(q, false, 0.9)}" stroke="${INK}" stroke-width="${f((w + 4) * k)}" fill="none" stroke-linecap="round"/><path d="${smooth(q, false, 0.9)}" stroke="${c}" stroke-width="${f(w * k)}" fill="none" stroke-linecap="round"/><path d="${smooth(q, false, 0.9)}" stroke="${h}" stroke-width="${f(w * 0.3 * k)}" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  const c = Q(0, 84); halo(C, c, glow * k, 0.8, col); halo(C, c, glow * 0.45 * k, 0.9, '#ffe09a');
  for (const y of [6, 18]) C.raw(`<ellipse cx="${f(Q(0, y)[0])}" cy="${f(Q(0, y)[1])}" rx="${f((y === 6 ? 6 : 3) * k)}" ry="${f(8 * k)}" transform="rotate(${a} ${Q(0, y).map(f)})" fill="none" stroke="${INK}" stroke-width="${f(6.5 * k)}"/><ellipse cx="${f(Q(0, y)[0])}" cy="${f(Q(0, y)[1])}" rx="${f((y === 6 ? 6 : 3) * k)}" ry="${f(8 * k)}" transform="rotate(${a} ${Q(0, y).map(f)})" fill="none" stroke="#a89878" stroke-width="${f(3 * k)}"/>`);
  // back bars, glass, flame
  for (const x of [-12, 12]) st([Q(x * 0.7, 48), Q(x, 84), Q(x * 0.7, 120)], 3, '#2a2420', '#8a6a3a'); const g = 'lg' + C.id_(); C.def(`<radialGradient id="${g}"><stop offset="0" stop-color="#fff6cc"/><stop offset="0.45" stop-color="#ffc860"/><stop offset="1" stop-color="#d87a1e" stop-opacity="0.55"/></radialGradient>`); C.raw(`<path d="${smooth([Q(-22, 50), Q(-33, 84), Q(-24, 118), Q(24, 118), Q(33, 84), Q(22, 50)], true, 0.8)}" fill="url(#${g})"/>`);
  flames(C, [{ b: Q(0, 114), a: -90 + a * 1.5, L: 78 * k, w: 38 * k, s: 6, ph: 2 }], { glow: 0.7 });
  for (const x of [-34, -12, 12, 34]) st([Q(x * 0.62, 48), Q(x, 84), Q(x * 0.68, 120)], 4.6); st([Q(-36, 84), Q(0, 90), Q(36, 84)], 4);
  C.cel(D([Q(-27, 116), Q(27, 116), Q(31, 124), Q(26, 134), Q(-26, 134), Q(-31, 124)]), '#4a4640', { w: 3, tone: 0.2, hatch: 0 }); C.cel(smooth([Q(-31, 52), Q(-25, 44), Q(-9, 36), Q(-7, 24), Q(7, 24), Q(9, 36), Q(25, 44), Q(31, 52)], true, 0.5), '#57524a', { w: 3, tone: 0.2, hatch: 0 }); C.raw(`<path d="${D([Q(-29, 51), Q(29, 51)], false)}" stroke="#ffd88a" stroke-width="${f(3 * k)}"/><path d="${D([Q(-26, 118), Q(26, 118)], false)}" stroke="#ffd88a" stroke-width="${f(3 * k)}"/>`);
  return { c }; }
// a round shield, w and h its half sizes on the card (w < h: turned from us), a: its lean; back: we see the boards' back
function roundShield(C, c, w, h, a = 0, { t = 14, back = false, lit = '#ffd9a0', wood = '#5e4430', side = 1, boss = true, seed = 3 } = {}) { const r0 = rng11(seed), al = a * Math.PI / 180, Q = (x, y) => [c[0] + x * w * Math.cos(al) - y * h * Math.sin(al), c[1] + x * w * Math.sin(al) + y * h * Math.cos(al)], el = (k, dx = 0) => smooth(Array.from({ length: 28 }, (_, i) => { const q = Q(Math.cos(i / 14 * Math.PI) * k, Math.sin(i / 14 * Math.PI) * k); return [q[0] + dx, q[1]]; }), true, 1), id = 'rs' + C.id_(), mix = require('../dyn_kit').mix;
  C.raw(`<path d="${el(1, t * side)}" fill="#24282c" stroke="${INK}" stroke-width="5"/><path d="${el(1, t * side * 0.5)}" fill="#6a737a"/>`); C.def(`<clipPath id="${id}"><path d="${el(1)}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${mix(wood, lit, back ? 0.2 : 0.35)}"/><stop offset="0.5" stop-color="${wood}"/><stop offset="1" stop-color="${mix(wood, '#0c0604', 0.65)}"/></linearGradient>`);
  C.raw(`<path d="${el(1)}" fill="url(#${id}g)" stroke="${INK}" stroke-width="5"/><g clip-path="url(#${id})">`); for (let i = -3; i <= 3; i++) { const x = (i + 0.5) * 0.29; C.raw(`<path d="M${Q(x, -1.1).map(f)}L${Q(x, 1.1).map(f)}" stroke="#150b06" stroke-width="4"/><path d="M${Q(x + 0.03, -1.1).map(f)}L${Q(x + 0.03, 1.1).map(f)}" stroke="${lit}" stroke-width="1.4" opacity="0.35"/>`); for (let j = 0; j < 4; j++) { const x2 = x + 0.05 + r0() * 0.2, y2 = r0() * 1.6 - 1; C.raw(`<path d="M${Q(x2, y2).map(f)}L${Q(x2 + 0.01, y2 + 0.3 + r0() * 0.3).map(f)}" stroke="#1c0f08" stroke-width="1.8" opacity="0.6"/>`); } } C.raw('</g>');
  C.raw(`<path d="${el(0.94)}" fill="none" stroke="${INK}" stroke-width="15"/><path d="${el(0.94)}" fill="none" stroke="#59626a" stroke-width="10"/><path d="${el(0.965)}" fill="none" stroke="${lit}" stroke-width="2" opacity="0.6"/>`); for (let i = 0; i < 12; i++) rivet(C, Q(Math.cos(i / 6 * Math.PI + 0.2) * 0.94, Math.sin(i / 6 * Math.PI + 0.2) * 0.94), 3.4, '#8a949c');
  if (boss && !back) { C.cel(smooth(Array.from({ length: 16 }, (_, i) => Q(Math.cos(i / 8 * Math.PI) * 0.26, Math.sin(i / 8 * Math.PI) * 0.26)), true, 1), '#78828a', { w: 4, tone: 0.25, hatch: 0 }); C.raw(`<path d="M${Q(-0.14, -0.05).map(f)}Q${Q(-0.12, -0.17).map(f)} ${Q(0.04, -0.17).map(f)}" stroke="#fff" stroke-width="3" fill="none" opacity="0.8"/>`); } return Q; }
Object.assign(module.exports, { crypt, cageLantern, roundShield });
// snowfield: a dusk or night sky over a line of pines and a rolling field of snow, blue in the hollows, bright on the crests
function snowfield(C, { gy = 418, seed = 4, moon = [860, 120], top = '#152444', low = '#6484b4', snow = '#c4d6ec', shade = '#5a78a4', dark = '#24385c', pines = 26, glow = '#d8e6f4' } = {}) { const r = rng11(seed), id = 'sn' + C.id_(); nightSky(C, { moon, mr: 46, top, low, hor: gy, glow, seed, clouds: 8, stars: 26 });
  const pine = (x, y, h, col, cap) => { const w = h * 0.3, L = [], Rr = [], n = 6; let c = ''; for (let i = 0; i <= n; i++) { const t = i / n, ww = w * (0.12 + 0.88 * t) * (0.85 + r() * 0.3), yy = y - h * (1 - t); L.push([x - ww * 0.45, yy - h * 0.03], [x - ww, yy + h * 0.06]); Rr.unshift([x + ww, yy + h * 0.06], [x + ww * 0.45, yy - h * 0.03]); if (i) c += `M${f(x - ww * 0.96)},${f(yy + h * 0.05)}Q${f(x - ww * 0.5)},${f(yy - h * 0.01)} ${f(x - ww * 0.2)},${f(yy - h * 0.045)}`; } C.raw(`<path d="M${[[x, y - h * 1.08], ...Rr.slice().reverse(), ...L.slice().reverse()].map(p => p.map(f).join(',')).join('L')}Z" fill="${col}"/>${cap ? `<path d="${c}" stroke="${cap}" stroke-width="${f(h * 0.028)}" fill="none" stroke-linecap="round" opacity="0.55"/>` : ''}`); };
  for (let i = 0; i < pines; i++) pine(i * 1140 / pines + r() * 26, gy + 6, 60 + r() * 54, '#2f3b4e', null); C.raw(`<rect x="-10" y="${gy - 70}" width="1140" height="90" fill="${low}" opacity="0.35" filter="url(#soft2)"/>`);
  for (let i = 0; i < pines * 0.5; i++) { const x = r() * 1140; if (x > 380 && x < 800 && r() < 0.7) continue; pine(x, gy + 14, 100 + r() * 90, '#171e2a', '#a9bacb'); }
  C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${snow}"/><stop offset="0.45" stop-color="${shade}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`);
  const edge = [[-20, gy + 10], [120, gy + 2], [300, gy + 14], [520, gy + 4], [760, gy + 15], [960, gy + 3], [1140, gy + 12]]; C.raw(`<path d="${smooth([...edge, [1140, 640], [-20, 640]], true, 0.5)}" fill="url(#${id})"/><path d="${smooth(edge, false, 0.8)}" stroke="#e8f0f8" stroke-width="3" fill="none" opacity="0.6"/>`);
  for (let i = 0; i < 9; i++) { const y = gy + 26 + i * 19 + r() * 10, x = r() * 1000, w = 140 + r() * 240; C.raw(`<path d="${smooth([[x, y], [x + w * 0.4, y - 9], [x + w, y + 2], [x + w * 0.5, y + 5]], true, 0.9)}" fill="${i % 2 ? '#dfe9f2' : '#39455a'}" opacity="${i % 2 ? 0.28 : 0.3}" filter="url(#soft)"/>`); }
  for (let i = 0; i < 80; i++) C.raw(`<circle cx="${f(r() * 1120)}" cy="${f(gy + 14 + r() * (598 - gy))}" r="${f(0.8 + r())}" fill="#f4faff" opacity="${f(0.25 + r() * 0.5)}"/>`); }
// boot prints pressed into snow along pts (one per point, alternating sides), toe: 1 points right, -1 left
function footprints(C, pts, { k = 1, toe = 1, gap = 11, per = 2, dark = '#27324a', lit = '#eef5fb' } = {}) { const c = curve(pts, Math.round(pts.length * per)), n = c.length; c.forEach((p, i) => { const s = i % 2 ? 1 : -1, z = k * (0.8 + (p[1] - 480) / 330), x = p[0], y = p[1] + s * gap * z * 0.8, X = (a, b) => [x + a * toe * z, y + b * z], sole = smooth([X(2, -7), X(17, -7.5), X(25, -2), X(23, 5), X(10, 7), X(0, 5)], true, 0.9), heel = smooth([X(-17, -5.5), X(-6, -5.5), X(-5, 4.5), X(-16, 4.5), X(-20, 0)], true, 0.8); C.raw(`<path d="${sole}${heel}" fill="${lit}" opacity="0.6" transform="translate(${1.5 * toe},${f(3 * z)})"/><path d="${sole}${heel}" fill="${dark}" opacity="0.88"/><path d="M${X(1, -6).map(f)}Q${X(10, -9).map(f)} ${X(24, -3).map(f)}" stroke="#0e1524" stroke-width="${f(2.4 * z)}" fill="none" opacity="0.8"/>`); }); }
function snowFall(C, n = 90, seed = 7) { const r = rng11(seed); for (let i = 0; i < n; i++) { const z = r(); C.raw(`<circle cx="${f(r() * 1120)}" cy="${f(r() * 612)}" r="${f(1 + z * z * 3.2)}" fill="#eef4fa" opacity="${f(0.3 + r() * 0.5)}"/>`); } }
Object.assign(module.exports, { snowfield, footprints, snowFall });
// sunHills: a low sun behind bare folded hills; a rise at the right (top about [884, 330]) dark against it
function sunHills(C, { sun = [884, 218], sr = 128, seed = 6, top = '#3a2430', mid = '#a8502e', low = '#f0a050', hills = ['#8a4a34', '#5e3228', '#371f1c'], rise = [[400, 600], [540, 502], [670, 424], [780, 358], [850, 328], [930, 324], [1010, 344], [1140, 392]] } = {}) { const r = rng11(seed), id = 'su' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.34" stop-color="${mid}"/><stop offset="0.62" stop-color="${low}"/><stop offset="1" stop-color="${low}"/></linearGradient><radialGradient id="${id}s"><stop offset="0" stop-color="#fff6d0"/><stop offset="0.7" stop-color="#ffdf90"/><stop offset="1" stop-color="#ffb650"/></radialGradient>`);
  C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`); halo(C, sun, sr * 3.6, 0.8, '#ffc060'); C.raw(`<circle cx="${sun[0]}" cy="${sun[1]}" r="${sr}" fill="url(#${id}s)"/>`);
  for (let i = 0; i < 11; i++) { const x = r() * 1120, y = 40 + r() * 230, w = 130 + r() * 230, h = 5 + r() * 9; C.raw(`<path d="${smooth([[x - w, y], [x - w * 0.3, y - h], [x + w * 0.4, y - h * 0.6], [x + w, y + 2], [x + w * 0.2, y + h * 0.7], [x - w * 0.5, y + h * 0.6]], true, 0.9)}" fill="${r() < 0.5 ? '#5a2c30' : '#ffc88a'}" opacity="${f(0.3 + r() * 0.3)}" filter="url(#soft)"/>`); }
  const ridge = (y, amp, col, k) => { const p = []; for (let x = -40; x <= 1180; x += 95) p.push([x, y + Math.sin(x * 0.007 * k + k * 2) * amp + (r() - 0.5) * amp * 0.5]); const d = smooth(p, false, 0.9); C.raw(`<path d="${d}L1180,640L-40,640Z" fill="${col}"/><path d="${d}" stroke="#ffcf90" stroke-width="2" fill="none" opacity="0.35"/>`); };
  ridge(366, 16, hills[0], 1.3); C.raw(`<rect x="-10" y="372" width="1140" height="50" fill="${low}" opacity="0.28" filter="url(#soft2)"/>`); ridge(418, 20, hills[1], 0.9);
  const d = smooth(rise, false, 0.85); C.raw(`<path d="${d}L1140,640L400,640Z" fill="${hills[2]}"/><path d="${d}" stroke="#ffd498" stroke-width="3.4" fill="none" opacity="0.7"/>`); let t = ''; for (let i = 0; i < 46; i++) { const x = 570 + r() * 560, q = curve(rise, 40), e = q.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a), h = 5 + r() * 9; t += `M${f(x)},${f(e[1] + 3)}q${f((r() - 0.5) * 5)},${f(-h * 0.6)} ${f((r() - 0.4) * 8)},${f(-h)}`; } C.raw(`<path d="${t}" stroke="${hills[2]}" stroke-width="2.4" fill="none"/>`); }
// nearSlope: the ground we stand on, falling away from left to right, grass on its edge catching the light behind
function nearSlope(C, { seed = 3, edge = [[-20, 486], [120, 498], [300, 520], [520, 548], [760, 566], [1140, 584]], col = '#1f1412', lit = '#ffb868' } = {}) { const r = rng11(seed), d = smooth(edge, false, 0.9), id = 'nl' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${require('../dyn_kit').mix(col, lit, 0.32)}"/><stop offset="0.5" stop-color="${col}"/><stop offset="1" stop-color="#0c0807"/></linearGradient>`);
  C.raw(`<path d="${d}L1140,640L-20,640Z" fill="url(#${id})"/><path d="${d}" stroke="${lit}" stroke-width="3" fill="none" opacity="0.5"/>`); const q = curve(edge, 80); for (let i = 0; i < 170; i++) { const e = q[Math.floor(r() * 80)], y = e[1] + Math.pow(r(), 1.6) * 100, s = 0.6 + (y - e[1]) / 90, x = e[0] + r() * 14; C.raw(`<path d="M${f(x)},${f(y + 3)}q${f(2 * s)},${f(-8 * s)} ${f((3 + r() * 7) * s)},${f((-12 - r() * 11) * s)}M${f(x + 3)},${f(y + 3)}q${f(-1)},${f(-6 * s)} ${f((r() - 0.7) * 6 * s)},${f((-9 - r() * 8) * s)}" stroke="${r() < 0.5 ? '#0c0706' : lit}" stroke-width="${f(1.2 + s * 0.7)}" fill="none" stroke-linecap="round" opacity="${f(0.35 + r() * 0.35)}"/>`); } }
// arcStreak: one clean flight line along a curve, thin and faint at its start (w0), bright and wide at its end (w1)
function arcStreak(C, pts, w0 = 2, w1 = 12, { col = '#ffe6bc', op = 0.9 } = {}) { const n = pts.length - 1; for (const [k, o, fl] of [[2.6, 0.22, ' filter="url(#soft)"'], [1, op, '']]) { for (let i = 0; i < n; i += 1) { const t = i / n, a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], wa = (w0 + (w1 - w0) * t * t) * k / 2, wb = (w0 + (w1 - w0) * Math.pow((i + 1) / n, 2)) * k / 2, e = 0.6 / l; C.raw(`<path d="M${f(a[0] + m[0] * wa)},${f(a[1] + m[1] * wa)}L${f(b[0] + m[0] * wb + (b[0] - a[0]) * e)},${f(b[1] + m[1] * wb + (b[1] - a[1]) * e)}L${f(b[0] - m[0] * wb + (b[0] - a[0]) * e)},${f(b[1] - m[1] * wb + (b[1] - a[1]) * e)}L${f(a[0] - m[0] * wa)},${f(a[1] - m[1] * wa)}Z" fill="${col}" opacity="${f(o * (0.35 + 0.65 * t))}"${fl}/>`); } } }
Object.assign(module.exports, { sunHills, nearSlope, arcStreak });
// marsh: first light over flooded meadow: pale sky, a far line of willows, mist, still water with the light lying on it
function marsh(C, { seed = 5, sky = ['#5e6c66', '#c6c8a4'], water = ['#aab292', '#3e4c46'], tree = '#56655c', gy = 340 } = {}) { const r = rng11(seed), id = 'ms' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${water[0]}"/><stop offset="1" stop-color="${water[1]}"/></linearGradient>`);
  C.raw(`<rect x="-10" y="-10" width="1140" height="${gy + 20}" fill="url(#${id})"/>`); halo(C, [860, gy - 30], 420, 0.6, '#f6eec0'); for (let i = 0; i < 8; i++) { const x = r() * 1120, y = 30 + r() * 170, w = 160 + r() * 240; C.raw(`<path d="${smooth([[x - w, y], [x - w * 0.3, y - 10], [x + w * 0.4, y - 7], [x + w, y + 2], [x, y + 9]], true, 0.9)}" fill="${r() < 0.5 ? '#e8e6c4' : '#4c5a56'}" opacity="0.3" filter="url(#soft)"/>`); }
  for (const [k, op, h] of [[0, 0.32, 46], [1, 0.62, 66]]) { C.raw(`<g opacity="${op}">`); for (let i = 0; i < 15; i++) { const x = i * 80 + r() * 60 - 20, hh = h * (0.6 + r() * 0.7), w = hh * (0.5 + r() * 0.4); if (k && x > 850 && x < 1070) continue; C.raw(`<path d="${smooth([[x - w, gy - hh * 0.25], [x - w * 0.8, gy - hh * 0.8], [x - w * 0.2, gy - hh * 1.1], [x + w * 0.5, gy - hh], [x + w, gy - hh * 0.4], [x + w * 0.5, gy], [x - w * 0.6, gy]], true, 0.9)}M${f(x - 3)},${gy}v${f(-hh * 0.4)}h6V${gy}Z" fill="${tree}"/>`); } C.raw('</g>'); }
  C.raw(`<rect x="-10" y="${gy}" width="1140" height="300" fill="url(#${id}w)"/><rect x="-10" y="${gy - 26}" width="1140" height="44" fill="#e6e6c6" opacity="0.55" filter="url(#soft2)"/>`);
  for (const [x0, x1, y, h] of [[820, 1140, gy + 6, 12], [380, 640, gy + 22, 7], [-20, 230, gy + 14, 9]]) C.raw(`<path d="${smooth([[x0, y + h], [x0 + (x1 - x0) * 0.2, y], [x0 + (x1 - x0) * 0.7, y - 2], [x1, y + 3], [x1, y + h], [(x0 + x1) / 2, y + h * 1.3]], true, 0.7)}" fill="#434e3c"/>`);
  for (let i = 0; i < 44; i++) { const y = gy + 26 + Math.pow(r(), 1.3) * 200, x = r() * 1120, w = (30 + r() * 90) * (0.5 + (y - gy) / 200); C.raw(`<path d="M${f(x)},${f(y)}q${f(w / 2)},${f(-3)} ${f(w)},0q${f(-w / 2)},4 ${f(-w)},0Z" fill="${r() < 0.6 ? '#eceac8' : '#2c3834'}" opacity="${f(0.25 + r() * 0.3)}"/>`); }
  const reed = (x, y, h) => { let d = ''; for (let i = 0; i < 6; i++) { const a = (r() - 0.5) * 24; d += `M${f(x + i * 4)},${f(y)}q${f(a * 0.2)},${f(-h * 0.6)} ${f(a)},${f(-h * (0.6 + r() * 0.5))}`; } C.raw(`<path d="${d}" stroke="#2c3428" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.85"/>`); }; for (const [x, y, h] of [[700, 420, 60], [742, 408, 44], [1064, 452, 84], [1092, 470, 100], [560, 388, 30], [860, 402, 34]]) reed(x, y, h); for (let i = 0; i < 4; i++) C.raw(`<ellipse cx="${f(200 + i * 260 + r() * 80)}" cy="${f(gy + 16 + r() * 40)}" rx="${f(180 + r() * 120)}" ry="${f(10 + r() * 10)}" fill="#eeedd2" opacity="0.3" filter="url(#soft2)"/>`); }
// bank: the near ground at the left, a shoulder of turf falling to the water at the right
function bank(C, { seed = 3, edge = [[-20, 470], [160, 482], [360, 498], [560, 512], [700, 526], [800, 556], [880, 620]], col = '#2c3226', lit = '#d0d0a0' } = {}) { const r = rng11(seed), d = smooth(edge, false, 0.9), id = 'bk' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${require('../dyn_kit').mix(col, lit, 0.28)}"/><stop offset="0.6" stop-color="${col}"/><stop offset="1" stop-color="#12150f"/></linearGradient>`); C.raw(`<path d="${d}L880,640L-20,640Z" fill="url(#${id})"/>`); grassFront(C, { seed: seed + 4, edge, n: 120, lift: 6, lit, h: 16 }); }
function grassFront(C, { seed = 8, edge = [[-20, 588], [200, 596], [420, 600], [640, 606], [800, 612]], n = 150, lift = 0, lit = '#d0d0a0', dark = '#12160f', h = 34 } = {}) { const r = rng11(seed), q = curve(edge, 90); for (let i = 0; i < n; i++) { const e = q[Math.floor(r() * 90)], x = e[0] + r() * 12, y = e[1] + lift + r() * 12, H = h * (0.5 + r() * 0.8), a = (r() - 0.35) * H * 0.7, w = 1.6 + H * 0.05; C.raw(`<path d="M${f(x - w)},${f(y)}Q${f(x + a * 0.15 - w * 0.5)},${f(y - H * 0.6)} ${f(x + a)},${f(y - H)}Q${f(x + a * 0.3 + w)},${f(y - H * 0.5)} ${f(x + w)},${f(y)}Z" fill="${r() < 0.68 ? dark : lit}" opacity="${f(0.55 + r() * 0.4)}"/>`); } }
// dryStub: the end of a field wall: rough stones laid dry between x0 and x1, its top at y, down to yb, ragged at the ends
function dryStub(C, [x0, x1], y, yb, seed = 5, { col = [128, 128, 112], lit = '#f0eccc' } = {}) { const r = rng11(seed), rgb = v => `rgb(${col.map(z => Math.round(z * v))})`; C.raw(`<ellipse cx="${(x0 + x1) / 2}" cy="${yb}" rx="${(x1 - x0) * 0.62}" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="M${x0 + 8},${y + 22}H${x0 + (x1 - x0) * 0.57}V${y + 56}H${x0 + (x1 - x0) * 0.7}V${y + 104}H${x1 - 34}V${yb}H${x0 - 12}Z" fill="#0e100c"/>`);
  // laid from the ground up in rough courses; each course's top wanders and the wall steps down toward x1 where it has fallen
  const topAt = x => { const t = (x - x0) / (x1 - x0); return y + (t < 0.6 ? 0 : t < 0.78 ? 34 : 74) + (t < 0 ? 20 : 0); }, rows = []; { let yy = y; while (yy < yb) { const h = 30 + r() * 15; rows.push([yy, h]); yy += h; } }
  rows.reverse().forEach(([yy, h], q) => { const sp = (rows.length - q) < 2 ? 0 : 8 + (rows.length - q) * 4; let x = x0 - sp - r() * 10; while (x < x1 + sp - 16) { const w = Math.min(x1 + sp - x, 34 + r() * r() * 74 + 10), cx = x + w / 2; if (yy + h * 0.4 < topAt(cx)) { x += w; continue; } const v = 0.6 + r() * 0.42, j = k => (r() - 0.5) * k, p = [[x + 4, yy + 6 + j(9)], [x + w * (0.3 + r() * 0.2), yy + j(9)], [x + w - 5, yy + 5 + j(9)], [x + w + 1, yy + h * 0.55], [x + w - 7, yy + h + j(5)], [x + w * 0.45, yy + h + 2 + j(5)], [x + 6, yy + h + j(5)], [x, yy + h * 0.5]]; C.cel(smooth(p, true, 0.45), rgb(v), { w: 3, tone: 0.3, hatch: 0.16, rough: true }); C.raw(`<path d="${smooth(p.slice(0, 3), false, 0.5)}" stroke="${lit}" stroke-width="2.4" fill="none" opacity="${f(0.35 + r() * 0.4)}"/>`); if (r() < 0.45) C.raw(`<path d="M${f(x + w * 0.2)},${f(yy + 5)}q${f(w * 0.25)},${f(7 + r() * 8)} ${f(w * 0.55)},1q${f(-w * 0.25)},-7 ${f(-w * 0.55)},-1Z" fill="#5c6a38" opacity="0.85"/>`); x += w; } });
  for (const [dx, w, h] of [[-10, 46, 26], [40, 34, 20]]) { const a = x1 + dx, b = yb - 14; C.cel(smooth([[a, b], [a + w * 0.2, b - h], [a + w * 0.7, b - h * 0.9], [a + w, b - 4], [a + w * 0.6, b + 8]], true, 0.5), rgb(0.8), { w: 3, tone: 0.3, hatch: 0.16, rough: true }); } }
Object.assign(module.exports, { marsh, bank, grassFront, dryStub });
// stubble: a cut field under a hot late sky: far hedge, stooks standing in rows, stubble in lines running away from us
function stubble(C, { seed = 6, gy = 376, sky = ['#5a4a38', '#d8a860'], field = ['#c09048', '#3c2a18'], stooks = [[90, 404, 0.5], [262, 398, 0.42], [560, 400, 0.44], [820, 398, 0.42], [1080, 408, 0.55], [410, 396, 0.36], [700, 394, 0.34]], sun = [560, 330] } = {}) { const r = rng11(seed), id = 'sb' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${field[0]}"/><stop offset="1" stop-color="${field[1]}"/></linearGradient>`);
  C.raw(`<rect x="-10" y="-10" width="1140" height="${gy + 14}" fill="url(#${id})"/>`); halo(C, sun, 460, 0.5, '#ffe0a0'); for (let i = 0; i < 9; i++) { const x = r() * 1120, y = 40 + r() * 220, w = 130 + r() * 200; C.raw(`<path d="${smooth([[x - w, y], [x - w * 0.4, y - 16], [x + w * 0.1, y - 10], [x + w * 0.5, y - 15], [x + w, y + 2], [x, y + 9]], true, 0.9)}" fill="${r() < 0.5 ? '#ffe8b8' : '#4a3a30'}" opacity="0.28" filter="url(#soft)"/>`); }
  const hedge = []; for (let x = -30; x < 1160; x += 34) hedge.push([x, gy - 14 - r() * 22 - (r() < 0.14 ? 34 : 0)]); C.raw(`<path d="${smooth(hedge, false, 0.9)}L1160,${gy + 6}H-30Z" fill="#4a3c26"/><rect x="-10" y="${gy}" width="1140" height="260" fill="url(#${id}f)"/><rect x="-10" y="${gy - 14}" width="1140" height="30" fill="${sky[1]}" opacity="0.45" filter="url(#soft)"/>`);
  let a = '', b = ''; for (let q = -26; q <= 26; q++) { const x0 = sun[0] + q * 26, x1 = sun[0] + q * 118; for (let i = 0; i < 24; i++) { const t = Math.pow(i / 24, 1.7) + r() * 0.02, x = x0 + (x1 - x0) * t, y = gy + 8 + 236 * t, h = 3 + 17 * t; if (x < -10 || x > 1130) continue; const d = `M${f(x)},${f(y)}l${f((r() - 0.5) * 5 * t)},${f(-h)}`; if (r() < 0.5) a += d; else b += d; } } C.raw(`<path d="${a}" stroke="#f0c878" stroke-width="2" fill="none" opacity="0.5"/><path d="${b}" stroke="#2a1a0c" stroke-width="2.4" fill="none" opacity="0.55"/>`);
  for (const [x, y, k] of stooks.slice().sort((p, q) => p[1] - q[1])) stook(C, [x, y], k, seed + x); }
// a stook: six or seven sheaves leant together, tied, heads out
function stook(C, p, k = 1, seed = 3) { const r = rng11(seed); C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${62 * k}" ry="${9 * k}" fill="#000" opacity="0.45" filter="url(#soft)"/>`); for (const [dx, a] of [[-34, 16], [34, -16], [-18, 8], [18, -8], [0, 1]]) { const an = (a + (r() - 0.5) * 4) * Math.PI / 180, Q = (x, y) => [p[0] + (dx + x * Math.cos(an) - y * Math.sin(an)) * k, p[1] + (x * Math.sin(an) + y * Math.cos(an)) * k], v = 0.75 + r() * 0.3, col = `rgb(${[188, 142, 74].map(z => Math.round(z * v))})`; const h = 118 + r() * 14; C.raw(`<path d="${smooth([Q(-20, 0), Q(-13, -40), Q(-9, -74), Q(-22, -h + 6), Q(-10, -h - 10), Q(4, -h - 2), Q(16, -h - 8), Q(22, -h + 10), Q(9, -74), Q(14, -40), Q(21, 0)], true, 0.6)}" fill="${col}" stroke="#2a1a0c" stroke-width="${f(3.4 * k + 0.6)}"/>`); let d = ''; for (let i = 0; i < 7; i++) { const x = -15 + i * 5; d += `M${Q(x, -2).map(f)}Q${Q(x * 0.4, -70).map(f)} ${Q(x * 1.1, -h + 4).map(f)}`; } C.raw(`<path d="${d}" stroke="#4a3014" stroke-width="${f(1.8 * k)}" fill="none" opacity="0.6"/><path d="M${Q(-10, -74).map(f)}Q${Q(0, -69).map(f)} ${Q(10, -74).map(f)}" stroke="#e8c888" stroke-width="${f(5 * k)}" fill="none"/>`); } }
// billHook: a bill caught over a foe's shoulder at p; hu: the way its haft runs back to the man (unit), haft: its length.
// Blade up behind the hood, the hook curling down over the shoulder's front, the haft an ash pole.
function billHook(C, p, hu, { k = 1, haft = 300, up = -1 } = {}) { const n0 = [-hu[1], hu[0]], n = n0[1] * up > 0 ? n0 : [-n0[0], -n0[1]], q = (a, b) => [p[0] + hu[0] * a * k + n[0] * b * k, p[1] + hu[1] * a * k + n[1] * b * k], D = pts => 'M' + pts.map(e => e.map(f).join(',')).join('L');
  fbar(C, [q(haft / k, 24), q(haft * 0.4 / k, 24), q(26, 24)], [10 * k, 10 * k, 10 * k], { pal: PAL.wood, t: 3, grain: 4, seed: 5 });
  // one plate: socket, blade rising, top spike, hook turned down
  const pl = smooth([q(30, 15), q(4, 14), q(-20, 16), q(-40, 8), q(-50, -10), q(-46, -34), q(-34, -50), q(-60, -40), q(-72, -12), q(-64, 18), q(-44, 36), q(-92, 44), q(-40, 48), q(-24, 58), q(-20, 84), q(-4, 104), q(10, 80), q(14, 50), q(30, 34)], true, 0.35), id = 'bl' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(q(0, 100)[0])}" y1="${f(q(0, 100)[1])}" x2="${f(q(-20, -40)[0])}" y2="${f(q(-20, -40)[1])}"><stop offset="0" stop-color="#eef2f4"/><stop offset="0.5" stop-color="#99a2a9"/><stop offset="1" stop-color="#cfd6db"/></linearGradient>`);
  C.raw(`<path d="${pl}" fill="url(#${id})" stroke="${INK}" stroke-width="${f(4.4 * k + 0.6)}" stroke-linejoin="round"/><path d="${smooth([q(-24, 60), q(-19, 84), q(-5, 101)], false, 0.8)}" stroke="#fff" stroke-width="2.4" fill="none"/><path d="${smooth([q(-46, 34), q(-62, 18), q(-69, -11), q(-59, -37)], false, 0.8)}" stroke="#fff" stroke-width="2.2" fill="none" opacity="0.85"/>`);
  fbar(C, [q(52, 24), q(18, 24)], 15 * k, { pal: PAL.iron, t: 3 }); rivet(C, q(44, 24), 2.6 * k); rivet(C, q(27, 24), 2.6 * k); return { q }; }
Object.assign(module.exports, { stubble, stook, billHook });
// loft: a plank-walled tower room in cold winter daylight from one small barred window; beams, a brace. win: [x0, y0, x1, y1]
function loft(C, { win = [96, 60, 176, 250], seed = 4, wood = [104, 96, 88], day = '#dfe8ee' } = {}) { const r = rng11(seed), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z', c = [(win[0] + win[2]) / 2, (win[1] + win[3]) / 2]; C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0e0f11"/>');
  for (let y = -14, q = 0; y < 640; q++) { const h = 50 + r() * 16; let x = -30 - r() * 200; while (x < 1130) { const w = 300 + r() * 260, n = Math.max(0, 1 - Math.hypot(x + w / 2 - c[0], (y + h / 2 - c[1]) * 1.2) / 900), v = (0.3 + 0.75 * n) * (0.86 + r() * 0.22); C.cel(D([[x + 1, y + 1], [x + w - 2, y + 1], [x + w - 2, y + h - 2], [x + 1, y + h - 2]]), `rgb(${wood.map(z => Math.round(z * v))})`, { w: 3, tone: 0.16, hatch: 0.08, rough: false }); let g2 = ''; for (let i = 0; i < 6; i++) { const yy = y + 6 + r() * (h - 12), a = x + r() * w * 0.7; g2 += `M${f(a)},${f(yy)}q${f(40 + r() * 50)},${f((r() - 0.5) * 7)} ${f(90 + r() * 120)},${f((r() - 0.5) * 5)}`; } C.raw(`<path d="${g2}" stroke="#0c0b0a" stroke-width="1.6" fill="none" opacity="0.5"/>`); for (const e of [10, w - 12]) C.raw(`<circle cx="${f(x + e)}" cy="${f(y + h * 0.3)}" r="2.6" fill="#0a0a0a"/><circle cx="${f(x + e)}" cy="${f(y + h * 0.72)}" r="2.6" fill="#0a0a0a"/>`); x += w; } y += h; }
  halo(C, c, 520, 0.55, day); const [x0, y0, x1, y1] = win, id = 'lw' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b8c8d4"/></linearGradient>`);
  C.raw(`<path d="${D([[x0 - 16, y0 - 16], [x1 + 16, y0 - 16], [x1 + 16, y1 + 18], [x0 - 16, y1 + 18]])}" fill="#3a3632" stroke="${INK}" stroke-width="5"/><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/><path d="M${x0 - 15},${y1 + 12}H${x1 + 15}" stroke="#eef4f8" stroke-width="5" opacity="0.8"/>`); for (const t of [0.33, 0.67]) fbar(C, [[x0 + (x1 - x0) * t, y0], [x0 + (x1 - x0) * t, y1]], 9, { pal: PAL.iron, t: 3 }); fbar(C, [[x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]], 9, { pal: PAL.iron, t: 3 });
  const sh = 'lh' + C.id_(); C.def(`<linearGradient id="${sh}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x0 + 640}" y2="${y0 + 470}"><stop offset="0" stop-color="${day}" stop-opacity="0.42"/><stop offset="1" stop-color="${day}" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="${D([[x0, y0], [x1, y0], [x1 + 620, 620], [x0 + 300, 620], [x0, y1]])}" fill="url(#${sh})" filter="url(#soft)"/>`);
  for (let i = 0; i < 60; i++) { const t = r(); C.raw(`<circle cx="${f(x0 + t * 640 + r() * 120)}" cy="${f(y0 + 60 + t * 440 + (r() - 0.5) * 120)}" r="${f(0.8 + r() * 1.4)}" fill="${day}" opacity="${f(0.25 + r() * 0.4)}"/>`); }
  fbar(C, [[1046, -20], [1049, 300], [1046, 640]], 62, { pal: { base: '#46403a', dark: '#141210', lite: '#7e766c', edge: '#c8d0d4' }, t: 10, down: [0.9, 0.2], grain: 9, seed: 9 }); fbar(C, [[-20, 18], [1140, 14]], 46, { pal: { base: '#3e3833', dark: '#121010', lite: '#766e64', edge: '#b8c0c4' }, t: 12, grain: 9, seed: 3 }); }
// windlassOn: a windlass hooked on a bow3 (X) at its butt: two cords from a drum to a pair of claws on the string at the nut, the
// drum in an iron frame socketed over the butt, a crank with a turned grip at each end. s: the bow's scale. Draw after X.back().
function windlassOn(C, X, { s = 1, nutAt = 2.2, at = -0.12, turn = 40 } = {}) { const Q = X.P, bar = (pts, w, col, hi) => C.raw(`<path d="M${pts.map(p => p.map(f).join(',')).join('L')}" stroke="${INK}" stroke-width="${f((w + 4) * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${pts.map(p => p.map(f).join(',')).join('L')}" stroke="${col}" stroke-width="${f(w * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${pts.map(p => p.map(f).join(',')).join('L')}" stroke="${hi}" stroke-width="${f(w * 0.28 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" transform="translate(0,${f(-w * 0.2 * s)})"/>`);
  const rope = (a, b, w = 5) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="#241a0e" stroke-width="${f((w + 3) * s)}" stroke-linecap="round"/><path d="M${a.map(f)}L${b.map(f)}" stroke="#d8c498" stroke-width="${f(w * s)}" stroke-linecap="round"/>`); let m = ''; for (let i = 6; i < l - 4; i += 7 * s) m += `M${f(a[0] + u[0] * i - u[1] * w * 0.5 * s)},${f(a[1] + u[1] * i + u[0] * w * 0.5 * s)}l${f((u[1] * w + u[0] * 3) * s)},${f((-u[0] * w + u[1] * 3) * s)}`; C.raw(`<path d="${m}" stroke="#6a5430" stroke-width="${f(1.2 * s)}"/>`); };
  C.raw('<g filter="url(#fig)">'); const e = turn * Math.PI / 180, crank = sd => { const o = Q(at, 10, sd * 34), h = [Q(at - 0.62 * Math.cos(e) * sd, 10 + 52 * Math.sin(e) * sd, sd * 36)][0], g2 = Q(at - 0.62 * Math.cos(e) * sd, 10 + 52 * Math.sin(e) * sd, sd * 74); bar([Q(at, 10, sd * 22), o, h], 8, '#6a737a', '#e4eaee'); bar([h, g2], 7, '#565d64', '#d8e0e6'); const m = [(h[0] * 0.7 + g2[0] * 0.3), (h[1] * 0.7 + g2[1] * 0.3)]; bar([m, g2], 15, '#8a5c36', '#e8c090'); };
  crank(-1);
  // frame: a socket over the butt, two cheeks holding the drum
  for (const l of [-20, 20]) bar([Q(at + 0.36, 8, l * 0.8), Q(at, 10, l)], 9, '#59626a', '#dfe6ea');
  const D0 = Array.from({ length: 9 }, (_, i) => -17 + i * 4.25); for (const l of D0) { const a = Q(at, 22, l), b = Q(at, -4, l); C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="#241a0e" stroke-width="${f(6.4 * s)}" stroke-linecap="round"/><path d="M${a.map(f)}L${b.map(f)}" stroke="#cdb888" stroke-width="${f(3.6 * s)}" stroke-linecap="round"/>`); }
  // cords and claws
  for (const l of [-9, 9]) { const h = Q(nutAt - 0.24, 24, l), n = Q(nutAt + 0.1, 25, l * 1.05); rope(Q(at + 0.06, 23, l), h, 4.6); bar([h, n, Q(nutAt + 0.12, 15, l * 1.05)], 6.5, '#7d868e', '#f0f4f6'); } bar([Q(nutAt - 0.24, 24, -13), Q(nutAt - 0.24, 24, 13)], 7, '#59626a', '#dfe6ea');
  crank(1); C.raw('</g>'); }
Object.assign(module.exports, { loft, windlassOn });
// palisade: a fighting platform behind sharpened stakes at blue dusk; stakes from a walkway up, a lashed rail, far hills, one star
function palisade(C, { seed = 5, fy = 486, top = 196, moon = null, sky = ['#16264a', '#6a82b4'], stake = [78, 82, 98], lit = '#c8d4e8', gap = [-10, 0] } = {}) { const r = rng11(seed); nightSky(C, { moon, top: sky[0], low: sky[1], hor: 420, seed, glow: lit, clouds: 9, stars: 30, roofs: [[[-10, 420], [-10, 330], [180, 300], [380, 340], [620, 290], [860, 332], [1130, 296], [1130, 440]]], tone: ['#39405a'] }); halo(C, [300, 380], 480, 0.45, '#b8b0b8');
  for (let x = -26; x < 1140;) { const w = 40 + r() * 12, t = top + r() * 26, v = 0.75 + r() * 0.35, c = k => `rgb(${stake.map(z => Math.round(z * v * k))})`, id = 'pk' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c(1.25)}"/><stop offset="0.35" stop-color="${c(0.8)}"/><stop offset="1" stop-color="${c(0.3)}"/></linearGradient>`);
    C.raw(`<path d="M${f(x)},${fy + 10}L${f(x + 1)},${f(t + 40)}L${f(x + w * 0.46)},${f(t)}L${f(x + w - 1)},${f(t + 44)}L${f(x + w)},${fy + 10}Z" fill="url(#${id})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${f(x + 3)},${f(t + 40)}L${f(x + w * 0.46)},${f(t + 3)}" stroke="${lit}" stroke-width="2.4" opacity="0.7"/><path d="M${f(x + w * 0.46)},${f(t + 4)}L${f(x + w * 0.6)},${f(t + 46)}" stroke="${INK}" stroke-width="2" opacity="0.6"/>`); let d = ''; for (let i = 0; i < 4; i++) { const a = x + 7 + r() * (w - 14), y = t + 60 + r() * 150; d += `M${f(a)},${f(y)}q${f((r() - 0.5) * 7)},30 ${f((r() - 0.5) * 5)},${f(50 + r() * 50)}`; } C.raw(`<path d="${d}" stroke="#0c0c12" stroke-width="2" fill="none" opacity="0.55"/>`); x += w - 1; }
  fbar(C, [[-20, top + 128], [1140, top + 124]], 22, { pal: { base: '#4a4648', dark: '#141318', lite: '#7c7880', edge: lit }, t: 7, grain: 9, seed: 4 });
  const id = 'pw' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a34"/><stop offset="0.3" stop-color="#565560"/><stop offset="1" stop-color="#17171d"/></linearGradient>`); C.raw(`<rect x="-10" y="${fy}" width="1140" height="160" fill="url(#${id})"/>`); let j = ''; for (let q = -14; q <= 14; q++) j += `M${560 + q * 74},${fy}L${560 + q * 132},620`; C.raw(`<path d="${j}" stroke="#0a0a0e" stroke-width="3.4" opacity="0.75"/><rect x="-10" y="${fy - 16}" width="1140" height="36" fill="#050508" opacity="0.7" filter="url(#soft)"/>`); }
Object.assign(module.exports, { palisade });
// bench: a workbench top seen straight down, planks running across, knife scars, old burns; the light at L
function bench(C, { L = [250, 120], seed = 4, wood = [150, 104, 64], R = 980 } = {}) { const r = rng11(seed); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#140c07"/>'); const id = 'bn' + C.id_();
  for (let y = -20, q = 0; y < 630; q++) { const h = 96 + r() * 34, v = 0.62 + r() * 0.2, c = k => `rgb(${wood.map(z => Math.round(z * v * k))})`; C.def(`<linearGradient id="${id}${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c(1.08)}"/><stop offset="0.9" stop-color="${c(0.84)}"/><stop offset="1" stop-color="${c(0.4)}"/></linearGradient>`); C.raw(`<rect x="-10" y="${f(y)}" width="1140" height="${f(h - 4)}" fill="url(#${id}${q})"/>`); let d = '', e = ''; for (let i = 0; i < 9; i++) { let x = -20, yy = y + 6 + (h - 16) * (i + r() * 0.8) / 9; d += `M${f(x)},${f(yy)}`; while (x < 1130) { const st = 90 + r() * 110; d += `q${f(st / 2)},${f((r() - 0.5) * 9)} ${f(st)},${f((r() - 0.5) * 3)}`; x += st; } } for (let i = 0; i < 2; i++) { const kx = r() * 1120, ky = y + h * (0.3 + r() * 0.4); for (const g2 of [18, 12, 6]) e += `M${f(kx - g2 * 1.8)},${f(ky)}a${f(g2 * 1.8)},${f(g2 * 0.62)} 0 1 0 ${f(g2 * 3.6)},0a${f(g2 * 1.8)},${f(g2 * 0.62)} 0 1 0 ${f(-g2 * 3.6)},0`; } C.raw(`<path d="${d}${e}" stroke="#1c0f07" stroke-width="1.8" fill="none" opacity="0.42"/><path d="M-10,${f(y + 1)}H1130" stroke="#ffdca0" stroke-width="2" opacity="0.22"/>`); y += h; }
  for (let i = 0; i < 16; i++) { const x = r() * 1120, y = r() * 612, l = 30 + r() * 90, a = (r() - 0.5) * 1.6; C.raw(`<path d="M${f(x)},${f(y)}l${f(l * Math.cos(a))},${f(l * Math.sin(a))}" stroke="#120904" stroke-width="${f(2 + r() * 1.6)}" opacity="0.6"/><path d="M${f(x)},${f(y + 2.4)}l${f(l * Math.cos(a))},${f(l * Math.sin(a))}" stroke="#e8b880" stroke-width="1.2" opacity="0.35"/>`); }
  C.def(`<radialGradient id="${id}v" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="${R}"><stop offset="0" stop-color="#ffb860" stop-opacity="0.34"/><stop offset="0.35" stop-color="#6a3a18" stop-opacity="0.08"/><stop offset="1" stop-color="#050302" stop-opacity="0.86"/></radialGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id}v)"/>`); }
// candle: a stub seen from above and a little to the side, on an iron pan, its flame up toward us
function candle(C, p, k = 1) { const e = (rx, ry, dy, fill, w = 4) => C.raw(`<ellipse cx="${p[0]}" cy="${f(p[1] + dy * k)}" rx="${f(rx * k)}" ry="${f(ry * k)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`); C.raw(`<ellipse cx="${p[0] + 12}" cy="${p[1] + 22}" rx="${82 * k}" ry="${60 * k}" fill="#000" opacity="0.55" filter="url(#soft)"/>`); e(74, 56, 6, '#34373a'); e(62, 45, 4, '#4c5054', 2.5); C.raw(`<path d="${smooth([[p[0] - 40 * k, p[1] + 8 * k], [p[0] - 26 * k, p[1] - 20 * k], [p[0] + 24 * k, p[1] - 22 * k], [p[0] + 42 * k, p[1] + 4 * k], [p[0] + 30 * k, p[1] + 28 * k], [p[0] - 6 * k, p[1] + 34 * k]], true, 0.9)}" fill="#d8c08c" stroke="${INK}" stroke-width="3"/>`); C.raw(`<path d="M${p[0] - 24 * k},${p[1] - 26 * k}V${p[1] + 6 * k}Q${p[0]},${p[1] + 22 * k} ${p[0] + 24 * k},${p[1] + 6 * k}V${p[1] - 26 * k}Z" fill="#e8d4a0" stroke="${INK}" stroke-width="4"/>`); e(24, 15, -26, '#fff0c0'); e(12, 7, -25, '#ffdc80', 1.5); halo(C, [p[0], p[1] - 60 * k], 230 * k, 0.9, '#ffb050'); flames(C, [{ b: [p[0], p[1] - 24 * k], a: -90, L: 92 * k, w: 42 * k, s: 6, ph: 2 }], { glow: 0.9, cols: ['#b8601c', '#f09a34', '#ffd070', '#ffe9a0'] }); }
Object.assign(module.exports, { bench, candle });
// barnDoor: the tall open door of a barn (draw after barn()): white day outside, its leaf swung back, light thrown over a straw floor
function barnDoor(C, { x0 = 836, x1 = 1040, y0 = 112, fy = 440, day = '#fff6dc', seed = 4 } = {}) { const r = rng11(seed), id = 'bd' + C.id_(), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z', cx = (x0 + x1) / 2; C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0e2b8"/><stop offset="0.6" stop-color="#fffbe8"/><stop offset="1" stop-color="#e8d49a"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a3c"/><stop offset="0.5" stop-color="#4a3420"/><stop offset="1" stop-color="#1a110a"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day}" stop-opacity="0.85"/><stop offset="1" stop-color="${day}" stop-opacity="0"/></linearGradient>`);
  C.raw(`<rect x="-10" y="${fy}" width="1140" height="190" fill="url(#${id}f)"/><rect x="-10" y="${fy - 16}" width="1140" height="34" fill="#0c0805" opacity="0.6" filter="url(#soft)"/>`); halo(C, [cx, (y0 + fy) / 2], 460, 0.85, '#fff0c0'); C.raw(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${fy - y0 + 2}" fill="url(#${id})" stroke="${INK}" stroke-width="5"/><path d="${smooth([[x0 + 3, fy - 52], [x0 + 50, fy - 66], [x0 + 110, fy - 56], [x1 - 3, fy - 70], [x1 - 3, fy], [x0 + 3, fy]], true, 0.5)}" fill="#c0a868" opacity="0.65"/>`);
  C.raw(`<path d="${D([[x0, fy], [x1, fy], [x1 - 190, 620], [x0 - 470, 620]])}" fill="url(#${id}s)" filter="url(#soft)"/>`); const pal = { base: '#54432f', dark: '#1a130d', lite: '#8a7254', edge: '#ffe8b4' }; fbar(C, [[x0 - 14, y0 - 20], [x0 - 12, fy + 6]], 30, { pal, t: 8, down: [0.9, 0.2], grain: 6, seed: 3 }); fbar(C, [[x1 + 14, y0 - 20], [x1 + 12, fy + 6]], 30, { pal, t: 8, down: [0.9, 0.2], grain: 6, seed: 5 }); fbar(C, [[x0 - 40, y0 - 14], [x1 + 40, y0 - 14]], 32, { pal, t: 9, grain: 6, seed: 8 });
  for (let i = 0; i < 190; i++) { const y = fy + 8 + Math.pow(r(), 0.8) * 160, k = 0.4 + (y - fy) / 110, x = r() * 1130, a = (r() - 0.5) * 1.1, l = (10 + r() * 20) * k; C.raw(`<path d="M${f(x)},${f(y)}q${f(l * 0.5)},${f(a * l - 3)} ${f(l)},${f(a * l * 0.7)}" stroke="${r() < 0.6 ? '#d8b468' : '#2a1a0c'}" stroke-width="${f(1 + k)}" fill="none" stroke-linecap="round" opacity="${f(0.35 + r() * 0.5)}"/>`); } }
// burstBolt: a bolt coming out at us in perspective: from a (where it leaves the body, half width w0) to b (its head's root, w1),
// the head from b to its point c, W its half width: a square forged head, two faces lit differently, wet with blood
function burstBolt(C, a, b, c, { w0 = 14, w1 = 25, W = 60, blood = true } = {}) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n0 = [-u[1], u[0]], n = n0[1] > 0 ? [-n0[0], -n0[1]] : n0, S = (t, o) => [a[0] + (b[0] - a[0]) * t + n[0] * o * (w0 + (w1 - w0) * t), a[1] + (b[1] - a[1]) * t + n[1] * o * (w0 + (w1 - w0) * t)], H = Math.hypot(c[0] - b[0], c[1] - b[1]), Q = (t, o) => [b[0] + u[0] * H * t + n[0] * o, b[1] + u[1] * H * t + n[1] * o], D = (q, z = true) => 'M' + q.map(p => p.map(f).join(',')).join('L') + (z ? 'Z' : ''), id = 'bb' + C.id_();
  const lg = (k, p, q, st) => C.def(`<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}">${st.map(e => `<stop offset="${e[0]}" stop-color="${e[1]}"/>`).join('')}</linearGradient>`);
  lg('w', S(0.6, 1), S(0.6, -1), [[0, '#d8a868'], [0.3, '#c08a50'], [0.7, '#6a4426'], [1, '#2a180c']]); C.raw('<g filter="url(#fig)">'); C.raw(`<path d="${D([S(0, 1), S(1, 1), S(1, -1), S(0, -1)])}" fill="url(#${id}w)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${D([S(0.02, 0.72), S(0.98, 0.72)], false)}" stroke="#ffe2b0" stroke-width="3" opacity="0.75"/>`); let g2 = ''; for (const o of [0.35, 0.05, -0.3, -0.6]) g2 += `M${S(0.05, o).map(f)}L${S(0.95, o + 0.05).map(f)}`; C.raw(`<path d="${g2}" stroke="#241208" stroke-width="1.8" opacity="0.55"/>`);
  if (blood) { const up = [], dn = []; const r = rng11(8); for (let i = 0; i <= 12; i++) { const t = i / 12 * 0.86; up.push(S(t, 0.35 - 0.95 * t + 0.4 * Math.sin(i * 1.9) * r())); dn.unshift(S(t, -1)); } C.raw(`<path d="${smooth([...up, ...dn], true, 0.5)}" fill="#9a160e" opacity="0.86"/><path d="${D([S(0.06, 0.12), S(0.5, 0.05)], false)}" stroke="#ff9a84" stroke-width="3" opacity="0.7" stroke-linecap="round"/><path d="${D([S(0.6, -0.2), S(0.78, -0.24)], false)}" stroke="#ff9a84" stroke-width="3" opacity="0.6" stroke-linecap="round"/>`); for (const [t, L] of [[0.25, 34], [0.46, 58], [0.66, 40]]) bleed(C, S(t, -0.9), L, 6, t * 40); }
  // socket collar, then the head: back chamfers, two long faces meeting on a ridge
  lg('k', S(1, 1.2), S(1, -1.2), [[0, '#8a949c'], [0.35, '#b8c0c6'], [1, '#1c2024']]); C.raw(`<path d="${D([S(0.9, 1.06), Q(0.18, w1 * 1.35), Q(0.18, -w1 * 1.35), S(0.9, -1.06)])}" fill="url(#${id}k)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`);
  const top = Q(0.3, W), bot = Q(0.3, -W), mid = Q(0.26, -W * 0.18), bk1 = Q(0.02, w1 * 1.1), bk2 = Q(0.02, -w1 * 1.1); lg('a', top, c, [[0, '#7a858e'], [0.45, '#dfe6ea'], [1, '#ffffff']]); lg('b', bot, c, [[0, '#20262a'], [0.6, '#59636b'], [1, '#aab4bc']]);
  C.raw(`<path d="${D([bk1, top, c, bot, bk2])}" fill="${INK}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/><path d="${D([bk1, top, mid, bk2])}" fill="#59636b"/><path d="${D([bk2, mid, bot])}" fill="#2a3036"/><path d="${D([top, c, mid])}" fill="url(#${id}a)"/><path d="${D([mid, c, bot])}" fill="url(#${id}b)"/><path d="${D([mid, c], false)}" stroke="#fff" stroke-width="3.6"/><path d="${D([top, c], false)}" stroke="#fff" stroke-width="2.4" opacity="0.85"/>`);
  if (blood) { C.raw(`<path d="${smooth([lerp2(mid, bot, 0.55), lerp2(mid, c, 0.22), lerp2(mid, c, 0.5), lerp2(bot, c, 0.62), lerp2(bot, c, 0.3), bot], true, 0.4)}" fill="#a81a10" opacity="0.88"/>`); bleed(C, lerp2(bot, c, 0.15), 56, 7, 4); bleed(C, lerp2(bot, c, 0.42), 34, 5.5, 9); } C.raw('</g>'); }
// oilFlask: a small pewter flask with a long spout, gripped at p, spout along dir; returns the spout's mouth
function oilFlask(C, p, dir, k = 1) { const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l], n = [-u[1], u[0]], q = (a, b) => [p[0] + (u[0] * a + n[0] * b) * k, p[1] + (u[1] * a + n[1] * b) * k]; C.raw('<g filter="url(#fig)">'); C.cel(smooth([q(-62, -13), q(-54, -27), q(-20, -31), q(12, -25), q(27, -9), q(56, -4), q(56, 4), q(27, 9), q(12, 25), q(-20, 31), q(-54, 27), q(-62, 13)], true, 0.65), '#8f8a7c', { w: 4, tone: 0.35, hatch: 0.1 }); C.raw(`<path d="${smooth([q(-48, -19), q(-20, -22), q(10, -17)], false)}" stroke="#fff4d8" stroke-width="${4 * k}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${q(25, -10).map(f)}L${q(25, 10).map(f)}M${q(52, -6).map(f)}L${q(52, 6).map(f)}" stroke="${INK}" stroke-width="3"/>`); for (const a of [-44, 6]) C.raw(`<path d="M${q(a, -29).map(f)}Q${q(a + 6, 0).map(f)} ${q(a, 29).map(f)}" stroke="#4a463c" stroke-width="${3.4 * k}" fill="none"/>`); C.raw('</g>'); return q(58, 0); }
// fouled: a bolt spoiled: bent shaft, rust scabs, vanes chewed; p its tail, dir, length
function fouled(C, p, dir, L = 200, seed = 3, w = 13) { const r = rng11(seed), n = [-dir[1], dir[0]], q = (t, o) => { const b = Math.sin(t * Math.PI) * 13; return [p[0] + dir[0] * L * t + n[0] * (o + b), p[1] + dir[1] * L * t + n[1] * (o + b)]; }, up = [], dn = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * 0.84; up.push(q(t, -w / 2 - r() * 1.5)); dn.unshift(q(t, w / 2 + r() * 1.5)); } C.raw(`<path d="M${q(0, 12).map(f)}L${q(1, 12).map(f)}" stroke="#000" stroke-width="${w * 1.3}" opacity="0.5" filter="url(#soft)"/>`); C.raw('<g filter="url(#fig)">');
  for (const s of [-1, 1]) { const v = [q(0.02, s * w * 0.4), q(0.0, s * w * 1.5), q(0.07, s * w * (1.5 + r() * 0.3)), q(0.1, s * w * 0.8), q(0.15, s * w * 1.5), q(0.22, s * w * 1.2), q(0.25, s * w * 0.6), q(0.32, s * w * 0.9), q(0.36, s * w * 0.4)]; C.raw(`<path d="M${v.map(e => e.map(f).join(',')).join('L')}Z" fill="#7a6a50" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`); }
  C.cel(smooth([...up, ...dn], true, 0.6), '#5a3c26', { w: 4, tone: 0.3, hatch: 0.15 }); C.cel(smooth([q(0.8, -w * 0.6), q(0.86, -w * 1.15), q(1, 2), q(0.86, w * 1.1), q(0.8, w * 0.6)], true, 0.25), '#8a6248', { w: 4, tone: 0.3, hatch: 0.2 }); for (let i = 0; i < 11; i++) { const c = q(0.2 + r() * 0.74, (r() - 0.5) * w); C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(3 + r() * 6)}" ry="${f(2 + r() * 3)}" fill="${r() < 0.3 ? '#a05a2c' : '#6e3818'}" stroke="#2a1006" stroke-width="1"/>`); } C.raw('</g>'); }
Object.assign(module.exports, { barnDoor, burstBolt, oilFlask, fouled });
// ===================== repairs, third batch, 2026-12-21 =====================
// vesselPose: the Vessel with his arms where a man would have them. His long sleeves are bones of their own (sleeve_n, sleeve_f): unless they
// are turned back by the sum of the turns above them they stand out like loose tubes. t torso, h head, u/f: turns of upper arm and
// forearm, near and far (near forearm +80 folds the hand up before his chest). Defaults: bent, both hands up before him.
const vesselPose = (t = 26, h = 16, { un = -50, fn = 80, uf = -60, ff = -20, ...ex } = {}) => Object.assign({ newRest: true, torso: t, head: h, upperarm_n: un, forearm_n: fn, sleeve_n: -(t + un + fn), upperarm_f: uf, forearm_f: ff, sleeve_f: -(t + uf + ff) }, ex);
// writ: a sheet of parchment held at its top by a fist at grip: w x h, lean degrees; curled foot, joined scrawl (big initials, loops), a red
// seal on ribbons. at: where along the top edge (0..1) the fist has it. Draw the fist over it.
function writ(C, grip, w, h, { lean = 6, at = 0.5, seed = 5, seal = true, rows = 7, bow = 14, tint = ['#f4e4b8', '#dcc490', '#a88c58'] } = {}) { const r = rng11(seed), a = lean * Math.PI / 180, M = (u, v) => { const x = (u - at) * w, y = v * h - 8, b = bow * Math.sin(Math.PI * v) * (1 - 0.4 * u) + Math.sin(u * 5 + v * 3) * 2; return [grip[0] + (x + b) * Math.cos(a) - y * Math.sin(a), grip[1] + (x + b) * Math.sin(a) + y * Math.cos(a)]; }, D = (q, z = true) => 'M' + q.map(p => p.map(f).join(',')).join('L') + (z ? 'Z' : ''), id = 'wr' + C.id_(), e = [], J = k => (r() - 0.5) * k;
  for (let i = 0; i <= 14; i++) e.push(M(i / 14, J(0.018))); for (let i = 1; i <= 16; i++) e.push(M(1 + J(0.016), i / 16)); for (let i = 1; i <= 14; i++) e.push(M(1 - i / 14, 1 + J(0.02))); for (let i = 1; i < 16; i++) e.push(M(J(0.016), 1 - i / 16)); const d = D(e), g0 = M(0, 0.2), g1 = M(1, 0.9);
  C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="${tint[0]}"/><stop offset="0.55" stop-color="${tint[1]}"/><stop offset="1" stop-color="${tint[2]}"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`); C.raw(`<g filter="url(#fig)"><path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g><g clip-path="url(#${id}c)">`);
  for (let i = 0; i < 12; i++) { const p = M(r(), r()); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(6 + r() * w * 0.12)}" ry="${f(4 + r() * w * 0.07)}" fill="${r() < 0.5 ? '#7a5a2c' : '#fff4d4'}" opacity="0.16" filter="url(#soft)"/>`); } for (const v of [0.34, 0.68]) C.raw(`<path d="M${M(0, v).map(f)}Q${M(0.5, v + 0.012).map(f)} ${M(1, v).map(f)}" stroke="#5a4020" stroke-width="2.6" fill="none" opacity="0.4"/><path d="M${M(0, v + 0.012).map(f)}Q${M(0.5, v + 0.024).map(f)} ${M(1, v + 0.012).map(f)}" stroke="#fff6dc" stroke-width="1.8" fill="none" opacity="0.6"/>`);
  const word = (u, v, L, hh, wd) => { const q = [], A0 = hh * w / h; q.push([u, v - hh * 1.5], [u + A0 * 0.5, v - hh * 1.9], [u + A0 * 0.35, v - hh * 0.6], [u - A0 * 0.1, v + hh * 0.05], [u + A0 * 0.5, v - hh * 0.3], [u + A0 * 0.9, v - hh * 0.8]); let x = u + A0 * 1.1; while (x < u + L) { const k = r(), s = A0 * (0.4 + r() * 0.25); if (k < 0.2) q.push([x, v - hh * 0.1], [x + s * 0.7, v - hh * 1.7], [x + s * 0.2, v - hh * 1.4], [x + s * 0.4, v]); else if (k < 0.36) q.push([x, v - hh * 0.6], [x + s * 0.3, v + hh * 0.8], [x - s * 0.3, v + hh * 0.7], [x + s * 0.6, v - hh * 0.2]); else q.push([x, v - hh * (0.55 + r() * 0.2)], [x + s * 0.4, v - hh * 0.04]); x += s; } const pts = curve(q.map(p => M(p[0], p[1] * 1)), q.length * 5); let a1 = '', b1 = ''; for (let i = 1; i < pts.length; i++) { const dn = pts[i][1] - pts[i - 1][1] > Math.abs(pts[i][0] - pts[i - 1][0]) * 0.8, s = `M${pts[i - 1].map(f)}L${pts[i].map(f)}`; if (dn) a1 += s; else b1 += s; } C.raw(`<path d="${a1}" stroke="#2e1808" stroke-width="${f(wd * 1.5)}" stroke-linecap="round"/><path d="${b1}" stroke="#3e2410" stroke-width="${f(wd * 0.8)}" stroke-linecap="round"/>`); return u + L; };
  { let u = 0.16; for (const L of [0.3, 0.26]) u = word(u, 0.2, L, 0.052, Math.max(1.6, w * 0.013)) + 0.07; } for (let i = 0; i < rows; i++) { const v = 0.31 + i * (0.58 / rows); let u = 0.1 + r() * 0.03, end = i === rows - 1 ? 0.5 : 0.86; while (u < end - 0.08) u = word(u, v, Math.min(end - u, 0.13 + r() * 0.16), 0.027, Math.max(1.1, w * 0.0085)) + 0.045; }
  C.raw('</g>');
  // the foot rolled up toward us
  { const R = h * 0.045, b = [M(-0.01, 0.985), M(1.01, 0.985)], u2 = [-Math.sin(a), Math.cos(a)], q = [b[0], b[1], [b[1][0] + u2[0] * R * 2, b[1][1] + u2[1] * R * 2], [b[0][0] + u2[0] * R * 2, b[0][1] + u2[1] * R * 2]], id2 = 'wf' + C.id_(); C.def(`<linearGradient id="${id2}" gradientUnits="userSpaceOnUse" x1="${f(q[0][0])}" y1="${f(q[0][1])}" x2="${f(q[3][0])}" y2="${f(q[3][1])}"><stop offset="0" stop-color="#6e5630"/><stop offset="0.4" stop-color="#fff0c8"/><stop offset="1" stop-color="#8a6e40"/></linearGradient>`); C.raw(`<path d="${smooth(q, true, 0.2)}" fill="url(#${id2})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`); }
  if (seal) { const p = M(0.62, 1.02), k = w / 150; for (const [dx, L] of [[-16, 54], [12, 68]]) { const q = curve([[p[0] - 6 * k, p[1]], [p[0] + dx * 0.4 * k, p[1] + L * 0.5 * k], [p[0] + dx * k, p[1] + L * k]], 8); C.raw(`<path d="${D(q, false)}" stroke="${INK}" stroke-width="${f(17 * k)}" fill="none"/><path d="${D(q, false)}" stroke="#8a2418" stroke-width="${f(12 * k)}" fill="none"/>`); } const bl = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.283, q = (20 + r() * 5) * k; return [p[0] + Math.cos(t) * q, p[1] + 10 * k + Math.sin(t) * q]; }); C.cel(smooth(bl, true, 0.9), '#a02c1c', { w: 4, tone: 0.3, hatch: 0 }); C.raw(`<path d="M${f(p[0])},${f(p[1] + 1 * k)}v${f(18 * k)}M${f(p[0] - 6 * k)},${f(p[1] + 7 * k)}h${f(12 * k)}" stroke="#5a100a" stroke-width="${f(3.6 * k)}" stroke-linecap="round"/><path d="M${f(p[0] - 14 * k)},${f(p[1] + 2 * k)}q${f(5 * k)},${f(-10 * k)} ${f(16 * k)},${f(-10 * k)}" stroke="#ffb8a0" stroke-width="${f(2.6 * k)}" fill="none" stroke-linecap="round"/>`); }
  return { M }; }
// THE WARD (one look for every card): a shell of pale light standing round a foe, bright where we look along it. wardEgg: centre c, half
// sizes rx, ry; open: [from, to] in screen degrees (0 right, 90 down) where it is broken away, its torn ends jagged, cracks running back
// from them. wardPlates: pieces of it, [x, y, size, turn]. wardStream: its light pouring along a line, w0 to w1 wide.
function wardEgg(C, c, rx, ry, { open = null, seed = 4, op = 1, col = '#7cbcff', core = '#eaf6ff', cracks = 5 } = {}) { const r = rng11(seed), q = (a, k = 1) => [c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a) * ry * k], A0 = open ? open[1] * Math.PI / 180 : 0, A1 = open ? open[0] * Math.PI / 180 + Math.PI * 2 : Math.PI * 2, N = 60, out = [], id = 'we' + C.id_(); for (let i = 0; i <= N; i++) out.push(q(A0 + (A1 - A0) * i / N)); let body = out.slice(); if (open) { const e1 = q(A1), e0 = q(A0), n = 9; for (let i = 1; i < n; i++) { const t = i / n, m = lerp2(e1, e0, t), k = (0.10 + 0.22 * r()) * (1 - 0.7 * Math.sin(Math.PI * t)); body.push([m[0] + (c[0] - m[0]) * k * (i % 2 ? 2 : 0.6), m[1] + (c[1] - m[1]) * k * (i % 2 ? 2 : 0.6)]); } }
  const D = (p, z) => 'M' + p.map(e => e.map(f).join(',')).join('L') + (z ? 'Z' : ''); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${f(c[0])},${f(c[1])}) scale(${f(rx)},${f(ry)})"><stop offset="0.45" stop-color="${col}" stop-opacity="0.03"/><stop offset="0.8" stop-color="${col}" stop-opacity="0.2"/><stop offset="1" stop-color="${core}" stop-opacity="0.75"/></radialGradient>`);
  C.raw(`<g opacity="${op}"><path d="${D(out, !open)}" stroke="${col}" stroke-width="34" fill="none" opacity="0.6" filter="url(#soft2)"/><path d="${D(body, true)}" fill="url(#${id})"/><path d="${D(out, !open)}" stroke="${col}" stroke-width="9" fill="none" opacity="0.5" filter="url(#soft)"/><path d="${D(out, !open)}" stroke="${core}" stroke-width="3.6" fill="none"/>`);
  if (open) { const tn = body.slice(N); C.raw(`<path d="${D(tn.slice(0, 3), false)}${D([...tn.slice(-2), body[0]], false)}" stroke="${core}" stroke-width="2.6" fill="none" opacity="0.85" stroke-linejoin="round"/>`); for (let i = 0; i < cracks; i++) { const sd = i % 2 ? 1 : -1; let a = sd > 0 ? A0 + 0.02 : A1 - 0.02, k = 0.97 - r() * 0.16, d = `M${q(a, k).map(f)}`; for (let j = 0; j < 4; j++) { a += sd * (0.05 + r() * 0.09); k = Math.max(0.76, Math.min(0.99, k + (r() - 0.5) * 0.14)); d += `L${q(a, k).map(f)}`; } C.raw(`<path d="${d}" stroke="${core}" stroke-width="2.4" fill="none" opacity="0.8" stroke-linejoin="round"/>`); } }
  C.raw(`</g>`); return { q }; }
function wardPlates(C, list, { seed = 3, col = '#7cbcff', core = '#eaf6ff', op = 1 } = {}) { const r = rng11(seed); for (const [x, y, s, t = r() * 360] of list) { const n = 4 + Math.floor(r() * 2), p = Array.from({ length: n }, (_, i) => { const a = (i + r() * 0.5) / n * 6.283; return [Math.cos(a) * s * (0.8 + r() * 0.5), Math.sin(a) * s * (0.5 + r() * 0.35)]; }), d = 'M' + p.map(e => e.map(f).join(',')).join('L') + 'Z', id = 'wq' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${core}" stop-opacity="0.95"/><stop offset="0.5" stop-color="${col}" stop-opacity="0.45"/><stop offset="1" stop-color="${col}" stop-opacity="0.8"/></linearGradient>`); C.raw(`<g transform="translate(${f(x)},${f(y)}) rotate(${f(t)})" opacity="${op}"><path d="${d}" fill="${col}" opacity="0.5" filter="url(#soft)" transform="scale(1.35)"/><path d="${d}" fill="url(#${id})" stroke="${core}" stroke-width="2.2" stroke-linejoin="round"/></g>`); } }
function wardStream(C, pts, w0, w1, { col = '#7cbcff', core = '#eaf6ff', strands = 7, seed = 5, op = 1 } = {}) { const r = rng11(seed), c = curve(pts, 50), nr = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(50, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, W = t => w0 + (w1 - w0) * t, band = (k, o = 0, amp = 0, ph = 0) => { const U = [], L = []; c.forEach((p, i) => { const t = i / 50, n = nr(i), w = W(t) * k * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.12))) * Math.min(1, 0.12 + t * 5), s = W(t) * (o + amp * Math.sin(t * 7 + ph)); U.push([p[0] + n[0] * (s + w), p[1] + n[1] * (s + w)]); L.unshift([p[0] + n[0] * (s - w), p[1] + n[1] * (s - w)]); }); return smooth([...U, ...L], true, 0.6); };
  const id = 'wx' + C.id_(), e0 = c[0], e1 = c[50]; C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(e0[0])}" y1="${f(e0[1])}" x2="${f(e1[0])}" y2="${f(e1[1])}"><stop offset="0" stop-color="${core}" stop-opacity="0.75"/><stop offset="0.3" stop-color="${col}" stop-opacity="0.8"/><stop offset="0.75" stop-color="${col}" stop-opacity="0.75"/><stop offset="1" stop-color="${core}" stop-opacity="0.95"/></linearGradient>`);
  C.raw(`<g opacity="${op}"><path d="${band(1.4)}" fill="${col}" opacity="0.5" filter="url(#soft2)"/><path d="${band(0.9, 0, 0.06, 1)}" fill="url(#${id})" opacity="0.6" filter="url(#soft)"/><path d="${band(0.62, 0.02, 0.05, 2)}" fill="url(#${id})" opacity="0.75"/><path d="${band(0.24, 0, 0.1, 2.4)}" fill="#f6fbff" opacity="0.75" filter="url(#soft)"/>`); for (let i = 0; i < strands; i++) { const o = (i / (strands - 1 || 1) - 0.5) * 1.5; C.raw(`<path d="${band(0.018 + r() * 0.03, o, 0.05 + r() * 0.05, r() * 6)}" fill="#e2f2ff" opacity="${f(0.5 + r() * 0.4)}"/>`); } C.raw('</g>'); }
Object.assign(module.exports, { vesselPose, writ, wardEgg, wardPlates, wardStream });
// crag: bare rock from [x0, top] rightward out of the frame, faceted, moonlit from L; its top flat enough to stand on
function crag(C, { x0 = 700, top = 436, seed = 5, lit = '#c4d4e4', rock = [92, 98, 110], L = -1 } = {}) { const r = rng11(seed), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z', edge = [[1140, top - 6], [1010, top + 2], [900, top - 3], [800, top + 5], [x0, top + 14], [x0 - 26, top + 70], [x0 - 8, top + 110], [x0 - 50, top + 160], [x0 - 44, 640], [1140, 640]]; C.raw(`<path d="${D(edge)}" fill="rgb(${rock.map(z => Math.round(z * 0.4))})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`); const id = 'cg' + C.id_(); C.def(`<clipPath id="${id}"><path d="${D(edge)}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`);
  for (let x = x0 - 60; x < 1150;) { const w = 60 + r() * 70; let y = top - 10; while (y < 640) { const h = 50 + r() * 60, k = Math.max(0.28, (0.95 - (x - x0) / 620) * (0.7 + r() * 0.45) - (y - top) / 460), p = [[x + r() * 14, y + r() * 12], [x + w - r() * 10, y + r() * 16], [x + w + r() * 8, y + h * 0.7], [x + w * 0.6, y + h + r() * 10], [x - 4 + r() * 10, y + h * 0.8]]; C.cel(D(p), `rgb(${rock.map(z => Math.round(z * k))})`, { w: 3, tone: 0.28, hatch: 0.16, rough: true }); C.raw(`<path d="M${p[4].map(f)}L${p[0].map(f)}L${p[1].map(f)}" stroke="${lit}" stroke-width="2.4" fill="none" opacity="${f(0.65 * k)}"/>`); y += h * 0.9; } x += w * 0.92; }
  C.raw(`</g><path d="M${edge.slice(0, 6).map(p => p.map(f).join(',')).join('L')}" stroke="${lit}" stroke-width="4" fill="none" opacity="0.8" stroke-linejoin="round"/>`); }
Object.assign(module.exports, { crag });
// village: a street of jettied timber houses at night, wet cobbles; windows lit; gy: where the houses stand. gap: the open end of the street
function village(C, { gy = 452, seed = 4, sky = ['#141c2c', '#4a5468'], win = '#ffc060', wall = [96, 88, 78], timber = '#1e1814', gap = [430, 640], glow = '#b8c8dc', moon = null, lit = 0.6 } = {}) { const r = rng11(seed), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z'; nightSky(C, { moon, mr: 44, top: sky[0], low: sky[1], hor: gy, glow, seed, clouds: 9, stars: 22, roofs: [[[-10, gy], [-10, 330], [300, 300], [430, 336], [470, 290], [520, 334], [700, 318], [1130, 330], [1130, gy]]], tone: ['#2a3242'] });
  const house = (x0, x1, top, y1) => { const w = x1 - x0, k = 0.75 + r() * 0.3, c = z => `rgb(${wall.map(v => Math.round(v * z * k))})`, jy = top + (y1 - top) * 0.52, id = 'vh' + C.id_(), apex = [(x0 + x1) / 2 + (r() - 0.5) * 20, top - 60 - w * 0.34]; C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c(1.05)}"/><stop offset="1" stop-color="${c(0.55)}"/></linearGradient>`); C.raw(`<path d="${D([[x0 + 9, jy], [x1 - 9, jy], [x1 - 9, y1], [x0 + 9, y1]])}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/><path d="${D([[x0, top], [x1, top], [x1, jy + 6], [x0, jy + 6]])}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/><path d="${D([[x0, top + 4], apex, [x1, top + 4]])}" fill="url(#${id})" stroke="${INK}" stroke-width="4"/>`);
    const B = (a, b, t = 11) => C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="#080605" stroke-width="${t + 4}"/><path d="M${a.map(f)}L${b.map(f)}" stroke="${timber}" stroke-width="${t}"/><path d="M${a.map(f)}L${b.map(f)}" stroke="${glow}" stroke-width="1.6" opacity="0.3" transform="translate(-2,-3)"/>`); for (const t of [0, 0.34, 0.67, 1]) { B([x0 + w * t, top], [x0 + w * t, jy]); B([x0 + 9 + (w - 18) * t, jy + 8], [x0 + 9 + (w - 18) * t, y1]); } B([x0 - 6, top + 2], [x1 + 6, top + 2], 14); B([x0 - 8, jy], [x1 + 8, jy], 18); B([x0 + 6, jy - 6], [x0 + w * 0.32, top + 8], 9); B([x1 - 6, jy - 6], [x0 + w * 0.69, top + 8], 9);
    B([x0 - 16, top + 16], apex, 17); B([x1 + 16, top + 16], apex, 17); const wn = (a, b, y2, y3) => { const on = r() < lit; if (on) halo(C, [(a + b) / 2, (y2 + y3) / 2], 90, 0.6, win); C.raw(`<rect x="${f(a)}" y="${f(y2)}" width="${f(b - a)}" height="${f(y3 - y2)}" fill="${on ? win : '#12161e'}" stroke="#080605" stroke-width="5"/><path d="M${f((a + b) / 2)},${f(y2)}V${f(y3)}M${f(a)},${f((y2 + y3) / 2)}H${f(b)}" stroke="#15100c" stroke-width="4"/>`); }; wn(x0 + w * 0.40, x0 + w * 0.61, top + 26, jy - 20); if (w > 150) wn(x0 + w * 0.74, x0 + w * 0.93, top + 26, jy - 20); wn(x0 + w * 0.12, x0 + w * 0.29, jy + 28, y1 - 40); C.raw(`<path d="${D([[x0 + w * 0.42, y1], [x0 + w * 0.42, jy + 30], [x0 + w * 0.6, jy + 30], [x0 + w * 0.6, y1]])}" fill="#140e0a" stroke="#080605" stroke-width="5"/>`); };
  let x = gap[0] - 20; while (x > -40) { const w = 170 + r() * 50; house(x - w, x, 190 + r() * 40, gy + 6); x -= w + 8; } x = gap[1] + 20; while (x < 1150) { const w = 170 + r() * 60; house(x, x + w, 180 + r() * 40, gy + 6); x += w + 8; }
  const id = 'vg' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3c44"/><stop offset="1" stop-color="#101116"/></linearGradient>`); C.raw(`<rect x="-10" y="${gy}" width="1140" height="200" fill="url(#${id})"/><rect x="-10" y="${gy - 10}" width="1140" height="26" fill="#050506" opacity="0.7" filter="url(#soft)"/>`); let y = gy + 8, h = 9; while (y < 620) { let a = -20 - r() * 30; while (a < 1130) { const w = h * (1.9 + r()); C.raw(`<path d="${smooth([[a + 2, y + h * 0.5], [a + w * 0.3, y + 1], [a + w * 0.8, y + 1], [a + w - 2, y + h * 0.5], [a + w * 0.7, y + h - 1], [a + w * 0.25, y + h - 1]], true, 0.9)}" fill="${r() < 0.5 ? '#4a4c56' : '#34363e'}" stroke="#08080a" stroke-width="1.6" opacity="0.8"/>`); if (r() < 0.25) C.raw(`<path d="M${f(a + w * 0.3)},${f(y + 3)}h${f(w * 0.35)}" stroke="${glow}" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>`); a += w; } y += h; h *= 1.24; } }
// steamCloud: torn translucent steam lit from L: wisps along pts, wide w, with holes; never a white mass. dir: the way it is driven
function steamCloud(C, pts, w0, w1, { seed = 3, op = 0.5, n = 46, col = '#e8f0f6', shade = '#8fa4b4' } = {}) { const r = rng11(seed), c = curve(pts, 60), T = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, gid = 'sc' + C.id_(); C.def(`<radialGradient id="${gid}"><stop offset="0" stop-color="${col}" stop-opacity="0.8"/><stop offset="0.5" stop-color="${col}" stop-opacity="0.3"/><stop offset="1" stop-color="${shade}" stop-opacity="0"/></radialGradient>`);
  for (let i = 0; i < n; i++) { const t = r(), j = Math.floor(t * 60), u = T(j), W = w0 + (w1 - w0) * t, o = (r() + r() - 1) * W, R = W * (0.35 + r() * 0.5); C.raw(`<ellipse cx="0" cy="0" rx="${f(R * 1.5)}" ry="${f(R * 0.7)}" fill="url(#${gid})" opacity="${f(op * (0.5 + r() * 0.5) * (1 - t * 0.35))}" transform="translate(${f(c[j][0] - u[1] * o)},${f(c[j][1] + u[0] * o)}) rotate(${f(Math.atan2(u[1], u[0]) * 57.3 + (r() - 0.5) * 50)})"/>`); }
  for (let i = 0; i < n * 0.5; i++) { const t = r() * 0.8, j = Math.floor(t * 60), W = w0 + (w1 - w0) * t, o = (r() - 0.5) * 1.7 * W, m = 9 + Math.floor(r() * 9), U = [], L = [], ph = r() * 6, am = W * (0.06 + r() * 0.14), th = 1.6 + r() * 4; for (let q = 0; q <= m; q++) { const k = Math.min(60, j + q), u = T(k), s = o * (1 + q * 0.04) + Math.sin(q * 0.8 + ph) * am * q / m, w = th * Math.sin(Math.PI * (q + 0.3) / (m + 0.6)); U.push([c[k][0] - u[1] * (s + w), c[k][1] + u[0] * (s + w)]); L.unshift([c[k][0] - u[1] * (s - w), c[k][1] + u[0] * (s - w)]); } C.raw(`<path d="${smooth([...U, ...L], true, 0.7)}" fill="${r() < 0.7 ? '#ffffff' : col}" opacity="${f(op * (0.5 + r() * 0.7))}"/>`); } }
Object.assign(module.exports, { village, steamCloud });
// waterFlask: a stout glass flask in a leather net, gripped at its neck at p, its mouth along dir (unit); returns the mouth
function waterFlask(C, p, dir, k = 1) { const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l], n = [-u[1], u[0]], q = (a, b) => [p[0] + (u[0] * a + n[0] * b) * k, p[1] + (u[1] * a + n[1] * b) * k], id = 'wk' + C.id_(), a0 = q(-60, -40), a1 = q(-60, 40), out = [q(34, -15), q(28, -10), q(-14, -11), q(-34, -30), q(-56, -36), q(-118, -36), q(-134, -28), q(-138, 0), q(-134, 28), q(-118, 36), q(-56, 36), q(-34, 30), q(-14, 11), q(28, 10), q(34, 15)]; C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(a0[0])}" y1="${f(a0[1])}" x2="${f(a1[0])}" y2="${f(a1[1])}"><stop offset="0" stop-color="#f4fbff"/><stop offset="0.35" stop-color="#8fc4e8"/><stop offset="1" stop-color="#2a5578"/></linearGradient>`);
  C.raw(`<g filter="url(#fig)"><path d="${smooth(out, true, 0.7)}" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g><path d="${smooth([q(-106, -24), q(-84, -26), q(-62, -24)], false)}" stroke="#fff" stroke-width="${6 * k}" fill="none" stroke-linecap="round" opacity="0.9"/>`); for (const a of [-52, -114]) C.raw(`<path d="M${q(a, -37).map(f)}Q${q(a + 9, 0).map(f)} ${q(a, 37).map(f)}" stroke="${INK}" stroke-width="${15 * k}" fill="none"/><path d="M${q(a, -36).map(f)}Q${q(a + 9, 0).map(f)} ${q(a, 36).map(f)}" stroke="#7a5030" stroke-width="${10 * k}" fill="none"/><path d="M${q(a + 3, -34).map(f)}Q${q(a + 12, 0).map(f)} ${q(a + 3, 34).map(f)}" stroke="#c89a68" stroke-width="${2 * k}" fill="none"/>`); { const e = q(-84, 0), an = Math.atan2(u[1], u[0]) * 57.3 - 90; C.raw(`<g transform="translate(${e.map(f)}) rotate(${f(an)}) scale(${k})"><path d="M0,-17V17M-11,-6H11" stroke="#1c3a54" stroke-width="9" stroke-linecap="round"/><path d="M0,-17V17M-11,-6H11" stroke="#f4e4b0" stroke-width="4.6" stroke-linecap="round"/></g>`); } C.raw(`<path d="M${q(33, -15).map(f)}L${q(33, 15).map(f)}" stroke="${INK}" stroke-width="${9 * k}" stroke-linecap="round"/><path d="M${q(33, -14).map(f)}L${q(33, 14).map(f)}" stroke="#cfe6f4" stroke-width="${5 * k}" stroke-linecap="round"/>`); return q(31, 0); }
Object.assign(module.exports, { waterFlask });
// wetRuns: water running down cloth from p: thin uneven translucent runs [dx, length, width], each ending in a bead
function wetRuns(C, p, list, seed = 4) { const r = rng11(seed); for (const [dx, L, w] of list) { const pts = [[p[0] + dx * 0.8, p[1]]]; for (let i = 1; i <= 6; i++) pts.push([p[0] + dx * (0.8 + 0.05 * i) + (r() - 0.5) * 9, p[1] + L * i / 6]); const c = curve(pts, 24), U = [], D = []; c.forEach((q, i) => { const t = i / 24, k = w * (0.45 + 0.4 * r() + 0.25 * Math.sin(t * 9 + dx)) * (1 - 0.55 * t); U.push([q[0] - k, q[1]]); D.unshift([q[0] + k, q[1]]); }); C.raw(`<path d="${smooth([...U, ...D], true, 0.7)}" fill="#9fd4f6" opacity="0.6"/><path d="M${c.slice(2, 20).map(q => f(q[0] - w * 0.25) + ',' + f(q[1])).join('L')}" stroke="#fff" stroke-width="${f(w * 0.3)}" fill="none" opacity="0.75" stroke-linecap="round" stroke-dasharray="${f(20 + r() * 30)} ${f(6 + r() * 12)}"/>`); bead(C, c[24], w * 0.75, [0, 1], { long: 1.4 }); } }
Object.assign(module.exports, { wetRuns });
// sheepfold: a green dusk hillside, a rise at the right (top about [968, 420]), wattle hurdles at the left, a few sheep bunched behind them
function sheepfold(C, { seed = 6, lit = '#d8d8a0' } = {}) { const r = rng11(seed); nightSky(C, { moon: null, hor: 430, top: '#1c2a30', low: '#8a9a78', glow: '#e0e0b0', stars: 12, clouds: 10, seed, roofs: [[[-10, 440], [-10, 372], [180, 338], [420, 380], [640, 352], [860, 384], [1130, 360], [1130, 440]]], tone: ['#3a4c42'] });
  const hill = smooth([[-20, 446], [240, 436], [520, 452], [700, 446], [840, 424], [960, 414], [1060, 420], [1140, 434]], false, 0.9), id = 'sf' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e7a4c"/><stop offset="0.4" stop-color="#36422a"/><stop offset="1" stop-color="#10160e"/></linearGradient>`); C.raw(`<path d="${hill}L1140,640L-20,640Z" fill="url(#${id})"/><path d="${hill}" stroke="${lit}" stroke-width="3" fill="none" opacity="0.5"/>`);
  const sheep = (x, y, k, d) => { const b = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, q = 1 + (i % 2 ? 0.07 : -0.05); return [x + Math.cos(a) * 46 * k * q, y - 34 * k + Math.sin(a) * 27 * k * q]; }); for (const lx of [-26, -14, 16, 28]) C.raw(`<path d="M${f(x + lx * k)},${f(y - 16 * k)}V${f(y)}" stroke="#14120e" stroke-width="${f(7 * k)}" stroke-linecap="round"/>`); C.cel(smooth(b, true, 0.9), '#b8b090', { w: 3.4, tone: 0.32, hatch: 0.08 }); let c = ''; for (let i = 0; i < 9; i++) c += `M${f(x + (r() - 0.6) * 60 * k)},${f(y - (20 + r() * 34) * k)}q${f(6 * k)},${f(-6 * k)} ${f(12 * k)},0`; C.raw(`<path d="${c}" stroke="#6a6248" stroke-width="2" fill="none"/>`); const h = [x + d * 48 * k, y - 48 * k]; C.raw(`<path d="${smooth([[h[0] - d * 12 * k, h[1] - 10 * k], [h[0] + d * 8 * k, h[1] - 9 * k], [h[0] + d * 21 * k, h[1] + 9 * k], [h[0] + d * 14 * k, h[1] + 18 * k], [h[0] - d * 6 * k, h[1] + 12 * k]], true, 0.8)}" fill="#1c1812" stroke="${INK}" stroke-width="2.6"/><path d="M${f(h[0] - d * 8 * k)},${f(h[1] - 6 * k)}l${f(-d * 14 * k)},${f(4 * k)}" stroke="#1c1812" stroke-width="${f(7 * k)}" stroke-linecap="round"/><circle cx="${f(h[0] + d * 5 * k)}" cy="${f(h[1])}" r="${f(2.4 * k)}" fill="#d8d0a0"/>`); };
  for (const [x, y, k, d] of [[34, 446, 0.74, 1], [318, 440, 0.7, -1], [404, 448, 0.76, 1]]) sheep(x, y, k, d);
  // hurdles: woven rods between stakes
  for (const [a, b] of [[-20, 180], [196, 420]]) { for (let q = 0; q < 7; q++) { const y = 448 + q * 11; let d = `M${a},${y}`; for (let x = a, i = q; x < b; x += 24, i++) d += `q12,${i % 2 ? 7 : -7} 24,0`; C.raw(`<path d="${d}" stroke="#0e0b07" stroke-width="10" fill="none"/><path d="${d}" stroke="${q % 2 ? '#7a6440' : '#5e4c32'}" stroke-width="6.4" fill="none"/><path d="${d}" stroke="${lit}" stroke-width="1.4" fill="none" opacity="0.45" transform="translate(0,-2)"/>`); } for (let x = a + 8; x <= b; x += 48) fbar(C, [[x, 424 + r() * 6], [x + 2, 536]], 10, { pal: { base: '#6a5638', dark: '#1c140a', lite: '#a08a5c', edge: lit }, t: 3, seed: x }); }
  for (let i = 0; i < 130; i++) { const y = 452 + Math.pow(r(), 0.8) * 154, k = 0.4 + (y - 446) / 120, x = r() * 1130; C.raw(`<path d="M${f(x)},${f(y)}q${f(2 * k)},${f(-7 * k)} ${f((r() - 0.3) * 9 * k)},${f((-10 - r() * 9) * k)}M${f(x + 4)},${f(y)}q0,${f(-5 * k)} ${f((r() - 0.7) * 8 * k)},${f((-7 - r() * 7) * k)}" stroke="${r() < 0.55 ? '#0c100a' : lit}" stroke-width="${f(1 + k)}" fill="none" stroke-linecap="round" opacity="${f(0.3 + r() * 0.4)}"/>`); } }
Object.assign(module.exports, { sheepfold });
// siegeField: grey-gold first light: a castle on the skyline, a far ridge (about y 398 at the left), trodden earth to stand an engine on
function siegeField(C, { seed = 8, lit = '#f0dcb8' } = {}) { const r = rng11(seed), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z', id = 'sg' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5262"/><stop offset="0.62" stop-color="#d8b890"/><stop offset="1" stop-color="#d8b890"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6650"/><stop offset="0.5" stop-color="#4a3a2c"/><stop offset="1" stop-color="#18110c"/></linearGradient>`); C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="url(#${id})"/>`); halo(C, [330, 360], 420, 0.6, '#ffe0a8');
  for (let i = 0; i < 12; i++) { const x = r() * 1120, y = 30 + r() * 230, w = 130 + r() * 230; C.raw(`<path d="${smooth([[x - w, y], [x - w * 0.4, y - 13], [x + w * 0.3, y - 9], [x + w, y + 2], [x, y + 9]], true, 0.9)}" fill="${r() < 0.55 ? '#343a48' : '#f4d8b0'}" opacity="${f(0.2 + r() * 0.2)}" filter="url(#soft)"/>`); }
  const cast = [[600, 410], [600, 250], [590, 250], [590, 222], [604, 222], [604, 232], [618, 232], [618, 222], [632, 222], [632, 232], [646, 232], [646, 222], [660, 222], [660, 250], [650, 250], [650, 300], [740, 300], [740, 288], [756, 288], [756, 300], [776, 300], [776, 288], [792, 288], [792, 190], [780, 190], [780, 158], [796, 158], [796, 170], [814, 170], [814, 158], [832, 158], [832, 170], [850, 170], [850, 158], [866, 158], [866, 190], [854, 190], [854, 296], [960, 296], [960, 236], [952, 236], [952, 212], [968, 212], [968, 222], [984, 222], [984, 212], [1002, 212], [1002, 236], [994, 236], [994, 410]]; C.raw(`<path d="${D(cast)}" fill="#6a6470"/><path d="M${cast.slice(1, -1).map(p => p.join(',')).join('L')}" stroke="${lit}" stroke-width="2" fill="none" opacity="0.4"/>`); for (const [x, y] of [[622, 276], [820, 214], [820, 256], [974, 262]]) C.raw(`<path d="M${x},${y}v16" stroke="#2a2630" stroke-width="5"/>`); C.raw(`<rect x="-10" y="330" width="1140" height="80" fill="#d8b890" opacity="0.4" filter="url(#soft2)"/>`);
  const e = smooth([[-20, 404], [140, 394], [300, 408], [520, 402], [760, 412], [1140, 398]], false, 0.9); C.raw(`<path d="${e}L1140,640L-20,640Z" fill="url(#${id}g)"/><path d="${e}" stroke="${lit}" stroke-width="3" fill="none" opacity="0.6"/>`);
  for (let i = 0; i < 60; i++) { const y = 420 + Math.pow(r(), 0.8) * 180, k = 0.4 + (y - 410) / 130, x = r() * 1120, w = (14 + r() * 40) * k; C.raw(`<path d="M${f(x)},${f(y)}q${f(w * 0.5)},${f(-5 * k)} ${f(w)},0q${f(-w * 0.5)},${f(4 * k)} ${f(-w)},0Z" fill="${r() < 0.55 ? '#120c08' : lit}" opacity="${f(0.16 + r() * 0.2)}"/>`); } }
// gabion: a wicker basket packed with earth, foot centre p
function gabion(C, p, w, h, seed = 4) { const r = rng11(seed); C.raw(`<ellipse cx="${p[0] + 10}" cy="${p[1]}" rx="${w * 0.7}" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`); const id = 'gb' + C.id_(); C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a4228"/><stop offset="0.35" stop-color="#b08a54"/><stop offset="1" stop-color="#2a1c10"/></linearGradient>`); const x0 = p[0] - w / 2, y0 = p[1] - h; C.raw(`<path d="M${x0},${y0}H${x0 + w}L${x0 + w - 5},${p[1]}Q${p[0]},${p[1] + 12} ${x0 + 5},${p[1]}Z" fill="url(#${id})" stroke="${INK}" stroke-width="5"/>`); let d = '', e = ''; for (let y = y0 + 8, q = 0; y < p[1] - 2; y += 10, q++) for (let i = 0; i < 7; i++) { const a = x0 + 3 + i * (w - 6) / 7, l = (w - 6) / 7; const s = (i + q) % 2; d += `M${f(a)},${f(y)}q${f(l / 2)},${s ? 6 : -2} ${f(l)},0`; if (s) e += `M${f(a + 2)},${f(y - 2)}q${f(l / 2)},5 ${f(l - 4)},0`; } C.raw(`<path d="${d}" stroke="#1c1108" stroke-width="3.4" fill="none"/><path d="${e}" stroke="#f0d8a0" stroke-width="2" fill="none" opacity="0.5"/>`); C.cel(smooth([[x0 - 3, y0 + 3], [x0 + w * 0.12, y0 - 13 - r() * 6], [x0 + w * 0.4, y0 - 21], [x0 + w * 0.7, y0 - 16 - r() * 6], [x0 + w + 3, y0 + 3], [p[0], y0 + 13]], true, 0.8), '#6a5238', { w: 4, tone: 0.3, hatch: 0.2 }); }
// cartWheel: a heavy wheel side on: iron tyre, felloes, thick spokes, a nave
function cartWheel(C, c, R, { dark = false, seed = 4 } = {}) { const pal = dark ? { base: '#4a3624', dark: '#150d07', lite: '#6e5238', edge: '#8a7050' } : { base: '#6e5034', dark: '#22140a', lite: '#a88054', edge: '#e8d0a0' }, ring = (r, w, col) => `<circle cx="${c[0]}" cy="${c[1]}" r="${f(r)}" fill="none" stroke="${col}" stroke-width="${f(w)}"/>`; C.raw(ring(R, 14, INK)); for (let i = 0; i < 8; i++) { const a = (i + 0.3) / 8 * 6.283; fbar(C, [[c[0] + Math.cos(a) * R * 0.18, c[1] + Math.sin(a) * R * 0.18], [c[0] + Math.cos(a) * R * 0.78, c[1] + Math.sin(a) * R * 0.78]], R * 0.17, { pal, t: 3, seed: i + seed }); }
  C.raw(ring(R * 0.84, R * 0.24 + 6, INK) + ring(R * 0.84, R * 0.24, pal.base) + ring(R * 0.9, R * 0.05, pal.lite) + ring(R, 8, dark ? '#3a3e42' : '#5e666e') + (dark ? '' : `<path d="M${f(c[0] - R * 0.8)},${f(c[1] - R * 0.6)}A${R},${R} 0 0 1 ${f(c[0] + R * 0.3)},${f(c[1] - R * 0.954)}" stroke="#e4eaee" stroke-width="3" fill="none"/>`)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.1; C.raw(`<path d="M${f(c[0] + Math.cos(a) * R * 0.73)},${f(c[1] + Math.sin(a) * R * 0.73)}L${f(c[0] + Math.cos(a) * R * 0.95)},${f(c[1] + Math.sin(a) * R * 0.95)}" stroke="${INK}" stroke-width="3"/>`); } C.cel(smooth(Array.from({ length: 16 }, (_, i) => [c[0] + Math.cos(i / 8 * Math.PI) * R * 0.23, c[1] + Math.sin(i / 8 * Math.PI) * R * 0.23]), true, 1), pal.lite, { w: 4, tone: 0.3, hatch: 0 }); C.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="${f(R * 0.09)}" fill="#2a2e32" stroke="${INK}" stroke-width="2"/>`); }
Object.assign(module.exports, { siegeField, gabion, cartWheel });
// hall: a timber-framed hall by day: plaster between dark posts and braces, tall windows [x, half width], a plank floor; warm or grey by day
function hall(C, { win = [[250, 44], [560, 44], [870, 44]], seed = 5, fy = 470, plaster = [150, 128, 98], timber = { base: '#3a2a1e', dark: '#120c08', lite: '#6a5038', edge: '#d8b888' }, day = '#fff0cc', L = [400, 200], posts = [95, 405, 715, 1025] } = {}) { const r = rng11(seed), id = 'hl' + C.id_(), rgb = k => `rgb(${plaster.map(z => Math.round(z * k))})`; C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${L[0]}" cy="${L[1]}" r="780"><stop offset="0" stop-color="${rgb(1)}"/><stop offset="0.5" stop-color="${rgb(0.62)}"/><stop offset="1" stop-color="${rgb(0.24)}"/></radialGradient><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${day}"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4c32"/><stop offset="1" stop-color="#1a100a"/></linearGradient>`);
  C.raw(`<rect x="-10" y="-10" width="1140" height="${fy + 14}" fill="url(#${id})"/>`); for (let i = 0; i < 40; i++) { const x = r() * 1120, y = r() * fy; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(20 + r() * 70)}" ry="${f(10 + r() * 26)}" fill="${r() < 0.5 ? '#2a1a10' : '#ffe8c0'}" opacity="0.07" filter="url(#soft)"/>`); }
  for (const [x, w] of win) { halo(C, [x, 180], 260, 0.55, day); const a = x - w, b = x + w; C.raw(`<path d="M${a - 13},330V120Q${x},40 ${b + 13},120V330Z" fill="#2a1e16" stroke="${INK}" stroke-width="5"/><path d="M${a},318V126Q${x},58 ${b},126V318Z" fill="url(#${id}w)" stroke="${INK}" stroke-width="4"/>`); let d = ''; for (let q = -6; q < 8; q++) d += `M${a},${120 + q * 34}l${2 * w},${2 * w}M${b},${120 + q * 34}l${-2 * w},${2 * w}`; const cid = id + 'c' + x; C.def(`<clipPath id="${cid}"><path d="M${a},318V126Q${x},58 ${b},126V318Z"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})"><path d="${d}" stroke="#4a4038" stroke-width="3" opacity="0.7"/></g>`); fbar(C, [[x, 84], [x, 320]], 8, { pal: PAL.iron, t: 2 });
    const sh = id + 's' + x; C.def(`<linearGradient id="${sh}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day}" stop-opacity="0.32"/><stop offset="1" stop-color="${day}" stop-opacity="0"/></linearGradient>`); C.raw(`<path d="M${a},120L${b},120L${b + 150},612L${a + 60},612Z" fill="url(#${sh})" filter="url(#soft)"/>`); }
  for (const x of posts) { for (const d of [-1, 1]) fbar(C, [[x, 206], [x + d * 88, 74]], 24, { pal: timber, t: 6, grain: 4, seed: x + d }); fbar(C, [[x, -10], [x + 2, fy]], 36, { pal: timber, t: 9, down: [0.9, 0.2], grain: 6, seed: x }); } fbar(C, [[-20, 66], [1140, 62]], 36, { pal: timber, t: 11, grain: 9, seed: 3 }); fbar(C, [[-20, 372], [1140, 370]], 26, { pal: timber, t: 9, grain: 9, seed: 6 });
  C.raw(`<rect x="-10" y="${fy}" width="1140" height="170" fill="url(#${id}f)"/><rect x="-10" y="${fy - 14}" width="1140" height="34" fill="#070403" opacity="0.7" filter="url(#soft)"/>`); let j = ''; for (let q = -12; q <= 12; q++) j += `M${560 + q * 84},${fy}L${560 + q * 168},620`; C.raw(`<path d="${j}" stroke="#0c0704" stroke-width="3" opacity="0.7"/>`); }
// tinderbox: an open oak box with brass corners seen from the front and a little above; c: the middle of its front top edge; w its width.
// Char cloth in crumpled black folds, a twist of tow. Returns the bed point.
function tinderbox(C, c, w = 360, { h = 120, d = 92, seed = 4 } = {}) { const r = rng11(seed), D = q => 'M' + q.map(p => p.map(f).join(',')).join('L') + 'Z', x0 = c[0] - w / 2, x1 = c[0] + w / 2, y = c[1], in0 = 26, id = 'tb' + C.id_(), brass = { base: '#8a6a34', dark: '#2e200c', lite: '#d0a858', edge: '#fff0b8' }; C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5434"/><stop offset="1" stop-color="#2e1c10"/></linearGradient><linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3220"/><stop offset="1" stop-color="#8a6038"/></linearGradient>`);
  C.raw(`<ellipse cx="${c[0]}" cy="${y + h + 4}" rx="${w * 0.62}" ry="22" fill="#000" opacity="0.65" filter="url(#soft)"/><g filter="url(#fig)">`);
  // lid thrown back, its inside to us; then the well
  C.raw(`<path d="${D([[x0 + in0, y - d], [x1 - in0, y - d], [x1 - in0 + 14, y - d - 96], [x0 + in0 - 14, y - d - 96]])}" fill="url(#${id}l)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`); fbar(C, [[x0 + in0 - 14, y - d - 96], [x1 - in0 + 14, y - d - 96]], 15, { pal: PAL.wood, t: 5, grain: 4 }); for (const x of [x0 + in0 + 50, x1 - in0 - 50]) fbar(C, [[x, y - d - 26], [x, y - d + 12]], 18, { pal: brass, t: 3 });
  C.raw(`<path d="${D([[x0, y], [x1, y], [x1 - in0, y - d], [x0 + in0, y - d]])}" fill="#6a482c" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${D([[x0 + 24, y - 10], [x1 - 24, y - 10], [x1 - in0 - 16, y - d + 10], [x0 + in0 + 16, y - d + 10]])}" fill="#120a06" stroke="${INK}" stroke-width="4"/>`);
  // char cloth
  const bed = [c[0], y - d * 0.52]; for (let i = 0; i < 9; i++) { const a = x0 + 46 + i * (w - 104) / 8 + (r() - 0.5) * 14, yy = y - 26 - (i % 3) * 16 - r() * 8, q = 28 + r() * 16; C.cel(smooth([[a - q, yy + 9], [a - q * 0.7, yy - 13 - r() * 8], [a - q * 0.1, yy - 7], [a + q * 0.3, yy - 20 - r() * 9], [a + q, yy - 5], [a + q * 0.7, yy + 12], [a, yy + 16]], true, 0.5), i % 2 ? '#1c1716' : '#282120', { w: 3, tone: 0.2, hatch: 0.2 }); C.raw(`<path d="M${f(a - q * 0.7)},${f(yy - 8)}L${f(a - q * 0.1)},${f(yy - 3)}L${f(a + q * 0.35)},${f(yy - 14)}" stroke="#8a7a70" stroke-width="2" fill="none" opacity="0.7"/>`); }
  // front, corners, clasp
  C.raw(`<path d="${D([[x0, y], [x1, y], [x1 - 5, y + h], [x0 + 5, y + h]])}" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`); let g2 = ''; for (let i = 0; i < 9; i++) { const yy = y + 10 + i * (h - 16) / 9; g2 += `M${x0 + 8},${f(yy)}`; for (let x = x0 + 8; x < x1 - 60; x += 60) g2 += `q30,${f((r() - 0.5) * 9)} 60,${f((r() - 0.5) * 3)}`; } C.raw(`<path d="${g2}" stroke="#180d06" stroke-width="2" fill="none" opacity="0.6"/><path d="M${x0 + 4},${y + 4}H${x1 - 4}" stroke="#f0c890" stroke-width="4" opacity="0.85"/>`);
  for (const [a, b] of [[x0, 1], [x1, -1]]) { for (const yy of [y + 2, y + h - 30]) { C.cel(D([[a, yy], [a + b * 44, yy], [a + b * 30, yy + 14], [a + b * 14, yy + 28], [a, yy + 28]]), brass.base, { w: 3.4, tone: 0.25, hatch: 0 }); C.raw(`<path d="M${a + b * 4},${yy + 4}H${a + b * 38}" stroke="${brass.edge}" stroke-width="3" opacity="0.8"/>`); rivet(C, [a + b * 12, yy + 14], 4, brass.lite); } }
  C.cel(smooth([[c[0] - 18, y - 2], [c[0] + 18, y - 2], [c[0] + 20, y + 28], [c[0], y + 44], [c[0] - 20, y + 28]], true, 0.3), brass.base, { w: 4, tone: 0.3, hatch: 0 }); C.raw(`<circle cx="${c[0]}" cy="${y + 20}" r="5" fill="#120a04"/><path d="M${c[0]},${y + 20}v13" stroke="#120a04" stroke-width="4"/></g>`); return { bed }; }
// flintStone: a knapped flint gripped at p, its edge toward dir; size k. fireSteel: a forged striker from a to b with both ends curled
// back toward side sd, the way it sits over a man's knuckles
function flintStone(C, p, dir, k = 1) { const a = Math.atan2(dir[1], dir[0]), Q = (x, y) => [p[0] + (x * Math.cos(a) - y * Math.sin(a)) * k, p[1] + (x * Math.sin(a) + y * Math.cos(a)) * k], D = q => 'M' + q.map(e => e.map(f).join(',')).join('L') + 'Z', o = [Q(-52, -26), Q(-14, -46), Q(38, -38), Q(74, -12), Q(82, 6), Q(64, 24), Q(18, 40), Q(-36, 32), Q(-60, 6)]; C.raw(`<path d="${D(o)}" fill="#2c2e32" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`); for (const [q, c] of [[[o[0], o[1], Q(-4, -8), Q(-40, 4)], '#6a6c70'], [[o[1], o[2], Q(30, -12), Q(-4, -8)], '#9a9ca0'], [[o[2], o[3], o[4], Q(30, -12)], '#c8ccd0'], [[o[4], o[5], Q(26, 14), Q(30, -12)], '#74777c'], [[Q(30, -12), Q(26, 14), Q(-12, 14), Q(-4, -8)], '#54575c'], [[o[5], o[6], o[7], Q(-12, 14), Q(26, 14)], '#3a3c40'], [[o[7], o[8], o[0], Q(-40, 4), Q(-12, 14)], '#45474c']]) C.raw(`<path d="${D(q)}" fill="${c}" stroke="#16181a" stroke-width="2" stroke-linejoin="round"/>`); C.raw(`<path d="M${o[1].map(f)}L${o[2].map(f)}L${o[3].map(f)}L${o[4].map(f)}" stroke="#fff" stroke-width="3" fill="none" opacity="0.8"/><path d="M${Q(40, -26).map(f)}q${6 * k},${8 * k} ${2 * k},${18 * k}M${Q(52, -20).map(f)}q${6 * k},${8 * k} ${2 * k},${16 * k}" stroke="#f0f4f6" stroke-width="2" fill="none" opacity="0.6"/>`); return { edge: o[4] }; }
function fireSteel(C, a, b, sd = 1, w = 30, { part = 'all' } = {}) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * sd, u[0] * sd], q = (t, o) => [a[0] + u[0] * l * t + n[0] * o, a[1] + u[1] * l * t + n[1] * o], P0 = curve([q(0.24, l * 0.34), q(0.1, l * 0.42), q(-0.04, l * 0.3), q(-0.05, l * 0.12), q(0.06, 0), q(0.5, -l * 0.02), q(0.94, 0), q(1.05, l * 0.12), q(1.04, l * 0.3), q(0.9, l * 0.42), q(0.76, l * 0.34)], 60), ws = P0.map((_, i) => w * (0.34 + 0.66 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, i / 60))), 0.8))); fbar(C, P0, ws, { pal: PAL.steel, t: w * 0.2, dents: 10, seed: 5, ink: 4 }); C.raw(`<path d="M${q(0.14, -w * 0.42).map(f)}L${q(0.86, -w * 0.42).map(f)}" stroke="#ffffff" stroke-width="4" opacity="0.85" stroke-linecap="round"/>`); }
Object.assign(module.exports, { hall, tinderbox, flintStone, fireSteel });
// shore: a grey-green overcast sea, breakers, wet sand holding the sky, black rocks at the edges
function shore(C, { seed = 6, hor = 300, sand = 440, sky = ['#3c5054', '#b8c4b0'], sea = ['#5c8480', '#24403f'], lit = '#e4ecd8' } = {}) { const r = rng11(seed), id = 'so' + C.id_(), lg = (k, a, b) => C.def(`<linearGradient id="${id}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`); lg('s', ...sky); lg('w', ...sea); lg('g', '#8a8a74', '#1e221e'); C.raw(`<rect x="-10" y="-10" width="1140" height="${hor + 12}" fill="url(#${id}s)"/>`); halo(C, [420, hor - 30], 420, 0.5, '#f0f0d0');
  for (let i = 0; i < 15; i++) { const x = r() * 1120, y = 20 + r() * (hor - 70), w = 140 + r() * 240; C.raw(`<path d="${smooth([[x - w, y], [x - w * 0.4, y - 16], [x + w * 0.3, y - 11], [x + w, y + 2], [x, y + 11]], true, 0.9)}" fill="${r() < 0.6 ? '#26383c' : '#e8ecd8'}" opacity="${f(0.2 + r() * 0.22)}" filter="url(#soft)"/>`); }
  C.raw(`<rect x="-10" y="${hor}" width="1140" height="${sand - hor + 30}" fill="url(#${id}w)"/><path d="M-10,${hor}H1130" stroke="${lit}" stroke-width="2" opacity="0.6"/>`); for (let q = 0; q < 5; q++) { const y = hor + 16 + q * q * 6.4, p = [], u = []; for (let x = -30; x <= 1160; x += 70) p.push([x, y + (r() - 0.5) * (5 + q * 3)]); for (let i = p.length - 1; i >= 0; i--) u.push([p[i][0] + 10, p[i][1] + (3 + q * 2.6) * (0.4 + r())]); C.raw(`<path d="${smooth([...p, ...u], true, 0.8)}" fill="#f4f8ec" opacity="${f(0.45 + q * 0.09)}"/><path d="${smooth(p.map(e => [e[0], e[1] - 3 - q]), false, 0.8)}" stroke="#16302e" stroke-width="${2 + q}" fill="none" opacity="0.5"/>`); }
  for (const [x, w, h] of [[-10, 150, 130], [96, 84, 62], [1050, 170, 170], [930, 90, 66]]) { const p = [[x - w * 0.6, sand + 12], [x - w * 0.42, sand - h * 0.6], [x - w * 0.12, sand - h], [x + w * 0.18, sand - h * 0.8], [x + w * 0.38, sand - h * 0.35], [x + w * 0.62, sand + 12]]; C.cel('M' + p.map(e => e.map(f).join(',')).join('L') + 'Z', '#2e3a3a', { w: 4, tone: 0.3, hatch: 0.2, rough: true }); C.raw(`<path d="M${p.slice(1, 5).map(e => e.map(f).join(',')).join('L')}" stroke="${lit}" stroke-width="2.6" fill="none" opacity="0.5"/>`); }
  const e = []; for (let x = -30; x <= 1160; x += 85) e.push([x, sand + (r() - 0.5) * 16]); const d = smooth(e, false, 0.9); C.raw(`<path d="${d}L1160,640L-30,640Z" fill="url(#${id}g)"/><path d="${d}" stroke="#f4f8ec" stroke-width="7" fill="none" opacity="0.8"/><path d="${smooth(e.map(p => [p[0] + 20, p[1] + 15]), false, 0.9)}" stroke="#f4f8ec" stroke-width="2.4" fill="none" opacity="0.4"/>`); for (let i = 0; i < 46; i++) { const y = sand + 24 + r() * 150, x = r() * 1120, w = 20 + r() * 80; C.raw(`<path d="M${f(x)},${f(y)}q${f(w / 2)},-4 ${f(w)},0q${f(-w / 2)},4 ${f(-w)},0Z" fill="${r() < 0.5 ? lit : '#141a18'}" opacity="${f(0.16 + r() * 0.2)}"/>`); } }
// hauberk: a mail shirt off its wearer: collar at p (card point), hanging down from there by a degrees (0 straight down), size k; sleeves
// out to either side, hem slit; sway curls the hem. Leather-bound collar, cuffs and hem.
function hauberk(C, p, a, k = 1, { L = [600, 200], lit = '#e4ecf0', sway = 0, sl = [30, 24] } = {}) { const t = a * Math.PI / 180, Q = (x, y) => { const X = x + sway * Math.pow(Math.max(0, y) / 260, 2); return [p[0] + (X * Math.cos(t) - y * Math.sin(t)) * k, p[1] + (X * Math.sin(t) + y * Math.cos(t)) * k]; }, S2 = (sd, ang) => { const b = ang * Math.PI / 180, o = [sd * 78, 22], u = [sd * Math.cos(b), Math.sin(b)], n = [-u[1] * sd, u[0] * sd]; return { top: [o[0], o[1] - 20], c0: [o[0] + u[0] * 104 - n[0] * 27, o[1] + u[1] * 104 - n[1] * 27], c1: [o[0] + u[0] * 100 + n[0] * 31, o[1] + u[1] * 100 + n[1] * 31], pit: [sd * 70, 84] }; }, l = S2(-1, sl[0]), r2 = S2(1, sl[1]);
  const sleeves = [l, r2].map(e => [e.top, e.c0, e.c1, e.pit].map(q => Q(...q))), body = [[-34, -6], [-78, 4], [-76, 80], [-74, 150], [-88, 250], [-50, 262], [-12, 256], [-2, 190], [10, 258], [50, 266], [90, 250], [74, 150], [76, 80], [78, 4], [34, -6], [0, 20]].map(q => Q(...q)), box = q => [Math.min(...q.map(e => e[0])) - 8, Math.min(...q.map(e => e[1])) - 8, Math.max(...q.map(e => e[0])) + 8, Math.max(...q.map(e => e[1])) + 8];
  const piece = (q, sm) => { const d = smooth(q, true, sm); C.raw(`<path d="${d}" fill="#15181c" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`); mail(C, d, box(q), { r: 8.4 * k, L, R: 430, lit, bend: 0 }); C.raw(`<path d="${d}" fill="none" stroke="${lit}" stroke-width="2" opacity="0.5"/>`); return d; }, bind = (q, w) => { const d = smooth(q, false, 0.7); C.raw(`<path d="${d}" stroke="${INK}" stroke-width="${w + 5}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#7a4c2c" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#d8a070" stroke-width="${w * 0.24}" fill="none" stroke-linecap="round" stroke-dasharray="7 5"/>`); };
  C.raw('<g filter="url(#fig)">'); C.raw(`<path d="${smooth([[-34, -6], [0, -20], [34, -6], [0, 24]].map(q => Q(...q)), true, 0.9)}" fill="#0a0a0c" stroke="${INK}" stroke-width="7"/>`); sleeves.forEach((q, i) => { piece(q, 0.25); bind([q[1], q[2]], 11 * k); }); const bd = piece(body, 0.3), id = 'hb' + C.id_(); C.def(`<clipPath id="${id}"><path d="${bd}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${id})">`); for (const [x0, x1, w] of [[-44, -58, 22], [22, 34, 26], [58, 66, 14]]) C.raw(`<path d="${smooth([Q(x0 * 0.6, 40), Q(x0, 130), Q(x1, 262)], false, 0.8)}" stroke="#000" stroke-width="${w * k}" fill="none" opacity="0.42" filter="url(#soft)"/><path d="${smooth([Q(x0 * 0.6 - 16, 40), Q(x0 - 18, 130), Q(x1 - 18, 262)], false, 0.8)}" stroke="${lit}" stroke-width="${9 * k}" fill="none" opacity="0.2" filter="url(#soft)"/>`); C.raw('</g>'); bind(body.slice(4, 8), 9 * k); bind(body.slice(7, 11), 9 * k); bind([Q(-36, -6), Q(-20, 12), Q(0, 20), Q(20, 12), Q(36, -6)], 11 * k); C.raw('</g>'); return { Q }; }
Object.assign(module.exports, { shore, hauberk });
// pourSheet: water leaving a flask's lip at a and landing at b: thin at the lip, a twisting film that widens, tears into ropes and then drops
// before it lands. No outline anywhere; what is behind shows through. w: its spread at the end; sag: how far it bows out on its way.
function pourSheet(C, a, b, w = 80, { seed = 4, ropes = 9, sag = -14, tear = 0.5, op = 1 } = {}) { const r = rng11(seed), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], P2 = (t, o) => { const e = Math.pow(t, 0.8), k = sag * Math.sin(Math.PI * t); return [a[0] + (b[0] - a[0]) * t + n[0] * (o * e + k), a[1] + (b[1] - a[1]) * t + n[1] * (o * e + k)]; }, sp = t => 5 + w * 0.5 * Math.pow(t, 0.85);
  const strip = (oa, ob, wa, t0, t1, fill, o2, soft) => { const U = [], D = []; for (let i = 0; i <= 20; i++) { const q = i / 20, t = t0 + (t1 - t0) * q, o = oa(t) , k = wa(t, q); U.push(P2(t, o - k)); D.unshift(P2(t, o + k)); } C.raw(`<path d="${smooth([...U, ...D], true, 0.7)}" fill="${fill}" opacity="${f(o2 * op)}"${soft ? ' filter="url(#soft)"' : ''}/>`); };
  // the film: three faces of one twisting sheet, each fading into torn points
  const end = q => Math.min(1, (1 - q) * 3.2);
  strip(t => 0, 0, (t, q) => sp(t) * 0.8 * end(q), 0, tear + 0.16, '#7cbce8', 0.55, true);
  for (const [ph, f2, o2] of [[0.4, '#8ccaf2', 0.5], [2.3, '#cfeaff', 0.5], [4.2, '#5aa4dc', 0.46]]) strip(t => sp(t) * 0.5 * Math.sin(t * 6.5 + ph), 0, (t, q) => (4 + sp(t) * 0.46 * Math.abs(Math.cos(t * 6.5 + ph))) * end(q), 0, tear + 0.02 + r() * 0.16, f2, o2);
  // ropes: each its own length and way, necking, then drops along the same line
  for (let i = 0; i < ropes; i++) { const s = ((i + 0.5) / ropes - 0.5) * 2, ph = r() * 6, o = t => sp(t) * (s * 0.95 + 0.14 * Math.sin(t * 9 + ph) * t), t0 = 0.1 + r() * 0.25, t1 = tear + 0.06 + r() * 0.32, w0 = 2 + r() * 2.8; strip(o, 0, (t, q) => w0 * (0.55 + 0.45 * Math.sin(q * 11 + ph)) * Math.sin(Math.PI * Math.min(1, q * 0.9 + 0.1)) + 0.4, t0, t1, i % 3 ? '#b4def8' : '#f4fbff', 0.62); let t = t1 + 0.03; while (t < 1.02) { const p = P2(t, o(t) + (r() - 0.5) * 7), p2 = P2(t + 0.02, o(t + 0.02)); bead(C, p, (2 + r() * 3.4) * (1.1 - t * 0.35), [p2[0] - p[0], p2[1] - p[1]], { long: 1.5 }); t += 0.05 + r() * 0.08; } }
  for (let i = 0; i < 12; i++) { const t = 0.35 + r() * 0.6, p = P2(t, (r() < 0.5 ? -1 : 1) * sp(t) * (1.05 + r() * 0.5)); bead(C, p, 1.6 + r() * 2.2, u, { long: 1.3 }); } }
// steamJet: ONE torn jet of steam along pts: a soft translucent body, brightest where it starts, thinning and narrowing with distance, ragged licks
// peeling up off it ([t, length, lean]); no outlines, no separate squiggles.
function steamJet(C, pts, w0, w1, { seed = 3, op = 0.8, col = '#eef5fa', cool = '#a9c0d0', hot = '#fff0d8', licks = [] } = {}) { const r = rng11(seed), N = 90, c = curve(pts, N), id = 'sj' + C.id_(), W = t => w0 + (w1 - w0) * Math.pow(t, 0.8), D = t => op * (1 - 0.68 * t), mk = (k, z) => C.def(`<radialGradient id="${id}${k}"><stop offset="0" stop-color="${z}" stop-opacity="0.85"/><stop offset="0.45" stop-color="${z}" stop-opacity="0.42"/><stop offset="1" stop-color="${z}" stop-opacity="0"/></radialGradient>`); mk('a', cool); mk('b', col); mk('c', hot);
  const el = (p, rx, ry, k, o, a = 0) => C.raw(`<ellipse cx="0" cy="0" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id}${k})" opacity="${f(o)}" transform="translate(${p.map(f)}) rotate(${f(a)})"/>`);
  for (const [t, L, ln] of licks) { const j = Math.round(t * N), p = c[j], q = curve([[p[0] - 14, p[1]], [p[0] + ln * 0.35, p[1] - L * 0.38], [p[0] + ln * 0.62, p[1] - L * 0.72], [p[0] + ln, p[1] - L]], 22); q.forEach((e, i) => { const z = i / 22, R = W(t) * (0.62 * (1 - z) + 0.1) * (0.8 + r() * 0.4); el([e[0] + (r() - 0.5) * R * 0.5, e[1]], R * 0.8, R * 1.3, z < 0.4 ? 'b' : 'a', D(t) * 0.55 * (1 - z * 0.85), ln * 0.3); }); }
  for (let j = 0; j <= N; j++) { const t = j / N, w = W(t); el([c[j][0], c[j][1] + (r() - 0.5) * w * 0.3], w * 1.5, w * (0.85 + r() * 0.35), 'a', D(t) * 0.34); }
  for (let j = 0; j <= N; j++) { const t = j / N, w = W(t); if (r() < 0.75) el([c[j][0], c[j][1] + (r() < 0.62 ? -1 : 1) * w * (0.4 + r() * 0.5)], w * (0.5 + r() * 0.55), w * (0.26 + r() * 0.26), 'b', D(t) * (0.35 + r() * 0.3), -14 + r() * 22); el([c[j][0], c[j][1] + (r() - 0.5) * w * 0.4], w * 1.1, w * (0.3 + r() * 0.16), 'b', D(t) * 0.36); }
  el(c[2], w0 * 2.1, w0 * 1.05, 'c', op * 0.8); el(c[1], w0 * 1.0, w0 * 0.6, 'c', op); }
Object.assign(module.exports, { pourSheet, steamJet });
