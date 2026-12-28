"""Priecne LAB profily +-12 px cez siluetu modelu; 50 % prechod; median/P95/max; doladenie kontrolnych bodov."""
import numpy as np,cv2
from scipy.ndimage import map_coordinates,gaussian_filter1d
def lab(img):return cv2.cvtColor(img.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
def profil(L,p,n,r=12,k=.25,sirka=2):
    t=np.arange(-r,r+k/2,k);tt=np.array([-n[1],n[0]]);A=0
    for s in np.linspace(-sirka,sirka,5):
        q=p+tt*s;A=A+np.stack([map_coordinates(L[...,c],[q[1]+t*n[1],q[0]+t*n[0]],order=1,mode='nearest') for c in range(3)],1)
    return t,A/5
def prechod(L,p,n,r=12,minC=9,blizko=None):
    """posun hrany pozdlz n (px) alebo nan. Hlada najsilnejsi prechod (vazeny vzdialenostou), poloha = 50 % medzi strednymi hodnotami stran."""
    t,A=profil(L,p,n,r);G=gaussian_filter1d(A,3,axis=0);g=np.linalg.norm(np.gradient(G,axis=0),axis=1)*4
    w=g*np.exp(-(t/(blizko or r*.8))**2);i=int(np.argmax(w[8:-8]))+8
    a=np.median(A[max(0,i-18):max(1,i-7)],0);b=np.median(A[i+7:i+18],0);d=b-a;c=np.linalg.norm(d)
    if c<minC:return np.nan
    u=(A-a)@d/(d@d);j=max(0,i-10);h=u[j:i+11];x=np.nonzero((h[:-1]<.5)&(h[1:]>=.5))[0]
    if not len(x):return np.nan
    m=x[np.argmin(np.abs(x+j-i))];return t[j+m]+.25*(.5-h[m])/(h[m+1]-h[m]+1e-9)
def krivka_px(cam,P3):return cam.proj(P3)
def odchylky(L,uv,uzavreta=True,krok=2.5,maska=None,**k):
    """uv: hustejsia krivka v px. Vrati polohy, normaly, odchylky."""
    Q=np.vstack([uv,uv[:1]]) if uzavreta else uv;l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];m=int(l[-1]/krok);s=np.linspace(0,l[-1],m,endpoint=False)
    p=np.c_[np.interp(s,l,Q[:,0]),np.interp(s,l,Q[:,1])];d=np.gradient(p,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;n=np.c_[d[:,1],-d[:,0]]
    e=np.array([np.nan if (maska is not None and maska(p[i])) else prechod(L,p[i],n[i],**k) for i in range(m)]);return p,n,e
def stat(e):
    a=np.abs(e[~np.isnan(e)]);return dict(n=len(a),median=round(float(np.median(a)),2),P95=round(float(np.percentile(a,95)),2),max=round(float(a.max()),2)) if len(a) else {}
def silueta(I,ids):
    """Najvacsi obrys masky dielov."""
    M=np.isin(I,ids).astype(np.uint8);c,_=cv2.findContours(cv2.resize(M,None,fx=4,fy=4,interpolation=cv2.INTER_NEAREST),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    return [(gaussian_filter1d(q[:,0].astype(float),4,axis=0,mode='wrap')+.5)/4-.5 for q in c if len(q)>150]
