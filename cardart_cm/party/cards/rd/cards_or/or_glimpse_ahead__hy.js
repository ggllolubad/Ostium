'use strict';
// Premonition (seen close). Chain: the Oracle has taken off her dark band and laid it on the stone -> inside its empty
// loop, and only there, the stone is gone: a black still water lies in the band's own opening (the traced inner edge)
// and shows, upside down as water shows a thing standing over it, a foe that is not in the room yet, eyes lit, cleaver
// already raised -> she sees the next round a round early (draw 1 more) and starts back from it, braced on the stone
// (3 stress).
// Anchor: the band's opening (trace/or__or_glimpse_ahead.json: its fitted ellipse). The water, its far-edge glint, the
// reflection and the ripples are all clipped to that opening; the band's shadow lies along its traced under edge;
// her near fist is solved onto the stone's edge.
// Layers: stone -> the water in the opening (depth, reflection, ripples, glint) -> the band's shadow -> the band ->
// the Oracle.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_glimpse_ahead', { land: [700, 400] }); P.inkDefs(C);
  const id = 'or_glimpse_ahead', F = O.feats(id), x0 = 330, x1 = 1280, yF = 262, yN = 650, ins = 90;
  S.slab(C, x0, x1, yF, yN, { inset: ins });
  const H = O.place(id, [420, 215], [700, 392], -4, 0.56), ell = O.tracedAt(id, 'ell', H), c = O.cen(ell), xs = ell.map(q => q[0]), ys = ell.map(q => q[1]), W = Math.max(...xs) - Math.min(...xs), Hh = Math.max(...ys) - Math.min(...ys);
  const cid = 'pw' + C.id_(), gid = 'pg' + C.id_(), d = O.D(ell, true);
  C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath><linearGradient id="${gid}" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#d8c6f0"/><stop offset="0.5" stop-color="#8a6ab4"/><stop offset="1" stop-color="#3a2456"/></linearGradient>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${d}" fill="url(#${gid})"/>`);
  // what the water shows: a foe standing over it, upside down (its feet at the far edge), dimmer than a real one
  // (drawn through a transform that turns it over about a level line and sets its hood low in the opening)
  const k = 0.62, at0 = [560, 560], m = hy.foe(C, 'hack', { at: at0, h: 400, measure: true }), want = [c[0] + W * 0.1, c[1] + Hh * 0.12];
  C.raw(`<g transform="translate(${f(want[0] - (m.head[0] - at0[0]) * k)},${f(want[1] + (m.head[1] - at0[1]) * k)}) scale(${k},${-k}) translate(${-at0[0]},${-at0[1]})">`); hy.foe(C, 'hack', { at: at0, h: 400 }); C.raw('</g>');
  C.raw(`<path d="${d}" fill="#2a1840" opacity="0.22"/>`);
  // the water's skin: two broken ripples that follow the opening's own outline, a glint along its far edge
  const ring = (kk, a0, a1, w, op) => { const n = ell.length, pts = []; for (let i = Math.round(a0 * n); i <= Math.round(a1 * n); i++) { const q = ell[((i % n) + n) % n]; pts.push([c[0] + (q[0] - c[0]) * kk, c[1] + (q[1] - c[1]) * kk]); } C.raw(`<path d="${O.D(pts)}" fill="none" stroke="#cdb6ee" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`); };
  ring(0.7, 0.04, 0.2, 2.4, 0.7); ring(0.5, 0.56, 0.74, 2, 0.6);
  const far = ell.filter(q => q[1] < c[1] - Hh * 0.2).sort((a, b) => a[0] - b[0]);
  C.raw(`<path d="${O.D(far.map(q => [q[0], q[1] + 7]))}" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/><path d="${d}" fill="none" stroke="#04020a" stroke-width="14" opacity="0.45"/></g>`);
  // the band lying round it, its shadow on the stone along its under edge
  const un = O.tracedAt(id, 'under', H);
  C.raw(`<path d="${O.D(un.map(q => [q[0] + 4, q[1] + 5]))}" fill="none" stroke="#000" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0.5" filter="url(#soft)"/>`);
  O.drawPin(C, H);
  // the light of it on her face
  C.glow(c[0], c[1], 230, '#c9a4f6', 0.3);
  const o = { at: [196, 646], scale: 2.0, hide: ['hourglass'], hand: 'hand_n' }, base = { torso: -9, head: 16, hand_n: 10 };
  const bn = O.reach(C, base, 'n', [412, 446], o), R = O.hero(C, bn.pose, o);
  R.put();
  C._R = R; return C.svg();
};
