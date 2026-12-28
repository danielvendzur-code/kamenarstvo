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
