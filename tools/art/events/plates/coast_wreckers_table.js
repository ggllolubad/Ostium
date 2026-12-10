'use strict';
// The Wreckers' Table (Stormwrack Coast): three wreckers in oilskins crouched round a hatch cover set on two barrels, a
// drowned captain's goods laid out on it (his sword, his sextant, his sea-coat) and bone dice in the middle; surf behind.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('coast_wreckers_table', { room: 'coast_cove', crop: { cx: 0.5, zoom: 1.35, cy: 0.5, dim: 0.6 }, light: '#d8e0e4' });
  // the shingle they crouch on
  C.raw(`<path d="M-10,720L1210,700L1210,1090L-10,1090Z" fill="#3a3630" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 70; i++) C.raw(`<ellipse cx="${f(C.r() * 1200)}" cy="${f(720 + C.r() * 370)}" rx="${f(5 + C.r() * 12)}" ry="${f(3 + C.r() * 6)}" fill="${C.r() < 0.5 ? '#5a5448' : '#24201c'}" stroke="${INK}" stroke-width="1.5"/>`);
  // the surf behind, a white line breaking
  C.raw(`<path d="M-10,690Q300,660 600,690T1210,680" stroke="#e8eef0" stroke-width="14" fill="none" opacity="0.6"/>`);
  const oil = '#5e5630', oilD = '#3a3620';
  // the wrecker behind the table, facing us, hood up and the face in its shadow
  const back = T.standing(C, [600, 740], 400, { col: oil, turn: 0 });
  C.raw(`<ellipse cx="${back.head[0]}" cy="${back.head[1] + 6}" rx="26" ry="30" fill="#0a0806"/>`);
  // the barrels and the hatch cover laid on them, in perspective
  for (const [x, y] of [[420, 880], [800, 880]]) { C.cel(smooth([[x - 70, y - 130], [x + 70, y - 130], [x + 80, y - 60], [x + 70, y + 10], [x - 70, y + 10], [x - 80, y - 60]], true, 0.4), '#4a3424', { w: 6, shadow: T.shR([x + 10, y - 140]), rim: [-3, -3] });
    for (const dy of [-110, -20]) C.raw(`<path d="M${x - 78},${y + dy}q78,14 156,0" stroke="${INK}" stroke-width="10" fill="none"/><path d="M${x - 78},${y + dy}q78,14 156,0" stroke="#4a4642" stroke-width="5" fill="none"/>`); }
  const H = [[300, 720], [920, 716], [1000, 800], [230, 808]];
  C.cel(poly([H[3], H[2], [H[2][0], H[2][1] + 26], [H[3][0], H[3][1] + 26]]), '#3a2a1c', { w: 5 });
  C.cel(poly(H), '#6a5038', { w: 6, rim: [-3, -3] });
  for (let i = 1; i < 6; i++) { const t = i / 6; C.raw(`<path d="M${f(H[0][0] + (H[1][0] - H[0][0]) * t - (H[0][0] - H[3][0]) * 0)},${f(H[0][1])}L${f(H[3][0] + (H[2][0] - H[3][0]) * t)},${f(H[3][1])}" stroke="#2a1c10" stroke-width="3"/>`); }
  // the captain's goods: the folded sea-coat on the left, the sword across, the sextant on the right, dice mid-table
  C.cel(smooth([[290, 760], [330, 726], [430, 728], [450, 770], [400, 796], [300, 794]], true, 0.4), '#2a3444', { w: 5, shadow: T.shR([380, 726]), rim: [-3, -3] });
  C.raw(`<path d="M320,752l100,6" stroke="#a89060" stroke-width="5" stroke-dasharray="6 10"/>`);
  C.raw(`<path d="M440,770L760,742" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M440,770L760,742" stroke="#a8acb0" stroke-width="7" stroke-linecap="round"/><path d="M760,742l70,-6" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M760,742l70,-6" stroke="#4a3424" stroke-width="9" stroke-linecap="round"/><path d="M752,724l12,40" stroke="${INK}" stroke-width="12"/><path d="M752,724l12,40" stroke="#8a7650" stroke-width="6"/>`);
  C.raw(`<path d="M820,770l60,-40l50,42Z" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><path d="M820,770l60,-40l50,42Z" fill="none" stroke="#8a7650" stroke-width="5" stroke-linejoin="round"/><path d="M820,770q55,24 110,2" fill="none" stroke="${INK}" stroke-width="10"/><path d="M820,770q55,24 110,2" fill="none" stroke="#8a7650" stroke-width="5"/>`);
  for (const [x, y, a] of [[590, 762, 12], [630, 770, -20]]) C.raw(`<g transform="translate(${x},${y}) rotate(${a})"><rect x="-13" y="-13" width="26" height="26" rx="4" fill="#e0d6c0" stroke="${INK}" stroke-width="3.5"/><circle cx="-5" cy="-5" r="3" fill="${INK}"/><circle cx="5" cy="5" r="3" fill="${INK}"/><circle cx="0" cy="0" r="3" fill="${INK}"/></g>`);
  // the two crouched at either end, side on, hoods up
  const crouch = (x, s, turn) => { const k = s, X = v => x + v * turn * k;
    C.cel(smooth([[X(-80), 1000], [X(-100), 900], [X(-70), 800], [X(10), 740], [X(70), 760], [X(90), 860], [X(70), 1000]], true, 0.6), oil, { w: 6, shadow: T.shR([x, 740]), rim: [-4, -4], rimW: 7 });
    C.cel(smooth([[X(40), 1000], [X(60), 930], [X(140), 920], [X(160), 980], [X(130), 1010]], true, 0.5), oilD, { w: 5 });
    T.arm(C, [X(40), 790], [X(150), 830], { el: [X(110), 860], w: 34, col: oil, skin: '#9a8068' });
    T.hood(C, [X(40), 724], 96, { col: oil, turn }); };
  crouch(170, 1.05, 1); crouch(1060, 1.0, -1);
  C.safe('dice', 610, 766);
  return C.svg();
};
