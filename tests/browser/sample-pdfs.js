// Builds sample summaries (Letter and A4) through the real page.  node sample-pdfs.js [name filter]  -> OUT_DIR or ./pdf
const L=require('./lib'),fs=require('fs');const OUT=process.env.OUT_DIR||'pdf';(async()=>{const s=await L.serve(require('path').join(__dirname,'../..')),b=await L.launch();fs.mkdirSync(OUT,{recursive:true});
const J=[ // file,currency,cost,senior,mezz,pref,common,name,place,sizes
['USD-Las-Vegas-Example','USD','50000000','30000000','5000000','5000000','','Sample Mixed-Use Development','Las Vegas, Nevada'],
['EUR-Germany-Example','EUR','9722325','6500000','','1000000','1500000','Sample Residential Project','Berlin, Germany'],
['EUR-Germany-Senior-Only','EUR','9722325','6500000','','','','Sample Residential Project','Berlin, Germany'],
['AED-Dubai-Example','AED','185000000','111000000','18500000','','37000000','Sample Hotel Development','Dubai, United Arab Emirates'],
['USD-Fully-Funded','USD','50000000','30000000','5000000','5000000','10000000','',''],
['USD-Overfunded','USD','10000000','7000000','2000000','1000000','1000000','',''],
['VND-Very-Large','VND','26000000000000','15600000000000','2600000000000','1300000000000','','Sample Resort Development','Da Nang, Vietnam'],
['KWD-Maximum-Long-Names','KWD','999999999999999.999','599999999999999.123','100000000000000.456','99999999999999.789','199999999999999.630','Example Waterfront Mixed-Use Redevelopment Phase Two Including Hospitality, Residential, Retail and Structured Parking Components, Second Amended Budget Version','Donaudampfschifffahrtsgesellschaftsstrasse 123, Beispielhausen an der Donau, Bavaria, Germany'],
['EUR-Percent-Decimals','EUR','9722325.55','','','','','',''],['Blank','USD','','','','','','','']];
const only=process.argv[2];
for(const[f,c,...r]of J){if(only&&!f.includes(only))continue;const p=await L.page(b);await p.goto(s.url+'/capital-stack-calculator.html',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
 await p.focus('#curInput');await p.evaluate(()=>document.getElementById('curInput').select());await p.keyboard.type(c);await p.keyboard.press('Enter');
 const ids=['costNum','seniorNum','mezzNum','prefNum','sponsorNum'];for(let i=0;i<5;i++)if(r[i]){await p.focus('#'+ids[i]);await p.keyboard.type(r[i])}
 await p.evaluate(()=>document.querySelector('.pinfo').open=true);if(r[5]){await p.type('#projName',r[5]);await p.type('#projPlace',r[6])}
 if(f.includes('Percent')){await p.click('#modePct');for(const[i,v]of[['seniorPct','33.3333'],['mezzPct','33.3333'],['sponsorPct','33.3334']]){await p.focus('#'+i);await p.keyboard.type(v)}}
 await p.evaluate(()=>document.activeElement.blur());await new Promise(r=>setTimeout(r,60));await p.evaluate(()=>document.fonts.load('600 20px Fraunces'));
 for(const z of['Letter','A4'])await p.pdf({path:`${OUT}/${f}-${z}.pdf`,format:z,printBackground:false,preferCSSPageSize:false});await p.close()}
await b.close();s.close()})()
