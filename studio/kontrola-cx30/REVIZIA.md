# CX30 • odovzdanie pracovných úprav

[Fotografie, pohľady a prekrytia](CX30-porovnanie.pdf) · [Merania](SUHRN-FINAL.md)

Pracuj vo svojom lokálnom importe. Nasadenie čaká na kontrolu hraníc, skutočných materiálov, uložených odkazov a schválenie renderov. Zachovaj pôvodné šifrovacie kľúče, názvy, odkazy, nápisy a osadenie na sokli. Nepouži skúšobné farby ako náhradu kameňov zákazníka.

[Dva pracovné varianty série B](seria-b/README.md) sú oddelené od CX30. Na ich skúšku stačí Studio 94ae004 bez patchu. Potvrdenie zoznamu na odoslanie chýba.

## Druhá kontrola šiestich stél

Pri Púchove musí po zostavení nasledovať krok 4. Príznak `spojita_fazeta` zapína [výpočet spoločného rohu](puchov/fazeta.mjs) len na týchto troch stélach. Nahrádza sieť čela, ponecháva vložky a osadenie. Neaplikuj ďalšiu fazetu. Bočná textúra je rozvinutá po obvode a hĺbke. Pri výške 1 prešli všetky tri siete kontrolou orientácie párov hrán bez otvorených spojov. Na čele nevyšla krátka zmena znamienka krivosti. Všetky tri majú odchýlky nad 1 px. Hrany pod kvetmi, v odleskoch a vedľa vázy treba posúdiť na origináli.

Súbory `ornament.png` slúžia iba na lokálne porovnanie. Strom s mesiacom a ruža s krížom vychádzajú z príslušných render.jpg, vŕba z import-celny.jpg a ruža na červenom kameni z foto.jpg. Polohu v pixeloch udáva kontrola.detail.rytiny[].box v poradí ľavý, horný, pravý, dolný okraj. Pred snímkou počkaj na decalsReady(). Pri ostrom importe zachovaj pôvodné rytiny klienta vrátane ich materiálov a väzieb. Nepridávaj k nim pracovné masky alebo staré polygónové náčrty. Ak originál nesedí, vráť detail vedľa fotky na posúdenie.

Na Zlatej vŕbe sa mení iba prechod ľavého výrezu. Pri Šošovke končí profil pod ľavou priečkou. Ostatné body oboch obrysov sú zachované. Tieto zmeny sú pracovné, nevydávať bez kontroly.

## Zmeny podľa firmy

| Firma | Predmet kontroly |
|---|---|
| [Majo](majo/revizia.jpg) | Prepracované boky, špičky a stupne oboch štítov. Hruška zostáva schválenou referenciou. |
| [Šaník](sanik/revizia.jpg) | Kríž pod látkou má samostatný driek a priečku v jednom diele. Skontroluj štyri záhyby cez rameno, jednu vlnu vpravo za stuhou a dobeh troch vrstiev bez zuba. |
| [Púchov](puchov/revizia.jpg) | Prvý vrch má úzku rovnomernú fazetu. Svetlý diagonálny pás je vložka. Na kvapke sú maximá na najširších bokoch, na vlne na oboch ramenách. |
| [Čapucha](capucha/revizia.jpg) | Iba ateliérový model. Odstráň tri pôvodné zlaté linky. Všetky tri V-rezy majú steny zo žuly a končia v polovici. Dvojicu a Oblak z tejto revízie vynechaj. |
| [Udavské](udavske/revizia.jpg) | Blok má miernejší dobeh pri oblúku. Kríž so šošovkou s valcovým prierezom je na osobitné posúdenie pre nejednoznačnú hlasovú pripomienku. Plamenné krídla ponechaj. |
| [ORTH](orth/revizia.jpg) | Po tri vystupujúce rebrá vľavo a pri päte. Domodelované oblé srdce s otvorom. Ľaliu ponechaj. |
| [Zlaté Moravce](zlate-moravce/revizia.jpg) | Dva hladké vrchy so širšou fazetou vpravo, na čiernej vlne aj oblý pravý bok. Svetlý pilier prechádza cez hrúbku. |
| [Prípko](pripko/revizia.jpg) | Bez širokej fazety na prvom modeli a vŕbe. Ľavý horný roh vŕby je jemne zaoblený. Svetlý oblúk pokračuje po boku. |
| [Bánov](banov/revizia.jpg) | Schválený model na strane 7 zostáva nedotknutý. [Variant krídel](banov/atelierovy/variant/porovnanie-final.jpg) na strane 31 používaj samostatne. Bočný list končí pri polovici výšky. Plameň má tri plastické stuhy bez fazety. |
| [Piešťany](piestany/revizia.jpg) | Na prvej stéle fazeta zaniká na bokoch. Dve krídla majú spoločné telo a zarovnaný dolný pás. Pri dvojkríži je fazeta najširšia vpravo. |

## Skúšobný import pre Claude

1. Vstupom je obrys-final.json iba pri vyššie zmenených modeloch. Na Bánov použi banov/atelierovy/variant/obrys-final.json. Pre ostatné modely nepouži tento prevod. Fotka variantu je v nadradenom priečinku.
2. V oddelenej kópii Studia 94ae004 pre CX30 použi [súhrnnú úpravu](revizia-studio.patch). Zahŕňa aj opravu spoja skosení z Púchova. Druhý úsek počíta polohu zo zdrojových vrcholov. Samostatnú úpravu z Púchova už nepridávaj.
3. Použi [geometriaVzor](revizia-detailov.mjs) s načítaným JSON. Výsledok obsahuje obrys pre setStudioProfiles. Skúška má výšku stély 1. Pri zmene výšky prepočítaj aj rozmery detailov v scéne. Prenes detaily z kontrola.detail vrátane valčekov, vypuklín a väzieb na hostiteľské diely. Ponechaj materiály firmy.
4. Po zostavení čerstvej stély zavolaj dokoncitDetail s Three.js, sieťou stély, výsledkom geometriaVzor, výškou, materiálom žuly, svetlým materiálom a prvou vložkou. Pri svetlom oblúku je kríž na vložke. Pri pilieri je na tmavom kameni. V Čapuchovi vyžaduj tri neprenikajúce rezy, nulový presah a súhlas plochy.
5. Prever čelo, obe strany, detail koncov a spoje na skutočných materiáloch. Skontroluj konzolu, uložený odkaz aj čistý vstup na mobile a desktope. Schválené modely porovnaj pred importom a po ňom. Vráť render a konkrétne zistenia ku každému otvorenému bodu.

## Kontrola lokálneho prevodu

Všetkých 25 pracovných verzií prešlo zostavením geometrie v prehliadači s kontrolou konečných hodnôt súradníc. Pri Čapuchovi vyšli tri rezy, presah 0 a maximálna hĺbka 0,00868 pri jednotkovej výške.

V tabuľke je počet záznamov polohy vrcholov vrátane opakovaní. IoU porovnáva siluety dvoch lokálnych renderov pred redukciou a po nej v rovnakom pohľade. Nevyjadruje zhodu s fotografiou firmy. Meranie používa rozdiel farby od pozadia po kompresii JPG. Najväčšia obojstranná vzdialenosť medzi maskami bola 1 px renderu. Pri variante Bánov zostalo ľavé krídlo bez redukcie kvôli citlivému vrcholu. Pred nasadením treba zmerať výkon aj na mobile.

| Model | Pred | Po | IoU čelo | IoU perspektíva |
|---|---:|---:|---:|---:|
|sanik/sanik-stuha|717644|175580|0.99998|0.99997|
|sanik/sanik-vrstvy|956082|168690|0.999988|0.999924|
|majo/majo-schody|756798|114510|0.999982|0.999964|
|majo/majo-stit|954630|115206|0.999907|0.999883|
|banov/atelierovy/variant|3301794|1352274|0.999977|0.999859|
|banov/banov-list|1106742|187830|0.999985|0.999971|
|capucha/atelierovy|1399287|89367|0.999965|0.999965|
|piestany/piestany-stupne|1216884|72756|0.999965|0.999959|
