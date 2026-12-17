// node snap.js <module.js> <out.png> [args json]: module exports (args) => svg string; renders 1120x612
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const m = require(require('path').resolve(process.argv[2])); const svg = m(JSON.parse(process.argv[4] || 'null'));
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1120, height: 612 } });
  await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
  await pg.screenshot({ path: process.argv[3], clip: { x: 0, y: 0, width: 1120, height: 612 } }); await b.close(); })();
