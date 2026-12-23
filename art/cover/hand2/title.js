// OSTIUM in the game's blackletter for the cover (Cole's title: bone, a blood-red outline, a black edge, the cards' fire on the letters' feet).
//   node title.js <out.svg> cover|social
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '../../..'), [, , OUT, FRAME] = process.argv;
const DEFS = [], f1 = n => Math.round(n * 10) / 10; let u = 0;
const lin = (x1, y1, x2, y2, st) => { const g = 'g' + ++u; DEFS.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`); return `url(#${g})`; };
const blurF = r => { const g = 'b' + ++u; DEFS.push(`<filter id="${g}" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="${r}"/></filter>`); return `url(#${g})`; };
function title(o = {}) {
  const font = fs.readFileSync(path.join(ROOT, 'assets/fonts/UnifrakturMaguntia-Book.ttf')).toString('base64');
  const sc = fs.readFileSync(path.join(ROOT, 'assets/fonts/IMFeENsc28P.ttf')).toString('base64');
  DEFS.push(`<style>@font-face{font-family:'Unifraktur';src:url(data:font/ttf;base64,${font}) format('truetype');}@font-face{font-family:'FellSC';src:url(data:font/ttf;base64,${sc}) format('truetype');}</style>`);
  const { x, y, size, sub, subY, subSize, anchor = 'middle' } = o;
  const fillG = lin(0, y - size * 0.62, 0, y + size * 0.08, [[0, '#f6eddb'], [0.6, '#f0e4cd'], [1, '#ffcf8a']]);
  const t = (extra) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Unifraktur" font-size="${size}" ${extra}>Ostium</text>`;
  let s = '';
  s += `<g filter="${blurF(14)}" opacity="0.85">${t(`fill="#000" stroke="#000" stroke-width="${size * 0.11}" stroke-linejoin="round" transform="translate(6 14)"`)}</g>`;
  s += t(`fill="#050304" stroke="#050304" stroke-width="${f1(size * 0.105)}" stroke-linejoin="round"`);
  s += t(`fill="#961414" stroke="#961414" stroke-width="${f1(size * 0.062)}" stroke-linejoin="round"`);
  s += t(`fill="${fillG}" stroke="${fillG}" stroke-width="${f1(size * 0.022)}" stroke-linejoin="round"`);
  if (sub) s += `<text x="${x}" y="${subY}" text-anchor="${anchor}" font-family="FellSC" font-size="${subSize}" letter-spacing="${f1(subSize * 0.16)}" fill="#e6d3ab" stroke="#050304" stroke-width="${f1(subSize * 0.22)}" paint-order="stroke" stroke-linejoin="round">${sub}</text>`;
  return s;
}

const F = { cover: [1260, 1000, { x: 630, y: 283, size: 362, sub: 'A Dark Fantasy Roguelike Deckbuilder', subY: 330, subSize: 31 }], social: [1280, 640, { x: 318, y: 340, size: 200, sub: 'A Dark Fantasy Roguelike Deckbuilder', subY: 398, subSize: 22 }] }[FRAME], b = title(F[2]);
fs.writeFileSync(OUT, `<svg xmlns="http://www.w3.org/2000/svg" width="${F[0]}" height="${F[1]}" viewBox="0 0 ${F[0]} ${F[1]}"><defs>${DEFS.join('')}</defs>${b}</svg>`);
