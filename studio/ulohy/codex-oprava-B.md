# Codex 1: oprava série B a potom nové ukážky (západ)

Pracuj podľa `AGENTS.md`. **Najprv si celú prečítaj `studio/ulohy/metodika-modelov.md`.** Je to postup, podľa ktorého
zadávateľ schválil modely. Všetky body z nej platia pre každý model. Zadávateľ prešiel tvoje doterajšie modely
a väčšinu vrátil: chýba dizajn z fotiek (kríž, Ježiš, ruže, hviezdy, vlnky), chýbajú skosené rohy, tvary
nesedia, druhý kameň chýba alebo je navyše. Teraz musí byť každý model hotový tak, aby sa nemusel opravovať.

## Vetva
`codex/oprava-b`. Prvý raz ju založ z `codex/ukazky-b` a zlúč do nej `claude/wonderful-carson-k76v0a`.

## Šifrované konfigurácie a kľúče
- Existujúce ukážky sú šifrované (`studio-aes-gcm-v1`, `js/sukromna-ukazka.js`). Kľúče ti zadávateľ vloží do správy
  (riadky `slug=kľúč`). Config rozšifruj **iba v pamäti alebo v dočasnom priečinku mimo repozitára**, uprav ho
  a zašifruj **tým istým kľúčom** (nový IV). Odkaz, ktorý už firma mohla dostať, tak ostane platný.
- Ak kľúč k firme v správe nie je, config postav znova z fotiek s novým kľúčom a nový odkaz uveď v záverečnej správe.
- Nikdy necommituj nešifrovaný config ani kľúč. Kľúče a odkazy píš iba do záverečnej správy, nie do PR.

## Úloha beží každú hodinu – pokračuj tam, kde si skončil
1. Ak vetva `codex/oprava-b` existuje, pokračuj na nej. Ak nie, založ ju (pozri „Vetva“) a otvor jeden PR „Oprava série B a nové ukážky – západ“.
   Pri ďalších behoch pridávaj commity do toho istého PR, nový PR neotváraj.
2. Na začiatku zlúč aktuálnu `claude/wonderful-carson-k76v0a` (nové možnosti jadra a kamene). Pri konflikte
   v `studio/js` nechaj verziu z `claude/wonderful-carson-k76v0a`.
3. Prečítaj `studio/ulohy/stav-codex-1.md` (zoznam s `[ ]` a `[x]`). Ak neexistuje, vytvor ho zo zoznamu nižšie.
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
- Neistoty zapíš do `studio/ulohy/stav-codex-1.md` („neistý: čo“), firmu odškrtni a choď na ďalšiu.
7. `studio/js/*` nemeň. Ak niečo z fotky nevieš urobiť existujúcimi voľbami (`obrys.detaily`: `stupne`, `skosenie`,
   `vlozky`, `ryhy`, `rytiny`, `kriz`, `kridlo`, `medailon`, `pas`), zapíš to do `studio/ulohy/stav-codex-1.md` do časti „Potrebujem v jadre“.
   Zadávateľ to dá urobiť.

## Fáza 1 – oprava tvojich modelov (pripomienky zadávateľa zo 5. 12.)
Pri **každej** firme v zozname prejdi **všetky** jej profily (aj tretie a ďalšie, aj tie, ktoré zadávateľ
nespomenul) podľa `metodika-modelov.md`, body 0 až 6. Fotky firmy otvor znova a porovnaj ich s modelom
spredu vo veľkom. Čo zadávateľ výslovne napísal:

- [ ] **ramaja**: model 1 (Ondrašovské prehnuté čelo) **chýba kríž**. Skontroluj, či má skosené rohy, a ak áno, pridaj.
  Model 2 (Vrbická tabuľa) je **dobrý, nemeň ho**.
- [ ] **fabo**: model 1 (Soblahovská dvojvlna) **chýba celý dizajn** (Ježiš, ozdoby) a **skosenie rohov**.
  Model 2 (Tabuľa s bočným pilierom): prečo má pilier **inú farbu** a prečo je **oddelený**? Na fotke sú
  spolu a z jedného kameňa. Spoj ich a pridaj kríž z fotky.
- [ ] **slovkam**: **skosenie rohov**, **tvar nie je dobrý**. Obkresli obrys znova podľa metodiky, bod 2.
- [ ] **klkamenarstvo**: v PR **nie sú fotky**, takže sa to nedá skontrolovať. Doplň fotky do porovnania a over tvar a detaily.
- [ ] **bahama**: model 1 **dorob vlnky** (rebrá alebo vlny z fotky), model 2 (kvapka) **hviezdy a celý dizajn** z fotky.
- [ ] **belai**: **okraj je z iného kameňa ako stred**, urob to (metodika, bod 5). Kameň má pôsobiť viac ako
  skutočný kameň z fotky. Model 2 musí byť **úplne inak**: má zvláštny, ťažký dizajn. Prerob ho presne podľa fotky
  a s celým ornamentom.
- [ ] **eurokamenarstvo**: model 1 je **dobrý**. Model 2: **chýba celý dizajn vrátane ruží**.
- [ ] **riedl**: model 1 **chýba dizajn**, model 2 **chýba kríž v strede**.
- [ ] **kamstav**: **chýba dizajn**.
- [ ] **benko**: **zle urobené**, prerob oba modely podľa metodiky.
- [ ] **dalibor-manis**: v PR nie sú fotky. Doplň ich a skontroluj celé podľa metodiky.
- [ ] **kampol**: model 1 **pridaj kríž**, model 2 **pridaj Ježiša a vlnky**.
- [ ] **funiak**: model 1 je **v poriadku**. Model 2: **pridaj dizajn**.
- [ ] **tretie profily všetkých firiem** („Jeden ďalší profil pre každú dielňu“): zadávateľ ich nevidel.
  Skontroluj ich sám podľa fotiek a rovnakých pravidiel.

## Fáza 2 – nové ukážky (až po fáze 1)
- Kraje: **Bratislavský, Trnavský, Nitriansky, Trenčiansky a Žilinský**. Iba firmy, ktoré ešte nemáme. Over `studio/klienti/`, všetky vetvy `codex/*`, `studio-*`,
  `claude/*` a tento zoznam: andrassy andreastone angelo bahama bednar bedrock belai benko berino blasko bocan
  brandersky brutovsky budaj chovanec corpus culik dalibor-manis eurokamenarstvo fabo fabry fazekas funiak galica gatial
  gebo granit-pezinok graniti gregus gs-eurostone havlik helczman hornak horvath husar idealstone intergranit ispa itys
  jkgranit kalapir kam-la kam-man kamenarstvo-kosice kamenarstvo-spis kamex kampol kamstav kapa kastone kb kliestik
  klkamenarstvo kothay kratochvila kredatus krnac kruzel kusnir limex liska macko marini marsil marstone mibo michalov
  mohyla monument mrk niznik novogranit novotny okno omega p3m pesko petrovic pikas pogranit puskar ramaja riedl rogansky
  rovnan saca samorin sk-kamen skalica skorvanek slovkam snopko stakas stojka stone stone-industry stonel stonetec svdp
  takac tilas timak ts-lucenec ulicky urnovehroby v-centrum valdo-kam vaterka vimax vzor wolf zoldos
  (a všetky firmy, ktoré už sú v `studio/ulohy/stav-codex-1.md`). Firmu, ktorá má vlastný 3D konfigurátor, vynechaj.
- Každá firma má **3 vlastné modely z jej fotiek**. Vyber tie s krížom, ornamentom alebo zaujímavým tvarom.
  Každý model musí spĺňať `metodika-modelov.md` celú, rovnako ako vo fáze 1. Inak `studio/ulohy/codex-ukazky-spolocne.md`
  (logo, farby, kamene firmy, šifrovanie, test 1440×900 a 390×844).

## Výstup každého behu
- Commit a push na `codex/oprava-b`, PR doplnený o obrázky fotka | spredu | perspektíva pri každom novom alebo upravenom modeli.
- Záverečná správa: ktoré firmy sú hotové, pri každom modeli „istý / neistý: čo presne“, čo potrebuješ v jadre,
  kľúče a odkazy (iba tu).
