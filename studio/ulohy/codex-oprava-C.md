# Codex 2: oprava série C a potom nové ukážky (stred a východ)

Pracuj podľa `AGENTS.md`. **Najprv si celú prečítaj `studio/ulohy/metodika-modelov.md`.** Je to postup, podľa ktorého
zadávateľ schválil modely. Všetky body z nej platia pre každý model. Zadávateľ prešiel tvoje doterajšie modely
a väčšinu vrátil: chýba dizajn z fotiek (kríž, Ježiš, ruže, hviezdy, vlnky), chýbajú skosené rohy, tvary
nesedia, druhý kameň chýba alebo je navyše. Teraz musí byť každý model hotový tak, aby sa nemusel opravovať.

## Vetva
`codex/oprava-c`. Prvý raz ju založ z `codex/ukazky-3` a zlúč do nej `claude/wonderful-carson-k76v0a`.

## Šifrované konfigurácie a kľúče
- Existujúce ukážky sú šifrované (`studio-aes-gcm-v1`, `js/sukromna-ukazka.js`). Kľúče ti zadávateľ vloží do správy
  (riadky `slug=kľúč`). Config rozšifruj **iba v pamäti alebo v dočasnom priečinku mimo repozitára**, uprav ho
  a zašifruj **tým istým kľúčom** (nový IV). Odkaz, ktorý už firma mohla dostať, tak ostane platný.
- Ak kľúč k firme v správe nie je, config postav znova z fotiek s novým kľúčom a nový odkaz uveď v záverečnej správe.
- Nikdy necommituj nešifrovaný config ani kľúč. Kľúče a odkazy píš iba do záverečnej správy, nie do PR.

## Úloha beží každú hodinu – pokračuj tam, kde si skončil
1. Ak vetva `codex/oprava-c` existuje, pokračuj na nej. Ak nie, založ ju (pozri „Vetva“) a otvor jeden PR „Oprava série C a nové ukážky – stred a východ“.
   Pri ďalších behoch pridávaj commity do toho istého PR, nový PR neotváraj.
2. Na začiatku zlúč aktuálnu `claude/wonderful-carson-k76v0a` (nové možnosti jadra a kamene). Pri konflikte
   v `studio/js` nechaj verziu z `claude/wonderful-carson-k76v0a`.
3. Prečítaj `studio/ulohy/stav-codex-2.md` (zoznam s `[ ]` a `[x]`). Ak neexistuje, vytvor ho zo zoznamu nižšie.
4. Urob **ďalšie 2 firmy úplne**: všetky modely, kontrolné obrázky, šifrovanie a test otvorenia. Radšej jednu
   dokonale ako dve napoly. Odškrtni ich, pri každom modeli zapíš „istý / neistý: čo“.
5. Commitni, pushni a do PR doplň obrázky fotka | spredu | perspektíva.
6. Keď je **fáza 1 celá odškrtnutá**, urob **druhé kolo kontroly** tých istých firiem (každý model znova fotka | spredu |
   perspektíva, oprav všetko, čo nesedí). Na fázu 2 (nové ukážky) prejdi **až keď ti to zadávateľ výslovne napíše**.

## Kedy je firma hotová (odškrtni ju)
- Všetky jej modely spĺňajú `metodika-modelov.md` a majú obrázok fotka | spredu | perspektíva v PR.
- Šifrovaný config sa otvorí lokálne (`python3 -m http.server`) pri 1440×900 aj 390×844 bez chýb v konzole.
- **Kontrolu na produkcii ani na firemných subdoménach nerob a nečakaj na ňu.** Tvoja vetva ide na produkciu až po
  zlúčení PR a subdomény nastavuje zadávateľ. 404, 503 alebo stránka Websupportu nie je dôvod firmu neodškrtnúť.
- Neistoty zapíš do `studio/ulohy/stav-codex-2.md` („neistý: čo“), firmu odškrtni a choď na ďalšiu.
7. `studio/js/*` nemeň. Ak niečo z fotky nevieš urobiť existujúcimi voľbami (`obrys.detaily`: `stupne`, `skosenie`,
   `vlozky`, `ryhy`, `rytiny`, `kriz`, `kridlo`, `medailon`, `pas`), zapíš to do `studio/ulohy/stav-codex-2.md` do časti „Potrebujem v jadre“.
   Zadávateľ to dá urobiť.

## Fáza 1 – oprava tvojich modelov (pripomienky zadávateľa zo 5. 12.)
Pri **každej** firme v zozname prejdi **všetky** jej profily (aj tretie a ďalšie, aj tie, ktoré zadávateľ
nespomenul) podľa `metodika-modelov.md`, body 0 až 6. Fotky firmy otvor znova a porovnaj ich s modelom
spredu vo veľkom. Čo zadávateľ výslovne napísal:

Zadávateľ: „Čulík: model nie je dobrý, druhý potrebuje druhú farbu. **Gatial a všetky ostatné majú tie isté chyby**
(chýba dizajn, skosenie, tvar, kameň).“ Prerob preto každú firmu tak, ako keby si ju robil prvý raz.
Vetvy so zdrojom: `codex/ukazky-3`, `codex/ukazky-3-dalsie` a `codex/ukazky-3-<slug>`. Na začiatku ich všetky zlúč do svojej vetvy.

- [ ] **culik**: model 1 (Krupinský reliéf) **nie je dobrý**. Obrys, reliéf a dizajn urob znova. Model 2 (Krupinská plachta)
  **dostane druhú farbu** ako na fotke (svetlý oblúkový pás).
- [ ] **gatial** – [ ] **helczman** – [ ] **kamenarstvo-kosice** – [ ] **kredatus** (pri Košiciach a Kredatuse v PR chýbajú fotky, doplň ich)
- [ ] **novogranit** – [ ] **krnac** – [ ] **marini** – [ ] **rogansky** – [ ] **marsil** – [ ] **kb**
- [ ] **fazekas** – [ ] **rovnan** – [ ] **stonel** – [ ] **vimax** – [ ] **omega**
- [ ] **timak** – [ ] **limex** – [ ] **budaj** – [ ] **fabry** – [ ] **urnovehroby** – [ ] **stakas** – [ ] **kamenarstvo-spis**
- [ ] **takac** – [ ] **chovanec** – [ ] **saca** – [ ] **pikas** – [ ] **kusnir** – [ ] **michalov** – [ ] **wolf**
  (pri Kušnírovi, Michalovovi a Wolfovi nie sú v repozitári žiadne rendery, prilož ich)

Pri každej firme: každý model musí mať všetok dizajn z fotky (kríž, Ježiš, ruže, ornament), skosenie tam, kde je
na fotke, presný obrys (prekrytie), kameň a druhú farbu presne ako na fotke a porovnanie fotka | spredu | perspektíva.

## Fáza 2 – nové ukážky (až po fáze 1)
- Kraje: **Banskobystrický, Prešovský a Košický**. Iba firmy, ktoré ešte nemáme. Over `studio/klienti/`, všetky vetvy `codex/*`, `studio-*`,
  `claude/*` a tento zoznam: andrassy andreastone angelo bahama bednar bedrock belai benko berino blasko bocan
  brandersky brutovsky budaj chovanec corpus culik dalibor-manis eurokamenarstvo fabo fabry fazekas funiak galica gatial
  gebo granit-pezinok graniti gregus gs-eurostone havlik helczman hornak horvath husar idealstone intergranit ispa itys
  jkgranit kalapir kam-la kam-man kamenarstvo-kosice kamenarstvo-spis kamex kampol kamstav kapa kastone kb kliestik
  klkamenarstvo kothay kratochvila kredatus krnac kruzel kusnir limex liska macko marini marsil marstone mibo michalov
  mohyla monument mrk niznik novogranit novotny okno omega p3m pesko petrovic pikas pogranit puskar ramaja riedl rogansky
  rovnan saca samorin sk-kamen skalica skorvanek slovkam snopko stakas stojka stone stone-industry stonel stonetec svdp
  takac tilas timak ts-lucenec ulicky urnovehroby v-centrum valdo-kam vaterka vimax vzor wolf zoldos
  (a všetky firmy, ktoré už sú v `studio/ulohy/stav-codex-2.md`). Firmu, ktorá má vlastný 3D konfigurátor, vynechaj.
- Každá firma má **3 vlastné modely z jej fotiek**. Vyber tie s krížom, ornamentom alebo zaujímavým tvarom.
  Každý model musí spĺňať `metodika-modelov.md` celú, rovnako ako vo fáze 1. Inak `studio/ulohy/codex-ukazky-spolocne.md`
  (logo, farby, kamene firmy, šifrovanie, test 1440×900 a 390×844).

## Výstup každého behu
- Commit a push na `codex/oprava-c`, PR doplnený o obrázky fotka | spredu | perspektíva pri každom novom alebo upravenom modeli.
- Záverečná správa: ktoré firmy sú hotové, pri každom modeli „istý / neistý: čo presne“, čo potrebuješ v jadre,
  kľúče a odkazy (iba tu).
