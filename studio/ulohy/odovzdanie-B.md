# Odovzdanie od Clauda B (29. 12. 2026)

Vetva: `claude/gifted-carson-jt2srp` (obsahuje aj všetko z `claude/inspiring-meitner-8uyxkn` po 9d024c2).
Súkromná časť (fotky, siete, kľúče, kontakty, texty mailov) v repozitári NIE JE. Majiteľ ju nahrá ako ZIP súbory
`odovzdanie-B-*.zip`; rozbaľ ich všetky do jedného priečinka a ten nastav ako `STUDIO_PRACA`.

## Stav 9 prevzatých firiem
| firma | slug | modelov | stav |
|---|---|---|---|
| kz | kamenzer | 6 | hotové, skontrolované |
| no | novotna | 6 | hotové, skontrolované |
| ju | juhokamen | 6 | hotové, skontrolované |
| rd | radko | 7 | hotové, skontrolované |
| ga | galanta | 8 | hotové, skontrolované |
| za | zatkulak | 8 | hotové, skontrolované |
| ks | kso | 6 | hotové, skontrolované |
| vm | vmstone | 6 | hotové, skontrolované |
| ns | nosal | 6 | hotové, skontrolované |

„Skontrolované“ = porovnanie s fotkou, všetky modely na mobile 390, všetky kroky po návrh, celá obrazovka, bez chýb v konzole.
Neskúšané na skutočnom telefóne ani v Safari. Obrysy sa po prevzatí znova nemerali (tvary sa takmer nemenili).

## Čo treba dokončiť
1. **ns nosal**: hotové 29. 12.
2. **vm vmstone**: hotové 29. 12. (kameň a náhľady Plameňa, menu „Referencie“, detaily, dvojhrob a urnový hrob).
3. Všetkých 9 firiem prešlo 29. 12. celou cestou po návrh na počítači aj na šírke 390, bez chýb a bez vodorovného posunu.
   Vzor sa líši iba odtieňom tlačidla pod myšou. Doladené farby: ks Srdce, rd Rozštiepený kríž.
4. Prílohy a texty mailov dostal majiteľ súkromne.
5. Nasadenie, DNS a maily: iba so súhlasom majiteľa. Domény a DNS 9 firiem fungujú; nahodiť treba novšie súbory z tejto vetvy.

## Známe drobnosti
- za Stely s krížom: na jednohrobe a urnovom hrobe je na ľavej stele doplnená zlatá ruža, na fotke nie je. Rozhodne majiteľ.
- za Pás v štrku: fotka je mokrá, farba neistá. kz Plameň: platňa svetlejšia než na fotke. rd Vlna: tmavšia než na fotke.
- ga Plachta: zblízka vláknitá; urnový hrob so všetkými 9 doplnkami má lampáš cez verš. ga Kniha dvojhrob: malé mená.
- no Kríž, Stĺp, Srdce a ks Delená stela: spodok je odhad, na fotke ho nevidno celý.
- „Priečne delená“ čierna doska má škáru skoro neviditeľnú.

## Zmeny spoločného kódu (vzor: rozdiel 0)
- `app.js`, `publikuj.py`, `konfig.py`: obrázky v samostatnom šifrovanom `obrazky.json`, načítajú sa až po scéne.
- `kamen.js`: čierna leštená doska má jemné svetlo oblohy, nič sa v nej nezrkadlí (majiteľ zrkadlenie výslovne nechce).
- `pismo.js`: verš na zužujúcom sa poli je väčší; verš napísaný na dva riadky sa už neláme znova.
- `*.siet.json` → `stela.lice.datumyPod: 1` dá dátumy dvoch mien pod seba, `stela.lice.bronz: 1` tmavobronzové písmo na svetlom kameni.
- `plus.css`: popis karty vyplní celú kartu, len pri `own-shapes`.
- `kontrola.py`: 'a' používa typ hrobu z fotky; úloha má v názve firmu.
Živé je zatiaľ len f91af52 (main) / 047a26a (dvojka), nič z tohto zoznamu.

## Poučenia
- Živá ukážka je sýtejšia než porovnávací render: farbu nastavuj podľa živej, často `sytost` × 0,6 až 0,8.
- Hrubé alebo „vlasaté“ zrno opraví väčšia `mierkaZrna` a menší `kontrast`.
- Textúry iba procedurálne, nikdy nie výrez z fotky. Firma môže mať viac súborov `materialy*.json`.
