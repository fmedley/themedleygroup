/* The Medley Group: shared calculator page logic v1.0.0. Needs finance-core 1.0.0 and finance-ui 1.2.0. No network access.
   Entry fields, choices, currency, reset, "what is missing" messages, print protection and the printed summary for calculator pages.
   Released versions are never edited. Copy to a new version number instead; see CALCULATOR-STANDARDS.md.

   Results appear only when every active entry is present and valid. A blank entry is never treated as zero unless the field is marked optional.
   Nothing typed into the page is stored or sent anywhere. Analytics receives event names, the calculator name and the currency code only.

   TMGForm({ name, fields, choices, choose, rules, compute, view, draw, report, announce })
     fields:   {id: {label, kind: 'amount'|'percent'|'int'|'times', need: true | function(V, C), max, unit, eg, off}}   off: text to drop from a shared error message
     choices:  {name: default}. Buttons: [data-choice=name] button[data-v]. Parts shown for a choice: [data-show="name:value|value"]
     choose:   function(name, value, V, C, cur): adjust V for a new choice, or return the id of a field that has to be filled in first
     rules:    function(V, C) -> [{id, text}] for entries that are valid alone but not together
     compute:  function(V, C, cur) -> results       view: function(R, V, C, money) -> {data-out name: text}
     draw:     function(R or null, V, C, money) for charts and tables      report: function(R, V, C, money) -> contents of the printed summary */
(function (root) {
  'use strict';
  root.TMGForm = function (o) {
    function $(id) { return document.getElementById(id); }
    var F = root.TMGFinance, UI = root.TMGFinanceUI, state = $('calcState');
    if (!F || !UI || !root.TMGLoans) { state.textContent = 'This calculator needs a current web browser. Please update your browser and reload the page. The formulas and examples below work without it.'; return; }
    var Z = F.fromWhole(0), V = {}, C = {}, fields = {}, IDS = Object.keys(o.fields), cur = F.byCode.USD, editing = '', engaged = false, srTimer, gaTimer, last = null;

    function ga(n, p) { if (typeof window.gtag === 'function') { try { window.gtag('event', n, Object.assign({ calculator_name: o.name }, p)); } catch (e) {} } }
    function engage() { if (!engaged) { engaged = true; ga('calculator_start', { event_category: 'calculator', event_label: o.name }); } }
    function used() { clearTimeout(gaTimer); gaTimer = setTimeout(function () { if (last) ga('calculator_used'); }, 1200); }
    function money(x) { return F.money(x, cur); }
    function set(e, t) { if (e && e.textContent !== t) e.textContent = t; }
    function el(t, cls, tx) { var e = document.createElement(t); if (cls) e.className = cls; if (tx != null) e.textContent = tx; return e; }
    function active(id) { return !$(id).closest('[hidden]'); }

    /* ---------- reading and writing one field ---------- */
    function parse(id, t) {
      var f = o.fields[id], r, s;
      if (!String(t).trim()) return { v: null };
      if (f.kind === 'amount') { r = F.parseAmount(t, cur); if (r.err) r.err = r.err.replace('Choose Percent above to enter percentages.', o.choices.layer ? 'Choose Percent above to enter percentages.' : 'Enter it in ' + cur.code + ', not as a percentage.'); return r; }
      if (f.kind === 'percent') {
        r = F.parsePercent(t); if (r.err) { r.err = r.err.replace(' For an exact figure, switch to Amount.', ''); return r; }
        return r.v.n > r.v.d * BigInt(f.max || 100) ? { err: f.label + ' can be at most ' + (f.max || 100) + '%.' } : r;
      }
      s = String(t).replace(/[\s,]/g, '');
      if (f.kind === 'int') {
        if (!/^\d{1,6}$/.test(s)) return { err: 'Enter a whole number' + (f.unit ? ' of ' + f.unit : '') + ', such as ' + f.eg + '.' };
        return +s > f.max ? { err: 'Enter ' + f.max + ' or less.' } : { v: +s };
      }
      s = String(t).replace(/[\sxX\u00d7]/g, '').match(/^(\d{0,3})(?:[.,](\d{0,4}))?$/);                 /* times: a ratio such as 1.25 */
      if (!s || !(s[1] || s[2])) return { err: 'Enter a ratio such as ' + f.eg + ', with up to 4 decimals.' };
      r = F.frac(BigInt((s[1] || '0') + (s[2] || '').padEnd(4, '0')), BigInt(10000));
      return r.n === Z ? { err: 'Enter a ratio above zero.' } : { v: r };
    }
    function read(id) {
      var f = o.fields[id], v = V[id];
      if (v === null) return '';
      if (f.kind === 'amount') return F.number(v, cur);
      if (f.kind === 'percent') return F.percentInput(v);
      if (f.kind === 'int') return String(v);
      var t = v.n.toString().padStart(5, '0'); return t.slice(0, -4) + '.' + t.slice(-4).replace(/0{1,2}$/, '');
    }
    function edit(id) { if (editing === id) return; editing = id; IDS.forEach(function (k) { if (k !== id) fields[k].leave(); }); }   /* not left to blur events, which a window without focus never gets */
    IDS.forEach(function (id) {
      V[id] = null;
      fields[id] = UI.entryField({
        input: $(id), error: $(id + 'Err'), group: o.fields[id].kind === 'amount',
        parse: function (t) { return parse(id, t); }, read: function () { return read(id); },
        begin: function () { return null; }, restore: function () { V[id] = null; }, apply: function (v) { V[id] = v; },
        end: function () { editing = ''; }, onEdit: function () { edit(id); engage(); }, onResult: used, render: render
      });
    });

    /* ---------- what stands between the entries and a result ---------- */
    function problems() {
      var bad = [], need = [];
      IDS.forEach(function (id) {
        if (!active(id)) return;
        var f = o.fields[id], a = fields[id];
        if (a.invalid || a.pending) bad.push({ id: id, text: f.label + ': ' + (a.message || 'This entry is not finished or cannot be read.') });
        else if (f.need && (f.need === true ? V[id] === null : f.need(V, C))) need.push({ id: id, text: f.ask || f.label, need: true });
      });
      if (bad.length) return bad;
      if (need.length) return need;
      return o.rules ? o.rules(V, C) : [];
    }
    function list(p) { return p.map(function (x) { return x.text; }).join(p[0].need ? ', ' : ' '); }

    function render() {
      document.querySelectorAll('[data-show]').forEach(function (e) {
        e.hidden = !e.getAttribute('data-show').split(' ').every(function (t) { var a = t.split(':'); return a[1].split('|').indexOf(C[a[0]]) >= 0; });
      });
      Object.keys(o.choices).forEach(function (n) {
        document.querySelectorAll('[data-choice=' + n + '] button').forEach(function (b) { var on = b.getAttribute('data-v') === C[n]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      });
      var p = problems(), R = p.length ? null : o.compute(V, C, cur), out = R ? o.view(R, V, C, money) : {}, bad = p.length && !p[0].need;
      last = R;
      document.querySelectorAll('[data-out]').forEach(function (e) { var t = out[e.getAttribute('data-out')]; t = t === undefined ? '\u2014' : t; if (e.classList.contains('mt-val')) { e.classList.toggle('amt', /\d{3}/.test(t)); t = t.replace('\u00a0', ' '); } set(e, t); });   /* tiles may break after the currency code, not inside a number */
      $('results').classList.toggle('waiting', !R);
      set(state, !p.length ? '' : (p[0].need ? 'To see results, enter: ' + list(p) + '.' : list(p) + ' Results appear once this is corrected.'));
      state.hidden = !p.length; state.classList.toggle('isbad', !!bad);
      var odd = IDS.some(function (id) { return o.fields[id].kind === 'amount' && V[id] !== null && active(id) && !F.isWhole(V[id], cur); });
      $('unitNote').hidden = !odd;
      set($('unitNote'), odd ? 'Some amounts were entered with more decimals than ' + cur.code + ' uses. They are kept as entered, and results are rounded to the nearest ' + (cur.units ? '0.' + '1'.padStart(cur.units, '0') : 'whole') + ' ' + cur.code + '.' : '');
      IDS.forEach(function (id) { fields[id].sync(); });
      if (o.draw) o.draw(R, V, C, money);
      gate(p, R);
      clearTimeout(srTimer); srTimer = setTimeout(function () { if (engaged) set($('calcStatus'), R ? o.announce(R, money) : ''); }, 1000);
    }

    /* ---------- printing: only what matches the entries ----------
       The browser's own print command cannot be stopped, so while results are unavailable the printed page holds back every figure and says why. */
    function gate(p, R) {
      var stop = $('printStop'), t = !p.length ? '' : p[0].need ? 'To print a summary, enter: ' + list(p) + '.' : 'Printing is off until this is corrected. ' + list(p);
      $('printBtn').setAttribute('aria-disabled', p.length ? 'true' : 'false');
      set(stop, t); stop.hidden = !t; stop.classList.toggle('isbad', !!p.length && !p[0].need);
      $('printSummary').classList.toggle('ps-blocked', !R);
      set($('psStopText'), t);
      summary(R);
    }
    function rows(box, items) {
      box.textContent = '';
      items.forEach(function (x) { if (!x) return; var r = el('tr', x[2] ? 'ps-strong' : ''), h = el('th', '', x[0]); h.scope = 'row'; r.appendChild(h); r.appendChild(el('td', '', x[1])); box.appendChild(r); });
    }
    function summary(R) {
      [['psName', 'projName'], ['psPlace', 'projPlace']].forEach(function (x) { var t = $(x[1]).value.replace(/\s+/g, ' ').trim(); set($(x[0]), t); $(x[0]).parentNode.hidden = !t; });
      set($('psCur'), cur.code + ' \u2013 ' + cur.name);
      try { set($('psDate'), new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })); } catch (e) {}
      var key = $('psKey'); key.textContent = '';
      rows($('psIn'), []); rows($('psOut'), []); $('psNotes').textContent = '';
      if (!R) { ['psResL', 'psResT', 'psResA'].forEach(function (i) { set($(i), ''); }); return; }
      var P = o.report(R, V, C, money);
      P.key.forEach(function (x) { var d = el('div'); d.appendChild(el('dt', '', x[0])); d.appendChild(el('dd', String(x[1]).length > 21 ? 'sm' : '', x[1])); key.appendChild(d); });
      rows($('psIn'), P.inputs); rows($('psOut'), P.results);
      set($('psResL'), P.result[0]); set($('psResT'), P.result[1]); set($('psResA'), P.result[2]); $('psResult').classList.toggle('ps-isover', !!P.result[3]);
      P.notes.forEach(function (t) { $('psNotes').appendChild(el('p', 'ps-note', t)); });
      var len = P.results.concat(P.inputs).reduce(function (m, x) { return x && /\d/.test(x[1]) ? Math.max(m, x[1].length) : m; }, 0);
      $('printSummary').classList.toggle('ps-long', len > 21);
    }
    function flush() { IDS.forEach(function (id) { fields[id].flush(); }); }

    /* ---------- controls ---------- */
    Object.keys(o.choices).forEach(function (n) {
      C[n] = o.choices[n];
      document.querySelectorAll('[data-choice=' + n + '] button').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-v'); if (v === C[n]) return;
          flush();
          /* an entry that needs correcting is never dropped by hiding it */
          var sel = '[data-show]', hide = IDS.filter(function (id) {
            var bx = $(id).closest(sel); if (!active(id) || !bx || !(fields[id].invalid || fields[id].pending)) return false;
            return bx.getAttribute('data-show').split(' ').some(function (t) { var a = t.split(':'); return a[0] === n && a[1].split('|').indexOf(v) < 0; });
          })[0];
          var stop = hide || (o.choose && o.choose(n, v, V, C, cur));
          if (stop) { $(stop).focus(); return; }
          C[n] = v; engage(); used(); render();
        });
      });
    });
    function applyCurrency() {
      IDS.forEach(function (id) { var f = o.fields[id]; if (f.kind === 'amount') $(id).placeholder = 'e.g. ' + F.money(F.fromWhole(f.eg), cur); });
      document.querySelectorAll('.curcode').forEach(function (e) { set(e, cur.code); });
    }
    UI.currencyPicker({ core: F, input: $('curInput'), list: $('curList'), button: $('curBtn'), status: $('curCount'), value: cur, onChange: function (c) {
      cur = c; applyCurrency(); IDS.forEach(function (id) { fields[id].leave(); fields[id].recheck(); }); render(); engage(); ga('calculator_currency_select', { currency_code: c.code });
    } });
    $('resetBtn').addEventListener('click', function () {
      IDS.forEach(function (id) { fields[id].leave(); fields[id].clearError(); V[id] = null; $(id).value = ''; });
      Object.keys(o.choices).forEach(function (n) { C[n] = o.choices[n]; });
      $('projName').value = ''; $('projPlace').value = ''; editing = '';
      render(); set($('calcStatus'), 'All entries cleared.'); ga('calculator_reset'); $(IDS[0]).focus();
    });
    ['projName', 'projPlace'].forEach(function (id) { $(id).addEventListener('input', function () { summary(last); }); });
    $('printBtn').addEventListener('click', function () {
      flush(); render(); var p = problems();
      if (p.length) { $(p[0].id).focus(); return; }
      ga('calculator_pdf_download', { event_category: 'calculator' }); window.print();
    });
    window.addEventListener('beforeprint', function () { flush(); render(); });
    window.addEventListener('pageshow', render);
    set($('psDisc'), document.querySelector('.calc-disc').textContent.replace(/\s+/g, ' ').trim());
    applyCurrency(); render();
  };
  /* a coverage ratio such as 1.25x. Never rounds up to a target, or to 1.00x, that is not actually met. */
  root.TMGForm.times = function (f, target) {
    var F = root.TMGFinance; if (!f) return 'Not applicable';
    var h = BigInt(100), q = F.divRound(f.n * h, f.d), t = q.toString().padStart(3, '0');
    var low = f.n < f.d && q >= h || target && f.n * target.d < target.n * f.d && q * target.d >= target.n * h;
    return (low ? '<' : '') + t.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + t.slice(-2) + 'x';
  };
  /* a ratio the user typed, shown exactly as entered: at least two decimals, up to the four that can be entered */
  root.TMGForm.asEntered = function (f) {
    var F = root.TMGFinance, t = F.divRound(f.n * BigInt(10000), f.d).toString().padStart(5, '0');
    return t.slice(0, -4).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + t.slice(-4).replace(/0{1,2}$/, '') + 'x';
  };
  root.TMGForm.svg = function (t, a, tx) { var e = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) e.setAttribute(k, a[k]); if (tx != null) e.textContent = tx; return e; };
  /* horizontal bar: parts = [[value (BigInt), color, label]], drawn the same on screen and on paper */
  root.TMGForm.bar = function (box, parts) {
    var S = root.TMGForm.svg, F = root.TMGFinance, tot = parts.reduce(function (a, p) { return a + p[0]; }, BigInt(0)), x = 0;
    box.textContent = ''; if (!(tot > 0)) return;
    parts.forEach(function (p) {
      var w = F.ratio(F.frac(p[0], tot)) * 6; if (!(w > 0)) return;
      box.appendChild(S('rect', { x: x.toFixed(2), y: 0, width: w.toFixed(2), height: 44, fill: p[1], stroke: '#fff', 'stroke-width': 1.5 }));
      if (w > 62) box.appendChild(S('text', { x: (x + w / 2).toFixed(2), y: 28, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: p[2] || '#fff' }, F.percent(F.frac(p[0], tot))));
      x += w;
    });
  };
})(self);
