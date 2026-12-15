# majo · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

**Pozor na verziu.** Zmena f28866d upravila prvý profil po vytvorení kontrolného balíka. Pri prvom modeli nepoužiť tieto body naslepo. Potrebný je nový výstup z konfigurátora.

## atelierovy · Hruška s krížom a lístkom

**treba opraviť** · maximum siluety 36.5 px. IoU masky **88.58 %** (obal neistoty 80.0 – 94.8 %). Maska × 0.84658 + (-8, -94), render × 0.91556 + (-40, 29).

Okolie kríža splýva s pozadím, úzky priezor neistý. Najprv preveriť otvor pod pravým ramenom a voľný priestor vľavo od drieku. Svetlý záhyb cez kríž nie je hrana otvoru.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (146, 267) ±8 | (175, 267) · Δ 29.2 | (142, 296) → (144, 281) → (146, 267) → (148, 249) → (151, 230) | preveriť projekciu |
| Diel 1 · pravá | (630, 153) ±8 | (620, 163) · Δ 14.3 | (276, 87) → (459, 73) → (630, 153) → (637, 165) → (644, 179) | preveriť projekciu |
| Diel 1 · vrch | (160, 52) ±8 | (165, 77) · Δ 25.0 | (160, 71) → (160, 62) → (160, 52) → (194, 52) → (213, 69) | preveriť projekciu |
| Diel 1 · päta | (134, 584) ±24 | (110, 591) · Δ 25.4 | — | prekrytie alebo rez výrezu |
| Sedlo | (287, 142) ±8 | (281, 143) · Δ 6.0 | — | lokálny extrém |
| Ďalší vrchol | (186, 52) ±8 | (186, 77) · Δ 24.5 | — | lokálny extrém |
| Ďalší vrchol | (385, 63) ±8 | (376, 78) · Δ 17.8 | — | lokálny extrém |
| Vrchol 1 | (160, 52) ±8 | (165, 77) | — | najbližšia hrana |
| Priezor 2 · pravá | (213, 250) ±8 | (229, 250) · Δ 15.6 | — | preveriť projekciu · chýbajú isté kotvy |
| Priezor 2 · vrch | (212, 205) ±8 | (230, 237) · Δ 36.5 | — | preveriť projekciu · chýbajú isté kotvy |
| Priezor 2 · päta | (217, 440) ±24 | (229, 440) · Δ 11.8 | — | v tolerancii |
| Vrchol 2 | (212, 205) ±8 | (230, 237) | — | najbližšia hrana |
| Boky 10 % · y=554 | 129 / 601 · š 472 ±16 | 103 / 610 · š 507 (Δ -26, +9) | — | každý bok ±8 |
| Boky 25 % · y=470 | 95 / 638 · š 543 ±16 | 80 / 646 · š 566 (Δ -15, +8) | — | každý bok ±8 |
| Boky 50 % · y=331 | 62 / 680 · š 618 ±16 | 64 / 680 · š 616 (Δ +2, +0) | — | každý bok ±8 |
| Boky 75 % · y=192 | 80 / 651 · š 571 ±16 | 90 / 643 · š 553 (Δ +10, -8) | — | každý bok ±8 |
| Boky 90 % · y=108 | 160 / 572 · š 412 ±16 | 165 / 535 · š 370 (Δ +5, -37) | — | každý bok ±8 |
| Vrstvy 40 % · y=387 | 66, 216, 234, 236, 671  [Δ 150,18,2,435] ±16 | 61, 145, 167, 172, 217, 236, 669  [Δ 84,22,5,45,19,433] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -5.7, +0.8, +1.9, -0.2, -2.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=470 | 96, 639  [Δ 543] ±16 | 78, 639  [Δ 561] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -17.1, +0.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=526 | 121, 612  [Δ 491] ±16 | 94, 615  [Δ 521] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -26.9, +3.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=565 | 131, 598  [Δ 467] ±16 | 103, 600  [Δ 497] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -28.0, +2.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=593 | 136, 588  [Δ 452] ±16 | 107, 592  [Δ 485] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -29.2, +3.9 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (278, 85) → (235, 400) ±16 | (282, 201) · Δ 5.9 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (315, 75) → (238, 382) ±16 | (280, 117) · Δ 35.8 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 3 | (358, 70) → (238, 378) ±16 | (255, 287) · Δ 25.7 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (594, 585) | nerozlíšené | 11.9 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (603, 557) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (658, 421) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (673, 240) | 2.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (561, 102) | 2.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (419, 65) | 2.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (389, 65) | 2.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |

## majo-schody · Stupňovaný štít

**treba opraviť** · maximum siluety 29.1 px. IoU masky **93.93 %** (obal neistoty 89.3 – 96.6 %). Maska × 0.74539 + (48, -15), render × 1.09606 + (-110, -17).

Dva schody naľavo sú súčasťou obrysu, hrúbku vrchu nepočítať dvakrát. Pri schodoch zachovať obe ostré nárožia. Skontrolovať, či predný list pri päte mizne plynulo, skrytú pravú hranu zadného dielu neposúvať.

[Dva zväčšené detaily](majo-schody/detaily.jpg) · [Prekrytie](majo-schody/kontrola.jpg) · [Hrebeň](majo-schody/hreben.jpg) · [Fotografia](majo-schody/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (138, 203) ±5 | (147, 216) · Δ 16.0 | (140, 218) → (139, 211) → (138, 203) → (153, 200) → (169, 196) | preveriť tvar |
| Diel 1 · pravá | (574, 147) ±5 | (568, 165) · Δ 19.4 | (163, 165) → (329, 29) → (574, 147) → (602, 151) → (612, 168) | preveriť tvar |
| Diel 1 · vrch | (308, 12) ±5 | (309, 41) · Δ 29.1 | (163, 165) → (204, 78) → (308, 12) → (457, 111) → (612, 168) | preveriť tvar |
| Diel 1 · päta | (517, 668) ±5 | (527, 679) · Δ 14.9 | (549, 623) → (533, 645) → (517, 668) → (512, 675) → (507, 681) | preveriť tvar |
| Vrchol 1 | (308, 12) ±5 | (309, 41) | — | najbližšia hrana |
| Boky 10 % · y=618 | 150 / 552 · š 402 ±10 | 153 / 556 · š 403 (Δ +3, +4) | — | každý bok ±5 |
| Boky 25 % · y=517 | 127 / 583 · š 456 ±10 | 132 / 579 · š 447 (Δ +5, -4) | — | každý bok ±5 |
| Boky 50 % · y=348 | 140 / 579 · š 439 ±10 | 138 / 579 · š 441 (Δ -2, +0) | — | každý bok ±5 |
| Boky 75 % · y=180 | 166 / 608 · š 442 ±10 | 171 / 612 · š 441 (Δ +5, +4) | — | každý bok ±5 |
| Boky 90 % · y=78 | 202 / 399 · š 197 ±10 | 247 / 365 · š 118 (Δ +45, -34) | — | každý bok ±5 |
| Vrstvy 40 % · y=416 | 135, 580  [Δ 445] ±10 | 124, 165, 193, 321, 332, 579  [Δ 41,28,128,11,247] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -10.4, -1.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=517 | 127, 583  [Δ 456] ±10 | 123, 151, 178, 322, 330, 578  [Δ 28,27,144,8,248] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -3.5, -4.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=585 | 138, 567  [Δ 429] ±10 | 134, 146, 169, 323, 328, 564  [Δ 12,23,154,5,236] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -3.8, -3.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=632 | 159, 543  [Δ 384] ±10 | 150, 151, 169, 323, 327, 548  [Δ 1,18,154,4,221] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -7.9, +5.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=666 | 181, 518  [Δ 337] ±10 | 165, 174, 324, 326, 531  [Δ 9,150,2,205] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -6.2, +12.8 | — | najbližšie x, preveriť viditeľnosť |
| Fazeta 1 · 1 % (538, 654) | 3.5 ±5 | 9.3 · Δ +5.8 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (554, 616) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (579, 411) | 2.5 ±5 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 49.8 % (613, 157) | 2.5 ±5 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (614, 155) | 7.0 ±5 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50.7 % (611, 151) | 2.5 ±5 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (375, 67) | 2.5 ±5 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (201, 76) | 2.5 ±5 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 97.1 % (183, 89) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 98.1 % (179, 96) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (181, 106) | 2.5 ±5 | nerozlíšené | — | kontrast, možný odlesk |

## majo-stit · Štít s hrotom

**treba opraviť** · maximum siluety 25.5 px. IoU masky **94.48 %** (obal neistoty 87.8 – 97.6 %). Maska × 0.75254 + (15, -18), render × 1.10448 + (-143, -18).

Plot za vrcholom sťažuje rozlíšenie dvoch malých zárezov vľavo. Ľavý okraj má dva nízke výstupky. Oddeliť ich od plotu v pozadí. Pri pravom ramene overiť šírku fazety tesne za vrcholom.

[Dva zväčšené detaily](majo-stit/detaily.jpg) · [Prekrytie](majo-stit/kontrola.jpg) · [Hrebeň](majo-stit/hreben.jpg) · [Fotografia](majo-stit/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (144, 656) ±7 | (135, 660) · Δ 9.8 | (160, 683) → (152, 670) → (144, 656) → (137, 644) → (130, 631) | preveriť tvar |
| Diel 1 · pravá | (496, 656) ±7 | (515, 667) · Δ 21.8 | (531, 607) → (514, 632) → (496, 656) → (486, 670) → (476, 684) | preveriť tvar |
| Diel 1 · vrch | (294, 14) ±7 | (303, 38) · Δ 25.5 | (176, 96) → (234, 55) → (294, 14) → (439, 120) → (596, 181) | preveriť tvar |
| Diel 1 · päta | (489, 667) ±7 | (489, 690) · Δ 23.4 | (531, 607) → (510, 637) → (489, 667) → (483, 675) → (476, 684) | preveriť tvar |
| Sedlo | (165, 102) ±7 | (165, 102) · Δ 0.5 | — | lokálny extrém |
| Ďalší vrchol | (152, 89) ±7 | (152, 99) · Δ 10.1 | — | lokálny extrém |
| Vrchol 1 | (294, 14) ±7 | (303, 38) | — | najbližšia hrana |
| Boky 10 % · y=622 | 124 / 520 · š 396 ±14 | 119 / 534 · š 415 (Δ -5, +14) | — | každý bok ±7 |
| Boky 25 % · y=521 | 98 / 558 · š 460 ±14 | 103 / 552 · š 449 (Δ +5, -6) | — | každý bok ±7 |
| Boky 50 % · y=352 | 115 / 559 · š 444 ±14 | 117 / 560 · š 443 (Δ +2, +1) | — | každý bok ±7 |
| Boky 75 % · y=183 | 108 / 594 · š 486 ±14 | 106 / 575 · š 469 (Δ -2, -19) | — | každý bok ±7 |
| Boky 90 % · y=82 | 194 / 373 · š 179 ±14 | 225 / 356 · š 131 (Δ +31, -17) | — | každý bok ±7 |
| Vrstvy 40 % · y=420 | 104, 559  [Δ 455] ±14 | 108, 141, 169, 299, 307, 559  [Δ 33,28,130,8,252] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +4.3, +0.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=521 | 98, 558  [Δ 460] ±14 | 102, 129, 157, 300, 306, 556  [Δ 27,28,143,6,250] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +4.3, -1.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=589 | 114, 540  [Δ 426] ±14 | 110, 124, 149, 301, 306, 546  [Δ 14,25,152,5,240] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -4.0, +6.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=636 | 132, 511  [Δ 379] ±14 | 123, 131, 150, 301, 305, 532  [Δ 8,19,151,4,227] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -1.5, +21.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=670 | 152, 486  [Δ 334] ±14 | 141, 145, 154, 302, 305, 516  [Δ 4,9,148,3,211] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | +2.5, +29.4 | — | najbližšie x, preveriť viditeľnosť |
| Fazeta 1 · 1 % (520, 661) | nerozlíšené | 9.4 | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (536, 623) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (559, 419) | 2.5 ±7 | 8.3 · Δ +5.8 | — | kontrast, možný odlesk |
| Fazeta 1 · 48.6 % (596, 178) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (591, 171) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (359, 68) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (187, 82) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 97.3 % (167, 94) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 98.6 % (160, 104) | 7.0 ±7 | 8.8 · Δ +1.8 | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (161, 108) | nerozlíšené | 4.4 | — | kontrast, možný odlesk |
