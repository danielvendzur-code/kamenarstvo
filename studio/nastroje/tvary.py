"""TVARY: overene recepty na detaily, ktore sa na hroboch opakuju. Kazda funkcia je kratka, skopiruj ju do modelu a zmen body.
python3 tvary.py  -> STUDIO_PRACA/tvary/tvary.jpg (zlava: skosenie, vejar, dva kamene, kriz, ryhy, kniha)
Suradnice stely: x od stredu, y od paty, z=0 zadna strana, z=HR rovne celo. Vsetko je skutocne teleso (manifold3d), nic nie je obrazok na ploche."""
import os,sys,json
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
import numpy as np
from geo import *;from scipy.interpolate import PchipInterpolator
HR=.10
zakl=[(-.30,0,1),(-.33,.35),(-.32,.62,1),(-.12,.74),(.14,.72),(.33,.60,1),(.33,.33),(.30,0,1)]
def platna_(P=zakl,h=HR,r=.004):return platna(krivka(P,.008),0,h,obla(r,5),faz(.002,.002)).as_original()   # as_original: potom sa da zistit, ktora plocha je povodna
def os_(P,n=90):return krivka([(*P[0],1),*P[1:-1],(*P[-1],1)],.006,closed=False)
def hladko(uzly,n):return PchipInterpolator(np.linspace(0,1,len(uzly)),uzly)(np.linspace(0,1,n))

def diely(m,zaklad,kamen='hlavny',matne=None,posun=(0,0,0),**x):
    """Rozdeli teleso na povodne (lestene) plochy a plochy po reze. Rez na skutocnom kameni byva matny a svetlejsi: bez tohto kresba na tmavom kameni zanikne.
    Ci je rez matny alebo lesteny, rozhodne fotka. matne=None = vsetko lestene."""
    m=m.translate(list(posun));g=m.to_mesh();V=np.asarray(g.vert_properties)[:,:3].astype(float);F=np.asarray(g.tri_verts).astype(int);r=np.asarray(g.run_index)//3;q=np.zeros(len(F),bool)
    for a,b,i in zip(r[:-1],r[1:],g.run_original_id):q[a:b]=i!=zaklad.original_id()
    T=V[F];nz=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);nz=nz[:,2]/(np.linalg.norm(nz,axis=1)+1e-15);s=q&(nz<.78)&(matne is not None)        # strme steny rezu su v tieni
    o=[]
    for k,l in((~q,dict(lesk=1)),(q&~s,dict(lesk=1) if matne is None else dict(lesk=0,drsne=.12,svetlost=matne)),(s,dict(lesk=0,svetlost=(matne or 0)*.35))):
        if k.any():u,i=np.unique(F[k],return_inverse=True);o.append(dict(kamen=kamen,zlom=32,siet=balik(V[u],i.reshape(-1,3)),**l,**x))
    return o
def skosenie(m,hrana,sirky,hlbky,h=HR):
    """Zrazena hrana, ktora sa POMALY straca. hrana = body po obryse; sirky a hlbky v uzloch 0..1 a na konci klesnu k nule.
    Strana von od stely musi byt vlavo v smere bodov. Rezeme klinom, takze plocha je hladka a bez zubov."""
    A=os_(hrana);n=len(A);t=np.gradient(A,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];von=np.c_[-t[:,1],t[:,0]];w=hladko(sirky,n);d=hladko(hlbky,n);V=[];F=[]
    for a,q,s,k in zip(A,von,w,d):
        i,o=a-q*s,a+q*.04;sk=k/max(s,1e-4);V+=[(*i,h),(*o,h-k-.04*sk),(*o,h+.05),(*i,h+.05)]
    for j in range(n-1):
        for c in range(4):
            e=(c+1)%4;p,q=j*4,j*4+4;F+=[(p+c,p+e,q+e),(p+c,q+e,q+c)]
    F+=[(0,2,1),(0,3,2),(n*4-4,n*4-3,n*4-2),(n*4-4,n*4-2,n*4-1)];V=np.array(V,np.float32);F=np.array(F,np.uint32);k=M.Manifold(M.Mesh(V,F))
    if k.volume()<0:k=M.Manifold(M.Mesh(V,F[:,::-1]))
    assert k.status()==M.Error.NoError,k.status();return m-k
def vejar(m,rebra,hlboko=.016,plytko=.003,stena=.009,h=HR,n=70):
    """Musla / plachta / kridlo: pas medzi dvoma rebrami je naklonena ploska, pri pravom rebre hlboka, pri lavom plytka, a k rebru stupa sikma stena sirky `stena`.
    Prave tato tmavsia stena kresli na fotke ciaru rebra; kolma stena by zpredu nebola vidno.
    rebra = ciary sprava dolava od miesta, kde sa zbiehaju, k obrysu; posledna lezi uz mimo stely. Ploche pasy v rovnakej hlbke vyzeraju ako nalepka."""
    R=[]
    for r in rebra:
        a=os_(r);k=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a,axis=0),axis=1))];u=np.linspace(0,k[-1],n);a=np.c_[np.interp(u,k,a[:,0]),np.interp(u,k,a[:,1])]
        R.append(np.vstack([a[0]-(a[1]-a[0])/np.linalg.norm(a[1]-a[0])*.06,a,a[-1]+(a[-1]-a[-2])/np.linalg.norm(a[-1]-a[-2])*.06]))
    for p,l in zip(R,R[1:]):
        V=[];F=[];N=len(p)
        for a,b in zip(p,l):
            s=a+(b-a)*min(.45,stena/max(np.hypot(*(b-a)),1e-6));V+=[(*a,h-plytko),(*s,h-hlboko),(*b,h-plytko),(*b,h+.05),(*a,h+.05)]
        for j in range(N-1):
            for c in range(5):
                e=(c+1)%5;x,y=j*5,j*5+5;F+=[(x+c,x+e,y+e),(x+c,y+e,y+c)]
        z=N*5-5;F+=[(0,2,1),(0,3,2),(0,4,3),(z,z+1,z+2),(z,z+2,z+3),(z,z+3,z+4)];V=np.array(V,np.float32);F=np.array(F,np.uint32);k=M.Manifold(M.Mesh(V,F))
        if k.volume()<0:k=M.Manifold(M.Mesh(V,F[:,::-1]))
        assert k.status()==M.Error.NoError and k.volume()>0;m-=k
    return m
def dva_kamene(P,deliaca,medzera=.004):
    """Dva kamene s cistou skarou: jedno teleso rozrezane jednou krivkou. Nikdy nekresli dva obrysy zvlast, nesadli by na seba."""
    a=os_(deliaca);t=np.gradient(a,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];n=np.c_[-t[:,1],t[:,0]]*medzera/2
    lavy=platna(np.vstack([a+n,[[-1,a[-1][1]],[-1,a[0][1]]]]),-1,1);pravy=platna(np.vstack([a-n,[[1,a[-1][1]],[1,a[0][1]]]]),-1,1);m=platna_(P);return m^lavy,m^pravy
def kriz(x,y,v,s=.022,hr=.012,h=HR):
    """Vypukly kriz (kov, svetly kamen): vlastny diel s vlastnym materialom, sedi v cele .001 a ma zrazene hrany."""
    b=v*.32;j=y+v*.66;q=s/2;P=[(x-q,y),(x+q,y),(x+q,j-q),(x+b,j-q),(x+b,j+q),(x+q,j+q),(x+q,y+v),(x-q,y+v),(x-q,j+q),(x-b,j+q),(x-b,j-q),(x-q,j-q)]
    return platna(np.array(P,float),h-.001,h+hr,faz(.003,.003))
def ryhy(m,ciary,sirka=.016,hlbka=.007,h=HR):
    """Ryta kresba (list, kridlo, obrysovy kriz): V-rez, ktory na oboch koncoch prirodzene vyznie. pomer .3 = jedna strana ryhy strma, druha pozvolna."""
    for c in ciary:m-=zrez(os_(c),[.002,sirka,.002],[.0008,hlbka,.0008],h,.35)
    return m
def kniha(w=.70,v=.50,h=.085,vyduta=.016):
    """Otvorena kniha: profil v podoryse, dve vypukle strany so zlabom uprostred, vytiahnuty do vysky. Lepsie ako dve naklonene dosky."""
    x=np.linspace(-w/2,w/2,81);u=np.abs(x)/(w/2);z=h-.030*np.exp(-(u/.10)**2)+vyduta*np.sin(np.pi*np.clip(u,0,1)**.8)-.012*u**3
    P=np.vstack([[[-w/2,0],[w/2,0]],np.c_[x,z][::-1]]);m=platna(P,0,v,faz(.002,.002),faz(.002,.002));g=m.to_mesh();V=np.asarray(g.vert_properties)[:,:3];return M.Manifold(M.Mesh(np.c_[V[:,0],V[:,2],V[:,1]].astype(np.float32),np.asarray(g.tri_verts)[:,::-1].astype(np.uint32)))

def ukazky():
    z=[platna_() for _ in range(4)]
    a=skosenie(z[0],[(-.33,.35),(-.332,.48),(-.32,.62)],[.0,.03,.055],[.0,.022,.040])
    a=skosenie(a,[(-.32,.62),(-.23,.695),(-.12,.74),(.02,.742),(.14,.72)],[.055,.052,.036,.014,.0],[.040,.036,.024,.009,.0])
    b=vejar(z[1],[[(-.04,.0),(-.05,.30),(-.01,.55),(.09,.76)],[(-.08,.0),(-.12,.30),(-.10,.55),(-.03,.77)],[(-.12,.0),(-.19,.28),(-.19,.52),(-.15,.75)],[(-.16,.0),(-.26,.26),(-.28,.48),(-.27,.70)],[(-.40,-.02),(-.42,.24),(-.42,.46),(-.42,.62)]])
    c,d=dva_kamene(zakl,[(-.10,-.02),(-.02,.20),(-.10,.45),(.04,.78)])
    f=ryhy(z[3],[[(-.22,.08),(-.10,.30),(-.20,.58)],[(-.17,.08),(-.03,.28),(-.10,.52)],[(-.12,.08),(.03,.24),(.0,.44)]],.022,.009);k=kniha()
    # (teleso, povodne teleso, kamen, svetlost rezu)
    return [[(a,z[0],'hlavny',1.5)],[(b,z[1],'hlavny',1.5)],[(c,None,'stela',None),(d,None,'hlavny',None)],[(z[2],None,'hlavny',None),(kriz(-.17,.22,.34),None,'stela',None)],[(f,z[3],'hlavny',1.9)],[(k,None,'hlavny',None)]]
if __name__=='__main__':
    from uloha import uloha
    S=os.environ['STUDIO_PRACA'].rstrip('/')+'/tvary';os.makedirs(S,exist_ok=True);D=[]
    for i,q in enumerate(ukazky()):
        for m,z,kam,mat in q:
            p=((i-2.5)*.80,.02,-.05);assert m.volume()>0;D+=diely(m,z,kam,mat,p) if z is not None else [diel(m.translate(list(p)),kam)]
    W=2.5
    D.append(diel(zhora(platna(np.array([(-W,-.35),(W,-.35),(W,.25),(-W,.25)]),0,.02)),'hlavny'))
    E=dict(stela=dict(diely=[diel(platna_().scale([.01]*3),'hlavny')],hrubka=.1,vyska=.7,sirka=.7,lice=dict(lava=-.002,prava=.002,vyska=.005,z=.001,obrys=[(-.002,0),(.002,0),(.002,.005),(-.002,.005)])),zaklady=dict(jednohrob=dict(rozmery=dict(sirka=5.,dlzka=.7),diely=D,stela=dict(x=0,y=.02,z=0,mierka=1),povrch=dict(vrch=.02,predokPodstavca=.2,doplnky=dict(x=0,y=.02,z=.3)))))
    p=S+'/tvary.siet.json';json.dump(E,open(p,'w'));uloha('tvary',p,[dict(typ='jednohrob',vystup=S+'/tvary.jpg',poz=[-1.0,1.1,5.6],ciel=[-.05,.40,0],w=2000,h=620,fov=16)],'absolute-black','viscont-white')
