// Calculator behaviour in Chrome: worked examples, every currency, edge cases, selector, fallbacks.
const L=require('./lib'),path=require('path');const ROOT=path.join(__dirname,'../..');const core=require(ROOT+'/calculators/finance-core-1.0.2.js');
let pass=0,fail=0;const log=[];
const eq=(n,a,e)=>{const A=JSON.stringify(a),E=JSON.stringify(e);if(A===E)pass++;else{fail++;console.log('FAIL',n,'\n   got ',A,'\n   want',E)}};
const nb=s=>s.replace(/\u00a0/g,' ');
(async()=>{const s=await L.serve(ROOT),b=await L.launch();const errs=[];
const open=async(w=1200)=>{const p=await b.newPage();await p.setViewport({width:w,height:900});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text())});await p.goto(s.url+'/capital-stack-calculator.html',{waitUntil:'domcontentloaded'});return p};
const type=async(p,id,v,blur=true)=>{await p.focus('#'+id);await p.evaluate(i=>document.getElementById(i).select(),id);await p.keyboard.press('Backspace');if(v)await p.keyboard.type(v);if(blur){await p.evaluate(()=>document.activeElement.blur());await new Promise(r=>setTimeout(r,30))}};
const paste=async(p,id,v)=>{await p.evaluate((i,v)=>{const e=document.getElementById(i);e.focus();e.value=v;e.dispatchEvent(new InputEvent('input',{inputType:'insertFromPaste',data:null,bubbles:true}));e.blur()},id,v);await new Promise(r=>setTimeout(r,30))};
const cur=async(p,c)=>{await p.focus('#curInput');await p.evaluate(()=>document.getElementById('curInput').select());await p.keyboard.type(c);await p.keyboard.press('Enter')};
const get=p=>p.evaluate(()=>{const t=i=>document.getElementById(i).textContent.replace(/\u00a0/g,' ');const v=i=>document.getElementById(i).value;const h=i=>parseFloat(document.getElementById(i).style.height);return{cost:t('totCost'),cap:t('totCapital'),sLTC:t('mSeniorLTC'),debt:t('mDebtLTC'),eq:t('mEquity'),gapL:t('legGapNm'),gap:t('legGap'),gapP:t('legGapPc'),card:t('gapLab')+' '+t('gapBig'),over:document.getElementById('overCap').hidden?'':t('overCap'),leg:['legSenior','legMezz','legPref','legSponsor'].map(t),pc:['legSeniorPc','legMezzPc','legPrefPc','legSponsorPc'].map(t),f:['costNum','seniorNum','mezzNum','prefNum','sponsorNum'].map(v),bar:['segSenior','segMezz','segPref','segSponsor','segGap'].map(h),err:[...document.querySelectorAll('.ferr')].filter(e=>!e.hidden).map(e=>e.textContent.replace(/\u00a0/g,' ')).join('|'),note:!document.getElementById('calcNote').hidden}});
const fill=async(p,a)=>{const ids=['costNum','seniorNum','mezzNum','prefNum','sponsorNum'];for(let i=0;i<5;i++)await type(p,ids[i],String(a[i]))};
const sec=n=>console.log('== '+n);
let p=await open(),g;
sec('Default');g=await get(p);eq('default',[g.cost,g.cap,g.sLTC,g.debt,g.eq,g.gap,g.bar,g.f.join('')],['USD $0','USD $0','-','-','-','-',[0,0,0,0,0],'']);
sec('A');await fill(p,[50000000,30000000,5000000,5000000,10000000]);g=await get(p);console.log(g.cost,g.sLTC,g.debt,g.eq,g.cap,g.card);eq('A',[g.sLTC,g.debt,g.eq,g.cap,g.gap,g.gapP,g.bar],['60%','70%','30%','USD $50,000,000 (100%)','USD $0','0% of cost',[60,10,10,20,0]]);
sec('B');await fill(p,[50000000,30000000,0,0,10000000]);g=await get(p);console.log(g.cost,g.sLTC,g.debt,g.eq,g.cap,g.card,g.gapP);eq('B',[g.sLTC,g.debt,g.eq,g.cap,g.gap,g.gapP,g.bar],['60%','60%','20%','USD $40,000,000 (80%)','USD $10,000,000','20% of cost',[60,0,0,20,20]]);
sec('C');await cur(p,'Germany');await fill(p,['12345678.90',7250000,0,0,0]);g=await get(p);console.log(g.cost,g.sLTC,g.debt,g.eq,g.cap,g.card,g.gapP);eq('C',[g.cost,g.sLTC,g.debt,g.eq,g.cap,g.card,g.gapP],['€12,345,678.90','58.73%','58.73%','0%','€7,250,000 (58.73%)','Additional capital required €5,095,678.90','41.27% of cost']);
await type(p,'prefNum','2000000');await type(p,'sponsorNum','1250000');g=await get(p);console.log('C2',g.card,g.gapP,g.cap,g.eq);eq('C2',[g.gap,g.cap,g.gapP],['€1,845,678.90','€10,500,000 (85.05%)','14.95% of cost']);
sec('D');await cur(p,'USD');await fill(p,[10000000,7000000,2000000,1000000,1000000]);g=await get(p);console.log(g.cap,g.debt,g.eq,g.card,'|',g.over);eq('D',[g.cap,g.debt,g.eq,g.card,g.gapL,/Modeled funding surplus.*surplus of USD \$1,000,000/.test(g.over),Math.round(g.bar.reduce((a,b)=>a+b,0))],['USD $11,000,000 (110%)','90%','20%','Modeled funding surplus USD $1,000,000','Modeled funding surplus (above project cost)',true,100]);
sec('E all currencies');const list=core.currencies.map(c=>[c.code,c.name,String(c.units),c.style]);const iso=Object.fromEntries(Object.entries(require('../iso-minor-units.json').units).map(([k,u])=>[k,{u}]));
await fill(p,[12345678,7250000,0,2000000,1250000]);const strip=x=>x.replace(/[^\d,.% ()a-z]/gi,'').replace(/^[A-Za-z. ]+/,'').trim();
const base=await get(p);let n=0;const samp={};
for(const r of list){await cur(p,r[0]);const h=await get(p);const sh=await p.$eval('#curInput',e=>e.value);
 eq('cur '+r[0]+' shown',sh.slice(0,3),r[0]);eq('pct '+r[0],[h.sLTC,h.debt,h.eq,h.gapP,h.pc,h.bar,h.f],[base.sLTC,base.debt,base.eq,base.gapP,base.pc,base.bar,base.f]);
 const num=x=>x.match(/\d[\d,.]*/)[0];eq('amt '+r[0],[h.cost,h.cap,h.gap,...h.leg].map(num),[base.cost,base.cap,base.gap,...base.leg].map(num));
 // identification: every amount carries ISO code or a distinctive symbol
 if(!h.gap.startsWith(r[0]+' ')&&r[3]!=='s')eq('code '+r[0],h.gap,r[0]);n++;}
console.log(n,'currencies: identical amounts, ratios, bar');
// decimals per minor unit
let decs={0:0,2:0,3:0};for(const r of list){await cur(p,r[0]);const u=+iso[r[0]].u;await type(p,'costNum',u?('1234567.'+'125'.slice(0,u)):'1234567');const h=await get(p);const want='1,234,567'+(u?'.'+'125'.slice(0,u):'');eq('dec '+r[0],h.cost.match(/\d[\d,.]*/)[0],want);decs[u]++;if('USD EUR GBP CHF AED XCD XCG JPY KWD INR CAD CNY BHD VND'.split(' ').includes(r[0]))samp[r[0]]=h.cost}
console.log('decimal precision checked',decs,samp);
// change to zero-decimal and back leaves the stored value intact
await cur(p,'USD');await type(p,'costNum','1000000.55');await cur(p,'JPY');const jp=(await get(p)).cost;await cur(p,'USD');eq('USD>JPY>USD',[jp,(await get(p)).cost],['JPY ¥1,000,001','USD $1,000,000.55']);await p.close();
sec('F edge cases');p=await open();
await type(p,'seniorNum','7250000');g=await get(p);eq('layers before cost',[g.sLTC,g.gap,g.cap,g.leg[0],g.bar],['-','-','USD $7,250,000','USD $7,250,000',[0,0,0,0,0]]);
await type(p,'costNum','12345678');g=await get(p);eq('then cost',[g.sLTC,g.gap],['58.73%','USD $5,095,678']);
await type(p,'costNum','0');g=await get(p);eq('zero cost',[g.sLTC,g.gap,g.f[1],g.over],['-','-','7,250,000','']);
await type(p,'costNum','');g=await get(p);eq('empty',[g.sLTC,g.f[0]],['-','']);
await type(p,'costNum','50000000');await type(p,'seniorNum','60000000');g=await get(p);eq('senior>cost',[g.sLTC,g.f[1],g.card,g.bar],['120%','60,000,000','Modeled funding surplus USD $10,000,000',[100,0,0,0,0]]);
await type(p,'seniorNum','30000000');await type(p,'costNum','60000000');g=await get(p);eq('cost revised keeps debt',[g.f[1],g.sLTC,g.gap],['30,000,000','50%','USD $30,000,000']);
for(const[c,sn,e]of[['425000000','255000000',['60%','USD $170,000,000','40% of cost']],['1000000000','650000000',['65%','USD $350,000,000','35% of cost']],['5000000000','3250000000',['65%','USD $1,750,000,000','35% of cost']],['26000000000000','15600000000000',['60%','USD $10,400,000,000,000','40% of cost']]]){await type(p,'costNum',c);await type(p,'seniorNum',sn);g=await get(p);console.log(c,g.sLTC,g.card,g.gapP);eq('large '+c,[g.sLTC,g.gap,g.gapP],e)}
await type(p,'costNum','50000000');await type(p,'seniorNum','49999999');g=await get(p);eq('near full',[g.sLTC,g.gap,g.gapP],['>99.99%','USD $1','<0.01% of cost']);
// parsing: typed AND pasted
await p.close();p=await open();
const cases=[ // currency,text,expected number string or error regex
['USD','12,345,678','12,345,678'],['USD','$12,345,678','12,345,678'],['USD','US$ 12,345,678.50','12,345,678.50'],['USD','USD 12,345,678','12,345,678'],['USD','12 345 678','12,345,678'],["CHF","12'345'678.50",'12,345,678.50'],['CHF','CHF 12’345’678.—','12,345,678'],
['EUR','12.345.678','12,345,678'],['EUR','12.345.678,50 €','12,345,678.50'],['EUR','€12,345,678.50','12,345,678.50'],['EUR','12 345 678,50 EUR','12,345,678.50'],['EUR','12.345','/could mean/'],['EUR','345.678','/could mean/'],['EUR','12345678,5','12,345,678.50'],['EUR','1.234,56','1,234.56'],['EUR','1,234.56','1,234.56'],['EUR','1,234','1,234'],['EUR','5.000.000,-','5,000,000'],
['EUR','$5,000,000','/marked \\$ but/'],['USD','€5,000,000','/marked EUR but/'],['USD','CAD 5,000,000','/marked CAD but/'],['CAD','$5,000,000','5,000,000'],['CAD','C$5,000,000','5,000,000'],['GBP','£5,000,000','5,000,000'],['BRL','R$ 5.000.000,00','5,000,000'],['SEK','5 000 000 kr','5,000,000'],['PLN','5 000 000,00 zł','5,000,000'],['INR','₹1,23,45,678','12,345,678'],['INR','Rs.5000000','5,000,000'],['JPY','¥5,000,000','5,000,000'],['JPY','5000000.5','/no decimal places/'],['JPY','5,000,000.00','5,000,000'],['KWD','1234567.125','1,234,567.125'],['KWD','1234567.1255','/at most 3/'],['USD','100.555','/could mean/'],['USD','1000.555','/at most 2/'],
['USD','-5000000','/negative/'],['USD','(5,000,000)','/negative/'],['USD','−5','/negative/'],['USD','5m','/full amount/'],['USD','5 million','/full amount/'],['USD','abc','/digits only/'],['USD','1e6','/not recognized/'],['USD','60%','/Percent/'],['USD','1,234,56','/not recognized/'],['USD','1.234.56','/not recognized/'],['USD','12,34.5','/not recognized/'],['USD','1,234.567.8','/not recognized/'],['USD','1234567890123456','/supported maximum/'],['USD','NaN','/digits only/'],['USD','Infinity','/digits only/'],['USD','<b>5</b>','/./'],['USD','0.50','0.50'],['USD','000500','500'],['USD','1000000.50','1,000,000.50']];
for(const how of['paste','type'])for(const[c,t,e]of cases){await cur(p,c);await type(p,'costNum','777');await (how=='paste'?paste(p,'costNum',t):type(p,'costNum',t));g=await get(p);
 if(e[0]=='/'){const ok=new RegExp(e.slice(1,-1)).test(g.err)&&/777/.test(g.cost)&&g.note;eq(how+' '+c+' '+t,ok,true);if(!ok)console.log(JSON.stringify(g.err),g.cost)}else eq(how+' '+c+' '+t,[g.f[0],g.err,g.cost.match(/\d[\d,.]*/)[0]],[e,'',e])}
console.log(cases.length+' formats, each pasted and typed');
await cur(p,'USD');await paste(p,'costNum','€5,000,000');await cur(p,'EUR');g=await get(p);eq('mismatch resolves on currency change',[g.err,g.cost],['','€5,000,000']);await p.close();
sec('Mode + currency switching');p=await open();await cur(p,'EUR');await fill(p,[12345678,7250000,1,2000000,1250000.33]);const b4=await get(p);
await p.evaluate(()=>{for(let i=0;i<1000;i++){document.getElementById('modePct').click();document.getElementById('modeUsd').click()}});const af=await get(p);eq('1000 mode round trips',af,b4);
for(const c of['JPY','KWD','USD','XCG','EUR','CHF','EUR'])await cur(p,c);await p.click('#modePct');await cur(p,'JPY');await cur(p,'EUR');await p.click('#modeUsd');eq('currency+mode mix',await get(p),b4);
// percent mode
await p.close();p=await open();await type(p,'costNum','50000000');await p.click('#modePct');
const sl=(id,v)=>p.evaluate((i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},id,v);
await sl('seniorRange',62.5);await sl('sponsorRange',20);g=await get(p);eq('pct mode',[g.sLTC,g.leg[0],g.gap,g.gapP],['62.5%','USD $31,250,000','USD $8,750,000','17.5% of cost']);
await type(p,'costNum','80000000');g=await get(p);eq('pct mode cost change scales',[g.sLTC,g.leg[0],g.leg[3],g.gap],['62.5%','USD $50,000,000','USD $16,000,000','USD $14,000,000']);
await sl('mezzRange',50);g=await get(p);eq('pct >100',[g.debt,g.card,Math.round(g.bar.reduce((a,b)=>a+b))],['112.5%','Modeled funding surplus USD $26,000,000',100]);
await p.close();p=await open();await p.click('#modePct');await sl('seniorRange',60);await p.click('#modeUsd');await type(p,'costNum','50000000');g=await get(p);eq('pct before cost',[g.f[1],g.gap],['30,000,000','USD $20,000,000']);
await sl('costRange',100000000);g=await get(p);eq('cost slider amount mode',[g.f[1],g.sLTC],['30,000,000','30%']);
await p.close();
sec('Randomized vs exact BigInt');p=await open();let seed=7;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;const pick=a=>a[Math.floor(rnd()*a.length)];let k=0;
const q2=(n,d)=>{let x=(n*10000n*2n+d)/(2n*d);const w=x/100n,f=x%100n;const g=w.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');return g+(f?'.'+f.toString().padStart(2,'0').replace(/0$/,''):'')+'%'};
const pc=(n,d)=>n==0n?'0%':n*20000n<d?'<0.01%':(n<d&&n*100000n>=d*99995n/1n*1n&&n*20000n>=d*19999n)?'>99.99%':(n>d&&(n-d)*20000n<d)?'>100%':q2(n,d);
for(let t=0;t<400;t++){const r=pick(list),u=+iso[r[0]].u;const f=10n**BigInt(u);const mag=pick([1e3,1e6,5e7,1e9,1e11]);const mk0=m=>BigInt(Math.floor(rnd()*m))*f+(u&&rnd()<.4?BigInt(Math.floor(rnd()*Number(f))):0n);const amb=x=>u===3&&x>=f&&x<1000n*f&&x%10n!==0n||u===3&&x>=f&&x<1000n*f&&x%f!==0n;const mk=m=>{let x;do x=mk0(m);while(amb(x)||amb(x+f));return x};
 const C=mk(mag)+f,Ls=[.8,.3,.3,.4].map(x=>rnd()<.25?0n:mk(mag*x));const show=x=>{const w=(x/f).toString(),d=x%f;return w+(d?'.'+d.toString().padStart(u,'0'):'')};const fm=x=>{const[a,b]=show(x).split('.');return a.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(b?'.'+b:'')};
 await cur(p,r[0]);const o=await p.evaluate((vals)=>{['costNum','seniorNum','mezzNum','prefNum','sponsorNum'].forEach((id,i)=>{const e=document.getElementById(id);e.focus();e.value=vals[i];e.dispatchEvent(new InputEvent('input',{inputType:'insertFromPaste',bubbles:true}));e.blur()});},[C,...Ls].map(fm));
 g=await get(p);const T=Ls.reduce((a,b)=>a+b),G=C-T,A=G<0n?-G:G;const N=x=>x.replace(/^[^\d]*/,'').replace(/ \(.*/,'');
 eq('rand '+t+' '+r[0]+' '+[C,...Ls].map(fm),[N(g.cost),N(g.cap),N(g.gap),g.sLTC,g.debt,g.eq,g.gapP,g.gapL.slice(0,3),g.err],[fm(C),fm(T),fm(A),pc(Ls[0],C),pc(Ls[0]+Ls[1],C),pc(Ls[2]+Ls[3],C),pc(A,C)+' of cost',G<0n?'Mod':'Fin','']);k++}
console.log(k,'random stacks');await p.close();
sec('Selector');p=await open();const first=async q=>{await p.focus('#curInput');await p.evaluate(()=>document.getElementById('curInput').select());await p.keyboard.type(q);const r=await p.$$eval('.cc-opt b',e=>e.map(x=>x.textContent));await p.keyboard.press('Escape');return r};
for(const[q,e]of Object.entries({Germany:['EUR'],Dubai:['AED'],Aruba:['AWG'],'Abu Dhabi':['AED'],Bulgaria:['EUR'],'Curaçao':['XCG'],curacao:['XCG'],'st. lucia':['XCD'],Bermuda:['BMD'],Belize:['BZD'],Guyana:['GYD'],Suriname:['SRD'],Panama:['USD','PAB'],xyzzy:[],Brazil:['BRL'],Turkey:['TRY'],'Türkiye':['TRY'],England:['GBP'],Mauritius:['MUR'],zloty:['PLN'],BGN:[],ANG:null,HRK:[],BTC:[],XAU:[]}))if(e)eq('search '+q,(await first(q)).sort(),e.sort());else console.log('ANG ->',await first(q));
eq('UK first',(await first('uk'))[0],'GBP');eq('jpy',(await first('jpy'))[0],'JPY');
await p.click('#curInput');const all=await p.$$eval('.cc-opt b',e=>e.map(x=>x.textContent));eq('count unique',[all.length,new Set(all).size,all.slice(0,10).join()],[155,155,'USD,EUR,GBP,CAD,CHF,AED,AUD,SGD,HKD,MXN']);
await p.keyboard.press('ArrowDown');const ad=await p.$eval('#curInput',e=>e.getAttribute('aria-activedescendant'));await p.keyboard.press('Enter');eq('keyboard pick',[ad,await p.$eval('#curInput',e=>e.value)],['cc-EUR','EUR – Euro']);
await p.keyboard.type('zz');await p.keyboard.press('Tab');eq('tab away restores',await p.$eval('#curInput',e=>[e.value,e.getAttribute('aria-expanded')]),['EUR – Euro','false']);
await p.click('#curBtn');await p.click('#cc-GBP');eq('mouse pick',await p.$eval('#curInput',e=>e.value),'GBP – British Pound Sterling');
eq('placeholder',nb(await p.$eval('#costNum',e=>e.placeholder)),'e.g. £50,000,000');
const evs=await p.evaluate(()=>window.dataLayer.map(a=>JSON.stringify([...a])).filter(x=>/calculator/.test(x)));console.log('GA events',evs.join(' '));
await p.reload({waitUntil:'domcontentloaded'});eq('refresh resets cleanly',await p.$eval('#curInput',e=>e.value),'USD – United States Dollar');await p.close();
sec('Fallbacks');p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>{const O=Intl.NumberFormat;Intl.NumberFormat=function(l,o){if(o&&o.style==='currency')throw new RangeError('x');return new O(l,o)}});await p.goto(s.url+'/capital-stack-calculator.html',{waitUntil:'domcontentloaded'});await cur(p,'EUR');await fill(p,[12345678,7250000,0,0,0]);eq('no currency Intl',(await get(p)).gap,'EUR 5,095,678');await p.close();
p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>{Intl.NumberFormat=undefined});await p.goto(s.url+'/capital-stack-calculator.html',{waitUntil:'domcontentloaded'});await cur(p,'EUR');await fill(p,[12345678,7250000,0,0,0]);g=await get(p);eq('no Intl at all',[g.gap,g.sLTC],['EUR 5,095,678','58.73%']);await p.close();
eq('page errors',errs,[]);console.log('PASS',pass,'FAIL',fail);await b.close();s.close();process.exitCode=fail?1:0})().catch(e=>{console.error(e);process.exit(1)});
