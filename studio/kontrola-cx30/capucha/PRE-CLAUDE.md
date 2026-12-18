# Čapucha • pokyny na skúšobný import 4–6

Pracuj s obrys-final.json v každom z troch priečinkov. Vytvor len lokálnu skúšku. Predchádzajúce import-celny.jpg a import-persp.jpg zachytávajú staršiu geometriu. Zachovaj materiály, text, kríže, existujúce odkazy a kľúče. Bez schválenia nenasadzuj.

## 5 • Dvojica s krížom

Prioritne importuj iba [túto verziu Dvojice](capucha-dvojica/obrys-final.json) do skúšobného konfigurátora. Majiteľ žiada nasadenie po predĺžení oboch vĺn po 55 % výšky zhora. Over import s pôvodnými materiálmi a kľúčmi podľa CODEX-SEF.md. Toto zadanie sa nevzťahuje na nasadenie č. 4 ani č. 6.

1. Ľavý kameň s krížom má asymetrickú korunu a šikmý bok. Zo zadne[0].body postav samostatný profil cez setStudioProfiles a pomnik v súradniciach pravého kameňa. Zachovaj rovnaký stred X, mierku, aspect a pätu y=359 px. Výška pravého čela je 279 px. Ľavý profil necentruj osobitne. Nahraď ním pôvodný zadný diel, aby sa plochy neprekrývali. Zachovaj ustup=0 a umiestnenie kríža na jeho líci.
2. Len na ľavom profile použi kontrola.lavy_kamen. Rohy majú indexy 0, 47 a posledný (od nuly). Do detaily.skosenie vlož jedinú fazetu od bodu 44 po 68 vrátane nábehov. Oba konce preveď rovnako ako body profilu. Pri výške pravého čela 1 použi sirka=0.022, hlbka=0.007 a nabeh=[0.076,0.054]. Pri inej výške tieto rozmery prenásob výškou v scéne. Skontroluj hlavne pravý horný okraj pri kríži.
3. Pravé čelo má skosenie=[]. Zachovaj priamku z (253,80) do (193,113). Dve vlnky zadne[1] a zadne[2] majú rovné, s ňou rovnobežné vrchy a pri stúpaní sa prikláňajú ku kameňu. Zachovaj ich odstupy a hrana=0.004 pri jednotkovej výške. Nevytváraj oblúk cez horné rohy.
4. Horné rohy stupňov sú (182,129) a (172,147). Horné hrany majú sklon −0,55. Obe vlnky plynulo zanikajú po 55 % výšky pravého kameňa. Od y=233,45 po pätu y=359 je bok súčasťou jediného hladkého čela. Nepridávaj tam ďalší diel, drážku ani deliacu čiaru.
5. Zachovaj rovinné líca stupňov s ustup=0.015 a 0.030 pri jednotkovej výške. Obidva ponechaj vo výške podľa obrysu. Odstráň staré zarovnávanie zadne[2] na pätu a nepoužívaj dobeh.mjs. Hĺbka je odhad.
6. Meraj viditeľný obrys po vytvorení geometrie. Skryté uzávery za čelom pokračujú dovnútra kameňa. Neskracuj ich na výšku viditeľnej hrany a neposúvaj ich k päte. Vodorovné rezy čelnej projekcie sú v px foto.jpg. V každom reze je uvedené najmenšie x každej siete.

| y | Čelo | Vnútorná vlna | Vonkajšia vlna |
|---:|---:|---:|---:|
| 195 | 190,89 | 185,89 | 181,05 |
| 219,5 | 185,50 | 183,70 | 182,20 |
| 230 | 183,24 | 182,80 | 182,45 |
| 233,45 | 182,54 | 182,54 | 182,54 |
| 237 | 181,85 | 182,31 | 182,65 |

Obe vlnky končia 13,95 px pod stredom pravého kameňa (80 + 0,55 × 279 = 233,45 px). Odchýlky od fotografie sú samostatne v kontrola.casti. Skontroluj hladký spodok aj zľava, vráť šikmý a čelný render po importe. Po schválení a teste over skutočnú doménu.

## 4 • Tri zapustené vlnky

Nahradiť staré tri linky skutočnými V-rezmi. Nepoužiť vyvýšené vložky ani trubice ryhy. V kontrola.rezy_V_xy_sirka sú trojice x, y, celková šírka v px fotky. Pre každú trojicu vypočítaj [(x − stredX) × mierka, (pätaY − y) × mierka, šírka × mierka], mierka = výška stély v scéne / výška čela v px. Na rovinné čelo po fazete pred písmom aplikuj vyrezV(T, mesh, rezy, kamen) podľa rez-v.mjs. Na steny rezov použi materiál rovnakej žuly bez zlata. Skúšobná hĺbka je 0,55 šírky. Všetky tri konce sú na y=341 px, v polovici výšky. Vyžaduj tri samostatné drážky a nulový presah. Modul je návrh pre špecifickú sieť tejto stély, nie všeobecná úprava Studia.

## 6 • Oblak

Prehyb medzi ramenami a stredom sa zmenšil z 59 na 42 px (y=73 až 115). Zachovaj vodorovnú dotyčnicu v strede. Použi zrkadlené čelo a štyri zadné diely v poradí vnútorný ľavý, vnútorný pravý, vonkajší ľavý, vonkajší pravý. Každý pár má rovnaký odstup. Os x=400 px, stred výšky y=486,5 px. Vlnky tam majú plynulo splynúť s bokom. K päte už nepokračujú. Rozšírenie 1,18× aplikuj len raz pri prevode fotky na model. Pravá strana je podľa výslovnej požiadavky majiteľa zrkadlom ľavej. V galériách pomníkov, jednohrobov a dvojhrobov na capucha-stone.sk sa nepodarilo potvrdiť druhú čelnú fotku rovnakého kusu.

Vráť pre každý model čelný a šikmý render s reálnym kameňom, detail koncov a prekrytie. Skontroluj konzolu na mobile aj desktope. Ak import ignoruje nové diely alebo nepodporuje rez a dobeh, uveď to ako otvorený problém. Neschvaľuj automaticky.
