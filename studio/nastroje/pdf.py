"""pdf.py <firma> [firma…] -> styri suhrnne PDF do vystup/pdf (sukromne). Texty: <firma>/pdf.json (nazov, farba, popis modelov)."""
import sys,json,os,subprocess,html
from PIL import Image
S=os.environ['STUDIO_PRACA'].rstrip('/');O=S+'/vystup/pdf';T=O+'/_t';os.makedirs(T,exist_ok=True);F=sys.argv[1:]
def im(f,w=1100,crop=None):
    a=Image.open(f).convert('RGB')
    if crop:a=a.crop(crop)
    if a.width>w:a=a.resize((w,round(a.height*w/a.width)),Image.LANCZOS)
    n=f"{T}/{abs(hash((f,w,str(crop),os.path.getmtime(f))))}.jpg";a.save(n,quality=86);return 'file://'+n
E=html.escape
def css(c):return f'--c:{c}'
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H='''<!doctype html><meta charset=utf-8><style>@font-face{font-family:M;src:url(file://'''+R+'''/fonts/Marcellus.woff2)}
@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}body{margin:0;font:11pt/1.45 M,serif;color:#1d211a}
.s{width:297mm;height:210mm;padding:13mm 14mm 11mm;page-break-after:always;display:flex;flex-direction:column;gap:5mm;overflow:hidden}
h1{font-size:34pt;line-height:1.1;margin:0;color:var(--c)}h2{font-size:21pt;line-height:1.1;margin:0;color:var(--c)}p{margin:0}.m{color:#5d6358;font-size:10pt}
.g{flex:1;min-height:0;display:grid;gap:4mm}.g figure{margin:0;min-height:0;min-width:0;display:flex;flex-direction:column;gap:1.5mm}.g img{flex:1;min-height:0;width:100%;object-fit:contain;background:#f1f0ec}figcaption{font-size:9.5pt;color:#5d6358}
.v img{object-fit:cover}.t{justify-content:center}</style>'''
fig=lambda src,c,cls='':f'<figure class="{cls}"><img src="{src}"><figcaption>{E(c)}</figcaption></figure>'
def strana(f,nad,pod,cols,figs,rows=''):return f'<section class=s style="{css(f["farba"])}"><div><h2>{E(nad)}</h2><p class=m>{E(pod)}</p></div><div class=g style="grid-template-columns:{cols};{rows}">{"".join(figs)}</div></section>'
D={'1-firmy-a-modely':'','2-fotografia-vs-render':'','3-kompletne-hroby':'','4-detaily-zlozitych-tvarov':''};K=dict(zip('1234',D))
for q in F:
    f=json.load(open(f'{S}/{q}/pdf.json'));M=json.load(open(f'{S}/{q}/modely.json'));V=lambda m,n:f"{S}/vystup/{q}/{m['siet']}/{n}.jpg"
    for k in D:D[k]+=f'<section class="s t" style="{css(f["farba"])}"><h1>{E(f["nazov"])}</h1><p>{E(f["riadok"])}</p><p class=m>Súkromný podklad na kontrolu. Mená a portréty zosnulých sú rozmazané, nápisy v rendroch sú vymyslené.</p></section>'
    D[K['1']]+=strana(f,'Šesť modelov podľa vlastných realizácií','Každý model má vlastnú stelu aj vlastnú spodnú stavbu.','repeat(3,1fr)',[fig(im(V(m,'06-perspektiva'),800),m['nazov'],'v') for m in M],'grid-template-rows:1fr 1fr')
    for m in M:
        t=f['modely'][m['siet']]
        D[K['2']]+=strana(f,m['nazov'],t['meranie'],'1fr 1fr',[fig(im(V(m,'01-referencia'),1300),'Fotografia realizácie'),fig(im(V(m,'02-render-rovnaky-uhol'),1300),'Render z rovnakého uhla')])
        D[K['3']]+=strana(f,m['nazov'],t['spodok'],'1.5fr 1fr',[f'<figure style="grid-row:1/3" class=v><img src="{im(V(m,"13-kompletna-zostava"),1300)}"><figcaption>Kompletná zostava</figcaption></figure>',fig(im(V(m,'11-detail-podstavca'),800),'Podstavec','v'),fig(im(V(m,'12-detail-krycej-dosky'),800),'Krycia doska','v')],'grid-template-rows:1fr 1fr')
        c=t['vyrez'];D[K['4']]+=strana(f,m['nazov'],t['detail'],'1fr 1fr 1fr',[fig(im(V(m,'01-referencia'),1000,c),'Fotografia'),fig(im(V(m,'02-render-rovnaky-uhol'),1000,c),'Render, ten istý výrez'),fig(im(V(m,'10-detail-ornamentov'),1000),'Detail zblízka')])
for k,b in D.items():
    open(f'{T}/{k}.html','w').write(H+b)
    subprocess.run(['/opt/pw-browsers/chromium','--headless','--no-sandbox','--disable-gpu','--no-pdf-header-footer',f'--print-to-pdf={O}/{k}.pdf',f'file://{T}/{k}.html'],capture_output=True,timeout=100);print(k,os.path.getsize(f'{O}/{k}.pdf')//1024,'KB')
