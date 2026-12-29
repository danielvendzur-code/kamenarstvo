"""Read-only validation of the two supplied model sets, without running bundled scripts."""
import base64
import collections
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image


def read(path):
    return json.loads(path.read_bytes())


def check(folder):
    sizes = {'jednohrob', 'dvojhrob', 'urnovy'}
    materials = {k for p in folder.glob('materialy*.json') for k in read(p)}
    stones = set(read(folder / 'kamene.json'))
    models = read(folder / 'modely.json')
    if len(models) != 6 or len({m['id'] for m in models}) != 6:
        raise ValueError(f'{folder.name}: chýbajúci alebo duplicitný model')
    for model in models:
        name = model['siet']
        if model['kamen'] not in materials & stones:
            raise ValueError(f'{name}: chýba materiál')
        data = read(folder / (name + '.siet.json'))
        if set(data['zaklady']) != sizes:
            raise ValueError(f'{name}: chýba typ hrobu')
        read(folder / (name + '.kam.json'))
        with Image.open(folder / 'foto' / (model['foto'] + '.jpg')) as photo:
            photo.load()
        for kind in sizes | {'d', 'p'}:
            with Image.open(folder / 'nahl' / f'{name}-{kind}.webp') as card:
                card.load()
        for kind, part in [('stela', data['stela']), *data['zaklady'].items()]:
            for number, item in enumerate(part['diely']):
                for key in ('siet', 'hore'):
                    if key not in item:
                        continue
                    src = item[key]
                    pos = np.frombuffer(base64.b64decode(src['v']), '<u2').reshape(-1, 3)
                    idx = np.frombuffer(base64.b64decode(src['i']), '<u2' if src['n'] < 65536 else '<u4').reshape(-1, 3)
                    if not len(idx) and key == 'hore' and 'pole' not in item:
                        print(name, kind, number, 'prázdna voliteľná plocha hore')
                        continue
                    if len(pos) != src['n'] or not len(idx) or idx.max() >= len(pos):
                        raise ValueError(f'{name} {kind} {number} {key}: neplatné indexy')
                    a, b, c = pos.astype(np.int64)[idx].transpose(1, 0, 2)
                    flat = (~np.cross(b-a, c-a).any(axis=1)).sum()
                    yield name, kind, number, key, len(idx), int(flat)


if __name__ == '__main__':
    for code in ('vm', 'ns'):
        result = list(check(Path(sys.argv[1]) / code))
        print(code, 'siete', len(result), 'trojuholníky', sum(r[4] for r in result))
        counts = collections.Counter()
        for name, kind, number, key, total, flat in result:
            if flat:
                counts[name] += flat
        print('Trojuholníky s nulovou plochou podľa modelu', dict(counts))
