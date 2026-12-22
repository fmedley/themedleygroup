#!/usr/bin/env python3
"""Expected results for tests/core.test.js, worked out with Python's exact Fraction type, independently of the JavaScript.
Run: python3 tests/make-vectors.py > tests/vectors.json"""
import json, random
from fractions import Fraction as F
random.seed(20261222)
UNITS = {'USD':2,'EUR':2,'AED':2,'GBP':2,'JPY':0,'KRW':0,'VND':0,'XOF':0,'KWD':3,'BHD':3,'OMR':3,'TND':3}
def rnd(x, places):                       # nearest, halves up (all values are positive)
    s = 10**places; n = x*s; q = (2*n.numerator + n.denominator)//(2*n.denominator); return F(q, s)
def num(x, u):
    x = rnd(x, u); w = x.numerator//x.denominator; f = x - w
    return f'{w:,}' + ('' if f == 0 else '.' + str(int(f*10**u)).zfill(u))
def pct(n, d):
    if n == 0: return '0%'
    p = F(n)/F(d)*100; r = rnd(p, 2)
    if r == 0: return '<0.01%'
    if r == 100 and p < 100: return '>99.99%'
    if r == 100 and p > 100: return '>100%'
    w = r.numerator//r.denominator; c = str(int((r-w)*100)).zfill(2).rstrip('0')
    return f'{w:,}' + ('.'+c if c else '') + '%'
def plain(x, u):
    w = x.numerator//x.denominator; return str(w) + ('' if u == 0 or x == w else '.' + str(int((x-w)*10**u)).zfill(u))
out = []
def case(cur, cost, L):
    u = UNITS[cur]; cost = F(cost); L = [F(x) for x in L]; T = sum(L); G = cost - T
    out.append(dict(cur=cur, cost=plain(cost,u), layers=[plain(x,u) for x in L], show=[num(x,u) for x in [cost]+L], total=num(T,u), gap=num(abs(G),u),
      status='gap' if G > 0 else 'full' if G == 0 else 'over', ltc=pct(L[0],cost), debt=pct(L[0]+L[1],cost), equity=pct(L[2]+L[3],cost), gapPct=pct(abs(G),cost)))
MAX = 999999999999999
for cur,u in UNITS.items():
    m = F(1, 10**u); top = F(MAX) + (1-m if u else 0)
    for c in ['400000000.99','1000000000.01','5000000000.99']:
        c = rnd(F(c), u); s = rnd(c*F(3,5), u)
        case(cur, c, [s,0,0,0]); case(cur, c, [s,0,0,c-s]); case(cur, c, [s,0,0,c-s-m]); case(cur, c, [s,0,0,c-s+m])   # gap, full, one minor unit short, one over
    for c in [top, top-m, F(MAX//2)+m, F(90071992547409)+m*7]:       # near the limit and past the point where ordinary JavaScript numbers lose cents
        t = rnd(c/3, u); case(cur, c, [t,t,t,0]); case(cur, c, [t,t,0,c-2*t]); case(cur, c, [c-m,0,0,0]); case(cur, c, [c,m,0,0]); case(cur, c, [t,m,m,m])
    for d in [3,6,7,9,11,13,97]:                                      # repeating decimals
        case(cur, d, [1,0,0,0]); case(cur, d*1000000, [1000000,1000000,0,1000000])
for _ in range(1500):
    cur = random.choice(list(UNITS)); u = UNITS[cur]; mag = 10**random.randint(4,15); r = lambda k: F(random.randint(0, int(mag*k)), 10**random.choice([0,u]))
    c = min(r(1)+1, F(MAX)); L = [min(r(k),F(MAX)) if random.random() > .2 else F(0) for k in (.8,.3,.3,.4)]
    case(cur, c, L)
json.dump(out, __import__('sys').stdout, separators=(',',':'))
