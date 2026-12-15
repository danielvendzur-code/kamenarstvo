# Zadanie pre Codex – cx20: 10 firiem, ktoré ešte neboli poslané

Pracuj presne ako na cx30. Ty si hlavný staviteľ modelov. Claude robí import, šifrovanie, testy a rendre.
Prečítaj `AGENTS.md`, `studio/kontrola-cx30/RENDERER-NOVE.md` (čo renderer vie: premenlivá fazeta, fazeta na zadných kameňoch, `skrz`, `oble`, V-rezy) a pravidlá majiteľa nižšie.
**Nemeň** `studio/klienti/*`, `studio/js/*` ani súbory v koreni. Všetko commituj iba do `studio/kontrola-cx20/`.

## Firmy (poradie práce)
`limex`, `budaj`, `fabry`, `spis`, `takac`, `chovanec`, `saca`, `michalov`, `wolf`, `kusnir`. V každej firme začni modelom `atelierovy`, ten sa zobrazí ako prvý.

## Čo máš v `studio/kontrola-cx20/<firma>/<model>/`
- `foto.jpg` je výrez firemnej fotky. **Všetky súradnice sú v px tohto súboru** (x doprava, y nadol).
- `obrys.json` je aktuálny model v px fotky (`celo`, `zadne`, `vlozky`, `diery`, `skosenie`).
- `prekryv.jpg` je model nakreslený na fotke: červená = čelo, žltá = zadné diely, modrá = vložky.
- `limex/atelierovy` a `spis/atelierovy` nemajú prepojenie s fotkou. Obrys čela nakresli celý nanovo.
- `michalov/atelierovy` a `michalov/michalov-vlna` majú prepojenie len približné (`pozn_foto`). Obrys over na fotke.
- Rendre (`render.jpg`, `persp.jpg`, `maska-3d.png`) doplní Claude. Urob `git pull` z `claude/wonderful-carson-k76v0a`.

## Výstup pre každý model
`obrys-final.json` v rovnakej schéme ako cx30: `celo`, `diery`, `zadne[{body,ustup,skosenie?}]`, `vlozky[{body,vystup,skrz?,oble?}]`, `skosenie[{od,do,sirka,hlbka,nabeh}]`, voliteľne `rezy`, `text{x:[l,r],y:[hore,dole]}` a `kontrola{stav,...}`.
Keď je model hotový, nastav `kontrola.stav` na **„hotové – importovať“**. Potom ho Claude naimportuje a vráti rendre na schválenie majiteľom. Na web ide až po schválení.

## Pravidlá majiteľa (z jeho pripomienok k cx30 – dodržať vždy)
1. **Fazeta nikdy nie je rovnomerná.** Začína takmer od nuly, plynulo narastie na maximum v konkrétnom mieste a potom sa zúži. Nikdy nesmie vzniknúť ani zaniknúť skokom. Bočná fazeta ide spravidla len po polovicu výšky. Kde na fotke fazeta nie je, nedávaj ju. „Takmer bez fazety“ = len jemná hrana.
2. Tvary bez hrbolov. Zakryté časti (za kvetmi a lampášmi) domysli plynulo a vierohodne.
3. Srdcia a kríže majú oblý prierez (`oble`), žiadne ostré hrany.
4. Ornamenty (ruže, holubica, anjel, listy) sú vystúpený reliéf, nie čiara.
5. Zlaté linky na kameni sú skutočné V-rezy (`rezy`). Ak ich robíš rezom, neopakuj ich zlatou rytinou.
6. Biele / svetlé časti sú svetlé v celej hrúbke kameňa, viditeľné aj z boku (`skrz`).
7. Dva kamene, ktoré tvoria jeden tvar, musia aj z boku pôsobiť ako jeden súvislý tvar.
8. Stuhy a látky sú 3D, nie čiara na profile.
9. Ostré rohy zostávajú ostré, spline ich nesmie zaobliť.

## Postup merania (rovnaký ako cx30)
Obrys odčítaj z fotky sám, bez bodov z `obrys.json`. Neistotu uveď v px. Odlesk ani žilu nepovažuj za hranu.
Ku každému modelu zapíš do `<firma>/NALEZY.md` tabuľku: `Miesto | údaj z fotky ± neistota | model teraz | oprava | čo zostáva neisté`.
Na konci vytvor `studio/kontrola-cx20/SUHRN.md` s jedným riadkom na model.
