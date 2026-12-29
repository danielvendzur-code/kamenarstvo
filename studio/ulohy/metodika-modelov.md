# Metodika: model pomníka presne podľa fotky firmy

> **Nahradené.** Body 1 až 5 (homografia, `stupne`, `rytiny`, výrezy z fotky) sú starý postup. Nové modely sa robia ako skutočné telesá podľa `studio/nastroje/NAVOD.md`, `lekcia.py` a `tvary.py`. Platí ďalej iba bod 0: čo zadávateľ vracia.

Takto vznikli modely, ktoré zadávateľ schválil (Komočská ruža, Komárňanský kríž, Úľanská mušľa). Postupuj
rovnako pri **každom** modeli. Zadávateľ kontroluje každý detail. Model, pri ktorom niečo z fotky chýba, vráti.

## 0. Čo zadávateľ opakovane vracia (nesmie sa stať)
1. **Chýba dizajn z fotky.** Všetko, čo je na stéle na fotke, musí byť na modeli: kríž, Ježiš, Panna Mária,
   ruže, ľalie, listy, hviezdy, vlnky, lúče, rám, ornament, bronz. Ak je na fotke portrét človeka alebo
   konkrétne meno, nedávaj ho. Ostatné áno.
2. **Chýbajú skosené rohy a hrany.** Na fotke hľadaj svetlý pás po okraji alebo zrezaný roh. Ak tam je, použi `skosenie`
   (rohy, okraj) presne na tom úseku obrysu.
3. **Zlý tvar.** Obrys sa musí krývať s hranou kameňa na vyrovnanej fotke do 1 % šírky. Nesmie byť hrboľatý.
4. **Zlý kameň alebo farba.** Kameň a smer kresby ako na fotke. Druhá farba iba tam, kde je na fotke
   (napr. okraj iný ako stred, tmavý pás, svetlá vložka). Kde je na fotke jeden kameň, je jeden kameň.
5. **Rozdelené, čo je na fotke spolu.** Stéla s pilierom, ktoré sú na fotke jeden kus alebo tesne pri sebe, nesmú
   mať medzeru ani inú farbu.
6. **Vyryté ≠ vypuklé ≠ laserom kreslené** (pozri bod 4). Zlý typ zadávateľ vždy spozná.
7. **Nevieš to ukázať zblízka.** Ku každému modelu treba porovnanie fotka | spredu | perspektíva (bod 6), nie celý hrob z diaľky.

## 1. Fotka a vyrovnanie
- Stiahni najväčšiu verziu fotky z webu firmy.
- Vyrovnaj perspektívu homografiou zo 4 bodov: spodná hrana stély vodorovne, boky zvislo. Výstup je `w/<model>.png`.
- Zapíš si mapu `{mx, half, cut, H}`: `mx` je stred stély v px, `half` polovica šírky v px,
  `cut` y spodnej hrany stély, `H` výška stély v px.
  Prevod px na súradnice obrysu: `x = (px - mx) / half`, `y = (cut - py) / H`.
  Rovnaký prevod platí pre kríž, ornamenty, stupne, skosenie aj `textPas`.

## 2. Obrys bez hrbolov
- Hranu nájdi automaticky: zrnitý kameň má veľký lokálny rozptyl jasu (okno 5–7 px, prah ~9), pozadie je hladké.
  Pre každý riadok alebo stĺpec vezmi krajný bod a odpočítaj polovicu okna. Potom body **ručne preriedi a vyhlaď**.
- Body `[x, y, c]` idú proti smeru hodinových ručičiek od pravého dolného rohu. Na rovných a mierne zakrivených
  úsekoch daj bod asi každých 5–6 % výšky, na malých lalokoch hustejšie (5–7 bodov na lalok).
  `c: 1` daj iba na skutočný roh: špicu, zárez medzi lalokmi alebo vnútorný roh. Vrchol oblúka nie je roh.
- **Kontrola prekrytím** (povinná, prilož do PR): vyrovnaná fotka, na nej body obrysu a silueta renderu
  spredu (napr. červená). Silueta musí ležať na hrane kameňa. Kde nie, posuň body a renderuj znova.

## 3. Rebrá, vrstvy, stupne (mušle, plachty)
- `stupne.ciary` kresli po **viditeľných hranách** na fotke. Svetlé rebro hľadaj ako lokálne maximum jasu po
  rozmazaní `gaussian(σy=4, σx=1.5)` v každom riadku. Čiara začína a končí na obryse (zárez, vnútorný roh, spodok).
- Každý lalok, ktorý vystupuje spod predchádzajúceho, je ďalšia úroveň: čiary idú za sebou, `odPredu` začína
  nový vejár z prednej plochy, `strany` určuje, ktorá časť ustupuje, `null` znamená menšiu plochu.
- Svetlú leštenú hranu rebra urob cez `"hrana": {"farba": "#c9bcae", "sirka": 0.008}`.
  Na tmavom kameni nepoužívaj bledé `svetlost`.
- Príklad (Úľanská mušľa, pravý vejár s tromi lalokmi):
  ```json
  "stupne": {"file": "...", "hlbka": 0.025, "hladke": true,
    "strany": ["lava","lava","lava","lava","prava","prava",null], "odPredu": [4], "svetlost": 0,
    "hrana": {"farba": "#c9bcae", "sirka": 0.008}}
  ```

## 4. Dizajn z fotky: tri rôzne druhy
| Na fotke | Ako to urobiť |
|---|---|
| **Laser / pieskovanie** (svetlá kresba na leštenom kameni, kameň presvitá) | `rytiny[]` **bez** `relief`. Výrez z vyrovnanej fotky, alfa podľa toho, o koľko je pixel svetlejší ako kameň okolo. |
| **Vyryté** (ryha do kameňa: kríž, písmo, linka) | `kriz` so `styl: "ryty"` / `"obrys"` alebo `ryhy`, bez reliéfu |
| **Vypuklé / bronz / zlato** (Ježiš, ruža, kríž z bronzu, socha) | `rytiny[]` s `kov: true` a malým `relief` (0.006–0.015) |

Laserový výrez (schválená Komočská ruža), postup v Pythone (PIL + numpy + scipy):
1. Výrez z vyrovnanej fotky, zväčšený 3×. `L` je jas.
2. `foot` je stopa ornamentu: ručná maska, uzavretá (`binary_closing`), s vyplnenými dierami a rozšírená o 2 px.
3. Kameň okolo odhadni **mimo** stopy: priemer `L` v okolí iba z pixelov mimo stopy, ktoré nie sú obloha
   (`L < 150`), vyhladený gaussom.
4. `dL = L - kameň`; `alfa = clip((dL - 6) / 35, 0, 1) ** 0.7` iba vnútri stopy. Pixely oblohy (`L > 226`)
   odstráň. Alfu jemne rozmaž (σ ≈ 1 px).
5. Farba = výrez × 1.06 + 8. Ulož ako RGBA webp do ~50 kB.
   Žiadna plná biela plocha, žiadne čierne štvorčeky ani diery.
6. Kontrolný obrázok: výrez z fotky vedľa ornamentu na farbe kameňa. Musí vyzerať rovnako.

Bronz: maska ornamentu z fotky (farebný prah plus ručná úprava), uzavretá, bez dier, `kov: true`, `relief` podľa výšky.
Text posuň (`textLeft`, `textPas`, `textObrys`), aby neprekrýval ornament.

## 5. Kameň, skosenie, viac kameňov
- Kameň vyber z katalógu firmy. Jeho vzhľad dolaď v materiáli: `farba` (iba lesk, tmavé < luma 0.09 je zrkadlo),
  `zosvetlenie` (−0.3 až +0.2), `mierkaZrna` (1–4), `smer` (stupne, smer pásov na čele).
  Textúry sú iba procedurálne (`studio/assets/kamene/`). Kúsok renderu daj vedľa kúska fotky a porovnaj.
- **Okraj iný ako stred** a podobne: `vlozky` (pás alebo plocha s `svetlost` < 1 tmavší, > 1 svetlejší, `vystup`
  na výšku) alebo `stupne` so zápornou `svetlost` (tmavá doska bude tmavá aj z boku).
- **Skosenie**: `{"od":[x,y], "do":[x,y], "sirka":0.035, "hlbka":0.02, "nabeh":0.06}`. Ide pozdĺž obrysu
  proti smeru hodinových ručičiek od `od` po `do`. Daj ho všade, kde má fotka zrazenú hranu alebo roh.

## 6. Kontrola, ktorú dostane zadávateľ
Pri každom modeli jeden obrázok `studio/qa/<vetva>/<slug>-<n>.webp` (šírka ~1400 px, výška 520): **fotka firmy |
render spredu | render v perspektíve**, stéla veľká na celú výšku, nie celý hrob z diaľky. Ak má ornament,
pridaj ešte detail ornamentu (fotka | render). V zhrnutí uveď pri každom modeli „istý / neistý: čo presne“.
