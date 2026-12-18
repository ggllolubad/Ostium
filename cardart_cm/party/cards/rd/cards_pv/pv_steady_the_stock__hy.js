'use strict';
// Steady the Stock. Stance BENCH (new): close, a little from above; his arms come down onto a bench from the upper right
// (mirrored figure, head off the top of the frame), no foe.
// Chain: the Pursuivant, unhurried -> his near fist hauls tight the waxed cord that lashes a padded cheek-rest (a fat
// stuffed roll of faded red vestment, a gold orphrey stripe down it, stitched seams) onto the top of his crossbow's butt
// -> each turn of cord bites into the pad, which bulges between them -> his far fist holds the tiller down on the plank
// beside the new sight (a flat forged iron peep plate standing up behind the nut, a round hole, two rivets in its foot).
// 3D: the bench top is a plane seen ~35 deg from above; the bow lies on it turned 40 deg from the picture plane, butt
// toward us at the right, so the sight's face shows (0.64) and the prod at the far end lies flat (a shallow arc).
// Anchors: the bow's frame T(a, b) from xbow(); the pad, cord turns and sight in that frame; fists reach onto the cord's
// free end and the tiller; the free end of the cord is drawn to the MEASURED near fist.
// Layers: backdrop -> figure -> bench (hides his body below its far edge) -> bow -> pad -> cord turns -> sight -> arms
// and fists over -> the free cord into the near fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_steady_the_stock', { land: [700, 140] });
  P.inkDefs(C);
  const FE = 236, NE = 574;   // bench far and near edges
  const k = 2.6, u = [-0.94, -0.33], butt = [960, 500], TL = 680, nose = [butt[0] + u[0] * TL, butt[1] + u[1] * TL];
  const up = [0, -1], Tq = (a, h = 0) => [butt[0] + u[0] * a + up[0] * h, butt[1] + u[1] * a + up[1] * h];
  // the figure (arms solved later), drawn first; the bench covers him below its far edge
  const s = 1.85, o = { at: [780, 300], scale: s, mirror: true, hide: ['crossbow'] }, base = { torso: 14, head: 30 };
  const padA = [26, 312], cordEnd = Tq(padA[0] + 40, 70), press = Tq(570, 20);
  const rn = A.reach(C, base, 'n', [cordEnd[0] + 40, cordEnd[1] - 90], o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const rf = A.reach(C, rn.pose, 'f', press, o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rf.pose, o);
  // the rig's elbow cop throws a long point off the near elbow that reads as a horn from this angle: it is cut away
  // (a clip that leaves out a wedge just left of and below the measured elbow; the forearm runs off to the right)
  const el = R.J('forearm_n'), cut = [[-175, 42], [-24, 14], [-24, 78], [-70, 80]].map(d => [el[0] + d[0], el[1] + d[1]]);
  C.def(`<mask id="nocop" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1220" height="720"><rect x="-50" y="-50" width="1220" height="720" fill="#fff"/><path d="M${cut.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#000"/></mask>`);
  const clipped = fn => { C.raw('<g mask="url(#nocop)">'); fn(); C.raw('</g>'); };
  A.hero(C, rf.pose, Object.assign({}, o, { hide: ['crossbow', 'upperarm_n', 'forearm_n', 'hand_n'] })).put();   // all but the near arm
  clipped(() => R.over(['upperarm_n', 'forearm_n']));
  // ---- the bench: thick planks, grain along its length, a worn lit front edge, the far edge going off into the dark
  { const top = [[0, FE + 26], [1120, FE], [1120, NE], [0, NE + 8]];
    const gid = 'bn' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3424"/><stop offset="1" stop-color="#8a6644"/></linearGradient>`);
    C.raw(`<path d="M${top.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="url(#${gid})"/>`);
    for (const t of [0.34, 0.66]) C.raw(`<path d="M0,${f(FE + 26 + (NE + 8 - FE - 26) * t * t * 0.9 + 4)}L1120,${f(FE + (NE - FE) * t * t * 0.9 + 4)}" stroke="#1e140c" stroke-width="3"/>`);
    let z = 4; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 30; i++) { const y0 = FE + 30 + rnd() * (NE - FE - 40), x0 = rnd() * 1000, w = 80 + rnd() * 240; C.raw(`<path d="M${f(x0)},${f(y0)}Q${f(x0 + w / 2)},${f(y0 + (rnd() - 0.5) * 6)} ${f(x0 + w)},${f(y0 - w * 0.025)}" stroke="#3a2616" stroke-width="${f(1 + rnd() * 1.2)}" fill="none" opacity="0.6"/>`); }
    C.raw(`<path d="M0,${NE + 8}L1120,${NE}L1120,612L0,612Z" fill="#3a2818" stroke="${INK}" stroke-width="3"/><path d="M0,${NE + 7}L1120,${NE - 1}" stroke="#c8a070" stroke-width="3" opacity="0.8"/>`);
    // the far edge melts into the dark (no ruled line)
    const fid = 'bf' + C.id_(); C.def(`<linearGradient id="${fid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a120c" stop-opacity="1"/><stop offset="1" stop-color="#1a120c" stop-opacity="0"/></linearGradient>`);
    C.raw(`<path d="M0,${FE - 20}L1120,${FE - 46}L1120,${FE + 50}L0,${FE + 76}Z" fill="url(#${fid})"/>`); }
  // a soft shadow under the bow where it lies on the plank
  C.raw(`<path d="M${f(butt[0] + 10)},${f(butt[1] + 26)}L${f(nose[0])},${f(nose[1] + 22)}" stroke="#120a04" stroke-width="30" opacity="0.35" stroke-linecap="round" filter="url(#fig)"/>`);
  // ---- the bow, lying on its side-plate, the prod flat on the plank at the far end
  const X = A.xbow(C, butt, nose, { k, bend: 64, loosed: true, stir: false, pdir: [0.36, -0.68], seed: 8 });   // the prod turned toward us so its curve and string show
  // ---- the pad: a stuffed roll on top of the butt, bulging between the cord turns
  const turns = [74, 134, 194, 254], PR = 66, P0 = 24, dome = a => PR * (0.82 + 0.18 * Math.sin(Math.PI * (a - 26) / 286)), bump = a => { let h = 0; for (const t of turns) h -= 4 * Math.exp(-Math.pow((a - t) / 5, 2)); return h; };
  const topE = [], botE = []; for (let a = padA[0]; a <= padA[1]; a += 6) { const e = Math.min(1, (a - padA[0]) / 22, (padA[1] - a) / 22); topE.push(Tq(a, P0 + (PR * (0.82 + 0.18 * Math.sin(Math.PI * (a - padA[0]) / (padA[1] - padA[0]))) + bump(a)) * Math.sqrt(Math.max(0, e)))); botE.push(Tq(a, 4 - 6 * Math.sqrt(Math.max(0, e)))); }
  const padP = [...topE, ...botE.slice().reverse()], padD = K.smooth(padP, true, 0.5), pid = 'pd' + C.id_();
  C.def(`<linearGradient id="${pid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c86048"/><stop offset="0.45" stop-color="#8a2e22"/><stop offset="1" stop-color="#3a120c"/></linearGradient>`);
  C.raw(`<path d="${padD}" fill="url(#${pid})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`);
  { const cid = 'pc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${padD}"/></clipPath>`); let g = `<g clip-path="url(#${cid})">`;
    // the orphrey: a band of tarnished gold running down the roll, its edges following the bulges
    const band = (h0, h1) => { const A0 = [], A1 = []; for (let a = padA[0]; a <= padA[1]; a += 6) { const e = Math.min(1, (a - padA[0]) / 22, (padA[1] - a) / 22), r = (dome(a) + bump(a)) * Math.sqrt(Math.max(0, e)); A0.push(Tq(a, P0 + r * h0)); A1.push(Tq(a, P0 + r * h1)); } return [...A0, ...A1.reverse()]; };
    g += `<path d="${K.smooth(band(0.42, 0.6), true, 0.5)}" fill="#a8843c" opacity="0.9"/><path d="${K.smooth(band(0.56, 0.6), true, 0.5)}" fill="#e0c070" opacity="0.7"/>`;
    // one soft sheen along the dome's crown
    { const sh = []; for (let a = padA[0] + 30; a <= padA[1] - 30; a += 8) sh.push(Tq(a, P0 + PR * 0.8)); g += `<path d="M${sh.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#f0a088" stroke-width="9" opacity="0.3" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < 160; i++) { const a = padA[0] + ((i * 37) % 100) / 100 * (padA[1] - padA[0]), h = P0 + ((i * 53) % 100) / 100 * PR, q = Tq(a, h); g += `<path d="M${f(q[0])},${f(q[1])}l3,-1" stroke="#2a0a06" stroke-width="1" opacity="0.35"/>`; }   // weave
    g += '</g>'; C.raw(g);
    // piping: a corded edge along its foot where it sits on the stock
    C.raw(`<path d="M${botE.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${botE.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#a8843c" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
    // stitched seam along its top
    const sm = []; for (let a = padA[0] + 14; a <= padA[1] - 14; a += 6) { const e = Math.min(1, (a - padA[0]) / 22, (padA[1] - a) / 22); sm.push(Tq(a, P0 + (PR * (0.82 + 0.18 * Math.sin(Math.PI * (a - padA[0]) / (padA[1] - padA[0]))) + bump(a)) * Math.sqrt(Math.max(0, e)) * 0.93)); }
    C.raw(`<path d="M${sm.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#e8c8a0" stroke-width="1.8" stroke-dasharray="5 4" fill="none" opacity="0.8"/>`); }
  // ---- the cord: each turn runs up out from under the stock, over the roll (biting into it), down the far side
  const cordT = a => { const r = 44 + bump(a); return [Tq(a + 6, -12), Tq(a + 3, 16 + r * 0.55), Tq(a, P0 + r + 1), Tq(a - 3, 16 + r * 0.55)]; };
  for (const t of turns) S.rope(C, cordT(t), 11, { col: '#c8b088', dark: '#5a4428', lite: '#f0e0b8' });
  // ---- the sight: a flat forged iron plate standing up behind the nut, its face turned to us at 0.64; a round peep hole
  { const sb = Tq(352, 18), wv = [0.64 * 34, -0.44 * 34], hv = [0, -96], Q = (a, b) => [sb[0] + wv[0] * a + hv[0] * b, sb[1] + wv[1] * a + hv[1] * b];
    const plate = [Q(-1, 0), Q(-0.9, 0.86), Q(-0.5, 1), Q(0.5, 1), Q(0.9, 0.86), Q(1, 0)];
    C.raw(`<path d="M${plate.map(p => f(p[0] - 7) + ',' + f(p[1] + 2)).join('L')}Z" fill="#141618" stroke="${INK}" stroke-width="2.6"/>`);   // its thickness
    const gid = 'sg' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(Q(1, 1)[0])}" y1="${f(Q(1, 1)[1])}" x2="${f(Q(-1, 0)[0])}" y2="${f(Q(-1, 0)[1])}"><stop offset="0" stop-color="#b8bec4"/><stop offset="0.5" stop-color="#5e6368"/><stop offset="1" stop-color="#2a2d30"/></linearGradient>`);
    C.raw(`<path d="M${plate.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="url(#${gid})" stroke="${INK}" stroke-width="3"/>`);
    const hc = Q(0, 0.62); C.raw(`<ellipse cx="${f(hc[0])}" cy="${f(hc[1])}" rx="7.5" ry="9" fill="#0a0a0a" stroke="${INK}" stroke-width="2"/><path d="M${f(hc[0] - 6)},${f(hc[1] + 6)}A8,9 0 0 0 ${f(hc[0] + 7)},${f(hc[1] + 3)}" stroke="#e8ecf0" stroke-width="1.8" fill="none"/><path d="M${f(Q(-0.86, 0.84)[0])},${f(Q(-0.86, 0.84)[1])}L${f(Q(0.86, 0.84)[0])},${f(Q(0.86, 0.84)[1])}" stroke="#f0f4f6" stroke-width="2" opacity="0.7"/>`);
    const ft = [Q(-1.6, 0.02), Q(1.6, 0.02), Q(1.6, -0.16), Q(-1.6, -0.16)]; C.raw(`<path d="M${ft.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#4a4e52" stroke="${INK}" stroke-width="2.2"/>`);
    A.rivet(C, Q(-1.25, -0.07), 4.4); A.rivet(C, Q(1.25, -0.07), 4.4); }
  // ---- arms over the bench; the free end of the cord from the last turn up into the near fist
  R.over(['upperarm_f', 'forearm_f', 'hand_f']);
  clipped(() => R.over(['upperarm_n', 'forearm_n']));
  const nf = R.fist('n');
  S.rope(C, [Tq(turns[0] - 3, P0 + PR * 0.6), A.lerp2(Tq(turns[0] - 3, P0 + PR * 0.6), nf, 0.5), nf], 9, { col: '#c8b088', dark: '#5a4428', lite: '#f0e0b8' });
  R.over(['hand_n']);
  A.log('pv_steady_the_stock', `el ${R.J('forearm_n').map(Math.round)} rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} nf ${nf.map(Math.round)} press ${press.map(Math.round)} nose ${nose.map(Math.round)}`);
  return C.svg();
};
