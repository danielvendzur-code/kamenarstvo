# puchov · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Červená stéla so šikmou stuhou

**treba opraviť** · maximum siluety 31.1 px. IoU masky **96.65 %** (obal neistoty 91.6 – 98.7 %). Maska × 1.24777 + (-176, -84), render × 1.82768 + (-436, -82).

Spodok orezaný, pravý bok zakrývajú kvety. Na fotke vidieť svetlý pás dobiehajúci do pravého dolného rohu. Porovnať šírku v strede a udržať úzky koniec. Spodný hrot mimo záberu nepredlžovať podľa odhadu.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (33, 230) ±8 | (14, 230) · Δ 19.0 | (21, 286) → (27, 259) → (33, 230) → (53, 211) → (90, 211) | preveriť projekciu |
| Diel 1 · pravá | (649, 1038) ±24 | (679, 1043) · Δ 30.0 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (704, 45) ±8 | (698, 21) · Δ 24.5 | (633, 58) → (668, 51) → (704, 45) → (713, 43) → (722, 41) | preveriť projekciu |
| Diel 1 · päta | (644, 1059) ±24 | (674, 1065) · Δ 31.1 | — | prekrytie alebo rez výrezu |
| Vrchol 1 | (744, 37) ±8 | (730, 41) | — | najbližšia hrana |
| Boky 10 % · y=985 | 145 / 663 · š 518 ±16 | 139 / 693 · š 554 (Δ -6, +30) | — | každý bok ±8 |
| Boky 25 % · y=827 | 100 / 708 · š 608 ±16 | 90 / 727 · š 637 (Δ -10, +19) | — | každý bok ±8 |
| Boky 50 % · y=564 | 50 / 750 · š 700 ±16 | 52 / 750 · š 698 (Δ +2, +0) | — | každý bok ±8 |
| Boky 75 % · y=300 | 18 / 754 · š 736 ±16 | 13 / 750 · š 737 (Δ -5, -4) | — | každý bok ±8 |
| Boky 90 % · y=142 | 259 / 748 · š 489 ±16 | 198 / 743 · š 545 (Δ -61, -5) | — | každý bok ±8 |
| Vrstvy 40 % · y=669 | 64, 135, 240, 737  [Δ 71,105,497] ±16 | 68, 114, 217, 747  [Δ 46,103,530] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +3.8, -21.0, -22.6, +9.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=827 | 100, 267, 334, 708  [Δ 167,67,374] ±16 | 95, 218, 313, 727  [Δ 123,95,414] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -4.9, +45.8, -21.6, +18.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=932 | 128, 376, 420, 679  [Δ 248,44,259] ±16 | 125, 311, 402, 705  [Δ 186,91,303] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -2.8, +26.0, -17.8, +26.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=1006 | 152, 467, 490, 658  [Δ 315,23,168] ±16 | 150, 400, 483, 689  [Δ 250,83,206] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -1.9, +16.1, -7.4, +30.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=1058 | 168, 541, 550, 644  [Δ 373,9,94] ±16 | 163, 480, 549, 676  [Δ 317,69,127] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -5.1, +8.8, -0.2, +32.7 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (104, 211) → (587, 1091) ±16 | (244, 719) · Δ 20.9 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (45, 528) → (587, 1091) ±16 | (231, 844) · Δ 38.4 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (677, 1057) | 14.5 ±8 | 12.8 · Δ -1.7 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (694, 982) | 3.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (750, 603) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (742, 122) | 3.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 55.3 % (729, 21) | 3.0 ±8 | 8.2 · Δ +5.2 | — | kontrast, možný odlesk |
| Fazeta 1 · 55.9 % (726, 13) | nerozlíšené | 6.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 56.2 % (721, 15) | 9.5 ±8 | 8.2 · Δ -1.3 | — | kontrast, možný odlesk |
| Fazeta 1 · 56.7 % (712, 19) | 7.0 ±8 | 11.9 · Δ +4.9 | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (376, 122) | 6.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 88.9 % (111, 154) | 4.0 ±8 | 13.7 · Δ +9.7 | — | kontrast, možný odlesk |
| Fazeta 1 · 89.8 % (102, 163) | 8.5 ±8 | 8.2 · Δ -0.3 | — | kontrast, možný odlesk |
| Fazeta 1 · 91.9 % (102, 203) | 4.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 92.7 % (95, 212) | 7.5 ±8 | 17.4 · Δ +9.9 | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (51, 212) | 10.0 ±8 | 17.4 · Δ +7.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 95.9 % (34, 212) | 14.0 ±8 | 15.5 · Δ +1.5 | — | kontrast, možný odlesk |
| Fazeta 1 · 96.4 % (25, 213) | 13.5 ±8 | 9.1 · Δ -4.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 96.7 % (25, 219) | 8.0 ±8 | 4.6 · Δ -3.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 97.2 % (24, 228) | 11.5 ±8 | 4.6 · Δ -6.9 | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (23, 263) | 16.5 ±8 | 4.6 · Δ -11.9 | — | kontrast, možný odlesk |

## puchov-plamen · Kvapka s plameňom a krížom

**treba opraviť** · maximum siluety 17.7 px. IoU masky **94.73 %** (obal neistoty 83.5 – 99.2 %). Maska × 0.72146 + (-16, -174), render × 0.72036 + (-15, -47).

Svetlá dekorácia pri kríži, sokel prekrývajú figúrky. Plameň je svetlý motív na kameni. Vpravo pri päte treba preveriť napojenie zúženia na zvislicu, vľavo pri vrchole zachovať hrot.

[Dva zväčšené detaily](puchov-plamen/detaily.jpg) · [Prekrytie](puchov-plamen/kontrola.jpg) · [Hrebeň](puchov-plamen/hreben.jpg) · [Fotografia](puchov-plamen/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (92, 304) ±9 | (79, 309) · Δ 13.7 | (126, 353) → (109, 329) → (92, 304) → (80, 284) → (67, 263) | preveriť projekciu |
| Diel 1 · pravá | (498, 100) ±9 | (508, 85) · Δ 17.7 | (456, 74) → (477, 87) → (498, 100) → (527, 117) → (547, 146) | preveriť projekciu |
| Diel 1 · vrch | (249, 41) ±9 | (253, 31) · Δ 10.8 | (240, 36) → (244, 39) → (249, 41) → (254, 42) → (260, 42) | preveriť projekciu |
| Diel 1 · päta | (492, 373) ±27 | (501, 373) · Δ 8.6 | — | v tolerancii |
| Vrchol 1 | (186, 8) ±9 | (186, 15) | — | najbližšia hrana |
| Boky 10 % · y=345 | 120 / 513 · š 393 ±18 | 106 / 503 · š 397 (Δ -14, -10) | — | každý bok ±9 |
| Boky 25 % · y=288 | 82 / 556 · š 474 ±18 | 67 / 543 · š 476 (Δ -15, -13) | — | každý bok ±9 |
| Boky 50 % · y=195 | 46 / 571 · š 525 ±18 | 46 / 570 · š 524 (Δ +0, -1) | — | každý bok ±9 |
| Boky 75 % · y=102 | 69 / 502 · š 433 ±18 | 70 / 528 · š 458 (Δ +1, +26) | — | každý bok ±9 |
| Boky 90 % · y=45 | 130 / 288 · š 158 ±18 | 122 / 306 · š 184 (Δ -8, +18) | — | každý bok ±9 |
| Vrstvy 40 % · y=232 | 49, 136, 201, 578  [Δ 87,65,377] ±18 | 39, 577  [Δ 538] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -9.9, -96.4, -161.8, -1.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=288 | 82, 139, 151, 557  [Δ 57,12,406] ±18 | 54, 557  [Δ 503] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -27.7, -84.9, -96.8, +0.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=326 | 107, 139, 528  [Δ 32,389] ±18 | 74, 527  [Δ 453] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -33.5, -65.8, -0.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=352 | 126, 508  [Δ 382] ±18 | 93, 510  [Δ 417] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -32.5, +2.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=371 | 139, 494  [Δ 355] ±18 | 110, 506  [Δ 396] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -28.8, +12.5 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (167, 52) → (139, 333) ±18 | bez samostatného obrysu | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (175, 55) → (145, 295) ±18 | bez samostatného obrysu | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (506, 377) | 15.5 ±9 | 4.3 · Δ -11.2 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (521, 334) | 3.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (549, 127) | 2.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (285, 46) | 11.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 58.7 % (188, 21) | 6.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 59.2 % (182, 20) | 7.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 60.3 % (171, 22) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 60.7 % (166, 24) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (51, 133) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (90, 348) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (121, 381) | 3.0 ±9 | 15.5 · Δ +12.5 | — | kontrast, možný odlesk |

## puchov-vlna · Vlna s ružou a krížom

**treba opraviť** · maximum siluety 20.0 px. IoU masky **96.18 %** (obal neistoty 87.9 – 99.4 %). Maska × 0.97114 + (-60, -187), render × 0.96974 + (-59, -17).

Kvety zakrývajú väčšinu päty, pravá hrúbka je v perspektíve. Na pravej strane sa vlna ku koncu vyrovnáva. Skontrolovať horný pravý roh, spodok za kvetmi bez zásahu.

[Dva zväčšené detaily](puchov-vlna/detaily.jpg) · [Prekrytie](puchov-vlna/kontrola.jpg) · [Hrebeň](puchov-vlna/hreben.jpg) · [Fotografia](puchov-vlna/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (110, 543) ±27 | (100, 545) · Δ 9.8 | — | v tolerancii |
| Diel 1 · pravá | (640, 546) ±27 | (658, 555) · Δ 20.0 | — | v tolerancii |
| Diel 1 · vrch | (738, 134) ±9 | (730, 143) · Δ 11.8 | (731, 134) → (734, 134) → (738, 134) → (738, 135) → (737, 138) | preveriť projekciu |
| Diel 1 · päta | (636, 556) ±27 | (655, 561) · Δ 19.9 | — | v tolerancii |
| Vrchol 1 | (276, 49) ±9 | (276, 51) | — | najbližšia hrana |
| Boky 10 % · y=523 | 101 / 650 · š 549 ±18 | 92 / 671 · š 579 (Δ -9, +21) | — | každý bok ±9 |
| Boky 25 % · y=444 | 71 / 680 · š 609 ±18 | 66 / 697 · š 631 (Δ -5, +17) | — | každý bok ±9 |
| Boky 50 % · y=312 | 41 / 714 · š 673 ±18 | 41 / 714 · š 673 (Δ +0, +0) | — | každý bok ±9 |
| Boky 75 % · y=181 | 32 / 732 · š 700 ±18 | 27 / 726 · š 699 (Δ -5, -6) | — | každý bok ±9 |
| Boky 90 % · y=102 | 54 / 507 · š 453 ±18 | 63 / 544 · š 481 (Δ +9, +37) | — | každý bok ±9 |
| Vrstvy 40 % · y=365 | 53, 702  [Δ 649] ±18 | 53, 716  [Δ 663] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +0.5, +14.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=444 | 72, 681  [Δ 609] ±18 | 73, 704  [Δ 631] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +1.4, +23.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=497 | 91, 663  [Δ 572] ±18 | 90, 689  [Δ 599] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -0.9, +25.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=534 | 106, 646  [Δ 540] ±18 | 102, 673  [Δ 571] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -4.0, +27.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=560 | 116, 634  [Δ 518] ±18 | 112, 663  [Δ 551] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -4.1, +28.8 | — | najbližšie x, preveriť viditeľnosť |
| Fazeta 1 · 1 % (667, 549) | 20.5 ±9 | 14.5 · Δ -6.0 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (692, 489) | 17.0 ±9 | 28.1 · Δ +11.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (734, 167) | 11.5 ±9 | 17.0 · Δ +5.5 | — | kontrast, možný odlesk |
| Fazeta 1 · 26.2 % (737, 149) | 4.5 ±9 | 4.8 · Δ +0.3 | — | kontrast, možný odlesk |
| Fazeta 1 · 26.4 % (737, 146) | 5.5 ±9 | 4.4 · Δ -1.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 27.3 % (729, 138) | nerozlíšené | 4.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 27.5 % (726, 138) | 15.0 ±9 | 6.3 · Δ -8.7 | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (370, 52) | 11.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 71.3 % (37, 113) | 17.5 ±9 | 21.3 · Δ +3.8 | — | kontrast, možný odlesk |
| Fazeta 1 · 71.8 % (30, 117) | 16.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 72.4 % (29, 126) | 10.0 ±9 | 4.4 · Δ -5.6 | — | kontrast, možný odlesk |
| Fazeta 1 · 72.9 % (29, 134) | 28.0 ±9 | 19.4 · Δ -8.6 | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (32, 168) | nerozlíšené | 28.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (87, 487) | nerozlíšené | 28.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (107, 549) | nerozlíšené | 13.1 | — | kontrast, možný odlesk |
