// Compares the calculators' currency list with the official ISO 4217 list, and can build a new core version from it.
//
//  1. Download "List One (XML)" from SIX, the ISO 4217 Maintenance Agency:
//     https://www.six-group.com/en/products-services/financial-information/data-standards.html
//  2. Report only:         node tools/update-currencies.mjs list-one.xml
//  3. Build a new version: node tools/update-currencies.mjs list-one.xml --write 1.0.1
//
// Nothing existing is overwritten. See CALCULATOR-STANDARDS.md for the steps that follow --write.
import fs from 'fs';import {createRequire} from 'module';
const require=createRequire(import.meta.url),ROOT=new URL('../',import.meta.url).pathname;
const [xml,flag,next]=process.argv.slice(2);
if(!xml||(flag&&(flag!=='--write'||!/^\d+\.\d+\.\d+$/.test(next||'')))){console.error('Usage: node tools/update-currencies.mjs list-one.xml [--write x.y.z]');process.exit(2)}
const files=fs.readdirSync(ROOT+'calculators').filter(f=>/^finance-core-\d/.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
const latest=files[files.length-1],core=require(ROOT+'calculators/'+latest);
// Codes that are not ordinary national currencies. Must equal the ISO fund flag plus codes with no minor unit.
const EXC={BOV:1,CLF:1,COU:1,CHE:1,CHW:1,MXV:1,UYI:1,UYW:1,USN:1,XAD:1,XDR:1,XUA:1,XSU:1,XBA:1,XBB:1,XBC:1,XBD:1,XTS:1,XXX:1,XAU:1,XAG:1,XPD:1,XPT:1};
// Plain names for countries that ISO lists in formal style.
const CN={'UNITED STATES OF AMERICA (THE)':'United States','UNITED KINGDOM OF GREAT BRITAIN AND NORTHERN IRELAND (THE)':'United Kingdom','KOREA (THE REPUBLIC OF)':'South Korea','KOREA (THE DEMOCRATIC PEOPLE’S REPUBLIC OF)':'North Korea','CONGO (THE DEMOCRATIC REPUBLIC OF THE)':'Democratic Republic of the Congo','CONGO (THE)':'Republic of the Congo','LAO PEOPLE’S DEMOCRATIC REPUBLIC (THE)':'Laos','IRAN (ISLAMIC REPUBLIC OF)':'Iran','VIET NAM':'Vietnam','TANZANIA, UNITED REPUBLIC OF':'Tanzania','TAIWAN (PROVINCE OF CHINA)':'Taiwan','SYRIAN ARAB REPUBLIC':'Syria','RUSSIAN FEDERATION (THE)':'Russia','BOLIVIA (PLURINATIONAL STATE OF)':'Bolivia','VENEZUELA (BOLIVARIAN REPUBLIC OF)':'Venezuela','MOLDOVA (THE REPUBLIC OF)':'Moldova','MICRONESIA (FEDERATED STATES OF)':'Micronesia','FALKLAND ISLANDS (THE) [MALVINAS]':'Falkland Islands','SINT MAARTEN (DUTCH PART)':'Sint Maarten','SAINT MARTIN (FRENCH PART)':'Saint Martin','VIRGIN ISLANDS (BRITISH)':'British Virgin Islands','VIRGIN ISLANDS (U.S.)':'U.S. Virgin Islands','BRUNEI DARUSSALAM':'Brunei','HOLY SEE (THE)':'Vatican City','TIMOR-LESTE':'Timor-Leste','TÜRKİYE':'Türkiye','CÔTE D\'IVOIRE':'Côte d\u2019Ivoire','CÔTE D’IVOIRE':'Côte d\u2019Ivoire','COCOS (KEELING) ISLANDS (THE)':'Cocos (Keeling) Islands','EUROPEAN UNION':'European Union','GUINEA-BISSAU':'Guinea-Bissau','SAO TOME AND PRINCIPE':'São Tomé and Príncipe','HEARD ISLAND AND McDONALD ISLANDS':'Heard and McDonald Islands'};
const tc=s=>s.replace(/ \(THE\)$/,'').trim().toLowerCase().replace(/(^|[\s\-(,])(\S)/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(And|Of|The|Da)\b/g,x=>x.toLowerCase());
const t=fs.readFileSync(xml,'utf8'),dec=s=>s.replace(/&amp;/g,'&').replace(/&apos;/g,"'").replace(/&#x?([0-9a-f]+);/gi,(m,n)=>String.fromCodePoint(parseInt(n,/x/i.test(m)?16:10))).trim();
const published=(t.match(/Pblshd="([^"]+)"/)||[])[1],iso={};
for(const m of t.matchAll(/<CcyNtry>([\s\S]*?)<\/CcyNtry>/g)){const g=k=>dec((m[1].match(new RegExp('<'+k+'(?:\\s[^>]*)?>([^<]*)<'))||[])[1]||'');const c=g('Ccy');if(!c)continue;if(!/^[A-Z]{3}$/.test(c))throw Error('Unexpected code in the SIX file: '+c);(iso[c]=iso[c]||{u:g('CcyMnrUnts'),n:g('CcyNm'),fund:/IsFund="true"/i.test(m[1]),c:[]}).c.push(g('CtryNm'))}
if(!published||Object.keys(iso).length<150){console.error('This does not look like ISO 4217 List One.');process.exit(2)}
const special=Object.keys(iso).filter(k=>iso[k].fund||iso[k].u==='N.A.'),want=Object.keys(iso).filter(k=>!special.includes(k)).sort();
const have=core.currencies.map(c=>c.code),notes=[];
for(const k of special)if(!EXC[k])notes.push('New special code, excluded automatically: '+k+' '+iso[k].n);
for(const k of want){const c=core.byCode[k],pl=iso[k].c.map(x=>CN[x]||tc(x));if(!c)notes.push('ADDED '+k+' '+iso[k].n+', '+iso[k].u+' decimals, '+pl.join('; '));else{if(c.units!==+iso[k].u)notes.push('DECIMALS '+k+': '+c.units+' -> '+iso[k].u);if(c.places.join()!==pl.join())notes.push('COUNTRIES '+k+': '+c.places.join('; ')+' -> '+pl.join('; '))}}
for(const k of have)if(!want.includes(k))notes.push('REMOVED '+k+' '+core.byCode[k].name);
console.log('Site list: '+latest+', '+have.length+' currencies, ISO list published '+core.CURRENCY_SOURCE.published+'\nSIX file:  published '+published+', '+want.length+' currencies after exclusions');
console.log(notes.length?notes.join('\n'):'No differences.');
if(flag){const out=ROOT+'calculators/finance-core-'+next+'.js';if(fs.existsSync(out)){console.error('Version '+next+' already exists. Released versions are never edited.');process.exit(1)}
 const rows=want.map(k=>{const c=core.byCode[k];return{k,n:c?c.name:iso[k].n,u:+iso[k].u,s:c?c.style:'c',c:iso[k].c.map(x=>CN[x]||tc(x)),a:c?c.alias.join(';'):''}});
 const top=have.slice(0,core.frequentCount),col=new Intl.Collator('en');rows.sort((a,b)=>{const i=top.indexOf(a.k),j=top.indexOf(b.k);return i>=0||j>=0?(i<0?99:i)-(j<0?99:j):col.compare(a.n,b.n)});
 if(rows.some(r=>/[|~"\\]/.test(r.n+r.c+r.a)))throw Error('A name contains a separator character.');
 const data=rows.map(r=>[r.k,r.n,r.u,r.s,r.c.join(';'),r.a].join('|')).join('~').replace(/'/g,"\\'"),today=new Date().toISOString().slice(0,10);
 let s=fs.readFileSync(ROOT+'calculators/'+latest,'utf8');const one=(re,v)=>{if((s.match(re)||[]).length!==1&&!re.global)throw Error('Pattern not found: '+re);s=s.replace(re,()=>v)};
 one(/var DATA = '(?:[^'\\]|\\.)*'/,"var DATA = '"+data+"'");one(/published: '[^']*', checked: '[^']*'/,"published: '"+published+"', checked: '"+today+"'");one(/published \d{4}-\d\d-\d\d, checked \d{4}-\d\d-\d\d/,'published '+published+', checked '+today);s=s.split(core.VERSION).join(next);
 fs.writeFileSync(out,s);const units={};want.forEach(k=>units[k]=+iso[k].u);fs.writeFileSync(ROOT+'tests/iso-minor-units.json',JSON.stringify({source:'ISO 4217 List One, SIX, published '+published,units})+'\n');console.log('Wrote calculators/finance-core-'+next+'.js and tests/iso-minor-units.json. New currencies show their code only; check names by hand.')}
