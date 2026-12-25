/* The Medley Group: DSCR Calculator v1.1.0. Used by dscr-calculator.html with finance-core 1.0.0, finance-ui 1.2.0, finance-loans 1.0.0 and finance-form 1.0.0. */
(function () {
  'use strict';
  var F = self.TMGFinance, L = self.TMGLoans, Z = BigInt(0), X = self.TMGForm && self.TMGForm.times, E = self.TMGForm && self.TMGForm.asEntered;
  function $(id) { return document.getElementById(id); }
  function amort(V, C) { return C.str === 'io' ? null : (V.amY || 0) * 12 + (V.amM || 0); }
  function span(n) { var y = Math.floor(n / 12), m = n % 12; return (y ? y + (y === 1 ? ' year' : ' years') : '') + (y && m ? ' ' : '') + (m || !y ? m + (m === 1 ? ' month' : ' months') : ''); }
  function input(V, C, cur, s) {                                   /* s: {noi, rate, add} stress to apply, each a fraction or amount or null */
    s = s || {};
    var noi = s.noi ? V.noi - L.share(V.noi, s.noi, cur) : V.noi, add = s.add ? (V.add || Z) + s.add : V.add, o = { cur: cur, noi: noi, additional: add, target: V.target };
    if (C.method === 'direct') o.senior = V.sds;
    else o.loan = { principal: V.principal, rate: s.rate ? F.addFrac(V.rate, s.rate) : V.rate, amort: amort(V, C) };
    return L.dscr(o);
  }
  function neg(x, money) { return x < Z ? 'Shortfall of ' + money(-x) : money(x); }
  function signed(f) { return F.percentInput(f); }
  self.TMGForm && self.TMGForm({
    name: 'dscr',
    fields: {
      noi: { label: 'Annual net operating income', kind: 'amount', need: true, eg: 1800000 },
      sds: { label: 'Annual senior debt service', kind: 'amount', need: true, eg: 1200000 },
      principal: { label: 'Loan principal', kind: 'amount', need: true, eg: 20000000 }, rate: { label: 'Annual interest rate', kind: 'percent', need: true },
      amY: { label: 'Amortization, years', ask: 'Amortization period', kind: 'int', need: function (V) { return V.amY === null && V.amM === null; }, max: 50, unit: 'years', eg: '25' }, amM: { label: 'Amortization, months', kind: 'int', max: 600, unit: 'months', eg: '6' },
      add: { label: 'Additional annual debt service', kind: 'amount', eg: 300000 }, target: { label: 'Target DSCR', kind: 'times', eg: '1.25' },
      sNoi: { label: 'Decline in NOI', kind: 'percent' }, sRate: { label: 'Interest rate increase', kind: 'percent' }, sAdd: { label: 'New additional debt service', kind: 'amount', eg: 150000 }
    },
    choices: { method: 'direct', str: 'am' },
    rules: function (V, C) {
      var p = [], a = amort(V, C);
      if (C.method === 'calc' && !(V.principal > Z)) p.push({ id: 'principal', text: 'Loan principal must be more than zero.' });
      if (C.method === 'calc' && a !== null && (a < 1 || a > 600)) p.push({ id: 'amY', text: 'Amortization must be between 1 month and 50 years.' });
      return p;
    },
    compute: function (V, C, cur) {
      var R = input(V, C, cur), s = { noi: V.sNoi && V.sNoi.n > Z ? V.sNoi : null, rate: C.method === 'calc' && V.sRate && V.sRate.n > Z ? V.sRate : null, add: V.sAdd > Z ? V.sAdd : null }, n = 0;
      R.tests = [];
      if (s.noi) { n++; R.tests.push(['NOI down ' + signed(s.noi) + '%', input(V, C, cur, { noi: s.noi })]); }
      if (s.rate) { n++; R.tests.push(['Rate up ' + signed(s.rate) + ' points, to ' + F.percentInput(F.addFrac(V.rate, s.rate)) + '%', input(V, C, cur, { rate: s.rate })]); }
      if (s.add) { n++; R.tests.push(['Added debt service of ' + F.money(s.add, cur), input(V, C, cur, { add: s.add })]); }
      if (n > 1) R.tests.push(['All of the above together', input(V, C, cur, s)]);
      return R;
    },
    view: function (R, V, C, money) {
      var T = V.target, t = T ? E(T) : '';
      return { sd: X(R.seniorDscr, T), cd: X(R.dscr, T), tot: money(R.total),
        senior: money(R.senior), pay: R.payment === undefined ? '' : money(R.payment), add: V.add === null ? 'None entered' : money(R.additional), total: money(R.total), after: neg(R.after, money),
        be: R.breakeven ? F.percent(R.breakeven) : R.total === Z ? 'Not applicable' : 'Already below 1.00x', targetL: T ? 'at your ' + t + ' target' : 'at your target',
        req: T ? money(R.requiredNoi) : 'Choose a target DSCR', max: T ? money(R.maxService) : 'Choose a target DSCR', loan: C.method !== 'calc' ? '' : !T ? 'Choose a target DSCR' : R.maxLoan === null ? 'Not applicable at a 0% interest-only payment' : money(R.maxLoan),
        cardL: 'Combined DSCR', cardA: X(R.dscr, T),
        cardS: R.total === Z ? 'no scheduled debt service was entered, so there is nothing to cover' : (R.after < Z ? 'income does not cover modeled debt service' : 'income covers modeled debt service') + (T ? (R.meets ? '; at or above the ' : '; below the ') + t + ' target you selected' : '') };
    },
    draw: function (R, V, C, money) {
      var T = V.target, left = R ? (R.after > Z ? R.after : Z) : Z, parts = R ? [[R.senior, '#223241', '#fff'], [R.additional, '#5f7183', '#fff'], [left, '#f2c431', '#16222d']] : [];
      ['noiBar', 'psBar'].forEach(function (id) { self.TMGForm.bar($(id), parts); });
      $('barCap').textContent = $('psBarCap').textContent = !R ? '' : R.after < Z ? 'Share of modeled debt service. It exceeds NOI by ' + money(-R.after) + '.' : 'Share of NOI';
      $('leftLeg').hidden = !!(R && R.after < Z);
      var none = !R || !R.tests.length; $('stressBox').hidden = $('psStress').hidden = none;
      ['stressBody', 'psStressBody'].forEach(function (id) {
        var b = $(id); b.textContent = ''; if (none) return;
        [['As entered', R]].concat(R.tests).forEach(function (t) {
          var r = document.createElement('tr'), h = document.createElement('th'); r.setAttribute('role', 'row'); h.setAttribute('role', 'rowheader'); h.scope = 'row'; h.textContent = t[0]; r.appendChild(h);
          [money(t[1].noi), money(t[1].total), X(t[1].seniorDscr, T), X(t[1].dscr, T)].forEach(function (x, i) { var d = document.createElement('td'); d.setAttribute('role', 'cell'); d.dataset.l = ['NOI', 'Total debt service', 'Senior DSCR', 'Combined DSCR'][i]; d.textContent = x; r.appendChild(d); }); b.appendChild(r);
        });
      });
    },
    announce: function (R) { return 'Senior DSCR ' + X(R.seniorDscr) + '. Combined DSCR ' + X(R.dscr) + '.'; },
    report: function (R, V, C, money) {
      var T = V.target, c = C.method === 'calc';
      return {
        key: [['Senior-only DSCR', X(R.seniorDscr, T)], ['Combined DSCR', X(R.dscr, T)], ['Total annual debt service', money(R.total)]],
        inputs: [['Annual net operating income', money(R.noi), 1], ['Method', c ? 'Debt service calculated' : 'Debt service entered'], !c && ['Annual senior debt service', money(R.senior)], c && ['Loan principal', money(V.principal)], c && ['Annual interest rate, fixed', F.percentInput(V.rate) + '%'],
          c && ['Payment structure', C.str === 'io' ? 'Interest-only' : 'Principal and interest'], c && C.str !== 'io' && ['Amortization period', span(amort(V, C))], ['Additional annual debt service', V.add === null ? 'None entered' : money(R.additional)], ['Selected target DSCR', T ? E(T) : 'None selected']],
        results: [c && ['Monthly senior payment', money(R.payment)], c && ['Annual senior debt service', money(R.senior)], ['Total annual debt service', money(R.total)], [R.after < Z ? 'Shortfall after debt service' : 'NOI after debt service', money(R.after < Z ? -R.after : R.after), 1], ['NOI decline to reach 1.00x', R.breakeven ? F.percent(R.breakeven) : 'Not applicable'],
          T && ['Required NOI at ' + E(T), money(R.requiredNoi)], T && ['Maximum total debt service at ' + E(T), money(R.maxService)], T && c && ['Illustrative maximum senior loan', R.maxLoan === null ? 'Not applicable' : money(R.maxLoan)]],
        result: ['Combined debt service coverage', R.total === Z ? 'No scheduled debt service was entered.' : R.after < Z ? 'NOI does not cover modeled debt service.' : 'NOI covers modeled debt service' + (T ? (R.meets ? ' and is at or above ' : ' but is below ') + 'the ' + E(T) + ' target selected.' : '.'), X(R.dscr, T), R.after < Z],
        notes: ['DSCR is annual net operating income divided by scheduled annual debt service.' + (c ? ' Annual debt service is twelve monthly payments.' : '') + ' The target is a figure selected by the user, not a lender requirement. Scheduled debt service means regular payments. It does not include a balloon or other principal due at maturity.' + (T && c ? ' The maximum loan uses the same rate and payment structure and leaves room for the additional debt service entered. It considers coverage only, not value, cost or debt yield.' : '')]
      };
    }
  });
})();
