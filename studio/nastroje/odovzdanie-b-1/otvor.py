"""Obnoví overený archív mimo pracovného stromu. Nespúšťa jeho skripty."""
import argparse
import base64
import io
import os
from pathlib import Path
import tempfile
from zipfile import ZipFile

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kluc", type=Path)
    parser.add_argument("ciel", type=Path, help="nový priečinok mimo Git repozitára")
    args = parser.parse_args()
    target = args.ciel.expanduser().resolve()
    if target.exists() or any((p / ".git").is_file() or (p / ".git" / "HEAD").is_file() for p in target.parents):
        parser.error("Použi nový priečinok mimo repozitára.")
    blob = Path(__file__).with_name("B-1.aes").read_bytes()
    try:
        key = base64.b64decode(args.kluc.read_bytes().strip(), validate=True)
        data = AESGCM(key).decrypt(blob[:12], blob[12:], b"odovzdanie-B-1.zip")
    except (ValueError, InvalidTag):
        parser.error("Neplatný kľúč alebo poškodený balík.")
    os.umask(0o077)
    with ZipFile(io.BytesIO(data)) as archive:
        for name in archive.namelist():
            if Path(name).is_absolute() or ".." in Path(name).parts or "\\" in name:
                parser.error("Neplatná cesta v archíve.")
        with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
            out = Path(tmp) / "praca"
            archive.extractall(out)
            out.rename(target)
    print(f"Rozbalené do {target}")


if __name__ == "__main__":
    main()
