/* The Medley Group: Mezzanine Financing Calculator v1.1.0. Used by mezzanine-financing-calculator.html with finance-core 1.0.0, finance-ui 1.2.0, finance-loans 1.0.0 and finance-form 1.0.0.
   Structure: fully funded at closing, fixed rate, interest paid in cash monthly, principal due at maturity. No PIK or deferred interest. */
(function () {
  'use strict';
  var F = self.TMGFinance, L = self.TMGLoans, Z = BigInt(0), COLOR = { senior: '#223241', mezz: '#3c5064', other: '#5f7183', sponsor: '#93a1ab' };
  function $(id) { return document.getElementById(id); }
  function layers(V, C, cur) {
    if (C.layer === 'usd') return { senior: V.senior, sponsor: V.sponsor };
    var a = F.allocate(V.cost, [V.seniorPct, V.sponsorPct], cur); return { senior: a[0], sponsor: a[1] };
  }
  function gapName(R) { return R.gapAfter < Z ? 'Modeled funding surplus' : R.gapAfter === Z ? 'No modeled funding gap' : 'Financing gap still open'; }
  function abs(x) { return x < Z ? -x : x; }
  function pc(x, R) { return F.percent(F.frac(x, R.cost)); }
  function drawStack(g, R, W, H, hatch) {
    var S = self.TMGForm.svg, y = H, tot = R ? F.toNumber(R.cost > R.cost - R.gapAfter ? R.cost : R.cost - R.gapAfter) : 0; g.textContent = '';
    if (!R || !(tot > 0)) return;
    [['senior', R.senior], ['mezz', R.mezz], ['other', R.other], ['sponsor', R.sponsor], ['gap', R.gapAfter > Z ? R.gapAfter : Z]].forEach(function (p) {
      var h = F.toNumber(p[1]) / tot * H; if (!(h > 0)) return; y -= h;
      g.appendChild(S('rect', { x: 1, y: y.toFixed(2), width: W, height: h.toFixed(2), fill: p[0] === 'gap' ? 'url(#' + hatch + ')' : COLOR[p[0]], stroke: '#fff', 'stroke-width': h > 3 ? 1 : 0 }));
      if (h >= 15) g.appendChild(S('text', { x: 1 + W / 2, y: (y + h / 2 + 3.6).toFixed(2), 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: p[0] === 'gap' || p[0] === 'sponsor' ? '#16222d' : '#fff' }, pc(p[1], R)));
    });
    g.appendChild(S('rect', { x: 1, y: 0.5, width: W, height: H - 1, fill: 'none', stroke: '#223241', 'stroke-width': 1 }));
    if (R.gapAfter < Z) { var ly = H - F.toNumber(R.cost) / tot * H; g.appendChild(S('line', { x1: 0, x2: W + 3, y1: ly, y2: ly, stroke: '#a33a12', 'stroke-width': 2, 'stroke-dasharray': '5 3' })); }
  }
  /* the printed chart's key, in the same order as the chart from top to bottom */
  function legend(R) {
    var box = $('psLegend'), S = self.TMGForm.svg; box.textContent = ''; if (!R) return;
    [['Funding gap', 'url(#psHatch)', R.gapAfter], ['Sponsor equity', COLOR.sponsor, R.sponsor], ['Other capital', COLOR.other, R.other], ['Mezzanine debt', COLOR.mezz, R.mezz], ['Senior debt', COLOR.senior, R.senior]].forEach(function (x) {
      if (!(x[2] > Z)) return;
      var li = document.createElement('li'), g = S('svg', { viewBox: '0 0 10 10', 'aria-hidden': 'true' }); g.appendChild(S('rect', { x: .5, y: .5, width: 9, height: 9, rx: 1.5, fill: x[1], stroke: '#223241', 'stroke-width': .6 }));
      li.appendChild(g); li.appendChild(document.createTextNode(x[0])); box.appendChild(li);
    });
  }
  function gapText(R, money) { return 'The modeled project funding gap compares project cost with the capital entered. It does not include financing costs payable separately' + (R.outsideBudget > Z ? ', which are ' + money(R.outsideBudget) + ' in this scenario' : '') + '.'; }
  function finalText(R, money) { return R.monthly > Z ? 'Principal plus exit fee does not include the final monthly interest payment of ' + money(R.monthly) + ', which also falls due at maturity and is counted in total interest.' : ''; }
  function feeText(C, R) {
    return C.fee === 'inc' ? 'The origination fee is treated as already inside the project cost you entered, so it is not an additional cash need. It still counts once in the financing cost.'
      : 'The origination fee is treated as paid separately, on top of the project cost you entered.';
  }
  self.TMGForm && self.TMGForm({
    name: 'mezzanine_financing',
    fields: {
      cost: { label: 'Total project cost', kind: 'amount', need: true, eg: 50000000 },
      value: { label: 'Property value', kind: 'amount', eg: 65000000 },
      senior: { label: 'Senior loan', kind: 'amount', need: true, eg: 32500000 }, seniorPct: { label: 'Senior loan-to-cost', kind: 'percent', need: true },
      sponsor: { label: 'Sponsor equity', kind: 'amount', need: true, eg: 7500000 }, sponsorPct: { label: 'Sponsor equity percentage', kind: 'percent', need: true },
      other: { label: 'Other capital', kind: 'amount', eg: 2000000 },
      mezz: { label: 'Mezzanine loan amount', kind: 'amount', need: true, eg: 10000000 },
      rate: { label: 'Annual mezzanine interest rate', kind: 'percent', need: true },
      term: { label: 'Mezzanine term in months', kind: 'int', need: true, max: 600, unit: 'months', eg: '24' },
      orig: { label: 'Origination fee', ask: 'Origination fee (0 if none)', kind: 'percent', need: true },
      exit: { label: 'Exit fee', kind: 'percent' }
    },
    choices: { layer: 'usd', size: 'gap', fee: 'sep' },
    choose: function (n, v, V, C, cur) {
      if (n !== 'layer') return '';
      var A = v === 'pct' ? ['senior', 'sponsor'] : ['seniorPct', 'sponsorPct'], T = v === 'pct' ? ['seniorPct', 'sponsorPct'] : ['senior', 'sponsor'];
      if (!(V.cost > Z)) { if (A.some(function (k) { return V[k] !== null; })) return 'cost'; return ''; }      /* cannot convert without the project cost */
      T.forEach(function (t, i) { var x = V[A[i]]; V[t] = x === null ? null : v === 'pct' ? F.frac(x, V.cost) : L.share(V.cost, x, cur); });
      return '';
    },
    rules: function (V) {
      var p = [];
      if (!(V.cost > Z)) p.push({ id: 'cost', text: 'Total project cost must be more than zero.' });
      if (V.value !== null && !(V.value > Z)) p.push({ id: 'value', text: 'Property value must be more than zero, or left blank.' });
      if (!(V.term > 0)) p.push({ id: 'term', text: 'The mezzanine term must be at least one month.' });
      return p;
    },
    compute: function (V, C, cur) {
      var l = layers(V, C, cur);
      return L.mezzanine({ cur: cur, cost: V.cost, value: V.value, senior: l.senior, sponsor: l.sponsor, other: V.other, mezz: C.size === 'gap' ? null : V.mezz,
        rate: V.rate, term: V.term, originationPct: V.orig, exitPct: V.exit, feeInCost: C.fee === 'inc' });
    },
    view: function (R, V, C, money) {
      return { ltc: F.percent(R.ltc), ltv: R.ltv ? F.percent(R.ltv) : 'No value entered', fin: money(R.financingCost),
        senior: money(R.senior), seniorP: pc(R.senior, R) + ' of cost', sponsor: money(R.sponsor), sponsorP: pc(R.sponsor, R) + ' of cost', other: money(R.other), otherP: pc(R.other, R) + ' of cost',
        need: money(R.mezz), needP: pc(R.mezz, R) + ' of cost', gapL: gapName(R), gap: money(abs(R.gapAfter)), gapP: pc(abs(R.gapAfter), R) + ' of cost',
        before: (R.gapBefore < Z ? 'Surplus of ' : '') + money(abs(R.gapBefore)), debt: money(R.debt),
        monthly: money(R.monthly), annual: money(R.annual), interest: money(R.interest), orig: money(R.origination), exit: money(R.exit) + (V.exit === null ? ' (none entered)' : ''), fin2: money(R.financingCost),
        principal: money(R.mezz), mat: money(R.atMaturity), outside: money(R.outsideBudget), feeNote: feeText(C, R), gapNote: gapText(R, money), finalNote: finalText(R, money),
        cardL: R.mezz === Z ? 'No modeled mezzanine requirement' : 'Mezzanine financing requirement', cardA: money(R.mezz),
        cardS: R.gapBefore <= Z && R.mezz === Z ? 'the other sources already cover the modeled project cost' : R.gapAfter === Z ? 'closes the modeled gap between project cost and the other sources' : R.gapAfter < Z ? 'modeled sources exceed project cost by ' + money(-R.gapAfter) : money(R.gapAfter) + ' of project cost remains to be raised' };
    },
    draw: function (R) { drawStack($('stackG'), R, 104, 300, 'mzHatch'); drawStack($('psStackG'), R, 104, 240, 'psHatch'); legend(R); $('stackLine').hidden = $('psLine').hidden = !(R && R.gapAfter < Z); if (R) $('gapRow').classList.toggle('zero', R.gapAfter === Z); },
    announce: function (R, money) { return 'Mezzanine financing ' + money(R.mezz) + '. Combined loan-to-cost ' + F.percent(R.ltc) + '. Total modeled financing cost ' + money(R.financingCost) + '.'; },
    report: function (R, V, C, money) {
      return {
        key: [['Combined loan-to-cost', F.percent(R.ltc)], ['Combined loan-to-value', R.ltv ? F.percent(R.ltv) : 'No value entered'], ['Monthly mezzanine interest', money(R.monthly)]],
        inputs: [['Total project cost', money(R.cost), 1], ['Senior debt (' + pc(R.senior, R) + ' of cost)', money(R.senior)], ['Sponsor equity (' + pc(R.sponsor, R) + ')', money(R.sponsor)], V.other !== null && ['Other capital (' + pc(R.other, R) + ')', money(R.other)],
          ['Mezzanine loan (' + pc(R.mezz, R) + ')', money(R.mezz)], [gapName(R), money(abs(R.gapAfter))], V.value !== null && ['Property value', money(R.value)],
          ['Annual interest rate, fixed', F.percentInput(V.rate) + '%'], ['Term', V.term + (V.term === 1 ? ' month' : ' months')], ['Origination fee', F.percentInput(V.orig) + '%'], ['Exit fee', V.exit === null ? 'None entered' : F.percentInput(V.exit) + '%']],
        results: [['Senior plus mezzanine debt', money(R.debt)], ['Monthly interest', money(R.monthly)], ['Interest per full year', money(R.annual)], ['Total interest over the term', money(R.interest)], ['Origination fee', money(R.origination)], ['Exit fee', money(R.exit)],
          ['Total financing cost', money(R.financingCost), 1], ['Principal due at maturity', money(R.mezz), 1], ['Principal plus exit fee, before final interest payment', money(R.atMaturity)], ['Financing cost outside the project cost', money(R.outsideBudget)]],
        result: ['Total modeled mezzanine financing cost', 'Interest and fees only. Principal of ' + money(R.mezz) + ' is separate.', money(R.financingCost)],
        notes: ['Structure modeled: fully funded at closing, fixed rate, interest paid in cash monthly, principal due at maturity. Each month counts as one twelfth of a year. ' + feeText(C, R), gapText(R, money) + (R.monthly > Z ? ' ' + finalText(R, money) : '') + ' Percentages are rounded to two decimal places and may not add up exactly to the totals shown.']
      };
    }
  });
})();
