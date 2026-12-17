'use strict';
// quick render of a scratch module (exports () => svg) to a png: node q.js mod.js out.png
process.env.RD_STYLE = 'grit';
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const svg = require(require('path').resolve(process.argv[2]))();
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1120, height: 612 } });
  await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
  await pg.screenshot({ path: process.argv[3], clip: { x: 0, y: 0, width: 1120, height: 612 } }); await b.close(); })();
