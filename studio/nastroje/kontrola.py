"""kontrola.py firma siet -> 13 kontrolnych suborov z produkcneho renderera. Potrebuje {firma}/{n}.kam.json (kamera v sustave sceny), volitelne {firma}/{n}.kontrola.json."""
import sys,json,os;S=os.environ['STUDIO_PRACA'].rstrip('/');sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from uloha import *;import numpy as np,cv2
F,n=sys.argv[1:3];m=[x for x in json.load(open(f'{S}/{F}/modely.json')) if x['siet']==n][0];O=f'{S}/vystup/{F}/{n}/';os.makedirs(O,exist_ok=True)
D=json.load(open(f'{S}/{F}/{n}.siet.json'));K=json.load(open(f'{S}/{F}/{n}.kam.json'));img=cv2.imread(f"{S}/{F}/foto/{m['foto']}.jpg");H,W=img.shape[:2]
for x0,y0,x1,y1 in m.get('rozmaz',[]):img[y0:y1,x0:x1]=cv2.GaussianBlur(cv2.resize(cv2.resize(img[y0:y1,x0:x1],(max(1,(x1-x0)//int(m.get("rozmazSila",44))),max(1,(y1-y0)//int(m.get("rozmazSila",44)))),interpolation=cv2.INTER_AREA),(x1-x0,y1-y0)),(31,31),0)
if W<900:
    # mala fotka: render aj fotka sa kreslia nasobne, aby porovnanie nebolo hrubo rastrovane
    k=round(1500/W);img=cv2.resize(img,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4);H,W=img.shape[:2];K.update(f=K['f']*k,c=[v*k for v in K['c']])
cv2.imwrite(O+'01-referencia.jpg',img,[1,92])
z=D['zaklady']['jednohrob'];r=z['rozmery'];w,l=r['sirka'],r['dlzka'];st=z['stela'];h=D['stela']['vyska']*st.get('mierka',1);sx,sy,sz=st['x'],st['y'],st['z'];J=dict(typ='jednohrob')
P=lambda nm,poz,ciel,fov=30,**k:dict(J,vystup=O+nm,poz=poz,ciel=ciel,fov=fov,w=k.get('w',1500),h=k.get('h',1125))
def cely(nm,smer,fov=30,rez=.93):
    """Zaber na cely hrob: kamera v danom smere, vzdialenost podla rohov kvadra, nech vysoka stela nikdy nevypadne zo zaberu."""
    c=np.array([0,(sy+h)*.46,0]);d=np.array(smer,float);d/=np.linalg.norm(d);x=np.cross([0,1,0],d);x/=np.linalg.norm(x);y=np.cross(d,x);T=np.tan(np.radians(fov/2))*rez;R=0
    for a in(-w/2,w/2):
        for e,b in((0,-l/2),(0,l/2),(z['povrch']['vrch'],l/2),(sy+h,sz-.12),(sy+h,sz+.12)):q=np.array([a,e,b])-c;R=max(R,q@d+abs(q@y)/T,q@d+abs(q@x)/(T*4/3))
    return P(nm,[float(v) for v in c+d*R],[float(v) for v in c],fov)
ks=f'{S}/{F}/{n}.kontrola.json';ks=ks if os.path.exists(ks) else f'{S}/{F}/{n}.siet.json'
N=dict(osoby=[dict(first='Anna',last='Šimková',birth='1932',death='2020')],epitaf='S láskou spomíname',farba=m.get('pismo','zlata'),font=m.get('font','Cinzel'))
if m.get('verzalky'):N.update(osoby=[{k:v.upper() for k,v in o.items()} for o in N['osoby']],epitaf=N['epitaf'].upper())
if len(sys.argv)<4 or sys.argv[3]=='a':
    # bez vlastnej verzie z fotky sa kresli ten typ hrobu, ktory je na fotke
    uloha(F+'-'+n+'-ka',ks,[dict(J,**({'typ':m['fotoTyp']} if m.get('fotoTyp') in D['zaklady'] and ks.endswith('.siet.json') else {}),vystup=O+'02-render-rovnaky-uhol.jpg',kamera=K,w=W,h=H)],m['kamen'],m.get('stela'),w=W,h=H,napis=N)
    b=cv2.imread(O+'02-render-rovnaky-uhol.jpg');cv2.imwrite(O+'03-prekryv-50.jpg',cv2.addWeighted(img,.5,b,.5,0),[1,92])
    g=lambda a:cv2.Canny(cv2.medianBlur(cv2.medianBlur(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),11),11),18,55);d=(img*.35).astype('uint8');d[g(img)>0]=(255,220,60);d[g(b)>0]=(60,60,255);cv2.imwrite(O+'04-rozdiel-hran.jpg',d,[1,92])
if len(sys.argv)<4 or sys.argv[3]=='b':
    L=max(l,w);sady=[cely('05-celny.jpg',[0,.12,1]),cely('06-perspektiva.jpg',[1.9,1.25,3.0]),cely('08-zadny.jpg',[-1.5,.95,-3.2]),
      P('09-detail-fazety.jpg',[sx+.75,sy+h*1.05,sz+.85],[sx+.12,sy+h*.72,sz-.03],26),P('10-detail-ornamentov.jpg',[sx-.35,sy+h*.75,sz+1.35],[sx-.05,sy+h*.52,sz],26),P('11-detail-podstavca.jpg',[w/2+.75,sy+.45,sz+1.15],[w*.2,sy-.02,sz+.05],30),P('12-detail-krycej-dosky.jpg',[.55,z['povrch']['vrch']+1.0,l/2+.85],[0,z['povrch']['vrch']-.05,l*.18],34),cely('13-kompletna-zostava.jpg',[-1.9,1.45,2.9])]
    uloha(F+'-'+n+'-kb',f'{S}/{F}/{n}.siet.json',sady,m['kamen'],m.get('stela'),napis=N)
    uloha(F+'-'+n+'-kc',f'{S}/{F}/{n}.siet.json',[cely('07-bocny.jpg',[1,.08,0])],m['kamen'],m.get('stela'),napis=N,svetlo='atelier')
