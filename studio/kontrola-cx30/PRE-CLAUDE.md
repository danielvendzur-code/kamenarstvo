# Claude · opravy pred odoslaním

Codex preberá opravu udavske/atelierovy a udavske/udavske-obluk. Tieto dva profily nemodeluj súbežne. Prevezmi ich až z overeného návrhu navrh-codex.json. Ostatné modely ostávajú tebe. Pri modeli, ktorý si už zmenil, najprv vyexportuj nové porovnanie. Neopravuj tú istú chybu dvakrát. Kontrolný balík z 96d8459 obsahuje iba 18 kompletných trojíc. Pri Majo už existuje novšia zmena f28866d.

**Najdôležitejší problém je rozdiel medzi nakresleným otvorom a hotovým kameňom.** Samotná zhoda obrysu JSON s fotografiou nestačí. Neposielaj model, v ktorom po vytvorení hrany nezostal otvor viditeľný na predlohe.

## Udavské · prvé dva rieši Codex, tretí Claude

1. [Krídla s krížom](udavske/atelierovy/rezy.jpg) — na y = 400 px sú na fotke hranice približne x = 372, 393, 431, 449. Vnútorné medzery sú 21 a 18 px, v JSON 12 a 12 px, v 3D iba 1 a 1 px. Vyrenderuj každé krídlo a kríž samostatne. Porovnaj obrys pred vytvorením hrany a po ňom. Ak sa jednotlivé diely prekrývajú, odstráň príčinu a znovu zmeraj oba priechody pri y = 340, 400, 460.
2. [Blok s oblúkom](udavske/udavske-obluk/rezy.jpg) — na y = 400 px patrí medzi x ≈ 288 a 317 voľný priestor. V JSON je medzera 11 px a v maske je uzavretá. Skontroluj samostatne bok drieku a nábeh dosky. V hornej časti zachovaj zdvojený oblúk. Nenaťahuj celý pomník.
3. [Šošovka](udavske/udavske-sosovka/rezy.jpg) — na y = 340 px je stred otvorov v tolerancii šírky. Pri y = 400 px má ľavá strana približne 22 px namiesto 9 px v maske. Skontroluj dolný dobeh. Ponechaj stred bez zásahu, ak sedí aj pri pohľade z uhla fotky.

Odčítanie samostatných rezov má neistotu ±4 px na hranu a ±8 px na šírku. Pred zásahom over aj uhol kamery. Tieto čísla sú ciele na výslednom obraze, nie hotové súradnice vstupu do extrúzie.

## Potom oddeľ chybu mapovania od chyby geometrie

- Na fotografii zamkni polohu päty a dva nezmenené bočné body. Ulož kameru, mierku a posun. Použi rovnaké parametre pre A aj B. Ak sa chyba presúva s kamerou, nedorovnávaj ju pohybom kontrolných bodov.
- Vypni dočasne iba skosenie v pracovnom náhľade. Ak špička zmizne, zmeraj nábeh fazety, smer obchádzania a šírku pri konci. Keď ostane, skontroluj dotyčnice a rozstup bodov na danom úseku. Nehladiť celý profil.
- Pri každom liste zmeraj x vonkajšej a vnútornej hrany v 40, 25, 15, 8 a 3 % výšky nad pätou. Vykresli listy po jednom. Skrytý návratový segment v JSON nemá byť viditeľná ryha. Na posledných centimetroch skontroluj aj bočný pohľad a kontakt s podstavcom.
- Pri textúre over geometriu v neutrálnom matnom materiáli a až potom v kameni. Odlesk nesmie určovať priebeh siluety. Ak sa zmení iba svetelný pás, rieš normály a svetlo. Nemeň vonkajší obrys.
- Pri každej úprave ulož rovnaký výrez fotky, predchádzajúceho a nového renderu. Pri otvore zobraz aj čiernobielu masku. Oprava musí zmenšiť odchýlku cieľového miesta bez poškodenia oboch susedných kotiev. Ostré rohy nesmie spline zaobliť.

## Poradie a vlastníctvo

- [Orth](orth/NALEZY.md) — pri ľalii over pravé rameno aj napriek IoU nad 97 %. Pri srdci kontroluj vnútorný otvor. Pri stuhách najprv vylúč odrezanie fotky.
- [Sanik](sanik/NALEZY.md) — odlíš kríž od prehodenej látky. Pri stuhe neposúvaj pätu podľa odrazu na sokli. Pri trojitej vlne skontroluj zánik ľavých listov.
- [Púchov](puchov/NALEZY.md) — skontroluj dobeh svetlej vložky a vrch plameňa. Pri vlne neodvodzuj pätu z kytice.
- [Majo](majo/NALEZY.md) — najprv nový export Hrušky po f28866d. Na ďalších dvoch samostatne skontroluj schody a vrcholy.
- [Capucha](capucha/NALEZY.md) — pri Oblaku už obrys.json obsahuje spätný prepočet. Neaplikuj ďalšie zúženie 1,18×. Nízke IoU surového renderu nie je dôvod zmeniť šírku.
- [Banov](banov/NALEZY.md), [Pripko](pripko/NALEZY.md), [Piešťany](piestany/NALEZY.md), [Zlaté Moravce](zlate-moravce/NALEZY.md) — najprv doplň render.jpg, maska-3d.png a persp.jpg z rovnakého stavu ako obrys.json. Bez nich sa nedá potvrdiť 3D zhoda.

V každej firme je prvý atelierovy. Pod každým názvom otvor dva zväčšené detaily. Žlté body sú miesta na kontrolu, nie príkaz prepísať všetky body. Do ďalšej kontroly vráť číslo verzie, odmerané hodnoty pred a po, rovnaké zábery a zoznam neoverených miest. OK na odoslanie iba pri IoU aspoň 97 % a každej posudzovanej hrane v intervale neistoty.

## Odovzdanie dvoch opráv Codexu · lokálny test

| Profil | Samostatný návrh | Dôkaz | IoU A → B |
|---|---|---|---|
| Krídla | [JSON](udavske/atelierovy/navrh-codex.json) | [Porovnanie](udavske/atelierovy/navrh-porovnanie.jpg) · [Maska](udavske/atelierovy/navrh-maska.png) | 89,15 → 93,67 % |
| Oblúk | [JSON](udavske/udavske-obluk/navrh-codex.json) | [Porovnanie](udavske/udavske-obluk/navrh-porovnanie.jpg) · [Maska](udavske/udavske-obluk/navrh-maska.png) | 90,14 → 93,13 % |

**Nespúšťaj druhú paralelnú prestavbu.** Codex upravil oba profily v súradniciach fotky. Prvý má symetrické krídla, zaoblenejšie päty a užší driek. Druhý má oddelený nábeh kríža a vnútorný bok dosky. Pôvodný horný oblúk pod ozdobnými lištami zostal zachovaný. Na každom z troch rezov sú šírky medzier po úprave v tolerancii. Celá silueta zatiaľ nesplnila prah. Oba návrhy zostávajú otvorené.

Lokálna skúška používa modul pomnik v Studio, základ jednohrobu, Impalu a ortografickú kameru. V oboch verziách sa prepočet bodov robil z rozsahu čela L, R, T, B, x′ = (2x − L − R)/(R − L), y′ = (B − y)/(B − T), aspect = (R − L)/(B − T). Zachovaj príznaky rohov. Pri Oblúku prenes aj upravené body od/do skosenia. Nezamieňaj px s metrami. Pred integráciou skontroluj polohu pôvodných líšt, písma a doplnkov s novou normalizáciou. Hodnoty A a B sa merali v identickej kamere a registrácii voči rovnakému nezávislému odpočtu. Nejde o nové exporty zo šifrovanej konfigurácie. Preto sa východiskové hodnoty líšia od SUHRN.md.

Pri prvom modeli zostáva neistý prechod pod vodorovným ramenom a sklon troch oddelených dielov. Pri druhom skontroluj, či sa tri pôvodné ozdobné lišty spoja s čelom a či ostane otvor priechodný aj s reálnou hrúbkou kameňa. Povinný je nový čelný aj šikmý export. Testovací materiál a absenciu textu do klienta neprenášaj.
