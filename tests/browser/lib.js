// Shared helpers: local web server and Chrome launcher. The site's fonts are self-hosted, so no internet is needed.
const pp=require('puppeteer-core'),http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.mp4':'video/mp4'};
// opt: latency (ms, every file), fontDelay (ms, extra for fonts), navDelay (ms, extra for the menu script), maxAge (seconds; GitHub Pages uses 600), map(path, body) to change a response
exports.serve=(ROOT,opt={})=>new Promise(r=>{const s=http.createServer((q,a)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
 const f=path.join(ROOT,p),virt=opt.virtual&&opt.virtual[p];const ext=path.extname(p),wait=(opt.latency||0)+(ext=='.woff2'?opt.fontDelay||0:0)+(/(site|mobile)-nav/.test(p)?opt.navDelay||0:0);
 const send=()=>{if(!virt&&!fs.existsSync(f)){a.writeHead(404);return a.end()}let b=virt?(Buffer.isBuffer(virt)?virt:Buffer.from(virt)):fs.readFileSync(f);if(opt.map)b=opt.map(p,b);const tag='"'+crypto.createHash('md5').update(b).digest('hex')+'"';
  const h={'content-type':TYPE[ext]||'application/octet-stream',etag:tag,'cache-control':'max-age='+(opt.maxAge===undefined?600:opt.maxAge),'access-control-allow-origin':'*'};if(q.headers['if-none-match']===tag){a.writeHead(304,h);return a.end()}a.writeHead(200,h);a.end(b)};
 wait?setTimeout(send,wait):send()});s.listen(0,()=>r({url:'http://localhost:'+s.address().port,close:()=>{s.close();s.closeAllConnections&&s.closeAllConnections()}}))});
// Outside addresses are blocked, so tests never reach analytics. env lets a test choose the device fonts.
exports.launch=(env={},args=[])=>pp.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost',...args],headless:true,env:{...process.env,...env}});
exports.page=async b=>b.newPage();
