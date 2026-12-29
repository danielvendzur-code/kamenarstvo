"""LEKCIA: od jednej fotky k modelu, ktory na nej presne lezi. Spusti ju pred prvou firmou a potom skopiruj ako zaklad pre kazdy model.
  export STUDIO_PRACA=/sukromny/priecinok ; server na porte 8123 bezi v priecinku studio
  python3 vzor_model.py lekcia     -> "fotka" lekcia/vzor-jednohrob.jpg (vymysleny hrob, ktoreho skutocne rozmery pozname)
  python3 lekcia.py                -> lekcia/1-kamera.png, 2-celo.png, 3-obrys.png, 4-prekryv.png a cisla
Pre skutocnu fotku vymen iba: FOTO, body v kroku 1, body v kroku 3 a rozmery telies v kroku 4."""
import os,sys
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
import numpy as np,cv2
from scipy.optimize import least_squares;from shapely.geometry import Polygon,Point;from shapely.ops import unary_union
from geo import *;from kalib import fit;from rekt import rekt;from drat import hrany;from meraj import lab,odchylky,stat
D=os.environ['STUDIO_PRACA'].rstrip('/')+'/lekcia/';FOTO=cv2.imread(D+'vzor-jednohrob.jpg');H_,W_=FOTO.shape[:2]

# ---------------------------------------------------------------- 1. KAMERA
# Svet: X vpravo, Y hore (0 = zem), Z k noham. Stred hrobu je x=0; predna hrana dosky z=0, hlava je v zapornom z.
# Jednu mieru zvolis (sirka dosky W), ostatne su nezname rozmery `d` a dopocita ich fit().
# Body citaj zo zvacseneho vyrezu: python3 crop.py fotka x0 y0 x1 y1 4 vyrez.png  (mriezka ma cisla v px fotky). Nikdy nie z oka z celej fotky.
W=.95
s=lambda x,y,z:(lambda d:(x(d),y(d),z(d)))                       # bod
def ciara(a,b):return lambda d:(a(d),b(d))                       # hrana: bod staci hocikde na nej (zaoblene a zakryte rohy)
xs=lambda k:lambda d:k*(W/2+d['ps']);xt=lambda k:lambda d:k*(W/2-d['pt']);xp=lambda k:lambda d:k*(W/2-d['pp'])
o=lambda v:lambda d:v;zs=lambda d:d['ps'];zz=lambda d:-d['L']-d['ps']
yh=lambda d:d['hs'];yd=lambda d:d['Y'];yt=lambda d:d['Y']-d['T'];yp=lambda d:d['Y']+d['hp'];zt=lambda d:-d['pt'];zd=lambda d:-d['L'];zq=lambda d:-d['zp'];zb=lambda d:-d['L']+d['pt']
BODY=[ # (co to je v priestore, (u,v) na fotke, presnost v px). Najcennejsie su paty telies: tam hrana nie je zaoblena. Body musia byt vpredu, vzadu, vlavo, vpravo aj hore.
 (s(xs(-1),o(0),zs),(99.5,585.5),1),(s(xs(1),o(0),zs),(449,709.5),1),(s(xs(1),o(0),zz),(793,409.5),1),        # sokel na zemi: vlavo, vpredu, vzadu
 (s(xs(-1),yh,zs),(98.5,568.5),1.5),(s(xs(1),yh,zz),(793,396.5),1.5),                                         # sokel hore (zaobleny, preto vacsia neistota)
 (s(xt(-1),yh,zt),(160,561),1),(s(xt(1),yh,zt),(434.5,651.5),1),(s(xt(1),yh,zb),(752.5,399.5),1),             # pata tela na sokli: vlavo, vpredu, vzadu
 (s(o(-W/2),yd,o(0)),(122,454.5),1.5),(s(o(-W/2),yt,o(0)),(122.5,469),1),                                     # doska vlavo: hore, dole
 (s(o(W/2),yd,zd),(776.5,312),1.5),(s(o(W/2),yt,zd),(776.5,322.5),1),                                         # doska vzadu vpravo
 (ciara(s(o(-W/2),yd,o(0)),s(o(-W/2),yd,zd)),(312,371.5),1.5),                                                # lava hrana dosky: jeden bod hocikde na nej
 (s(xp(-1),yd,zq),(493.5,295.5),1),(s(xp(1),yd,zq),(736,334.5),1),                                            # pata sokliku
 (s(xp(-1),yp,zq),(493.5,271),1.5),(s(xp(1),yp,zq),(737,308.5),1.5)]                                          # soklik hore
START=dict(L=2.,Y=.4,T=.05,hs=.05,hp=.1,ps=.05,pt=.05,pp=.02,zp=1.7)                                           # odhad
ISTOTA=dict(L=(2.,.4),T=(.045,.02),hs=(.05,.03),ps=(.05,.04),pt=(.05,.03),pp=(.02,.03))                          # (co je bezne, o kolko sa moze lisit)
cam,d=fit(BODY,START,ISTOTA,size=(W_,H_),az=33,el=22,dist=3.6,f0=1300,target=(0,.3,-1),fprior=(1300,500),pp=20)
# Kontrola: zvysky vypisane vyssie maju byt do 1-1.5 px. Jeden velky zvysok = zle precitany bod, NIE dovod zvacsit toleranciu.

# ---------------------------------------------------------------- 2. VYROVNANE CELO
# Celo stely je rovina z=ZC na sokliku. ZC najdes z paty stely: bod na fotke sa prenesie na vrch soklika.
YS=d['Y']+d['hp'];PATA=np.array([(539.5,264.5),(728,292)]);p=cam.hit(PATA,1,YS);ZC=float(p[:,2].mean());print('pata stely x,z:',p[:,[0,2]].round(3).tolist())
rekt(cam,FOTO,(-.5,YS,ZC),(1,0,0),(0,1,0),1.,.95,900,D+'2-celo.png',gamma=2.2)                                   # mriezka po 0.1; tu citaj body obrysu

# ---------------------------------------------------------------- 3. OBRYS z mala bodov
# (x od stredu hrobu, y od sokla[, 1 = skutocny roh]), dokola. Medzi rohmi ide hladka krivka: 1-3 body na cely obluk stacia.
OBRYS=[(-.36,0,1),(-.40,.40),(-.41,.72,1),(-.20,.86),(.10,.80),(.38,.70,1),(.40,.36),(.36,0,1)]
# Hrubku NEHADAJ a nenechaj ju dopocitat z obrysu (silueta by sadla aj so zlou hrubkou): odmeraj ju z paty bocnej plochy, zadny roh minus predny.
HR=round(float(ZC-cam.hit([(739.5,284)],1,YS)[0,2]),3);print('hrubka stely:',HR)
LAB=lab(FOTO);v3=lambda q,z=0:np.c_[q[:,0],q[:,1]+YS,np.full(len(q),ZC+z)]
def silueta_obrysu(O,h):
    """priemet celej hrubej platne: tieto hrany su proti pozadiu ostre, na rozdiel od zaoblenej prednej hrany"""
    q=krivka(O,.012);return unary_union([Polygon(cam.proj(v3(q,-z))).buffer(0) for z in np.linspace(.008,h,7)]).exterior
def zmeraj(O,h,r=6):
    """skutocna poloha hrany na fotke v okoli siluety; pata pri sokliku a slabe prechody sa vynechaju"""
    g=silueta_obrysu(O,h);uv=np.array([g.interpolate(x).coords[0] for x in np.arange(0,g.length,1.)]);p,n,e=odchylky(LAB,uv,krok=3,r=r,blizko=3,minC=6)
    ok=~np.isnan(e)&(cam.hit(p,2,ZC-h/2)[:,1]-YS>.05);return p,n,np.where(ok,e,np.nan)
def doladi(O,h,kol=3):
    """Posunie tych par riadiacich bodov tak, aby silueta sadla na nameranu hranu. Pocet bodov sa NEMENI, preto krivka ostane cista bez zubov."""
    for _ in range(kol):
        p,n,e=zmeraj(O,h);ok=~np.isnan(e);Q=[Point(*x) for x in (p+n*np.nan_to_num(e)[:,None])[ok]];X0=np.array([a[:2] for a in O]);dole=X0[:,1]<=0
        def rez(v):
            X=X0+v.reshape(-1,2)*.01;X[dole,1]=0;g=silueta_obrysu([(*x,*a[2:]) for x,a in zip(X,O)],h);return np.r_[[g.distance(q) for q in Q],v*.15]
        v=least_squares(rez,np.zeros(X0.size),loss='soft_l1',max_nfev=6).x;X=X0+v.reshape(-1,2)*.01;X[dole,1]=0;O=[(round(float(x[0]),4),round(float(x[1]),4),*a[2:]) for x,a in zip(X,O)]
    return O
print('silueta pred doladenim',stat(zmeraj(OBRYS,HR)[2]));OBRYS=doladi(OBRYS,HR);print('silueta po doladeni   ',stat(zmeraj(OBRYS,HR)[2]));print('OBRYS =',OBRYS)   # tieto cisla prepis do modelu
celo=krivka(OBRYS,.008)
im=cv2.resize(FOTO,None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC);im=(255*(im/255.)**.5).astype(np.uint8)
cv2.polylines(im,[np.round((cam.proj(v3(celo))+.5)*3).astype(int)],True,(0,0,255),1,cv2.LINE_AA)
for a in OBRYS:cv2.circle(im,tuple(int(round((t+.5)*3)) for t in cam.proj(v3(np.array([a[:2]])))[0]),5,(0,255,255) if len(a)>2 else (0,255,0),2)
cv2.imwrite(D+'3-obrys.png',im[0:930,1500:2340])                                                               # zlte = rohy, zelene = hladke body

# ---------------------------------------------------------------- 4. TELESA a prekrytie cez fotku
def kv(x,z0,z1,y0,y1,r):return zhora(platna(np.array([(-x,-z1),(x,-z1),(x,-z0),(-x,-z0)]),y0,y1,obla(r,5),faz(.002,.002)))
Y,L=d['Y'],d['L'];T=[platna(celo,0,HR,obla(.008,6),faz(.003,.003)).translate([0,YS,ZC-HR]),
 kv(W/2,-L,0,Y-d['T'],Y,.010),kv(W/2-d['pt'],-L+d['pt'],-d['pt'],d['hs'],Y-d['T'],.003),kv(W/2+d['ps'],-L-d['ps'],d['ps'],0,d['hs'],.006),kv(W/2-d['pp'],-L+.02,-d['zp'],Y,YS,.006)]
hrany(cam,T,FOTO,D+'1-kamera.png',s=1.6);hrany(cam,T[:1],FOTO,D+'4-prekryv.png',(515,0,775,310),3)

# ---------------------------------------------------------------- 5. CISLA namiesto pocitu
p,n,e=zmeraj(OBRYS,HR);print('silueta stely, px fotky:',stat(e))                                             # ciel: median do .5, P95 do 1.5
for q in np.argsort(-np.nan_to_num(np.abs(e)))[:4]:print('  najhorsie miesto',p[q].round().astype(int).tolist(),'odchylka',round(float(e[q]),2)) # tam sa pozri na 4-nasobny vyrez
SKUT=dict(L=2.05,Y=.36,T=.045,hs=.05,hp=.09,ps=.06,pt=.05,pp=.02,zp=1.73);print('rozmer: zistene / skutocne (iba v lekcii ich pozname)');print({k:(round(float(d[k]),3),SKUT[k]) for k in SKUT})
