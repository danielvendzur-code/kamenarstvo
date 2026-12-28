import sys
from PIL import Image,ImageDraw,ImageFont
f,x0,y0,x1,y1,s,out=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
im=Image.open(f).convert('RGB').crop((int(x0),int(y0),int(x1),int(y1)));im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
d=ImageDraw.Draw(im,'RGBA');step=20 if s>=2.5 else 50 if s>=1 else 100
fo=ImageFont.load_default(13)
x=int(x0//step+1)*step
while x<x1:
    X=(x-x0)*s;d.line([(X,0),(X,im.height)],fill=(255,255,0,70 if x%100 else 150));d.text((X+2,1),str(x),fill=(255,60,60),font=fo);x+=step
y=int(y0//step+1)*step
while y<y1:
    Y=(y-y0)*s;d.line([(0,Y),(im.width,Y)],fill=(0,255,255,70 if y%100 else 150));d.text((1,Y+1),str(y),fill=(255,60,60),font=fo);y+=step
im.save(out,quality=92)
