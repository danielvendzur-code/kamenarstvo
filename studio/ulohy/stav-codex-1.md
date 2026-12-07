# Oprava série B

## Fáza 1

- [ ] RAMAJA. Ondrašovské čelo má zlatý obrysový kríž s priečkou sklonenou podľa fotografie U-5. Istý je tvar kríža, neistá hĺbka a povrch úzkej hrany. Vrbická tabuľa je schválená v pôvodnej ukážke. Bobrovec má kríž a červenú žulu podľa D-3. Istý je typ ornamentu, neistá kresba konkrétnej platne. Nový súkromný vstup zahŕňa dve opravované stély. Produkčná kontrola otvorená.
- [ ] Fabo. Soblahovská dvojvlna má postavu Ježiša, dolnú krajinu a skosenú ľavú hranu. Istá je poloha postavy, neisté sú časti kresby splývajúce s odrazmi. Tabuľa s pilierom má priliehajúce krídlo v rovnakom kameni a kríž s reliéfom. Isté je usporiadanie, neistá je hĺbka osadenia. Medailón má klenbu a širokú fazetu. Pravú hranu zakrývajú kvety, jej priebeh je neistý. Produkčná kontrola otvorená.
- [ ] Slovkam
- [ ] KL Kamenárstvo
- [ ] Bahama
- [ ] Belai
- [ ] Eurokamenárstvo
- [ ] Riedl
- [ ] Kamstav
- [ ] Benko
- [ ] Dalibor Maniš
- [x] Kampol · lokálna kontrola oboch profilov, 390 × 844 aj 1440 × 900. Produkčná kontrola otvorená.
- [x] Funiak · lokálna kontrola oboch profilov, 390 × 844 aj 1440 × 900. Produkčná kontrola otvorená.
- [ ] Tretie a ďalšie profily všetkých firiem

## Kontrolné podklady

V priečinku `studio/qa/oprava-b` má každý rozpracovaný model fotografiu, dva rendery a prekrytie. Červená označuje odčítaný okraj fotografie, zelená vonkajšiu hranu renderu. Prekrytie je normalizované na šírku a výšku. Samostatne nedokazuje fyzické rozmery ani jednopercentnú toleranciu. Výrezy ornamentov porovnávajú snímku s detailom renderu. Rozmery v smere hĺbky vychádzajú z odhadu.

Pôvodné obálky RAMAJA a Fabo ostali zachované. Kontrolné vstupy používajú vlastné šifrované obálky a nové kľúče. Starý odkaz na Vrbickú tabuľu naďalej smeruje do pôvodnej konfigurácie.

## Potrebujem v jadre

Zatiaľ bez požiadavky.

## Kontrola pôvodných súkromných vstupov · 6. 12.

Opravy sú aj v pôvodných šifrovaných konfiguráciách `ramaja` a `fabo`, s pôvodnými kľúčmi. Podklady `*-povodny-*.webp` vznikli z týchto konfigurácií. Kontrolné vstupy vytvorené skôr zostávajú samostatné. Produkcia je otvorená.

| Firma a profil | Doložená úprava alebo kontrola | Neistota |
|---|---|---|
| RAMAJA · Ondrašovské čelo | Obrysový kríž s nakloneným ramenom a skosená koruna podľa U-5 | Hĺbka ryhy a odtieň Impaly pri dennom svetle |
| RAMAJA · Vrbická tabuľa | Overený výber, pôvodná definícia a karta ponechané podľa schválenia | Šikmá fotografia obmedzuje meranie čela |
| RAMAJA · Bobrovec | Kríž podľa D-3, miernejšia kresba červenej žuly odvodená z procedurálnych podkladov, aktualizovaná karta | Farebnosť a smer kresby konkrétneho bloku |
| Fabo · Soblahovská dvojvlna | Obrys, ľavá fazeta, postava aj krajina. Po kontrole renderu presunutá postava vnútri obrysu | Odrazy na fotke prekrývajú časť krajiny. Výška voči šírke vyžaduje rozmer alebo priamejší záber |
| Fabo · tabuľa s pilierom | Jednotný kameň a priliehajúce vystúpené krídlo s krížom. Nápis má pole vpravo | Hĺbka krídla a sklon kríža |
| Fabo · medailón | Zaoblený vrch, súvislá široká fazeta po bokoch a cez korunu | Kvety zakrývajú pravý bok |

Obrázky `*-povodny-obrys.webp` porovnávajú samostatnú fotografickú masku (červená) so siluetou aktuálneho WebGL modelu (zelená). Žltá znamená prienik okrajov. Štyri bočné kotvy v 26 % a 94 % výšky registrujú obe masky do roviny fotografie. Na Vrbickej tabuli sa použili štyri rozpoznateľné rohy: šikmá päta protína vodorovný rez pred koncom kameňa. IoU po registrácii pre RAMAJA 1–3 je 0,922 / 0,991 / 0,961 a pre Fabo 1–3 je 0,884 / 0,902 / 0,969. Registrácia neurčuje skutočnú šírku, výšku ani hrúbku. Jednopercentná tolerancia obrysu zatiaľ nie je potvrdená. Pri Vrbickej tabuli výsledok hodnotí súlad po zarovnaní rohov. Samotné proporcie tým nie sú nezávisle potvrdené.

Na lokálnom webe bol overený pôvodný kľúč, prvý firemný profil, prepínanie materiálu a obnovenie uloženého návrhu pri 1440 × 900 aj 390 × 844. Formuláre sa neodosielali. Ďalší krok: overiť výsledok na skutočných doménach a skontrolovať problematické obrysy proti čelnej predlohe s doloženou mierkou.

Dňa 6. 12. vrátili `ramaja.mojchatbot.sk` aj `fabo.mojchatbot.sk` na úvodnej stránke a na ceste ku konfigurácii registračnú stránku Websupportu (HTTP 200, HTML). Produkčný hostiteľ `kamenarstvo-studio.vercel.app` pre obe kontrolné konfigurácie vrátil HTTP 404. Produkčná kontrola oboch firiem ostáva otvorená. Na lokálnych kontrolných vstupoch prešli výber a prepnutie profilov pri 390 × 844 a 1440 × 900. Na Soblahovskej dvojvlne bola navyše overená voľba Impala pre zostavu a Absolute Black pre stélu.

## BAHAMA a podklady KL · 6. 12.

| Profil BAHAMA | Overený detail | Otvorená otázka |
|---|---|---|
| Semerovská stela s krídlami | Podľa fotografie 517 sú po bokoch dva samostatné vejáre so stupňami vyrezanými do hĺbky. Vľavo na čele je z fotografie izolovaný kríž s postavou a ružou. | Hĺbka stupňov a lesk kovu sú odhadnuté z čelného záberu. |
| Semerovský plameň | Pôvodný ornament s listami ostáva na čele. Žula dostala jemnejšie vínové zrno. | Voľne stojace vtáky vľavo od kameňa treba vytvoriť priestorovo podľa ďalšieho pohľadu. Zadná strana na fotografii 40 nie je viditeľná. |
| Semerovská stela so srdcovým zárezom | Podľa fotografie 513 bola prekreslená stela s otvoreným zárezom okolo srdca a svetlým pásom k päte. Stela aj doska sa pri výbere prepnú do červenohnedej žuly. | Rozhranie svetlého pásu a kameňa pri päte a pravý dolný roh zakrýva uhol pohľadu alebo váza. |

Súbory `bahama-povodny-{1,2,3}.webp` ukazujú fotografiu a dva nové rendery. Samostatné prekrytia `bahama-{1,2,3}-povodny-obrys.webp` porovnávajú vonkajšiu siluetu modelu z WebGL s fotografickou maskou z archívu. Zarovnanie používa jeden faktor mierky a posun, bez nezávislého roztiahnutia osí. IoU je v poradí profilov **0,988 / 0,989 / 0,943**. Na treťom modeli sme vylúčili pravý roh zakrytý vázou a škáru pod stélou. Meranie nevypovedá o zhode vnútorných rytín ani o hrúbke.

Pre KL sú v `kl-predloha-{1,2,3}.webp` pri každom profile osobitne výrez pôvodnej fotografie a archívne rendery. Na nízkej vlne a klenbe je na realizácii kríž, ktorý v archívnom modeli chýba. Na treťom modeli je na fotografii jemnejšia kresba a súvislý svetlý horný okraj. Pôvodný dešifrovací kľúč sa zatiaľ nepodarilo dohľadať. Tieto tri obrázky sú podkladom na opravu, nie potvrdením opravy.

Pri tomto pokuse o prístup na produkciu vrátili domény BAHAMA, KL, RAMAJA aj Fabo HTTP 503. Nasadený commit a funkčnosť pôvodných odkazov na týchto doménach ostávajú neoverené.
## SLOVKAM a KL Kamenárstvo · kontrolné konfigurácie zo 6. 12.

Obe firmy majú samostatný šifrovaný kontrolný vstup s tromi profilmi. Použité sú nové kľúče, pôvodné odoslané konfigurácie sú zachované. Pre všetky profily vznikli čelné, perspektívne, bočné a detailné rendery aj porovnania s fotografiou.

| Profil a fotografia | Doložené | Otvorené | IoU |
|---|---|---|---:|
| [Levická vlna](https://www.slovkam.sk/images/galerie/31/full/P1010065--kopia.jpg) | Kríž vľavo, hnedá zostava a fazeta pri korune. | Pravú pätu zakrývajú kvety. | 0.961 |
| [Levická koruna](https://www.slovkam.sk/images/galerie/31/full/9-nove-nove.jpg) | Dva zárezy vľavo, reliéf ruží z fotografie, tlmená ružová žula zostavy. | Hrúbka fazety a výška reliéfu. | 0.975 |
| [Levický bočný štít](https://www.slovkam.sk/images/galerie/31/full/WP20160928170810Pro--kopia.jpg) | Štít s ľavým vrcholom, pás fazety a kríž na tmavom čele. | Šikmý záber. Svetlú spodnú vrstvu treba ešte doladiť. | 0.967 |
| [Lúčanská nízka vlna](https://e6677749a9.clvaw-cdnwnd.com/65cbcee28eb27c0fa090a40c61e00abf/200000584-1cf371cf3a/713230c2-707d-4714-ab0c-3087df93864a.jpeg?ph=e6677749a9) | Nízka vlna so svetlým krížom na tmavej stéle nad sivou doskou. | Odtieň dosky a druh povrchovej úpravy kríža. | 0.984 |
| [Lúčanská klenba](https://e6677749a9.clvaw-cdnwnd.com/65cbcee28eb27c0fa090a40c61e00abf/200000536-4925449256/1000024196-4.jpeg?ph=e6677749a9) | Dlhý zlatý kríž vľavo, koruna klesajúca doprava a kratšia doska. | Obe päty zakrývajú vázy. Široký svetlý základ ešte nezodpovedá fotke. | 0.979 |
| [Lúčanský lomený kameň](https://e6677749a9.clvaw-cdnwnd.com/65cbcee28eb27c0fa090a40c61e00abf/200000595-173ee173ef/efaef6cb-f132-4867-a113-1ee064c42d22.jpeg?ph=e6677749a9) | Vypuklá ľavá koruna, ustupujúca pravá päta a štiepaný okraj. | Hĺbka štiepania, kresba čela a svetlá vrstva pod tmavou doskou. | 0.978 |

Fotografická maska bola vyznačená samostatne na výreze originálu. Predná maska modelu pochádza z WebGL. Registrácia používa jednotnú mierku podľa šírky a približné vyrovnanie podľa sklonu päty. V zakrytých miestach je obrys odhadnutý. IoU hodnotí čelnú siluetu po zarovnaní. Fyzické rozmery ani jednopercentná tolerancia nie sú potvrdené.

Na oboch firemných doménach prišla pri kontrole registračná stránka Websupportu. Hostiteľ kamenárskeho štúdia na Verceli vrátil pre kontrolovanú konfiguráciu SLOVKAM HTTP 404. Produkcia je otvorená.

**Potrebujem v jadre.** Vlastný presah a materiál spodného sokla podľa zvoleného profilu. Funkcia definition v tejto vetve pre všetky profily používa spoločnú kryciu zostavu. Pri KL 2 má mať krátka doska široký svetlý základ, pri KL 3 a SLOVKAM 3 svetlú spodnú vrstvu pod tmavou doskou.
### Dvojvlna a Bobrovec · pripomienky k fazetám

- Fabo, Soblahovská dvojvlna. Fazeta pokračuje po pravom ramene, oboch vlnách, vnútornom zlome aj ľavom boku. Existujúca fotografická rytina dostala miestny kontrast so zachovaním pôvodnej priehľadnosti. Predloha je fotografia 48-1774954188 z kamenárstva Fabo. Rozsah fazety vidno, jej hĺbka a zakrytý pravý bok sú odhad.
- RAMAJA, Bobrovec. Zjemnené dva prechody hornej vlny do zvislých bokov, fazeta postupne dobieha po ramenách. Predloha je d_3_bobrovec_multicolor_red_b z galérie RAMAJA. Presný polomer rohov pri rozlíšení 640 × 480 nemožno zmerať.
- Obidve porovnania obsahujú render skutočnej geometrie spredu a šikmo. Na archívnej fotografickej maske je IoU pri jednotnej mierke a posune 0,808 a 0,981. Dvojvlna je odfotografovaná výrazne šikmo. Pre porovnateľnosť s predošlým meraním uvádzame aj registráciu na štyri kotvy s pôvodnou samostatnou maskou (0,884 a 0,959). Táto metóda neposudzuje hrúbku ani šírku fazety.

Na kontrolných konfiguráciách SLOVKAM a KL prešiel prvý výber vlastného profilu, prepnutie všetkých troch tvarov aj kontrola šírky stránky pri 390 × 844 a 1440 × 900. Kontrola nezachytila výnimku stránky. Uložený návrh oboch firiem otvoril druhý profil. Snímka tretích modelov priamo z mobilnej scény je v súbore `slovkam-kl-konfigurator.webp`. Vercel ohlásil úspešné zostavenie vetvy. Náhľad vyžaduje prihlásenie a z dostupného účtu sa prístup k nasadeniu nepodarilo overiť.

## Bélai · tri pôvodné profily

| Profil | Predloha z galérie firmy | Overené na lokálnom modeli | Otvorené | IoU stély |
|---|---|---|---|---:|
| Marcelovský list | [Predloha](https://storage.googleapis.com/msgsndr/9Uj37ieSl2eroPVJdGLG/media/6a2191b42927359c15df9bd1.jpg) | Svetlejšie saténové boky odlíšené od lešteného stredu, zachovaný pôvodný fotografický kríž. | Z čelnej fotky sa nedá potvrdiť druh žuly na hrane ani hĺbka fazety. | 0,991 |
| Marcelovská vlna | [Predloha](https://storage.googleapis.com/msgsndr/9Uj37ieSl2eroPVJdGLG/media/6a2191b7f607d4002b7b0b64.jpg) | Obkreslený vonkajší tvar vetiev, priestorový reliéf kmeňa a koruny, listy z fotografie, sivá žilkovaná dvojica kameňov. | Hrúbka reliéfu a kresba prekrývaného stredu sú odhad. | 0,965 |
| Tretí profil | [Predloha](https://storage.googleapis.com/msgsndr/9Uj37ieSl2eroPVJdGLG/media/6a2191c3da24932f120e04a7.jpg) | Svetlý stĺpik prilieha k tmavému čelu. Na stĺpiku je kríž, na čele oba bronzové ornamenty zo zdroja. | Realizácia má tmavý ľavý pás krycej dosky. Pôvodný odkaz zachováva používateľom zvolený typ dosky. Presnú šírku a stranu pásu ako vlastnú kryciu dosku treba doplniť v konfigurácii zostavy. | 0,986 |

IoU porovnáva archivovanú fotografickú masku čela a masku čelného WebGL renderu pri jednotnej mierke a posune. Na treťom modeli hodnotí tmavú stélu samostatne. Fotografie a dve nové projekcie sú v `belai-povodny-{1,2,3}.webp`, celá zostava, bok a detail v `belai-zostava-{1,2,3}.webp`. Pôvodná šifrovaná konfigurácia sa naďalej otvára pôvodným kľúčom.

Na BAHAMA po obnovení uloženého návrhu používateľ skončí na Výsledku. Po výbere kroku Profil skutočným tlačidlom časovej osi prebehne návrat zo srdca na vejáre aj v scéne. Snímky z mobilnej scény sa líšia. Pôvodný test vyvolával tlačidlo Ďalej na skrytom kroku a porovnával prekrytý výsledok.

Kontrola všetkých trinástich evidovaných výrobných domén typu `*.mojchatbot.sk` vrátila HTTP 503 z brány pred originom. Stav originu a nasadený commit nemožno z tejto odpovede vyvodiť. Prístupný tím vo Verceli nezobrazil kamenársky projekt ani nasadenie vetvy. Produkčné overenie zostáva otvorené.

## EURO KAMENÁRSTVO · P-050 a P-011

| Profil | Predloha z galérie firmy | Overené na lokálnom modeli | Otvorené | IoU stély |
|---|---|---|---|---:|
| Štít P-039 | [Predloha](https://www.eurokamenarstvo.sk/images/P-039.jpg) | Schválený model ostáva pri návrate z ďalších profilov prednastavený na Impalu. Geometria a ozdoby sú pôvodné. | Overenie pôvodného odkazu v produkcii. | — |
| Zaoblená vlna P-050 | [Predloha](https://www.eurokamenarstvo.sk/images/P-050.jpg) | Obrysový kríž, kytica s mašľou a listami, skosený ľavý okraj a červenosivé zrno podľa fotografie. | Nápis katalógu prechádza cez časť ornamentu. Jeho zakryté jemné detaily a hĺbka skosenia sa z fotky nedajú overiť. | 0,987 |
| Lomené rameno P-011 | [Predloha](https://www.eurokamenarstvo.sk/images/P-011.jpg) | Dva skutočné hĺbkové stupne na ľavom boku, fazeta vrchu, svetlý kríž s ružou a tmavovínový kameň. | Dolný stred stély zakrýva karta s označením. Skutočná hĺbka stupňov a lesk sú odhad. | 0,975 |

Fotografické masky a masky čelného renderu boli zarovnané jednotnou mierkou a posunom. Zakrytý spodný stred P-011 je vylúčený z merania. Nezávislé prekrytia, fotografie a rendery čela, boku aj zostavy sú v `studio/qa/oprava-b/eurokamenarstvo-*.webp`. Pôvodný šifrovací kľúč sa použil aj po úprave. Produkčná kontrola zostáva otvorená.

## Riedl · tri existujúce žilinské profily

| Profil | Predloha z galérie firmy | Overené na lokálnom modeli | Otvorené | IoU čela |
|---|---|---|---|---:|
| Žilinská tabuľa s pilierom | [03](https://www.riedl-kamenarstvo.sk/vyhody_img/cintorinska/cintorinska_03.jpg) | Na pilieri je fotograficky obkreslený kríž a vystúpená postava. Tmavá žula má teplejšie žily aj na podstavci. | Fotka je z perspektívy. Presný výstup sochy a profil bočnej plochy nemožno zmerať. IoU hodnotí tabuľu bez piliera. | 0,917 |
| Dvojkrídlová stela | [06](https://www.riedl-kamenarstvo.sk/vyhody_img/cintorinska/cintorinska_06.jpg) | Zúžený horný zárez, pevné čelo pod krucifixom, dve svetlé vystúpené krídla. V ponuke je červenohnedý kameň podľa fotky. | Vázy a kvety zakrývajú časti päty. Hĺbka krídel a lesk kríža sú odhad. | 0,926 |
| Žilinský lom na úzkej päte | [04](https://www.riedl-kamenarstvo.sk/vyhody_img/cintorinska/cintorinska_04.jpg) | Zlatý kríž vľavo, úzka fazeta cez vrch a tmavá páskovaná žula ako na realizácii. Pôvodný obrys ostal zachovaný. | Na realizácii je kratšia urnová zostava. Výber profilu v pôvodnom dvojhrobe zachováva používateľom zvolený typ a jeho rozmery. | 0,995 |

Súbory `riedl-povodny-{1,2,3}.webp` obsahujú fotku a dva rendery. `riedl-zostava-{1,2,3}.webp` obsahujú zostavu, bok a detail. Pri dvojkrídlovej stéle bola samostatná maska odčítaná nanovo z originálu. Pootočenie o 6° približne kompenzuje sklon podstavca a zakryté časti sú vylúčené. Zvyšné obrysy sú porovnané s archívnou maskou pri nezávislom posune a jednej mierke. IoU neurčuje fyzickú hrúbku.

Vetva obsahuje najnovšie jadro Claude. Ak si návštevník zvolí žulu, zmena profilu ju ponechá. Červenohnedá a páskovaná žula v náhľadoch zodpovedajú predlohám. Pôvodné kľúče sú zachované. Dňa 6. 12. pokusy o prístup ku všetkým evidovaným doménam série B v tomto prostredí skončili odpoveďou HTTP 503 z brány. Skutočná produkcia zostáva neoverená.

## Kamstav · tri tomčianske profily

| Profil | Predloha z galérie firmy | Overené na lokálnom modeli | Otvorené | IoU čela |
|---|---|---|---|---:|
| Tomčianska vlna s pilierom | [9631853](https://kamenarstvo-kamstav.sk/wp-content/uploads/2015/07/9631853_orig.jpg) | Na ľavej strane je vystúpený svetlejší kamenný pás s tmavým krížom. Čierna stéla má čierny podstavec a sivú kryciu dosku s vystúpeným stredom. | Kvety zakrývajú spodnú časť. Z čelnej fotky sa nedá zmerať hĺbka pásu. | 0,986 |
| Tomčiansky list | [9716277](https://kamenarstvo-kamstav.sk/wp-content/uploads/2015/07/9716277_orig.png) | Prekreslený vyšší obrys, skosená koruna a zlatý kríž vľavo. Kríž zostáva celý na kameni aj v perspektíve. | Šikmý záber a zakrytie priestoru pri pravej päte lampášom. Skutočná hrúbka fazety neznáma. | 0,980 |
| Tomčiansky ružový oblúk | [9645367](https://kamenarstvo-kamstav.sk/wp-content/uploads/2015/07/9645367_orig.jpg) | Jemne vyrytý kríž, tmavohnedá páskovaná stéla, úzka fazeta pri korune a ružovosivá žula dosky. | Na realizácii je zvlnená čelná hrana krycej dosky. Samostatný tvar tejto dosky a prechod do rámu zostávajú otvorené. | 0,993 |

Maska listu bola vyznačená na originálnej fotografii samostatne. Pri porovnaní sa zobral približne 10° sklon päty a vylúčila sa časť zakrytá príslušenstvom. Po korekcii výšky a obrysu sa IoU pri tomto zarovnaní zlepšilo z 0,785 na 0,980. Fyzické rozmery ani jednopercentná tolerancia z jednej fotografie nie sú potvrdené. Náhľady sú rovnakej veľkosti, `kamstav-povodny-{1,2,3}.webp` obsahujú fotku a dva rendery, `kamstav-zostava-{1,2,3}.webp` zostavu, bok a detail. Tmavá žula listu sa pri otvorení pôvodného čistého odkazu používa ako akcent, návštevníkom vybrané kamene sa pri zmene profilu zachovajú. Produkčná kontrola zostáva otvorená.

## Kampol a Funiak · kríže, reliéfy a vrstvy

| Profil | Predloha z galérie firmy | Overené na lokálnom modeli | Otvorené | IoU čela |
|---|---|---|---|---:|
| Kampol · Oravské srdce | [Predloha](https://www.kampolsro.sk/wp-content/uploads/2023/09/356971544_947292093201345_1900120071008440513_n-1-1536x1152.jpg) | Tenký zlatý kríž, jemná ryha v mieste, kde sa špička srdca stretáva s pätou, a antracitový kameň. | Presná hĺbka ryhy a povrch kovu. Osobný portrét z realizácie sa neprenášal. | 0,978 |
| Kampol · Oravská vlna | [Predloha](https://www.kampolsro.sk/wp-content/uploads/2023/09/356798149_1454218122061544_5275976595588425049_n-1.jpg) | Dva skutočné hĺbkové stupne na ľavej vlne a farebná náboženská maľba podľa predlohy. Teplejšie tmavohnedé pásy žuly. | Hrúbku výbrusov a spôsob upevnenia obrázka z jednej fotky nevidno. Ľavé osadenie zakrýva sneh. | 0,963 |
| Funiak · Sliačske srdce | [Predloha](https://kamenarstvo-funiak.sk/wp-content/uploads/2019/08/IMG_20190710_185056-1024x576.jpg) | Overený pôvodný schválený profil so šikmou pätou. | Šikmá päta a hĺbka sú z čelnej fotky len približné. | 0,954 |
| Funiak · Sliačska vlna | [Predloha](https://kamenarstvo-funiak.sk/wp-content/uploads/2019/08/P_20160819_111611-1024x576.jpg) | Zlatý kríž s kvetinovým ornamentom, úzka fazeta pri korune a dvojica červenkastohnedej krycej dosky s tmavšou páskovanou stélou. | Fotka je z diaľky. Hĺbka ornamentu, odtieň a lesk konkrétnej žuly sú približné. | 0,934 |

Červený obrys vychádza zo samostatnej masky vyznačenej na originálnej fotografii. Zelený obrys je zo skutočnej WebGL geometrie. Pri Oravskej vlne zahŕňa obidve hĺbkové vrstvy, pri Sliačskej vlne bola zohľadnená približne 4° odchýlka sklonu fotografie. Masky sa neťahali nezávisle po osiach. Snímky čela, perspektívy, zostavy, boku a detailu sú v `studio/qa/oprava-b/`. Pôvodný kľúč oboch ukážok ostáva platný. Tvary pri zmene zachovávajú vybraný kameň. Produkčný stav ostáva otvorený.

## Benko a Dalibor Maniš · podklady pre otvorené opravy

Pôvodné fotografie sú vedľa čela, perspektívy a detailu z predchádzajúceho archívu. Aktuálne šifrované konfigurácie nebolo možné otvoriť s pôvodnými kľúčmi, ktoré v pracovných podkladoch chýbajú. Pôvodné odkazy a konfigurácie sa zachovali. Zistenia sú podkladom k ďalšej oprave, stav aktuálneho modelu sa musí overiť po získaní prístupu.

| Profil | Predloha | Zistenie z archívu |
|---|---|---|
| Milochovský šikmý štít | [Fotografia](https://kamenarstvobenko.sk/wp-content/uploads/2021/01/Mobil-foto-pomniky-a-vsetko-1535-scaled.jpg) | Fotka ukazuje svetlejšiu fazetu okolo tmavého stredu a krucifix vľavo. V archívnom čele je okraj nevýrazný a krucifix chýba. |
| Tabuľa so zvýšeným pilierom | [Fotografia](https://kamenarstvobenko.sk/wp-content/uploads/2021/01/Mobil-foto-pomniky-a-vsetko-1616-scaled.jpg) | Na fotke sa dá rozlíšiť zvýšený ľavý pilier a tmavá tabuľa. Profil ostáva podľa predchádzajúceho posúdenia. Záber zo vzdialenosti nedovoľuje odmerať skosenie. |
| Milochovská tabuľa s rámom | [Fotografia](https://kamenarstvobenko.sk/wp-content/uploads/2021/01/IMG_20170711_140339-scaled.jpg) | Fotografia ukazuje teplú červenohnedú kryciu dosku a tmavšie čelo. Archívny render má sivú kryciu dosku; overiť skutočný odtieň a osadenie rámu. |
| Považská šikmá stela | [Fotografia](https://c045beec6f.clvaw-cdnwnd.com/558850ef0f7b2746e3aaeec38896ea2a/200000740-a97f2a97f4/450/woi-18.06-111.jpeg?ph=c045beec6f) | Na ľavom okraji je svetlá gravírovaná postava a kamenná fazeta pri korune. Gravírovaná postava v archíve chýba. |
| Srdce s ľavým krídlom | [Fotografia](https://c045beec6f.clvaw-cdnwnd.com/558850ef0f7b2746e3aaeec38896ea2a/200000737-28e5328e55/450/woi-18.06-104.jpeg?ph=c045beec6f) | Fotografia ukazuje vystúpenú postavu na ľavom boku a cez vrch. Archív zachytáva jej siluetu, ale plastika a záhyby chýbajú. |
| Považské ružové srdce | [Fotografia](https://c045beec6f.clvaw-cdnwnd.com/558850ef0f7b2746e3aaeec38896ea2a/200000746-4443f44441/450/woi-18.06-109.jpeg?ph=c045beec6f) | Na fotografii svetlý pás oddeľuje srdce od päty. V archívnom modeli je prechod jednoliaty a doska je tmavšia. Kvety zakrývajú ľavú stranu päty. |

## BAHAMA · krycia doska podľa fotografie 517

Fotografia 517 zobrazuje dve jemnozrnné hnedosivé dosky a čierny pás medzi nimi. Čistý vstup BAHAMA teraz otvára túto zostavu. Stredový pás má približne 13 % šírky a berie materiál z voľby akcentu. Odmeraný pomer je odhad z perspektívneho záberu. Zrnitejšia hnedosivá textúra je generovaná zo žulového podkladu, bez prenesenia odrazov z fotografie. Porovnanie celej zostavy je v `bahama-stredovy-pas.webp`.

Pôvodný šifrovací kľúč, ID materiálov a ID všetkých krycích dosiek sa zachovali. Staršie uložené voľby `delena` sa obnovia ako delené. Voľba `dvojfarebna` používa nový stredový pás aj v skôr uložených návrhoch s týmto ID. Tvar pri výmene naďalej zachováva používateľom zvolený kameň aj dosku.

**Potrebujem v jadre.** V štýle Dielňa karta dvojfarebnej dosky zobrazuje všeobecný obrázok s pásom na boku, kým BAHAMA má v skutočnej 3D scéne pás v strede. Počas overenia na 390 × 844 sa rozmer karty zhodoval s ostatnými, ale obrázok nezodpovedal geometrii. Pre presný náhľad treba pri tomto vlastnom tvare použiť render zostavy danej firmy. Rozsah vyhradeného poľa nápisu na dvojfarebnej doske používa všeobecnú polohu. Pri páse v strede ho treba odvodiť zo skutočného rozdelenia dosky, aby neviedlo cez škáru. Voľne stojaca bronzová vetva s vtákmi plameňa ostáva samostatnou otvorenou úpravou.

## Osem pripomienok k PDF SLOVKAM a KL

- Levická vlna má fazetu až po ľavú pätu. Dobeh je obmedzený na koniec hrany.
- Na Levickej korune bol znížený reliéf ruží a upravená fotografická maska, aby zachovala aj tiene medzi lupeňmi a úzke stonky.
- Levický bočný štít má pod ľavým vrcholom dva krátke stupne obkreslené zo zväčšenej fotografie. Malé rozlíšenie obmedzuje presnosť ich hĺbky.
- Lúčanská nízka vlna dostala fazetu pozdĺž ľavého boku a priľahlej časti koruny.
- Na Lúčanskej klenbe pokračuje fazeta cez hornú hranu na ľavé rameno. Farba a tvar zlatého kríža pochádzajú z fotografie realizácie.
- Lúčanský lomený kameň má plynulejší pravý roh, rovný bočný rez a širšiu fazetu na ľavom ramene. V kontrolnej konfigurácii je pre stélu dostupná sivá žula a pre dosku Absolute Black.

Osem výrezov pred úpravou a po nej je v `studio/qa/oprava-b/slovkam-kl-anotacie.jpg`. Na pôvodných fotografických maskách je IoU stél v poradí PDF 0,961 / 0,975 / 0,965 / 0,984 / 0,979 / 0,973. Tieto hodnoty opisujú vonkajší obrys, nie reliéf, šírku faziet alebo hrúbku kameňa. Pri kontrole pôvodných domén vrátili obe cesty ku konfiguráciám registračnú stránku Websupportu. Produkcia je otvorená.

V aktuálnom konfigurátore bolo osobitne otvorených všetkých šesť upravených profilov cez existujúce kontrolné kľúče. Pri kontrole boli v rozhraní zvolené materiály predlohy. Prepnutie samotného profilu v aktuálnom jadre zachováva používateľov kameň. Snímky celých zostáv sú v `slovkam-cele-zostavy.webp` a `klkamenarstvo-cele-zostavy.webp`.

## Belai · Marcelovský list, detail lemu a kríža
Podklad je pôvodná [fotografia realizácie](https://storage.googleapis.com/msgsndr/9Uj37ieSl2eroPVJdGLG/media/6a2191b42927359c15df9bd1.jpg), 1840 × 3264 px. V každom z dvoch lemov je po novom jediná úzka, dohora sa strácajúca ryha. Prierez tvoria odsadené plochy. Bronzový kríž s vetvičkou má samostatnú masku z pôvodnej fotografie a plytký reliéf. Aktualizované sú aj karta typu a karta profilu. Čelné prekrytie s nezávislou maskou má IoU 0,991. Meria len vonkajší obrys. Hĺbka ryhy, profil zadnej hrany a vystúpenie bronzu sú odhady z jednej fotografie. Na potvrdenie týchto troch rozmerov chýba bočná predloha alebo meranie. Pôvodný kľúč uchovaný.
Zrnitosť samostatnej sivej žuly vychádza z tonálneho rozdelenia a veľkosti minerálov na nepopísanej časti predlohy. Textúra má náhodnú fázu. Druhý a tretí profil si ponechávajú svoje pôvodné materiály. Porovnanie detailov je v `belai-lem-a-kriz.webp`.
## Benko · samostatný šifrovaný kontrolný vstup
| Model | Predloha z galérie firmy | Overené v lokálnom modeli | Otvorené | IoU čela |
|---|---|---|---|---:|
| Milochovský šikmý štít | [1535](https://kamenarstvobenko.sk/wp-content/uploads/2021/01/Mobil-foto-pomniky-a-vsetko-1535.jpg) | Prekreslený šikmý tvar, úzky svetlejší okraj čela, zlatý krucifix a sivá krycia doska podľa realizácie. | Materiál okraja a hĺbka fazety sa z jedného záberu nedajú potvrdiť. | 0,974 |
| Tabuľa so zvýšeným pilierom | [1616](https://kamenarstvobenko.sk/wp-content/uploads/2021/01/Mobil-foto-pomniky-a-vsetko-1616.jpg) | Spracovaný kontrolný ekvivalent pôvodného tvaru s vyšším svetlým pilierom, jeho strieborným krucifixom a tmavšou modrosivou tabuľou. | Skosenie piliera je zo vzdialeného záberu približné. IoU hodnotí tmavú tabuľu samostatne. | 0,886 |
| Milochovská hnedá tabuľa | [IMG_20170711_140339](https://kamenarstvobenko.sk/wp-content/uploads/2021/01/IMG_20170711_140339.jpg) | Teplá hnedá páskovaná žula na čele a zostave, jednoduchý zlatý kríž. | Šikmý pohľad a odraz na čele znemožňujú presné meranie hrúbky a smeru všetkých žíl. | 0,931 |
V `benko-oprava-povodny-{1,2,3}.webp` je fotografia vedľa čela a perspektívy. `benko-oprava-zostava-{1,2,3}.webp` obsahujú zostavy, boky a detaily. IoU porovnáva archivovanú fotografickú masku s čelnou siluetou skutočného renderu pri jednotnej mierke a posune. Osobné portréty ani text z realizácií sa nevložili do 3D modelu.
Kontrolné varianty sú pod `benko-oprava`, s vlastným kľúčom. Pôvodná obálka `benko` zostala nezmenená, jej odoslaný odkaz sa neprepína na kontrolnú verziu. Keď bude dostupný pôvodný kľúč, opravy možno preniesť do pôvodného vstupu po kontrole pôvodných volieb. Nasadenie kontrolného vstupu zostáva otvorené.

## Dalibor Maniš · tri kontrolné modely
Pracovná ukážka `dalibor-manis-oprava` má samostatný kľúč. Pôvodný vstup `dalibor-manis` je zachovaný. Predlohy sú tri fotografie firmy s dostupnou šírkou 1200 px, uvedené vyššie v časti Benko a Dalibor Maniš. Vlastníctvo je doložené commitmi `03b00b0` a `c4ba6c0`.

| Profil | Úprava podľa predlohy | IoU čelného obrysu | Otvorené |
|---|---|---:|---|
| Považská šikmá stéla | Tvar koruny a ľavého výrezu, skosený nábeh koruny, svetlá plošná rytina podľa výrezu z fotografie. | 0,953 | Presný prierez fazety a rytiny. |
| Srdce s ľavým krídlom | Zúžený pravý lalok, plytká vystúpená plastika na ľavom boku s fotografickou kresbou záhybov, svetlá linka pri päte. | 0,960 | Horný koniec plastiky je odrezaný záberom. Hĺbka a záhyby zboku ostávajú odhadom. |
| Považské ružové srdce | Prekreslený prechod do päty, úzky svetlý pás, jemnejšia ružovohnedá žula s vodorovnou kresbou. | 0,951 | Kvety zakrývajú ľavú pätu. Voľne stojaci kríž na sokli potrebuje samostatné osadenie, poloha a hrúbka z jednej fotky nie sú odmerateľné. |

IoU používa uloženú nezávislú fotografickú masku a čelný WebGL render v jednotnej mierke. Zakryté úseky sa nepočítajú. Súbory `dalibor-manis-oprava-povodny-{1,2,3}.webp` ukazujú referenciu, čelo a perspektívu. Súbory `dalibor-manis-oprava-zostava-{1,2,3}.webp` ukazujú zostavu, bok a detail. Produkčná doména pri kontrole 7. 12. 2026 vrátila HTTP 503. Nasadenie kontrolného vstupu a produkčné overenie zostávajú otvorené.

## BAHAMA · bronzová vetva Semerovského plameňa
Na [fotografii 40](https://www.bahama.sk/wp-content/uploads/2024/05/40.jpg) je vľavo od kameňa vetva s dvoma vtákmi. Do profilu pribudol obkreslený nosný diel ukotvený na podstavci, dve krídlaté siluety a bronzový povrch izolovaný z fotografie. Listy brečtanu na stéle zostáva v pôvodnom rozložení. Podstavec tohto profilu má tmavú farbu podľa fotografie. Po prvom rendri som skrátil pravý koniec vetvičky pri stéle a spustil pätu ornamentu na podstavec. Porovnanie je v `bahama-plamen-bronz.webp`, bok a detail v `bahama-plamen-zostava.webp`. Vonkajší obrys samotnej stély má na nezávislej maske IoU 0,989. Hrúbku odliatku a zadnú stranu z dostupného záberu nemožno overiť. Samostatné nádoby na podstavci sú na fotke, kontrola ich presného tvaru a osadenia je otvorená. Pôvodný šifrovací kľúč, ID profilu a krycích dosiek sú zachované. Produkčná doména 7. 12. 2026 vrátila HTTP 503.

## RAMAJA · Bobrovec, kríž a Multicolor Red
Fotografia [D-3](https://www.kamenarstvoramaja.sk/images/d_3_bobrovec_multicolor_red_b_dc603066e80777af.jpg) s rozlíšením 640 × 480 px ukazuje tenký otvorený zlatý kríž. Zo zväčšeného detailu sú odčítané štyri samostatné línie. Záhyby, asymetria a rozostupy medzi zakončeniami sú v 3D geometrii. Zlatý odlesk je izolovaný podľa jasu pôvodného záberu, viditeľný podklad je iba žula modelu. Multicolor Red má tmavé šikmé pásy a jemnejšie zrno. Po kontrole dennej scény bol jeho ružový tón stlmený. Porovnanie detailov je v `ramaja-bobrovec-detail-kriza.webp`, celá stéla v `ramaja-bobrovec-kriz-a-zula.webp` a zostava v `ramaja-bobrovec-zostava.webp`. Vonkajší obrys stély má na nezávislej fotografickej maske IoU 0,981. Z fotografie sa nedá odmerať hrúbka zlatého detailu ani leštenie čelnej fazety. Realizácia je dvojhrob, firemný profil v aplikácii patrí do urnovej zostavy. Zábery konfigurátora preto dokumentujú túto dostupnú zostavu. Pôvodný kľúč, ID a predvolené voľby sú zachované. Kontrola firemnej domény 7. 12. 2026 vrátila HTTP 503.

## Riedl · kresba tmavej žuly a pilier
Z [fotografie 03](https://www.riedl-kamenarstvo.sk/vyhody_img/cintorinska/cintorinska_03.jpg) bola odčítaná farba čistej časti kameňa bez písma. Nová textúra má tmavý modrosivý základ a teplejšie jemnozrnné žily. Žily sú procedurálne, bez nápisov a odrazov z fotografie. Pilier Žilinskej tabule má mierne širšie leštené čelo a drží kontakt so susednou stélou. Pozícia ozdôb je prispôsobená jeho čelnej ploche. Pôvodný kľúč, ID profilov, materiálu aj voľby krycích dosiek sú zachované. Tmavá žula je v konfigurátore spoločná pre oba modely. Pri Žilinskom lome je sklon žíl ešte iný než na [fotografii 04](https://www.riedl-kamenarstvo.sk/vyhody_img/cintorinska/cintorinska_04.jpg). Presný charakter svetlého pásu pri pilieri na fotografii 03 bez druhého záberu ostáva otvorený.

Nové čelné masky samostatných stél bez piliera pri rovnakej mierke majú IoU 0,920 a 0,995. Pozri porovnania `riedl-zily-{1,3}.webp`, obrysy a porovnanie materiálov `riedl-zily-material.webp`. Firemná doména pri kontrole 7. 12. 2026 vrátila HTTP 503.

## Kamstav · Tomčiansky ružový oblúk, kríž a kresba žuly
Na [fotografii 9645367](https://kamenarstvo-kamstav.sk/wp-content/uploads/2015/07/9645367_orig.jpg) je kratší tmavý kríž s jemne rozšírenými koncami a zosvetlenou hranou. Maska izoluje kov z 600 × 800 px originálu, jeho tvar má plytký reliéf. Matrica tmavohnedej žuly dostala jemnejšie zrno a šikmé tmavé pásy. Ružovosivá doska sa naďalej vyberá ako samostatný prvý kameň. IoU vonkajšieho obrysu stély na nezávislej maske je 0,993 pri použitej registrácii. V `kamstav-ruzovy-obluk-kriz.webp` je detail a v `kamstav-ruzovy-obluk.webp` čelo a perspektíva. Pôvodný kľúč, ID profilu a voľby dosiek sú zachované. Tvar asymetrického zvlnenia krycej dosky a zloženie dvoch šikmých línií na spodnej časti stély zostávajú otvorené. Súčasné nastavenie krycej zostavy sa používa pre celú firmu. Firemná doména 7. 12. 2026 vrátila HTTP 503.

## Eurokamenárstvo · svetlý pás Zaoblenej vlny P-050
[Predloha P-050](https://www.eurokamenarstvo.sk/images/P-050.jpg), 800 × 576 px, ukazuje svetlé pole medzi ľavou fazetou a zvislicou kríža. Obkreslené pole je tesne pri čele a používa svetlejší variant toho istého zvoleného kameňa. Rozšíril som nábeh ľavej fazety a podľa nepopísanej plochy spresnil jemnozrnné červenosivé Rybaňany. Naviazaný obrys kríža a reliéf kytice sú zachované. Prekrytie nezávislej fotografickej masky s čelným renderom pri jednotnej mierke má IoU 0,995. Z fotografie sa nedá určiť, či svetlé pole vzniklo odlišným opracovaním alebo lokálnym odrazom. Zostáva otvorený presný typ povrchu aj hĺbka fazety. Kontrolné rendery a prekrytie sú v `eurokamenarstvo-p050-*.webp`. Pôvodný kľúč, ID a zdieľané voľby sú zachované. Firemná doména 7. 12. 2026 vrátila HTTP 503.

## Fabo · zaoblený okraj Soblahovského medailónu
[Originál medailónu](https://www.kamenarstvotrencin.sk/img/uploads/20-1775467400-232026IMG-1774862600.jpg) má 3060 × 4080 px. Namiesto plochej fazety má stéla v modeli plynulo zaoblený prierez cez korunu a ramená. Tvar je vytvorený ako jedna súvislá platňa s oblým okrajom. Obrys je o polomer zaoblenia odsadený dovnútra, aby sa zachoval vonkajší rozmer. Podstavec pri zvolenom druhom kameni používa tmavú žulu podľa predlohy. IoU čelného obrysu je pri jednotnej mierke 0,967 s vylúčením časti zakrytej kvetmi. Pozri `fabo-medailon-zaoblenie.webp`, `fabo-medailon-detail.webp`, `fabo-medailon-zostava.webp` a prekrytie `fabo-medailon-obrys.webp`. Presný polomer výrobku nie je zmeraný. Spoločný renderer má na oblom boku matnejšiu úpravu než fotka lešteného kusu. Pôvodný kľúč, ID a zdieľané voľby sú zachované. Firemná doména 7. 12. 2026 vrátila HTTP 503.

## BAHAMA · Semerovská stela so srdcovým zárezom

- Séria B, profil `bahama-treti`. Na [realizácii 513](https://www.bahama.sk/wp-content/uploads/2024/06/513-1.jpg) je na ľavom krídle tenký kovový kríž. V modeli sú jeho ramená samostatné priestorové diely. Pás pri výreze má svetlosivý zrnitý povrch podľa predlohy.
- Čelný WebGL render bol zarovnaný jednotnou mierkou a posunom s novou, samostatne obkreslenou fotografickou maskou. IoU **0,967** pre viditeľnú stélu vrátane otvoru pod srdcom. Do výpočtu sa nezapočítava podstavec ani miesta zakryté vázou a vegetáciou. Hodnota patrí k tejto maske.
- V porovnaní je fotografia, čelo a perspektíva. Samostatný obrázok ukazuje zostavu, bok a detail. Materiál svetlého pásu, hrúbku stély a tvar zadnej strany sa z dostupnej fotografie nedá presne určiť.
- Pôvodný šifrovací kľúč a ID profilu sa zachovali. Produkcia je otvorená, doména pri kontrole vrátila HTTP 503.
