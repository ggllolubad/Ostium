// A quick look at one resting hero, or a part of it, on mid grey (10 to 40 s):   node art/party/rest/draft.js <id> <out.jpg> [scale 1.5] [x0,y0,x1,y1 in the drawing's own units]
//   node art/party/rest/draft.js --runs <id>     the numbered runs of the STANDING figure (what from().put(bone, number) takes), with its joints
// Needs playwright: export NODE_PATH=$(npm root -g)
'use strict';
const fs = require('fs'), path = require('path'), A = process.argv.slice(2);
const hero = id => { for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.js') && !/^(kit_|check|draft)/.test(f))) { const h = require('./' + f).heroes.find(q => q.key === id); if (h) return h; } throw new Error('no resting hero ' + id + ' here'); };
async function main() {
  if (A[0] === '--runs') { const g = hero(A[1]).standing(); console.log(g.runs().map((r, i) => i + ':' + r.bone).join(' ')); for (const [k, j] of Object.entries(g.joints)) console.log(k, j.pivot.join(','), '<', j.parent); return; }
  const [id, out, sc = '1.5', cr] = A, h = hero(id), s = +sc, c = cr ? cr.split(',').map(Number) : [0, 0, h.w, h.h], v = h.build().svg(), w = c[2] - c[0], t = c[3] - c[1];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * s}" height="${t * s}" viewBox="${c[0]} ${c[1]} ${w} ${t}"><defs>${v.defs}</defs>${v.body}</svg>`, { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.ceil(w * s), height: Math.ceil(t * s) } });
  await p.setContent(`<html><body style="margin:0;background:#706f6c">${svg}</body></html>`); await p.screenshot({ path: path.resolve(out), type: 'jpeg', quality: 92 }); await b.close(); console.log(out, Math.ceil(w * s), Math.ceil(t * s));
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
