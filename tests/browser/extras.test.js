// Percentages, sliders, print summary, project details, privacy, menu keyboard behaviour, accessibility and overflow.
const L=require('./lib'),fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'../..'),OUT=process.env.OUT_DIR;
let pass=0,fail=0;const eq=(n,a,e)=>{const A=JSON.stringify(a),E=JSON.stringify(e);if(A===E)pass++;else{fail++;console.log('FAIL',n,'\n   got ',A,'\n   want',E)}};const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const s=await L.serve(ROOT,{fonts:true}),b=await L.launch(),errs=[];const U=s.url+'/capital-stack-calculator.html';
const open=async(w=1280,u=U)=>{const p=await b.newPage();await p.setViewport({width:w,height:900,isMobile:w<1000,hasTouch:w<1000});p.on('pageerror',e=>errs.push(e.message));await p.goto(u,{waitUntil:'load'});return p};
const type=async(p,id,v)=>{await p.focus('#'+id);await p.evaluate(i=>document.getElementById(i).select(),id);await p.keyboard.press('Backspace');if(v)await p.keyboard.type(v);await p.evaluate(()=>document.activeElement.blur());await wait(10)};
const cur=async(p,c)=>{await p.focus('#curInput');await p.evaluate(()=>document.getElementById('curInput').select());await p.keyboard.type(c);await p.keyboard.press('Enter')};
const t=(p,...i)=>p.evaluate(i=>i.map(x=>document.getElementById(x).textContent.replace(/\u00a0/g,' ')),i);const v=(p,i)=>p.$eval('#'+i,e=>e.value);
let p=await open();
// exact percentages, not tied to the half-point slider
await cur(p,'EUR');await type(p,'costNum','9722325');await p.click('#modePct');
for(const[x,amt,show]of[['66.8564','€6,499,996.49','66.8564'],['62,5','€6,076,453.13','62.5'],['0.0001','€9.72','0.0001'],['33.3333','€3,240,771.76','33.3333'],['100','€9,722,325','100']]){await type(p,'seniorPct',x);eq('pct '+x,[(await t(p,'legSenior'))[0],await v(p,'seniorPct')],[amt,show])}
for(const[x,re]of[['66.85641',/4 decimal/],['-5',/negative/],['1000',/below 1,000/],['abc',/percentage such as/]]){await type(p,'seniorPct',x);eq('reject '+x,[re.test((await t(p,'seniorPctErr'))[0]),(await t(p,'legSenior'))[0]],[true,'€9,722,325'])}
// touching a slider without moving it changes nothing
await p.click('#modeUsd');await type(p,'seniorNum','6500000.01');await p.click('#modePct');const sl=await p.evaluate(()=>[...document.querySelectorAll('.calcmain input[type=range]')].map(e=>e.id));eq('sliders',sl.length,5);/* 0 = cost, 1 = senior */
await p.focus('#'+sl[1]);await p.evaluate(()=>document.activeElement.blur());eq('slider focus',(await t(p,'legSenior'))[0],'€6,500,000.01');await p.click('#modeUsd');eq('amount kept through modes',await v(p,'seniorNum'),'6,500,000.01');
await p.click('#modePct');await p.focus('#'+sl[1]);await p.keyboard.press('ArrowRight');const n=await v(p,'seniorPct');eq('slider step',[Number(n)*2%1,n>66],[0,true]);await p.click('#modeUsd');
// decimals the currency does not have are announced, not silently dropped
await type(p,'costNum','1000000.55');await cur(p,'JPY');const note=await p.evaluate(()=>{const e=document.getElementById('unitNote');return [e.hidden,e.textContent.length>20]});eq('unit note',note,[false,true]);await cur(p,'EUR');eq('restored',await v(p,'costNum'),'1,000,000.55');eq('note gone',await p.$eval('#unitNote',e=>e.hidden),true);await p.close();
// print summary for the German example; project details stay on the page
p=await open();const reqs=[];p.on('request',q=>reqs.push(q.url()+' '+(q.postData()||'')));const title=await p.title();
await cur(p,'EUR');for(const[i,x]of[['costNum','9722325'],['seniorNum','6500000'],['prefNum','1000000'],['sponsorNum','1500000']])await type(p,i,x);
await p.emulateMediaType('print');const vis=i=>p.evaluate(i=>{const e=document.getElementById(i);return!!(e.offsetWidth&&e.offsetHeight)},i);
eq('blank project rows take no space',[await vis('psName'),await vis('psPlace'),await vis('psCur')],[false,false,true]);await p.emulateMediaType('screen');
await p.evaluate(()=>document.querySelector('.pinfo').open=true);await type(p,'projName','ZQNAME Tower <b>&');await type(p,'projPlace','ZQPLACE, Germany');
await p.emulateMediaType('print');eq('project rows',[await vis('psName'),await vis('psPlace'),(await t(p,'psName'))[0]],[true,true,'ZQNAME Tower <b>&']);
eq('print chrome hidden',await p.evaluate(()=>[...document.querySelectorAll('nav,footer,button,input,.panel,.cta,.ctab')].filter(e=>e.offsetWidth&&e.offsetHeight).map(e=>e.id||e.className||e.nodeName)),[]);
eq('summary figures',await t(p,'psCur','psLTC','psDebt','psEq','ps_senior','ps_seniorP','ps_pref','ps_prefP','ps_sponsor','ps_sponsorP','psTotal','psTotalP','psGap','psCost'),['EUR – Euro','66.86%','66.86%','25.71%','€6,500,000','66.86%','€1,000,000','10.29%','€1,500,000','15.43%','€9,000,000','92.57%','€722,325','€9,722,325']);
eq('same disclaimer as the page',await p.evaluate(()=>{const f=s=>s.replace(/\s+/g,' ').trim();const d=f(document.querySelector('#printSummary .ps-disc').textContent);return f(document.body.textContent).split(d).length-1>=2}),true);
await p.pdf({format:'Letter'});await p.emulateMediaType('screen');
const dl=JSON.stringify(await p.evaluate(()=>window.dataLayer.map(a=>[...a])));const st=await p.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie,location.href,document.title]);
eq('title and address unchanged',[st[4],st[3]],[title,U]);eq('nothing stored',st.slice(0,3),[0,0,'']);
const all=dl+reqs.join()+st.join();for(const x of['ZQNAME','ZQPLACE','9722325','9,722,325','6500000','6,500,000','1500000','722325','722,325','66.86'])eq('not sent: '+x,all.includes(x),false);
console.log('requests after load:',reqs.length,'| events:',dl.match(/calculator_\w+/g).join());
// inputs carry labels
eq('labels',await p.evaluate(()=>[...document.querySelectorAll('.calcmain input')].filter(e=>!(e.labels&&e.labels.length)&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>e.id)),[]);await p.close();
// menu keyboard behaviour on several pages
for(const f of['index.html','capital-stack-calculator.html','construction-loans.html','services.html','bridge-loans.html','mezzanine-financing.html','faq.html'])for(const w of[390,1024]){p=await open(w,s.url+'/'+f);const st=()=>p.evaluate(()=>[document.querySelector('.mnav-toggle').getAttribute('aria-expanded'),document.activeElement.className.includes('mnav-toggle')?'button':!!document.activeElement.closest('.mnav-panel')]);
 await p.focus('.mnav-toggle');await p.keyboard.press('Enter');await wait(320);eq('menu opens '+f+w,await st(),['true',true]);let inside=true;for(let i=0;i<14;i++){await p.keyboard.press('Tab');if((await st())[1]!==true)inside=false}eq('focus stays '+f+w,inside,true);await p.keyboard.press('Escape');eq('escape '+f+w,await st(),['false','button']);
 await wait(320);await p.click('.mnav-toggle');await wait(320);const x=await p.evaluate(()=>{const r=document.querySelector('.mnav-close').getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h.closest('.mnav-close')&&r.width>=44&&r.right<=innerWidth});eq('close button reachable '+f+w,x,true);await p.click('.mnav-close');eq('close '+f+w,await st(),['false','button']);if(OUT&&f=='index.html'){await wait(320);await p.click('.mnav-toggle');await wait(400);await p.screenshot({path:`${OUT}/menu-${w}.png`})};await p.close()}
// overflow and automated accessibility
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
for(const w of[320,375,390,414,768,820,912,1024,1100,1280,1440,1920]){p=await open(w);const ov=async k=>eq(`overflow ${w} ${k}`,await p.evaluate(()=>{const W=document.documentElement.clientWidth;return [document.documentElement.scrollWidth<=W,[...document.querySelectorAll('.calcmain *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.sr')&&(r.right>W+.5||r.left<-.5)}).map(e=>e.id||e.className).slice(0,4)]}),[true,[]]);
 await p.evaluate(()=>document.querySelector('.pinfo').open=true);await cur(p,'EUR');await type(p,'costNum','9722325');await type(p,'seniorNum','6500000');await ov('eur');
 if(OUT&&[390,820,1280].includes(w)){await p.click('#modePct');await (await p.$('.calc')).screenshot({path:`${OUT}/calc-${w}.png`});await p.click('#modeUsd')}
 await cur(p,'KWD');await type(p,'costNum','999999999999999.999');await type(p,'seniorNum','999999999999999.998');await ov('max');await p.click('#modePct');await ov('percent');
 if([320,820,1440].includes(w)){await p.evaluate(axe);const a=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}));eq('axe '+w,a.violations.flatMap(v=>v.nodes.map(n=>v.id+' '+n.target)).filter(x=>!/^link-in-text-block \.(wrap|crumb)/.test(x))/* breadcrumb style is sitewide */,[])}
 await p.close()}
eq('page errors',errs,[]);console.log('PASS',pass,'FAIL',fail);await b.close();s.close();process.exitCode=fail?1:0})().catch(e=>{console.error(e);process.exit(1)});
