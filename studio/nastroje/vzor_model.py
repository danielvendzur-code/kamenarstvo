"""Vzor modelu: stela s rovnym celom, rezany list, soklik, krycia doska, telo a soklova platna.
Spustenie: python3 vzor_model.py <firma>  -> <firma>/vzor.siet.json + kontrolne rendery.
Pre skutocnu pracu skopiruj do STUDIO_PRACA/<firma>/m/<model>.py a tvar meraj z kalibrovanej fotky (kalib.py, rekt.py, drat.py, meraj.py).
Suradnice: X vpravo, Y hore, Z k noham; v exporte je pociatok v strede hrobu na zemi, stela ma vlastnu sustavu (z=0 zadna strana)."""
import os,sys,json,math
import numpy as np
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from geo import *
from uloha import uloha
S=os.environ['STUDIO_PRACA'].rstrip('/')
HR=.10  # hrubka stely
OBRYS=[(-.36,0,1),(-.40,.40),(-.41,.72,1),(-.20,.86),(.10,.80),(.38,.70,1),(.40,.36),(.36,0,1)]  # malo bodov; 1 = skutocny roh
def stela():
    m=platna(krivka(OBRYS,.008),0,HR,obla(.008,6),faz(.003,.003))
    # rezany list: dva V-rezy, sirka a hlbka sa na koncoch prirodzene straca
    for a,b,c in(((-.30,.10),(-.22,.36),(-.27,.62)),((-.24,.10),(-.13,.32),(-.17,.55))):
        t=np.linspace(0,1,60)[:,None];o=(1-t)**2*np.array(a)+2*t*(1-t)*np.array(b)+t*t*np.array(c)
        m-=zrez(o,[.002,.030,.002],[.0008,.012,.0008],HR,.35)
    return m
def celo(m,h):
    """Rovne celo musi byt samostatny diel s lice=1, inak sa nezobrazi napis a na ploche vzniknu tiene."""
    V,F=sit(m);T=V[F];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-15
    k=(np.abs(T[:,:,2]-h).max(1)<2e-5)&(n[:,2]>.5);o=[]
    for q,l in((k,dict(lice=1)),(~k,{})):
        u,i=np.unique(F[q],return_inverse=True);o.append(dict(kamen='stela',lesk=1,zlom=40,siet=balik(V[u],i.reshape(-1,3)),**l))
    return o
def obdl(w,z0,z1):return np.array([(-w/2,-z1),(w/2,-z1),(w/2,-z0),(-w/2,-z0)],float)
def kvader(w,z0,z1,y0,y1,hrana=.006):return zhora(platna(obdl(w,z0,z1),y0,y1,obla(hrana,5),faz(.002,.002)))
def export():
    f=lambda v:round(float(v),4)
    st=dict(diely=celo(stela(),HR),hrubka=HR,vyska=f(.85),sirka=.81,
        lice=dict(lava=-.12,prava=.34,vyska=.74,z=HR,obrys=[(-.10,.03),(.33,.03),(.36,.36),(.34,.66),(.10,.74),(-.10,.76),(-.05,.40)]))
    Z={}
    for typ,W,L,m in(('jednohrob',.95,2.05,1),('dvojhrob',1.85,2.05,1.3),('urnovy',.80,.95,.8)):
        zp,zz=L/2,-L/2;YT=.36;YS=YT+.09;zs=zz+.17
        doska=kvader(W,zz,zp,YT-.045,YT,.010);telo=kvader(W-.10,zz+.05,zp-.05,.05,YT-.045,.003);sokel=kvader(W+.12,zz-.06,zp+.06,0,.05);podst=kvader(W-.04,zz+.02,zz+.32,YT,YS)
        Z[typ]=dict(rozmery=dict(sirka=f(W+.12),dlzka=f(L+.12)),diely=[
            diel(doska,zrkadlo=f(YT),odraz=2,kryt=1,pole=dict(left=f(-W/2+.06),right=f(W/2-.06),height=f(L-.6),bottom=f(-(zp-.08)))),
            diel(telo,tien=[[f(YT-.045),-.09,.5],[.05,.05,.3]]),diel(sokel),diel(podst)],
            stela=dict(x=0,y=f(YS),z=f(zs),mierka=m),
            povrch=dict(vrch=f(YT),predokPodstavca=f(zz+.33),doplnky=dict(x=f(W/2-.1),y=f(YS),z=f(zs))))
    return dict(stela=st,zaklady=Z)
if __name__=='__main__':
    q=sys.argv[1];d=f'{S}/{q}';os.makedirs(d,exist_ok=True);p=f'{d}/vzor.siet.json';json.dump(export(),open(p,'w'),separators=(',',':'));print(os.path.getsize(p)//1024,'KB')
    N=dict(osoby=[dict(first='Anna',last='Šimková',birth='1932',death='2020')],epitaf='S láskou spomíname',farba='zlata')
    s=lambda typ,poz,ciel:dict(typ=typ,vystup=f'{d}/vzor-{typ}.jpg',poz=poz,ciel=ciel,w=1000,h=750,fov=32)
    uloha('vzor',p,[s('jednohrob',[1.9,1.6,3.1],[0,.35,0]),s('dvojhrob',[2.4,1.9,3.7],[0,.4,0]),s('urnovy',[1.3,1.2,2.2],[0,.45,0])],'impala','absolute-black',napis=N)
