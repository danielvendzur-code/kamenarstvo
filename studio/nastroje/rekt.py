import numpy as np,cv2
def rekt(cam,img,origin,ux,uy,w,h,ppm,out=None,gamma=1.0,grid=.1):
    """Vyrovnana rovina: bod = origin+x*ux+y*uy (m), x 0..w, y 0..h (hore)."""
    W,H=int(w*ppm),int(h*ppm);X,Y=np.meshgrid((np.arange(W)+.5)/ppm,h-(np.arange(H)+.5)/ppm)
    P=np.array(origin)+X[...,None]*np.array(ux)+Y[...,None]*np.array(uy);uv=cam.proj(P.reshape(-1,3)).reshape(H,W,2).astype(np.float32)
    o=cv2.remap(img,uv[...,0],uv[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if gamma!=1:o=(255*(o/255.)**(1/gamma)).astype(np.uint8)
    if out:
        g=o.copy();n=int(round(w/grid))
        for i in range(n+1):
            x=int(i*grid*ppm);cv2.line(g,(x,0),(x,H),(0,255,255) if i%5==0 else (0,140,140),1);cv2.putText(g,f'{i*grid+origin[0]:.2f}',(x+2,12),0,.4,(0,0,255),1)
        for i in range(int(round(h/grid))+1):
            y=int(H-i*grid*ppm);cv2.line(g,(0,y),(W,y),(255,255,0) if i%5==0 else (140,140,0),1);cv2.putText(g,f'{i*grid:.2f}',(2,y-2),0,.4,(0,0,255),1)
        cv2.imwrite(out,g)
    return o
