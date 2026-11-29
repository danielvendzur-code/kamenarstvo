# Úloha pre Codex: 6 nových tvarov pomníkov (úroveň „Zvon“ a „Kvapka“)

Pracuj podľa `AGENTS.md`. Rob iba túto úlohu, na vlastnej vetve, jeden PR.

## Cieľ
Pridať do spoločnej ponuky 6 nových, pekných a uveriteľných tvarov stél. Kvalitou sa musia vyrovnať tvarom
`zvon` a `kvapka` (pozri `js/obrysy.js`): plynulé krivky, žiadne zúbky, rozumné proporcie, nápis sa zmestí.
Nekresli „AI“ tvary ani ozdobnosti navyše – kamenár by ich musel vedieť vyrezať na vodnom lúči.

## Tvary (id → názov → popis)
1. `luk` → **Lúčny oblúk**: široká stéla (pomer šírka/výška ≈ 1,35), vrch je jeden dlhý plochý oblúk,
   ktorý na ľavej strane klesne do mäkkého „ramena“ asi v 70 % výšky. Pravý roh zaoblený polomerom ≈ 8 % šírky.
2. `plamien` → **Plameň**: asymetrický, vrchol vpravo v 100 % výšky, ľavá hrana stúpa esovito z 55 %;
   pomer ≈ 1,05. Bez ostrých hrotov (najmenší polomer ≈ 3 % šírky).
3. `dvojvlna` → **Dvojitá vlna**: dve mäkké vlny na vrchu (vyššia vľavo 100 %, nižšia vpravo 86 %),
   boky zvislé, spodok rovný; pomer ≈ 1,45.
4. `list` → **List**: tvar lipového listu na šírku, špička mierne vpravo hore, ľavá strana oblá;
   pomer ≈ 1,25. Spodok vždy rovný (stéla stojí na podstavci).
5. `portal-obluk` → **Portál**: rovné boky do 75 % výšky, nad nimi polkruhový oblúk,
   po stranách dva malé odsadené schodíky (3 % šírky); pomer ≈ 0,95. Klasický, pokojný tvar.
6. `kridlo-srdce` → **Krídlo so srdcom**: ľavá polovica je mäkké krídlo (3 jemné stupne perí na hornej hrane),
   pravá polovica prechádza do polovice srdca; pomer ≈ 1,3. Perá iba ako obrys, nie vyrezávané.

## Ako (technicky)
- Formát je v `js/obrysy.js`: každý tvar má `aspect`, `layers: 0` a `points` = zoznam `[x, y, roh]`
  v normalizovanom priestore (x od −1 do 1, y od 0 = spodok po 1 = vrch), prechádzaný proti smeru hodín
  od pravého dolného rohu. `roh: 1` = ostrý roh, inak sa body spájajú spline krivkou. Pozri `zvon`.
  Body (20–40 na tvar) navrhni ručne, krivky vyhlaď. Spodok tvaru musí byť vodorovný úsek y = 0.
- Pridaj každé id do: `katalog/zaklad.json` (sekcia tvarov ako `"kala": {}`), `i18n/sk.json` (názov),
  `klienti/vzor/config.json` (zoznam tvarov) a do zoznamu `curated` v `js/app.js` hneď za `kala`.
- Náhľad do výberu: `assets/profily/<id>.webp`, 360×270 px, rovnaký štýl ako ostatné (pohľad spredu,
  sivá žula `impala`, svetlé ateliérové pozadie). Vyrob ho Playwrightom zo skutočného konfigurátora
  (`studio/index.html?k=vzor` → zvoliť tvar → pohľad „Spredu“ → orezať na hrob).
- Nemeň existujúce tvary ani súbory mimo `studio/`. Žiadne nové knižnice.

## Hotové, keď
- Všetkých 6 tvarov sa dá vybrať v `index.html?k=vzor`, v konzole nie sú chyby.
- Na každom tvare je nápis (meno, dátumy, epitaf) celý vnútri obrysu, nič nepresahuje.
- Tvar vyzerá dobre v perspektíve aj spredu, v ateliéri aj na cintoríne.
- V PR je obrázok: 6 tvarov spredu vedľa seba + desktop 1440×900 a mobil 390×844 s jedným z nich.
- Krátke zhrnutie: čo je hotové, čo nie a prečo.
