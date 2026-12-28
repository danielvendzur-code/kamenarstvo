"""Kamera + rozmery z jednej fotky. Svet: X vpravo, Y hore, Z k pate, v metroch."""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
class Cam:
    def __init__(s,f,rv,C,c):s.f,s.C,s.c=f,np.array(C,float),np.array(c,float);s.R=R.from_rotvec(rv).as_matrix();s.rv=np.array(rv)
    def proj(s,P):
        q=(np.atleast_2d(P)-s.C)@s.R.T;return np.c_[s.c[0]+s.f*q[:,0]/q[:,2],s.c[1]+s.f*q[:,1]/q[:,2]]
    def ray(s,uv):
        uv=np.atleast_2d(uv);d=np.c_[(uv-s.c)/s.f,np.ones(len(uv))]@s.R;return d
    def hit(s,uv,axis,val):
        d=s.ray(uv);t=(val-s.C[axis])/d[:,axis];return s.C+d*t[:,None]
def look(az,el,dist,target):
    # az: uhol od +Z k +X (kladny = kamera vpravo)
    a,e=np.radians(az),np.radians(el);C=np.array(target)+dist*np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    z=np.array(target)-C;z/=np.linalg.norm(z);x=np.cross(z,[0,1,0]);x/=np.linalg.norm(x);y=np.cross(z,x)
    return R.from_matrix(np.array([x,y,z])).as_rotvec(),C
def fit(points,dims0,priors,size=(1500,1200),az=30,el=25,dist=3,f0=1700,target=(0,.3,0),verbose=True,fprior=(1700,600),pp=80):
    """points: [(fn(d)->xyz , (u,v), sigma[, 'u'|'v'|(nx,ny) len jedna zlozka])]"""
    keys=list(dims0);rv,C=look(az,el,dist,target);x0=np.r_[f0/1000,rv,C,[dims0[k] for k in keys],0,0]
    def unpack(x):return Cam(x[0]*1000,x[1:4],x[4:7],(size[0]/2+x[-2]*1000,size[1]/2+x[-1]*1000)),dict(zip(keys,x[7:-2]))
    def res(x):
        c,d=unpack(x);r=[]
        for fn,uv,s,*n in points:
            p=fn(d)
            if isinstance(p,tuple) and len(p)==2 and np.ndim(p[0])==1:   # priamka: vzdialenost bodu od priemetu priamky
                a,b=c.proj(np.array(p));t=b-a;nn=np.array([-t[1],t[0]])/np.linalg.norm(t);r.append(nn@(np.array(uv)-a)/s)
            else:
                e=(c.proj(np.array(p,float))[0]-uv)/s;r+=list(e)
        for k,(m,s) in priors.items():r.append((d[k]-m)/s)
        r.append((x[0]*1000-fprior[0])/fprior[1]);r+=[x[-2]*1000/pp,x[-1]*1000/pp];return np.array(r)
    best=None
    for da in(0,-15,15):
        for df in(.8,1,1.4):
            rv,C=look(az+da,el,dist*df,target);x=x0.copy();x[0]=f0/1000*df;x[1:4]=rv;x[4:7]=C
            try:s=least_squares(res,x,loss='soft_l1',max_nfev=400)
            except Exception as e:continue
            if best is None or s.cost<best.cost:best=s
    c,d=unpack(best.x)
    if verbose:
        print('cost',round(best.cost,2),'f',round(c.f),'pp',c.c.round(),'C',c.C.round(3),{k:round(float(v),3) for k,v in d.items()})
        for i,(fn,uv,s,*n) in enumerate(points):
            p=fn(d)
            if isinstance(p,tuple) and np.ndim(p[0])==1 and len(p)==2:
                a,b=c.proj(np.array(p));t=b-a;nn=np.array([-t[1],t[0]])/np.linalg.norm(t);print(i,'line',round(float(nn@(np.array(uv)-a)),1),end='; ')
            else:print(i,(c.proj(np.array(p,float))[0]-uv).round(1),end='; ')
        print()
    return c,d
