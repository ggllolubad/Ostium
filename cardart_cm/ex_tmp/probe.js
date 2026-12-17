const { rigFig, figOf } = require(process.cwd()+'/rig'), Kit = require(process.cwd()+'/kit');
for (const cls of process.argv.slice(2)) {
  try { const R = rigFig(new Kit.Card('x', { back: false }), cls, {}, { at: [560, 306], scale: 1 });
    console.log(cls, figOf(cls), 'bones:', R.bones().join(','));
    for (const b of R.bones()) { const bb = R.bbox(b); console.log('  ', b, bb.map(v => Math.round(v)).join(' '), 'J', R.J(b).map(Math.round)); }
  } catch (e) { console.log(cls, 'ERR', e.message.slice(0, 200)); }
}
