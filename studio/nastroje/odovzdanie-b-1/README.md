# Odovzdanie B · časť 1

Balík je pracovný podklad k vetve `claude/gifted-carson-jt2srp` v stave `7bb24cb`. Nezasahuje do klientov. Ak Claude už medzičasom urobil ďalšie úpravy, ponechaj novšie zmeny a pôvodný balík používaj na porovnanie.

## Ako začať

Vyžiadaj si od majiteľa súbor `B-1.key.txt` ako súkromnú prílohu. Kľúč aj rozbalené dáta musia zostať mimo Git repozitára. Príkazy spúšťaj z koreňa repozitára v prostredí s Pythonom 3, cryptography, NumPy a Pillow. Na zostavenie je potrebné aj Shapely 2.

```bash
export STUDIO_PRACA="$(mktemp -d)/praca"
python3 studio/nastroje/odovzdanie-b-1/otvor.py /cesta/mimo/repozitara/B-1.key.txt "$STUDIO_PRACA"
python3 studio/nastroje/odovzdanie-b-1/over.py "$STUDIO_PRACA"
```

Prečítaj si lokálne `CITAJ-PRVE.md`. Archív obsahuje 520 súborov vrátane súkromných podkladov. Obsahuje pracovné priečinky `vm` a `ns`, ďalších sedem firiem má iba čiastkové údaje. Nepoužívaj archívne cesty zo starého počítača. V 102 skriptoch sú pevne zadané cesty do pôvodného pracovného prostredia. Archívne `tools/publikuj.py` má starú verziu bez oddelenia obrázkov. Na zostavenie používaj `studio/nastroje/konfig.py` z vetvy a najprv samostatnú pracovnú kópiu. Zostavenie prepisuje šifrované súbory klienta a aj pri rovnakých dátach sa zmení šifrovaný obsah.

## Kontrola pre Claudea

- VM-STONE a Nosáľ majú po šesť modelov. Všetkých 36 variantov základov má vstupy. Podarilo sa otvoriť všetkých 60 náhľadov. Ich obsah treba porovnať s novými rendermi.
- V uložených sieťach a horných plochách je 204 trojuholníkov s nulovou plochou z 212 762. Najviac má Nosáľ `okraj` (53) a VM-STONE `dvojica` (49). Skontroluj normály a osvetlenie pred prípadným odstránením. Indexy sú v rozsahu.
- Nosáľ `srdce` má na jednohrobe a dvojhrobe prázdnu voliteľnú plochu `zaklady[typ].diely[3].hore`. Samotný diel má geometriu a pole na nápis je na inom diele. Skontroluj, či sa tam očakáva lesk.
- Nosáľ `srdce` má v modely.json materiál `bielosiva-ns`, kým odovzdanie uvádza Viscont. Over podľa fotografie. Pri `aurora` je identifikátor `paradiso-ns`, ale textúra je už `aurora-lososova`. Samotný názov identifikátora nie je dôvod na zmenu.
- Po úpravách obnov náhľady, otestuj výber typov, mobilnú scénu a regresiu. Kontrola súborov nepotvrdzuje vizuálnu zhodu. Nezverejňuj súkromné odkazy, fotografie, kľúče ani rozbalené konfigurácie.

## Zistená chyba kariet

Pri stave `7bb24cb` je 12 z 59 profilových obrázkov zhodných s jednohrobom, hoci predvolený typ je iný. Výpis pre konkrétne modely získaš príkazom:

```bash
python3 studio/nastroje/odovzdanie-b-1/karty.py "$STUDIO_PRACA"
```

- Galanta má tri rozdiely, Radko dva, VM-STONE jeden a Žatkuľák šesť.
- V `studio/nastroje/nahlady.py` sa na konci vždy kopíruje obrázok jednohrobu. Vyber typ z `m.get('fotoTyp', 'jednohrob')` a pri kopírovaní použi `shutil.copyfile` namiesto shellu. Over aj prípadné prepísanie typu vo firemnej konfigurácii.
- Vo VM-STONE oprav aj kartu `dvojica-vm` na dvojhrob. Pri Nosáľovi sú typy správne, ale opätovné generovanie pôvodným skriptom by prepísalo tri karty nesprávnym typom. Kontrola porovnáva odkazy na obrázky v konfigurácii. Vlastný záber karty môže vyžadovať ručné posúdenie.

Všetkých deväť kľúčov otvorilo všetky štyri šifrované súbory príslušnej firmy. Izolované zostavenie VM-STONE a Nosáľa cez konfig.py z tohto commitu reprodukovalo obsah všetkých ôsmich súborov po dešifrovaní. Žiadny klient ani generátor nebol v tejto odovzdávke zmenený.
