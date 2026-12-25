/* The Medley Group: shared loan mathematics v1.0.0 (no page access, no network access). Needs finance-core 1.0.0.
   Mezzanine financing, commercial loan payments and debt service coverage. Pure functions: exact values in, exact values out.
   Released versions are never edited. Copy to a new version number instead; see CALCULATOR-STANDARDS.md.

   Conventions
   - Fixed annual rate. Monthly payments in arrears. Every month counts as one twelfth of a year (no day count).
   - Money in and out is a BigInt count of thousandths of a currency unit, as in finance-core. Rates are fractions {n, d}: 6% = 6/100.
   - Compounding is calculated with 40 extra decimal digits. Each result is rounded once, at the end, to the currency's smallest unit.
   - Sums, differences and simple interest are exact before that rounding. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./finance-core-1.0.0.js'));
  else if (root.TMGFinance) root.TMGLoans = factory(root.TMGFinance);
})(typeof self !== 'undefined' ? self : this, function (F) {
  'use strict';
  var B = BigInt, Z = B(0), ONE = B(1), TWELVE = B(12), P = B(10) ** B(40);           /* P = 1 in high-precision form */

  function hi(x) { return x * P; }                                                    /* money -> high precision */
  function mul(a, b) { return F.divRound(a * b, P); }                                 /* product of two high-precision values */
  function toMoney(h, cur) { var s = F.step(cur); return F.divRound(h, P * s) * s; }  /* one rounding, straight to the smallest unit */
  function floorMoney(n, d, cur) { var s = F.step(cur); return n / (d * s) * s; }     /* n, d positive */
  function ceilMoney(n, d, cur) { var s = F.step(cur), q = n / (d * s); return (n % (d * s) === Z ? q : q + ONE) * s; }
  function share(x, f, cur) { var s = F.step(cur); return F.divRound(x * f.n, f.d * s) * s; }     /* a percentage of an amount */
  function monthlyRate(f) { return F.divRound(f.n * P, f.d * TWELVE); }
  function pow(g, n) { var r = P, b = g; while (n > 0) { if (n & 1) r = mul(r, b); n >>= 1; if (n) b = mul(b, b); } return r; }

  /* Monthly payment per 1 of principal, as a fraction. months = null means interest-only.
     Amortizing: i(1+i)^n / ((1+i)^n - 1), or 1/n when the rate is zero. Zero-rate and interest-only payments are exact. */
  function paymentFactor(rate, months) {
    if (months === null) return F.frac(rate.n, rate.d * TWELVE);
    if (rate.n === Z) return F.frac(ONE, B(months));
    var i = monthlyRate(rate), g = pow(P + i, months);
    return F.frac(mul(i, g), g - P);
  }

  /* structure: 'am' amortizing from the first payment | 'ioam' interest-only for io months, then amortizing | 'io' interest-only to maturity.
     In 'ioam' the full amortization period starts with the first payment after the interest-only period.
     term, amort and io are whole months. feePct is a fraction or null; feeAmt an amount or null. Fees are separate: never added to the loan. */
  function loan(o) {
    var cur = o.cur, n = o.term, k = o.structure === 'io' ? n : o.structure === 'ioam' ? o.io : 0;
    var i = monthlyRate(o.rate), bal = hi(o.principal), pmt = null, rows = [], totInt = Z, m;
    var fIo = paymentFactor(o.rate, null), fPm = k < n ? paymentFactor(o.rate, o.amort) : null;
    function times(f, x) { var s = F.step(cur); return F.divRound(o.principal * f.n * x, f.d * s) * s; }              /* x payments, rounded once */
    var ioPay = F.divRound(hi(o.principal) * fIo.n, fIo.d);
    if (fPm) pmt = F.divRound(hi(o.principal) * fPm.n, fPm.d);
    for (m = 1; m <= n; m++) {
      var int = m <= k ? ioPay : mul(bal, i), pay = m <= k ? int : pmt, prin = pay - int;
      if (m > k && m - k === o.amort) { prin = bal; pay = int + prin; }               /* last payment of a fully repaid loan */
      bal -= prin; totInt += int;
      rows.push({ m: m, pay: pay, int: int, prin: prin, bal: bal });
    }
    var fee = (o.feePct ? share(o.principal, o.feePct, cur) : Z) + (o.feeAmt || Z);
    var R = { months: n, ioMonths: k, rows: rows, cur: cur, principal: o.principal,
      payment: fPm ? times(fPm, ONE) : null, ioPayment: k > 0 ? times(fIo, ONE) : null,
      annual: fPm ? times(fPm, TWELVE) : null, ioAnnual: k > 0 ? times(fIo, TWELVE) : null,
      interest: Z, balloon: toMoney(bal, cur), fees: fee };
    /* interest = payments made - principal repaid; interest-only and zero-rate loans are therefore exact too */
    R.interest = k === n ? times(fIo, B(n)) : o.rate.n === Z ? Z : toMoney(totInt, cur);
    if (o.rate.n === Z && fPm) R.balloon = times(F.frac(fPm.d - fPm.n * B(n - k), fPm.d), ONE);
    R.repaid = o.principal - R.balloon;
    R.cost = R.interest + fee;
    R.rounded = ledger(o, k, R);
    return R;
  }

  /* The same loan as a servicer would post it: payment and monthly interest each rounded to the smallest currency unit. */
  function ledger(o, k, R) {
    var i = monthlyRate(o.rate), bal = o.principal, tot = Z;
    for (var m = 1; m <= o.term; m++) {
      var int = toMoney(bal * i, o.cur), prin = m <= k ? Z : R.payment - int;
      if (m > k && m - k === o.amort) prin = bal;
      if (prin > bal) prin = bal;
      bal -= prin; tot += int;
    }
    return { balloon: bal, interest: tot };
  }

  /* Yearly totals by loan year. Each figure is summed first and rounded once. */
  function byYear(R) {
    var out = [];
    R.rows.forEach(function (r, x) {
      if (x % 12 === 0) out.push({ y: x / 12 + 1, from: r.m, to: r.m, pay: Z, int: Z, prin: Z, bal: Z });
      var t = out[out.length - 1]; t.to = r.m; t.pay += r.pay; t.int += r.int; t.prin += r.prin; t.bal = r.bal;
    });
    return out;
  }

  /* cost, senior, sponsor are amounts; other and value may be null. mezz = null sizes the loan to the remaining gap.
     Fully funded on day one, fixed rate, interest paid in cash every month, principal repaid at maturity. */
  function mezzanine(o) {
    var cur = o.cur, R = { cur: cur, cost: F.roundMoney(o.cost, cur), senior: F.roundMoney(o.senior, cur), sponsor: F.roundMoney(o.sponsor, cur), other: F.roundMoney(o.other || Z, cur) };
    R.gapBefore = R.cost - R.senior - R.sponsor - R.other;                            /* what senior debt, sponsor equity and other capital leave open */
    R.need = R.gapBefore > Z ? R.gapBefore : Z;
    R.mezz = o.mezz === null ? R.need : F.roundMoney(o.mezz, cur);
    R.gapAfter = R.gapBefore - R.mezz;                                                /* negative = modeled surplus */
    R.debt = R.senior + R.mezz;
    R.ltc = F.frac(R.debt, R.cost); R.seniorLtc = F.frac(R.senior, R.cost);
    R.value = o.value === null ? null : F.roundMoney(o.value, cur);
    R.ltv = R.value === null ? null : F.frac(R.debt, R.value);
    R.monthly = share(R.mezz, F.frac(o.rate.n, o.rate.d * TWELVE), cur);
    R.annual = share(R.mezz, o.rate, cur);
    R.interest = share(R.mezz, F.frac(o.rate.n * B(o.term), o.rate.d * TWELVE), cur); /* simple interest: principal x rate x months / 12 */
    R.origination = share(R.mezz, o.originationPct, cur);
    R.exit = o.exitPct ? share(R.mezz, o.exitPct, cur) : Z;
    R.fees = R.origination + R.exit;
    R.financingCost = R.interest + R.fees;                                            /* excludes principal */
    R.atMaturity = R.mezz + R.exit;                                                   /* principal plus exit fee */
    R.outsideBudget = o.feeInCost ? R.financingCost - R.origination : R.financingCost;
    return R;
  }

  /* DSCR = net operating income / scheduled annual debt service.
     Direct method: senior is the annual senior debt service. Calculated method: loan = {principal, rate, amort (null = interest-only)}.
     additional may be null (none entered). target may be null. */
  function dscr(o) {
    var cur = o.cur, add = F.roundMoney(o.additional || Z, cur), noi = F.roundMoney(o.noi, cur), R = { cur: cur, noi: noi, additional: add }, f = null;
    if (o.loan) {
      f = paymentFactor(o.loan.rate, o.loan.amort);
      R.payment = share(o.loan.principal, f, cur);
      R.senior = share(o.loan.principal, F.frac(f.n * TWELVE, f.d), cur);
    } else R.senior = F.roundMoney(o.senior, cur);
    R.total = R.senior + add;
    R.seniorDscr = R.senior > Z ? F.frac(noi, R.senior) : null;
    R.dscr = R.total > Z ? F.frac(noi, R.total) : null;
    R.after = noi - R.total;
    R.breakeven = R.total > Z && noi >= R.total && noi > Z ? F.frac(noi - R.total, noi) : null;   /* fall in income that brings coverage to 1.00x */
    if (o.target) {
      var t = o.target;
      R.requiredNoi = ceilMoney(R.total * t.n, t.d, cur);
      R.maxService = floorMoney(noi * t.d, t.n, cur);
      R.meets = R.total > Z ? noi * t.d >= R.total * t.n : null;
      if (o.loan) {
        var room = R.maxService - add;
        R.maxLoan = room <= Z ? Z : f.n === Z ? null : floorMoney(room * f.d, f.n * TWELVE, cur);        /* null = no scheduled payment to size against */
      }
    }
    return R;
  }

  return { VERSION: '1.0.0', P: P, toMoney: toMoney, share: share, paymentFactor: paymentFactor, loan: loan, byYear: byYear, mezzanine: mezzanine, dscr: dscr };
});
