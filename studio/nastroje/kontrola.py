"""kontrola.py firma siet -> 13 kontrolnych suborov z produkcneho renderera. Potrebuje {firma}/{n}.kam.json (kamera v sustave sceny), volitelne {firma}/{n}.kontrola.json."""
import sys,json,os;S=os.environ['STUDIO_PRACA'].rstrip('/');sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from uloha import *;import numpy as np,cv2
F,n=sys.argv[1:3];m=[x for x in json.load(open(f'{S}/{F}/modely.json')) if x['siet']==n][0];O=f'{S}/vystup/{F}/{n}/';os.makedirs(O,exist_ok=True)
D=json.load(open(f'{S}/{F}/{n}.siet.json'));K=json.load(open(f'{S}/{F}/{n}.kam.json'));img=cv2.imread(f"{S}/{F}/foto/{m['foto']}.jpg");H,W=img.shape[:2]
for x0,y0,x1,y1 in m.get('rozmaz',[]):img[y0:y1,x0:x1]=cv2.GaussianBlur(cv2.resize(cv2.resize(img[y0:y1,x0:x1],(max(1,(x1-x0)//22),max(1,(y1-y0)//22)),interpolation=cv2.INTER_AREA),(x1-x0,y1-y0)),(31,31),0)
cv2.imwrite(O+'01-referencia.jpg',img,[1,92])
z=D['zaklady']['jednohrob'];r=z['rozmery'];w,l=r['sirka'],r['dlzka'];st=z['stela'];h=D['stela']['vyska']*st.get('mierka',1);sx,sy,sz=st['x'],st['y'],st['z'];J=dict(typ='jednohrob')
P=lambda nm,poz,ciel,fov=30,**k:dict(J,vystup=O+nm,poz=poz,ciel=ciel,fov=fov,w=k.get('w',1500),h=k.get('h',1125))
mid=[0,(sy+h)*.42,0]
ks=f'{S}/{F}/{n}.kontrola.json';ks=ks if os.path.exists(ks) else f'{S}/{F}/{n}.siet.json'
N=dict(osoby=[dict(first='Anna',last='Šimková',birth='1932',death='2020')],epitaf='S láskou spomíname',farba=m.get('pismo','zlata'))
if len(sys.argv)<4 or sys.argv[3]=='a':
    uloha(n+'-ka',ks,[dict(J,vystup=O+'02-render-rovnaky-uhol.jpg',kamera=K,w=W,h=H)],m['kamen'],m.get('stela'),w=W,h=H,napis=N)
    b=cv2.imread(O+'02-render-rovnaky-uhol.jpg');cv2.imwrite(O+'03-prekryv-50.jpg',cv2.addWeighted(img,.5,b,.5,0),[1,92])
    g=lambda a:cv2.Canny(cv2.medianBlur(cv2.medianBlur(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),11),11),18,55);d=(img*.35).astype('uint8');d[g(img)>0]=(255,220,60);d[g(b)>0]=(60,60,255);cv2.imwrite(O+'04-rozdiel-hran.jpg',d,[1,92])
if len(sys.argv)<4 or sys.argv[3]=='b':
    L=max(l,w);sady=[P('05-celny.jpg',[0,.85,l/2+3.2],[0,(sy+h)*.45,0]),P('06-perspektiva.jpg',[1.9,1.55,l/2+2.0],[0,.32,-.1]),P('08-zadny.jpg',[-1.5,1.3,-l/2-2.3],[0,.42,-.2]),
      P('09-detail-fazety.jpg',[sx+.75,sy+h*1.05,sz+.85],[sx+.12,sy+h*.72,sz-.03],26),P('10-detail-ornamentov.jpg',[sx-.35,sy+h*.75,sz+1.35],[sx-.05,sy+h*.52,sz],26),P('11-detail-podstavca.jpg',[w/2+.75,sy+.45,sz+1.15],[w*.2,sy-.02,sz+.05],30),P('12-detail-krycej-dosky.jpg',[.55,z['povrch']['vrch']+1.0,l/2+.85],[0,z['povrch']['vrch']-.05,l*.18],34),P('13-kompletna-zostava.jpg',[-1.75,1.7,l/2+1.9],[0,.33,-.1])]
    uloha(n+'-kb',f'{S}/{F}/{n}.siet.json',sady,m['kamen'],m.get('stela'),napis=N)
    uloha(n+'-kc',f'{S}/{F}/{n}.siet.json',[P('07-bocny.jpg',[L*1.9,.75,0],[0,(sy+h)*.42,0])],m['kamen'],m.get('stela'),napis=N,svetlo='atelier')
