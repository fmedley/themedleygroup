/* The Medley Group: shared finance core v1.0.1 (no page access, no network access, no dependencies).
   Exact money arithmetic, percentages, number entry and currency formatting for every calculator.
   Released versions are never edited. Copy to a new version number instead; see CALCULATOR-STANDARDS.md.

   Money is a BigInt count of thousandths of one currency unit (UNIT = 1000), because no supported currency
   has more than three decimal places. Ratios are exact fractions {n, d}. Rounding happens only for display. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else if (typeof BigInt === 'function') root.TMGFinance = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var B = BigInt, Z = B(0), ONE = B(1), TWO = B(2), UNIT = B(1000);
  var MAX_INT_DIGITS = 15, PCT_PLACES = 4, PCT_SCALE = B(1000000);          /* percentages keep 4 decimals: 1 = 1,000,000 */

  /* ---- currencies ----
     Source: ISO 4217 List One, SIX (ISO 4217 Maintenance Agency), published 2026-09-17, checked 2026-12-22.
     Regenerate with tools/update-currencies.mjs. Fund, metal, testing, accounting and settlement codes are excluded.
     Fields: code|name|minor units|display style|countries and territories|extra search terms
     Style: s = symbol only, b = code and symbol (shared symbols), c = code only. */
  var CURRENCY_SOURCE = { list: 'ISO 4217 List One (SIX)', published: '2026-09-17', checked: '2026-12-22' };
  var DATA = 'USD|United States Dollar|2|b|American Samoa;Bonaire, Sint Eustatius and Saba;British Indian Ocean Territory;Ecuador;El Salvador;Guam;Haiti;Marshall Islands;Micronesia;Northern Mariana Islands;Palau;Panama;Puerto Rico;Timor-Leste;Turks and Caicos Islands;United States Minor Outlying Islands;United States;British Virgin Islands;U.S. Virgin Islands|USA;US;America;Turks and Caicos;BVI~EUR|Euro|2|s|Åland Islands;Andorra;Austria;Belgium;Bulgaria;Croatia;Cyprus;Estonia;European Union;Finland;France;French Guiana;French Southern Territories;Germany;Greece;Guadeloupe;Vatican City;Ireland;Italy;Latvia;Lithuania;Luxembourg;Malta;Martinique;Mayotte;Monaco;Montenegro;Netherlands;Portugal;Réunion;Saint Barthélemy;Saint Martin;Saint Pierre and Miquelon;San Marino;Slovakia;Slovenia;Spain|Holland;Kosovo;Eurozone;Euros;St. Barts~GBP|British Pound Sterling|2|s|Guernsey;Isle of Man;Jersey;United Kingdom|UK;England;Scotland;Wales;Northern Ireland;Great Britain;Sterling;London~CAD|Canadian Dollar|2|b|Canada|~CHF|Swiss Franc|2|c|Liechtenstein;Switzerland|Zurich;Geneva~AED|United Arab Emirates Dirham|2|c|United Arab Emirates|Dubai;Abu Dhabi;UAE;Sharjah;Emirates~AUD|Australian Dollar|2|b|Australia;Christmas Island;Cocos (Keeling) Islands;Heard and McDonald Islands;Kiribati;Nauru;Norfolk Island;Tuvalu|~SGD|Singapore Dollar|2|b|Singapore|~HKD|Hong Kong Dollar|2|b|Hong Kong|~MXN|Mexican Peso|2|b|Mexico|~AFN|Afghan Afghani|2|c|Afghanistan|~ALL|Albanian Lek|2|c|Albania|~DZD|Algerian Dinar|2|c|Algeria|~AOA|Angolan Kwanza|2|c|Angola|~ARS|Argentine Peso|2|b|Argentina|~AMD|Armenian Dram|2|c|Armenia|~AWG|Aruban Florin|2|c|Aruba|~AZN|Azerbaijani Manat|2|c|Azerbaijan|~BSD|Bahamian Dollar|2|b|Bahamas|~BHD|Bahraini Dinar|3|c|Bahrain|~BDT|Bangladeshi Taka|2|c|Bangladesh|~BBD|Barbados Dollar|2|b|Barbados|~BYN|Belarusian Ruble|2|c|Belarus|~BZD|Belize Dollar|2|b|Belize|~BMD|Bermudian Dollar|2|b|Bermuda|~BTN|Bhutanese Ngultrum|2|c|Bhutan|~BOB|Bolivian Boliviano|2|c|Bolivia|~BAM|Bosnia and Herzegovina Convertible Mark|2|c|Bosnia and Herzegovina|Bosnia~BWP|Botswanan Pula|2|c|Botswana|~BRL|Brazilian Real|2|s|Brazil|~BND|Brunei Dollar|2|b|Brunei|~BIF|Burundian Franc|0|c|Burundi|~KHR|Cambodian Riel|2|c|Cambodia|~CVE|Cape Verdean Escudo|2|c|Cabo Verde|Cape Verde~XCG|Caribbean Guilder|2|c|Curaçao;Sint Maarten|St. Maarten~KYD|Cayman Islands Dollar|2|b|Cayman Islands|~XAF|Central African CFA Franc|0|c|Cameroon;Central African Republic;Chad;Republic of the Congo;Equatorial Guinea;Gabon|BEAC;Congo Brazzaville~XPF|CFP Franc|0|c|French Polynesia;New Caledonia;Wallis and Futuna|~CLP|Chilean Peso|0|b|Chile|~CNY|Chinese Yuan|2|b|China|Renminbi;RMB~COP|Colombian Peso|2|b|Colombia|~KMF|Comorian Franc|0|c|Comoros|~CDF|Congolese Franc|2|c|Democratic Republic of the Congo|DRC;Congo Kinshasa~CRC|Costa Rican Colón|2|c|Costa Rica|~CUP|Cuban Peso|2|b|Cuba|~CZK|Czech Koruna|2|c|Czechia|Czech Republic~DKK|Danish Krone|2|c|Denmark;Faroe Islands;Greenland|~DJF|Djiboutian Franc|0|c|Djibouti|~DOP|Dominican Peso|2|b|Dominican Republic|~XCD|East Caribbean Dollar|2|b|Anguilla;Antigua and Barbuda;Dominica;Grenada;Montserrat;Saint Kitts and Nevis;Saint Lucia;Saint Vincent and the Grenadines|St. Kitts;St. Vincent;Nevis;Grenadines~EGP|Egyptian Pound|2|c|Egypt|~ERN|Eritrean Nakfa|2|c|Eritrea|~SZL|Eswatini Lilangeni|2|c|Eswatini|Swaziland~ETB|Ethiopian Birr|2|c|Ethiopia|~FKP|Falkland Islands Pound|2|c|Falkland Islands|Malvinas~FJD|Fiji Dollar|2|b|Fiji|~GMD|Gambian Dalasi|2|c|Gambia|~GEL|Georgian Lari|2|c|Georgia|~GHS|Ghanaian Cedi|2|c|Ghana|~GIP|Gibraltar Pound|2|c|Gibraltar|~GTQ|Guatemalan Quetzal|2|c|Guatemala|~GNF|Guinean Franc|0|c|Guinea|~GYD|Guyana Dollar|2|b|Guyana|~HTG|Haitian Gourde|2|c|Haiti|~HNL|Honduran Lempira|2|c|Honduras|~HUF|Hungarian Forint|2|c|Hungary|~ISK|Icelandic Króna|0|c|Iceland|~INR|Indian Rupee|2|s|Bhutan;India|~IDR|Indonesian Rupiah|2|c|Indonesia|~IRR|Iranian Rial|2|c|Iran|~IQD|Iraqi Dinar|3|c|Iraq|~ILS|Israeli New Shekel|2|s|Israel|Sheqel~JMD|Jamaican Dollar|2|b|Jamaica|~JPY|Japanese Yen|0|b|Japan|~JOD|Jordanian Dinar|3|c|Jordan|~KZT|Kazakhstani Tenge|2|c|Kazakhstan|~KES|Kenyan Shilling|2|c|Kenya|~KWD|Kuwaiti Dinar|3|c|Kuwait|~KGS|Kyrgyz Som|2|c|Kyrgyzstan|~LAK|Laotian Kip|2|c|Laos|~LBP|Lebanese Pound|2|c|Lebanon|~LSL|Lesotho Loti|2|c|Lesotho|~LRD|Liberian Dollar|2|b|Liberia|~LYD|Libyan Dinar|3|c|Libya|~MOP|Macanese Pataca|2|c|Macao|Macau~MKD|Macedonian Denar|2|c|North Macedonia|Macedonia~MGA|Malagasy Ariary|2|c|Madagascar|~MWK|Malawian Kwacha|2|c|Malawi|~MYR|Malaysian Ringgit|2|c|Malaysia|~MVR|Maldivian Rufiyaa|2|c|Maldives|~MRU|Mauritanian Ouguiya|2|c|Mauritania|~MUR|Mauritius Rupee|2|c|Mauritius|~MDL|Moldovan Leu|2|c|Moldova|~MNT|Mongolian Tugrik|2|c|Mongolia|~MAD|Moroccan Dirham|2|c|Morocco;Western Sahara|~MZN|Mozambican Metical|2|c|Mozambique|~MMK|Myanmar Kyat|2|c|Myanmar|Burma~NAD|Namibian Dollar|2|b|Namibia|~NPR|Nepalese Rupee|2|c|Nepal|~TWD|New Taiwan Dollar|2|b|Taiwan|~NZD|New Zealand Dollar|2|b|Cook Islands;New Zealand;Niue;Pitcairn;Tokelau|~NIO|Nicaraguan Córdoba|2|c|Nicaragua|~NGN|Nigerian Naira|2|s|Nigeria|~KPW|North Korean Won|2|c|North Korea|~NOK|Norwegian Krone|2|c|Bouvet Island;Norway;Svalbard and Jan Mayen|~OMR|Omani Rial|3|c|Oman|~PKR|Pakistani Rupee|2|c|Pakistan|~PAB|Panamanian Balboa|2|c|Panama|~PGK|Papua New Guinean Kina|2|c|Papua New Guinea|~PYG|Paraguayan Guarani|0|c|Paraguay|~PEN|Peruvian Sol|2|c|Peru|Nuevo Sol~PHP|Philippine Peso|2|s|Philippines|~PLN|Polish Zloty|2|c|Poland|~QAR|Qatari Riyal|2|c|Qatar|Doha~RON|Romanian Leu|2|c|Romania|~RUB|Russian Ruble|2|c|Russia|~RWF|Rwandan Franc|0|c|Rwanda|~SHP|Saint Helena Pound|2|c|Saint Helena, Ascension and Tristan da Cunha|~SVC|Salvadoran Colón|2|c|El Salvador|~WST|Samoan Tala|2|c|Samoa|~STN|São Tomé and Príncipe Dobra|2|c|São Tomé and Príncipe|~SAR|Saudi Riyal|2|c|Saudi Arabia|Riyadh;KSA~RSD|Serbian Dinar|2|c|Serbia|~SCR|Seychelles Rupee|2|c|Seychelles|~SLE|Sierra Leonean Leone|2|c|Sierra Leone|~SBD|Solomon Islands Dollar|2|b|Solomon Islands|~SOS|Somali Shilling|2|c|Somalia|~ZAR|South African Rand|2|c|Lesotho;Namibia;South Africa|RSA~KRW|South Korean Won|0|s|South Korea|Republic of Korea~SSP|South Sudanese Pound|2|c|South Sudan|~LKR|Sri Lankan Rupee|2|c|Sri Lanka|~SDG|Sudanese Pound|2|c|Sudan|~SRD|Surinam Dollar|2|b|Suriname|~SEK|Swedish Krona|2|c|Sweden|~SYP|Syrian Pound|2|c|Syria|~TJS|Tajikistani Somoni|2|c|Tajikistan|~TZS|Tanzanian Shilling|2|c|Tanzania|~THB|Thai Baht|2|s|Thailand|~TOP|Tongan Pa’anga|2|c|Tonga|~TTD|Trinidad and Tobago Dollar|2|b|Trinidad and Tobago|Tobago~TND|Tunisian Dinar|3|c|Tunisia|~TRY|Turkish Lira|2|s|Türkiye|Turkey;Istanbul~TMT|Turkmenistani Manat|2|c|Turkmenistan|~UGX|Ugandan Shilling|0|c|Uganda|~UAH|Ukrainian Hryvnia|2|s|Ukraine|~UYU|Uruguayan Peso|2|b|Uruguay|~UZS|Uzbekistani Som|2|c|Uzbekistan|~VUV|Vanuatu Vatu|0|c|Vanuatu|~VES|Venezuelan Bolívar|2|c|Venezuela|~VED|Venezuelan Digital Bolívar|2|c|Venezuela|~VND|Vietnamese Dong|0|s|Vietnam|~XOF|West African CFA Franc|0|c|Benin;Burkina Faso;Côte d’Ivoire;Guinea-Bissau;Mali;Niger;Senegal;Togo|Ivory Coast;BCEAO~YER|Yemeni Rial|2|c|Yemen|~ZMW|Zambian Kwacha|2|c|Zambia|~ZWG|Zimbabwe Gold|2|c|Zimbabwe|';
  var currencies = [], byCode = {};
  DATA.split('~').forEach(function (r) {
    var f = r.split('|'), c = { code: f[0], name: f[1], units: +f[2], style: f[3], places: f[4] ? f[4].split(';') : [], alias: f[5] ? f[5].split(';') : [] };
    currencies.push(c); byCode[c.code] = c;
  });

  /* ---- exact arithmetic ---- */
  function abs(x) { return x < Z ? -x : x; }
  function divRound(n, d) {                                                  /* nearest, halves away from zero */
    if (d < Z) { n = -n; d = -d; }
    var q = (abs(n) * TWO + d) / (d * TWO);
    return n < Z ? -q : q;
  }
  function step(cur) { return cur.units >= 3 ? ONE : cur.units === 2 ? B(10) : UNIT; }   /* one minor unit */
  function roundMoney(x, cur) { var s = step(cur); return divRound(x, s) * s; }
  function isWhole(x, cur) { return x % step(cur) === Z; }                   /* no more decimals than the currency has */
  function frac(n, d) { return { n: n, d: d }; }
  function addFrac(a, b) { return a.d === b.d ? frac(a.n + b.n, a.d) : frac(a.n * b.d + b.n * a.d, a.d * b.d); }
  /* Split a total across fractional shares so the rounded parts always add up to the rounded total. */
  function allocate(total, shares, cur) {
    var s = step(cur), sum = frac(Z, ONE), used = Z;
    var parts = shares.map(function (f, i) { sum = addFrac(sum, f); var q = total * f.n / (f.d * s); used += q; return { i: i, q: q, r: total * f.n - q * f.d * s, d: f.d }; });
    var left = divRound(total * sum.n, sum.d * s) - used;
    parts.slice().sort(function (a, b) { var x = a.r * b.d, y = b.r * a.d; return x > y ? -1 : x < y ? 1 : a.i - b.i; })
      .forEach(function (p) { if (left > Z && p.r > Z) { p.q += ONE; left -= ONE; } });
    return parts.map(function (p) { return p.q * s; });
  }

  /* ---- display ---- */
  function group(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function number(x, cur) {                                                  /* 12,345,678 or 12,345,678.50 */
    var v = roundMoney(x, cur), a = abs(v), f = (a % UNIT).toString().padStart(3, '0').slice(0, cur.units);
    return (v < Z ? '-' : '') + group((a / UNIT).toString()) + (a % UNIT === Z ? '' : '.' + f);
  }
  var symbols = {};
  function symbol(cur) {                                                     /* from the browser; ISO code if it has none */
    if (cur.style === 'c') return '';
    if (!(cur.code in symbols)) {
      var s = '';
      try { s = new Intl.NumberFormat('en-US', { style: 'currency', currency: cur.code, currencyDisplay: 'narrowSymbol' }).formatToParts(1).filter(function (p) { return p.type === 'currency'; })[0].value; } catch (e) { s = ''; }
      symbols[cur.code] = s === cur.code ? '' : s;
    }
    return symbols[cur.code];
  }
  function money(x, cur) {
    var s = symbol(cur), n = number(x, cur);
    return cur.style === 's' && s ? s + n : cur.code + '\u00a0' + s + n;
  }
  function percent(f) {                                                      /* two decimals at most; never shows a false 0% or 100% */
    if (!f || f.d === Z) return '\u2014';
    var n = f.n, d = f.d, q = divRound(n * B(10000), d);
    if (n > Z && q === Z) return '<0.01%';
    if (q === B(10000) && n < d) return '>99.99%';
    if (q === B(10000) && n > d) return '>100%';
    var c = (q % B(100)).toString().padStart(2, '0').replace(/0+$/, '');
    return group((q / B(100)).toString()) + (c ? '.' + c : '') + '%';
  }
  function percentInput(f) {                                                 /* up to 4 decimals, for entry fields */
    if (!f || f.d === Z) return '';
    var q = divRound(f.n * PCT_SCALE, f.d), c = (q % B(10000)).toString().padStart(4, '0').replace(/0+$/, '');
    return (q / B(10000)).toString() + (c ? '.' + c : '');
  }
  function toNumber(x) { return Number(x) / 1000; }                          /* drawing and sliders only, never for results */
  function fromWhole(n) { return B(Math.round(n)) * UNIT; }
  function ratio(f) { return !f || f.d === Z ? 0 : Number(f.n * B(100000000) / f.d) / 1000000; }  /* percent, drawing only */

  /* ---- number entry: {v: BigInt} or {err: message}. Never guesses at an ambiguous amount. ---- */
  var ALT={'US$':'USD','C$':'CAD NIO','CA$':'CAD','CAN$':'CAD','A$':'AUD','AU$':'AUD','S$':'SGD','HK$':'HKD','NZ$':'NZD','MX$':'MXN','NT$':'TWD','EC$':'XCD','R$':'BRL','FR':'CHF','SFR':'CHF','KR':'SEK NOK DKK ISK','RMB':'CNY','YUAN':'CNY','YEN':'JPY','EURO':'EUR','EUROS':'EUR','DH':'AED MAD','DHS':'AED MAD','RS':'INR PKR LKR MUR NPR SCR','TL':'TRY','RM':'MYR','RP':'IDR','Z\u0141':'PLN','K\u010c':'CZK','FT':'HUF','LEI':'RON MDL','\u20ac':'EUR','\u00a3':'GBP GIP FKP SHP EGP LBP SYP SDG SSP','\u00a5':'JPY CNY','\uffe5':'JPY CNY','\u5186':'JPY','\u5143':'CNY','\u20b9':'INR','\u20aa':'ILS','\u20a9':'KRW KPW','\u20ab':'VND','\u20b1':'PHP CUP','\u20ba':'TRY','\u20b4':'UAH','\u20a6':'NGN','\u0e3f':'THB','\u20bd':'RUB','\u20b8':'KZT','\u20be':'GEL','\u20bc':'AZN','\u20a1':'CRC SVC','\u20b2':'PYG','\u20b5':'GHS','\u20ae':'MNT','\u20ad':'LAK'};
  function affix(t,c){ /* text around the number: '' if acceptable, otherwise a message */
    var bad='';
    t.split(/\s+/).forEach(function(w){
      if(!w||bad)return;
      var u=w.toUpperCase().replace(/\.$/,''),m=u.match(/^([A-Z]{3})(\D)$/),list;
      if(/^(K|M|MN|MM|MIO|MILL?|MILLIONS?|B|BN|BILLIONS?|T|TN|TRILLIONS?|THOUSANDS?|MRD|MILLIONEN|MILLIARDEN|CR|CRORES?|LAKHS?)$/.test(u)){bad='Enter the full amount in digits, for example 12,345,678, without abbreviations such as M or million.';return;}
      if(m&&byCode[m[1]])u=m[1];
      if(byCode[u])list=[u];
      else if(u==='$')list=currencies.filter(function(x){return x.style==='b'&&x.code!=='JPY'&&x.code!=='CNY';}).map(function(x){return x.code;});
      else if(ALT[u])list=ALT[u].split(' ');
      if(!list){bad='Use digits only, for example 12,345,678. "'+w.slice(0,12)+'" was not recognized.';return;}
      if(list.indexOf(c.code)<0)bad='This amount is marked '+(list.length===1?list[0]:w)+' but the project currency is '+c.code+'. No conversion is performed. Change the project currency or enter the amount in '+c.code+'.';
    });
    return bad;
  }
  function groups(s,sep){return s.split(sep).every(function(g,i){return i?/^\d{3}$/.test(g):/^[1-9]\d{0,2}$/.test(g);});}
  function lakh(s){return /^[1-9]\d?(,\d{2})+,\d{3}$/.test(s);}
  function parseAmount(raw,c){
    var GEN='That number format was not recognized. Enter it as 12,345,678 or 12345678, with a period for decimals.';
    var s=String(raw).replace(/[\u00a0\u2007\u2009\u202f\t]/g,' ').replace(/[\u2018\u2019\u02bc`]/g,"'").replace(/[\u2212\u2013\u2014]/g,'-').trim();
    if(!s)return{v:Z};
    s=s.replace(/([.,])-+(?=\D*$)/,'');                      /* European "5.000,-" */
    if(/^\(.*\)$/.test(s)||/^\D*-/.test(s)||/-\s*$/.test(s))return{err:'Amounts cannot be negative.'};
    if(/%/.test(s))return{err:'This field takes an amount. Choose Percent above to enter percentages.'};
    var m=s.match(/^(\D*?)([.,]?\d[\d.,' ]*)(\D*)$/);
    if(!m)return{err:/\d/.test(s)?GEN:'Use digits only, for example 12,345,678.'};
    var pre=m[1].trim(),num=m[2].trim(),suf=m[3].trim();
    if(/[A-Za-z]$/.test(pre)&&num.charAt(0)==='.')num=num.slice(1);   /* "Rs.5000" */
    var af=affix(pre+' '+suf,c);if(af)return{err:af};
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
      if(f.length===3&&/^[1-9]\d{0,2}$/.test(i))return{err:'"'+num+'" could mean '+i+','+f+' or '+i+' and a fraction. Enter '+i+','+f+' for thousands'+(c.units?', or '+i+'.'+(c.units===2?f.slice(0,2):f+'0')+' for a decimal amount.':'.')};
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
    if(i.length>MAX_INT_DIGITS)return{err:'This amount is above the supported maximum of 999,999,999,999,999 ('+MAX_INT_DIGITS+' digits before the decimal).'};
    return{v:B(i+f.padEnd(3,'0'))};
  }
  /* percentages: up to 4 decimals, period or comma. {v: {n, d}} or {err} */
  function parsePercent(raw) {
    var s = String(raw).replace(/[\s\u00a0\u202f]/g, '').replace(/%$/, '').replace(/[\u2212\u2013\u2014]/g, '-');
    if (!s) return { v: frac(Z, PCT_SCALE) };
    if (/^-|-$/.test(s)) return { err: 'Percentages cannot be negative.' };
    var m = s.match(/^(\d*)(?:[.,](\d*))?$/);
    if (!m || !(m[1] || m[2])) return { err: 'Enter a percentage such as 62.5 or 58.7251.' };
    var f = (m[2] || '').replace(/0+$/, ''), i = (m[1] || '0').replace(/^0+(?=\d)/, '');
    if (f.length > PCT_PLACES) return { err: 'Percentages use at most ' + PCT_PLACES + ' decimal places. For an exact figure, switch to Amount.' };
    if (i.length > 3) return { err: 'Enter a percentage below 1,000.' };
    return { v: frac(B(i + f.padEnd(PCT_PLACES, '0')), PCT_SCALE) };
  }

  return { VERSION: '1.0.1', CURRENCY_SOURCE: CURRENCY_SOURCE, UNIT: UNIT, currencies: currencies, byCode: byCode, frequentCount: 10,
    divRound: divRound, step: step, roundMoney: roundMoney, isWhole: isWhole, frac: frac, addFrac: addFrac, allocate: allocate,
    number: number, money: money, symbol: symbol, percent: percent, percentInput: percentInput, toNumber: toNumber, fromWhole: fromWhole, ratio: ratio,
    parseAmount: parseAmount, parsePercent: parsePercent };
});
