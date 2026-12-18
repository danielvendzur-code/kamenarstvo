# udavske · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

**Priorita pre opravu** — pri otvore má prednosť ručný odpočet na troch presných rezoch na konci dokumentu. Všeobecná tabuľka zachytáva aj odchýlky vonkajšieho obrysu. Pri porovnaní zachovať otvory a merať po vytvorení 3D hrany.

## atelierovy · Plamenné krídla s krížom

**treba opraviť** · maximum siluety 27.2 px. IoU masky **88.39 %** (obal neistoty 77.4 – 95.7 %). Maska × 0.94635 + (-14, -216), render × 0.94635 + (-15, -61).

Tri samostatné diely, škáry po stranách kríža. Pod krížom sa štrbiny v čelnej maske zužujú viac než na fotke. Skontrolovať šírku drieku a priechodnosť oboch medzier až k päte. Spodné vonkajšie rohy na fotke sú oblúkové, v rendri hranatejšie.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (124, 475) ±6 | (112, 499) · Δ 27.2 | (160, 502) → (142, 488) → (124, 475) → (93, 451) → (75, 415) | preveriť tvar |
| Diel 1 · pravá | (372, 369) ±6 | (385, 381) · Δ 17.9 | (372, 308) → (372, 338) → (372, 369) → (372, 436) → (372, 503) | preveriť tvar |
| Diel 1 · vrch | (356, 121) ±6 | (366, 125) · Δ 11.1 | (362, 111) → (359, 116) → (356, 121) → (312, 161) → (287, 212) | preveriť tvar |
| Diel 1 · päta | (137, 485) ±6 | (137, 508) · Δ 23.2 | (160, 502) → (149, 494) → (137, 485) → (99, 456) → (75, 415) | preveriť tvar |
| Vrchol 1 | (374, 36) ±6 | (367, 37) | — | najbližšia hrana |
| Diel 2 · ľavá | (399, 191) ±6 | (387, 184) · Δ 13.8 | (306, 237) → (330, 191) → (399, 191) → (399, 146) → (399, 100) | preveriť tvar |
| Diel 2 · pravá | (516, 197) ±6 | (515, 185) · Δ 11.6 | (437, 191) → (475, 195) → (516, 197) → (521, 197) → (525, 198) | preveriť tvar |
| Diel 2 · vrch | (399, 172) ±6 | (387, 172) · Δ 12.1 | (306, 237) → (340, 191) → (399, 172) → (399, 136) → (399, 100) | preveriť tvar |
| Diel 2 · päta | (429, 499) ±6 | (436, 495) · Δ 7.9 | (430, 479) → (430, 489) → (429, 499) → (429, 500) → (429, 502) | preveriť tvar |
| Ďalší vrchol | (418, 98) ±6 | (418, 94) · Δ 4.4 | — | lokálny extrém |
| Vrchol 2 | (400, 98) ±6 | (400, 94) | — | najbližšia hrana |
| Diel 3 · ľavá | (536, 186) ±6 | (526, 203) · Δ 19.8 | (455, 303) → (527, 263) → (536, 186) → (478, 126) → (464, 47) | preveriť tvar |
| Diel 3 · pravá | (700, 474) ±6 | (719, 493) · Δ 26.9 | (749, 397) → (729, 437) → (700, 474) → (681, 488) → (661, 502) | preveriť tvar |
| Diel 3 · vrch | (474, 120) ±6 | (456, 120) · Δ 18.4 | (455, 303) → (542, 224) → (474, 120) → (462, 85) → (464, 47) | preveriť tvar |
| Diel 3 · päta | (685, 485) ±6 | (685, 508) · Δ 22.9 | (749, 397) → (723, 445) → (685, 485) → (674, 493) → (661, 502) | preveriť tvar |
| Vrchol 3 | (465, 36) ±6 | (462, 39) | — | najbližšia hrana |
| Boky 10 % · y=461 | 106 / 711 · š 605 ±12 | 81 / 742 · š 661 (Δ -25, +31) | — | každý bok ±6 |
| Boky 25 % · y=390 | 62 / 750 · š 688 ±12 | 67 / 755 · š 688 (Δ +5, +5) | — | každý bok ±6 |
| Boky 50 % · y=272 | 82 / 741 · š 659 ±12 | 92 / 731 · š 639 (Δ +10, -10) | — | každý bok ±6 |
| Boky 75 % · y=153 | 149 / 684 · š 535 ±12 | 140 / 683 · š 543 (Δ -9, -1) | — | každý bok ±6 |
| Boky 90 % · y=82 | 259 / 560 · š 301 ±12 | 286 / 538 · š 252 (Δ +27, -22) | — | každý bok ±6 |
| Vrstvy 40 % · y=319 | 65, 372, 394, 435, 453, 755  [Δ 307,22,41,18,302] ±12 | 83, 382, 399, 437, 454, 753  [Δ 299,17,38,17,299] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +17.9, +10.3, +5.1, +2.1, +0.9, -1.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=390 | 62, 372, 392, 433, 450, 750  [Δ 310,20,41,17,300] ±12 | 75, 386, 399, 437, 450, 761  [Δ 311,13,38,13,311] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +12.5, +14.4, -5.6, +4.2, -0.4, +10.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=437 | 86, 372, 390, 431, 448, 729  [Δ 286,18,41,17,281] ±12 | 80, 385, 399, 437, 451, 756  [Δ 305,14,38,14,305] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -5.6, +12.9, -5.7, +5.7, +3.0, +26.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=470 | 118, 372, 389, 430, 447, 705  [Δ 254,17,41,17,258] ±12 | 93, 383, 399, 437, 453, 743  [Δ 290,16,38,16,290] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -25.1, +11.8, -5.8, +6.7, +5.4, +37.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=494 | 150, 372, 389, 430, 446, 673  [Δ 222,17,41,16,227] ±12 | 112, 383, 399, 437, 453, 724  [Δ 271,16,38,16,271] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -37.4, +11.3, -5.5, +7.4, +6.8, +51.1 | — | najbližšie x, preveriť viditeľnosť |
| Fazeta 5/25/50/75/95 % | bez doloženého pásu | bez parametra skosenie v JSON | — | overiť na detaile |

## udavske-obluk · Blok s krížom a oblúkom

**treba opraviť** · maximum siluety 32.4 px. IoU masky **90.96 %** (obal neistoty 73.8 – 98.2 %). Maska × 0.75687 + (78, -151), render × 0.75687 + (78, -19).

Medzi krížom a doskou je úzka medzera, pravý bok vidno šikmo. Pravé rameno kríža má v zábere odstup od oblúka. Overiť, či v spodnej tretine medzera nezaniká priskoro. Dvojitú linku pozdĺž oblúka neposúvať ako vonkajší bok.

[Dva zväčšené detaily](udavske-obluk/detaily.jpg) · [Prekrytie](udavske-obluk/kontrola.jpg) · [Hrebeň](udavske-obluk/hreben.jpg) · [Fotografia](udavske-obluk/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (192, 432) ±9 | (206, 432) · Δ 13.8 | — | preveriť tvar · chýbajú isté kotvy |
| Diel 1 · pravá | (303, 426) ±9 | (303, 453) · Δ 27.2 | (296, 405) → (299, 415) → (303, 426) → (306, 435) → (309, 445) | preveriť tvar |
| Diel 1 · vrch | (216, 41) ±9 | (203, 41) · Δ 12.9 | (214, 131) → (216, 87) → (216, 41) → (216, 39) → (216, 36) | preveriť tvar |
| Diel 1 · päta | (305, 433) ±9 | (305, 453) · Δ 20.5 | (296, 405) → (300, 418) → (305, 433) → (307, 438) → (309, 445) | preveriť tvar |
| Vrchol 1 | (216, 25) ±9 | (216, 28) | — | najbližšia hrana |
| Diel 2 · ľavá | (325, 420) ±9 | (302, 397) · Δ 32.4 | (331, 444) → (328, 432) → (325, 420) → (317, 385) → (308, 349) | preveriť tvar |
| Diel 2 · pravá | (666, 427) ±9 | (679, 434) · Δ 14.7 | (678, 384) → (672, 405) → (666, 427) → (664, 436) → (661, 444) | preveriť tvar |
| Diel 2 · vrch | (598, 71) ±9 | (598, 50) · Δ 21.0 | (507, 47) → (553, 59) → (598, 71) → (621, 68) → (645, 64) | preveriť tvar |
| Diel 2 · päta | (328, 433) ±9 | (328, 453) · Δ 19.7 | (331, 444) → (330, 439) → (328, 433) → (318, 392) → (308, 349) | preveriť tvar |
| Sedlo | (598, 71) ±9 | (598, 50) · Δ 21.0 | — | lokálny extrém |
| Ďalší vrchol | (685, 58) ±9 | (685, 59) · Δ 1.5 | — | lokálny extrém |
| Vrchol 2 | (419, 33) ±9 | (420, 28) | — | najbližšia hrana |
| Boky 10 % · y=410 | 198 / 670 · š 472 ±18 | 209 / 684 · š 475 (Δ +11, +14) | — | každý bok ±9 |
| Boky 25 % · y=346 | 213 / 687 · š 474 ±18 | 215 / 690 · š 475 (Δ +2, +3) | — | každý bok ±9 |
| Boky 50 % · y=238 | 214 / 696 · š 482 ±18 | 216 / 693 · š 477 (Δ +2, -3) | — | každý bok ±9 |
| Boky 75 % · y=131 | 142 / 691 · š 549 ±18 | 142 / 691 · š 549 (Δ +0, +0) | — | každý bok ±9 |
| Boky 90 % · y=67 | 215 / 687 · š 472 ±18 | 204 / 688 · š 484 (Δ -11, +1) | — | každý bok ±9 |
| Vrstvy 40 % · y=281 | 214, 275, 302, 693  [Δ 61,27,391] ±18 | 215, 276, 297, 691  [Δ 61,21,394] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +0.5, +0.9, -5.4, -2.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=346 | 213, 279, 307, 688  [Δ 66,28,381] ±18 | 214, 282, 299, 688  [Δ 68,17,389] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +0.1, +3.2, -8.4, -0.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=389 | 204, 291, 318, 677  [Δ 87,27,359] ±18 | 210, 288, 301, 685  [Δ 78,13,384] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +5.8, -2.8, -16.4, +8.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=419 | 196, 301, 325, 668  [Δ 105,24,343] ±18 | 206, 296, 304, 681  [Δ 90,8,377] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | +10.3, +3.1, -21.3, +12.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=440 | 190, 307, 330, 663  [Δ 117,23,333] ±18 | 203, 304, 305, 675  [Δ 101,1,370] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | +13.2, -1.8, -24.6, +12.5 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (303, 104) → (301, 227) ±18 | bez samostatného obrysu | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (668, 450) | 2.5 ±9 | 5.7 · Δ +3.2 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (679, 428) | nerozlíšené | 2.6 | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (690, 305) | 5.5 ±9 | 15.9 · Δ +10.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (690, 150) | 9.5 ±9 | 3.0 · Δ -6.5 | — | kontrast, možný odlesk |
| Fazeta 1 · 63.4 % (686, 67) | 3.0 ±9 | 7.2 · Δ +4.2 | — | kontrast, možný odlesk |
| Fazeta 1 · 66.3 % (679, 56) | 12.0 ±9 | 15.5 · Δ +3.5 | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (625, 51) | 16.0 ±9 | 12.9 · Δ -3.1 | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (502, 35) | 8.5 ±9 | 12.5 · Δ +4.0 | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (477, 32) | 5.0 ±9 | 6.8 · Δ +1.8 | — | kontrast, možný odlesk |

## udavske-sosovka · Kríž so šošovkou

**treba opraviť** · maximum siluety 63.8 px. IoU masky **92.77 %** (obal neistoty 80.8 – 97.6 %). Maska × 0.84704 + (-32, -152), render × 0.91719 + (-64, -29).

Odhad dvoch úzkych priezorov pri kríži, ľavý bok tieni stĺp. Udržať oba priezory vedľa drieku. Najprv overiť výšku hornej časti kríža a konce šošovky, sklon sokla nepreberať do kríža.

[Dva zväčšené detaily](udavske-sosovka/detaily.jpg) · [Prekrytie](udavske-sosovka/kontrola.jpg) · [Hrebeň](udavske-sosovka/hreben.jpg) · [Fotografia](udavske-sosovka/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (111, 217) ±7 | (103, 203) · Δ 16.2 | (47, 238) → (79, 228) → (111, 217) → (153, 192) → (166, 150) | preveriť projekciu |
| Diel 1 · pravá | (627, 525) ±21 | (654, 525) · Δ 27.1 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (313, 37) ±7 | (296, 37) · Δ 17.3 | (302, 37) → (307, 37) → (313, 37) → (319, 37) → (325, 37) | preveriť projekciu |
| Diel 1 · päta | (625, 527) ±21 | (625, 553) · Δ 25.6 | — | prekrytie alebo rez výrezu |
| Ďalší vrchol | (311, 37) ±7 | (296, 37) · Δ 15.3 | — | lokálny extrém |
| Vrchol 1 | (297, 37) ±7 | (296, 37) | — | najbližšia hrana |
| Priezor 2 · ľavá | (280, 259) ±7 | (283, 259) · Δ 3.0 | — | v tolerancii |
| Priezor 2 · pravá | (296, 466) ±7 | (294, 420) · Δ 45.9 | (297, 426) → (297, 446) → (296, 466) → (291, 455) → (283, 415) | preveriť projekciu |
| Priezor 2 · vrch | (299, 189) ±7 | (294, 218) · Δ 29.0 | (293, 212) → (295, 201) → (299, 189) → (299, 201) → (298, 213) | preveriť projekciu |
| Priezor 2 · päta | (296, 481) ±21 | (294, 420) · Δ 60.6 | — | prekrytie alebo rez výrezu |
| Vrchol 2 | (299, 189) ±7 | (294, 218) | — | najbližšia hrana |
| Priezor 3 · pravá | (329, 473) ±21 | (334, 424) · Δ 48.8 | — | prekrytie alebo rez výrezu |
| Priezor 3 · vrch | (327, 198) ±7 | (334, 208) · Δ 12.1 | — | preveriť projekciu · chýbajú isté kotvy |
| Priezor 3 · päta | (329, 488) ±21 | (334, 424) · Δ 63.8 | — | prekrytie alebo rez výrezu |
| Vrchol 3 | (327, 198) ±7 | (334, 208) | — | najbližšia hrana |
| Boky 10 % · y=501 | 63 / 653 · š 590 ±14 | 53 / 653 · š 600 (Δ -10, +0) | — | každý bok ±7 |
| Boky 25 % · y=424 | 60 / 647 · š 587 ±14 | 59 / 648 · š 589 (Δ -1, +1) | — | každý bok ±7 |
| Boky 50 % · y=295 | 51 / 645 · š 594 ±14 | 53 / 644 · š 591 (Δ +2, -1) | — | každý bok ±7 |
| Boky 75 % · y=166 | 165 / 655 · š 490 ±14 | 152 / 657 · š 505 (Δ -13, +2) | — | každý bok ±7 |
| Boky 90 % · y=89 | 296 / 406 · š 110 ±14 | 296 / 332 · š 36 (Δ +0, -74) | — | každý bok ±7 |
| Vrstvy 40 % · y=347 | 56, 280, 296, 297, 327, 328, 357, 642  [Δ 224,16,1,30,1,29,285] ±14 | 64, 274, 300, 301, 329, 330, 363, 642  [Δ 210,26,1,28,1,33,279] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +7.8, -6.4, +3.9, +2.6, +2.3, +1.1, +5.6, +0.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=424 | 60, 285, 297, 327, 328, 344, 647  [Δ 225,12,30,1,16,303] ±14 | 64, 292, 300, 301, 329, 330, 341, 646  [Δ 228,8,1,28,1,11,305] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +3.6, +7.4, +3.2, +2.9, +2.3, +0.5, -3.1, -1.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=476 | 63, 295, 296, 298, 327, 329, 332, 651  [Δ 232,1,2,29,2,3,319] ±14 | 60, 300, 330, 650  [Δ 240,30,320] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -2.7, +4.6, +3.6, +2.3, +3.3, +1.1, -1.7, -1.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=512 | 64, 298, 327, 643  [Δ 234,29,316] ±14 | 57, 300, 330, 652  [Δ 243,30,322] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -6.8, +1.8, +3.3, +8.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=538 | 65, 299, 327, 391  [Δ 234,28,64] ±14 | 56, 300, 330, 654  [Δ 244,30,324] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -9.4, +1.5, +3.3, -60.5 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (166, 184) → (299, 548) ±14 | (166, 172) · Δ 12.3 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (327, 551) → (327, 145) ±14 | (460, 172) · Δ 13.9 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 5/25/50/75/95 % | svetlý okraj, rez neistý | bez parametra skosenie v JSON | — | overiť na detaile |


### Kontrola otvorov · atelierovy

[Detail rezov](atelierovy/rezy.jpg) · súradnice x → šírka zľava doprava. Samostatný odpočet zo zväčšeného originálu, ±4 px na hranu, ±8 px na šírku. Hodnoty z masky majú navyše neistotu registrácie.

| y | Foto | JSON | 3D maska |
|---|---|---|---|
| 340 | 373, 395, 434, 451 → 22 / 17 | 385, 398, 437, 449 → 13 / 12 | 385, 386, 436, 437 → 1 / 1 |
| 400 | 372, 393, 431, 449 → 21 / 18 | 386, 398, 437, 449 → 12 / 12 | 385, 386, 436, 437 → 1 / 1 |
| 460 | 371, 391, 429, 447 → 20 / 18 | 383, 398, 437, 451 → 15 / 14 | 383, 386, 436, 439 → 3 / 3 |


### Kontrola otvorov · udavske-obluk

[Detail rezov](udavske-obluk/rezy.jpg) · súradnice x → šírka zľava doprava. Samostatný odpočet zo zväčšeného originálu, ±4 px na hranu, ±8 px na šírku. Hodnoty z masky majú navyše neistotu registrácie.

| y | Foto | JSON | 3D maska |
|---|---|---|---|
| 270 | 269, 299 → 30 | 275, 296 → 21 | 285, 297 → 12 |
| 340 | 276, 304 → 28 | 280, 297 → 17 | 291, 298 → 7 |
| 400 | 288, 317 → 29 | 290, 301 → 11 | uzavreté → 0 |


### Kontrola otvorov · udavske-sosovka

[Detail rezov](udavske-sosovka/rezy.jpg) · súradnice x → šírka zľava doprava. Samostatný odpočet zo zväčšeného originálu, ±4 px na hranu, ±8 px na šírku. Hodnoty z masky majú navyše neistotu registrácie.

| y | Foto | JSON | 3D maska |
|---|---|---|---|
| 270 | 285, 298, 328, 344 → 13 / 16 | 274, 301, 328, 361 → 27 / 33 | 281, 294, 332, 352 → 13 / 20 |
| 340 | 277, 299, 331, 357 → 22 / 26 | 272, 301, 328, 363 → 29 / 35 | 277, 294, 332, 356 → 17 / 24 |
| 400 | 279, 301, 332, 350 → 22 / 18 | 281, 301, 328, 352 → 20 / 24 | 285, 294, 332, 345 → 9 / 13 |

Pri prvom modeli overiť vnútorné boky krídel a šírku drieku oddelene. V okolí y = 400 sú odčítané x 372, 393, 431, 449. Tieto hranice sa majú objaviť na výslednej siluete. Ak sa po vložení profilu medzera zúži, najprv odmerať prírastok hrany v 3D. Nepreniesť rozdiel do vonkajšej šírky stély. Na modeli s oblúkom zachovať priechodnosť pod ramenom. Pri šošovke sú v strede obe šírky v tolerancii, dolnú ľavú časť overiť samostatne.

## Samostatné opravy Codexu

[Krídla pred a po](atelierovy/navrh-porovnanie.jpg) · [Oblúk pred a po](udavske-obluk/navrh-porovnanie.jpg) · [Postup integrácie a rozdiely oproti pôvodným exportom](../PRE-CLAUDE.md)

Pri y = 400 px sa v lokálnom teste medzery krídel zmenili z 1 / 1 na 20 / 20 px. Pri oblúku sa otvor zväčšil z 1 na 29 px. Pôvodné podklady a merania vyššie ostali zachované.
