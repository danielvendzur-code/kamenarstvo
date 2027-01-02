"""uloha(nazov, sady, kamen, stela, ...) -> spusti render cez produkcny renderer"""
import json,subprocess,os,glob
B=os.environ['STUDIO_PRACA'].rstrip('/')+'/';T=os.path.dirname(os.path.abspath(__file__))+'/'
def nk(c,K):
    import numpy as np;return dict(f=c.f,c=list(map(float,c.c)),C=((c.C-np.array(K['posun']))*K['mierka']).tolist(),R=c.R.tolist())
def INE(siete):
    # kamene pomenovane priamo v dieloch siete
    import re;return sorted(set(re.findall(r'"kamen": ?"([^"]+)"',open(siete).read()))-{'hlavny','stela','zlato','starozlato','svetlozlato','striebro','bronz','biela','spara','omietka','sklo','plamen','ocel','cire','chrom','saten','satenzlato','zlatolesk','ciernykov','dymove','sklocire','plast','sviecka'})
def uloha(meno,siete,sady,kamen,stela=None,**k):
    U=dict(ciste=bool(os.environ.get('STUDIO_CISTE')),zem=float(os.environ.get('STUDIO_ZEM') or (2.2 if os.environ.get('STUDIO_CISTE') else 0)),port=int(os.environ.get('STUDIO_PORT') or 8123),siete=siete,kamen=kamen,stela=stela,ine=INE(siete),materialy={k:v for g in sorted(glob.glob(os.path.dirname(os.path.abspath(str(siete)))+'/materialy*.json'),key=lambda p:(os.path.basename(p)!='materialy.json',p)) for k,v in json.load(open(g)).items()},sady=sady,**k);os.makedirs(B+'_u',exist_ok=True);f=B+f'_u/{meno}.json';json.dump(U,open(f,'w'))
    r=subprocess.run(['flock',B+'_u/.render'+('2' if os.getpid()%2 else ''),'node',T+'render.cjs',f],capture_output=True,text=True,timeout=400);print((r.stdout+r.stderr)[:1500])
