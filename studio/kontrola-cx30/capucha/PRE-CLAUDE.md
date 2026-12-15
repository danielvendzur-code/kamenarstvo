# Čapucha • pokyny na skúšobný import 4–6

Pracuj s obrys-final.json v každom z troch priečinkov. Vytvor len lokálnu skúšku. Predchádzajúce import-celny.jpg a import-persp.jpg zachytávajú staršiu geometriu. Zachovaj materiály, text, kríže, existujúce odkazy a kľúče. Bez schválenia nenasadzuj.

## 5 • Dvojica s krížom

1. Ľavý kameň je pôvodný zadne[0] z e889aa6. Nechaj samostatny, ustup 0 a pôvodný kríž. Nič na ňom nezostruj ani nepridávaj fazetu.
2. Na väčšej pravej doske zachovaj ostrý vrchol, mierne zníženú pravú korunu a vypuklejšie pravé brucho. Na jej ľavom boku sú dve oblé vlnky. Importuj aj nové zadne[1] a zadne[2] v tomto poradí. Sú súčasťou väčšej dosky, nesmú sa viazať na kríž. Ich horné začiatky sú odstupňované. V spodnej časti sa šírka plynulo stráca do profilu boku, bez zárezu či vodorovnej police.
3. Súčasne zmenši odstup ich líca od čela. Pre každý nový diel raz po jeho vytvorení použi funkciu dobehVlny z dobeh.mjs s argumentmi mesh, j, h, 359, 279, ustup. Tu j je 0 alebo 1 pre zadne[1+j], h je výška stély v scéne. Výšky v px ber z päty a najvyššieho bodu čela. Od y=159 po 280 a 269 px používaj krivku 6t⁵ − 15t⁴ + 10t³ s nulovou prvou a druhou deriváciou na koncoch. Zadná stena sa nehýbe. Lícna plocha ostane aspoň 0,0003 jednotky za čelom. Over rez aj šikmý detail dobehu.
4. Pridanie funkcie do produkčného enginu vyžaduje samostatné zapracovanie. Samotné načítanie JSON zmení šírku, odstup ostane konštantný.

## 4 • Tri zapustené vlnky

Nahradiť staré tri linky skutočnými V-rezmi. Nepoužiť vyvýšené vložky ani trubice ryhy. V kontrola.rezy_V_xy_sirka sú trojice x, y, celková šírka v px fotky. Pre každú trojicu vypočítaj [(x − stredX) × mierka, (pätaY − y) × mierka, šírka × mierka], mierka = výška stély v scéne / výška čela v px. Na rovinné čelo po fazete pred písmom aplikuj vyrezV(T, mesh, rezy, kov) podľa rez-v.mjs. Zlato patrí iba na steny zárezu. Skúšobná hĺbka je 0,38 šírky. Vyžaduj tri samostatné drážky a nulový presah. Modul je návrh pre špecifickú sieť tejto stély, nie všeobecná úprava Studia.

## 6 • Oblak

Použi hotové zrkadlené čelo a štyri zadné diely v poradí vnútorný ľavý, vnútorný pravý, vonkajší ľavý, vonkajší pravý. Každý pár má rovnaký odstup. Os x=400 px, stred výšky y=486,5 px. Vlnky tam majú plynulo splynúť s bokom. K päte už nepokračujú. Rozšírenie 1,18× aplikuj len raz pri prevode fotky na model. Pravá strana je podľa výslovnej požiadavky majiteľa zrkadlom ľavej. V galériách pomníkov, jednohrobov a dvojhrobov na capucha-stone.sk sa nepodarilo potvrdiť druhú čelnú fotku rovnakého kusu.

Vráť pre každý model čelný a šikmý render s reálnym kameňom, detail koncov a prekrytie. Skontroluj konzolu na mobile aj desktope. Ak import ignoruje nové diely alebo nepodporuje rez a dobeh, uveď to ako otvorený problém. Neschvaľuj automaticky.
