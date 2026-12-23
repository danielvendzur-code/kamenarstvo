"""par.py <firma> <model…> -> fotka vedla renderu, _u/par.jpg"""
import sys,os;os.chdir(os.environ['STUDIO_PRACA']);from PIL import Image
q=sys.argv[1];N=sys.argv[2:];W=Image.new('RGB',(1880,max(1,-(-len(N)//2))*380))
for j,n in enumerate(N):
  for i,f in enumerate(('01-referencia','02-render-rovnaky-uhol')):
    a=Image.open(f'vystup/{q}/{n}/{f}.jpg').convert('RGB');a.thumbnail((468,376));W.paste(a,(j%2*940+i*470,j//2*380))
W.save('_u/par.jpg')
