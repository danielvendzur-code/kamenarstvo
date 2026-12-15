# CX30 • kontrola pracovných profilov

**Žiadna firma zatiaľ nie je pripravená na hromadný import. Čapucha Dvojica má samostatné pokyny na [skúšobný import](capucha/PRE-CLAUDE.md).** Schválené ateliérové profily Bánov a Majo sú iba referencie. Geometriu v ich JSON som nemenil. Test Bánova začína na pravej päte, vynecháva zdvojený úvodný úsek základne len v pamäti.

[Porovnanie všetkých 30 profilov](CX30-porovnanie.pdf) • poradie zodpovedá tabuľke. Aktuálne sú iba súbory s názvom final. Staršie obrys-presny, obrys-opraveny a navrh-codex nepoužívať na import.

## Ako čítať čísla

Súradnice a odchýlky sú v px foto.jpg. Čelo od pravej päty cez korunu po ľavú pätu bez spojnice základne. Kontrola používa vzorky vzdialené najviac 2,25 px. Na normále ±12 px hľadá lokálny polovičný prechod CIELAB D65 v kroku 0,25 px s interpoláciou. Referenčné farby sú pri 1,75 a 2,75 px na každej strane kandidáta. Vyhľadávanie uprednostňuje blízky strmý prechod. ΔE76 pod 14, neúplné okno a chýbajúci prechod sú neisté, z max a mediánu vypadávajú. Rozsahy v kontrole sú indexy vzoriek od nuly, vrátane koncov.

Max je maximum nájdených lokálnych prechodov. Pri prekrytí môže patriť inej hranici. Nie je hornou hranicou skutočnej chyby. Zadné dosky obsahujú aj skryté uzávery. Pri fazete je vnútorná hrana geometrický odhad z normály, šírky a nábehu, bez efektu zaoblenia v meshi. Vonkajšiu hranu obsahuje čelo, pri ľavom kameni Čapucha Dvojica ju obsahuje zadne[0]. Súhrnný medián v JSON patrí čelu, maximum všetkým častiam. Krátke zmeny znamienka krivosti sú upozornenia podľa rozdielov uhlov segmentov čela medzi rohmi s prahom 0,001 rad a rozstupom pod 40 px.

Rendery vznikli lokálne cez setStudioProfiles, pomnik a Three.js zo studio/js. Jedna mierka pre obe osi, čelná ortografická kamera a šikmá perspektíva, 50 % prekrytie siluety. Ide o pracovné stély bez nápisov a sokla. Materiály, reliéfy, rytiny a tienenie sú zjednodušené. Hĺbku nemožno jednoznačne obnoviť z jedinej fotografie. Pri ďalšom importe treba zachovať originálne materiály a väzby dekorov. Údaje o vložkách sú orientačné. Nepoužiť ako náhradu konfigurácie.

## Profily

|Strana|Firma a model|Čelo max / medián|Krátke zmeny|Otvorená kontrola|
|---:|---|---:|---:|---|
|1|[piestany · Vlna so zlatým krížom](piestany/atelierovy/porovnanie-final.jpg)|9.065 / 0.395|1|Lampáš a váza zakrývajú pôvodné vedenie bokov. Pri päte je ľavý aj pravý bok odhadnutý.|
|2|[piestany · Dve krídla](piestany/piestany-kridla/porovnanie-final.jpg)|9.129 / 0.742|0|Drevený kríž v pozadí vynechať. Zbiehanie lemov pri ľavej päte kryje doplnok.|
|3|[piestany · Vrstvené dosky s dvojkrížom](piestany/piestany-stupne/porovnanie-final.jpg)|7.367 / 0.466|0|Vľavo sú dva stupne, pozadie obsahuje iné hroby.|
|4|[capucha · Vlna so zlatými linkami](capucha/atelierovy/porovnanie-final.jpg)|8.811 / 0.533|0|Tri zbiehavé V-rezy, hĺbka 0,38 šírky je pracovný odhad. Konce pri fazete sú skrátené.|
|5|[capucha · Dvojica s krížom](capucha/capucha-dvojica/porovnanie-final.jpg)|4.22 / 0.844|0|Skosenie len na ľavom kameni. Spodok za kvetmi a hĺbka stupňov sú odhady.|
|6|[capucha · Štít s vrstvami](capucha/capucha-oblak/porovnanie-final.jpg)|8.98 / 1.743|0|Miernejší prehyb podľa pokynu. Fotka je šikmá, pravá strana je zrkadlená.|
|7|[banov · Stéla so svetlými krídlami](banov/atelierovy/porovnanie-final.jpg)|8.847 / 0.438|16|Soška zakrýva pravý dobeh. Štruktúra žuly má vysoký lokálny kontrast.|
|8|[banov · Vlna s bočným listom](banov/banov-list/porovnanie-final.jpg)|9.13 / 1.2|1|Pravý vrch má aj hornú plochu. Kytica prekrýva bok.|
|9|[banov · Plameň so stuhami](banov/banov-plamen/porovnanie-final.jpg)|8.741 / 0.403|0|Vľavo sú tri úzke pásy. Tenké odlesky v nich nie sú diery.|
|10|[pripko · Strom rodiny s mesiacom](pripko/atelierovy/porovnanie-final.jpg)|9.155 / 1.046|1|Vetvy sú dekor. Skutočná päta má vpravo oblúk, zakrýva ju tieň.|
|11|[pripko · Svetlý oblúk s krížom](pripko/pripko-oblucik/porovnanie-final.jpg)|8.898 / 0.705|0|Svetlý pás na krycej doske nemiešať s vložkou čela.|
|12|[pripko · Zlatá vŕba s krížom](pripko/pripko-vrba/porovnanie-final.jpg)|7.958 / 0.605|0|Za horným ľavým výrezom je plot. Päta je šikmá pre perspektívu.|
|13|[zlate-moravce · Šikmá stéla so zlatým krížom](zlate-moravce/atelierovy/porovnanie-final.jpg)|8.404 / 0.728|1|Nad ľavým ramenom kríža je rovný rez. Hrubá kompresia fotografie.|
|14|[zlate-moravce · Svetlý pilier s krížom](zlate-moravce/zm-pilier/porovnanie-final.jpg)|7.537 / 1.13|0|Sklon piliera na snímke obsahuje perspektívu. Ignorovať pomníky v pozadí.|
|15|[zlate-moravce · Čierna vlna](zlate-moravce/zm-vlna/porovnanie-final.jpg)|9.223 / 0.885|0|Oba lampáše zakrývajú spodok. Horná plocha je viditeľná oddelene od lemu.|
|16|[orth · Stéla so stuhami (P82)](orth/atelierovy/porovnanie-final.jpg)|9.174 / 0.854|1|Na spodnom pravom konci ide červená hrana čela za svetlú stuhu. Spodok je orezaný, záblesky pásov nie sú samostatné rezy.|
|17|[orth · Stéla s ľaliou](orth/orth-lalia/porovnanie-final.jpg)|6.199 / 0.2|0|Obvod ľalie prekryje vrch stély. Pravá tenká lesklá plocha môže obsahovať aj hrúbku.|
|18|[orth · Stéla so srdcom (P75)](orth/orth-srdce/porovnanie-final.jpg)|8.867 / 0.146|0|Svetlý kosák, priehľad a tmavé srdce sú odlišné. Pravý odlesk zakrýva nábeh fazety.|
|19|[udavske · Plamenné krídla s krížom](udavske/atelierovy/porovnanie-final.jpg)|9.144 / 0.669|0|Pozadie medzi ramenami mení kontrast. Spodné oblúky čela sú na fotke oblejšie než v JSON. Pozri rezy novej masky.|
|20|[udavske · Blok s krížom a oblúkom](udavske/udavske-obluk/porovnanie-final.jpg)|8.244 / 0.635|0|Prierez medzi krížom a doskou je otvorený zhora. Za ramenom sa nachádzajú tri lišty. Pozri rezy novej masky.|
|21|[udavske · Kríž so šošovkou](udavske/udavske-sosovka/porovnanie-final.jpg)|9.043 / 1.236|0|Pletivo v otvoroch nepatrí do kameňa. Valčeky zakrývajú vnútorný okraj dosky.|
|22|[sanik · Oblá stéla s krížom a stuhou](sanik/atelierovy/porovnanie-final.jpg)|9.003 / 0.692|0|Previs prekrýva rameno. Vrchná plocha a svetlý lem sa môžu prekrývať.|
|23|[sanik · Vlna s prehodenou stuhou](sanik/sanik-stuha/porovnanie-final.jpg)|9.241 / 0.517|2|Na pravej strane pri srdci je schod. Odraz pod pätou nepatrí do stuhy.|
|24|[sanik · Trojitá vlna](sanik/sanik-vrstvy/porovnanie-final.jpg)|9.142 / 0.836|1|Dva zadné diely sa vľavo zbiehajú. Za čelom nemožno odmerať ich uzáver.|
|25|[puchov · Červená stéla so šikmou stuhou](puchov/atelierovy/porovnanie-final.jpg)|9.211 / 0.588|0|Pás sa zužuje k okraju záberu. Kytica zakrýva pravú hranu, spodok je orezaný.|
|26|[puchov · Kvapka s plameňom a krížom](puchov/puchov-plamen/porovnanie-final.jpg)|8.386 / 0.717|0|Sošky pri päte zakrývajú spodnú hranu, plameň nie je otvor.|
|27|[puchov · Vlna s ružou a krížom](puchov/puchov-vlna/porovnanie-final.jpg)|9.073 / 0.554|0|Kvety a lampáš vynechať. Horný pás je viditeľný aj v perspektíve.|
|28|[majo · Hruška s krížom a lístkom](majo/atelierovy/porovnanie-final.jpg)|9.246 / 1.344|44|Záhyby pozri v zahyby.json. Svetlé záblesky na hrane kríža nezamieňať s výrezom.|
|29|[majo · Stupňovaný štít](majo/majo-schody/porovnanie-final.jpg)|8.963 / 0.798|0|Pri ľavých stupňoch preruší hranu plot. Spodný koniec listu zakrýva váza.|
|30|[majo · Štít s hrotom](majo/majo-stit/porovnanie-final.jpg)|8.967 / 0.683|0|Dva ľavé nábehy odlíšiť od pletiva. Spodok zakrývajú doplnky.|

## Jednotlivé časti

|Model|Časť|max|medián|nad 1 px|neisté / všetky|Stav|
|---|---|---:|---:|---:|---:|---|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|čelo|9.065|0.395|157|126 / 685|otvorené|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|vlozky 1|7.471|0.602|61|0 / 219|otvorené|
|[piestany/atelierovy](piestany/atelierovy/obrys-final.json)|skosenie 1 vnútro|7.679|3.91|142|129 / 293|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|čelo|9.129|0.742|295|75 / 845|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|vlozky 1|9.017|0.906|308|86 / 744|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|vlozky 2|8.835|0.332|153|82 / 714|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|vlozky 3|6.124|1.209|206|36 / 433|otvorené|
|[piestany/piestany-kridla](piestany/piestany-kridla/obrys-final.json)|vlozky 4|5.786|0.379|17|0 / 236|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|čelo|7.367|0.466|115|187 / 713|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|zadne 1|9.185|0.958|120|326 / 570|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|zadne 2|9.082|0.621|116|248 / 555|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|vlozky 1|4.635|0.65|58|4 / 218|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|vlozky 2|6.169|1.236|180|5 / 242|otvorené|
|[piestany/piestany-stupne](piestany/piestany-stupne/obrys-final.json)|skosenie 1 vnútro|9.212|2.465|107|29 / 152|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|čelo|8.811|0.533|242|208 / 979|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|zadne 1|8.877|2.04|219|426 / 697|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|zadne 2|9.049|1.124|196|310 / 677|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|skosenie 1 vnútro|9.082|2.966|131|70 / 232|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|V-rez 1 okraj -1|4.415|1.157|97|0 / 173|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|V-rez 1 okraj 1|3.341|1.419|106|0 / 173|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|V-rez 2 okraj -1|7.626|1.71|101|1 / 165|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|V-rez 2 okraj 1|4.36|1.367|112|0 / 165|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|V-rez 3 okraj -1|6.025|1.052|85|0 / 149|otvorené|
|[capucha/atelierovy](capucha/atelierovy/obrys-final.json)|V-rez 3 okraj 1|6.207|2.481|135|3 / 149|otvorené|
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
|[banov/banov-list](banov/banov-list/obrys-final.json)|čelo|9.13|1.2|491|464 / 1389|otvorené|
|[banov/banov-list](banov/banov-list/obrys-final.json)|zadne 1|8.896|1.115|179|461 / 795|otvorené|
|[banov/banov-list](banov/banov-list/obrys-final.json)|vlozky 1|6.945|0.913|242|3 / 525|otvorené|
|[banov/banov-list](banov/banov-list/obrys-final.json)|skosenie 1 vnútro|7.925|2.046|240|54 / 357|otvorené|
|[banov/banov-plamen](banov/banov-plamen/obrys-final.json)|čelo|8.741|0.403|194|39 / 1031|otvorené|
|[banov/banov-plamen](banov/banov-plamen/obrys-final.json)|vlozky 1|9.021|1.677|154|96 / 333|otvorené|
|[banov/banov-plamen](banov/banov-plamen/obrys-final.json)|vlozky 2|7.897|1.698|117|81 / 249|otvorené|
|[banov/banov-plamen](banov/banov-plamen/obrys-final.json)|vlozky 3|8.777|1.601|64|67 / 160|otvorené|
|[banov/banov-plamen](banov/banov-plamen/obrys-final.json)|skosenie 1 vnútro|9.247|3.64|457|28 / 529|otvorené|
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
|[pripko/atelierovy](pripko/atelierovy/obrys-final.json)|skosenie 1 vnútro|9.209|6.184|64|131 / 201|otvorené|
|[pripko/pripko-oblucik](pripko/pripko-oblucik/obrys-final.json)|čelo|8.898|0.705|238|81 / 659|otvorené|
|[pripko/pripko-oblucik](pripko/pripko-oblucik/obrys-final.json)|vlozky 1|8.913|1.625|313|165 / 669|otvorené|
|[pripko/pripko-oblucik](pripko/pripko-oblucik/obrys-final.json)|vlozky 2|8.633|2.605|55|77 / 161|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|čelo|7.958|0.605|195|137 / 725|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 1|7.441|1.011|150|35 / 332|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 2|5.465|1.535|63|6 / 100|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 3|9.227|1.874|104|25 / 163|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 4|6.134|1.5|120|19 / 198|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 5|8.608|1.971|101|46 / 183|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 6|7.342|2.182|59|30 / 114|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 7|8.435|1.758|32|7 / 53|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 8|7.995|1.617|39|6 / 66|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|vlozky 9|7.728|2.14|42|10 / 69|otvorené|
|[pripko/pripko-vrba](pripko/pripko-vrba/obrys-final.json)|skosenie 1 vnútro|6.411|3.545|168|33 / 217|otvorené|
|[zlate-moravce/atelierovy](zlate-moravce/atelierovy/obrys-final.json)|čelo|8.404|0.728|295|143 / 897|otvorené|
|[zlate-moravce/atelierovy](zlate-moravce/atelierovy/obrys-final.json)|vlozky 1|5.476|0.693|113|1 / 329|otvorené|
|[zlate-moravce/atelierovy](zlate-moravce/atelierovy/obrys-final.json)|skosenie 1 vnútro|8.668|4.626|149|60 / 225|otvorené|
|[zlate-moravce/zm-pilier](zlate-moravce/zm-pilier/obrys-final.json)|čelo|7.537|1.13|328|40 / 649|otvorené|
|[zlate-moravce/zm-pilier](zlate-moravce/zm-pilier/obrys-final.json)|vlozky 1|5.604|0.928|147|6 / 381|otvorené|
|[zlate-moravce/zm-pilier](zlate-moravce/zm-pilier/obrys-final.json)|vlozky 2|6.412|1.861|144|20 / 249|otvorené|
|[zlate-moravce/zm-vlna](zlate-moravce/zm-vlna/obrys-final.json)|čelo|9.223|0.885|287|120 / 729|otvorené|
|[zlate-moravce/zm-vlna](zlate-moravce/zm-vlna/obrys-final.json)|skosenie 1 vnútro|7.293|3.842|210|11 / 257|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|čelo|9.174|0.854|640|997 / 2397|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 1|9.232|1.395|583|810 / 1840|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 2|8.994|1.92|264|643 / 1024|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 3|9.242|2.496|1037|518 / 1960|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 4|8.98|1.056|737|427 / 1891|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 5|9.178|1.307|240|430 / 849|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|vlozky 6|9.22|1.164|191|422 / 760|otvorené|
|[orth/atelierovy](orth/atelierovy/obrys-final.json)|skosenie 1 vnútro|9.239|3.446|690|442 / 1253|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|čelo|6.199|0.2|182|5 / 1530|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 1|9.206|1.991|1032|284 / 1714|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 2|8.885|1.733|158|96 / 333|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 3|7.931|1.573|196|13 / 307|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 4|7.977|1.475|160|22 / 279|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 5|6.661|1.67|116|33 / 199|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 6|7.865|1.416|132|13 / 231|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 7|6.436|1.795|127|12 / 186|otvorené|
|[orth/orth-lalia](orth/orth-lalia/obrys-final.json)|vlozky 8|8.566|1.459|381|56 / 684|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|čelo|8.867|0.146|178|56 / 1755|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|diery 1|8.981|5.39|234|28 / 313|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|vlozky 1|9.214|2.314|563|282 / 1119|otvorené|
|[orth/orth-srdce](orth/orth-srdce/obrys-final.json)|skosenie 1 vnútro|9.13|2.126|198|645 / 892|otvorené|
|[udavske/atelierovy](udavske/atelierovy/obrys-final.json)|čelo|9.144|0.669|710|146 / 2118|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|čelo|8.244|0.635|481|126 / 1441|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|vlozky 1|5.168|0.79|125|40 / 369|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|vlozky 2|6.367|1.197|176|33 / 330|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|vlozky 3|4.864|0.841|101|23 / 279|otvorené|
|[udavske/udavske-obluk](udavske/udavske-obluk/obrys-final.json)|skosenie 1 vnútro|8.66|3.904|214|123 / 358|otvorené|
|[udavske/udavske-sosovka](udavske/udavske-sosovka/obrys-final.json)|čelo|9.043|1.236|428|144 / 894|otvorené|
|[udavske/udavske-sosovka](udavske/udavske-sosovka/obrys-final.json)|diery 1|8.244|1.257|154|46 / 334|otvorené|
|[udavske/udavske-sosovka](udavske/udavske-sosovka/obrys-final.json)|diery 2|7.009|1.462|156|65 / 337|otvorené|
|[udavske/udavske-sosovka](udavske/udavske-sosovka/obrys-final.json)|vlozky 1|8.676|2.066|513|266 / 960|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|čelo|9.003|0.692|378|81 / 974|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 1|9.162|1.106|44|48 / 127|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 2|8.839|1.549|97|70 / 233|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 3|9.242|3.457|181|307 / 528|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 4|7.901|6.147|39|137 / 178|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 5|8.433|2.449|88|61 / 156|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 6|8.825|2.69|104|54 / 190|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|vlozky 7|8.818|3.655|93|84 / 193|otvorené|
|[sanik/atelierovy](sanik/atelierovy/obrys-final.json)|skosenie 1 vnútro|7.276|3.809|468|25 / 541|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|čelo|9.241|0.517|296|295 / 1237|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|vlozky 1|8.711|3.485|114|613 / 738|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|vlozky 2|5.275|0.958|35|1 / 73|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|vlozky 3|6.948|1.001|7|603 / 616|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|vlozky 4|9.245|2.907|42|541 / 598|otvorené|
|[sanik/sanik-stuha](sanik/sanik-stuha/obrys-final.json)|skosenie 1 vnútro|9.228|5.179|240|179 / 437|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|čelo|9.142|0.836|494|50 / 1288|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|zadne 1|8.984|1.194|158|621 / 904|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|zadne 2|8.802|1.308|206|552 / 913|otvorené|
|[sanik/sanik-vrstvy](sanik/sanik-vrstvy/obrys-final.json)|skosenie 1 vnútro|8.852|5.187|827|34 / 926|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|čelo|9.211|0.588|439|288 / 1589|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 1|9.115|2.064|450|719 / 1366|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 2|9.195|1.782|143|76 / 289|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 3|7.749|1.943|97|32 / 170|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 4|8.419|2.588|56|92 / 160|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 5|7.586|5.109|9|64 / 73|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|vlozky 6|8.463|2.767|34|36 / 82|otvorené|
|[puchov/atelierovy](puchov/atelierovy/obrys-final.json)|skosenie 1 vnútro|7.716|2.423|77|273 / 373|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|čelo|8.386|0.717|214|129 / 677|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|vlozky 1|8.875|1.464|375|36 / 589|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|vlozky 2|5.767|0.714|51|4 / 251|otvorené|
|[puchov/puchov-plamen](puchov/puchov-plamen/obrys-final.json)|skosenie 1 vnútro|8.992|5.27|429|166 / 664|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|čelo|9.073|0.554|294|186 / 953|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 1|7.823|0.989|181|4 / 376|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 2|7.338|1.707|159|9 / 223|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 3|6.625|1.415|98|12 / 167|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 4|7.266|1.714|82|2 / 124|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 5|6.202|1.756|33|11 / 55|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|vlozky 6|7.904|1.507|38|5 / 64|otvorené|
|[puchov/puchov-vlna](puchov/puchov-vlna/obrys-final.json)|skosenie 1 vnútro|8.918|4.475|172|254 / 446|otvorené|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|čelo|9.246|1.344|570|90 / 1075|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|diery 1|8.899|2.402|201|64 / 298|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|vlozky 1|8.934|2.957|162|111 / 318|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|vlozky 2|9.138|2.288|136|48 / 238|referencia|
|[majo/atelierovy](majo/atelierovy/obrys-final.json)|skosenie 1 vnútro|6.388|4.327|313|27 / 356|referencia|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|čelo|8.963|0.798|266|325 / 953|otvorené|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|zadne 1|8.972|1.988|82|597 / 710|otvorené|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|zadne 2|9.188|0.878|124|396 / 654|otvorené|
|[majo/majo-schody](majo/majo-schody/obrys-final.json)|skosenie 1 vnútro|5.583|1.948|220|2 / 293|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|čelo|8.967|0.683|208|376 / 945|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|zadne 1|8.184|2.171|50|752 / 822|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|zadne 2|8.858|1.322|170|536 / 830|otvorené|
|[majo/majo-stit](majo/majo-stit/obrys-final.json)|skosenie 1 vnútro|6.932|3.435|265|5 / 297|otvorené|
