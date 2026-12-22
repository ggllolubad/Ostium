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
  const DK = require('../dyn_kit'), AL = require('./parts_al'), col = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', dark);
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
function waterSheet(C, pts, wMax, { tear = 0.5, ropes = 5, fan = 0.9, seed = 4, op = 0.62, spray = 18, blobs = 3, ropeLen = [0.08, 0.2] } = {}) {
  let z = seed * 97 + 11; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Pp = curve(pts, 60), N = Pp.length - 1, tan = i => { const a = Pp[Math.max(0, i - 1)], b = Pp[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const iT = Math.round(N * tear), Lf = [], Rt = [];
  for (let i = 0; i <= iT; i++) { const t = i / iT, w = wMax * (0.12 + 0.88 * Math.sin(Math.PI / 2 * Math.min(1, t * 1.25))), u = tan(i), n = [-u[1], u[0]], jl = 1 + (rnd() - 0.5) * 0.35 * t, jr = 1 + (rnd() - 0.5) * 0.35 * t;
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
function halo(C, p, r, op = 0.5, col = '#ff8a30') { const k = '_h' + col; if (!C[k]) { C[k] = 'hl' + C.id_(); C.def(`<radialGradient id="${C[k]}"><stop offset="0" stop-color="${col}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${col}" stop-opacity="0.35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`); }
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
  else parts = [smooth([q(-16, -20), q(4, -27), q(16, -31), q(20, 0), q(16, 30), q(2, 27), q(-16, 20)], true, 0.8), ...[-22.5, -7.5, 7.5, 22.5].map((b, i) => smooth([q(12, b - 8.6), q(34 - Math.abs(i - 1.3) * 2.4, b - 8), q(42 - Math.abs(i - 1.3) * 3, b), q(34 - Math.abs(i - 1.3) * 2.4, b + 8), q(12, b + 8.6)], true, 0.85))];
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
function blackFoe(C, pose, o, { col = '#0a0605', rim = '#ffb060', op = 0.85, lw = 3.4 } = {}) { const F = hy.foe(C, pose, Object.assign({}, o, { measure: true })); C.raw(`<path d="${K.smooth(F.outline, true, 0.75)}" fill="${col}" stroke="${rim}" stroke-width="${lw}" stroke-opacity="${op}" stroke-linejoin="round"/>`); require('./parts_al').foeEyes(C, F); return F; }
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
