/* The Medley Group: Capital Stack Calculator v2.2.0. Used by capital-stack-calculator.html with finance-core 1.0.0 and finance-ui 1.1.1.
   Nothing typed into the page is stored or sent anywhere. Analytics receives event names, the currency code and a gap status only. */
(function(){
  'use strict';
  var F=self.TMGFinance,UI=self.TMGFinanceUI;
  function $(id){return document.getElementById(id);}
  if(!F||!UI){var w=$('calcNote');if(w){w.textContent='This calculator needs a current web browser. Please update your browser and reload the page.';w.hidden=false;}return;}
  var Z=F.fromWhole(0);
  var KEYS=['senior','mezz','pref','sponsor'];
  var LABEL={cost:'Total project cost',senior:'Senior debt',mezz:'Mezzanine debt',pref:'Preferred equity',sponsor:'Common equity'};
  var COLOR={senior:'#223241',mezz:'#3c5064',pref:'#5f7183',sponsor:'#93a1ab'};
  var SLIDER_MAX={senior:90,mezz:50,pref:50,sponsor:100};
  /* A layer is exactly what was entered: {v} an amount, or {n,d} a fraction of project cost. The other figure is always derived,
     so switching between Amount and Percent, moving focus or changing currency never changes a stored value. */
  var S={cost:Z,mode:'usd',cur:F.byCode.USD,L:{}},snap=null,fields={},editing='',engaged=false,lastGapStatus='not_calculated';
  KEYS.forEach(function(k){S.L[k]={v:Z};});

  function ga(name,params){if(typeof window.gtag==='function'){try{window.gtag('event',name,params||{});}catch(e){}}}
  function engage(){if(!engaged){engaged=true;ga('calculator_start',{event_category:'calculator',event_label:'capital_stack'});}}
  var calcTimer;function calcEvent(){clearTimeout(calcTimer);calcTimer=setTimeout(function(){ga('calculator_used',{calculator_name:'capital_stack',financing_gap_status:lastGapStatus});},1200);}
  function money(x){return F.money(x,S.cur);}

  /* ---------- the financial model ---------- */
  function amounts(){
    var o={},pk=KEYS.filter(function(k){return !('v' in S.L[k]);});
    KEYS.forEach(function(k){if('v' in S.L[k])o[k]=S.L[k].v;});
    var parts=F.allocate(S.cost,pk.map(function(k){return S.L[k];}),S.cur);
    pk.forEach(function(k,i){o[k]=parts[i];});
    return o;
  }
  function share(k){var l=S.L[k];return 'v' in l?(S.cost>Z?F.frac(l.v,S.cost):null):(l.n>Z||S.cost>Z?F.frac(l.n,l.d):null);}
  function add(x,y){return !x&&!y?null:F.addFrac(x||F.frac(Z,F.UNIT),y||F.frac(Z,F.UNIT));}
  function compute(){
    var has=S.cost>Z,a=amounts(),R={cost:S.cost,a:a,p:{},has:has};
    KEYS.forEach(function(k){R.p[k]=share(k);});
    R.total=a.senior+a.mezz+a.pref+a.sponsor;                       /* senior + mezzanine + preferred + common */
    R.gap=has?F.roundMoney(S.cost-R.total,S.cur):Z;                 /* project cost - total modeled capital */
    R.absGap=R.gap<Z?-R.gap:R.gap;
    R.seniorLTC=R.p.senior;                                         /* senior / cost */
    R.debt=add(R.p.senior,R.p.mezz);                                /* (senior + mezzanine) / cost */
    R.equity=add(R.p.pref,R.p.sponsor);                             /* (preferred + common) / cost */
    R.totalPct=has?F.frac(R.total,S.cost):null;
    R.gapPct=has?F.frac(R.absGap,S.cost):null;
    R.status=!has?'not_calculated':R.gap<Z?'overfunded':R.gap===Z?'fully_funded':'gap_exists';
    R.extraDecimals=!F.isWhole(S.cost,S.cur)||KEYS.some(function(k){return !F.isWhole(a[k],S.cur);});
    return R;
  }

  /* ---------- state changes ---------- */
  /* Project cost: Amount mode holds the layer amounts, Percent mode holds the percentages. Each keystroke is worked out from the
     values in place before editing began, so partial numbers never distort a layer. */
  function takeSnap(){return{cost:S.cost,L:Object.assign({},S.L),a:amounts()};}
  function setCost(v){
    if(!snap)snap=takeSnap();
    KEYS.forEach(function(k){
      var l=snap.L[k];
      if(snap.cost>Z){
        if(S.mode==='usd')l={v:snap.a[k]};
        else if('v' in l)l=F.frac(l.v,snap.cost);
      }
      S.L[k]=l;
    });
    S.cost=v;
  }

  /* ---------- screen ---------- */
  var ROW={senior:['seniorVal','legSenior','legSeniorPc','legRowSenior','segSenior'],mezz:['mezzVal','legMezz','legMezzPc','legRowMezz','segMezz'],pref:['prefVal','legPref','legPrefPc','legRowPref','segPref'],sponsor:['sponsorVal','legSponsor','legSponsorPc','legRowSponsor','segSponsor']};
  function setText(id,t){var e=$(id);if(e.textContent!==t)e.textContent=t;}
  function sliderScale(v){var m=5e8,n=[2,2.5,2],i=0;while(v>m){m*=n[i%3];i++;}return m;}   /* 500 million, wider for larger figures */
  var srTimer;
  function render(){
    var R=compute(),over=R.status==='overfunded',pct=F.percent,sum=F.ratio(R.totalPct);
    lastGapStatus=R.status;
    var scale=!R.has?0:over?100/sum:1,gapAbs=money(R.absGap);
    setText('costVal',money(R.cost));
    KEYS.forEach(function(k){
      var id=ROW[k],p=R.p[k],m=money(R.a[k]);
      setText(id[0],pct(p)+' \u00b7 '+m);setText(id[1],m);
      setText(id[2],p?pct(p)+' of cost':'Enter project cost');
      $(id[3]).classList.toggle('zero',!(R.a[k]>Z));
      $(id[4]).style.height=(R.has?F.ratio(p)*scale:0)+'%';$(id[4]).title=LABEL[k]+': '+m+(p?' ('+pct(p)+' of cost)':'');
    });
    $('segGap').style.height=(R.status==='gap_exists'?F.ratio(R.gapPct):0)+'%';
    $('segGap').title='Financing gap: '+(over?money(Z):gapAbs);
    setText('mSeniorLTC',pct(R.seniorLTC));setText('mDebtLTC',pct(R.debt));setText('mEquity',pct(R.equity));
    setText('totCost',money(R.cost));setText('totCapital',money(R.total)+(R.has?' ('+pct(R.totalPct)+')':''));
    setText('legGapNm',over?'Modeled funding surplus (above project cost)':R.status==='fully_funded'?'No modeled funding gap':'Financing gap (still to raise)');
    setText('legGap',R.has?gapAbs:'\u2014');
    setText('legGapPc',R.has?pct(R.gapPct)+' of cost':'Enter project cost');
    $('legRowGap').classList.toggle('zero',R.status==='fully_funded'||!R.has);
    $('gapCard').classList.toggle('isover',over);
    setText('gapLab',over?'Modeled funding surplus':R.status==='fully_funded'?'No modeled funding gap':'Additional capital required');
    setText('gapBig',R.has?gapAbs:'\u2014');$('gapBig').classList.toggle('long',gapAbs.length>17);
    setText('gapSub',!R.has?'Enter the total project cost to calculate ratios and the financing gap'
      :over?'modeled capital above total project cost; there is no modeled funding gap'
      :R.status==='fully_funded'?'modeled capital equals total project cost'
      :'to be sourced as mezzanine, preferred equity, or additional common equity');
    $('overCap').hidden=!over;
    setText('overCap',over?'Modeled funding surplus: modeled capital of '+money(R.total)+' is '+pct(R.totalPct)+' of the '+money(R.cost)+' project cost, a surplus of '+gapAbs+'. Reduce one or more layers, or check the project cost.':'');
    $('unitNote').hidden=!R.extraDecimals;
    setText('unitNote',R.extraDecimals?'Some amounts were entered with more decimals than '+S.cur.code+' uses. They are kept as entered and shown rounded to the nearest '+(S.cur.units?'0.'+'1'.padStart(S.cur.units,'0'):'whole')+' '+S.cur.code+'.':'');
    Object.keys(fields).forEach(function(k){fields[k].sync();});
    var cr=$('costRange'),max=sliderScale(F.toNumber(S.cost));
    if(+cr.max!==max&&!cr._drag){cr.max=max;cr.step=max/100;}
    cr.value=F.toNumber(S.cost);cr.setAttribute('aria-valuetext',money(R.cost));
    KEYS.forEach(function(k){var e=$(k+'Range'),p=F.ratio(R.p[k]);e.max=Math.max(SLIDER_MAX[k],Math.min(100,Math.ceil(p)));e.value=p;e.setAttribute('aria-valuetext',pct(R.p[k])+', '+money(R.a[k]));});
    $('calcNote').hidden=!Object.keys(fields).some(function(k){return fields[k].invalid;});
    summary(R);printGate();
    clearTimeout(srTimer);srTimer=setTimeout(function(){if(engaged)setText('calcStatus',!R.has?'':($('gapLab').textContent+': '+gapAbs+', '+pct(R.gapPct)+' of cost. Senior loan-to-cost '+pct(R.seniorLTC)+'.'));},1000);
  }

  /* ---------- printed summary ---------- */
  function svg(t,a,tx){var e=document.createElementNS('http://www.w3.org/2000/svg',t);for(var k in a)e.setAttribute(k,a[k]);if(tx!=null)e.textContent=tx;return e;}
  function drawStack(R){
    var box=$('psChart'),H=246,W=104,X=1,y=H+1,over=R.status==='overfunded',tot=over?F.ratio(R.totalPct):100;
    box.textContent='';
    KEYS.concat('gap').forEach(function(k){
      var p=k==='gap'?(R.status==='gap_exists'?R.gapPct:null):R.p[k],h=R.has?F.ratio(p)/tot*H:0;
      if(!(h>0))return;
      y-=h;
      box.appendChild(svg('rect',{x:X,y:y.toFixed(2),width:W,height:h.toFixed(2),fill:k==='gap'?'url(#psHatch)':COLOR[k],stroke:'#fff','stroke-width':h>3?1:0}));
      if(h>=15)box.appendChild(svg('text',{x:X+W/2,y:(y+h/2+3.6).toFixed(2),'text-anchor':'middle','font-size':10.5,'font-weight':700,fill:k==='gap'||k==='sponsor'?'#16222d':'#fff'},F.percent(p)));
    });
    box.appendChild(svg('rect',{x:X,y:1,width:W,height:H,fill:'none',stroke:'#223241','stroke-width':1}));
    if(over){var ly=H+1-100/tot*H;box.appendChild(svg('line',{x1:0,x2:W+3,y1:ly,y2:ly,stroke:'#a33a12','stroke-width':2,'stroke-dasharray':'5 3'}));}
    $('psLine').hidden=!over;
  }
  function summary(R){
    var over=R.status==='overfunded',pct=F.percent;
    [['psName','projName'],['psPlace','projPlace']].forEach(function(x){var t=$(x[1]).value.replace(/\s+/g,' ').trim();setText(x[0],t);$(x[0]).parentNode.hidden=!t;});
    setText('psCur',S.cur.code+' \u2013 '+S.cur.name);
    setText('psLTC',pct(R.seniorLTC));setText('psDebt',pct(R.debt));setText('psEq',pct(R.equity));
    KEYS.forEach(function(k){setText('ps_'+k,money(R.a[k]));setText('ps_'+k+'P',pct(R.p[k]));});
    setText('psTotal',money(R.total));
    $('printSummary').classList.toggle('ps-long',Math.max(money(R.total).length,money(R.cost).length)>23);   /* very large amounts stay on one line */
    setText('psTotalP',pct(R.totalPct));
    setText('psCost',money(R.cost));setText('psCostP',R.has?'100%':'\u2014');
    var lab=over?'Modeled funding surplus':R.status==='fully_funded'?'No modeled funding gap':'Remaining financing gap';
    setText('psGapL',lab);setText('psGap',R.has?money(R.absGap):'\u2014');setText('psGapP',pct(R.gapPct));
    $('psGapRow').className=over?'ps-over':'ps-gap';$('psGapSw').style.visibility=R.status==='gap_exists'?'visible':'hidden';
    $('psResult').className='ps-result'+(over?' ps-isover':'');
    setText('psResL',lab);
    setText('psResA',R.has?money(R.absGap):'\u2014');
    setText('psResT',!R.has?'Total project cost has not been entered.'
      :over?'Modeled capital is '+pct(R.gapPct)+' above total project cost.'
      :R.status==='fully_funded'?'Modeled capital equals total project cost.'
      :pct(R.gapPct)+' of total project cost remains to be raised.');
    setText('psNote',R.extraDecimals?$('unitNote').textContent:'');$('psNote').hidden=!R.extraDecimals;
    drawStack(R);
  }
  /* ---------- printing is allowed only when every figure shown matches what is typed ----------
     The button is one route. The browser's own print command is another and cannot be stopped, so while printing is
     blocked the printed page shows the reason and no figures at all. The state is kept current on every change. */
  function problems(){
    var out=[];
    ['cost'].concat(KEYS).forEach(function(k){[k+'Num',k+'Pct'].forEach(function(id){
      var f=fields[id];if(f&&(f.invalid||f.pending))out.push({id:id,text:LABEL[k]+': '+(f.message||'This entry is not finished or cannot be read.')});
    });});
    if(!out.length&&!(S.cost>Z))out.push({id:'costNum',text:'Enter the total project cost.',empty:true});
    return out;
  }
  function printGate(){
    var p=problems(),b=$('printBtn'),stop=$('printStop'),t=!p.length?'':(p[0].empty?'To print a summary: ':'Printing is off until this is corrected. ')+p.map(function(x){return x.text;}).join(' ');
    b.setAttribute('aria-disabled',p.length?'true':'false');
    setText('printStop',t);stop.hidden=!t;stop.classList.toggle('isbad',!!p.length&&!p[0].empty);
    $('printSummary').classList.toggle('ps-blocked',!!p.length);
    setText('psStopText',p.map(function(x){return x.text;}).join(' '));
    return p;
  }
  function flushAll(){Object.keys(fields).forEach(function(k){fields[k].flush();});}
  function stamp(){try{setText('psDate',new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}));}catch(e){}}
  setText('psDisc',document.querySelector('.calc-disc').textContent.trim());
  ['projName','projPlace'].forEach(function(id){$(id).addEventListener('input',function(){summary(compute());});});

  /* ---------- entry fields ---------- */
  /* Starting on one field ends the edit in every other one. Not left to focus and blur events, which do not come in a window without focus. */
  function edit(id){if(editing===id)return;editing=id;Object.keys(fields).forEach(function(k){if(k!==id)fields[k].leave();});snap=null;}
  function field(id,key,isPct){
    fields[id]=UI.entryField({
      input:$(id),error:$(key+(isPct?'PctErr':'NumErr')),group:!isPct,
      parse:isPct?F.parsePercent:function(t){return F.parseAmount(t,S.cur);},
      read:function(){
        if(isPct){var p=share(key);return p&&p.n>Z?F.percentInput(p):'';}
        var x=key==='cost'?S.cost:amounts()[key];return x>Z?F.number(x,S.cur):'';
      },
      begin:function(){return key==='cost'?S.cost:S.L[key];},
      restore:function(s){if(key==='cost')setCost(s);else S.L[key]=s;},
      apply:function(v){if(key==='cost')setCost(v);else S.L[key]=isPct?v:{v:v};},
      describe:function(){return isPct?F.percent(share(key)||F.frac(Z,F.UNIT)):money(key==='cost'?S.cost:amounts()[key]);},
      end:function(){snap=null;editing='';},onEdit:function(){edit(id);engage();},onResult:calcEvent,render:render
    });
  }
  field('costNum','cost');
  KEYS.forEach(function(k){field(k+'Num',k);field(k+'Pct',k,true);});

  /* ---------- sliders: they change a value only when moved ---------- */
  $('costRange').addEventListener('input',function(){this._drag=true;fields.costNum.clearError();setCost(F.fromWhole(+this.value));engage();calcEvent();render();});
  $('costRange').addEventListener('change',function(){this._drag=false;snap=null;render();});
  KEYS.forEach(function(k){$(k+'Range').addEventListener('input',function(){fields[k+'Num'].clearError();fields[k+'Pct'].clearError();S.L[k]=F.parsePercent(this.value).v;engage();calcEvent();render();});});

  /* ---------- Amount | Percent ---------- */
  function setMode(m){
    snap=null;S.mode=m;
    $('modePct').classList.toggle('on',m==='pct');$('modeUsd').classList.toggle('on',m==='usd');
    $('modePct').setAttribute('aria-pressed',m==='pct');$('modeUsd').setAttribute('aria-pressed',m==='usd');
    KEYS.forEach(function(k){fields[k+'Num'].clearError();fields[k+'Pct'].clearError();});
    document.querySelectorAll('[data-ctl=pct]').forEach(function(el){el.hidden=(m!=='pct');});
    document.querySelectorAll('[data-ctl=usd]').forEach(function(el){el.hidden=(m!=='usd');});
    render();
  }
  /* An entry that needs correcting is never dropped by changing the entry mode. */
  function switchMode(m){
    if(m===S.mode)return;
    flushAll();
    var bad=problems().filter(function(x){return !x.empty&&x.id!=='costNum';})[0];
    if(bad){$(bad.id).focus();return;}
    setMode(m);
  }
  $('modePct').addEventListener('click',function(){switchMode('pct');});
  $('modeUsd').addEventListener('click',function(){switchMode('usd');});

  /* ---------- project currency (denomination only: amounts are never converted) ---------- */
  function applyCurrency(){
    var c=S.cur,eg={cost:50000000,senior:30000000,mezz:5000000,pref:5000000,sponsor:10000000};
    Object.keys(eg).forEach(function(k){
      var e=$(k+'Num');e.placeholder='e.g. '+money(F.fromWhole(eg[k]));
      e.setAttribute('aria-label',LABEL[k]+' in '+c.code+' ('+c.name+')');
    });
    $('costRange').setAttribute('aria-label','Total project cost in '+c.code);
    document.querySelectorAll('.curcode').forEach(function(e){e.textContent=c.code;});
  }
  UI.currencyPicker({core:F,input:$('curInput'),list:$('curList'),button:$('curBtn'),status:$('curCount'),value:S.cur,onChange:function(c){
    S.cur=c;snap=null;applyCurrency();
    Object.keys(fields).forEach(function(k){fields[k].recheck();});
    render();engage();ga('calculator_currency_select',{calculator_name:'capital_stack',currency_code:c.code});
  }});

  /* The "Discuss your capital stack" CTA is tracked site-wide as consultation_cta_click (analytics.js). */
  $('printBtn').addEventListener('click',function(){
    flushAll();render();var p=problems();
    if(p.length){$(p[0].id).focus();return;}
    stamp();ga('calculator_pdf_download',{event_category:'calculator'});window.print();
  });
  /* Clear all entries: everything typed or moved returns to its starting state. The project currency stays, as on the other calculators. */
  $('resetBtn').addEventListener('click',function(){
    Object.keys(fields).forEach(function(k){fields[k].leave();fields[k].clearError();});
    S.cost=Z;KEYS.forEach(function(k){S.L[k]={v:Z};});snap=null;editing='';$('costRange')._drag=false;clearTimeout(calcTimer);
    Object.keys(fields).forEach(function(k){$(k).value='';});$('projName').value='';$('projPlace').value='';
    setMode('usd');setText('calcStatus','All entries cleared.');ga('calculator_reset',{calculator_name:'capital_stack'});$('costNum').focus();
  });
  window.addEventListener('beforeprint',function(){flushAll();render();stamp();});
  window.addEventListener('pageshow',function(){render();});
  stamp();applyCurrency();setMode('usd');
})();
