'use strict';
// Transmute (director's attempt). Chain (close two-shot, cropped at the chest): a foe stands burning, flames standing up
// off its hood and both shoulders -> the alchemist, close at the left, dashes a flask of cold blue reagent across the
// gap onto the near side of its burning hood -> every flame the reagent reached has frozen where it stood: the same
// tongues of flame, now clear blue ice with a lit rim, a dark inner edge and hard catch-lights, rime crusted at the root
// -> the flames on the far shoulder, not reached yet, still burn orange (Deal 3; turn all Fire into Frost). Quenching:
// "quench the burning thing and it hardens".
// Stance SIGHT (2nd and last): chest-up close crop; elbow low, far forearm up, the fist at shoulder height ahead of the
// face tipping the flask forward (measured_dose is the other). Near arm out of frame.
// Sides: he faces right (near side to us); the foe faces left toward him, its front edge the side he splashes.
// Anchors: the foe first (measured), the strike point on its measured front edge at the hood; the flask's mouth set
// back from it along the throw, the far fist solved so the neck sits in it; the reagent runs from the measured mouth
// to the strike; ice flames stand on the drawn outline from the strike up and round the crown, fire on the back edge.
// Layers: backdrop -> the foe -> back-side fire -> ice flames + rime -> the reagent splash on the hood -> foe eyes ->
// the alchemist -> the flask -> his fist again round its neck -> the dash of reagent from the lip.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => Math.round(v * 100) / 100;
// the outer silhouette of a real flame (the first body path fx_real.fire draws)
function flameD(C, base, W, H) { const s = A.FXR.fire(C.r, base, W, H, { n: 3, smoke: 0, embers: 0 }); const m = s.match(/<path d="([^"]+)" fill="url\(#[^)]*b\)"/); return m[1]; }
// a flame frozen solid: a real flame's silhouette, but hard clear ice: no ragged edge, a cold gradient (deep blue at
// the root to near white at the tips), a lit rim inside its left edge, a dark band of thickness inside its right edge,
// two straight internal fractures, catch-lights, and a crust of rime at its foot
function iceFlame(C, base, W, H) {
  const d = flameD(C, base, W, H), id = 'if' + C.id_(), cid = 'ic' + C.id_();
  C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(base[1])}" x2="0" y2="${g(base[1] - H)}"><stop offset="0" stop-color="#6aa8cc"/><stop offset="0.45" stop-color="#b4e0f2"/><stop offset="1" stop-color="#f4fcff"/></linearGradient><clipPath id="${cid}"><path d="${d}"/></clipPath>`);
  C.raw(`<path d="${d}" fill="#a8dcf0" opacity="0.4" filter="${A.blurF(C, 12)}"/>`);
  C.raw(`<path d="${d}" fill="url(#${id})" opacity="0.62"/>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${d}" fill="none" stroke="#2a6a90" stroke-width="12" opacity="0.55" transform="translate(${g(-W * 0.07)},${g(-2)})"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.9" transform="translate(${g(W * 0.06)},${g(3)})"/>`);
  const r = C.r; for (let i = 0; i < 4; i++) { const x0 = base[0] - W * (0.28 - i * 0.18), y0 = base[1] - H * (0.12 + r() * 0.1);
    C.raw(`<path d="M${g(x0)},${g(y0)}L${g(x0 + W * (0.1 + r() * 0.08))},${g(y0 - H * (0.22 + r() * 0.12))}L${g(x0 + W * 0.03)},${g(y0 - H * 0.44)}" stroke="#eaf8ff" stroke-width="1.6" fill="none" opacity="0.85"/>`); }
  C.raw(`</g><path d="${d}" fill="none" stroke="#163a52" stroke-width="1.8" stroke-linejoin="round"/>`);
  P.rime(C, [[base[0] - W * 0.42, base[1] + 2], [base[0], base[1] - 2], [base[0] + W * 0.4, base[1] + 2]], 8);
  return d;
}
module.exports = () => {
  const C = hy.card('al_transmute', { land: [600, 240] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null';
  // ---- the foe, big, cropped at the chest, facing left toward him, its near shoulder just under his flask
  C.raw(`<ellipse cx="560" cy="330" rx="280" ry="300" fill="#c8743a" opacity="0.32" filter="${A.blurF(C, 60)}"/>`);
  const F = hy.foe(C, 'stand', { at: [525, 830], h: 700 });
  const crown = Math.min(...F.outline.map(q => q[1]));
  // the far (back) side still burns: the back of the hood and the far shoulder
  for (const [dy, w, h] of [[30, 66, 124], [230, 80, 140]]) { const q = A.frontAt(F, crown + dy, true).p; A.fireO(C, [q[0] - 26, q[1] + 14], w, h, { n: 3, smoke: 0, embers: 3 }); }
  // the near side, where the reagent runs: its flames frozen where they stood
  for (const [dy, w, h] of [[24, 66, 124], [230, 80, 140]]) { const q = A.frontAt(F, crown + dy).p; iceFlame(C, [q[0] + w * 0.3, q[1] + 12], w, h); }
  const land = A.frontAt(F, crown + 160).p, hitP = [land[0] + 16, land[1]];
  // the reagent running down the hood from where it lands
  A.onFoe(C, F, () => { for (const [dx, dy, L] of [[8, 12, 80], [24, 18, 120], [40, 8, 60]]) A.run(C, [hitP[0] + dx - 18, hitP[1] + dy], L, 4, { body: '#9ccae2', core: '#ffffff', shade: '#2a5a78' }); });
  A.foeEyes(C, F);
  // ---- the alchemist: chest-up at the left; elbow low, forearm up, the flask upturned in his fist over the foe's shoulder
  const scale = 1.4, base = { newRest: true, torso: 6, head: 8 }, o00 = { at: [0, 0], scale, hide: ['flask'] };
  const hb0 = A.hero(C, base, o00).bbox('head'), o = Object.assign({}, o00, { at: [190 - (hb0[0] + hb0[2]) / 2, 170 - hb0[1]] });
  const af = A.reach(C, base, 'f', [380, 196], Object.assign({ bend: [-160, -40] }, o), { ua: [-180, 180, 4], fa: [-160, 160, 4] });
  const R = A.hero(C, af.pose, o), ff = R.fist('f');
  R.put();
  // the flask upturned: its neck in his fist, the mouth just below and ahead of it, the body up and behind
  const fk = 1.15, pa = 82 * Math.PI / 180, mouth = [ff[0] + 24 * fk * Math.cos(pa), ff[1] + 24 * fk * Math.sin(pa)];
  const fAng = Math.atan2(-(ff[0] - mouth[0]), (ff[1] - mouth[1])) * 180 / Math.PI;
  A.flask(C, mouth, fk, { liq: '#5aa8d8', level: ff[1] - 30, cork: false, a: fAng, tint: '#d8eef6' });
  R.over(['hand_f']);
  // the pour: thin at the lip, widening as it falls onto the shoulder, fraying where it lands
  // the pour: thin at the lip, falling mostly straight down, swelling and twisting, breaking into drops over the shoulder
  A.glassStream(C, [mouth, [mouth[0] + (hitP[0] - mouth[0]) * 0.35, mouth[1] + (hitP[1] - mouth[1]) * 0.45], hitP], 7, 24, { breakAt: 0.66, nb: 5, twists: 1.5, col: { body: '#b4dcee', core: '#ffffff', shade: '#4a7c98', edge: '#1c3646' } });
  P.rime(C, [[hitP[0] - 18, hitP[1] + 6], [hitP[0] + 2, hitP[1] + 2], [hitP[0] + 24, hitP[1] + 8]], 8);
  require('fs').appendFileSync(dbg, `transmute6 af ${af.d.toFixed(1)} ff ${ff.map(Math.round)} mouth ${mouth.map(Math.round)} hit ${hitP.map(Math.round)} crown ${Math.round(crown)}\n`);
  return C.svg();
};
