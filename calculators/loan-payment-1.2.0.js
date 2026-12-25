/* The Medley Group: Commercial Loan Payment Calculator v1.2.0. Used by commercial-loan-payment-calculator.html with finance-core 1.0.0, finance-ui 1.2.0, finance-loans 1.0.0 and finance-form 1.0.0. */
(function () {
  'use strict';
  var F = self.TMGFinance, L = self.TMGLoans, Z = BigInt(0);
  function $(id) { return document.getElementById(id); }
  function months(V, a) { return V[a + 'Y'] === null && V[a + 'M'] === null ? null : (V[a + 'Y'] || 0) * 12 + (V[a + 'M'] || 0); }
  function span(n) { var y = Math.floor(n / 12), m = n % 12; return (y ? y + (y === 1 ? ' year' : ' years') : '') + (y && m ? ' ' : '') + (m || !y ? m + (m === 1 ? ' month' : ' months') : ''); }
  var STR = { am: 'Principal and interest', ioam: 'Interest-only, then amortizing', io: 'Interest-only to maturity' };
  function row(c, t) { return '<tr' + (t ? ' class="due"' : '') + '><th scope="row">' + c[0] + '</th>' + c.slice(1).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }
  function schedule(R, by) {                                       /* figures and fixed words only: nothing typed is inserted as markup */
    function fix(x) { var t = F.number(x, R.cur); return R.cur.units && t.indexOf('.') < 0 ? t + '.' + '0'.repeat(R.cur.units) : t; }        /* same decimals in every row */
    function n(h) { return fix(L.toMoney(h, R.cur)); }
    var out = by === 'month' ? R.rows.map(function (r) { return row([r.m, n(r.pay), n(r.int), n(r.prin), n(r.bal)]); })
      : L.byYear(R).map(function (y) { return row([y.y + (y.to - y.from < 11 ? ' <small>(' + (y.to - y.from + 1) + ' mo)</small>' : ''), n(y.pay), n(y.int), n(y.prin), n(y.bal)]); });
    out.push(row(['Balloon at maturity', fix(R.balloon), fix(Z), fix(R.balloon), fix(Z)], 1));
    return out.join('');
  }
  /* What falls due on the maturity date: the last scheduled payment and the balloon, each as shown elsewhere on the page, so the two add up to the total. */
  function lastDay(R) { var p = L.toMoney(R.rows[R.rows.length - 1].pay, R.cur); return { payment: p, total: p + R.balloon }; }
  function dueNote(R, money) {
    var d = lastDay(R);
    return 'Total due on the maturity date is the final scheduled payment of ' + money(d.payment) + (R.balloon > Z ? ' plus the balloon of ' + money(R.balloon) : '; there is no balloon') + '. It does not include other charges the loan documents may require.';
  }
  /* The printed schedule is split into one table per page, each with its own heading, because browsers cannot be relied on to repeat a page number. */
  var PAGE = 36;                                                  /* 36 rows, or three years of months, fit on Letter and A4 */
  function printSchedule(R, by) {
    var box = $('psSched'), all, i, n; box.textContent = ''; box.hidden = !R; if (!R) return;
    all = schedule(R, by).split('</tr>').filter(Boolean).map(function (x) { return x + '</tr>'; });
    var due = all.pop(), long = F.number(R.principal, R.cur).length > 15;
    n = Math.ceil(all.length / PAGE);
    for (i = 0; i < n; i++) {
      var sec = document.createElement('div'); sec.className = 'ps-page';
      sec.innerHTML = '<div class="ps-run"><b>The Medley Group</b><span class="ps-pg">' + (long ? 'Schedule page ' + (i + 1) + ' of ' + n : 'Page ' + (i + 2) + ' of ' + (n + 1)) + '</span></div><p class="ps-runsub">Commercial Loan Payment Summary<span class="ps-runname"></span><span> | Currency: ' + R.cur.code + '</span></p>'
        + '<p class="ps-h">Amortization schedule' + (i ? ', continued' : '') + '</p><table class="ps-st"><thead><tr><th scope="col">' + (by === 'month' ? 'Month' : 'Year') + '</th><th scope="col">Payments</th><th scope="col">Interest</th><th scope="col">Principal</th><th scope="col">Ending balance</th></tr></thead><tbody>' + all.slice(i * PAGE, (i + 1) * PAGE).join('') + (i === n - 1 ? due : '') + '</tbody></table>';
      if (i === n - 1) { var p = document.createElement('p'); p.className = 'ps-note'; p.textContent = 'Total due on the maturity date: ' + F.money(lastDay(R).total, R.cur) + '. This is the final scheduled payment, already included in the last ' + (by === 'month' ? 'month' : 'year') + ' above' + (R.balloon > Z ? ', plus the balloon.' : '. There is no balloon.'); sec.appendChild(p); }
      box.appendChild(sec);
    }
    names();
  }
  function names() { var t = $('projName').value.replace(/\s+/g, ' ').trim(); document.querySelectorAll('.ps-runname').forEach(function (e) { e.textContent = t ? ' | ' + t : ''; }); }
  function amortNote(R, V, C) {
    return C.str === 'ioam' ? 'Payments are interest-only for the first ' + span(R.ioMonths) + '. Amortization starts with payment ' + (R.ioMonths + 1) + ', and the payment is set to repay the full balance over ' + span(months(V, 'am')) + ' from that point.'
      : C.str === 'io' ? 'No principal is repaid before maturity, so the balloon equals the original loan.'
      : 'Amortization starts with the first payment. The payment is set to repay the loan over ' + span(months(V, 'am')) + ', and the loan matures after ' + span(R.months) + '.';
  }
  function diff(R, money) {
    var a = R.rounded.balloon - R.balloon, b = R.rounded.interest - R.interest, s = function (x) { return x === Z ? 'no difference' : money(x < Z ? -x : x) + (x < Z ? ' less' : ' more'); };
    return 'Results use unrounded payments. A servicer that rounds each payment and each month\u2019s interest to the smallest currency unit would show a balloon of ' + money(R.rounded.balloon) + ' (' + s(a) + ') and total interest of ' + money(R.rounded.interest) + ' (' + s(b) + '). The difference is rounding only.';
  }
  var need = function (a) { return function (V) { return V[a + 'Y'] === null && V[a + 'M'] === null; }; };
  self.TMGForm && self.TMGForm({
    name: 'commercial_loan_payment',
    fields: {
      principal: { label: 'Loan principal', kind: 'amount', need: true, eg: 20000000 },
      rate: { label: 'Annual interest rate', kind: 'percent', need: true },
      termY: { label: 'Loan maturity, years', ask: 'Loan maturity', kind: 'int', need: need('term'), max: 50, unit: 'years', eg: '10' }, termM: { label: 'Loan maturity, months', kind: 'int', max: 600, unit: 'months', eg: '6' },
      amY: { label: 'Amortization, years', ask: 'Amortization period', kind: 'int', need: need('am'), max: 50, unit: 'years', eg: '25' }, amM: { label: 'Amortization, months', kind: 'int', max: 600, unit: 'months', eg: '6' },
      io: { label: 'Interest-only period', kind: 'int', need: true, max: 600, unit: 'months', eg: '24' },
      feePct: { label: 'Loan fees', kind: 'percent' }, feeAmt: { label: 'Other loan costs', kind: 'amount', eg: 50000 }
    },
    choices: { str: 'am', sched: 'year' },
    rules: function (V, C) {
      var p = [], n = months(V, 'term'), a = C.str === 'io' ? null : months(V, 'am'), k = C.str === 'ioam' ? V.io : 0;
      if (!(V.principal > Z)) p.push({ id: 'principal', text: 'Loan principal must be more than zero.' });
      if (n < 1 || n > 600) p.push({ id: 'termY', text: 'Loan maturity must be between 1 month and 50 years.' });
      else if (C.str === 'ioam' && (k < 1 || k >= n)) p.push({ id: 'io', text: 'The interest-only period must be at least 1 month and end before the loan matures (' + span(n) + ').' });
      else if (a !== null && (a < 1 || a > 600)) p.push({ id: 'amY', text: 'Amortization must be between 1 month and 50 years.' });
      else if (a !== null && a < n - k) p.push({ id: 'amY', text: 'The amortization period (' + span(a) + ') is shorter than the ' + (k ? 'time left after the interest-only period' : 'loan maturity') + ' (' + span(n - k) + '). The loan would be repaid before it matures. Shorten the maturity or lengthen the amortization.' });
      return p;
    },
    compute: function (V, C, cur) { return L.loan({ cur: cur, principal: V.principal, rate: V.rate, term: months(V, 'term'), amort: C.str === 'io' ? null : months(V, 'am'), io: V.io, structure: C.str, feePct: V.feePct, feeAmt: V.feeAmt }); },
    view: function (R, V, C, money) {
      return { pay: R.payment === null ? 'None' : money(R.payment), iop: R.ioPayment === null ? 'None' : money(R.ioPayment), ann: R.annual === null ? 'None' : money(R.annual), ioann: R.ioAnnual === null ? 'None' : money(R.ioAnnual),
        repaid: money(R.repaid), interest: money(R.interest), balloon: money(R.balloon), fees: V.feePct === null && V.feeAmt === null ? 'None entered' : money(R.fees), cost: money(R.cost),
        keyPay: money(R.payment === null ? R.ioPayment : R.payment), keyAnn: money(R.annual === null ? R.ioAnnual : R.annual), keyRep: F.percent(F.frac(R.repaid, R.principal)),
        cardL: R.balloon === Z ? 'Fully repaid at maturity' : 'Balloon payment at maturity', cardA: money(R.balloon),
        cardS: R.balloon === Z ? 'scheduled payments repay the entire loan by month ' + R.months : F.percent(F.frac(R.balloon, R.principal)) + ' of the original loan falls due after ' + span(R.months), due: money(lastDay(R).total), dueNote: dueNote(R, money), note: amortNote(R, V, C), round: diff(R, money) };
    },
    draw: function (R, V, C) {
      ['loanBar', 'psBar'].forEach(function (id) { self.TMGForm.bar($(id), R ? [[R.repaid, '#223241', '#fff'], [R.balloon, '#f2c431', '#16222d']] : []); });
      var h = R ? schedule(R, C.sched) : ''; $('schedBody').innerHTML = h; printSchedule(R, C.sched);
      $('schedBox').hidden = !R; $('printSummary').classList.add('ps-tight');
      $('schedHead').textContent = C.sched === 'month' ? 'Month' : 'Year';
    },
    announce: function (R, money) { return 'Monthly payment ' + money(R.payment === null ? R.ioPayment : R.payment) + '. Balance due at maturity ' + money(R.balloon) + '.'; },
    report: function (R, V, C, money) {
      return {
        key: [[R.payment === null ? 'Monthly interest-only payment' : 'Monthly principal and interest', money(R.payment === null ? R.ioPayment : R.payment)], ['Annual debt service', money(R.annual === null ? R.ioAnnual : R.annual)], ['Principal repaid by payments', F.percent(F.frac(R.repaid, R.principal))]],
        inputs: [['Loan principal', money(R.principal), 1], ['Annual interest rate, fixed', F.percentInput(V.rate) + '%'], ['Payment structure', STR[C.str]], ['Loan maturity', span(R.months)], C.str !== 'io' && ['Amortization period', span(months(V, 'am'))], C.str === 'ioam' && ['Interest-only period', span(R.ioMonths)],
          ['Loan fees', V.feePct === null ? 'None entered' : F.percentInput(V.feePct) + '%'], ['Other loan costs', V.feeAmt === null ? 'None entered' : money(V.feeAmt)]],
        results: [R.ioPayment !== null && ['Monthly interest-only payment', money(R.ioPayment)], R.ioPayment !== null && ['Annual debt service, interest-only', money(R.ioAnnual)], R.payment !== null && ['Monthly principal and interest', money(R.payment)], R.payment !== null && ['Annual debt service, amortizing', money(R.annual)],
          ['Principal repaid by payments', money(R.repaid)], ['Interest paid through maturity', money(R.interest)], ['Fees and costs, paid separately', money(R.fees)], ['Total interest, fees and costs', money(R.cost), 1], ['Balloon payment at maturity', money(R.balloon), 1], ['Total due on the maturity date', money(lastDay(R).total), 1]],
        result: [R.balloon === Z ? 'Fully repaid at maturity' : 'Balloon payment at maturity', R.balloon === Z ? 'Scheduled payments repay the entire loan.' : 'Due after ' + span(R.months) + ', in addition to the final scheduled payment.', money(R.balloon)],
        notes: [amortNote(R, V, C) + ' Each month counts as one twelfth of a year. Total interest, fees and costs does not include principal.', dueNote(R, money) + ' ' + diff(R, money)]
      };
    }
  });
  if ($('projName')) $('projName').addEventListener('input', names);
})();
