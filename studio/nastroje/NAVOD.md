# Ako vzniká ukážka z fotografie

Cieľ: majiteľ kamenárstva na prvý pohľad spozná vlastnú realizáciu a nenájde chybu. Radšej dve výnimočné firmy ako desať priemerných.

## Príprava
- Súkromný pracovný priečinok mimo repozitára: `export STUDIO_PRACA=/cesta/praca`. V ňom kľúče (`kluce/`), fotky, zdroje modelov, rendery a výstupy. **Nič z neho sa necommituje.**
- Python: `numpy scipy opencv-python-headless pillow shapely manifold3d mapbox_earcut cryptography`. Prehliadač a Playwright sú v prostredí.
- Server: `cd studio && python3 -m http.server 8123 --bind 127.0.0.1` (skripty rátajú s portom 8123).
- Vyskúšaj `python3 studio/nastroje/vzor_model.py skuska`, vzniknú tri rendery vymysleného modelu. Zdroj je zároveň vzor formátu.

## Priečinok firmy `STUDIO_PRACA/<firma>/`
| súbor | obsah |
|---|---|
| `foto/<č>.jpg` | fotografia realizácie v plnom rozlíšení |
| `m/<model>.py` | zdroj modelu |
| `<model>.siet.json`, `<model>.kam.json` | exportovaná sieť a kamera fotky (`nk(c,KAM)` z `uloha.py`) |
| `modely.json` | zoznam: `siet, id, nazov, foto, kamen, stela?, pismo, rozmaz:[[x0,y0,x1,y1]]` |
| `materialy*.json`, `kamene.json` | recepty kameňov a poradie v ponuke |
| `firma.json` | `slug, logo, firma{nazov,telefon,email,web,adresa}, tema{…}, menu{home,gallery,contact}` |
| `pdf.json` | texty do porovnávacích PDF |

## Postup pre jeden model
1. **Kamera** (`kalib.py`): z pravých uhlov spodnej stavby. X vpravo, Y hore, Z k nohám, šírka dosky = 1.
2. **Obrys** (`rekt.py`, `crop.py`): vyrovnaj rovinu čela, málo riadiacich bodov, skutočné rohy ako rohy. Over `drat.py` a `meraj.py` (medián, P95, max, IoU). Zakryté miesta maskuj a priznaj.
3. **Celý hrob**: stela, soklík, doska s nameranou hranou, telo, soklová platňa, škáry. Žiadna univerzálna spodná stavba. Aj dvojhrob a urnový.
4. **Reliéf ako geometria** (`geo.py`): presné booleovské rezy, klenby, vrstvy. Nikdy plochá silueta.
5. **Kameň** (nižšie).
6. `kontrola.py <firma> <model> [a|b]` vytvorí 13 kontrolných záberov, `par.py` dá fotku vedľa renderu.
7. Oprava a znova, kým vidno odstrániteľnú chybu.

Potom `F=<firma> nahlady.py`, `konfig.py <firma>`, `matica.cjs`, `okraj.cjs`, `dopyt.cjs`, `pohlad.cjs` (zábery ľubovoľného modelu a pohľadu) a `pdf.py`.

## Na čo prišli audity
- Rovné čelo musí byť samostatný diel s `lice:1`, inak chýba nápis. `lice.obrys` nesmie zasiahnuť ornament. `lice.pas:[dole,hore]` posúva nápis, `lice.siroke:1` je pre nízky široký kameň.
- Hrany dosiek a stely zaobli alebo zraz podľa fotky. Ostrý kváder vyzerá ako hračka.
- Skosenie nikdy nevzorkuj nahrubo, vznikajú zuby. Rež booleovsky.
- `odraz` patrí práve jednej ploche, tej, v ktorej sa na fotke zrkadlí stela. Číslo je sila odrazu (1 bežne, 2 až 3 pri tmavej leštenej doske).
- `tien` je len jemný dotyk dvoch dielov, nikdy nie na celej tenkej platni.
- Najčastejšia výhrada bola rozdielny odtieň dosky, soklíka a bokov. Rieši ju `"lesk": true` v recepte kameňa.
- Smer žíl over na fotke zvlášť na doske a zvlášť na stele: `smer` v recepte, `smer` pri diele stely.
- Farbu kameňa porovnaj číselne: medián RGB na rovnakých miestach fotky a renderu.
- Druh písma a farbu nápisu urči podľa fotky (`pismo` v `modely.json`).
- Odlesk, tieň, kvety a lampáše nie sú geometria.

## Recept kameňa
`textura` (z `assets/kamene`), `mierkaZrna` (väčšie = jemnejšie), `kontrast`, `sytost`, `zosvetlenie`, `smer`, `farba`, `lesk`. Ak textúra nesedí, doplň generátor v `assets/kamene/generuj.py`. Používaj obchodný názov kameňa z webu firmy; ak sa nedá overiť, neutrálny názov podľa vzhľadu.

**Najčastejšia chyba kameňa je „maskáč“:** farebné škvrny s ostrým okrajom. V skutočnej žule sa farba mení po jednotlivých zrnách, mení sa iba ich podiel. Vzor je recept `oranzova_pasova` v `generuj.py`: podiel oranžových zŕn, čierna sľuda, bledé zrná. Zhodu over mediánom RGB na tých istých miestach fotky a renderu (cieľ do 5 na každý kanál na hlavnej ploche) a zväčšeným výrezom vedľa fotky.

## Čo konfigurátor robí sám
Firma s vlastnými modelmi (`ukazka.siete`, nastaví `konfig.py`) dostane automaticky zarámovanie kamery podľa skutočného tvaru hrobu, karty s názvami modelov a zlaté svetlo pri „Podvečer“, prirodzený trávnik a betónovú dlažbu. Keď sa pohľad zastaví, `js/fotografia.js` zloží z mnohých snímok fotografiu s hladkými hranami a skutočným zatienením v spojoch. Na snímky pre majiteľa otvor adresu s `&foto=1` a počkaj na `canvas[data-foto]`. Názov modelu má byť krátky (do 16 znakov) a má pomenovať to, čo majiteľ na svojom pomníku vidí. Po zmene geometrie alebo kameňa vždy znova spusti `nahlady.py` aj `konfig.py`, inak karty ukazujú starú verziu.

Nový vzhľad (tmavé ovládanie, názov modelu v obraze, väčšia plocha) aj fotografický obraz sú v spoločnom kóde. **Pred každou firmou si stiahni najnovšiu verziu:** `git fetch origin claude/inspiring-meitner-8uyxkn && git merge --no-edit FETCH_HEAD`.

## Nikdy
- Do repozitára nešifrovaná konfigurácia, kľúč, súkromný odkaz, kontakty ani fotografie. Commituje sa len výstup `konfig.py`.
- Mená, portréty a dátumy zosnulých v modeli ani v podkladoch. Rozmaž ich cez `rozmaz`, aj na susedných hroboch.
- Vymyslené kontakty, odoslané e-maily, zmena DNS alebo nasadenie bez súhlasu majiteľa projektu.
- Zmena spoločného renderera bez regresie: `regres.cjs 8123 <výstup> vzor` pred zmenou a po nej, rozdiel musí byť 0.

## Sypané výplne a vlastný kameň dosky
- Diel `druh:"strk"`: `zem:1` je záhradná zemina, `kora:true` mulčovacia kôra (`zrno` = dĺžka triesky, asi .046 m). Bez nich je to štrk.
- Doska so `zrkadlo` a `odraz` má vlastný `kamen` aj `svetlost`. Farbu dolaď v živom konfigurátore, nie iba podľa kontrolného rendra: ranné svetlo je jasnejšie.
- Diel `druh:"strk"` s `oble:1` sú riečne okruhliaky (`zrno` asi .036 m), uložené v dvoch vrstvách.
- `drsne` (0–1) je otlčený, špicovaný povrch: vejár, matný pás. Leštené plochy ho nemajú.
- `lice.stlpce` [[l,p],[l,p]] delí stelu na dve polia pre dvojhrob, `lice.obrysDvoch` je obrys platný iba pre dvojhrob.
- Ozdoby zákazníka (fotokeramika, kríž, ruža, holubica) dostanú hornú štvrtinu poľa `pas` a písmo sa stiahne pod ne. `pas` preto nesmie zasahovať do fazety.
- Ležiaca stela má v `stela` hodnotu `lezi`. Pohľady Spredu a Detail sa na ňu pozerajú zhora.
- Nesúmerný hrob: `povrch.volne` [x0,x1,z0,z1] je voľná plocha pre doplnky, `povrch.doplnky.vaza` {x,y,z} miesto vázy.
- `id` v modely.json musí byť jedinečné, píš `<siet>-<firma>`. Holé `delena` alebo `srdce` sa zrazí s názvom z katalógu.
- Pri dvojfarebnom hrobe daj prevažujúcemu kameňu `kamen:"hlavny"`, inak výber žuly na modeli nič nezmení.
- Kameň porovnávaj so vzorkou aj s fotkou hrobu. Keď zrno nesedí veľkosťou alebo kresbou, pridaj nový recept do `assets/kamene/generuj.py`, neohýbaj podobný.

### Doplnenia: jedna skladba, tlmené boky, voľné miesto
- `lenRealizacia` (zoznam modelov): hrob je jedna skladba, ktorú iná krycia doska pokazí. Krok „Krycia doska“ sa vynechá a kroky sa počítajú do päť.
- Po výmene modelu sa vždy ukáže hrob ako na fotke. Pri inej doske popis v scéne hovorí „Vlastný návrh podľa realizácie“.
- `bok` (0–1) pri diele: zvislé leštené strany neodrážajú oblohu. Bez neho tmavé boky z ostrého uhla svietia ako betón.
- `povrch.volne` `[x0,x1,z0,z1,y]`: kde môžu stáť doplnky. Každý si nájde najbližšie voľné miesto mimo písma, hrán a ostatných doplnkov; `y` je výška plochy, ak nie je zhodná s vrchom.

### Doplnky stoja na skutočných plochách
`konfig.py` pre každý hrob sám vypočíta mapu rovných plôch (`povrch.plochy`) a konfigurátor kladie vázu, lampáš, kahance a žardiniéru len tam, kde sa celé zmestia na jednu plochu. `povrch.volne` už netreba. Kôra (`kora`) a vnútro kvetináča (`kamen:'omietka'`, hladká svetlosivá) sa ako plocha neberú.
Popis „Naša realizácia“ sa ukáže iba pri kameni a type z fotky, inak „Vlastný návrh podľa realizácie“.

### Podľa fotografie firmy
- `fotoTyp` (`dvojhrob`, `urnovy`) v `modely.json`: hrob sa otvorí ako na fotke. Bez neho je to jednohrob.
- `strana` doplní `konfig.py` sám z polohy fotoaparátu: hrob fotený zľava sa zľava aj otvorí.
- `rozmery.hrob:[š,d]` je rozmer bez dlažby, `povrch.podCelo` (napríklad `.16`) potiahne dlažbu až pod hrob.
- `podstavecStely` patrí k modelu, ktorého soklík je z iného kameňa než hrob.
- `font` pri modeli je písmo podľa realizácie. Skontroluj ho na dlhom mene a na dvojriadkovom verši.
- Tmavé `tema.pozadie` zapne tmavý panel. Popis v štúdiu a tlačidlá potom over na 360, 390 a 1366 px.
- S inou krycou doskou musí soklík zostať aspoň taký široký ako stela. Otvor každý model aj s „Celou“ doskou.
- Fotografie s blokovaným webom nepoužívaj, vyber inú firmu.

### Krátky odkaz
`konfig.py` vytvorí okrem kľúča aj krátky kód `STUDIO_PRACA/kluce/<slug>.kod`. Odkaz pre firmu je `https://<slug>.mojchatbot.sk/#<kód>`, napríklad `#k7m2-x9qp-4trc`. Dlhý odkaz `#ukazka=<kľúč>` funguje ďalej. Staršej ukážke doplní krátky odkaz `python3 studio/nastroje/publikuj.py kod <slug>`, jej obsah ani kľúč sa nezmení. Kód je rovnako súkromný ako kľúč: do repozitára nepatrí.

### Lekcia modelovania (spusti pred prvou firmou)
`python3 studio/nastroje/vzor_model.py lekcia` vyrobí „fotku“ vymysleného hrobu a `python3 studio/nastroje/lekcia.py` z nej krok za krokom určí kameru, vyrovná čelo, zmeria hrúbku, doladí obrys a vypíše odchýlky v px. Skript je krátky a okomentovaný. Pre každý nový model si ho skopíruj a vymeň iba fotku, body a rozmery. Správny výsledok lekcie: silueta medián do 0,2 px, rozmery do 2 % (tenké hrany do 1 cm).

### Recepty na detaily
`python3 studio/nastroje/tvary.py` vykreslí šesť overených detailov: skosenie, ktoré sa pomaly stráca, vejár s hrebeňmi, dva kamene s čistou škárou, vypuklý kríž, rytú kresbu a otvorenú knihu. Funkcie sa dajú prevziať do modelu. `diely()` oddelí leštené plochy od rezaných: matný rez na tmavom kameni je svetlý, bez toho kresba zanikne.
