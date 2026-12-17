const path=require('path'); process.chdir(process.argv[2]);
const S=require(path.resolve('../samples')), fs=require('fs');
const src=fs.readFileSync('hy_objects.js','utf8');
const famSrc=src.slice(src.indexOf('const FAMILY'), src.indexOf('function familyOf'));
const FAMILY=eval(famSrc.replace('const FAMILY =','(')+')'.replace(/;\s*\)$/,')'));
