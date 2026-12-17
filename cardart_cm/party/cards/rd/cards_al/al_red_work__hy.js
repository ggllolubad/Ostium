'use strict';
// Pelican (al_red_work): the Red Work, the last stage. Chain: a glass pelican (a round-bellied vessel whose two arms
// curve from its neck back into its belly, so what boils in it circulates) sits in the ring of an iron stand over a
// spirit lamp's flame -> the matter inside has reddened: it glows a deep red-orange through the glass, its vapour
// running up the neck and down the two arms, and the red light falls on everything near -> the alchemist stands with
// his arms folded, lit red from below, watching it finish (Apply Fire, then Conjoin).
// Stance FOLD (the only one; Catalytic Still has moved off it): from the waist up at left, upright; both forearms
// folded level across the chest.
// Anchors: the vessel's belly sits in the stand's ring (the lathe's own ring at its belly's widest-but-one station is
// the ring's ellipse); the lamp stands on the floor line y = 604 plumb under the belly, its flame reaching to just
// under the glass; the arms are tubes from two points on the neck (the lathe's at()) to two points on the belly's
// shoulders; the red light is centred on the belly; his arms are solved across his chest (as the old Catalytic
// Still did).
// Layers: the red glow -> the floor shadow -> the alchemist (arms folded) -> the red light on his near side -> the
// stand's back legs and ring -> the lamp -> its flame -> the vessel (belly, neck, the matter glowing in it) -> the two
// arms -> vapour beads in the arms -> the stand's front leg.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_red_work', { land: [700, 330] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const floorY = 604;
  // ---- the vessel: belly centre B, its base sitting in the ring
  const vb = [720, 452], bellyH = 170, neckH = 150;
  // profile (h, r) up from the base: a round belly, a shoulder, a long neck with a lip
  const prof = [[0, 30], [10, 58], [40, 84], [80, 90], [120, 80], [150, 54], [168, 24], [180, 16], [260, 13], [312, 13], [320, 17]];
  C.glow(vb[0], vb[1] - 90, 420, '#ff5a1a', 0.6);
  C.glow(vb[0], vb[1] - 90, 150, '#ffb070', 0.5);
  // ---- the alchemist, arms folded, at left
  const scale = 1.3, at = [330, 560], o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const base = { head: 10, torso: 2 };
  const sh0 = A.hero(C, base, o).J('upperarm_n');
  const bf = A.reach(C, base, 'f', [sh0[0] + 46, sh0[1] + 110], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [sh0[0] + 108, sh0[1] + 118], Object.assign({ bend: [-160, -60] }, o), { ua: [-180, 180, 3], fa: [-170, 60, 3] });
  const R = A.hero(C, bn.pose, o);
  R.put();
  // the red light on him: a warm wash over his near side, masked to his own drawing
  { const m = A.limbMask(C, bn.pose, o); const gi = 'rl' + C.id_();
    C.def(`<radialGradient id="${gi}" gradientUnits="userSpaceOnUse" cx="${f(vb[0])}" cy="${f(vb[1] - 60)}" r="520"><stop offset="0" stop-color="#ff5a1a" stop-opacity="0.55"/><stop offset="0.6" stop-color="#ff5a1a" stop-opacity="0.22"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>`);
    C.raw(`<rect x="0" y="0" width="1120" height="612" fill="url(#${gi})" mask="url(#${m})" style="mix-blend-mode:screen"/>`); }
  // ---- the stand: an iron ring round the belly's lower third on three legs to the floor
  const ringH = 34, ringR = 82;
  A.tripod(C, [vb[0], vb[1] - ringH], ringR + 6, floorY);
  // ---- the spirit lamp under it and its flame licking the glass
  const wick = A.spiritLamp(C, [vb[0], floorY], 86);
  { // the flame: a tall teardrop from the wick spreading under the glass's base (it licks it), blue at the root, orange
    // body, a yellow-white heart, a soft glow
    const w0 = [wick[0], wick[1] + 2], top = [vb[0] + 4, vb[1] - 6], Hf = w0[1] - top[1];
    const fl = (k, sx) => smooth([[w0[0] - 9 * k, w0[1]], [w0[0] - 20 * k * sx, w0[1] - Hf * 0.35], [w0[0] - 22 * k * sx, w0[1] - Hf * 0.75], [top[0] - 30 * k, top[1] + 4], [top[0], top[1] - 4 * k], [top[0] + 30 * k, top[1] + 4], [w0[0] + 20 * k * sx, w0[1] - Hf * 0.7], [w0[0] + 18 * k * sx, w0[1] - Hf * 0.3], [w0[0] + 9 * k, w0[1]]], true, 0.6);
    C.glow(w0[0], w0[1] - Hf * 0.5, 90, '#ffb060', 0.6);
    C.raw(`<path d="${fl(1, 1)}" fill="#f07a1a" stroke="#7a2a06" stroke-width="2"/><path d="${fl(0.62, 0.8)}" fill="#ffc040"/><path d="${fl(0.3, 0.6)}" fill="#fff4c8"/><ellipse cx="${f(w0[0])}" cy="${f(w0[1] - 6)}" rx="9" ry="7" fill="#4a7ad8" opacity="0.9"/>`); }
  // ---- the pelican: the glass shaded red-hot, the matter glowing inside
  const G = A.lathe(C, vb, prof, { e: 0.2, top: 'open', draw: false });
  { // the glass: the belly full of the red matter, glowing from its heart (white-hot core -> orange -> deep red at the
    // walls), the neck empty glass with red vapour in it; then the ink and the glass's catch-lights
    const gi = 'pg' + C.id_(), ni = 'pn' + C.id_();
    C.def(`<radialGradient id="${gi}" gradientUnits="userSpaceOnUse" cx="${f(vb[0] + 6)}" cy="${f(vb[1] - 74)}" r="96"><stop offset="0" stop-color="#fff4c8"/><stop offset="0.28" stop-color="#ffb050"/><stop offset="0.6" stop-color="#e2401a"/><stop offset="0.86" stop-color="#8a1008"/><stop offset="1" stop-color="#3a0402"/></radialGradient>`);
    C.def(`<linearGradient id="${ni}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c83a18" stop-opacity="0.9"/><stop offset="1" stop-color="#4a0a06" stop-opacity="0.55"/></linearGradient>`);
    C.raw(`<g clip-path="${G.clip}"><rect x="${f(vb[0] - 100)}" y="${f(vb[1] - 340)}" width="200" height="${f(340 - 168)}" fill="url(#${ni})"/><rect x="${f(vb[0] - 100)}" y="${f(vb[1] - 170)}" width="200" height="180" fill="url(#${gi})"/>`);
    // the matter's surface low in the neck, and a swirl in the belly (it circulates)
    C.raw(`<ellipse cx="${f(vb[0])}" cy="${f(vb[1] - 170)}" rx="24" ry="5" fill="#ffd080" opacity="0.8"/><path d="M${f(vb[0] - 52)},${f(vb[1] - 64)}q26,-40 72,-16q32,22 -8,40q-38,12 -34,-16" stroke="#fff4d8" stroke-width="3" fill="none" opacity="0.55"/></g>`);
    C.raw(`<path d="${G.d}" fill="none" stroke="${INK}" stroke-width="3.2"/><ellipse cx="${f(G.top.c[0])}" cy="${f(G.top.c[1])}" rx="${f(G.top.rx)}" ry="${f(G.top.ry)}" fill="#2a0604" stroke="${INK}" stroke-width="2.4"/>`);
    C.raw(`<path d="M${f(vb[0] - 62)},${f(vb[1] - 104)}q10,-28 36,-34" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.85"/><circle cx="${f(vb[0] - 20)}" cy="${f(vb[1] - 140)}" r="4" fill="#ffffff" opacity="0.8"/><path d="M${f(vb[0] - 7)},${f(vb[1] - 190)}l0,-104" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.6"/><path d="M${f(vb[0] + 60)},${f(vb[1] - 30)}q20,-30 18,-70" stroke="#ffd0a0" stroke-width="3" fill="none" opacity="0.6"/>`); }
  // ---- the two arms: glass tubes looping from high on the neck out and down into the belly's shoulders, red vapour
  // in them, beading as it runs back down
  for (const s of [-1, 1]) { const cc = [vb[0] + s * 92, vb[1] - 214], R0 = 74, pts = [];
    for (let i = 0; i <= 10; i++) { const a = (-150 + 230 * i / 10) * Math.PI / 180; pts.push([cc[0] + s * Math.cos(a) * R0, cc[1] + Math.sin(a) * R0 * 1.05]); }
    pts[0] = G.at(286, s * 0.9); pts[10] = G.at(140, s * 0.9);
    A.tube(C, pts, 17, 19, { lx: -1, col: '#d24a1e', dark: '#4a0804', lite: '#ffc890', spec: '#fff6e0', w: 2.6 });
    for (let j = 0; j < 4; j++) { const q = pts[5 + j]; C.raw(`<circle cx="${f(q[0] + s * 2)}" cy="${f(q[1])}" r="${f(2.4 + r() * 1.6)}" fill="#fff0d0" opacity="0.85"/>`); } }
  // the stand's front leg again, over the lamp (it stands in front)
  { const top = [vb[0] + 0.15 * (ringR + 6), vb[1] - ringH + (ringR + 6) * 0.28], foot = [vb[0] + 0.15 * (ringR + 6) * 1.5, floorY];
    C.raw(`<path d="M${f(top[0])},${f(top[1])}L${f(foot[0])},${f(foot[1])}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${f(top[0])},${f(top[1])}L${f(foot[0])},${f(foot[1])}" stroke="#5a5e62" stroke-width="5" stroke-linecap="round"/>`); }
  // the ring's near arc over the belly (the vessel sits IN it)
  { const c = [vb[0], vb[1] - ringH], rx = ringR + 6, ry = rx * 0.28;
    C.raw(`<path d="M${f(c[0] - rx)},${f(c[1])}A${f(rx)},${f(ry)} 0 0 0 ${f(c[0] + rx)},${f(c[1])}" stroke="${INK}" stroke-width="10" fill="none"/><path d="M${f(c[0] - rx)},${f(c[1])}A${f(rx)},${f(ry)} 0 0 0 ${f(c[0] + rx)},${f(c[1])}" stroke="#5a5e62" stroke-width="5.5" fill="none"/><path d="M${f(c[0] - rx * 0.8)},${f(c[1] + ry * 0.6)}A${f(rx)},${f(ry)} 0 0 0 ${f(c[0] + rx * 0.4)},${f(c[1] + ry * 0.95)}" stroke="#ff9a5a" stroke-width="1.8" fill="none" opacity="0.8"/>`); }
  require('fs').appendFileSync(dbg, `red bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} wick ${wick.map(Math.round)}\n`);
  return C.svg();
};
