/* The Medley Group: shared calculator interface parts v1.2.0. Needs finance-core. No network access.
   currencyPicker: searchable, accessible currency selector.   entryField: amount or percentage field with safe entry.
   Released versions are never edited. Copy to a new version number instead; see CALCULATOR-STANDARDS.md. */
(function(root){
  'use strict';

  /* options: core, input, list, button, status, value (currency), onChange(currency) */
  function currencyPicker(o){
    function text(c){return c.code+' \u2013 '+c.name;}
    var F=o.core,LIST=F.currencies,TOP=F.frequentCount,inp=o.input,box=o.list,live=o.status,cur=o.value,open=false,opts=[],act=-1;
    function norm(s){s=s.toLowerCase();try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}return s.replace(/\u0142/g,'l').replace(/\u0131/g,'i').replace(/&/g,' and ').replace(/[.\u2019']/g,'').replace(/[^a-z0-9$\u20ac\u00a3]+/g,' ').trim().replace(/\bst\b/g,'saint');}
    var idx=LIST.map(function(c){return{c:c,sn:' '+norm(c.name),sp:c.places.concat(c.alias).map(function(p){return[' '+norm(p),p];})};});
    function score(x,q){ /* lower is better; 0 = no match */
      var c=x.c,k=c.code.toLowerCase();
      if(k===q)return{s:1};
      for(var i=0;i<x.sp.length;i++)if(x.sp[i][0]===' '+q)return{s:2,w:x.sp[i][1]};
      if(k.indexOf(q)===0)return{s:3};
      if(x.sn.indexOf(' '+q)>=0)return{s:4};
      for(i=0;i<x.sp.length;i++)if(x.sp[i][0].indexOf(' '+q)>=0)return{s:5,w:x.sp[i][1]};
      return null;
    }
    function el(t,cl,tx){var e=document.createElement(t);if(cl)e.className=cl;if(tx)e.textContent=tx;return e;}
    function option(c,why){
      var li=el('li','cc-opt');li.id='cc-'+c.code;li.setAttribute('role','option');li.setAttribute('aria-selected',c===cur);
      li.appendChild(el('b','',c.code));var t=el('span','',c.name);if(why)t.appendChild(el('small','',why));li.appendChild(t);
      li.addEventListener('click',function(){choose(c);});li._c=c;opts.push(li);return li;
    }
    function group(title,items){
      var g=el('ul','cc-grp'),h=el('li','cc-h',title);h.id='cc-h'+items[0].code;h.setAttribute('role','presentation');
      g.setAttribute('role','group');g.setAttribute('aria-labelledby',h.id);g.appendChild(h);items.forEach(function(c){g.appendChild(option(c));});return g;
    }
    function build(q){
      box.textContent='';opts=[];act=-1;q=norm(q||'');
      if(!q){
        box.appendChild(group('Frequently used',LIST.slice(0,TOP)));box.appendChild(group('All other currencies (A to Z)',LIST.slice(TOP)));
        opts.forEach(function(o,i){if(o._c===cur)act=i;});
      }else{
        var hit=[];idx.forEach(function(x,i){var m=score(x,q);if(m)hit.push([m.s,i,x.c,m.w]);});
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
    function hide(){open=false;box.hidden=true;box.textContent='';opts=[];act=-1;live.textContent='';inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');inp.value=text(cur);}
    function choose(c){var was=cur;cur=c;hide();if(was!==c)o.onChange(c);try{inp.setSelectionRange(0,0);}catch(e){}}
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
    o.button.addEventListener('mousedown',function(e){e.preventDefault();if(open)hide();else{inp.focus();show('');}});
    hide();
  }

  /* options: input, error (element), parse(text) -> {v} or {err}, read() -> text for the field, apply(value),
     begin() -> state to return to if the entry cannot be read, restore(state), describe() -> text for "Results still use ..." (leave out where results are cleared),
     group (live thousands separators), end(), onEdit(), onResult(), render()
     The returned field reports .invalid (an error is showing), .pending (text being typed cannot be used yet) and .message.
     While either is true the results on the page do not match the text in the field, so nothing may be printed or saved.
     .flush() settles an entry in progress, for example just before printing. .leave() also ends the edit. */
  function entryField(o){
    var el=o.input,raw=false,prev='',dirty=false,start=null,api={invalid:false,pending:false,message:''};
    function show(msg){
      api.invalid=!!msg;api.pending=false;api.message=msg||'';o.error.textContent=msg?msg+(o.describe?' Results still use '+o.describe()+'.':''):'';o.error.hidden=!msg;
      if(msg)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
    }
    function begin(){start={s:o.begin()};}
    function commit(final){
      var r=o.parse(el.value);
      if(r.err){if(final){if(start)o.restore(start.s);show(r.err);o.render();}else if(!api.pending){api.pending=true;o.render();}return false;}
      show('');dirty=false;if(final)start=null;                     /* used: nothing is left to settle, so it is never applied twice */
      o.apply(r.v);o.render();return true;
    }
    function commas(s){return (s.match(/,/g)||[]).length;}
    function done(){if(dirty){dirty=false;commit(true);}raw=false;start=null;if(o.end)o.end();}
    el.addEventListener('focus',function(){prev=el.value;begin();this.select();});
    el.addEventListener('input',function(e){
      var v=el.value,t=e.inputType||'',pasted=!t||/Paste|Drop|Replacement|Yank/.test(t);
      o.onEdit();dirty=true;if(!start)begin();
      if(o.group){
        if(!raw&&!pasted&&/,/.test(prev)&&v===prev+','){v=v.replace(/,/g,'')+',';el.value=v;raw=true;} /* decimal comma after a number this field grouped */
        if(/^\d*$/.test(v))raw=false;
        else if(pasted||/[^\d,]/.test(v)||commas(v)>commas(prev))raw=true;
        if(!raw&&v){ /* plain typing: keep thousands separators tidy and the caret in place */
          var sel=el.selectionStart==null?v.length:el.selectionStart,n=v.slice(0,sel).replace(/\D/g,'').length;
          var out=v.replace(/\D/g,'').replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,','),p=0,c=0;
          if(out!==v){el.value=out;while(p<out.length&&c<n){if(out.charAt(p)!==',')c++;p++;}try{el.setSelectionRange(p,p);}catch(x){}}
        }
      }
      prev=el.value;
      if(commit(pasted))o.onResult();
    });
    el.addEventListener('blur',function(){done();setTimeout(o.render,0);});
    el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(dirty)done();if(!api.invalid){el.value=o.read();prev=el.value;}}});
    api.sync=function(){if(document.activeElement!==el&&!api.invalid)el.value=o.read();};   /* never overwrites an entry in progress or one to correct */
    api.clearError=function(){dirty=false;if(api.invalid||api.pending)show('');};
    api.flush=function(){if(dirty){dirty=false;commit(true);}};
    api.leave=function(){api.flush();start=null;raw=false;};              /* another field is being edited, even if no blur event came */
    api.recheck=function(){if(api.invalid)commit(true);};
    return api;
  }

  root.TMGFinanceUI={VERSION:'1.2.0',currencyPicker:currencyPicker,entryField:entryField};
})(self);
