# capucha · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Vlna so zlatými linkami

**treba opraviť** · maximum siluety 58.7 px. IoU masky **85.12 %** (obal neistoty 80.0 – 89.0 %). Maska × 0.69565 + (-49, 22), render × 1.01978 + (-195, 23).

Šikmý sokel, tri zlaté linky sú dekorácia. Tri zlaté čiary sa zbiehajú na pravom boku. Skontrolovať koniec predného krídla pod nimi. Opačný sklon päty voči vodorovnej maske je vplyv kamery.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (80, 614) ±21 | (59, 627) · Δ 24.5 | — | prekrytie alebo rez výrezu |
| Diel 1 · pravá | (107, 639) ±21 | (107, 677) · Δ 38.4 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (48, 21) ±7 | (54, 79) · Δ 58.7 | (53, 72) → (50, 47) → (48, 21) → (340, 54) → (519, 154) | preveriť projekciu |
| Diel 1 · päta | (160, 645) ±21 | (160, 677) · Δ 32.1 | — | prekrytie alebo rez výrezu |
| Sedlo | (257, 56) ±7 | (257, 109) · Δ 53.2 | — | lokálny extrém |
| Ďalší vrchol | (428, 23) ±7 | (433, 77) · Δ 54.5 | — | lokálny extrém |
| Vrchol 1 | (48, 21) ±7 | (54, 79) | — | najbližšia hrana |
| Boky 10 % · y=611 | 78 / 485 · š 407 ±14 | 52 / 474 · š 422 (Δ -26, -11) | — | každý bok ±7 |
| Boky 25 % · y=513 | 49 / 519 · š 470 ±14 | 35 / 495 · š 460 (Δ -14, -24) | — | každý bok ±7 |
| Boky 50 % · y=348 | 46 / 510 · š 464 ±14 | 51 / 511 · š 460 (Δ +5, +1) | — | každý bok ±7 |
| Boky 75 % · y=184 | 63 / 511 · š 448 ±14 | 66 / 512 · š 446 (Δ +3, +1) | — | každý bok ±7 |
| Boky 90 % · y=86 | 54 / 535 · š 481 ±14 | 55 / 481 · š 426 (Δ +1, -54) | — | každý bok ±7 |
| Vrstvy 40 % · y=414 | 39, 500, 515  [Δ 461,15] ±14 | 46, 401, 508, 515, 529  [Δ 355,107,7,14] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +6.8, +7.7, +0.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=513 | 49, 499, 520  [Δ 450,21] ±14 | 49, 392, 498, 503, 512  [Δ 343,106,5,9] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -0.9, -0.2, -7.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=578 | 65, 487, 503  [Δ 422,16] ±14 | 63, 386, 486, 490, 498  [Δ 323,100,4,8] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -2.2, -0.8, -5.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=624 | 84, 465, 477  [Δ 381,12] ±14 | 82, 382, 478, 481, 486  [Δ 300,96,3,5] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -1.4, +13.2, +1.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=657 | 263, 448, 454  [Δ 185,6] ±14 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Línia 1 | (430, 25) → (494, 395) ±14 | (409, 328) · Δ 55.3 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (463, 33) → (494, 395) ±14 | (411, 305) · Δ 54.5 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 3 | (496, 62) → (494, 395) ±14 | (520, 294) · Δ 54.0 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 4 | (498, 62) → (438, 678) ±14 | (520, 232) · Δ 36.9 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (479, 615) | 2.5 ±7 | 2.5 · Δ +0.0 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (492, 550) | 7.0 ±7 | 5.1 · Δ -1.9 | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (503, 221) | 4.0 ±7 | 9.7 · Δ +5.7 | — | kontrast, možný odlesk |
| Fazeta 1 · 28.5 % (500, 164) | 7.0 ±7 | 3.6 · Δ -3.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 28.9 % (499, 157) | 6.5 ±7 | 5.1 · Δ -1.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 29.3 % (499, 151) | 7.5 ±7 | 7.6 · Δ +0.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 29.8 % (499, 142) | 4.0 ±7 | 7.1 · Δ +3.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 37.2 % (475, 27) | 8.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 37.3 % (474, 26) | 6.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 38.1 % (462, 23) | 5.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 38.2 % (460, 23) | 8.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (269, 57) | 6.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 62.1 % (73, 26) | 4.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 62.3 % (70, 25) | 3.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 62.9 % (67, 29) | 8.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 63.1 % (68, 33) | 8.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (73, 227) | 6.5 ±7 | 5.6 · Δ -0.9 | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (57, 554) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (79, 616) | 6.0 ±7 | 7.6 · Δ +1.6 | — | kontrast, možný odlesk |

## capucha-dvojica · Dvojica s krížom

**treba opraviť** · maximum siluety 23.4 px. IoU masky **91.89 %** (obal neistoty 70.7 – 98.5 %). Maska × 0.68182 + (-17, -130), render × 0.68085 + (-16, -10).

Hmlistá snímka, pravú časť päty zakrývajú kvety. Vrch ľavého dielu sa stáča doprava. Porovnať výškový rozdiel medzi špičkou pravého dielu a ľavým vrcholom. Nevyplniť medzeru medzi doskami.

[Dva zväčšené detaily](capucha-dvojica/detaily.jpg) · [Prekrytie](capucha-dvojica/kontrola.jpg) · [Hrebeň](capucha-dvojica/hreben.jpg) · [Fotografia](capucha-dvojica/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (43, 355) ±33 | (42, 355) · Δ 1.3 | — | v tolerancii |
| Diel 1 · pravá | (497, 108) ±11 | (492, 124) · Δ 16.7 | (200, 120) → (341, 100) → (497, 108) → (505, 113) → (513, 119) | preveriť projekciu |
| Diel 1 · vrch | (258, 81) ±11 | (260, 104) · Δ 23.4 | (200, 120) → (228, 100) → (258, 81) → (386, 99) → (513, 119) | preveriť projekciu |
| Diel 1 · päta | (176, 370) ±33 | (168, 370) · Δ 8.4 | — | v tolerancii |
| Ďalší vrchol | (258, 81) ±11 | (260, 104) · Δ 23.4 | — | lokálny extrém |
| Vrchol 1 | (66, 50) ±11 | (70, 60) | — | najbližšia hrana |
| Boky 10 % · y=340 | 43 / 528 · š 485 ±22 | 42 / 532 · š 490 (Δ -1, +4) | — | každý bok ±11 |
| Boky 25 % · y=291 | 42 / 520 · š 478 ±22 | 42 / 526 · š 484 (Δ +0, +6) | — | každý bok ±11 |
| Boky 50 % · y=210 | 42 / 522 · š 480 ±22 | 42 / 522 · š 480 (Δ +0, +0) | — | každý bok ±11 |
| Boky 75 % · y=130 | 41 / 531 · š 490 ±22 | 42 / 512 · š 470 (Δ +1, -19) | — | každý bok ±11 |
| Boky 90 % · y=81 | 41 / 261 · š 220 ±22 | 45 / 145 · š 100 (Δ +4, -116) | — | každý bok ±11 |
| Vrstvy 40 % · y=243 | 42, 165, 166, 180, 182, 516  [Δ 123,1,14,2,334] ±22 | 45, 165, 184, 527  [Δ 120,19,343] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +2.5, -0.4, -0.7, +4.1, +1.9, +11.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=291 | 43, 165, 166, 181, 182, 521  [Δ 122,1,15,1,339] ±22 | 45, 165, 184, 533  [Δ 120,19,349] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +2.2, -0.2, -1.3, +3.5, +2.2, +12.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=324 | 43, 165, 167, 181, 182, 526  [Δ 122,2,14,1,344] ±22 | 45, 165, 184, 537  [Δ 120,19,353] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +1.9, -0.3, -1.9, +3.2, +2.6, +11.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=346 | 43, 165, 167, 182, 529  [Δ 122,2,15,347] ±22 | 45, 165, 185, 538  [Δ 120,20,353] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | +1.8, -0.3, -2.2, +3.2, +2.9, +9.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=362 | 43, 532  [Δ 489] ±22 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Línia 1 | (165, 83) → (165, 362) ±22 | (160, 87) · Δ 6.3 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (182, 124) → (182, 358) ±22 | (164, 124) · Δ 18.0 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (185, 338) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (184, 305) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 23.0 % (185, 159) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 24.3 % (186, 149) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (186, 143) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25.7 % (186, 138) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 27.0 % (190, 128) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (361, 98) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 71.4 % (530, 119) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 71.6 % (531, 121) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 74.1 % (534, 140) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 74.3 % (533, 142) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (533, 147) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (536, 308) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (538, 341) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |

## capucha-oblak · Štít s vrstvami

**treba opraviť** · maximum siluety 44.1 px. IoU masky **72.94 %** (obal neistoty 67.8 – 77.2 %). Maska × 1.01040 + (-57, -17), render × 1.48136 + (-269, -16). Fotka je fotená šikmo zľava. Model je zámerne rozšírený vodorovne 1.18× okolo x=400 px (náprava skrátenia). Body v tomto súbore sú prepočítané späť do px fotky. Render je preto širší než fotka – šírku nehodnoť ako chybu, porovnávaj tvar po zúžení renderu 1.18×. Na posúdenie hrán používam už prepočítanú projekciu JSON. Surové IoU po jednotnej mierke podľa výšky je len orientačné.

Výrazne šikmý sokel, dve ustupujúce vrstvy naľavo. Naľavo preveriť len rozstupy dvoch hrán pri vrchole. Spodný pravý roh hodnotiť po zohľadnení šikmej základne. Nezužovať model podľa surovej masky.

[Dva zväčšené detaily](capucha-oblak/detaily.jpg) · [Prekrytie](capucha-oblak/kontrola.jpg) · [Hrebeň](capucha-oblak/hreben.jpg) · [Fotografia](capucha-oblak/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (143, 801) ±33 | (120, 807) · Δ 23.8 | — | v tolerancii |
| Diel 1 · pravá | (597, 856) ±33 | (597, 900) · Δ 44.1 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (105, 154) ±11 | (87, 154) · Δ 17.7 | (111, 325) → (108, 240) → (105, 154) → (104, 144) → (104, 134) | preveriť projekciu |
| Diel 1 · päta | (205, 935) ±33 | (205, 900) · Δ 34.8 | — | prekrytie alebo rez výrezu |
| Sedlo | (416, 111) ±11 | (416, 113) · Δ 1.6 | — | lokálny extrém |
| Ďalší vrchol | (611, 86) ±11 | (611, 86) · Δ 0.4 | — | lokálny extrém |
| Vrchol 1 | (185, 61) ±11 | (185, 65) | — | najbližšia hrana |
| Boky 10 % · y=847 | 165 / 611 · š 446 ±22 | 143 / 642 · š 499 (Δ -22, +31) | — | každý bok ±11 |
| Boky 25 % · y=716 | 105 / 657 · š 552 ±22 | 101 / 653 · š 552 (Δ -4, -4) | — | každý bok ±11 |
| Boky 50 % · y=497 | 104 / 664 · š 560 ±22 | 104 / 667 · š 563 (Δ +0, +3) | — | každý bok ±11 |
| Boky 75 % · y=278 | 109 / 671 · š 562 ±22 | 96 / 676 · š 580 (Δ -13, +5) | — | každý bok ±11 |
| Boky 90 % · y=147 | 104 / 651 · š 547 ±22 | 87 / 668 · š 581 (Δ -17, +17) | — | každý bok ±11 |
| Vrstvy 40 % · y=584 | 97, 145, 167, 664  [Δ 48,22,497] ±22 | 100, 139, 182, 275, 302, 665  [Δ 39,43,93,27,363] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +3.6, -6.1, +15.2, +0.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=716 | 105, 147, 163, 658  [Δ 42,16,495] ±22 | 101, 140, 170, 307, 326, 654  [Δ 39,30,137,19,328] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -4.2, -7.0, +6.6, -4.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=803 | 144, 172, 178, 629  [Δ 28,6,451] ±22 | 118, 151, 176, 328, 342, 646  [Δ 33,25,152,14,304] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +6.8, +3.6, -2.8, +16.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=864 | 172, 190, 205, 557  [Δ 18,15,352] ±22 | 156, 174, 187, 342, 353, 642  [Δ 18,13,155,11,289] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | +1.8, -2.5, -17.5, +85.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=908 | 193, 202, 224, 338  [Δ 9,22,114] ±22 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Línia 1 | (187, 94) → (233, 930) ±22 | (143, 458) · Δ 50.1 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (149, 129) → (210, 935) ±22 | (210, 900) · Δ 34.5 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (643, 849) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (649, 765) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (671, 348) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 37.8 % (634, 92) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 38.8 % (618, 84) | 5.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (386, 113) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (218, 359) | 9.0 ±11 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (172, 773) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (185, 856) | 2.5 ±11 | nerozlíšené | — | kontrast, možný odlesk |
