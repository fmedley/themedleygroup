#!/usr/bin/env python3
"""Write the shared header styles and menu button into every page. Safe to run again after editing tools/site-nav.css.
Run from the repository root:  python3 tools/apply-site-nav.py"""
import glob, re
css = open('tools/site-nav.css', encoding='utf-8').read()
css = re.sub(r'/\*.*?\*/\n?', '', css, flags=re.S).replace('\n', '')
BLOCK = ('<style id="site-nav-css">' + css + '</style>\n'
  '<noscript><style>@media (max-width:1239px){.nav .links{display:flex;flex-wrap:wrap}.hd nav[aria-label="Main"]>a:not(.callbtn){display:inline}.hd nav[aria-label="Main"]{flex-wrap:wrap;gap:12px}nav[aria-label="Main"] .mnav-toggle{display:none}}</style></noscript>\n')
BTN = '<button type="button" class="mnav-toggle" aria-label="Open menu" aria-expanded="false"><span class="mnav-bars"><span></span><span></span><span></span></span></button>'
for f in sorted(glob.glob('*.html')):
    t = open(f, encoding='utf-8').read()
    t = re.sub(r'<style id="site-nav-css">.*?</style>\n(<noscript><style>.*?</style></noscript>\n)?', '', t, flags=re.S)
    t = re.sub(r'\s*<button type="button" class="mnav-toggle".*?</button>', '', t, flags=re.S)
    assert t.count('</head>') == 1, f
    t = t.replace('</head>', BLOCK + '</head>')
    m = re.search(r'<nav[^>]*aria-label="Main"[^>]*>.*?(</nav>)', t, re.S)
    if m:
        t = t[:m.start(1)].rstrip() + '\n  ' + BTN + '\n  ' + t[m.start(1):]
    t, n = re.subn(r'(<script[^>]*src=")/?(?:mobile-nav|site-nav)\.js("[^>]*>)', r'\1/site-nav.js\2', t)
    assert n == 1, (f, n)
    open(f, 'w', encoding='utf-8').write(t)
print('ok')
