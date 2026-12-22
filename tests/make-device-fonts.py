"""Builds two sets of device fonts for the layout-shift test: Georgia, Arial and Times New Roman (Windows, Mac, iPhone)\nand Noto Serif and Roboto (Android). Georgia, Arial and Times are represented by Gelasio, Arimo and Tinos, open fonts\ndrawn to the same widths. Needs: pip install fonttools brotli"""
import os
from fontTools.ttLib import TTFont
B='node_modules/@fontsource/'
def mk(src,w,fam,prof,style):
    f=TTFont(f'{B}{src}/files/{src}-latin-{w}-normal.woff2');f.flavor=None
    full=fam+('' if style=='Regular' else ' '+style);ps=fam.replace(' ','')+('' if style=='Regular' and fam in('Georgia','Roboto-') else '-'+style)
    n=f['name'];n.names=[]
    for i,v in((1,fam),(2,style),(4,full),(6,ps)):n.setName(v,i,3,1,0x409);n.setName(v,i,1,0,0)
    d=f'.fonts/{prof}';os.makedirs(d,exist_ok=True);f.save(f'{d}/{ps}.ttf')
for w,s in((400,'Regular'),(700,'Bold')):
    mk('gelasio',w,'Georgia','desk',s);mk('arimo',w,'Arial','desk',s);mk('tinos',w,'Times New Roman','desk',s)
    mk('noto-serif',w,'Noto Serif','droid',s);mk('roboto',w,'Roboto','droid',s)
for p,se,sa in(('desk','Times New Roman','Arial'),('droid','Noto Serif','Roboto')):
    a=''.join(f'<match target="pattern"><test name="family"><string>{g}</string></test><edit name="family" mode="assign" binding="strong"><string>{t}</string></edit></match>' for g,t in(('serif',se),('sans-serif',sa),('system-ui',sa)))
    open(f'.fonts/{p}.conf','w').write(f'<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>{os.getcwd()}/.fonts/{p}</dir><cachedir>/tmp/fc-{p}</cachedir>{a}</fontconfig>')
