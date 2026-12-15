# CX30 • kontrola pracovných profilov

**Žiadna firma zatiaľ nemá potvrdené všetky hrany. [Pokyny na skúšobný import](REVIZIA.md).** Schválené ateliérové profily Bánov a Majo sú iba referencie. Geometriu v ich JSON som nemenil. Test Bánova začína na pravej päte, vynecháva zdvojený úvodný úsek základne len v pamäti.

[Porovnanie všetkých 30 profilov](CX30-porovnanie.pdf) • poradie zodpovedá tabuľke. Aktuálne sú iba súbory s názvom final. Staršie obrys-presny, obrys-opraveny a navrh-codex nepoužívať na import.

## Ako čítať čísla

Súradnice a odchýlky sú v px foto.jpg. Čelo od pravej päty cez korunu po ľavú pätu bez spojnice základne. Kontrola používa vzorky vzdialené najviac 2,25 px. Na normále ±12 px hľadá lokálny polovičný prechod CIELAB D65 v kroku 0,25 px s interpoláciou. Referenčné farby sú pri 1,75 a 2,75 px na každej strane kandidáta. Vyhľadávanie uprednostňuje blízky strmý prechod. ΔE76 pod 14, neúplné okno a chýbajúci prechod sú neisté, z max a mediánu vypadávajú. Rozsahy v kontrole sú indexy vzoriek od nuly, vrátane koncov.

Max je maximum nájdených lokálnych prechodov. Pri prekrytí môže patriť inej hranici. Nie je hornou hranicou skutočnej chyby. Zadné dosky obsahujú aj skryté uzávery. Pri fazete je vnútorná hrana geometrický odhad z normály, šírky a nábehu, bez efektu zaoblenia v meshi. Vonkajšiu hranu obsahuje čelo, pri ľavom kameni Dvojice zadne[0]. Súhrnný medián v JSON patrí čelu, maximum všetkým častiam. Krátke zmeny znamienka krivosti sú upozornenia podľa rozdielov uhlov segmentov čela medzi rohmi s prahom 0,001 rad a rozstupom pod 40 px.

Rendery vznikli lokálne cez setStudioProfiles, pomnik a Three.js zo studio/js. Jedna mierka pre obe osi, čelná ortografická kamera a šikmá perspektíva, 50 % prekrytie siluety. Ide o pracovné stély bez nápisov a sokla. Materiály, reliéfy, rytiny a tienenie sú zjednodušené. Hĺbku nemožno jednoznačne obnoviť z jedinej fotografie. Pri ďalšom importe treba zachovať originálne materiály a väzby dekorov. Údaje o vložkách sú orientačné. Nepoužiť ako náhradu konfigurácie.

## Profily

|Strana|Firma a model|Čelo max / medián|Krátke zmeny|Otvorená kontrola|
|---:|---|---:|---:|---|
|1|[piestany · Vlna so zlatým krížom](piestany/atelierovy/porovnanie-final.jpg)|9.065 / 0.395|1|Na ramenách široké, na temene jemnejšie, po bokoch plynulý dobeh. Šírka za lampášom je odhad.|
|2|[piestany · Dve krídla](piestany/piestany-kridla/porovnanie-final.jpg)|9.179 / 1.066|0|Jeden celistvý korpus a dva plytké pásy. Koniec sivého pásu je zarovnaný s pätou. Hĺbka pásov je odhad.|
|3|[piestany · Vrstvené dosky s dvojkrížom](piestany/piestany-stupne/porovnanie-final.jpg)|7.367 / 0.466|0|Najširšia fazeta vpravo hore, krátky zúžený dobeh na boku. Skrytý bok je odhad.|
|4|[capucha · Vlna so zlatými linkami](capucha/atelierovy/porovnanie-final.jpg)|8.811 / 0.533|0|Tri zapustené V-rezy do polovice výšky. Hĺbka zárezov je odhad.|
|5|[capucha · Dvojica s krížom](capucha/capucha-dvojica/porovnanie-final.jpg)|4.22 / 0.844|0|Skosenie len na ľavom kameni. Spodok za kvetmi a hĺbka stupňov sú odhady.|
|6|[capucha · Štít s vrstvami](capucha/capucha-oblak/porovnanie-final.jpg)|8.98 / 1.743|0|Miernejší prehyb podľa pokynu. Fotka je šikmá, pravá strana je zrkadlená.|
|7|[banov · Stéla so svetlými krídlami](banov/atelierovy/porovnanie-final.jpg)|8.847 / 0.438|16|Soška zakrýva pravý dobeh. Štruktúra žuly má vysoký lokálny kontrast.|
|8|[banov · Vlna s bočným listom](banov/banov-list/porovnanie-final.jpg)|9.133 / 1.337|0|Bočný list sa stráca pri polovici výšky. Fazeta ubúda po pravom boku. Stred päty je za lampášom.|
|9|[banov · Plameň so stuhami](banov/banov-plamen/porovnanie-final.jpg)|8.741 / 0.403|0|Tri oblé vystupujúce stuhy bez širokej fazety. Hĺbka reliéfu je odhad.|
|10|[pripko · Strom rodiny s mesiacom](pripko/atelierovy/porovnanie-final.jpg)|9.155 / 1.046|1|Iba základné zaoblenie leštenej hrany bez širokej fazety. Spodok za dekorom je odhad.|
|11|[pripko · Svetlý oblúk s krížom](pripko/pripko-oblucik/porovnanie-final.jpg)|8.898 / 0.705|0|Svetlý oblúk pokračuje po bočnej ploche. Hĺbka farebného prechodu je odhad.|
|12|[pripko · Zlatá vŕba s krížom](pripko/pripko-vrba/porovnanie-final.jpg)|7.854 / 1.175|0|Mierne zaoblený ľavý horný roh. Bez širokej fazety. Polomer je odhad.|
|13|[zlate-moravce · Šikmá stéla so zlatým krížom](zlate-moravce/atelierovy/porovnanie-final.jpg)|7.479 / 0.83|0|Plynulá koruna rastie v šírke skosenia doprava. Zvislica bez fazety. Päta za predmetmi je odhad.|
|14|[zlate-moravce · Svetlý pilier s krížom](zlate-moravce/zm-pilier/porovnanie-final.jpg)|7.537 / 1.13|0|Svetlý pilier je biely v celej hrúbke. Zadná plocha na fotke chýba.|
|15|[zlate-moravce · Čierna vlna](zlate-moravce/zm-vlna/porovnanie-final.jpg)|7.248 / 0.578|0|Zaoblený pravý bok s najširšou fazetou pri pravom hornom rohu. Dolná časť zakrytá lampášom.|
|16|[orth · Stéla so stuhami (P82)](orth/atelierovy/porovnanie-final.jpg)|9.174 / 0.854|1|Tri vypuklé rebrá vľavo a tri pri päte. Odlesky znemožňujú presne určiť výšku reliéfu.|
|17|[orth · Stéla s ľaliou](orth/orth-lalia/porovnanie-final.jpg)|6.199 / 0.2|0|Obvod ľalie prekryje vrch stély. Pravá tenká lesklá plocha môže obsahovať aj hrúbku.|
|18|[orth · Stéla so srdcom (P75)](orth/orth-srdce/porovnanie-final.jpg)|8.867 / 0.148|1|Oblé srdce s mäkkým zárezom a zaobleným spodným otvorom. Výška vypukliny je odhad.|
|19|[udavske · Plamenné krídla s krížom](udavske/atelierovy/porovnanie-final.jpg)|9.144 / 0.669|0|Pozadie medzi ramenami mení kontrast. Spodné oblúky čela sú na fotke oblejšie než v JSON. Pozri rezy novej masky.|
|20|[udavske · Blok s krížom a oblúkom](udavske/udavske-obluk/porovnanie-final.jpg)|7.367 / 0.542|0|Plynulý nábeh po boku a dobeh pred oblúkom. Hĺbka drážok je odhad.|
|21|[udavske · Kríž so šošovkou](udavske/udavske-sosovka/porovnanie-final.jpg)|9.209 / 0.867|0|Variant s okrúhlym driekom a priečkou. Spoločný otvor za krížom a hĺbka osadenia sú odhad.|
|22|[sanik · Oblá stéla s krížom a stuhou](sanik/atelierovy/porovnanie-final.jpg)|7.389 / 0.623|0|Samostatný tmavý kríž s priečnym ramenom pod prehodenou látkou. Zakrytý prienik a štyri záhyby sú odhad.|
|23|[sanik · Vlna s prehodenou stuhou](sanik/sanik-stuha/porovnanie-final.jpg)|9.122 / 1.826|0|Jedna vlna za pravým bokom. Spodné stuhy sa zbiehajú pri pravej päte. Hĺbku tieňov odhadujem.|
|24|[sanik · Trojitá vlna](sanik/sanik-vrstvy/porovnanie-final.jpg)|9.249 / 1.825|0|Tri súvislé vlny sa stretnú pred dolným oblúkom. Hĺbka zadných platní je odhad.|
|25|[puchov · Červená stéla so šikmou stuhou](puchov/atelierovy/porovnanie-final.jpg)|9.211 / 0.588|0|Jemná rovnomerná fazeta iba na vrchu. Zvislica ostáva bez fazety. Šírka je odhad.|
|26|[puchov · Kvapka s plameňom a krížom](puchov/puchov-plamen/porovnanie-final.jpg)|8.386 / 0.717|0|Od hrotu sa fazeta rozširuje po oba najširšie body a nižšie zaniká. Spodok zakrývajú kvety.|
|27|[puchov · Vlna s ružou a krížom](puchov/puchov-vlna/porovnanie-final.jpg)|9.073 / 0.554|0|Obe ramená širšie ako temeno. Po bokoch sa fazeta stráca. Hĺbka je odhad.|
|28|[majo · Hruška s krížom a lístkom](majo/atelierovy/porovnanie-final.jpg)|9.246 / 1.344|44|Záhyby pozri v zahyby.json. Svetlé záblesky na hrane kríža nezamieňať s výrezom.|
|29|[majo · Stupňovaný štít](majo/majo-schody/porovnanie-final.jpg)|9.239 / 0.644|1|Širšie brucho a zúžená päta. Dva stupne končia na ľavom oblúku. Ľavý spodok pri lampáši je odhad.|
|30|[majo · Štít s hrotom](majo/majo-stit/porovnanie-final.jpg)|6.935 / 0.534|1|Dve vystupujúce špičky za štítom, prehnuté boky a vypuklá dolná časť. Hĺbka vrstiev a päta sú odhady.|

## Dodatočný variant

Na strane 31 je [samostatný návrh krídel Bánov](banov/atelierovy/variant/porovnanie-final.jpg). Schválený model je na strane 7. Miestne rendery používajú skúšobné detaily podľa [odovzdania](REVIZIA.md). Štatistika farebných prechodov nehodnotí hĺbku reliéfu ani oblé prierezy. Pri zakrytých hranách ide o odhad. Vo všetkých 25 upravených verziách zostáva aspoň jedno meranie čela nad 1 px.

## Jednotlivé časti

|Model|Časť|max|medián|nad 1 px|neisté / všetky|Stav|
|---|---|---:|---:|---:|---:|---|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|čelo|9.065|0.395|157|126 / 685|otvorené|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|vlozky 1|7.471|0.602|61|0 / 219|otvorené|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|skosenie 1 vnútro|9.189|2.176|41|36 / 105|otvorené|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|skosenie 2 vnútro|7.379|1.301|75|71 / 197|otvorené|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|skosenie 3 vnútro|7.973|6.019|37|52 / 89|otvorené|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|skosenie 4 vnútro|8.244|1.882|31|39 / 97|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|čelo|9.179|1.066|343|53 / 697|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|vlozky 1|7.152|2.309|380|71 / 552|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|vlozky 2|8.271|3.929|314|43 / 371|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|vlozky 3|5.786|0.379|17|0 / 236|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|čelo|7.367|0.466|115|187 / 713|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|zadne 1|9.185|0.958|120|326 / 570|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|zadne 2|9.082|0.621|116|248 / 555|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|vlozky 1|4.635|0.65|58|4 / 218|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|vlozky 2|6.169|1.236|180|5 / 242|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|skosenie 1 vnútro|9.127|2.462|27|19 / 61|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|skosenie 2 vnútro|9.128|3.933|125|56 / 197|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|čelo|8.811|0.533|242|208 / 979|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|zadne 1|8.877|2.04|219|426 / 697|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|zadne 2|9.049|1.124|196|310 / 677|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|skosenie 1 vnútro|6.846|2.097|98|110 / 237|otvorené|
|[capucha/capucha-dvojica](capucha/capucha-dvojica/obrys-final.json)|čelo|4.22|0.844|120|192 / 481|otvorené|
|[capucha/capucha-dvojica](capucha/capucha-dvojica/obrys-final.json)|zadne 1|6.712|0.632|64|156 / 390|otvorené|
|[capucha/capucha-dvojica](capucha/capucha-dvojica/obrys-final.json)|zadne 2|2.731|0.485|11|152 / 193|otvorené|
|[capucha/capucha-dvojica](capucha/capucha-dvojica/obrys-final.json)|zadne 3|5.592|1.712|51|107 / 186|otvorené|
|[capucha/capucha-dvojica](capucha/capucha-dvojica/obrys-final.json)|vlozky 1|4.441|1.042|75|71 / 217|otvorené|
|[capucha/capucha-dvojica](capucha/capucha-dvojica/obrys-final.json)|ľavé skosenie – vnútorná hrana|4.604|2.103|14|34 / 53|otvorené|
|[capucha/capucha-oblak](capucha/capucha-oblak/obrys-final.json)|čelo|8.98|1.743|458|515 / 1161|otvorené|
|[capucha/capucha-oblak](capucha/capucha-oblak/obrys-final.json)|zadne 1|8.197|2.731|136|262 / 430|otvorené|
|[capucha/capucha-oblak](capucha/capucha-oblak/obrys-final.json)|zadne 2|8.248|3.643|27|399 / 430|otvorené|
|[capucha/capucha-oblak](capucha/capucha-oblak/obrys-final.json)|zadne 3|8.739|2.19|81|317 / 427|otvorené|
|[capucha/capucha-oblak](capucha/capucha-oblak/obrys-final.json)|zadne 4|8.105|3.21|32|393 / 427|otvorené|
|[capucha/capucha-oblak](capucha/capucha-oblak/obrys-final.json)|skosenie 1 vnútro|8.72|2.717|116|73 / 231|otvorené|
|[banov/atelierovy](banov/atelierovy/obrys-final.json)|čelo|8.847|0.438|344|128 / 1291|referencia|
|[banov/atelierovy](banov/atelierovy/obrys-final.json)|zadne 1|7.878|3.098|293|173 / 522|referencia|
|[banov/atelierovy](banov/atelierovy/obrys-final.json)|zadne 2|7.891|1.594|297|128 / 582|referencia|
|[banov/atelierovy](banov/atelierovy/obrys-final.json)|zadne 3|8.725|1.808|311|145 / 584|referencia|
|[banov/atelierovy](banov/atelierovy/obrys-final.json)|skosenie 1 vnútro|9.128|2.847|154|129 / 331|referencia|
|[banov/banov-list](banov/banov-list/obrys-final.json)|čelo|9.133|1.337|516|454 / 1358|otvorené|
|[banov/banov-list](banov/banov-list/obrys-final.json)|zadne 1|9.029|2.324|156|340 / 528|otvorené|
|[banov/banov-list](banov/banov-list/obrys-final.json)|vlozky 1|6.945|0.913|242|3 / 525|otvorené|
|[banov/banov-list](banov/banov-list/obrys-final.json)|skosenie 1 vnútro|9.205|3.25|101|56 / 183|otvorené|
|[banov/banov-list](banov/banov-list/obrys-final.json)|skosenie 2 vnútro|9.227|4.158|127|232 / 370|otvorené|
|[banov/banov-plamen](banov/banov-plamen/obrys-final.json)|čelo|8.741|0.403|194|39 / 1031|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|čelo|9.155|1.046|264|299 / 809|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 1|8.921|1.172|271|312 / 802|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 2|7.792|1.832|66|90 / 190|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 3|8.619|2.479|42|103 / 158|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 4|8.802|1.141|28|40 / 87|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 5|7.071|1.962|56|38 / 116|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 6|7.742|2.422|34|51 / 99|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 7|8.93|2.128|58|123 / 206|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 8|8.183|1.529|64|55 / 155|otvorené|
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|vlozky 9|3.087|0.902|43|6 / 106|otvorené|
|[pripko/pripko-oblucik](pripko/pripko-oblucik/obrys-final.json)|čelo|8.898|0.705|238|81 / 659|otvorené|
|[pripko/pripko-oblucik](pripko/pripko-oblucik/obrys-final.json)|vlozky 1|9.194|2.401|377|106 / 549|otvorené|
|[pripko/pripko-oblucik](pripko/pripko-oblucik/obrys-final.json)|vlozky 2|8.633|2.605|55|77 / 161|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|čelo|7.854|1.175|322|135 / 736|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 1|7.441|1.011|150|35 / 332|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 2|5.465|1.535|63|6 / 100|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 3|9.227|1.874|104|25 / 163|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 4|6.134|1.5|120|19 / 198|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 5|8.608|1.971|101|46 / 183|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 6|7.342|2.182|59|30 / 114|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 7|8.435|1.758|32|7 / 53|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 8|7.995|1.617|39|6 / 66|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 9|7.728|2.14|42|10 / 69|otvorené|
|[zlate-moravce/atelierovy](zlate-moravce/atelierovy/obrys-final.json)|čelo|7.479|0.83|305|131 / 869|otvorené|
|[zlate-moravce/atelierovy](zlate-moravce/atelierovy/obrys-final.json)|vlozky 1|5.476|0.693|113|1 / 329|otvorené|
|[zlate-moravce/atelierovy](zlate-moravce/atelierovy/obrys-final.json)|skosenie 1 vnútro|8.458|3.237|86|121 / 223|otvorené|
|[zlate-moravce/zm-pilier](zlate-moravce/zm-pilier/obrys-final.json)|čelo|7.537|1.13|328|40 / 649|otvorené|
|[zlate-moravce/zm-pilier](zlate-moravce/zm-pilier/obrys-final.json)|vlozky 1|9.192|1.177|175|56 / 385|otvorené|
|[zlate-moravce/zm-pilier](zlate-moravce/zm-pilier/obrys-final.json)|vlozky 2|6.412|1.861|144|20 / 249|otvorené|
|[zlate-moravce/zm-vlna](zlate-moravce/zm-vlna/obrys-final.json)|čelo|7.248|0.578|211|84 / 712|otvorené|
|[zlate-moravce/zm-vlna](zlate-moravce/zm-vlna/obrys-final.json)|skosenie 1 vnútro|9.231|2.884|217|7 / 269|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|čelo|9.174|0.854|640|997 / 2397|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 1|9.232|1.395|583|810 / 1840|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 2|9.205|3.105|531|325 / 976|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|skosenie 1 vnútro|9.232|3.711|350|292 / 673|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|skosenie 2 vnútro|9.232|3.941|234|330 / 577|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|čelo|6.199|0.2|182|5 / 1530|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 1|9.206|1.991|1032|284 / 1714|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 2|8.885|1.733|158|96 / 333|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 3|7.931|1.573|196|13 / 307|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 4|7.977|1.475|160|22 / 279|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 5|6.661|1.67|116|33 / 199|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 6|7.865|1.416|132|13 / 231|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 7|6.436|1.795|127|12 / 186|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 8|8.566|1.459|381|56 / 684|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|čelo|8.867|0.148|203|55 / 1749|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|diery 1|8.964|3.455|199|15 / 295|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|vlozky 1|9.214|2.314|563|282 / 1119|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|skosenie 1 vnútro|9.195|4.342|237|634 / 901|otvorené|
|[udavske/atelierovy](udavske/atelierovy/obrys-final.json)|čelo|9.144|0.669|710|146 / 2118|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|čelo|7.367|0.542|429|104 / 1445|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|vlozky 1|5.168|0.79|125|40 / 369|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|vlozky 2|6.367|1.197|176|33 / 330|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|vlozky 3|4.864|0.841|101|23 / 279|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|skosenie 1 vnútro|8.091|3.671|291|63 / 384|otvorené|
|[udavske/udavske-sosovka](udavske/udavske-sosovka/obrys-final.json)|čelo|9.209|0.867|272|139 / 783|otvorené|
|[udavske/udavske-sosovka](udavske/udavske-sosovka/obrys-final.json)|diery 1|8.156|2.498|211|49 / 307|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|čelo|7.389|0.623|262|61 / 910|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 1|8.854|2.213|128|44 / 216|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 2|8.652|1.399|197|164 / 502|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 3|8.57|3.81|228|66 / 318|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 4|9.154|1.973|114|85 / 255|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|skosenie 1 vnútro|7.677|3.994|415|30 / 473|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|čelo|9.122|1.826|520|386 / 1220|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|zadne 1|8.95|1.747|149|352 / 565|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|vlozky 1|8.948|2.249|147|462 / 657|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|vlozky 2|5.275|0.958|35|1 / 73|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|skosenie 1 vnútro|8.961|1.854|167|184 / 433|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|čelo|9.249|1.825|793|92 / 1254|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|zadne 1|8.612|1.727|174|326 / 582|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|zadne 2|8.56|2.532|229|189 / 494|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|skosenie 1 vnútro|9.242|6.613|202|105 / 332|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|čelo|9.211|0.588|439|288 / 1589|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 1|9.115|2.064|450|719 / 1366|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 2|9.195|1.782|143|76 / 289|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 3|7.749|1.943|97|32 / 170|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 4|8.419|2.588|56|92 / 160|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 5|7.586|5.109|9|64 / 73|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 6|8.463|2.767|34|36 / 82|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|skosenie 1 vnútro|9.163|4.487|133|230 / 373|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|čelo|8.386|0.717|214|129 / 677|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|vlozky 1|8.875|1.464|375|36 / 589|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|vlozky 2|5.767|0.714|51|4 / 251|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|skosenie 1 vnútro|9.242|5.774|73|12 / 89|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|skosenie 2 vnútro|9.11|3.053|124|139 / 281|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|skosenie 3 vnútro|8.999|2.089|97|40 / 145|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|skosenie 4 vnútro|9.113|4.781|67|23 / 101|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|čelo|9.073|0.554|294|186 / 953|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 1|7.823|0.989|181|4 / 376|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 2|7.338|1.707|159|9 / 223|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 3|6.625|1.415|98|12 / 167|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 4|7.266|1.714|82|2 / 124|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 5|6.202|1.756|33|11 / 55|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 6|7.904|1.507|38|5 / 64|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|skosenie 1 vnútro|8.982|4.168|68|119 / 197|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|skosenie 2 vnútro|9.198|3.574|99|151 / 261|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|skosenie 3 vnútro|8.69|5.353|106|42 / 161|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|skosenie 4 vnútro|9.069|2.478|57|106 / 185|otvorené|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|čelo|9.246|1.344|570|90 / 1075|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|diery 1|8.899|2.402|201|64 / 298|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|vlozky 1|8.934|2.957|162|111 / 318|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|vlozky 2|9.138|2.288|136|48 / 238|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|skosenie 1 vnútro|6.388|4.327|313|27 / 356|referencia|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|čelo|9.239|0.644|214|264 / 879|otvorené|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|zadne 1|5.314|1.347|27|436 / 475|otvorené|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|zadne 2|9.232|1.466|48|324 / 395|otvorené|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|skosenie 1 vnútro|8.779|6.989|253|14 / 273|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|čelo|6.935|0.534|145|301 / 867|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|zadne 1|6.107|0.911|11|557 / 580|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|zadne 2|9.028|3.516|67|462 / 539|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|skosenie 1 vnútro|9.156|7.073|258|13 / 276|otvorené|
|[banov/atelierovy/variant](banov/atelierovy/variant/obrys-final.json)|čelo|9.209|2.423|890|74 / 1269|variant|
|[banov/atelierovy/variant](banov/atelierovy/variant/obrys-final.json)|zadne 1|8.108|2.55|254|168 / 480|variant|
|[banov/atelierovy/variant](banov/atelierovy/variant/obrys-final.json)|zadne 2|7.032|2.18|365|129 / 582|variant|
|[banov/atelierovy/variant](banov/atelierovy/variant/obrys-final.json)|zadne 3|8.976|1.135|236|141 / 590|variant|
|[banov/atelierovy/variant](banov/atelierovy/variant/obrys-final.json)|skosenie 1 vnútro|8.552|2.893|173|107 / 299|variant|
|[banov/atelierovy/variant](banov/atelierovy/variant/obrys-final.json)|skosenie 2 vnútro|5.939|2.08|35|18 / 65|variant|
