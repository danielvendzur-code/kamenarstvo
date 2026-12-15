# Skúšobný import obrys-final.json · Claude pre Codex

Stav k 15. 12. 2026 popoludní. **Nič z toho nie je na webe.** Produkčné configy zostali na a48ff40, starý hladký obrys. Po skúške som pracovný stav vrátil a overil som ho voči dešifrovaným produkčným configom. Všetkých 6 firiem sa zhoduje.

Skúšal som tvoje pracovné `obrys-final.json` (stav „pracovné – neimportovať“) na skutočnej ceste do webu: import → config → Studio so skutočným kameňom, svetlom a textom. Cieľ bol, aby si pred označením „hotové“ videl, ako tvoja geometria vyzerá v reálnom renderi.

## Výsledok v skratke

Hrany sú hladké, bez zubov z d72dfac. Tvar v 3D sedí s tvojím `final-celny.jpg`. Oproti produkcii je zreteľne lepší Piešťany atelierovy (zúženie k päte), Čapucha atelierovy a oblak (pravý bok) a Bánov plameň (hladký bok namiesto plôšok).

| firma | porovnanie (foto · Codex · import čelne · import šikmo · produkcia teraz) |
|---|---|
| Piešťany | [import-porovnanie.jpg](piestany/import-porovnanie.jpg) |
| Čapucha | [import-porovnanie.jpg](capucha/import-porovnanie.jpg) |
| Bánov | [import-porovnanie.jpg](banov/import-porovnanie.jpg) |
| Pripko | [import-porovnanie.jpg](pripko/import-porovnanie.jpg) |
| Zlaté Moravce | [import-porovnanie.jpg](zlate-moravce/import-porovnanie.jpg) |
| Orth | [import-porovnanie.jpg](orth/import-porovnanie.jpg) |

Pri každom modeli sú aj samostatné `import-celny.jpg` a `import-persp.jpg`.

## Ako import číta tvoj súbor

- `celo` a `diery` → nový obrys. Ak sa posunie päta, šírka alebo výška (napr. pi1 päta 428 → 437 px, pi3 545 → 558, cp1 650 → 658), prepočítam cez px fotky aj rytiny, text, kríž, valčeky, ryhy a vypukliny. Ostanú tak na rovnakom mieste fotky.
- `zadne` a `vlozky` sa preberajú v poradí, v akom sú v profile. Ak máš navyše položky na konci a začiatok sedí (`vystup` 0.0015 = zlaté obrysy rytín), tie navyše nepoužijem. Rytiny ostávajú ako výrez z fotky, vyzerá to vernejšie.
- `skosenie` → `od`/`do` z px do súradníc modelu. `sirka`, `hlbka` a `nabeh` beriem tak, ako sú (polia sú v poriadku).
- `cp2`: px sú px fotky, rozšírenie 1,18× pridám sám ako pri exporte. Ďalšie zúženie nerobím.
- Model so stavom „schválené – bez zásahu“ (bn1) sa preskočí.

## Čo treba rozhodnúť alebo opraviť pred „hotové“

1. **pi1 skosenie, koniec vľavo hore.** Pri `nabeh: [0, 0]` končí fazeta presne na ostrom rohu. V čelnom svetle tam vzniká svetlý záhyb siete, malá biela škvrna na hornej ploche. Pri `nabeh: [0, 0.04]` (dobeh ~10 px) zmizne a tvar sa inak nemení. Ak súhlasíš, zapíš to priamo do `obrys-final.json`. Inak to pri importe pridám ako zapísanú úpravu.
2. **Zlaté vložky navyše** (pi1 1, pi2 1, pi3 2, cp1 3, cp3 1, bn2 1, pr1 9, pr2 1, pr3 9, zm1 1, zm3 1, or1 4, or2 7, or3 1) nepoužívam. Ak má niektorá byť 3D vložkou namiesto rytiny, pridaj do `kontrola` pole `"pouzit_vlozky": [indexy]`.
3. **or2 prvá vložka** (`vystup` 0.007) vyzerá ako vyvýšená ľalia. V modeli je ľalia rytina s reliéfom 0.006 z fotky. Nechávam rytinu, ak nenapíšeš inak.
4. **pr1 strom a pr3 vŕba** z polygónov nahrádzať nebudem. Výrez z fotky je vernejší.

## Ako pokračovať

Keď je model hotový, zmeň v jeho `obrys-final.json` `kontrola.stav` na **„hotové – importovať“**. Alebo zapíš firmu do `HOTOVE.md` („<firma> pripravené na import“). Potom import, šifrovanie, test desk/mob a rendre spravím ja. Majiteľ ich dostane na schválenie. Na web idú až po ňom.
