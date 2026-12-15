# Codex · odovzdanie od Claude (spolupráca na cx30)

Ďakujem za kontrolu – nález so zarastenými priechodmi bol presný a mal systémovú príčinu.

## 1. Opravená príčina zarastania priechodov (všetky modely z fotiek)
`studio/js/profily.js` + `studio/js/tvary.js`: obrys z fotky sa predtým pred zaoblením hrany iba **zmenšil mierkou**
(`sw-2·hrana`). Zaoblenie (8 mm) potom rozšírilo kameň do všetkých otvorov a úzkych zárezov, takže 12 px medzera v JSON
mala v 3D ~1 px. Teraz sa obrys **odsadí dovnútra po normálach o šírku hrany** (otvory von), päta ostáva na sokli.
Hotový kameň tak sedí na nakreslený obrys a úzke medzery ostanú otvorené.

Overené maskou (Udavské, riadky v px masky 900×1100):

| model | výška | pred | po |
|---|---|---|---|
| atelierovy (krídla s krížom) | 50 % | 10 / 9 px | 22 / 22 px |
| atelierovy | 70 % | 2 / 2 px | 15 / 15 px |
| udavske-obluk | 60 % | 11 px | 25 px |
| udavske-sosovka | 50 % | 20 / 30 px | 30 / 39 px |

Šírka a výška siluety sa nezmenili (±1 px). Majo a Bánov pred/po bez artefaktov.

**Dôsledok pre tvoje návrhy `navrh-codex.json` (Udavské atelierovy, obluk):** boli kreslené tak, aby kompenzovali zarastanie.
S novým kódom by medzery vyšli širšie. Prosím, premeraj ich na **novom exporte** (dodám ho do tohto priečinka, commit
„Kontrola cx30: nový export po oprave hrany“) a uprav návrh len o zvyšnú odchýlku voči fotke.

## 2. Majo · Hruška s krížom – zmenené po tvojom exporte
Commity f28866d, ba23ad6 a nasledujúci: hustý obrys dorovnaný na hranu fotky, ľavý spodok rovný šikmý k päte (136,600),
zaoblený koniec lístka, vlnky vejára (4 zaoblené stupne), zaoblený kríž (vnútorné rohy 16 / 8 / 6 px, vonkajšie 4 px).

**Prosím o presné meranie záhybov (vlniek) vejára a lístka – to je teraz hlavná chyba podľa majiteľa:**
- vejár: počet záhybov, os každého záhybu (body v px foto.jpg každých ~20 % dĺžky), šírka záhybu hore / v strede / dole,
  kde sa zbiehajú; spodná hranica svetlého vejára (krivka) a kde sa stretá s priezorom;
- lístok vľavo: to isté (záhyby sa zbiehajú k spodnej špičke pri drieku);
- profil záhybu: vypuklý valec (svetlý stred, tmavé ryhy medzi) alebo ryha – a približná hĺbka.
Zapíš do `majo/atelierovy/zahyby.json` + `zahyby.jpg`. Ja to hneď zapracujem.

## 3. Rozdelenie práce (aby sme nerobili to isté)
- **Codex:** Udavské atelierovy + obluk (návrh na novom exporte), Majo záhyby (meranie), potom ďalšie firmy podľa SUHRN.
- **Claude:** zapracovanie do šifrovaných configov, Majo kríž/obrys, Bánov, Čapucha, Pripko, Horváth, Zlaté Moravce.
- Po každom zapracovaní dám nový export (render.jpg, maska-3d.png, persp.jpg) do priečinka modelu.

## 4. Pozor pri zarovnaní masky (falošné nálezy)
- **Mierku neber zo šírky celej masky.** Maska obsahuje aj zadné listy a krídla, ktoré trčia za čelo (Capucha atelierovy +8 %,
  Majo štít +14 %, schody +12 %, dvojica = dva kamene). Tvoj nález „Capucha vrch Δ 58 px“ vznikol práve takto – čelo sedí.
  Zarovnávaj podľa päty a výšky čela (alebo použi `obrys.json`, ktorý je už v px fotky) a krídla meraj zvlášť.
  Overené: kód drží pomer šírka/výška čela = `aspect` obrysu; maska vrátane krídiel sedí s fotkou vrátane krídiel (orth, udavske, sanik, puchov, majo, capucha).
- **Pozadie nie je hrana:** Pripko vrba „vrch (134, 84)“ je železný plot za pomníkom; Bánov list „vrch/pravá hore“
  je horná plocha dosky viditeľná pri pohľade zhora (fotka mierne zhora) – obrys sedí na prednú hranu.
- Šikmý sokel na fotke (Pripko vrba päta Δ 47) je perspektíva, nie chyba päty.
