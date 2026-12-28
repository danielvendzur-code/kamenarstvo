"""Zlozi sukromnu ukazku: config.json + modely.json, AES-GCM, kluc ostava mimo repozitara."""
import sys,json,os,base64,importlib,secrets
S=os.environ['STUDIO_PRACA'].rstrip('/');R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
def kluc(slug):
    f=f'{S}/kluce/{slug}.key';os.makedirs(S+'/kluce',exist_ok=True)
    if not os.path.exists(f):open(f,'w').write(base64.urlsafe_b64encode(secrets.token_bytes(32)).decode().rstrip('='));os.chmod(f,0o600)
    return open(f).read().strip()
def zapis(slug,meno,data,gz=False):
    k=base64.urlsafe_b64decode(kluc(slug)+'=');iv=secrets.token_bytes(12);b=AESGCM(k).encrypt(iv,(__import__('gzip').compress if gz else (lambda b:b))(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()),None)
    d=f'{R}/klienti/{slug}';os.makedirs(d,exist_ok=True)
    json.dump(dict(format='studio-aes-gcm-v1',**(dict(gz=1) if gz else {}),iv=base64.b64encode(iv).decode(),data=base64.b64encode(b).decode()),open(f'{d}/{meno}','w'),separators=(',',':'));print(meno,len(b)//1024,'KB')

BOD='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
def rozdel(cfg):
    """Male obrazky kariet a kamenov idu do vlastneho suboru, ktory app.js pyta az po scene; na ich mieste ostane prazdny bod `#oN`."""
    P=[];kde={}
    def von(v):
        if not(isinstance(v,str) and v.startswith('data:image/') and len(v)>600):return v
        if v not in kde:kde[v]=len(P);P.append(v)
        return f'{BOD}#o{kde[v]}'
    def prejdi(o):return {k:prejdi(v) if isinstance(v,dict) else von(v) for k,v in o.items()}
    u=cfg.get('ukazka') or {}
    for k in('nahladyProfilov','nahladyTypov','nahladyRealizacii'):
        if u.get(k):u[k]=prejdi(u[k])
    for m in(u.get('materialy') or {}).values():
        if m.get('vzorka'):m['vzorka']=von(m['vzorka'])
    if P:u['obrazky']='obrazky.json'
    return P
def citaj(slug,meno):
    e=json.load(open(f'{R}/klienti/{slug}/{meno}'));b=AESGCM(base64.urlsafe_b64decode(kluc(slug)+'=')).decrypt(base64.b64decode(e['iv']),base64.b64decode(e['data']),None)
    return json.loads(__import__('gzip').decompress(b) if e.get('gz') else b)
if __name__=='__main__':   # publikuj.py rozdel <slug…>: starsia ukazka bez zmeny obsahu
    for slug in sys.argv[2:]:
        if not os.path.exists(f'{S}/kluce/{slug}.key'):sys.exit(f'chyba kluc {slug}')
        c=citaj(slug,'config.json');P=rozdel(c)
        if P:zapis(slug,'obrazky.json',P,gz=True);zapis(slug,'config.json',c,gz=True)
