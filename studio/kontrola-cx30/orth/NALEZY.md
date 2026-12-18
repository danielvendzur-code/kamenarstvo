# orth · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Stéla so stuhami (P82)

**treba opraviť** · maximum siluety 55.0 px. IoU masky **96.59 %** (obal neistoty 93.1 – 98.3 %). Maska × 1.81786 + (-186, -84), render × 2.66154 + (-565, -79).

Spodný okraj je odrezaný. Lesklé reliéfy neprečítať ako otvory. Na pravom konci spodných stúh je v maske dlhší presah. Najprv oddeliť svetlú bočnicu od čierneho čela. Skontrolovať spoj posledných dvoch lalokov, bez posúvania celej päty.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (72, 330) ±9 | (62, 346) · Δ 18.8 | (132, 404) → (104, 366) → (72, 330) → (67, 325) → (62, 319) | preveriť projekciu |
| Diel 1 · pravá | (1181, 1004) ±9 | (1151, 1004) · Δ 29.7 | (1151, 826) → (1166, 914) → (1181, 1004) → (1169, 1107) → (1149, 1210) | preveriť projekciu |
| Diel 1 · vrch | (856, 106) ±9 | (850, 135) · Δ 29.6 | (290, 170) → (558, 37) → (856, 106) → (1044, 161) → (1217, 203) | preveriť projekciu |
| Diel 1 · päta | (1091, 1573) ±27 | (1091, 1628) · Δ 55.0 | — | prekrytie alebo rez výrezu |
| Vrchol 1 | (614, 33) ±9 | (614, 55) | — | najbližšia hrana |
| Boky 10 % · y=1468 | 137 / 1128 · š 991 ±18 | 140 / 1149 · š 1009 (Δ +3, +21) | — | každý bok ±9 |
| Boky 25 % · y=1228 | 82 / 1141 · š 1059 ±18 | 87 / 1137 · š 1050 (Δ +5, -4) | — | každý bok ±9 |
| Boky 50 % · y=830 | 114 / 1152 · š 1038 ±18 | 103 / 1142 · š 1039 (Δ -11, -10) | — | každý bok ±9 |
| Boky 75 % · y=431 | 136 / 1157 · š 1021 ±18 | 136 / 1169 · š 1033 (Δ +0, +12) | — | každý bok ±9 |
| Boky 90 % · y=192 | 151 / 1220 · š 1069 ±18 | 145 / 1080 · š 935 (Δ -6, -140) | — | každý bok ±9 |
| Vrstvy 40 % · y=989 | 91, 125, 172, 250, 1178  [Δ 34,47,78,928] ±18 | 89, 92, 331, 1150  [Δ 3,239,819] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +1.6, -32.6, -79.4, +80.7, -28.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=1228 | 82, 122, 164, 233, 1141  [Δ 40,42,69,908] ±18 | 81, 117, 319, 1135  [Δ 36,202,816] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -0.6, -5.6, -47.5, +86.3, -6.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=1388 | 116, 171, 190, 220, 290, 591, 923, 961, 1139  [Δ 55,19,30,70,301,332,38,178] ±18 | 110, 213, 355, 557, 1154  [Δ 103,142,202,597] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -5.9, +42.4, +23.3, -7.2, +64.6, -34.3, +230.9, +193.1, +14.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=1499 | 152, 374, 401, 937, 973, 1139  [Δ 222,27,536,36,166] ±18 | 148, 397, 412, 481, 483, 694, 1151  [Δ 249,15,69,2,211,457] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -3.6, +23.7, -4.0, +214.5, +178.0, +12.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=1579 | 190, 1086  [Δ 896] ±18 | 189, 870, 1147  [Δ 681,277] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -0.8, +61.8 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (279, 180) → (381, 1492) ±18 | (318, 1195) · Δ 92.3 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (201, 180) → (361, 1492) ±18 | (357, 517) · Δ 105.3 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 3 | (111, 221) → (336, 1496) ±18 | (97, 349) · Δ 82.2 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 4 | (94, 1275) → (1115, 1337) ±18 | (947, 1354) · Δ 40.3 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 5 | (160, 1394) → (1128, 1460) ±18 | (976, 1619) · Δ 132.5 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (1126, 1298) | nerozlíšené | 18.6 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (1137, 1216) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (1140, 804) | 9.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (1190, 291) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 54.3 % (1210, 204) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 55.2 % (1203, 194) | nerozlíšené | 6.7 | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (804, 104) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (408, 71) | nerozlíšené | 6.7 | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (341, 118) | nerozlíšené | 29.3 | — | kontrast, možný odlesk |

## orth-lalia · Stéla s ľaliou

**treba opraviť** · maximum siluety 17.8 px. IoU masky **97.76 %** (obal neistoty 92.1 – 99.7 %). Maska × 1.52632 + (-93, -304), render × 1.52407 + (-92, -36).

Ľalia prekrýva spoj a spodok je mimo výrezu. Plocha ľalie zakrýva členenie čela. Horné hroty ponechať ostré. Preveriť len pravé rameno a výšku špičky, kde odchýlka presahuje toleranciu aj pri vysokej IoU.

[Dva zväčšené detaily](orth-lalia/detaily.jpg) · [Prekrytie](orth-lalia/kontrola.jpg) · [Hrebeň](orth-lalia/hreben.jpg) · [Fotografia](orth-lalia/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (128, 213) ±9 | (138, 218) · Δ 11.6 | (118, 228) → (123, 220) → (128, 213) → (129, 210) → (132, 211) | preveriť projekciu |
| Diel 1 · pravá | (1010, 223) ±9 | (1001, 239) · Δ 17.8 | (837, 176) → (926, 191) → (1010, 223) → (1067, 276) → (1114, 337) | preveriť projekciu |
| Diel 1 · vrch | (322, 58) ±9 | (324, 73) · Δ 15.0 | (317, 66) → (319, 62) → (322, 58) → (332, 60) → (343, 61) | preveriť projekciu |
| Diel 1 · päta | (1023, 881) ±27 | (1017, 881) · Δ 5.7 | — | v tolerancii |
| Sedlo | (263, 183) ±9 | (269, 175) · Δ 9.8 | — | lokálny extrém |
| Sedlo | (380, 156) ±9 | (390, 147) · Δ 13.8 | — | lokálny extrém |
| Ďalší vrchol | (183, 116) ±9 | (190, 123) · Δ 9.3 | — | lokálny extrém |
| Ďalší vrchol | (482, 63) ±9 | (487, 74) · Δ 12.3 | — | lokálny extrém |
| Vrchol 1 | (322, 58) ±9 | (324, 73) | — | najbližšia hrana |
| Boky 10 % · y=821 | 182 / 1032 · š 850 ±18 | 185 / 1031 · š 846 (Δ +3, -1) | — | každý bok ±9 |
| Boky 25 % · y=694 | 128 / 1085 · š 957 ±18 | 127 / 1086 · š 959 (Δ -1, +1) | — | každý bok ±9 |
| Boky 50 % · y=482 | 39 / 1147 · š 1108 ±18 | 39 / 1147 · š 1108 (Δ +0, +0) | — | každý bok ±9 |
| Boky 75 % · y=270 | 90 / 1061 · š 971 ±18 | 98 / 1043 · š 945 (Δ +8, -18) | — | každý bok ±9 |
| Boky 90 % · y=143 | 178 / 646 · š 468 ±18 | 185 / 616 · š 431 (Δ +7, -30) | — | každý bok ±9 |
| Vrstvy 40 % · y=567 | 63, 271, 456, 1136  [Δ 208,185,680] ±18 | 56, 1142  [Δ 1086] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -7.4, -214.9, -400.6, +5.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=694 | 128, 269, 459, 1086  [Δ 141,190,627] ±18 | 125, 1089  [Δ 964] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -2.7, -143.3, -333.8, +3.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=779 | 171, 274, 452, 1046  [Δ 103,178,594] ±18 | 168, 1049  [Δ 881] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -2.4, -105.9, -284.0, +3.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=838 | 186, 284, 447, 1030  [Δ 98,163,583] ±18 | 186, 1029  [Δ 843] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | +0.9, -97.2, -261.0, -0.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=881 | 192, 291, 444, 1023  [Δ 99,153,579] ±18 | 192, 1021  [Δ 829] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | +0.0, -98.2, -251.5, -1.7 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (375, 156) → (442, 902) ±18 | bez samostatného obrysu | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (165, 223) → (295, 907) ±18 | bez samostatného obrysu | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 5/25/50/75/95 % | svetlý okraj, rez neistý | bez parametra skosenie v JSON | — | overiť na detaile |

## orth-srdce · Stéla so srdcom (P75)

**treba opraviť** · maximum siluety 26.8 px. IoU masky **96.28 %** (obal neistoty 90.3 – 98.8 %). Maska × 1.58848 + (-121, -338), render × 1.58626 + (-119, -59).

Pod srdcom je svetlý priezor, spodok mimo záberu. Porovnať hrot bieleho priezoru a pravý vrchol. Svetlý kosák je dekor, nie druhý otvor.

[Dva zväčšené detaily](orth-srdce/detaily.jpg) · [Prekrytie](orth-srdce/kontrola.jpg) · [Hrebeň](orth-srdce/hreben.jpg) · [Fotografia](orth-srdce/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (453, 194) ±9 | (434, 202) · Δ 20.9 | (453, 225) → (460, 215) → (453, 194) → (430, 147) → (398, 103) | preveriť projekciu |
| Diel 1 · pravá | (1127, 193) ±9 | (1112, 208) · Δ 21.0 | (862, 63) → (1009, 101) → (1127, 193) → (1160, 262) → (1177, 337) | preveriť projekciu |
| Diel 1 · vrch | (1033, 109) ±9 | (1019, 132) · Δ 26.8 | (862, 63) → (948, 82) → (1033, 109) → (1132, 205) → (1177, 337) | preveriť projekciu |
| Diel 1 · päta | (1031, 880) ±27 | (1027, 880) · Δ 3.9 | — | v tolerancii |
| Sedlo | (322, 242) ±9 | (322, 227) · Δ 14.9 | — | lokálny extrém |
| Ďalší vrchol | (182, 109) ±9 | (186, 122) · Δ 13.6 | — | lokálny extrém |
| Vrchol 1 | (481, 32) ±9 | (481, 40) | — | najbližšia hrana |
| Priezor 2 · ľavá | (262, 480) ±9 | (280, 497) · Δ 24.7 | — | preveriť projekciu · chýbajú isté kotvy |
| Priezor 2 · pravá | (262, 480) ±9 | (280, 497) · Δ 24.7 | — | preveriť projekciu · chýbajú isté kotvy |
| Priezor 2 · vrch | (401, 470) ±9 | (418, 488) · Δ 24.3 | (336, 519) → (368, 495) → (401, 470) → (421, 455) → (437, 459) | preveriť projekciu |
| Priezor 2 · päta | (331, 577) ±27 | (343, 553) · Δ 26.7 | — | v tolerancii |
| Vrchol 2 | (432, 448) ±9 | (441, 466) | — | najbližšia hrana |
| Boky 10 % · y=834 | 178 / 1029 · š 851 ±18 | 176 / 1027 · š 851 (Δ -2, -2) | — | každý bok ±9 |
| Boky 25 % · y=700 | 138 / 1061 · š 923 ±18 | 130 / 1068 · š 938 (Δ -8, +7) | — | každý bok ±9 |
| Boky 50 % · y=478 | 28 / 1158 · š 1130 ±18 | 28 / 1162 · š 1134 (Δ +0, +4) | — | každý bok ±9 |
| Boky 75 % · y=255 | 32 / 1156 · š 1124 ±18 | 36 / 1141 · š 1105 (Δ +4, -15) | — | každý bok ±9 |
| Boky 90 % · y=121 | 150 / 1049 · š 899 ±18 | 198 / 998 · š 800 (Δ +48, -51) | — | každý bok ±9 |
| Vrstvy 40 % · y=567 | 62, 214, 256, 321, 347, 1123  [Δ 152,42,65,26,776] ±18 | 62, 1135  [Δ 1073] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -0.6, -152.7, -194.6, -259.2, -284.8, +12.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=700 | 138, 298, 333, 1062  [Δ 160,35,729] ±18 | 133, 1073  [Δ 940] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -5.2, -165.4, -200.6, +10.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=789 | 168, 366, 400, 1036  [Δ 198,34,636] ±18 | 167, 1041  [Δ 874] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -0.9, -198.9, -233.1, +4.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=852 | 180, 428, 447, 1030  [Δ 248,19,583] ±18 | 179, 1031  [Δ 852] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -0.8, -249.3, -267.5, +1.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=896 | 183, 472, 480, 1032  [Δ 289,8,552] ±18 | 183, 1034  [Δ 851] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -0.6, -289.7, -296.7, +2.2 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (186, 113) → (500, 924) ±18 | (342, 564) · Δ 392.9 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (222, 218) → (500, 924) ±18 | (342, 564) · Δ 392.9 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (1031, 868) | nerozlíšené | 13.5 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (1036, 810) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (1148, 536) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (1112, 186) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (776, 46) | 28.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (481, 28) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (424, 41) | 4.5 ±9 | 23.8 · Δ +19.3 | preveriť (426, 45) | kontrast, možný odlesk |
