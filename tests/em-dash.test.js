// Public pages must contain no em dashes, in any encoding, except inside an authorized client testimonial.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const P=/\u2014|\u2015|&mdash;|&horbar;|&#0*821[23];|&#x0*201[45];|\\u201[45]|%E2%80%9[45]/gi;
const pages=fs.readdirSync(R).filter(f=>/\.(html|txt|xml)$/.test(f)||/^(analytics|mobile-nav|site-nav)\.js$/.test(f));
const used=new Set();for(const f of pages.filter(f=>f.endsWith('.html')))for(const m of fs.readFileSync(path.join(R,f),'utf8').matchAll(/src="\/(calculators\/[^"]+\.js)"/g))used.add(m[1]);
test('no em dashes on public pages',()=>{for(const f of pages){const s=fs.readFileSync(path.join(R,f),'utf8').replace(/<blockquote>[\s\S]*?<\/blockquote>/g,'');assert.deepEqual(s.match(P)||[],[],f);}});
test('no em dashes shown by calculator scripts in use',()=>{for(const f of used){const s=fs.readFileSync(path.join(R,f),'utf8').replace(/\[\\u2212\\u2013\\u2014\]/g,'');assert.deepEqual(s.match(P)||[],[],f);}});
