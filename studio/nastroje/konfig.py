"""konfig.py <firma> [model…] -> zasifrovany config.json + modely.json v klienti/<slug>/ (kluc ostava v STUDIO_PRACA/kluce).
Cita <firma>/firma.json (slug, firma, tema, menu, logo), modely.json, materialy*.json, kamene.json, nahl/."""
import sys,json,base64,io,os,importlib,glob
S=os.environ['STUDIO_PRACA'].rstrip('/');Q=sys.argv[1];sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
import numpy as np
from PIL import Image,ImageFilter
from shapely.geometry import Polygon;from shapely.ops import unary_union
from publikuj import zapis,kluc
FI=json.load(open(f'{S}/{Q}/firma.json'))
def logo():
    # logo: subor v priecinku firmy (najlepsie SVG prevedene na PNG aspon 900 px, inak originalny PNG/WEBP)
    a=Image.open(f"{S}/{Q}/{FI['logo']}").convert('RGBA');a=a.crop(a.getbbox());f=io.BytesIO();a.save(f,'WEBP',lossless=True);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
def body(p):
    v=np.frombuffer(base64.b64decode(p['v']),'<u2').reshape(-1,3)*p['s']+np.array(p['o']);i=np.frombuffer(base64.b64decode(p['i']),'<u2' if p['n']<65536 else '<u4').reshape(-1,3);return v,i
def obrys(D):
    T=[]
    for d in D['stela']['diely']:
        if 'siet' not in d or d.get('poz'):continue
        v,i=body(d['siet'])
        for t in v[i][:,:,:2]:
            q=Polygon(t)
            if q.area>1e-9:T.append(q.buffer(1e-4))
    g=unary_union(T);g=max(g.geoms,key=lambda x:x.area) if g.geom_type!='Polygon' else g
    x0,y0,x1,y1=g.bounds;c=np.array(Polygon(g.exterior).simplify(.0015).exterior.coords)[:-1]
    return dict(points=[[round(2*(x-x0)/(x1-x0)-1,4),round((y-y0)/(y1-y0),4),1] for x,y in c],aspect=round((x1-x0)/(y1-y0),4)),y1-y0
MODELY=[m for m in json.load(open(f'{S}/{Q}/modely.json')) if os.path.exists(f"{S}/{Q}/{m['siet']}.siet.json") and (not sys.argv[2:] or m['siet'] in sys.argv[2:])]
mat={k:v for g in sorted(glob.glob(f'{S}/{Q}/materialy*.json'),key=lambda p:(os.path.basename(p)!='materialy.json',p)) for k,v in json.load(open(g)).items()}
KAMENE=json.load(open(f'{S}/{Q}/kamene.json'))
# Model, ktoreho kamen nie je v ponuke, by sa v ukazke zobrazil v cudzom kameni.
chyba=[(m['siet'],m['kamen']) for m in MODELY if m['kamen'] not in KAMENE or m['kamen'] not in mat]
if chyba:sys.exit(f'kamen modelu chyba v kamene.json alebo materialy: {chyba}')
def obr(p):
    f=f'{S}/{Q}/nahl/'+p
    return 'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() if os.path.exists(f) else None
REZ={'Cinzel':'cinzel','Manrope':'manrope','Playfair':'playfair','GreatVibes':'great-vibes','Fondamento':'fondamento','Montserrat':'montserrat'}
def stav():
    prof={};diely={}
    for m in MODELY:
        D=json.load(open(f"{S}/{Q}/{m['siet']}.siet.json"));o,h=obrys(D);D.setdefault('dlazba',0);diely[m['id']]=D
        prof[m['id']]=dict(id=m['id'],nazov=m['nazov'],obrys=o,rozmery=dict(vyskaStely=round(h/1.05,4),hrubkaStely=D['stela']['hrubka']),zostava=dict(kamenStely=m['stela']) if m.get('stela') else {})
    prvy=MODELY[0]['id'];ids=[m['id'] for m in MODELY]
    P=prof.pop(prvy);uk=dict(dizajn='plus',kolekcia=['atelierovy']+ids[1:],velkaGaleria=True,siete='modely.json',
        profil=P,rozmery={},zostava=P['zostava'],dalsieProfily=[prof[i] for i in ids[1:]],dalsieVyhotovenia=['jednohrob','dvojhrob','urnovy'],
        navrh=dict(type='jednohrob',shape='atelierovy',stone=MODELY[0]['kamen'],cover='realizacia'),
        okolie=dict(mierka=2.6,kontrast=.6),verzalkyTvarov=[('atelierovy' if m['id']==prvy else m['id']) for m in MODELY if m.get('verzalky')],rezyTvarov={('atelierovy' if m['id']==prvy else m['id']):REZ[m.get('font','Cinzel')] for m in MODELY},kameneTvarov={('atelierovy' if m['id']==prvy else m['id']):m['kamen'] for m in MODELY},pismoTvarov={('atelierovy' if m['id']==prvy else m['id']):m['pismo'] for m in MODELY},materialy={k:v for k,v in mat.items()},
        zdielane=[],menu=FI['menu'],nahladyProfilov={},nahladyTypov={},nahladyRealizacii={})
    diely['atelierovy']=diely.pop(prvy)
    for m in MODELY:
        k='atelierovy' if m['id']==prvy else m['id'];a=obr(m['siet']+'-p.webp')
        if a:uk['nahladyProfilov'][k]=a
        a=obr(m['siet']+'-d.webp')
        if a:uk['nahladyRealizacii'][k]=a
        t={y:obr(f"{m['siet']}-{y}.webp") for y in('jednohrob','dvojhrob','urnovy')}
        if all(t.values()):uk['nahladyTypov'][k]=t
    cfg=dict(firma=dict(FI['firma'],logo=logo()),
      tema=FI['tema'],
      katalog=dict(zaklad='zaklad',pomniky=['jednohrob','dvojhrob','urnovy'],dosky=[],tvary=['atelierovy']+ids[1:],kamene=KAMENE,
        pisma=FI.get('pisma',['cinzel','playfair','great-vibes','manrope']),farbyPisma=['zlata','strieborna','biela','cierna','piesokovana'],
        doplnky=['vaza','lampas','fotokeramika','kahance','zardiniera','kamenny-lampas','kriz','ornament-ruza','holubica'],krycieDosky=['cela','delena'],
        vzorNapisu=dict(osoby=[dict(first='Anna',last='Šimková',birth='1932',death='2020'),dict(first='Jozef',last='Šimko',birth='1930',death='2014')],epitaf='S láskou spomíname')),
      ceny=None,dopyt=dict(emailjs=None,gdprUrl='#'),prostredia=dict(povolene=['rano','podvecer','atelier'],predvolene='rano'),ukazka=uk)
    return cfg,diely
if __name__=='__main__':
    c,d=stav();lahke={}
    if len(d)>1:        # prvy model hned, siete ostatnych az po otvoreni (app.js: sieteDalsie)
        bez=lambda t:dict(t,diely=[{k:v for k,v in x.items() if k!='siet'} for x in t.get('diely',[])])
        lahke={i:v for i,v in d.items() if i!='atelierovy'};c['ukazka']['sieteDalsie']='modely-2.json'
        zapis(FI['slug'],'modely-2.json',lahke,gz=True)
        d={i:v if i=='atelierovy' else dict(v,stela=bez(v['stela']),zaklady={t:bez(z) for t,z in v['zaklady'].items()}) for i,v in d.items()}
    zapis(FI['slug'],'config.json',c);zapis(FI['slug'],'modely.json',d,gz=True)
