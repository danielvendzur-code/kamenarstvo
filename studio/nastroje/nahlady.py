import sys,json,os;S=os.environ['STUDIO_PRACA'].rstrip('/');sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from uloha import *;Q=os.environ['F'];from PIL import Image
os.makedirs(S+f'/{Q}/nahl',exist_ok=True)
N=dict(osoby=[dict(first='Anna',last='Šimková',birth='1932',death='2020'),dict(first='Jozef',last='Šimko',birth='1930',death='2014')],epitaf='S láskou spomíname')
for m in json.load(open(S+f'/{Q}/modely.json')):
    if sys.argv[1:] and m['siet'] not in sys.argv[1:]:continue
    n=m['siet'];T=S+f'/{Q}/nahl/_'+n;Z=json.load(open(f'{S}/{Q}/{n}.siet.json'))['zaklady'];sady=[]
    import numpy as np;D=json.load(open(f'{S}/{Q}/{n}.siet.json'))['stela'];h=D['vyska']
    def kam(typ,smer,ciel,w=1080,H=740,okraj=1.09,len_=None):
        r=Z[typ]['rozmery'];W,l=r['sirka'],r['dlzka'];st=Z[typ]['stela'];top=st['y']+h*st.get('mierka',1);zz=st['z']
        B=np.array([(x,y,z) for x in(-W/2,W/2) for y,z in((0,l/2),(0,-l/2),(Z[typ]['povrch']['vrch'],l/2),(st['y'],-l/2))]+[(x*D.get('sirka',.8)/2*st.get('mierka',1),top,zz) for x in(-1,1)]);
        if len_:B=B[len_(B)]
        # `vedla` (m): the part that stands beside the grave, such as a bench, stays in the picture.
        if typ=='jednohrob' and m.get('vedla') and not len_:B=np.vstack([B,[(W/2+m['vedla'],y,z) for y in(0,.45) for z in(-l/4,l/4)]])
        v=np.array(smer,float);v/=np.linalg.norm(v);f=-v;r_=np.cross(f,[0,1,0]);r_/=np.linalg.norm(r_);u=np.cross(r_,f);t=np.tan(np.radians(15));c=(B.max(0)+B.min(0))/2
        for _ in range(30):
            d=max((np.abs((B-c)@r_)/(t*w/H)+(B-c)@v).max(),(np.abs((B-c)@u)/t+(B-c)@v).max());P=c+v*d;q=(B-P);a=(q@r_)/(q@f);b=(q@u)/(q@f);c=c+r_*(a.max()+a.min())/2*d*.6+u*(b.max()+b.min())/2*d*.6
        P=c+v*d*okraj;return dict(typ=typ,poz=P.tolist(),ciel=c.tolist(),fov=30,w=w,h=H)
    for typ in('jednohrob','dvojhrob','urnovy'):sady.append(dict(kam(typ,(.62,.44,1),None),vystup=f'{T}-{typ}.jpg'))
    sady.append(dict(kam('jednohrob',(.28,1.15,1),None,len_=lambda B:B[:,1]<.9),vystup=f'{T}-d.jpg'))
    uloha(Q+'n-'+n,f'{S}/{Q}/{n}.siet.json',sady,m['kamen'],m.get('stela'),svetlo='atelier',napis=dict(dict(osoby=[{k:v.upper() for k,v in o.items()} for o in N['osoby']],epitaf=N['epitaf'].upper()) if m.get('verzalky') else N,farba=m.get('pismo','zlata'),font=m.get('font','Cinzel')))
    for q in('jednohrob','dvojhrob','urnovy','d'):Image.open(f'{T}-{q}.jpg').resize((540,370),Image.LANCZOS).save(f'{S}/{Q}/nahl/{n}-{q}.webp',quality=84)
    os.system(f'cp {S}/{Q}/nahl/{n}-{m.get("fotoTyp","jednohrob")}.webp {S}/{Q}/nahl/{n}-p.webp')
