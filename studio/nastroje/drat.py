"""Prekrytie telesa cez fotku bez WebGL: z-buffer maska, normaly, hrany."""
import numpy as np,cv2
from geo import sit
def raster(cam,mans,size,ss=1):
    W,H=size;Z=np.full((H,W),np.inf);I=np.full((H,W),-1,int);N=np.zeros((H,W,3))
    for k,m in enumerate(mans):
        V,F=sit(m);q=(V-cam.C)@cam.R.T;uv=np.c_[cam.c[0]+cam.f*q[:,0]/q[:,2],cam.c[1]+cam.f*q[:,1]/q[:,2]]
        T=V[F];nn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);L=np.linalg.norm(nn,axis=1);ok=L>1e-12;nn[ok]/=L[ok][:,None]
        f=((cam.C-T[:,0])*nn).sum(1)>0
        for t in np.nonzero(f&ok)[0]:
            a,b,c=uv[F[t]];x0=max(int(np.floor(min(a[0],b[0],c[0]))),0);x1=min(int(np.ceil(max(a[0],b[0],c[0]))),W-1);y0=max(int(np.floor(min(a[1],b[1],c[1]))),0);y1=min(int(np.ceil(max(a[1],b[1],c[1]))),H-1)
            if x1<x0 or y1<y0:continue
            D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            if abs(D)<1e-9:continue
            X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/D;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/D
            iz=(1-u-v)/q[F[t][0],2]+u/q[F[t][1],2]+v/q[F[t][2],2];z=1/iz;M=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(z<Z[y0:y1+1,x0:x1+1])
            Z[y0:y1+1,x0:x1+1][M]=z[M];I[y0:y1+1,x0:x1+1][M]=k;N[y0:y1+1,x0:x1+1][M]=nn[t]
    return Z,I,N
def hrany(cam,mans,img,out,crop=None,s=1,uhol=.92,farba=(0,0,255)):
    H,W=img.shape[:2];Z,I,N=raster(cam,mans,(W,H));Z=np.where(np.isinf(Z),1e9,Z);E=np.zeros((H,W),bool)
    for ax in(0,1):
        a=np.roll(I,1,ax);n=np.roll(N,1,ax);z=np.roll(Z,1,ax);E|=(a!=I)|(((n*N).sum(2)<uhol)&(I>=0)&(a>=0))|((np.abs(z-Z)>.03)&(I>=0)&(a>=0))
    if crop:x0,y0,x1,y1=crop
    else:x0,y0,x1,y1=0,0,W,H
    o=cv2.resize(img[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC);ov=cv2.resize(E[y0:y1,x0:x1].astype(np.uint8),(o.shape[1],o.shape[0]),interpolation=cv2.INTER_NEAREST)>0
    if s>1:ov&=cv2.erode(ov.astype(np.uint8),np.ones((max(1,int(s)-1),)*2))>0 if s>=3 else ov
    o[ov]=(o[ov]*.25+np.array(farba)*.75).astype(np.uint8);cv2.imwrite(out,o);return Z,I,N
