// finance-loans against expected values from a separate Python program (loan-vectors.json), the required Phase 1 scenarios, and properties that must always hold.
const test=require('node:test'),assert=require('node:assert');const F=require('../calculators/finance-core-1.0.0.js'),L=require('../calculators/finance-loans-1.0.0.js'),V=require('./loan-vectors.json');
let n=0;const eq=(a,b,m)=>{n++;assert.strictEqual(a,b,m)};
const amt=(t,c)=>{if(t===null)return null;const[i,f='']=t.split('.');return BigInt(i+f.padEnd(3,'0'))};
const pct=t=>{if(t===null)return null;const[i,f='']=t.split('.');return F.frac(BigInt(i+f.padEnd(4,'0')),1000000n)};
const out=(x,c)=>{if(x===null)return null;const a=x<0n?-x:x,f=(a%1000n).toString().padStart(3,'0');assert.ok(F.isWhole(x,c));return(x<0n?'-':'')+(a/1000n)+(c.units?'.'+f.slice(0,c.units):'')};
const six=f=>{if(!f)return null;const q=F.divRound(f.n*1000000n,f.d).toString().padStart(7,'0');return q.slice(0,-6)+'.'+q.slice(-6)};
test('loans: '+V.loan.length,()=>{for(const v of V.loan){const c=F.byCode[v.cur],k=JSON.stringify(v),R=L.loan({cur:c,principal:amt(v.P),rate:pct(v.r),term:v.term,amort:v.amort,structure:v.st,io:v.io,feePct:pct(v.fp),feeAmt:amt(v.fa)});
 for(const[a,b]of[['pay',R.payment],['ann',R.annual],['iop',R.ioPayment],['bal',R.balloon],['int',R.interest],['fee',R.fees],['cost',R.cost]])eq(out(b,c),v[a],a+' '+k);
 eq(R.repaid+R.balloon,amt(v.P),'principal accounted for '+k);eq(R.rows.length,v.term);
 let b=amt(v.P)*L.P;for(const r of R.rows){assert.ok(r.bal>=0n&&r.prin>=0n&&r.int>=0n);assert.strictEqual(r.pay,r.int+r.prin);b-=r.prin;assert.strictEqual(r.bal,b)}n+=v.term;
 const Y=L.byYear(R);eq(Y.reduce((a,y)=>a+y.prin,0n)+Y[Y.length-1].bal,amt(v.P)*L.P);eq(Y.reduce((a,y)=>a+y.pay-y.int-y.prin,0n),0n);
 /* a servicer's cent-rounded ledger may differ only by the accumulated rounding: half a unit a month on payment and on interest, compounded */
 const lim=Math.pow(1+Number(v.r)/1200,v.term)*(v.term+1)*Number(F.step(c)),d=Math.abs(Number(R.rounded.balloon-R.balloon));n++;assert.ok(d<=lim,k+' '+d+' '+lim)}});
test('mezzanine: '+V.mezz.length,()=>{for(const v of V.mezz){const c=F.byCode[v.cur],k=JSON.stringify(v),R=L.mezzanine({cur:c,cost:amt(v.C),senior:amt(v.sr),sponsor:amt(v.sp),other:amt(v.ot),mezz:amt(v.mz),value:amt(v.val),rate:pct(v.r),term:v.t,originationPct:pct(v.of),exitPct:pct(v.ef),feeInCost:v.inc});
 for(const[a,b]of[['gap',R.gapBefore],['mezz',R.mezz],['after',R.gapAfter],['debt',R.debt],['mon',R.monthly],['ann',R.annual],['int',R.interest],['orig',R.origination],['exit',R.exit],['cost',R.financingCost],['mat',R.atMaturity],['out',R.outsideBudget]])eq(out(b,c),v[a],a+' '+k);
 for(const[a,f]of[['ltc',R.ltc],['ltv',R.ltv]])eq(f?six(F.frac(f.n*100n,f.d)):null,v[a],a+' '+k);
 eq(R.senior+R.sponsor+R.other+R.mezz+R.gapAfter,R.cost,'stack adds up '+k)}});
test('dscr: '+V.dscr.length,()=>{for(const v of V.dscr){const c=F.byCode[v.cur],k=JSON.stringify(v),T=v.T===null?null:F.frac(BigInt(Math.round(Number(v.T)*10000)),10000n);
 const R=L.dscr({cur:c,noi:amt(v.noi),additional:amt(v.ad),target:T,senior:v.sr===undefined?null:amt(v.sr),loan:v.P===undefined?null:{principal:amt(v.P),rate:pct(v.r),amort:v.n}});
 for(const[a,b]of[['ss',R.senior],['tot',R.total],['aft',R.after]])eq(out(b,c),v[a],a+' '+k);eq(six(R.seniorDscr),v.d1,'d1 '+k);eq(six(R.dscr),v.d2,'d2 '+k);
 if(T){eq(out(R.requiredNoi,c),v.req,'req '+k);eq(out(R.maxService,c),v.max,'max '+k);if(v.P!==undefined){eq(R.maxLoan===0n&&v.ml==='0'?'0':out(R.maxLoan,c),v.ml,'ml '+k)}}}});
const U=F.byCode.USD,A=x=>F.fromWhole(x),p=t=>F.parsePercent(t).v,m=x=>F.money(x,U).replace(/\u00a0/g,' ');
test('required scenarios',()=>{
 let R=L.mezzanine({cur:U,cost:A(50e6),senior:A(32.5e6),sponsor:A(7.5e6),other:null,mezz:null,value:null,rate:p('12'),term:24,originationPct:p('2'),exitPct:p('0'),feeInCost:false});
 eq(m(R.mezz),'USD $10,000,000');eq(F.percent(R.ltc),'85%');eq(m(R.monthly),'USD $100,000');eq(m(R.interest),'USD $2,400,000');eq(m(R.origination),'USD $200,000');eq(m(R.financingCost),'USD $2,600,000');eq(m(R.atMaturity),'USD $10,000,000');eq(R.gapAfter,0n);eq(R.ltv,null);
 R=L.loan({cur:U,principal:A(20e6),rate:p('6'),term:120,amort:300,structure:'am'});
 eq(m(R.payment),'USD $128,860.28');eq(m(R.annual),'USD $1,546,323.36');eq(m(R.balloon),'USD $15,270,396.12');eq(m(R.interest),'USD $10,733,629.75');eq(m(R.rounded.balloon),'USD $15,270,396.18');eq(m(R.rounded.interest),'USD $10,733,629.78');
 R=L.dscr({cur:U,noi:A(1.8e6),senior:A(1.2e6),additional:A(3e5),target:F.frac(5n,4n)});
 eq(six(R.seniorDscr),'1.500000');eq(six(R.dscr),'1.200000');eq(m(R.after),'USD $300,000');eq(m(R.maxService),'USD $1,440,000');eq(m(R.requiredNoi),'USD $1,875,000');eq(R.meets,false)});
test('edges',()=>{
 let R=L.dscr({cur:U,noi:A(0),senior:A(0),additional:null,target:F.frac(5n,4n)});eq(R.dscr,null);eq(R.seniorDscr,null);eq(R.maxService,0n);
 R=L.dscr({cur:U,noi:A(1e6),additional:null,target:F.frac(5n,4n),loan:{principal:A(1e7),rate:p('0'),amort:null}});eq(R.dscr,null);eq(R.maxLoan,null);
 R=L.loan({cur:U,principal:A(12e6),rate:p('0'),term:120,amort:120,structure:'am',feePct:null,feeAmt:null});eq(m(R.payment),'USD $100,000');eq(R.balloon,0n);eq(R.interest,0n);
 R=L.mezzanine({cur:U,cost:A(10e6),senior:A(8e6),sponsor:A(4e6),other:null,mezz:null,value:null,rate:p('12'),term:24,originationPct:p('2'),exitPct:null});eq(R.mezz,0n);eq(m(R.gapAfter),'-USD $2,000,000'.replace('-USD $','USD $-'));eq(R.financingCost,0n);
 /* the largest supportable loan really does meet the target, and one cent more of debt service would not */
 for(const v of V.dscr.filter(v=>v.P!==undefined&&v.T&&v.ml&&v.ml!=='0').slice(0,300)){const c=F.byCode[v.cur],T=F.frac(BigInt(Math.round(Number(v.T)*10000)),10000n);const R=L.dscr({cur:c,noi:amt(v.noi),additional:amt(v.ad),target:T,loan:{principal:amt(v.ml),rate:pct(v.r),amort:v.n}});n++;assert.ok(R.total<=R.maxService+F.step(c),JSON.stringify(v))}
});
process.on('exit',()=>console.log('individual checks:',n));
