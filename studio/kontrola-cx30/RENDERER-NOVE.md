# Nové možnosti rendereru pre opravy cx30

Tento súbor je pre Codex. Studio (`studio/js/tvary.js`) teraz vie veci, ktoré si pýtajú pripomienky majiteľa
z 15. 12. Všetko je spätne kompatibilné, existujúce modely sa vykreslia rovnako. Importér
(`prevezmi2.py`) ich preberá priamo z `obrys-final.json`, takže netreba nič meniť ručne.

## 1. Fazeta s plynulým profilom (`skosenie[].sirka`, `hlbka`)

Pripomienky: Púchov (kvapka, vlna, ateliérový), Zlaté Moravce (šikmá stéla, čierna vlna), Bánov (ateliérový, list),
Piešťany (ateliérový, stupne), Udavské (blok s oblúkom), Pripko (len jemné zrazenie).

`sirka` môže byť zoznam bodov. Šírka ide cez ne plynulou krivkou, ktorá neprestrelí a je plochá na koncoch.
Fazeta preto nikde nezačne ani neskončí naraz.

- `[[x_px, y_px, šírka], ...]` – bod na obryse čela (px fotky ako `od`/`do`) a šírka fazety v tom mieste.
  Toto je odporúčaný zápis: „najväčšia na najširšom mieste vľavo“ = bod na tom mieste s najväčšou šírkou.
- `[[u, šírka], ...]` – `u` = 0 pri `od`, 1 pri `do` (podiel dĺžky behu).
- Starý zápis (`0.03` alebo `[od, do]`) platí ďalej bez zmeny.

`hlbka`: ak je `sirka` profil a `hlbka` je číslo, je to hĺbka v najširšom mieste. Inde je fazeta
plytšia v pomere k šírke. Môže byť aj vlastný profil v rovnakom tvare.

`nabeh`: pri profile sa nepoužíva (profil si dobeh robí sám), pokiaľ ho výslovne nezadáte.

Fazeta, ktorá ide len kus po boku a končí v polovici, je jeden úsek `od`/`do` s bodom šírky 0 na konci.

Ak je `od` = `do`, fazeta ide okolo celého obrysu.

Príklad (Púchov, kvapka – najmenšia hore, najväčšia na najširších miestach, dole dobehne):

```json
"skosenie": [{"od": [x, y], "do": [x, y], "hlbka": 0.014,
  "sirka": [[x_pravy_spodok, y, 0], [x_pravy_najsirsi, y, 0.028], [x_vrchol, y, 0.002],
            [x_lavy_najsirsi, y, 0.028], [x_lavy_spodok, y, 0]]}]
```

Jednotky šírky a hĺbky sú rovnaké ako doteraz (metre scény, rovnako ako vo vašom `skosenie`).

## 2. Fazeta na samostatnom / zadnom kameni (`zadne[i].skosenie`)

Pripomienky: Čapucha dvojica (ľavý kameň), Bánov.

V `obrys-final.json` stačí dať `skosenie` priamo do `zadne[i]` (rovnaké polia ako hlavná fazeta, `od`/`do` sú body
obrysu toho dielu v px). Funguje aj vaše `kontrola.lavy_kamen: {zdroj: "zadne[0]", skosenie: {...}}`.

## 3. Svetlá časť cez celú hĺbku (`vlozky[i].skrz: true`)

Pripomienky: Zlaté Moravce (svetlý pilier), Pripko (svetlý oblúk) – „biela musí byť biela aj z boku“.

Diel prechádza celým kameňom od zadnej steny po čelo, má rovnako zaoblenú hranu ako stéla a jeho farba je
vidno zboku, zhora aj zozadu. `vystup` je výstup nad čelo, predvolene 0,6 mm, čiže prakticky zarovno.
Funguje len pre diel na hlavnej stéle (bez `na`).

## 4. Oblý prierez bez hrán (`vlozky[i].oble`)

Pripomienky: Udavské (kríž so šošovkou – okrúhly prierez), Orth (srdce bez ostrej hrany).

- `oble: true` – polomer sa dopočíta z dielu (polovica šírky ramena). S `vystup` približne rovnakým
  (napr. 0,02 pri 4 cm širokom ramene) je rameno ako polovica okrúhlej tyče.
- `oble: 0.008` – vlastný polomer zaoblenia v metroch (menší = plochý vrch so zaoblenými bokmi).

Obrys sa nezväčšuje: najširšie miesto je presne na nakreslenej čiare.

Overené na kríži Udavské (`oble: true`, `vystup: 0.022`): ramená sú okrúhle, konce zaoblené.

## 5. Skutočné V-rezy (`ryhy[i].rez`, v `obrys-final.json` ako `rezy`)

Pripomienky: Čapucha ateliérový („skutočné výrezy, kde sú zlaté čiary“), Bánov.

Rez sú dve úzke plôšky skosené do kameňa, jedna na svetle a druhá v tieni. Zlatý rez má kov, holý rez
je v tóne kameňa (nie biela čiara).

V `obrys-final.json`:

```json
"rezy": [{"body": [[x_px, y_px, sirka_px], ...], "farba": "zlata", "uhol": 50, "zuzenie": null}]
```

- `sirka_px` v každom bode = šírka rezu na fotke, rez sa plynulo zužuje podľa meraní.
- `farba`: `"zlata"` alebo vynechať (holý rez).
- `uhol`: sklon plôšok v stupňoch (predvolene 50).

Vaše `kontrola.rezy_V_xy_sirka` importér prevezme tiež, ako zlaté rezy.

**Pozor:** keď sú zlaté čiary rezmi, treba odstrániť rytinu s tými istými čiarami. Inak ich obrázok prekryje.
Na Čapuchovi ateliérovom to tak je: rytina zlatých čiar a 3 rezy sú na tom istom mieste.

Rez leží na rovine čela. Kde pod ním je fazeta, visel by vo vzduchu, preto ho tam treba skrátiť
(tak ako ste to už urobili).

## Čo renderer zatiaľ nevie

- Reliéf vyvýšených ornamentov (Orth stuhy) vo vyššej presnosti ako `vlozky` s `vystup` + `oble`.
  Na stuhu použite vlozky s `oble` alebo `valceky`.
- Fazetu na `vlozky`.

## Ako overiť

Skúšobný import a render robí Claude (`nasad.sh pripravit <slug>` so `SKUSKA=1`). Stav „hotové – importovať“
v `obrys-final.json` alebo zápis v HOTOVE.md stačí.
