# Nové firemné ukážky – spoločné pravidlá pre všetkých troch Codexov

Pracuj podľa `AGENTS.md`. Vetvu založ z `claude/wonderful-carson-k76v0a` (vždy aktuálny stav).
Každý Codex robí **iba svoj kraj** zo svojho súboru `codex-ukazky-A|B|C.md`, jeden PR, aspoň **5 firiem**.

## Cieľ
Pre každú firmu súkromná 3D ukážka, ktorá pôsobí, akoby ju firma dala vyrobiť sama:
jej logo, farby a písma z jej webu, jej kontakty, jej kamene a hlavne **jej vlastné modely pomníkov**.
Majiteľ musí do 10 sekúnd spoznať svoje výrobky. Radšej 5 dokonalých ako 8 priemerných.

## Výber firmy
- Skutočné slovenské kamenárstvo s webom a **fotkami vlastných pomníkov/realizácií** (bez fotiek ju vynechaj).
- Nesmie byť už v `studio/klienti/` (pozri zoznam v svojom súbore). Over aj iné vetvy `codex/*`, `studio-*`.

## Vlastné modely (najdôležitejšie)
- Z fotiek firmy vyber **2 typické stély** (to, čo robia najčastejšie alebo čím sú známi) a urob z nich
  firemné profily (`ukazka.profil` = „atelierovy“ + `ukazka.dalsieProfily`). Pomenuj ich ako firma alebo podľa
  mesta (napr. „Vištucká dvojstela“). Proporcie, hrúbka, podstavec a dvojfarebnosť (napr. čierna stéla na hnedom
  hrobe) musia sedieť s fotkou. Prilož do PR **fotka vs. náš model** pri každom profile.
- Ak sa tvar dá presne opísať obrysom, použi formát `js/obrysy.js` (pozri `zvon`, `kvapka`) – žiadne „AI“ tvary.
- Kamene: iba tie, ktoré firma naozaj ponúka (z jej webu), z katalógu `katalog/zaklad.json`.
- Spoločné tvary (Zvon, Kvapka, …) sa doplnia automaticky – nepridávaj ich.

## Čo zadávateľ nechce (opakované pripomienky – dodrž bezpodmienečne)
- **Žiadna čierna stéla na farebnom hrobe**, ak to firma na fotke výslovne nemá. Predvolene je celý pomník z jedného kameňa.
- **Žiadne tenké platne s medzerami** pri vrstvených tvaroch: vrstvy sú jeden pevný blok rezaný do stupňov.
- **Žiadne naklonené dvojstély do „V“**: dve stély stoja zvislo vedľa seba.
- **Žiadne mäkké, plastové hrany**: leštená žula má ostrú hranu so zrazením 3–5 mm.
- **Žiadne „AI“ tvary a ozdoby**, ktoré by kamenár nevyrezal. Ak si nie si istý tvarom, radšej jednoduchší a presný.
- **Proporcie podľa reality** (už sú v `katalog/zaklad.json`, v `ukazka.rozmery` ich nezmenšuj):
  telo hrobu ~30 cm nad terénom (`vyskaObruby` 0,20–0,22), krycia doska 4–5 cm (`hrubkaDosky` 0,045) s presahom 2 cm,
  nízky podstavec pod stélou 7–9 cm (`vyskaPodstavca` 0,08), stéla 80–95 cm vysoká, 8–12 cm hrubá, takmer taká široká ako hrob.
- **Vzorová fotka kvality**: porovnaj svoj render s reálnymi fotkami firmy z rovnakého uhla (od nôh hrobu, výška očí).
  Ak hrob pôsobí plochšie, menší alebo „herne“, uprav rozmery – nie farby.

## Kontrola kvality pri každom modeli (pred PR)
1. Fotka firmy vedľa nášho modelu spredu – obrys, šírka, výška a umiestnenie musia sedieť (rozdiel do 5 %).
2. Ten istý model v perspektíve aj zboku – žiadne medzery, presahy, prepady nápisu.
3. Kameň podľa fotky firmy (z katalógu; nové kryštalické textúry Tan Brown, Impala, Aurora, Viscont White, Indian Juparana).
4. Ak niečo z toho nesedí, model oprav alebo ho nedávaj.

## Technika (rovnako ako predošlé ukážky, napr. PR #17)
- `studio/klienti/<slug>/config.json` je **šifrovaný** formát `studio-aes-gcm-v1` (pozri `js/sukromna-ukazka.js`):
  náhodný 32-bajtový kľúč na firmu, IV 12 bajtov. Do repozitára **nikdy** nedávaj nešifrovaný config ani kľúč.
- Logo ako `data:image/webp;base64,…` do 40 kB, bez rozmazania. Náhľady profilov a dosiek vyrenderuj z konfigurátora.
- `ukazka.dizajn` = `"plus"`, `ukazka.navrh` = typický návrh firmy (kameň, doska, písmo, farba písma).
- Žiadne skutočné e-maily ani odoslania. Žiadne ceny, ak ich firma verejne nemá.

## Kontrola pred PR
- Každú ukážku otvor cez `index.html?k=<slug>#ukazka=<kľúč>`: 1440×900 aj 390×844, všetky kroky,
  žiadna chyba v konzole, žiadne vodorovné posúvanie, logo ostré, nápis v obryse stély.
- Bez kľúča sa ukážka nesmie otvoriť.
- Do PR: pri každej firme screenshot desktop + mobil a fotka vs. model.
- **Kľúče a odkazy** (`https://<slug>.mojchatbot.sk/#ukazka=<kľúč>`) napíš iba do záverečnej správy pre zadávateľa,
  nie do PR ani do repozitára.
- Zhrnutie: čo je hotové, čo nie a prečo.
