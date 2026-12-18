# sanik · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Oblá stéla s krížom a stuhou

**treba opraviť** · maximum siluety 32.9 px. IoU masky **89.49 %** (obal neistoty 82.5 – 93.8 %). Maska × 0.94784 + (27, -108), render × 0.94643 + (28, 59).

Rúško prekrýva napojenie kríža, spodok je orezaný. Ľavý previs látky a krátke rameno kríža treba odlíšiť od kamennej hrany. Pravý oblúk porovnať až po oddelení hornej hrúbky.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (139, 275) ±9 | (106, 275) · Δ 32.9 | (150, 339) → (150, 307) → (139, 275) → (127, 274) → (114, 273) | preveriť projekciu |
| Diel 1 · pravá | (706, 570) ±27 | (724, 588) · Δ 25.7 | — | v tolerancii |
| Diel 1 · vrch | (385, 128) ±9 | (392, 159) · Δ 32.2 | (241, 193) → (308, 159) → (385, 128) → (645, 173) → (800, 366) | preveriť projekciu |
| Diel 1 · päta | (687, 593) ±27 | (704, 610) · Δ 23.8 | — | v tolerancii |
| Sedlo | (269, 198) ±9 | (261, 224) · Δ 26.9 | — | lokálny extrém |
| Ďalší vrchol | (193, 125) ±9 | (193, 146) · Δ 21.3 | — | lokálny extrém |
| Ďalší vrchol | (385, 128) ±9 | (392, 159) · Δ 32.2 | — | lokálny extrém |
| Vrchol 1 | (168, 125) ±9 | (172, 146) | — | najbližšia hrana |
| Boky 10 % · y=568 | 144 / 707 · š 563 ±18 | 121 / 740 · š 619 (Δ -23, +33) | — | každý bok ±9 |
| Boky 25 % · y=494 | 108 / 761 · š 653 ±18 | 112 / 785 · š 673 (Δ +4, +24) | — | každý bok ±9 |
| Boky 50 % · y=370 | 145 / 799 · š 654 ±18 | 147 / 792 · š 645 (Δ +2, -7) | — | každý bok ±9 |
| Boky 75 % · y=247 | 99 / 756 · š 657 ±18 | 106 / 724 · š 618 (Δ +7, -32) | — | každý bok ±9 |
| Boky 90 % · y=173 | 167 / 645 · š 478 ±18 | 172 / 575 · š 403 (Δ +5, -70) | — | každý bok ±9 |
| Vrstvy 40 % · y=420 | 122, 254, 286, 797  [Δ 132,32,511] ±18 | 139, 242, 289, 803  [Δ 103,47,514] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +17.9, -11.7, +3.2, +6.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=494 | 108, 762  [Δ 654] ±18 | 102, 779  [Δ 677] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -6.6, +17.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=543 | 127, 727  [Δ 600] ±18 | 110, 748  [Δ 638] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -16.7, +20.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=578 | 151, 699  [Δ 548] ±18 | 133, 720  [Δ 587] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -17.9, +20.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=602 | 165, 685  [Δ 520] ±18 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Línia 1 | (130, 221) → (278, 215) ±18 | (300, 251) · Δ 18.5 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (713, 585) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (736, 559) | nerozlíšené | 19.9 | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (805, 402) | 5.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (717, 209) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (514, 133) | 15.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (341, 140) | 10.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (311, 158) | 13.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |

## sanik-stuha · Vlna s prehodenou stuhou

**treba opraviť** · maximum siluety 40.7 px. IoU masky **92.20 %** (obal neistoty 86.6 – 95.6 %). Maska × 0.96673 + (-43, -58), render × 1.25740 + (-173, 2).

Tmavá stuha na päte, odlesk môže meniť polohu predelu. Odraz na sokli končí mimo stély. Päta je pri spodnom konci krátkeho čierneho dielu. Dobehu spodnej stuhy nezahrnúť tieň pod ňou. Overiť malý schod vpravo nad srdcom.

[Dva zväčšené detaily](sanik-stuha/detaily.jpg) · [Prekrytie](sanik-stuha/kontrola.jpg) · [Hrebeň](sanik-stuha/hreben.jpg) · [Fotografia](sanik-stuha/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (126, 726) ±24 | (112, 732) · Δ 15.2 | — | v tolerancii |
| Diel 1 · pravá | (624, 666) ±8 | (644, 667) · Δ 19.8 | (637, 658) → (631, 662) → (624, 666) → (630, 677) → (635, 688) | preveriť projekciu |
| Diel 1 · vrch | (576, 113) ±8 | (576, 154) · Δ 40.7 | (48, 134) → (298, 44) → (576, 113) → (674, 130) → (738, 163) | preveriť projekciu |
| Diel 1 · päta | (592, 789) ±24 | (605, 801) · Δ 18.0 | — | v tolerancii |
| Vrchol 1 | (285, 42) ±8 | (285, 67) | — | najbližšia hrana |
| Boky 10 % · y=731 | 127 / 631 · š 504 ±16 | 111 / 639 · š 528 (Δ -16, +8) | — | každý bok ±8 |
| Boky 25 % · y=616 | 95 / 647 · š 552 ±16 | 96 / 649 · š 553 (Δ +1, +2) | — | každý bok ±8 |
| Boky 50 % · y=424 | 109 / 678 · š 569 ±16 | 104 / 669 · š 565 (Δ -5, -9) | — | každý bok ±8 |
| Boky 75 % · y=233 | 77 / 714 · š 637 ±16 | 71 / 726 · š 655 (Δ -6, +12) | — | každý bok ±8 |
| Boky 90 % · y=118 | 50 / 601 · š 551 ±16 | 90 / 453 · š 363 (Δ +40, -148) | — | každý bok ±8 |
| Vrstvy 40 % · y=501 | 111, 662  [Δ 551] ±16 | 104, 658  [Δ 554] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -6.6, -4.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=616 | 96, 647  [Δ 551] ±16 | 92, 150, 650  [Δ 58,500] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -3.7, +2.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=693 | 93, 106, 286, 638  [Δ 13,180,352] ±16 | 97, 343, 644  [Δ 246,301] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +3.8, -9.9, +56.9, +6.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=747 | 134, 245, 626  [Δ 111,381] ±16 | 114, 474, 637  [Δ 360,163] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -19.6, -131.0, +11.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=785 | 147, 448, 596  [Δ 301,148] ±16 | 130, 553, 619  [Δ 423,66] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -17.5, +104.6, +23.6 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (91, 621) → (634, 741) ±16 | (598, 810) · Δ 78.0 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (96, 689) → (585, 803) ±16 | (119, 759) · Δ 82.4 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (649, 634) | 26.0 ±8 | 18.2 · Δ -7.8 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (653, 565) | 22.0 ±8 | 35.2 · Δ +13.2 | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (727, 229) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 28.9 % (746, 165) | 36.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 29.4 % (747, 157) | 7.5 ±8 | 30.2 · Δ +22.7 | preveriť (742, 162) | kontrast, možný odlesk |
| Fazeta 1 · 29.8 % (740, 156) | 18.0 ±8 | 26.4 · Δ +8.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 30.3 % (731, 156) | 20.0 ±8 | 18.2 · Δ -1.8 | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (401, 82) | 17.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 72.1 % (39, 124) | 11.5 ±8 | 12.6 · Δ +1.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 72.5 % (33, 127) | 30.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 73.0 % (34, 134) | 21.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 73.5 % (37, 143) | 20.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (47, 167) | 21.5 ±8 | 32.7 · Δ +11.2 | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (105, 507) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (107, 576) | 8.0 ±8 | 17.0 · Δ +9.0 | — | kontrast, možný odlesk |

## sanik-vrstvy · Trojitá vlna

**treba opraviť** · maximum siluety 39.9 px. IoU masky **94.39 %** (obal neistoty 90.5 – 96.6 %). Maska × 1.00646 + (-40, -8), render × 1.47281 + (-249, -5).

Ľavé listy zanikajú pri (78, 699). Ľavé dva listy sa na fotke zbiehajú skôr, než dosiahnu spodný oblúk. Skontrolovať viditeľnú dĺžku zadného listu v perspektíve, nie jeho skrytý uzáver v JSON.

[Dva zväčšené detaily](sanik-vrstvy/detaily.jpg) · [Prekrytie](sanik-vrstvy/kontrola.jpg) · [Hrebeň](sanik-vrstvy/hreben.jpg) · [Fotografia](sanik-vrstvy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (100, 808) ±6 | (88, 808) · Δ 11.8 | (105, 816) → (102, 812) → (100, 808) → (96, 801) → (93, 795) | preveriť tvar |
| Diel 1 · pravá | (678, 881) ±6 | (690, 886) · Δ 12.8 | (711, 775) → (696, 828) → (678, 881) → (669, 905) → (660, 929) | preveriť tvar |
| Diel 1 · vrch | (664, 111) ±6 | (653, 149) · Δ 39.9 | (167, 153) → (378, 63) → (664, 111) → (714, 139) → (740, 177) | preveriť tvar |
| Diel 1 · päta | (673, 895) ±6 | (684, 900) · Δ 12.2 | (711, 775) → (693, 835) → (673, 895) → (666, 912) → (660, 929) | preveriť tvar |
| Vrchol 1 | (319, 33) ±6 | (319, 67) | — | najbližšia hrana |
| Boky 10 % · y=848 | 122 / 689 · š 567 ±12 | 113 / 703 · š 590 (Δ -9, +14) | — | každý bok ±6 |
| Boky 25 % · y=712 | 76 / 727 · š 651 ±12 | 79 / 724 · š 645 (Δ +3, -3) | — | každý bok ±6 |
| Boky 50 % · y=486 | 101 / 724 · š 623 ±12 | 100 / 720 · š 620 (Δ -1, -4) | — | každý bok ±6 |
| Boky 75 % · y=259 | 76 / 719 · š 643 ±12 | 70 / 720 · š 650 (Δ -6, +1) | — | každý bok ±6 |
| Boky 90 % · y=123 | 159 / 687 · š 528 ±12 | 211 / 531 · š 320 (Δ +52, -156) | — | každý bok ±6 |
| Vrstvy 40 % · y=576 | 88, 106, 127, 734  [Δ 18,21,607] ±12 | 86, 103, 141, 250, 729  [Δ 17,38,109,479] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -2.2, -3.3, +14.4, -4.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=712 | 77, 727  [Δ 650] ±12 | 77, 81, 250, 727  [Δ 4,169,477] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +0.5, -0.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=803 | 97, 703  [Δ 606] ±12 | 86, 87, 250, 715  [Δ 1,163,465] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -10.3, +12.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=866 | 132, 684  [Δ 552] ±12 | 116, 698  [Δ 582] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -16.5, +13.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=912 | 166, 666  [Δ 500] ±12 | 157, 677  [Δ 520] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -9.1, +11.0 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (167, 157) → (78, 699) ±12 | (129, 359) · Δ 60.7 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (116, 216) → (78, 699) ±12 | (125, 327) · Δ 21.1 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (705, 844) | 3.0 ±6 | 11.8 · Δ +8.8 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (719, 780) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (722, 448) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 42.3 % (740, 164) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 42.7 % (742, 158) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 43.1 % (736, 156) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 43.4 % (731, 154) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (628, 117) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 69.2 % (319, 44) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 69.9 % (308, 44) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 70.6 % (299, 50) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (234, 85) | 5.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 79.0 % (171, 106) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 79.6 % (165, 112) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 79.7 % (165, 113) | 6.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 80.3 % (166, 123) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (185, 366) | 9.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (183, 432) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
