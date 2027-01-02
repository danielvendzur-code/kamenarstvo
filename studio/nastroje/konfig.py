"""konfig.py <firma> [model…] -> zasifrovany config.json + modely.json v klienti/<slug>/ (kluc ostava v STUDIO_PRACA/kluce).
Cita <firma>/firma.json (slug, firma, tema, menu, logo), modely.json, materialy*.json, kamene.json, nahl/."""
import hashlib,sys,json,base64,io,os,importlib,glob
S=os.environ['STUDIO_PRACA'].rstrip('/');Q=sys.argv[1];sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
import numpy as np
from PIL import Image,ImageFilter
from shapely.geometry import Polygon;from shapely.ops import unary_union
from publikuj import zapis,kluc,rozdel
FI=json.load(open(f'{S}/{Q}/firma.json'))
def logo():
    # logo: subor v priecinku firmy (najlepsie SVG prevedene na PNG aspon 900 px, inak originalny PNG/WEBP)
    a=Image.open(f"{S}/{Q}/{FI['logo']}").convert('RGBA');a=a.crop(a.getbbox());f=io.BytesIO();a.save(f,'WEBP',lossless=True);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
def kryje(d,q):
    """Aka cast pola na napis `q` lezi na rovnej hornej ploche dielu (os y pola ide od noh k hlave, z = -y)."""
    v,i=body(d['hore']);a,b,c=(v[i][:,k,:2] for k in range(3));X,Y=np.meshgrid(np.linspace(q['left'],q['right'],13),q['bottom']+np.linspace(0,q['height'],13));n=0
    for x,y in zip(X.ravel(),Y.ravel()):
        s=[(m[:,0]-l[:,0])*(y-l[:,1])-(m[:,1]-l[:,1])*(x-l[:,0]) for l,m in((a,b),(b,c),(c,a))];n+=bool(((np.min(s,0)>=-1e-9)|(np.max(s,0)<=1e-9)).any())
    return n/X.size
def polia(D,meno):
    """Napis na krycej doske musi lezat na doske: pole zapisane so z namiesto -z sa otoci, ine zle pole zastavi zapis."""
    for typ,z in D['zaklady'].items():
        for d in z['diely']:
            q=d.get('pole')
            if not q:continue
            if 'hore' not in d:sys.exit(f'{meno} {typ}: pole na napis je na diele bez hornej plochy')
            if (a:=kryje(d,q))<.9:
                if kryje(d,dict(q,bottom=-q['bottom']))<.9:sys.exit(f'{meno} {typ}: pole na napis lezi mimo dosky ({a:.2f})')
                q['bottom']=-q['bottom']
def body(p):
    v=np.frombuffer(base64.b64decode(p['v']),'<u2').reshape(-1,3)*p['s']+np.array(p['o']);i=np.frombuffer(base64.b64decode(p['i']),'<u2' if p['n']<65536 else '<u4').reshape(-1,3);return v,i
def obrys(D):
    # Pocita sa z tisicov trojuholnikov, preto sa vysledok uklada do $STUDIO_PRACA/_obrys podla obsahu stely.
    f=f"{S}/_obrys/{hashlib.sha1(json.dumps(D['stela']['diely'],sort_keys=True).encode()).hexdigest()}.json"
    if os.path.exists(f):return json.load(open(f))
    r=obrys_zo_siete(D);os.makedirs(f'{S}/_obrys',exist_ok=True);json.dump(r,open(f,'w'));return r
def obrys_zo_siete(D):
    T=[];diely=D['stela']['diely']
    # Ked su vsetky casti stely sikme (pult), obrys da cast s napisom vo vlastnej rovine.
    zvisle=[d for d in diely if 'siet' in d and not d.get('poz')] or [d for d in diely if 'siet' in d and not d.get('rx')] or [d for d in diely if 'siet' in d and d.get('lice')]
    for d in zvisle:
        v,i=body(d['siet'])
        if d.get('poz') and not d.get('rx'):u=d.get('ry') or 0;v=np.c_[v[:,0]*np.cos(u)+v[:,2]*np.sin(u),v[:,1:]]+np.array(d['poz'])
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
TEX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','kamene')
chyba=sorted({v['textura'] for v in mat.values() if 'textura' in v and 'relief' not in v and not os.path.exists(f"{TEX}/{v['textura']}.webp")})
if chyba:sys.exit(f'textury este nie su v assets/kamene: {chyba}')
KROK=.025
def plochy(D,typ):
    """Mapa rovnych ploch hrobu zhora, bunky KROK x KROK: kde moze stat doplnok a v akej vyske.
    Bunka pod stelou, na sikmine ci oblej hrane a pod napisom leziacej stely je prazdna. Riadky v zapise 12a3. (12x plocha a, 3x nic)."""
    z=D['zaklady'][typ];st=z['stela'];k=st.get('mierka',1);W,L=z['rozmery']['sirka'],z['rozmery']['dlzka'];nx,nz=int(W/KROK),int(L/KROK);x0,z0=-nx*KROK/2,-nz*KROK/2
    X=x0+KROK*(np.arange(nx)+.5);Z=z0+KROK*(np.arange(nz)+.5);H=np.full((nz,nx),-9.);R=np.zeros((nz,nx),bool);lezi=D['stela'].get('lezi')
    def vrch(v,i,stela,da=True):
        T=v[i];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(n,axis=1);ny=n[:,1]/(l+1e-15);ok=l>1e-9
        if not(stela and not lezi):ok&=ny>=.05
        aa,bb,cc,dd=(np.searchsorted(S,f(T[:,:,k],axis=1)) for S,k in((X,0),(Z,2)) for f in(np.min,np.max));ok&=(aa<bb)&(cc<dd)   # len trojuholniky, ktore zakryvaju stred bunky
        for t,y,a,b,c,d in zip(T[ok],ny[ok],aa[ok],bb[ok],cc[ok],dd[ok]):
            gx,gz=np.meshgrid(X[a:b],Z[c:d]);A,B,C=t[:,[0,2]];q=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])
            if abs(q)<1e-12:continue
            u=((gx-A[0])*(C[1]-A[1])-(C[0]-A[0])*(gz-A[1]))/q;w=((B[0]-A[0])*(gz-A[1])-(gx-A[0])*(B[1]-A[1]))/q;m=(u>=-1e-6)&(w>=-1e-6)&(u+w<=1+1e-6);h=t[0,1]+u*(t[1,1]-t[0,1])+w*(t[2,1]-t[0,1])
            g=m&(h>H[c:d,a:b]+1e-5);H[c:d,a:b][g]=h[g];R[c:d,a:b][g]=da and y>.9995 and not(stela and not lezi)
    def cast(d,stela):
        for p in('siet','hore'):
            if p not in d:continue
            v,i=body(d[p])
            if d.get('rx'):c,s=np.cos(d['rx']),np.sin(d['rx']);v=np.c_[v[:,0],v[:,1]*c-v[:,2]*s,v[:,1]*s+v[:,2]*c]
            v=v+np.array(d.get('poz',[0,0,0]))
            if stela:v=v*k+np.array([st['x'],st['y'],st['z']])
            vrch(v,i,stela,d.get('kamen')!='omietka')   # vnutro kvetinaca nie je polica
    for d in z['diely']:
        if d.get('druh')=='strk':
            for q in(d['obrys'] if isinstance(d['obrys'][0][0],list) else [d['obrys']]):
                import shapely;g=shapely.contains_xy(Polygon(q),*np.meshgrid(X,Z));h=d['y']+d.get('zrno',.01)*.3;g&=h>H;H[g]=h;R[g]=not(d.get('kora') or d.get('vysadba'))
        else:cast(d,False)
    for d in D['stela']['diely']:cast(d,True)
    if lezi:   # napis na leziacej ploche ostava volny
        li=D['stela']['lice'];pz=next((d.get('poz',[0,0,0])[2] for d in D['stela']['diely'] if d.get('lice')),0)*k+st['z'];o=li.get('stlpce') or [[li['lava'],li['prava']]]
        for a,b in(o if typ=='dvojhrob' else o[:1]):
            zz=[pz-li['vyska']*li['pas'][1]*k-.02,pz-li['vyska']*li['pas'][0]*k+.02];R[(Z>zz[0])&(Z<zz[1])]&=~((X>st['x']+a*k)&(X<st['x']+b*k))
    # suvisla plocha (susedne bunky sa lisia najviac o 1,2 mm) dostane jedno pismeno a rovinu: aj mierne spadovana doska je jedna plocha
    M=np.full((nz,nx),'.');volne=R.copy();casti=[]
    while volne.any():
        a=[tuple(np.argwhere(volne)[0])];volne[a[0]]=False
        for q in a:
            for w in((q[0]+1,q[1]),(q[0]-1,q[1]),(q[0],q[1]+1),(q[0],q[1]-1)):
                if 0<=w[0]<nz and 0<=w[1]<nx and volne[w] and abs(H[w]-H[q])<.0012:volne[w]=False;a.append(w)
        if len(a)>=24:casti.append(np.array(a))
    casti=sorted(casti,key=len,reverse=True)[:26];roviny=[]
    for j,a in enumerate(casti):
        M[a[:,0],a[:,1]]=chr(97+j);x,y=X[a[:,1]],Z[a[:,0]];p=np.linalg.lstsq(np.c_[np.ones(len(a)),x,y],H[a[:,0],a[:,1]],rcond=None)[0] if np.ptp(x)>.05 and np.ptp(y)>.05 else [H[a[:,0],a[:,1]].mean(),0,0];roviny.append([round(float(v),4) for v in p])
    import itertools
    return dict(x0=round(x0,4),z0=round(z0,4),krok=KROK,nx=nx,roviny=roviny,mapa=''.join(f'{len(list(g))}{q}' for q,g in itertools.groupby(''.join(M.ravel()))))
def vzorka(k):
    """vzorka kamena tak, ako vyzera na pomniku: rovnake zrno, kontrast, sytost a svetlost ako v kamen.js"""
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','kamene',k['textura']+'.webp')
    if not os.path.exists(f):return None
    im=Image.open(f).convert('RGB');n=im.width;c=int(min(n,n*.42*min(k.get('mierkaZrna',1),2)));im=im.crop((n//5,n//4,n//5+c,n//4+int(c*.77))) if n//5+c<=n else im.crop((0,0,c,int(c*.77)))
    lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);v=lin(np.asarray(im.resize((300,231),Image.LANCZOS),float)/255)
    h=k['farba'].lstrip('#');m=lin(np.array([int(h[i:i+2],16) for i in(0,2,4)])/255);v=m+(v-m)*k.get('kontrast',1)
    v=np.maximum((g:=(v@[.2126,.7152,.0722])[...,None])+(v-g)*k.get('sytost',1),0);v=np.clip(v+k.get('zosvetlenie',0)*np.sqrt(v),0,1)
    v=np.where(v<=.0031308,v*12.92,1.055*v**(1/2.4)-.055);b=io.BytesIO();Image.fromarray((v*255).astype('uint8')).save(b,'WEBP',quality=80);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
for k in KAMENE:
    if k in mat and (z:=vzorka(mat[k])):mat[k]=dict(mat[k],vzorka=z)
def obr(p):
    f=f'{S}/{Q}/nahl/'+p
    return 'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() if os.path.exists(f) else None
TYPY=FI.get('typy',['jednohrob','dvojhrob','urnovy'])
REZ={'Cinzel':'cinzel','Manrope':'manrope','Playfair':'playfair','GreatVibes':'great-vibes','Fondamento':'fondamento','Montserrat':'montserrat','Lora':'lora'}
def stav():
    prof={};diely={}
    for m in MODELY:
        D=json.load(open(f"{S}/{Q}/{m['siet']}.siet.json"));polia(D,m['siet']);o,h=obrys(D);D.setdefault('dlazba',0);diely[m['id']]=D;km=f"{S}/{Q}/{m['siet']}.kam.json"
        if os.path.exists(km) and json.load(open(km))['C'][0]<-.5:D['strana']=-1
        for y in D['zaklady']:D['zaklady'][y]['povrch']['plochy']=plochy(D,y)
        prof[m['id']]=dict(id=m['id'],nazov=m['nazov'],obrys=o,rozmery=dict(vyskaStely=round(h/1.05,4),hrubkaStely=D['stela']['hrubka']),zostava=dict(kamenStely=m['stela'],**({'tmavyPodstavec':True} if m.get('podstavecStely') else {})) if m.get('stela') else {})
    prvy=MODELY[0]['id'];ids=[m['id'] for m in MODELY]
    P=prof.pop(prvy);uk=dict(dizajn='plus',kolekcia=['atelierovy']+ids[1:],velkaGaleria=True,siete='modely.json',
        profil=P,rozmery={},zostava=P['zostava'],dalsieProfily=[prof[i] for i in ids[1:]],dalsieVyhotovenia=TYPY,
        navrh=dict(type=MODELY[0].get('fotoTyp','jednohrob'),shape='atelierovy',stone=MODELY[0]['kamen'],cover='realizacia'),
        lenRealizacia=[('atelierovy' if m['id']==prvy else m['id']) for m in MODELY if m.get('lenRealizacia')],okolie=dict(mierka=2.6,kontrast=.6),cistePismo=3,odrazZeme=2.2,verzalkyTvarov=[('atelierovy' if m['id']==prvy else m['id']) for m in MODELY if m.get('verzalky')],rezyTvarov={('atelierovy' if m['id']==prvy else m['id']):REZ[m.get('font','Cinzel')] for m in MODELY},kameneTvarov={('atelierovy' if m['id']==prvy else m['id']):m['kamen'] for m in MODELY},oznacenia={('atelierovy' if m['id']==prvy else m['id']):m['oznacenie'] for m in MODELY if m.get('oznacenie')},typyTvarov={('atelierovy' if m['id']==prvy else m['id']):m['fotoTyp'] for m in MODELY if m.get('fotoTyp')},pismoTvarov={('atelierovy' if m['id']==prvy else m['id']):m['pismo'] for m in MODELY},materialy={k:v for k,v in mat.items()},
        zdielane=[],menu=FI['menu'],nahladyProfilov={},nahladyTypov={},nahladyRealizacii={})
    diely['atelierovy']=diely.pop(prvy)
    for m in MODELY:
        k='atelierovy' if m['id']==prvy else m['id'];a=obr(m['siet']+'-p.webp')
        if a:uk['nahladyProfilov'][k]=a
        a=obr(m['siet']+'-d.webp')
        if a:uk['nahladyRealizacii'][k]=a
        t={y:obr(f"{m['siet']}-{y}.webp") for y in TYPY}
        if all(t.values()):uk['nahladyTypov'][k]=t
    cfg=dict(firma=dict(FI['firma'],logo=logo()),
      tema=FI['tema'],
      katalog=dict(zaklad='zaklad',pomniky=TYPY,dosky=[],tvary=['atelierovy']+ids[1:],kamene=KAMENE,
        pisma=FI.get('pisma',['cinzel','playfair','great-vibes','manrope']),farbyPisma=['zlata','strieborna','biela','cierna','piesokovana'],
        doplnky=['vaza','lampas','fotokeramika','kahance','zardiniera','kamenny-lampas','kriz','ornament-ruza','holubica'],krycieDosky=['cela','delena'],
        vzorNapisu=dict(osoby=[dict(first='Anna',last='Šimková',birth='1932',death='2020'),dict(first='Jozef',last='Šimko',birth='1930',death='2014')],epitaf='S láskou spomíname')),
      ceny=None,dopyt=dict(emailjs=None,gdprUrl='#'),prostredia=dict(povolene=['rano','podvecer','atelier'],predvolene='rano'),ukazka=uk)
    # firma.json: `ukazka` a `katalog` doplnia alebo prepisu spolocne nastavenia (volby casti, vlastne doplnky…)
    if FI.get('volby'):uk['volby']=[dict(v,moznosti=[dict(m,**({'obrazok':obr(m['obrazok'])} if m.get('obrazok') else {})) for m in v['moznosti']]) for v in FI['volby']]
    uk.update(FI.get('ukazka',{}));cfg['katalog'].update(FI.get('katalog',{}))
    return cfg,diely
if __name__=='__main__':
    c,d=stav();lahke={}
    if len(d)>1:        # prvy model hned, siete ostatnych az po otvoreni (app.js: sieteDalsie)
        bez=lambda t:dict(t,diely=[{k:v for k,v in x.items() if k!='siet'} for x in t.get('diely',[])])
        lahke={i:v for i,v in d.items() if i!='atelierovy'};c['ukazka']['sieteDalsie']='modely-2.json'
        # rovnaka siet vo viacerych modeloch sa ulozi raz (`@spolocne`), obrazky reliefov idu az za prvym modelom
        import collections
        casti=[x for v in lahke.values() for p in [v['stela'],*v['zaklady'].values()] for x in p.get('diely',[]) if x.get('siet')]
        text=lambda x:json.dumps(x['siet'],sort_keys=True);pocet=collections.Counter(map(text,casti));siete={}
        for x in casti:
            if pocet[k:=text(x)]>1 and len(k)>1500:x['siet']='@'+str(siete.setdefault(k,len(siete)))
        materialy=c['ukazka'].get('materialy',{});rel={k:v['relief'] for k,v in materialy.items() if isinstance(v.get('relief'),dict)}
        for k in rel:materialy[k]=dict(materialy[k],relief=True)
        if siete or rel:lahke['@spolocne']=dict(siete=[json.loads(k) for k in siete],reliefy=rel)
        zapis(FI['slug'],'modely-2.json',lahke,gz=True)
        d={i:v if i=='atelierovy' else dict(v,stela=bez(v['stela']),zaklady={t:bez(z) for t,z in v['zaklady'].items()}) for i,v in d.items()}
    if P:=rozdel(c):zapis(FI['slug'],'obrazky.json',P,gz=True)
    zapis(FI['slug'],'config.json',c,gz=True);zapis(FI['slug'],'modely.json',d,gz=True)
