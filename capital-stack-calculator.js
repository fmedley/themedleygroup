/* The Medley Group: Capital Stack Calculator. Loaded only by capital-stack-calculator.html; raise ?v= there when this file changes. */
(function(){
  /* Currency table: ISO 4217 List One, published by SIX (the ISO 4217 Maintenance Agency) on 2026-09-17,
     checked 2026-12-22. Fund, precious-metal, testing, accounting and settlement codes are excluded.
     Fields: code|name|ISO minor units|display style|countries and territories|extra search terms
     Display style: s = symbol only, b = code and symbol (shared symbols such as $ and the yen/yuan sign), c = code only. */
  var DATA='USD|United States Dollar|2|b|American Samoa;Bonaire, Sint Eustatius and Saba;British Indian Ocean Territory;Ecuador;El Salvador;Guam;Haiti;Marshall Islands;Micronesia;Northern Mariana Islands;Palau;Panama;Puerto Rico;Timor-Leste;Turks and Caicos Islands;United States Minor Outlying Islands;United States;British Virgin Islands;U.S. Virgin Islands|USA;US;America;Turks and Caicos;BVI~EUR|Euro|2|s|Åland Islands;Andorra;Austria;Belgium;Bulgaria;Croatia;Cyprus;Estonia;European Union;Finland;France;French Guiana;French Southern Territories;Germany;Greece;Guadeloupe;Vatican City;Ireland;Italy;Latvia;Lithuania;Luxembourg;Malta;Martinique;Mayotte;Monaco;Montenegro;Netherlands;Portugal;Réunion;Saint Barthélemy;Saint Martin;Saint Pierre and Miquelon;San Marino;Slovakia;Slovenia;Spain|Holland;Kosovo;Eurozone;Euros;St. Barts~GBP|British Pound Sterling|2|s|Guernsey;Isle of Man;Jersey;United Kingdom|UK;England;Scotland;Wales;Northern Ireland;Great Britain;Sterling;London~CAD|Canadian Dollar|2|b|Canada|~CHF|Swiss Franc|2|c|Liechtenstein;Switzerland|Zurich;Geneva~AED|United Arab Emirates Dirham|2|c|United Arab Emirates|Dubai;Abu Dhabi;UAE;Sharjah;Emirates~AUD|Australian Dollar|2|b|Australia;Christmas Island;Cocos (Keeling) Islands;Heard and McDonald Islands;Kiribati;Nauru;Norfolk Island;Tuvalu|~SGD|Singapore Dollar|2|b|Singapore|~HKD|Hong Kong Dollar|2|b|Hong Kong|~MXN|Mexican Peso|2|b|Mexico|~AFN|Afghan Afghani|2|c|Afghanistan|~ALL|Albanian Lek|2|c|Albania|~DZD|Algerian Dinar|2|c|Algeria|~AOA|Angolan Kwanza|2|c|Angola|~ARS|Argentine Peso|2|b|Argentina|~AMD|Armenian Dram|2|c|Armenia|~AWG|Aruban Florin|2|c|Aruba|~AZN|Azerbaijani Manat|2|c|Azerbaijan|~BSD|Bahamian Dollar|2|b|Bahamas|~BHD|Bahraini Dinar|3|c|Bahrain|~BDT|Bangladeshi Taka|2|c|Bangladesh|~BBD|Barbados Dollar|2|b|Barbados|~BYN|Belarusian Ruble|2|c|Belarus|~BZD|Belize Dollar|2|b|Belize|~BMD|Bermudian Dollar|2|b|Bermuda|~BTN|Bhutanese Ngultrum|2|c|Bhutan|~BOB|Bolivian Boliviano|2|c|Bolivia|~BAM|Bosnia and Herzegovina Convertible Mark|2|c|Bosnia and Herzegovina|Bosnia~BWP|Botswanan Pula|2|c|Botswana|~BRL|Brazilian Real|2|s|Brazil|~BND|Brunei Dollar|2|b|Brunei|~BIF|Burundian Franc|0|c|Burundi|~KHR|Cambodian Riel|2|c|Cambodia|~CVE|Cape Verdean Escudo|2|c|Cabo Verde|Cape Verde~XCG|Caribbean Guilder|2|c|Curaçao;Sint Maarten|St. Maarten~KYD|Cayman Islands Dollar|2|b|Cayman Islands|~XAF|Central African CFA Franc|0|c|Cameroon;Central African Republic;Chad;Republic of the Congo;Equatorial Guinea;Gabon|BEAC;Congo Brazzaville~XPF|CFP Franc|0|c|French Polynesia;New Caledonia;Wallis and Futuna|~CLP|Chilean Peso|0|b|Chile|~CNY|Chinese Yuan|2|b|China|Renminbi;RMB~COP|Colombian Peso|2|b|Colombia|~KMF|Comorian Franc|0|c|Comoros|~CDF|Congolese Franc|2|c|Democratic Republic of the Congo|DRC;Congo Kinshasa~CRC|Costa Rican Colón|2|c|Costa Rica|~CUP|Cuban Peso|2|b|Cuba|~CZK|Czech Koruna|2|c|Czechia|Czech Republic~DKK|Danish Krone|2|c|Denmark;Faroe Islands;Greenland|~DJF|Djiboutian Franc|0|c|Djibouti|~DOP|Dominican Peso|2|b|Dominican Republic|~XCD|East Caribbean Dollar|2|b|Anguilla;Antigua and Barbuda;Dominica;Grenada;Montserrat;Saint Kitts and Nevis;Saint Lucia;Saint Vincent and the Grenadines|St. Kitts;St. Vincent;Nevis;Grenadines~EGP|Egyptian Pound|2|c|Egypt|~ERN|Eritrean Nakfa|2|c|Eritrea|~SZL|Eswatini Lilangeni|2|c|Eswatini|Swaziland~ETB|Ethiopian Birr|2|c|Ethiopia|~FKP|Falkland Islands Pound|2|c|Falkland Islands|Malvinas~FJD|Fiji Dollar|2|b|Fiji|~GMD|Gambian Dalasi|2|c|Gambia|~GEL|Georgian Lari|2|c|Georgia|~GHS|Ghanaian Cedi|2|c|Ghana|~GIP|Gibraltar Pound|2|c|Gibraltar|~GTQ|Guatemalan Quetzal|2|c|Guatemala|~GNF|Guinean Franc|0|c|Guinea|~GYD|Guyana Dollar|2|b|Guyana|~HTG|Haitian Gourde|2|c|Haiti|~HNL|Honduran Lempira|2|c|Honduras|~HUF|Hungarian Forint|2|c|Hungary|~ISK|Icelandic Króna|0|c|Iceland|~INR|Indian Rupee|2|s|Bhutan;India|~IDR|Indonesian Rupiah|2|c|Indonesia|~IRR|Iranian Rial|2|c|Iran|~IQD|Iraqi Dinar|3|c|Iraq|~ILS|Israeli New Shekel|2|s|Israel|Sheqel~JMD|Jamaican Dollar|2|b|Jamaica|~JPY|Japanese Yen|0|b|Japan|~JOD|Jordanian Dinar|3|c|Jordan|~KZT|Kazakhstani Tenge|2|c|Kazakhstan|~KES|Kenyan Shilling|2|c|Kenya|~KWD|Kuwaiti Dinar|3|c|Kuwait|~KGS|Kyrgyz Som|2|c|Kyrgyzstan|~LAK|Laotian Kip|2|c|Laos|~LBP|Lebanese Pound|2|c|Lebanon|~LSL|Lesotho Loti|2|c|Lesotho|~LRD|Liberian Dollar|2|b|Liberia|~LYD|Libyan Dinar|3|c|Libya|~MOP|Macanese Pataca|2|c|Macao|Macau~MKD|Macedonian Denar|2|c|North Macedonia|Macedonia~MGA|Malagasy Ariary|2|c|Madagascar|~MWK|Malawian Kwacha|2|c|Malawi|~MYR|Malaysian Ringgit|2|c|Malaysia|~MVR|Maldivian Rufiyaa|2|c|Maldives|~MRU|Mauritanian Ouguiya|2|c|Mauritania|~MUR|Mauritius Rupee|2|c|Mauritius|~MDL|Moldovan Leu|2|c|Moldova|~MNT|Mongolian Tugrik|2|c|Mongolia|~MAD|Moroccan Dirham|2|c|Morocco;Western Sahara|~MZN|Mozambican Metical|2|c|Mozambique|~MMK|Myanmar Kyat|2|c|Myanmar|Burma~NAD|Namibian Dollar|2|b|Namibia|~NPR|Nepalese Rupee|2|c|Nepal|~TWD|New Taiwan Dollar|2|b|Taiwan|~NZD|New Zealand Dollar|2|b|Cook Islands;New Zealand;Niue;Pitcairn;Tokelau|~NIO|Nicaraguan Córdoba|2|c|Nicaragua|~NGN|Nigerian Naira|2|s|Nigeria|~KPW|North Korean Won|2|c|North Korea|~NOK|Norwegian Krone|2|c|Bouvet Island;Norway;Svalbard and Jan Mayen|~OMR|Omani Rial|3|c|Oman|~PKR|Pakistani Rupee|2|c|Pakistan|~PAB|Panamanian Balboa|2|c|Panama|~PGK|Papua New Guinean Kina|2|c|Papua New Guinea|~PYG|Paraguayan Guarani|0|c|Paraguay|~PEN|Peruvian Sol|2|c|Peru|Nuevo Sol~PHP|Philippine Peso|2|s|Philippines|~PLN|Polish Zloty|2|c|Poland|~QAR|Qatari Riyal|2|c|Qatar|Doha~RON|Romanian Leu|2|c|Romania|~RUB|Russian Ruble|2|c|Russia|~RWF|Rwandan Franc|0|c|Rwanda|~SHP|Saint Helena Pound|2|c|Saint Helena, Ascension and Tristan da Cunha|~SVC|Salvadoran Colón|2|c|El Salvador|~WST|Samoan Tala|2|c|Samoa|~STN|São Tomé and Príncipe Dobra|2|c|São Tomé and Príncipe|~SAR|Saudi Riyal|2|c|Saudi Arabia|Riyadh;KSA~RSD|Serbian Dinar|2|c|Serbia|~SCR|Seychelles Rupee|2|c|Seychelles|~SLE|Sierra Leonean Leone|2|c|Sierra Leone|~SBD|Solomon Islands Dollar|2|b|Solomon Islands|~SOS|Somali Shilling|2|c|Somalia|~ZAR|South African Rand|2|c|Lesotho;Namibia;South Africa|RSA~KRW|South Korean Won|0|s|South Korea|Republic of Korea~SSP|South Sudanese Pound|2|c|South Sudan|~LKR|Sri Lankan Rupee|2|c|Sri Lanka|~SDG|Sudanese Pound|2|c|Sudan|~SRD|Surinam Dollar|2|b|Suriname|~SEK|Swedish Krona|2|c|Sweden|~SYP|Syrian Pound|2|c|Syria|~TJS|Tajikistani Somoni|2|c|Tajikistan|~TZS|Tanzanian Shilling|2|c|Tanzania|~THB|Thai Baht|2|s|Thailand|~TOP|Tongan Pa’anga|2|c|Tonga|~TTD|Trinidad and Tobago Dollar|2|b|Trinidad and Tobago|Tobago~TND|Tunisian Dinar|3|c|Tunisia|~TRY|Turkish Lira|2|s|Türkiye|Turkey;Istanbul~TMT|Turkmenistani Manat|2|c|Turkmenistan|~UGX|Ugandan Shilling|0|c|Uganda|~UAH|Ukrainian Hryvnia|2|s|Ukraine|~UYU|Uruguayan Peso|2|b|Uruguay|~UZS|Uzbekistani Som|2|c|Uzbekistan|~VUV|Vanuatu Vatu|0|c|Vanuatu|~VES|Venezuelan Bolívar|2|c|Venezuela|~VED|Venezuelan Digital Bolívar|2|c|Venezuela|~VND|Vietnamese Dong|0|s|Vietnam|~XOF|West African CFA Franc|0|c|Benin;Burkina Faso;Côte d’Ivoire;Guinea-Bissau;Mali;Niger;Senegal;Togo|Ivory Coast;BCEAO~YER|Yemeni Rial|2|c|Yemen|~ZMW|Zambian Kwacha|2|c|Zambia|~ZWG|Zimbabwe Gold|2|c|Zimbabwe|';
  var TOP=10, LIST=[], BY={};
  DATA.split('~').forEach(function(r){var f=r.split('|');var c={code:f[0],name:f[1],units:+f[2],style:f[3],places:f[4]?f[4].split(';'):[],alias:f[5]?f[5].split(';'):[]};LIST.push(c);BY[c.code]=c;});

  var KEYS=['senior','mezz','pref','sponsor'];
  var LABEL={cost:'Total project cost',senior:'Senior debt',mezz:'Mezzanine debt',pref:'Preferred equity',sponsor:'Common equity'};
  var SLIDER_MAX={senior:90,mezz:50,pref:50,sponsor:100};
  /* Every layer keeps its amount (a) and its percentage of cost (p). Switching modes changes neither one. */
  var S={cost:0,mode:'usd',cur:BY.USD,L:{}}, snap=null, errs={}, engaged=false, lastGapStatus='not_calculated';
  KEYS.forEach(function(k){S.L[k]={a:0,p:0};});

  function $(id){return document.getElementById(id);}
  function ga(name,params){if(typeof window.gtag==='function'){try{window.gtag('event',name,params||{});}catch(e){}}}
  function engage(){if(!engaged){engaged=true;ga('calculator_start',{event_category:'calculator',event_label:'capital_stack'});}}
  var calcTimer;function calcEvent(){clearTimeout(calcTimer);calcTimer=setTimeout(function(){ga('calculator_used',{calculator_name:'capital_stack',financing_gap_status:lastGapStatus});},1200);}

  /* ---------- number and currency formatting ---------- */
  function roundTo(x,u){
    if(!isFinite(x)||Math.abs(x)<1e-6)return 0;
    if(Math.abs(x)*Math.pow(10,u)>9e15)return x;
    var r=Number(Math.round(Number(x+'e'+u))+'e-'+u);
    return r===0?0:r;
  }
  function plain(x){ /* grouped number, with the currency's decimals shown only when they are needed */
    var u=S.cur.units,v=roundTo(x,u),d=(v%1===0)?0:u;
    try{return new Intl.NumberFormat('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).format(v);}
    catch(e){var s=v.toFixed(d).split('.');return s[0].replace(/\B(?=(\d{3})+(?!\d))/g,',')+(s[1]?'.'+s[1]:'');}
  }
  function intlMoney(v,d,disp){return new Intl.NumberFormat('en-US',{style:'currency',currency:S.cur.code,currencyDisplay:disp,minimumFractionDigits:d,maximumFractionDigits:d}).format(v);}
  function money(x){
    var c=S.cur,v=roundTo(x,c.units),d=(v%1===0)?0:c.units,code=c.code+'\u00a0';
    try{
      if(c.style==='s')return intlMoney(v,d,'narrowSymbol');
      if(c.style==='b')return code+intlMoney(v,d,'narrowSymbol');
      return intlMoney(v,d,'code');
    }catch(e){return code+plain(v);} /* browser without this currency or display option: ISO code plus number */
  }
  function pct(p){
    if(p===null||!isFinite(p))return '\u2014';
    if(p>0&&p<0.005)return '<0.01%';
    if(p<100&&p>=99.995)return '>99.99%';
    if(p>100&&p<100.005)return '>100%';
    var v=roundTo(p,2);
    try{return new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(v)+'%';}catch(e){return v+'%';}
  }

  /* ---------- amount parsing: returns {v:number} or {err:message}; never guesses ---------- */
  var ALT={'US$':'USD','C$':'CAD NIO','CA$':'CAD','CAN$':'CAD','A$':'AUD','AU$':'AUD','S$':'SGD','HK$':'HKD','NZ$':'NZD','MX$':'MXN','NT$':'TWD','EC$':'XCD','R$':'BRL','FR':'CHF','SFR':'CHF','KR':'SEK NOK DKK ISK','RMB':'CNY','YUAN':'CNY','YEN':'JPY','EURO':'EUR','EUROS':'EUR','DH':'AED MAD','DHS':'AED MAD','RS':'INR PKR LKR MUR NPR SCR','TL':'TRY','RM':'MYR','RP':'IDR','Z\u0141':'PLN','K\u010c':'CZK','FT':'HUF','LEI':'RON MDL','\u20ac':'EUR','\u00a3':'GBP GIP FKP SHP EGP LBP SYP SDG SSP','\u00a5':'JPY CNY','\uffe5':'JPY CNY','\u5186':'JPY','\u5143':'CNY','\u20b9':'INR','\u20aa':'ILS','\u20a9':'KRW KPW','\u20ab':'VND','\u20b1':'PHP CUP','\u20ba':'TRY','\u20b4':'UAH','\u20a6':'NGN','\u0e3f':'THB','\u20bd':'RUB','\u20b8':'KZT','\u20be':'GEL','\u20bc':'AZN','\u20a1':'CRC SVC','\u20b2':'PYG','\u20b5':'GHS','\u20ae':'MNT','\u20ad':'LAK'};
  function affix(t){ /* text around the number: '' if acceptable, otherwise a message */
    var c=S.cur,bad='';
    t.split(/\s+/).forEach(function(w){
      if(!w||bad)return;
      var u=w.toUpperCase().replace(/\.$/,''),m=u.match(/^([A-Z]{3})(\D)$/),list;
      if(/^(K|M|MN|MM|MIO|MILL?|MILLIONS?|B|BN|BILLIONS?|T|TN|TRILLIONS?|THOUSANDS?|MRD|MILLIONEN|MILLIARDEN|CR|CRORES?|LAKHS?)$/.test(u)){bad='Enter the full amount in digits, for example 12,345,678, without abbreviations such as M or million.';return;}
      if(m&&BY[m[1]])u=m[1];
      if(BY[u])list=[u];
      else if(u==='$')list=LIST.filter(function(x){return x.style==='b'&&x.code!=='JPY'&&x.code!=='CNY';}).map(function(x){return x.code;});
      else if(ALT[u])list=ALT[u].split(' ');
      if(!list){bad='Use digits only, for example 12,345,678. "'+w.slice(0,12)+'" was not recognized.';return;}
      if(list.indexOf(c.code)<0)bad='This amount is marked '+(list.length===1?list[0]:w)+' but the project currency is '+c.code+'. No conversion is performed. Change the project currency or enter the amount in '+c.code+'.';
    });
    return bad;
  }
  function groups(s,sep){return s.split(sep).every(function(g,i){return i?/^\d{3}$/.test(g):/^[1-9]\d{0,2}$/.test(g);});}
  function lakh(s){return /^[1-9]\d?(,\d{2})+,\d{3}$/.test(s);}
  function parseAmount(raw){
    var c=S.cur,GEN='That number format was not recognized. Enter it as 12,345,678 or 12345678, with a period for decimals.';
    var s=String(raw).replace(/[\u00a0\u2007\u2009\u202f\t]/g,' ').replace(/[\u2018\u2019\u02bc`]/g,"'").replace(/[\u2212\u2013\u2014]/g,'-').trim();
    if(!s)return{v:0};
    s=s.replace(/([.,])-+(?=\D*$)/,'');                      /* European "5.000,-" */
    if(/^\(.*\)$/.test(s)||/^\D*-/.test(s)||/-\s*$/.test(s))return{err:'Amounts cannot be negative.'};
    if(/%/.test(s))return{err:'This field takes an amount. Choose Percent above to enter percentages.'};
    var m=s.match(/^(\D*?)([.,]?\d[\d.,' ]*)(\D*)$/);
    if(!m)return{err:/\d/.test(s)?GEN:'Use digits only, for example 12,345,678.'};
    var pre=m[1].trim(),num=m[2].trim(),suf=m[3].trim();
    if(/[A-Za-z]$/.test(pre)&&num.charAt(0)==='.')num=num.slice(1);   /* "Rs.5000" */
    var af=affix(pre+' '+suf);if(af)return{err:af};
    num=num.replace(/[.,' ]$/,'');
    var i=num,f='',D=(num.match(/\./g)||[]).length,C=(num.match(/,/g)||[]).length,sp=/'/.test(num)?"'":(/ /.test(num)?' ':'');
    if(sp){
      var q=num.match(/^([\d' ]+)(?:[.,](\d*))?$/);
      if(!q||!groups(q[1],sp))return{err:GEN};
      i=q[1];f=q[2]||'';
    }else if(D&&C){
      var dec=num.lastIndexOf('.')>num.lastIndexOf(',')?'.':',',oth=dec==='.'?',':'.';
      if((dec==='.'?D:C)!==1)return{err:GEN};
      i=num.slice(0,num.indexOf(dec));f=num.slice(num.indexOf(dec)+1);
      if(!groups(i,oth)&&!(oth===','&&lakh(i)))return{err:GEN};
    }else if(D===1){
      i=num.split('.')[0];f=num.split('.')[1];
      if(f.length===3&&/^[1-9]\d{0,2}$/.test(i))return{err:'"'+num+'" could mean '+i+','+f+' or '+i+' and a fraction. Enter '+i+','+f+' for thousands'+(c.units===2?', or '+i+'.'+f.slice(0,2)+' for a decimal amount.':'.')};
    }else if(D>1){
      if(!groups(num,'.'))return{err:GEN};
    }else if(C===1){
      var a=num.split(',');
      if(!groups(num,',')){i=a[0];f=a[1];}                    /* decimal comma, e.g. 5000,50 */
    }else if(C>1){
      if(!groups(num,',')&&!lakh(num))return{err:GEN};
    }
    i=i.replace(/\D/g,'').replace(/^0+(?=\d)/,'')||'0';f=f.replace(/0+$/,'');
    if(f.length>c.units)return{err:c.units?c.code+' amounts use at most '+c.units+' decimal places.':c.code+' has no decimal places. Enter a whole amount.'};
    if((i==='0'?0:i.length)+f.length>15)return{err:'This amount is too large to calculate exactly. Enter 15 digits or fewer.'};
    return{v:Number(i+'.'+(f||'0'))};
  }

  /* ---------- state changes ---------- */
  function copy(L){var o={};KEYS.forEach(function(k){o[k]={a:L[k].a,p:L[k].p};});return o;}
  /* Project cost: Amount mode holds the layer amounts, Percent mode holds the percentages. Each keystroke is
     worked out from the values in place before editing began, so partial numbers never distort a layer. */
  function setCost(v){
    if(!snap)snap={cost:S.cost,L:copy(S.L)};
    KEYS.forEach(function(k){
      var o=snap.L[k],l=S.L[k],byAmt=snap.cost>0?S.mode==='usd':o.a>0;
      if(byAmt){l.a=o.a;l.p=v>0?o.a/v*100:o.p;}
      else{l.p=o.p;l.a=v>0?v*o.p/100:0;}
    });
    S.cost=v;
  }
  function setAmt(k,v){S.L[k].a=v;S.L[k].p=S.cost>0?v/S.cost*100:0;}
  function setPct(k,p){S.L[k].p=p;S.L[k].a=S.cost>0?S.cost*p/100:0;}

  /* ---------- the financial model (currency-independent) ---------- */
  function compute(){
    var u=S.cur.units,has=S.cost>0,R={cost:roundTo(S.cost,u),a:{},p:{},has:has},sum=0;
    KEYS.forEach(function(k){var l=S.L[k];R.a[k]=roundTo(l.a,u);sum+=R.a[k];R.p[k]=has?l.p:(l.a>0||!(l.p>0)?null:l.p);});
    function add(x,y){return R.p[x]===null&&R.p[y]===null?null:(R.p[x]||0)+(R.p[y]||0);}
    R.total=roundTo(sum,u);                                    /* senior + mezzanine + preferred + common */
    R.gap=has?roundTo(R.cost-R.total,u):0;                     /* project cost - total identified capital */
    R.seniorLTC=R.p.senior;R.debt=add('senior','mezz');R.equity=add('pref','sponsor');
    R.sumPct=has?R.p.senior+R.p.mezz+R.p.pref+R.p.sponsor:null;
    R.gapPct=has?(R.gap===0?0:Math.abs(R.gap)/S.cost*100):null;
    R.status=!has?'not_calculated':R.gap<0?'overfunded':R.gap===0?'fully_funded':'gap_exists';
    return R;
  }

  var ROW={senior:['seniorVal','legSenior','legSeniorPc','legRowSenior','segSenior'],mezz:['mezzVal','legMezz','legMezzPc','legRowMezz','segMezz'],pref:['prefVal','legPref','legPrefPc','legRowPref','segPref'],sponsor:['sponsorVal','legSponsor','legSponsorPc','legRowSponsor','segSponsor']};
  function setText(id,t){var e=$(id);if(e.textContent!==t)e.textContent=t;}
  function sliderScale(v){ /* cost slider: 500 million by default, widening for larger figures */
    var m=5e8,n=[2,2.5,2],i=0;while(v>m){m*=n[i%3];i++;}return m;
  }
  var srTimer;
  function render(){
    var R=compute(),over=R.status==='overfunded',scale=0;
    lastGapStatus=R.status;
    if(R.has)scale=over?100/R.sumPct:1;
    setText('costVal',money(R.cost));
    KEYS.forEach(function(k){
      var id=ROW[k],p=R.p[k],m=money(R.a[k]);
      setText(id[0],pct(p)+' \u00b7 '+m);setText(id[1],m);
      setText(id[2],p===null?'Enter project cost':pct(p)+' of cost');
      $(id[3]).classList.toggle('zero',!(R.a[k]>0));
      $(id[4]).style.height=(R.has?p*scale:0)+'%';$(id[4]).title=LABEL[k]+': '+m+(p===null?'':' ('+pct(p)+' of cost)');
    });
    $('segGap').style.height=(R.status==='gap_exists'?R.gapPct:0)+'%';
    $('segGap').title='Financing gap: '+money(Math.max(R.gap,0))+(R.has?' ('+pct(R.gapPct)+' of cost)':'');
    setText('mSeniorLTC',pct(R.seniorLTC));setText('mDebtLTC',pct(R.debt));setText('mEquity',pct(R.equity));
    setText('totCost',money(R.cost));setText('totCapital',money(R.total)+(R.has?' ('+pct(R.sumPct)+')':''));
    var gapAbs=money(Math.abs(R.gap));
    setText('legGapNm',over?'Excess funding (above project cost)':'Financing gap (still to raise)');
    setText('legGap',R.has?gapAbs:'\u2014');
    setText('legGapPc',R.has?pct(R.gapPct)+' of cost':'Enter project cost');
    $('legRowGap').classList.toggle('zero',R.status==='fully_funded'||!R.has);
    $('gapCard').classList.toggle('isover',over);
    setText('gapLab',over?'Excess funding':'Additional capital required');
    setText('gapBig',R.has?gapAbs:'\u2014');
    $('gapBig').classList.toggle('long',gapAbs.length>17);
    setText('gapSub',!R.has?'Enter the total project cost to calculate ratios and the financing gap'
      :over?'identified capital above total project cost; there is no financing gap'
      :R.status==='fully_funded'?'identified capital equals total project cost'
      :'to be sourced as mezzanine, preferred equity, or additional common equity');
    var oc=$('overCap');
    if(over){oc.hidden=false;setText('overCap','Overfunded: identified capital of '+money(R.total)+' is '+pct(R.sumPct)+' of the '+money(R.cost)+' project cost, an excess of '+gapAbs+'. Reduce one or more layers, or check the project cost.');}
    else{oc.hidden=true;setText('overCap','');}
    /* inputs: never overwrite the field being edited or one that still needs correcting */
    function sync(id,v){var e=$(id);if(document.activeElement!==e&&!errs[id])e.value=v>0?plain(v):'';}
    sync('costNum',S.cost);KEYS.forEach(function(k){sync(k+'Num',S.L[k].a);});
    var cr=$('costRange'),max=sliderScale(S.cost);
    if(+cr.max!==max&&!cr._drag){cr.max=max;cr.step=max/100;}
    cr.value=S.cost;cr.setAttribute('aria-valuetext',money(R.cost));
    KEYS.forEach(function(k){var e=$(k+'Range'),p=R.p[k]||0;e.max=Math.max(SLIDER_MAX[k],Math.min(100,Math.ceil(p)));e.value=p;e.setAttribute('aria-valuetext',pct(R.p[k])+', '+money(R.a[k]));});
    var bad=Object.keys(errs).length>0;$('calcNote').hidden=!bad;
    clearTimeout(srTimer);srTimer=setTimeout(function(){if(engaged)setText('calcStatus',!R.has?'':($('gapLab').textContent+': '+gapAbs+', '+pct(R.gapPct)+' of cost. Senior loan-to-cost '+pct(R.seniorLTC)+'.'));},1000);
  }

  /* ---------- amount fields ---------- */
  function showErr(id,msg){
    var e=$(id),box=$(id+'Err');
    if(msg){errs[id]=1;var k=id.replace('Num',''),v=k==='cost'?S.cost:S.L[k].a;
      box.textContent=msg+' Results still use '+money(v)+'.';box.hidden=false;e.setAttribute('aria-invalid','true');}
    else{delete errs[id];box.textContent='';box.hidden=true;e.removeAttribute('aria-invalid');}
  }
  function bindAmount(id,setter){
    var el=$(id),key=id.replace('Num',''),raw=false,prev='',dirty=false,start=null;
    function restore(){ /* an entry that cannot be read leaves the earlier amount in force, not a half-typed one */
      if(!start)return;if(key==='cost')setCost(start.a);else{S.L[key].a=start.a;S.L[key].p=start.p;}
    }
    function begin(){start=key==='cost'?{a:S.cost}:{a:S.L[key].a,p:S.L[key].p};}
    function commit(final){
      var r=parseAmount(el.value);
      if(r.err){if(final){restore();showErr(id,r.err);render();}return false;}
      showErr(id,'');setter(r.v);render();return true;
    }
    el._recheck=function(){if(errs[id]&&commit(true)&&document.activeElement!==el)el.value='';};
    el.addEventListener('focus',function(){prev=el.value;begin();this.select();});
    el.addEventListener('input',function(e){
      var v=el.value,t=e.inputType||'',pasted=!t||/Paste|Drop|Replacement|Yank/.test(t);
      var cm=function(s){return (s.match(/,/g)||[]).length;};
      engage();dirty=true;if(!start)begin();
      if(!raw&&!pasted&&/,/.test(prev)&&v===prev+','){v=v.replace(/,/g,'')+',';el.value=v;raw=true;} /* decimal comma after a number the tool grouped */
      if(/^\d*$/.test(v))raw=false;
      else if(pasted||/[^\d,]/.test(v)||cm(v)>cm(prev))raw=true;
      if(!raw&&v){ /* plain typing: keep thousands separators tidy and the caret in place */
        var sel=el.selectionStart==null?v.length:el.selectionStart,n=v.slice(0,sel).replace(/\D/g,'').length;
        var out=v.replace(/\D/g,'').replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,','),p=0,c=0;
        if(out!==v){el.value=out;while(p<out.length&&c<n){if(out.charAt(p)!==',')c++;p++;}try{el.setSelectionRange(p,p);}catch(x){}}
      }
      prev=el.value;
      if(commit(pasted))calcEvent();
    });
    function done(){if(dirty){dirty=false;commit(true);}raw=false;snap=null;start=null;}
    el.addEventListener('blur',function(){done();setTimeout(render,0);});
    el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();dirty=true;done();if(!errs[id]){var x=id==='costNum'?S.cost:S.L[id.replace('Num','')].a;el.value=x>0?plain(x):'';prev=el.value;}}});
  }
  bindAmount('costNum',setCost);
  KEYS.forEach(function(k){bindAmount(k+'Num',function(v){setAmt(k,v);});});

  /* ---------- sliders ---------- */
  $('costRange').addEventListener('input',function(){this._drag=true;showErr('costNum','');setCost(+this.value);engage();calcEvent();render();});
  $('costRange').addEventListener('change',function(){this._drag=false;snap=null;render();});
  KEYS.forEach(function(k){$(k+'Range').addEventListener('input',function(){showErr(k+'Num','');setPct(k,+this.value);engage();calcEvent();render();});});

  /* ---------- Amount | Percent ---------- */
  function setMode(m){
    snap=null;S.mode=m;
    $('modePct').classList.toggle('on',m==='pct');$('modeUsd').classList.toggle('on',m==='usd');
    $('modePct').setAttribute('aria-pressed',m==='pct');$('modeUsd').setAttribute('aria-pressed',m==='usd');
    KEYS.forEach(function(k){if(errs[k+'Num'])showErr(k+'Num','');});
    document.querySelectorAll('[data-ctl=pct]').forEach(function(el){el.hidden=(m!=='pct');});
    document.querySelectorAll('[data-ctl=usd]').forEach(function(el){el.hidden=(m!=='usd');});
    render();
  }
  $('modePct').addEventListener('click',function(){setMode('pct');});
  $('modeUsd').addEventListener('click',function(){setMode('usd');});

  /* ---------- project currency (denomination only: amounts are never converted) ---------- */
  function curText(c){return c.code+' \u2013 '+c.name;}
  function applyCurrency(){
    var c=S.cur,eg={cost:'50,000,000',senior:'30,000,000',mezz:'5,000,000',pref:'5,000,000',sponsor:'10,000,000'};
    Object.keys(eg).forEach(function(k){
      var e=$(k+'Num');e.placeholder='e.g. '+money(+eg[k].replace(/,/g,''));
      e.setAttribute('aria-label',LABEL[k]+' in '+c.code+' ('+c.name+')');
    });
    $('costRange').setAttribute('aria-label','Total project cost in '+c.code);
    document.querySelectorAll('.curcode').forEach(function(e){e.textContent=c.code;});
    setText('printCur',curText(c));
  }
  function setCurrency(code,user){
    if(!BY[code])return;
    var changed=S.cur.code!==code;S.cur=BY[code];applyCurrency();
    if(changed)Object.keys(errs).forEach(function(id){$(id)._recheck();});
    snap=null;render();
    if(changed&&user){engage();ga('calculator_currency_select',{calculator_name:'capital_stack',currency_code:code});}
  }

  /* ---------- searchable currency selector (ARIA combobox with listbox popup) ---------- */
  (function(){
    var inp=$('curInput'),box=$('curList'),live=$('curCount'),open=false,opts=[],act=-1;
    function norm(s){s=s.toLowerCase();try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}return s.replace(/\u0142/g,'l').replace(/\u0131/g,'i').replace(/&/g,' and ').replace(/[.\u2019']/g,'').replace(/[^a-z0-9$\u20ac\u00a3]+/g,' ').trim().replace(/\bst\b/g,'saint');}
    LIST.forEach(function(c){c.sn=' '+norm(c.name);c.sp=c.places.concat(c.alias).map(function(p){return[' '+norm(p),p];});});
    function score(c,q){ /* lower is better; 0 = no match */
      var k=c.code.toLowerCase();
      if(k===q)return{s:1};
      for(var i=0;i<c.sp.length;i++)if(c.sp[i][0]===' '+q)return{s:2,w:c.sp[i][1]};
      if(k.indexOf(q)===0)return{s:3};
      if(c.sn.indexOf(' '+q)>=0)return{s:4};
      for(i=0;i<c.sp.length;i++)if(c.sp[i][0].indexOf(' '+q)>=0)return{s:5,w:c.sp[i][1]};
      return null;
    }
    function el(t,cl,tx){var e=document.createElement(t);if(cl)e.className=cl;if(tx)e.textContent=tx;return e;}
    function option(c,why){
      var o=el('li','cc-opt');o.id='cc-'+c.code;o.setAttribute('role','option');o.setAttribute('aria-selected',c===S.cur);
      o.appendChild(el('b','',c.code));var t=el('span','',c.name);if(why)t.appendChild(el('small','',why));o.appendChild(t);
      o.addEventListener('click',function(){choose(c);});o._c=c;opts.push(o);return o;
    }
    function group(title,items){
      var g=el('ul','cc-grp'),h=el('li','cc-h',title);h.id='cc-h'+items[0].code;h.setAttribute('role','presentation');
      g.setAttribute('role','group');g.setAttribute('aria-labelledby',h.id);g.appendChild(h);items.forEach(function(c){g.appendChild(option(c));});return g;
    }
    function build(q){
      box.textContent='';opts=[];act=-1;q=norm(q||'');
      if(!q){
        box.appendChild(group('Frequently used',LIST.slice(0,TOP)));box.appendChild(group('All other currencies (A to Z)',LIST.slice(TOP)));
        opts.forEach(function(o,i){if(o._c===S.cur)act=i;});
      }else{
        var hit=[];LIST.forEach(function(c,i){var m=score(c,q);if(m)hit.push([m.s,i,c,m.w]);});
        hit.sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
        var g=el('ul','cc-grp');g.setAttribute('role','group');g.setAttribute('aria-label','Search results');
        hit.forEach(function(h){g.appendChild(option(h[2],h[3]));});
        if(!hit.length){var n=el('li','cc-none','No matching currency. Try a country, currency name or ISO code.');n.setAttribute('role','option');n.setAttribute('aria-disabled','true');g.appendChild(n);}
        box.appendChild(g);if(hit.length)act=0;
        live.textContent=hit.length?hit.length+(hit.length===1?' currency':' currencies')+' found':'No matching currency';
      }
      mark();
    }
    function mark(){
      opts.forEach(function(o,i){o.classList.toggle('act',i===act);});
      if(act>=0){inp.setAttribute('aria-activedescendant',opts[act].id);
        var o=opts[act],top=o.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop;
        if(top<box.scrollTop+30)box.scrollTop=Math.max(0,top-30);else if(top+o.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=top+o.offsetHeight-box.clientHeight;}
      else inp.removeAttribute('aria-activedescendant');
    }
    function show(q){if(!open){open=true;box.hidden=false;inp.setAttribute('aria-expanded','true');}build(q);}
    function hide(){open=false;box.hidden=true;box.textContent='';opts=[];act=-1;live.textContent='';inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');inp.value=curText(S.cur);}
    function choose(c){setCurrency(c.code,true);hide();try{inp.setSelectionRange(0,0);}catch(e){}}
    inp.addEventListener('focus',function(){this.select();});
    inp.addEventListener('click',function(){if(!open){this.select();show('');}});
    inp.addEventListener('input',function(){show(this.value);});
    inp.addEventListener('blur',function(){hide();});
    inp.addEventListener('keydown',function(e){
      var k=e.key,n=opts.length;
      if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();if(!open){show('');return;}if(n){act=k==='ArrowDown'?(act+1)%n:(act<=0?n-1:act-1);mark();}}
      else if((k==='PageDown'||k==='PageUp')&&open&&n){e.preventDefault();act=Math.max(0,Math.min(n-1,act+(k==='PageDown'?8:-8)));mark();}
      else if(k==='Enter'){e.preventDefault();if(open){if(act>=0)choose(opts[act]._c);}else show('');}
      else if(k==='Escape'&&open){e.preventDefault();hide();this.select();}
    });
    box.addEventListener('mousedown',function(e){e.preventDefault();});   /* keep focus in the field */
    $('curBtn').addEventListener('mousedown',function(e){e.preventDefault();if(open)hide();else{inp.focus();show('');}});
    hide();
  })();

  /* The "Discuss your capital stack" CTA is tracked site-wide as consultation_cta_click (analytics.js). */
  $('printBtn').addEventListener('click',function(){ga('calculator_pdf_download',{event_category:'calculator'});window.print();});
  window.addEventListener('beforeprint',function(){try{$('printDate').textContent=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});}catch(e){}});
  window.addEventListener('pageshow',function(){render();});
  applyCurrency();setMode('usd');
})();
