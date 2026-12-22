// Layout shift on every page at 13 widths, with real device fonts standing in while the web fonts load.
//   python3 make-device-fonts.py   (once)      node browser/cls.test.js [site folder] [report.json]
// cold: empty cache, normal connection   slow: empty cache, fonts and menu script arriving 600 ms after everything else
// repeat: second visit within ten minutes   stale: second visit after the ten-minute cache has expired
const L=require('./lib'),fs=require('fs'),path=require('path');const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'../..')),OUT=process.argv[3];
const W=[320,375,390,412,414,768,820,912,1024,1100,1280,1440,1920],FC=path.join(__dirname,'../.fonts');
const pages=fs.readdirSync(ROOT).filter(f=>f.endsWith('.html'));const old=fs.readFileSync(ROOT+'/index.html','utf8').includes('fonts.googleapis.com');
let extra={};if(old){const F=path.join(__dirname,'../node_modules/@fontsource-variable/'),V={},css=['fraunces','inter'].map(n=>{const file=`/__g/${n}.woff2`;V[file]=fs.readFileSync(F+(n=='fraunces'?'fraunces/files/fraunces-latin-opsz-normal.woff2':'inter/files/inter-latin-wght-normal.woff2'));return `@font-face{font-family:${n[0].toUpperCase()+n.slice(1)};font-weight:400 700;font-display:swap;src:url(${file}) format('woff2')}`}).join('');V['/__g/f.css']=css;
 extra={virtual:V,map:(p,b)=>p.endsWith('.html')?Buffer.from(b.toString().replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/,'<link rel="stylesheet" href="/__g/f.css">')):b}}
const MODES=(process.env.MODES||'cold,slow,repeat,stale').split(',');
(async()=>{const res=[];
for(const prof of['desk','droid']){const b=await L.launch({FONTCONFIG_FILE:FC+'/'+prof+'.conf'},['--font-render-hinting=none'/* letter widths as on phones and Macs, not rounded to whole pixels */]);
 for(const mode of MODES){const s=await L.serve(ROOT,{latency:60,fontDelay:mode=='slow'?600:mode=='cold'?60:0,navDelay:mode=='slow'?600:0,maxAge:mode=='stale'?0:600,...extra});const jobs=[];for(const f of pages)for(const w of W)jobs.push([f,w]);
  await Promise.all([0,1,2,3].map(async()=>{let j;while(j=jobs.shift()){const[f,w]=j,c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:w,height:w<1000?844:900,isMobile:w<1000,hasTouch:w<1000,deviceScaleFactor:w<1000?2:1});await p.evaluateOnNewDocument(()=>{window.S=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)S.push([e.value,e.sources.slice(0,3).map(x=>x.node&&(x.node.id||x.node.className||x.node.nodeName)).join('+')])})).observe({type:'layout-shift',buffered:true})});
   const go=async()=>{await p.goto(s.url+'/'+f,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,250))))};await go();if(mode=='repeat'||mode=='stale')await go();const x=await p.evaluate(()=>S);res.push({f,w,prof,mode,cls:x.reduce((a,e)=>a+e[0],0),src:x.map(e=>e[1]).join(' ; ')});await c.close()}}));s.close()}
 await b.close()}
const q=(a,fn)=>a.reduce((m,x)=>Math.max(m,fn(x)),0);
for(const prof of['desk','droid'])for(const mode of MODES){const v=res.filter(x=>x.prof==prof&&x.mode==mode);console.log(prof.padEnd(6),mode.padEnd(7),'loads',v.length,'avg',(v.reduce((a,x)=>a+x.cls,0)/v.length).toFixed(4),'max',q(v,x=>x.cls).toFixed(3),'over 0.1:',v.filter(x=>x.cls>.1).length,'over 0.05:',v.filter(x=>x.cls>.05).length)}
const top=res.sort((a,b)=>b.cls-a.cls).slice(0,process.env.TOP||12);for(const x of top)console.log(x.cls.toFixed(3),x.f,x.w,x.prof,x.mode,x.src.slice(0,140));
const g=(f,w)=>['desk','droid'].map(p=>q(res.filter(x=>x.f==f&&x.w==w&&x.prof==p),x=>x.cls).toFixed(3)).join(' / ');console.log('homepage 412 (desk / droid):',g('index.html',412),'| refinance 820:',g('refinance-recapitalization.html',820));
if(OUT)fs.writeFileSync(OUT,JSON.stringify(res));process.exitCode=q(res,x=>x.cls)>.1?1:0})().catch(e=>{console.error(e);process.exit(1)});
