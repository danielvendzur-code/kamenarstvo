"""Presne telesa z obrysov: spline s malo bodmi, zaoblene hrany, V-rezy, klenby, CSG (manifold3d), export do konfiguracie."""
import numpy as np,base64,math
import manifold3d as M,mapbox_earcut as E
from scipy.interpolate import CubicSpline,PchipInterpolator
from shapely.geometry import Polygon
def krivka(pts,step=.006,closed=True):
    """pts [(x,y) hladky | (x,y,1) roh]. Medzi rohmi jeden kubicky spline; dva rohy vedla seba = usecka."""
    P=[(p[0],p[1],len(p)>2 and p[2]) for p in pts];n=len(P)
    c=[i for i in range(n) if P[i][2]]
    out=[]
    if not c:
        Q=np.array([p[:2] for p in P]+[P[0][:2]]);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1)**.7)]
        s=CubicSpline(t,Q,bc_type='periodic');m=max(24,int(np.linalg.norm(np.diff(Q,axis=0),axis=1).sum()/step));return s(np.linspace(0,t[-1],m,endpoint=False))
    if closed:P=P[c[0]:]+P[:c[0]]+[P[c[0]]]
    seg=[P[0]]
    for p in P[1:]:
        seg.append(p)
        if p[2] or p is P[-1]:
            Q=np.array([q[:2] for q in seg],float);L=np.linalg.norm(np.diff(Q,axis=0),axis=1).sum()
            if len(Q)==2:out.append(Q[:1])
            else:
                t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1)**.7)];s=CubicSpline(t,Q,bc_type='natural' if len(Q)>3 else 'not-a-knot')
                m=max(6,int(L/step));u=np.linspace(0,t[-1],600);A=s(u);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))]
                # hustota podla krivosti
                d=np.gradient(A,axis=0);dd=np.gradient(d,axis=0);k=np.abs(d[:,0]*dd[:,1]-d[:,1]*dd[:,0])/(np.linalg.norm(d,axis=1)**3+1e-12)
                w=np.r_[0,np.cumsum((1+np.minimum(k*.05,3))[1:]*np.diff(l))];out.append(np.c_[np.interp(np.linspace(0,w[-1],m+1)[:-1],w,A[:,0]),np.interp(np.linspace(0,w[-1],m+1)[:-1],w,A[:,1])])
            seg=[p]
    R=np.vstack(out)
    if not closed:R=np.vstack([R,P[-1][:2]])
    return R
def ccw(p):p=np.asarray(p,float);return p if np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])>0 else p[::-1]
def vnutro(p,d,limit=2.2):
    """Posun obrysu (CCW) dovnutra o d s ostrymi rohmi (mitre)."""
    a=p-np.roll(p,1,0);b=np.roll(p,-1,0)-p
    na=np.c_[-a[:,1],a[:,0]]/np.linalg.norm(a,axis=1)[:,None];nb=np.c_[-b[:,1],b[:,0]]/np.linalg.norm(b,axis=1)[:,None]
    m=na+nb;m/=np.maximum((m*nb).sum(1),.0)[:,None].clip(1e-3);L=np.linalg.norm(m,axis=1);m*=np.minimum(1,limit/L)[:,None]
    d=np.broadcast_to(np.asarray(d,float),(len(p),));return p+m*d[:,None]
def loft(rings):
    """Prstence (n,3) rovnakeho poctu bodov, zdola nahor (CCW zhora) -> uzavrete teleso."""
    n=len(rings[0]);V=np.vstack(rings).astype(np.float32);F=[]
    for k in range(len(rings)-1):
        for i in range(n):
            j=(i+1)%n;a,b,c,d=k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i;F+=[(a,b,c),(a,c,d)]
    def cap(r):return np.asarray(M.triangulate([np.asarray(r[:,:2],np.float32)],-1,False)).reshape(-1,3)
    top=cap(rings[-1])+(len(rings)-1)*n;bot=cap(rings[0])
    def orient(T,up):
        A=V[T[:,0],:2];B=V[T[:,1],:2];C=V[T[:,2],:2];s=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0]);T=T.copy();f=(s<0) if up else (s>0);T[f]=T[f][:,::-1];return T
    F=np.vstack([np.array(F),top,bot[:,::-1]]).astype(np.uint32)
    m=M.Manifold(M.Mesh(V,F));
    if m.status()!=M.Error.NoError:raise ValueError(m.status())
    return m
def zaoblenie(r,n=5):return [(r*(1-math.sin(a)),r*(1-math.cos(a))) for a in np.linspace(0,math.pi/2,n)]  # (odsadenie, vyska od hrany) od bokov po celo
def platna(obrys,z0,z1,predok=(),zadok=()):
    """Vytlacenie v osi z; predok/zadok = [(odsadenie dovnutra, hlbka od roviny)] od celnej roviny k boku."""
    p=ccw(obrys);R=[]
    for o,h in zadok:R.append(np.c_[vnutro(p,o),np.full(len(p),z0+h)])
    if not zadok:R.append(np.c_[p,np.full(len(p),z0)])
    if not predok:R.append(np.c_[p,np.full(len(p),z1)])
    for o,h in reversed(list(predok)):R.append(np.c_[vnutro(p,o),np.full(len(p),z1-h)])
    return loft(R)
def obla(r,n=5):return [(r*(1-math.sin(a)),r*(1-math.cos(a))) for a in np.linspace(0,math.pi/2,n)]
def faz(s,h):return [(s,0),(0,h)]
def zrez(os_,sirky,hlbky,z,pomer=.5,presah=.01):
    """V-rez pozdlz krivky; sirky/hlbky v uzloch 0..1, pomer = poloha dna medzi hranami (0 lava, 1 prava)."""
    A=np.asarray(os_,float);t=np.gradient(A,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];nn=np.c_[-t[:,1],t[:,0]]
    l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))];l/=l[-1]
    f=lambda v:np.interp(l,np.linspace(0,1,len(v)),v) if len(v)<3 else PchipInterpolator(np.linspace(0,1,len(v)),v)(l)
    w,h,q=f(sirky),f(hlbky),f(pomer if np.ndim(pomer) else [pomer,pomer]);V=[];F=[];n=len(A)
    for i in range(n):
        k=1+presah/max(h[i],1e-4);L=A[i]+nn[i]*w[i]*q[i]*k;R=A[i]-nn[i]*w[i]*(1-q[i])*k
        V+=[(*L,z+presah),(*A[i],z-h[i]),(*R,z+presah)]
    for i in range(n-1):
        a=i*3;b=a+3
        for j in range(3):
            k=(j+1)%3;F+=[(a+j,a+k,b+k),(a+j,b+k,b+j)]
    F+=[(0,2,1),((n-1)*3,(n-1)*3+1,(n-1)*3+2)]
    m=M.Manifold(M.Mesh(np.array(V,np.float32),np.array(F,np.uint32)))
    if m.volume()<0:m=M.Manifold(M.Mesh(np.array(V,np.float32),np.array(F,np.uint32)[:,::-1]))
    assert m.status()==M.Error.NoError,m.status();return m
def klenba(obrys,stred,z0,z1,h,n=9,e=2.2,min_s=.02):
    """Klenute teleso: obrys sa stahuje k stredu, vyska rastie ako superelipsa (srdce s hrebenom od zarezu)."""
    p=ccw(obrys);c=np.array(stred);R=[np.c_[p,np.full(len(p),z0)]]
    for a in np.linspace(0,math.pi/2,n):
        s=max(min_s,math.cos(a));H=h*(1-s**e)**(1/e);R.append(np.c_[c+(p-c)*s,np.full(len(p),z1+H)])
    return loft(R)
def bok(profil,x0,x1,fz=.004):
    """Profil v rovine (z,y) vytiahnuty po X; vrati teleso v (x,y,z)."""
    m=platna(np.asarray(profil,float),x0,x1,faz(fz,fz) if fz else (),faz(fz,fz) if fz else ())
    return m.transform(np.array([[0,0,1,0],[0,1,0,0],[1,0,0,0]],float)) if False else _zy(m)
def _zy(m):
    g=m.to_mesh();v=np.asarray(g.vert_properties)[:,:3];f=np.asarray(g.tri_verts);return M.Manifold(M.Mesh(np.c_[v[:,2],v[:,1],v[:,0]].astype(np.float32),f[:,::-1].astype(np.uint32)))
def zhora(m):
    """(x,-z,y) -> (x,y,z): teleso kreslene v podoryse (os hore = z)."""
    g=m.to_mesh();v=np.asarray(g.vert_properties)[:,:3];return M.Manifold(M.Mesh(np.c_[v[:,0],v[:,2],-v[:,1]].astype(np.float32),np.asarray(g.tri_verts).astype(np.uint32)))
def sit(m):
    g=m.to_mesh();return np.asarray(g.vert_properties)[:,:3].astype(float),np.asarray(g.tri_verts).astype(int)
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def balik(V,F):
    lo=V.min(0);s=(V.max(0)-lo).max()/65535;q=np.round((V-lo)/s).astype('<u2')
    # spojit totozne body
    u,inv=np.unique(q,axis=0,return_inverse=True);F=inv.reshape(-1)[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    return dict(o=[round(float(x),6) for x in lo],s=round(float(s),10),v=b64(u.astype('<u2')),i=b64(F.astype('<u2' if len(u)<65536 else '<u4')),n=int(len(u)))
def diel(m,kamen='hlavny',lesk=1,zrkadlo=None,naklon=0,zlom=32,**x):
    """zrkadlo = vyska y (alebo (y,z) bod roviny pri naklone) vodorovnej plochy, ktora dostane zrkadlenie."""
    V,F=sit(m);o=dict(kamen=kamen,lesk=lesk,zlom=zlom,**x)
    if zrkadlo is not None:
        y0,z0=(zrkadlo if np.ndim(zrkadlo) else (zrkadlo,0));a=naklon;n=np.array([0,math.cos(a),math.sin(a)])
        # lokalna sustava: x, smer k hlave v rovine, normala
        u=np.array([0,math.sin(a),-math.cos(a)]);O=np.array([0,y0,z0]);W=np.c_[V[:,0],(V-O)@u,(V-O)@n]
        T=W[F];top=(np.abs(T[:,:,2])<2e-4).all(1)
        o['hore']=balik(W,F[top]);o['siet']=balik(W,F[~top]);o['poz']=[0,round(y0,5),round(z0,5)];o['rx']=round(-math.pi/2+a,6)
    else:o['siet']=balik(V,F)
    return o
