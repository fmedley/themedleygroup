#!/usr/bin/env python3
"""Write the shared web font block into every page. Safe to run again.
Run from the repository root:  python3 tools/apply-site-fonts.py

Fraunces and Inter are served from /fonts under the SIL Open Font License (license texts in the same folder).
Only the two files every page needs are preloaded. The others load when a character or style calls for them.
The stand-in faces are fonts already on the visitor's device, scaled to the width and height of the web fonts,
so text keeps its line breaks when the web font arrives. Font files are never edited: a new version gets a new name."""
import glob, re
LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'
def web(fam, file, rng, style='normal'):
    return f"@font-face{{font-family:{fam};font-style:{style};font-weight:400 700;font-display:swap;src:url(/fonts/{file}) format('woff2');unicode-range:{rng}}}"
def stand(fam, local, weight, size, asc, desc):   # size: width of the web font as a percentage of the device font
    src = ','.join(f"local('{x}')" for x in local)
    return (f"@font-face{{font-family:'{fam}';font-weight:{weight};src:{src};size-adjust:{size}%;"
            f"ascent-override:{asc/size*100:.1f}%;descent-override:{desc/size*100:.1f}%;line-gap-override:0%}}")
FR, IN = (97.8, 25.5), (96.9, 24.1)               # ascent and descent of Fraunces and Inter, percent of font size
def heads(georgia, noto, times):                  # Fraunces is drawn wider at small sizes, so phones get their own values
    return ''.join([stand('Head Georgia', ['Georgia Bold', 'Georgia-Bold'], '400 700', georgia, *FR),
                    stand('Head Noto', ['Noto Serif Bold', 'NotoSerif-Bold', 'Noto Serif'], '400 700', noto, *FR),
                    stand('Head Times', ['Times New Roman Bold', 'TimesNewRomanPS-BoldMT'], '400 700', times, *FR)])
css = ''.join([
    web('Fraunces', 'fraunces-latin-ext-1.woff2', EXT), web('Fraunces', 'fraunces-latin-1.woff2', LATIN),
    web('Inter', 'inter-latin-ext-1.woff2', EXT), web('Inter', 'inter-latin-1.woff2', LATIN),
    heads(91.3, 93.0, 108.0), '@media (max-width:700px){', heads(92.4, 94.3, 109.6), '}',
    stand('Body Arial', ['Arial', 'ArialMT'], '400 500', 107.3, *IN),
    stand('Body Arial', ['Arial Bold', 'Arial-BoldMT'], '600 800', 101.6, *IN),
    stand('Body Roboto', ['Roboto', 'Roboto-Regular'], '400 500', 107.3, *IN),
    stand('Body Roboto', ['Roboto Bold', 'Roboto-Bold', 'Roboto'], '600 800', 107.2, *IN),
])
# First visit only, in practice: hold the first paint until both fonts are in, for 0.3 seconds at most, so text appears once and
# stays put. The timer is set first, so the page always appears. Without JavaScript nothing is held.
WAIT = ('<script id="site-fonts-wait">(function(d,h){function go(){h.classList.remove("fw")}setTimeout(go,300);if(d.fonts&&d.fonts.load){h.classList.add("fw");'
        'Promise.all([d.fonts.load("600 20px Fraunces"),d.fonts.load("16px Inter")]).then(go,go)}})(document,document.documentElement)</script>\n')
# Only the homepage uses the true italic.
ITALIC = {'index.html': web('Fraunces', 'fraunces-latin-ext-italic-1.woff2', EXT, 'italic') + web('Fraunces', 'fraunces-latin-italic-1.woff2', LATIN, 'italic')}
BLOCK = ('<link rel="preload" href="/fonts/fraunces-latin-1.woff2" as="font" type="font/woff2" crossorigin>\n'
         '<link rel="preload" href="/fonts/inter-latin-1.woff2" as="font" type="font/woff2" crossorigin>\n'
         '<style id="site-fonts">' + css + '.fw body{visibility:hidden}</style>\n' + WAIT)
HEAD = "'Head Georgia','Head Noto','Head Times',"
BODY = "'Body Arial','Body Roboto',"
for f in sorted(glob.glob('*.html')):
    t = open(f, encoding='utf-8').read()
    t = re.sub(r'<link rel="preload" href="/fonts/[^>]*>\n', '', t)
    t = re.sub(r'<style id="site-fonts">.*?</style>\n', '', t, flags=re.S)
    t = re.sub(r'<script id="site-fonts-wait">.*?</script>\n', '', t, flags=re.S)
    t = re.sub(r'<link rel="preconnect" href="https://fonts\.[^>]*>\n', '', t)
    t, g = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>\n', '', t)
    t = re.sub(r"('Fraunces',)(?!'Head)", r'\1' + HEAD, t)
    t = re.sub(r"('Inter',)(?!'Body)", r'\1' + BODY, t)
    i = t.index('<style')
    t = t[:i] + BLOCK.replace('</style>', ITALIC.get(f, '') + '</style>') + t[i:]
    assert 'fonts.googleapis' not in t and 'fonts.gstatic' not in t, f
    open(f, 'w', encoding='utf-8').write(t)
print('ok')
