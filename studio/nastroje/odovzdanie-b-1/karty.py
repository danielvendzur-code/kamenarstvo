"""Porovná karty s predvoleným typom. Nič nezapisuje ani nevytvára kľúče."""
import base64
import gzip
import json
from pathlib import Path
import sys

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def check(work):
    clients = Path(__file__).resolve().parents[2] / 'klienti'
    total = errors = 0
    keys = sorted((work / 'kluce').glob('*.key'))
    if not keys:
        raise SystemExit('Chýbajú kľúče v priečinku kluce.')
    for key in keys:
        client = clients / key.stem
        cipher = AESGCM(base64.urlsafe_b64decode(key.read_bytes().strip() + b'='))
        cfg = json.loads((client / 'config.json').read_bytes())
        raw = cipher.decrypt(base64.b64decode(cfg['iv']), base64.b64decode(cfg['data']), None)
        u = json.loads(gzip.decompress(raw) if cfg.get('gz') else raw)['ukazka']
        for shape in u['kolekcia']:
            total += 1
            expected = u.get('typyTvarov', {}).get(shape, 'jednohrob')
            image = u['nahladyProfilov'][shape]
            variants = u['nahladyTypov'][shape]
            if image != variants[expected]:
                errors += 1
                found = [k for k, v in variants.items() if v == image]
                print(key.stem, shape, 'karta', found, 'očakávané', expected)
    print(f'{errors} rozdielov z {total} kariet')
    return errors


if __name__ == '__main__':
    sys.exit(int(bool(check(Path(sys.argv[1])))))
