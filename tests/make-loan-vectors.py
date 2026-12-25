"""Expected results for finance-loans, worked out separately from the calculators.
Exact fractions and closed-form textbook formulas only (no month-by-month loop, no code shared with the site).
Run:  python3 make-loan-vectors.py   -> loan-vectors.json"""
import json, random
from fractions import Fraction as Q
random.seed(20261225)
UNITS = {'USD': 2, 'EUR': 2, 'JPY': 0, 'KWD': 3, 'AED': 2, 'GBP': 2, 'KRW': 0, 'BHD': 3}

def rnd(x, u):                                   # nearest, halves away from zero, as text
    s = 10 ** u; y = abs(x) * s; n = (2 * y.numerator + y.denominator) // (2 * y.denominator)
    t = str(n).rjust(u + 1, '0'); t = t[:-u] + '.' + t[-u:] if u else t
    return ('-' if x < 0 and n else '') + t
def fl(x, u, up=False):
    s = 10 ** u; n = x * s; n = -((-n) // 1) if up else n // 1
    t = str(int(n)).rjust(u + 1, '0'); return t[:-u] + '.' + t[-u:] if u else t
def fac(i, n): return i if n is None else Q(1, n) if i == 0 else i * (1 + i) ** n / ((1 + i) ** n - 1)
def loan(P, r, term, amort, st, io):
    i = Q(r) / 1200; k = {'am': 0, 'ioam': io, 'io': term}[st]; a = term - k
    pm = P * fac(i, amort) if a else None
    bal = P if not a else P - pm * a if i == 0 else P * (1 + i) ** a - pm * ((1 + i) ** a - 1) / i
    paid = P * i * k + (pm * a if a else 0)
    return dict(pay=pm, iop=P * i if k else None, bal=bal, int=paid - (P - bal))
def amt(u, lo, hi): return Q(random.randint(lo, hi)) if random.random() < .6 or u == 0 else Q(random.randint(lo * 10 ** u, hi * 10 ** u), 10 ** u)
def s(x): return str(x) if x.denominator == 1 else format(__import__('decimal').Decimal(x.numerator) / x.denominator, 'f')
def pct(top): return random.choice([Q(0), Q(random.randint(1, top * 8), 8), Q(random.randint(1, top * 10000), 10000)])

L, M, D = [], [], []
sizes = [(1, 1000), (10**5, 10**7), (10**7, 10**8), (10**8, 5 * 10**8), (4 * 10**8, 2 * 10**9), (10**11, 10**13)]
for c in range(900):
    cur = random.choice(list(UNITS)); u = UNITS[cur]; P = amt(u, *random.choice(sizes)); r = pct(random.choice([6, 12, 25]))
    st = random.choice(['am', 'am', 'ioam', 'io']); term = random.choice([1, 2, 6, 12, 18, 24, 36, 60, 84, 120, 180, 240, 300, 360, 480, 600, random.randint(1, 600)])
    if st == 'ioam' and term < 2: st = 'am'
    io = random.randint(1, term - 1) if st == 'ioam' else 0
    left = term - io; amort = random.choice([left, max(left, random.choice([180, 240, 300, 360, 480])), random.randint(left, 600)])
    fp, fa = pct(5), amt(u, 0, 10**6); x = loan(P, r, term, amort, st, io); fee = Q(rnd(P * fp / 100, u)) + fa
    L.append(dict(cur=cur, P=s(P), r=s(r), term=term, amort=amort, st=st, io=io, fp=s(fp), fa=s(fa),
        pay=None if x['pay'] is None else rnd(x['pay'], u), ann=None if x['pay'] is None else rnd(12 * x['pay'], u),
        iop=None if x['iop'] is None else rnd(x['iop'], u), bal=rnd(x['bal'], u), int=rnd(x['int'], u), fee=rnd(fee, u), cost=rnd(Q(rnd(x['int'], u)) + fee, u)))
for c in range(700):
    cur = random.choice(list(UNITS)); u = UNITS[cur]; C = amt(u, *random.choice(sizes[1:]))
    part = lambda a, b: Q(rnd(C * random.randint(a, b) / 100, u))
    sr, sp, ot = part(0, 80), part(0, 45), random.choice([None, part(0, 15)]); mz = random.choice([None, None, part(0, 30)]); val = random.choice([None, amt(u, 10**5, 10**9)])
    r, t, of, ef, inc = pct(20), random.choice([1, 6, 12, 18, 24, 36, 60, random.randint(1, 120)]), pct(4), random.choice([None, pct(3)]), random.random() < .5
    gap = C - sr - sp - (ot or 0); m = max(gap, Q(0)) if mz is None else mz
    R = lambda x: Q(rnd(x, u)); i, o, e = R(m * r * t / 1200), R(m * of / 100), R(m * (ef or 0) / 100)
    M.append(dict(cur=cur, C=s(C), sr=s(sr), sp=s(sp), ot=None if ot is None else s(ot), mz=None if mz is None else s(mz), val=None if val is None else s(val), r=s(r), t=t, of=s(of), ef=None if ef is None else s(ef), inc=inc,
        gap=rnd(gap, u), mezz=rnd(m, u), after=rnd(gap - m, u), debt=rnd(sr + m, u), ltc=rnd((sr + m) / C * 100, 6), ltv=None if val is None else rnd((sr + m) / val * 100, 6),
        mon=rnd(m * r / 1200, u), ann=rnd(m * r / 100, u), int=rnd(i, u), orig=rnd(o, u), exit=rnd(e, u), cost=rnd(i + o + e, u), mat=rnd(m + e, u), out=rnd(i + e + (0 if inc else o), u)))
for c in range(900):
    cur = random.choice(list(UNITS)); u = UNITS[cur]; noi = random.choice([Q(0), amt(u, 10**5, 10**8), amt(u, 10**5, 10**8)]); ad = random.choice([None, amt(u, 0, 10**7)]); T = random.choice([None, Q(random.randint(5000, 30000), 10000), Q(random.randint(20, 60), 20)])
    row = dict(cur=cur, noi=s(noi), ad=None if ad is None else s(ad), T=None if T is None else s(T)); a = ad or Q(0); f = None
    if random.random() < .5:
        S = random.choice([Q(0), amt(u, 10**4, 10**8)]); row['sr'] = s(S)
    else:
        P, r, n = amt(u, 10**6, 6 * 10**8), pct(12), random.choice([None, 180, 240, 300, 360, 480]); f = fac(Q(r) / 1200, n); S = Q(rnd(12 * P * f, u)); row.update(P=s(P), r=s(r), n=n)
    t = S + a
    row.update(ss=rnd(S, u), tot=rnd(t, u), d1=None if S == 0 else rnd(noi / S, 6), d2=None if t == 0 else rnd(noi / t, 6), aft=rnd(noi - t, u))
    if T:
        mx = Q(fl(noi / T, u)); row.update(req=fl(t * T, u, True), max=fl(noi / T, u))
        if f is not None: row['ml'] = '0' if mx <= a else None if f == 0 else fl((mx - a) / 12 / f, u)
    D.append(row)
json.dump(dict(loan=L, mezz=M, dscr=D), open('loan-vectors.json', 'w'), separators=(',', ':'))
print(len(L), len(M), len(D))
