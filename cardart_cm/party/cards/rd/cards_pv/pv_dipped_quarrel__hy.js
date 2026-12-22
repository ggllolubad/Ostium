'use strict';
// Dipped Quarrel. HANDS (new): extreme close. Two sleeves, two gloves, one flask.
// Chain: his fist, from the upper left, lowers a bolt -> its head goes in at the open rim, down the neck and under the dose -> the
// Alchemist's own fist, from the right and below, holds the flask by its neck under the rim -> the dose creeps up the iron.
// 3D: the flask held upright, the belly hanging free. The bolt leans 6 deg; under the liquid line it is bent and bigger. Both arms
// and hands are the rigs' own (A.limb).
// Layers: glow -> back of the glass -> dose -> bolt -> bolt under the dose, refracted -> creeping colour -> front of the glass,
// rim -> her arm and fist round the neck -> his arm and fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_dipped_quarrel', { land: [600, 430], course: 'toxin' }), r = A.rng11(58);
  const c = [598, 436], R = 148, yL = 416, nk = 47;   // belly centre, radius, liquid line, neck half-width
  A.halo(C, c, 380, 0.85, '#6cc050');
  // ---- the flask: outline neck + sphere
  const sph = (a0, a1, n, q = R) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * 0.96]; }), out = [[c[0] - nk - 12, 226], [c[0] - nk - 8, 238], [c[0] - nk, 246], [c[0] - nk, 288], ...sph(-110, -430, 40).slice(1, -1), [c[0] + nk, 288], [c[0] + nk, 246], [c[0] + nk + 8, 238], [c[0] + nk + 12, 226]], fd = K.smooth(out, true, 0.5);
  C.def(`<clipPath id="fk"><path d="${fd}"/></clipPath><clipPath id="lq"><path d="M0,${yL}H1120V612H0Z"/></clipPath><clipPath id="nlq"><path d="M0,0H1120V${yL}H0Z"/></clipPath><radialGradient id="ds" gradientUnits="userSpaceOnUse" cx="${c[0] - 20}" cy="${c[1] + 40}" r="${R * 1.05}"><stop offset="0" stop-color="#d0f48a"/><stop offset="0.45" stop-color="#6cc04a"/><stop offset="1" stop-color="#1c5226"/></radialGradient>`);
  C.raw(`<path d="${fd}" fill="#0c140e" opacity="0.5"/><path d="${fd}" fill="#bfe4c8" opacity="0.12"/><g clip-path="url(#fk)"><rect x="0" y="${yL}" width="1120" height="220" fill="url(#ds)" opacity="0.86"/><ellipse cx="${c[0]}" cy="${yL}" rx="${f(Math.sqrt(R * R - (yL - c[1]) ** 2))}" ry="15" fill="#8cd860" stroke="#e4ffb8" stroke-width="2.4"/></g>`);
  // ---- the bolt: tip T0, up along -u; the part under the liquid line is drawn again, shifted and swollen by the glass and the dose
  const u = [0.105, 0.9945], tip = [c[0] + 26, 549], bolt = () => A.bolt(C, tip, u, 640, { w: 30 }), at = (a, w = 0) => [tip[0] - u[0] * a - u[1] * w, tip[1] - u[1] * a + u[0] * w];
  C.raw('<g clip-path="url(#nlq)">'); bolt(); C.raw('</g>'); const xs = at((tip[1] - yL) / u[1])[0];
  C.raw(`<g clip-path="url(#fk)"><g clip-path="url(#lq)"><g transform="translate(${f(xs - 4)},${yL}) skewX(-2.5) scale(1.07,1) translate(${f(-xs)},${-yL})">`); bolt(); C.raw(`</g><rect x="0" y="${yL}" width="1120" height="220" fill="#58b840" opacity="0.24"/></g></g>`);
  // the surface parted round the iron: a bright lip, a ring going out
  C.raw(`<ellipse cx="${f(xs)}" cy="${yL}" rx="42" ry="8" fill="none" stroke="#f0ffd0" stroke-width="3"/><ellipse cx="${f(xs)}" cy="${yL + 1}" rx="76" ry="12" fill="none" stroke="#e0ffb8" stroke-width="1.6" opacity="0.6"/>`);
  // the dose crept up the shaft: a thin wet film lying on its round, the wood showing through, its upper edge soft and uneven
  { const a0 = (tip[1] - yL) / u[1], E = [[-15, 46], [-10, 54], [-4, 64], [2, 61], [7, 50], [11, 45], [15, 37]].map(([w, L]) => at(a0 + L, w)), foot = Array.from({ length: 7 }, (_, i) => { const w = 15 - 5 * i; return at(a0 - 5 * Math.sqrt(1 - (w / 15.5) ** 2), w); }), poly = E.concat(foot), hi = at(a0 + 64), lo = at(a0), l0 = at(a0 + 20, -15), l1 = at(a0 + 20, 15);
    C.def(`<linearGradient id="cl" gradientUnits="userSpaceOnUse" x1="${f(lo[0])}" y1="${f(lo[1])}" x2="${f(hi[0])}" y2="${f(hi[1])}"><stop offset="0" stop-color="#6cc848" stop-opacity="0.62"/><stop offset="0.6" stop-color="#5ab43c" stop-opacity="0.42"/><stop offset="1" stop-color="#4a9a34" stop-opacity="0.2"/></linearGradient><linearGradient id="cr" gradientUnits="userSpaceOnUse" x1="${f(l0[0])}" y1="${f(l0[1])}" x2="${f(l1[0])}" y2="${f(l1[1])}"><stop offset="0" stop-color="#0c2a0c" stop-opacity="0.5"/><stop offset="0.35" stop-color="#e8ffc0" stop-opacity="0.28"/><stop offset="0.6" stop-color="#e8ffc0" stop-opacity="0"/><stop offset="1" stop-color="#0c2a0c" stop-opacity="0.55"/></linearGradient>`);
    const d = K.smooth(poly, true, 0.6); C.raw(`<path d="${d}" fill="url(#cl)"/><path d="${d}" fill="url(#cr)"/><path d="${K.smooth(E, false, 0.8)}" stroke="#d8f8a8" stroke-width="1.6" fill="none" opacity="0.55" filter="url(#soft)"/><path d="${K.smooth(E, false, 0.8)}" stroke="#e8ffc8" stroke-width="0.9" fill="none" opacity="0.5"/>`); C.raw(`<path d="M${at(a0 + 8, -6).map(f)}L${at(a0 + 44, -5).map(f)}" stroke="#ffffff" stroke-width="2.2" opacity="0.6" stroke-linecap="round"/>`); }
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * R * 0.85, p = [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * 0.9], k = 1.4 + r() * r() * 6; if (p[1] < yL + 12) continue; C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(k)}" fill="#e8ffc0" opacity="0.18"/><path d="M${f(p[0] - k * 0.7)},${f(p[1] - k * 0.3)}A${f(k)},${f(k)} 0 0 1 ${f(p[0] + k * 0.3)},${f(p[1] - k * 0.8)}" stroke="#f4ffe0" stroke-width="1.3" fill="none" opacity="0.8"/>`); }
  // ---- the front of the glass
  C.raw(`<g clip-path="url(#fk)"><path d="${fd}" fill="none" stroke="#bfe8d0" stroke-width="19" opacity="0.28"/></g><path d="${fd}" fill="none" stroke="#0c1610" stroke-width="4.6"/><path d="${K.smooth(sph(196, 262, 14, R - 15), false, 0.9)}" stroke="#ffffff" stroke-width="13" fill="none" opacity="0.6" stroke-linecap="round" filter="url(#soft)"/><path d="${K.smooth(sph(204, 246, 12, R - 17), false, 0.9)}" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.9" stroke-linecap="round"/><path d="${K.smooth(sph(120, 160, 12, R - 14), false, 0.9)}" stroke="#e8ffd0" stroke-width="4" fill="none" opacity="0.5" stroke-linecap="round"/><path d="M${c[0] - nk + 9},250V292" stroke="#fff" stroke-width="4" opacity="0.7" stroke-linecap="round"/>`);
  C.raw(`<ellipse cx="${c[0]}" cy="228" rx="${nk + 14}" ry="10" fill="none" stroke="#0c1610" stroke-width="9"/><ellipse cx="${c[0]}" cy="228" rx="${nk + 14}" ry="10" fill="none" stroke="#c8ecd8" stroke-width="5"/><path d="M${c[0] - nk - 10},231Q${c[0]},244 ${c[0] + nk + 6},232" stroke="#fff" stroke-width="2" fill="none"/>`);
  // the bolt passes in front of the mouth's far lip, behind its near one: put the shaft back over the far half
  C.raw(`<g clip-path="url(#up)">`); C.def(`<clipPath id="up"><path d="M0,0H1120V228H0Z"/></clipPath>`); bolt(); C.raw('</g>');
  // ---- her arm, from the right and a little below: the Alchemist rig's own fist closed round the neck under the rim
  { const M = A.limb(C, 'alchemist', 'f', [c[0] + 4, 268], 194, 2.7, { mirror: true, hide: ['flask'], up: true }); M.draw(); A.log('pv_dipped_quarrel', 'fist ' + M.R.bbox('hand_f').map(Math.round) + ' el ' + M.J('forearm_f').map(Math.round)); }
  // ---- his arm and fist
  const G = at(415), H = A.limb(C, 'pursuivant', 'n', G, 26, 2.7, { up: true, hide: ['crossbow'] }); H.draw();
  for (const [x, y, k] of [[540, 338, 4], [664, 330, 3], [622, 300, 2.4]]) C.raw(`<circle cx="${x}" cy="${y}" r="${k}" fill="#c8f49a" opacity="0.5"/>`); A.steamSoft(C, [[c[0] + 36, 222], [c[0] + 66, 176], [c[0] + 48, 118], [c[0] + 92, 50]], 13, { op: 0.2, curls: 2 });
  return C.svg();
};
