'use strict';
// The Ash Reader (Black Pyre): a bent old man in a scorched hood kneeling at a heap of grey ash from the stakes, shaking a
// round sieve; small bones and a ring caught in its mesh, the ash sifting down; a black flame burning behind him.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('pyre_ash_reader', { room: 'pyre_stake', crop: { cx: 0.42, zoom: 1.4, cy: 0.5, dim: 0.62 }, light: '#c8bca8' });
  C.floor(880, '#1a1614');
  // the black flame behind him: dark tongues with a cold violet edge, giving no light
  // a body of fire: overlapping tongues, each bulging low, pinched, and licking up to a tip that curls aside; black at
  // the core, a cold violet at the edge, giving no light
  const fg = 'fg' + C.id_(); C.def(`<linearGradient id="${fg}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0a0608"/><stop offset="0.7" stop-color="#1a1220"/><stop offset="1" stop-color="#3a2a4a"/></linearGradient>`);
  const tongue = (bx, by, h, w, lean, col) => { const pts = [[-w, 0], [-w * 1.15, -h * 0.2], [-w * 0.7, -h * 0.42], [-w * 0.85, -h * 0.58], [-w * 0.3, -h * 0.8], [lean, -h], [w * 0.15, -h * 0.74], [w * 0.5, -h * 0.55], [w * 0.3, -h * 0.4], [w * 0.95, -h * 0.22], [w, 0]].map(([x, y]) => [bx + x + (lean * -y / h) * 0.4, by + y]);
    const d = smooth(pts, true, 0.85); C.raw(`<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#7a6a9a" stroke-width="3" opacity="0.6" transform="translate(-3 -3)"/>`); };
  const flame = (x, y, h, w) => {
    for (const [dx, k, lean] of [[-0.5, 0.55, -0.6], [0.55, 0.6, 0.5], [0.1, 1, 0.35], [-0.2, 0.82, -0.4]]) tongue(x + dx * w, y, h * k, w * 0.55, lean * w * 0.7, `url(#${fg})`);
    for (const [dx, k, lean] of [[-0.05, 0.55, 0.3], [0.3, 0.4, -0.3]]) tongue(x + dx * w, y, h * k, w * 0.25, lean * w * 0.4, '#2e2238');
  };
  C.raw(`<path d="M300,880l20,-220l14,220Z" fill="#1a1412" stroke="${INK}" stroke-width="4"/>`);
  flame(300, 892, 520, 200);
  C.shadowAt(300, 900, 240, 20, 0.5);
  // the heap of ash and its sifted dust
  C.cel(smooth([[640, 930], [700, 860], [800, 830], [920, 850], [990, 930], [820, 950]], true, 0.6), '#8a8684', { w: 5, shadow: T.shR([830, 830]), hatch: 0.15 });
  for (let i = 0; i < 26; i++) C.raw(`<circle cx="${f(690 + C.r() * 280)}" cy="${f(860 + C.r() * 70)}" r="${f(2 + C.r() * 5)}" fill="${C.r() < 0.5 ? '#c8c4c0' : '#4a4644'}" opacity="0.8"/>`);
  for (let i = 0; i < 4; i++) T.skull ? C.raw(`<path d="M${f(720 + i * 60)},${f(880 + (i % 2) * 20)}l${f(24 + i * 4)},-6" stroke="#d8d0c0" stroke-width="6" stroke-linecap="round"/>`) : 0;
  // the old man, kneeling, bent forward over the heap
  const K = T.kneeling(C, [520, 900], 520, { col: '#2a2220', hoodCol: '#2e2420', turn: 1, bow: 0.55 });
  // scorch on the hood's edge
  C.raw(`<path d="M${f(K.head[0] - 30)},${f(K.head[1] + 30)}q10,6 22,0q6,10 18,4" stroke="#0a0606" stroke-width="5" fill="none"/>`);
  // the sieve, held out and tilted toward us so its mesh shows: bones and a ring caught in it, ash sifting through
  const S = [800, 640];
  T.arm(C, [K.sh[0] + 20, K.sh[1] + 20], [S[0] - 110, S[1] + 10], { el: [K.sh[0] + 70, K.sh[1] + 110], w: 38, col: '#2e2624', skin: '#8a7462' });
  C.raw(`<ellipse cx="${S[0]}" cy="${S[1]}" rx="140" ry="74" transform="rotate(-8 ${S[0]} ${S[1]})" fill="#3a3430" stroke="${INK}" stroke-width="6"/>`);
  const cid = 'sv' + C.id_(); C.def(`<clipPath id="${cid}"><ellipse cx="${S[0]}" cy="${S[1]}" rx="124" ry="60" transform="rotate(-8 ${S[0]} ${S[1]})"/></clipPath>`);
  let mesh = ''; for (let k = -140; k <= 140; k += 13) mesh += `M${S[0] + k},${S[1] - 80}l-20,160M${S[0] - 150},${S[1] + k * 0.5}l300,-40`;
  C.raw(`<g clip-path="url(#${cid})"><rect x="${S[0] - 150}" y="${S[1] - 80}" width="300" height="160" fill="#6a6662"/><path d="${mesh}" stroke="#2a2624" stroke-width="2.2"/>`
    + `<path d="M${S[0] - 70},${S[1] + 4}l46,-14M${S[0] - 60},${S[1] - 6}l10,24M${S[0] + 30},${S[1] + 20}l40,-4M${S[0] - 10},${S[1] - 26}l30,10" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${S[0] - 70},${S[1] + 4}l46,-14M${S[0] - 60},${S[1] - 6}l10,24M${S[0] + 30},${S[1] + 20}l40,-4M${S[0] - 10},${S[1] - 26}l30,10" stroke="#e0d8c6" stroke-width="6" stroke-linecap="round"/>`
    + `<ellipse cx="${S[0] + 50}" cy="${S[1] - 18}" rx="15" ry="10" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="${S[0] + 50}" cy="${S[1] - 18}" rx="15" ry="10" fill="none" stroke="#a8acae" stroke-width="4"/></g>`);
  C.raw(`<ellipse cx="${S[0]}" cy="${S[1]}" rx="132" ry="67" transform="rotate(-8 ${S[0]} ${S[1]})" fill="none" stroke="#6a5038" stroke-width="12"/><ellipse cx="${S[0]}" cy="${S[1]}" rx="140" ry="74" transform="rotate(-8 ${S[0]} ${S[1]})" fill="none" stroke="${INK}" stroke-width="4"/>`);
  T.handAt(C, [S[0] + 128, S[1] - 34], [1, -0.4], 34, { skin: '#8a7462', fist: true });
  T.arm(C, [K.sh[0] + 30, K.sh[1] - 10], [S[0] + 120, S[1] - 30], { el: [S[0] - 10, S[1] - 110], w: 36, col: '#2e2624', skin: '#8a7462', hand: false });
  // the ash falling out of the mesh
  for (let i = 0; i < 60; i++) { const x = S[0] - 100 + C.r() * 200, y = S[1] + 50 + C.r() * 200; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 + C.r() * 2.5)}" fill="#b8b4b0" opacity="${(0.4 + C.r() * 0.5).toFixed(2)}"/>`); }
  C.haze(S[0], S[1] + 140, 260, 200, '#c8c4c0', 0.3);
  C.safe('sieve', S[0], S[1]);
  return C.svg();
};
