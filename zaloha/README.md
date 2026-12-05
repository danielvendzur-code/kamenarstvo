# Záloha zdrojov modelov

`zdroje-modelov.enc` je šifrovaný archív `tar.gz` so zdrojmi modelov 10 firiem: obrysy, mapy, skripty a recepty kameňov.
Formát súboru: `AESGCM1` + 12 bajtov IV + šifrované dáta (AES-256-GCM). Kľúč nie je v repozitári.

Rozbalenie (Python, kľúč v base64url):
```
python3 -c "import sys,base64;from cryptography.hazmat.primitives.ciphers.aead import AESGCM as A;k=base64.urlsafe_b64decode(sys.argv[1]+'==');c=open('zdroje-modelov.enc','rb').read();open('zdroje.tgz','wb').write(A(k).decrypt(c[7:19],c[19:],None))" KLUC
```
