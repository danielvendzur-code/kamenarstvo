# pripko · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Strom rodiny s mesiacom

**treba opraviť** · maximum siluety 32.2 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Kmeň je ornament. Kytica zakrýva ľavú stranu. Pri hornej hrane zachovať vrchol mimo stredu. Vetvy nebrať ako ďalšiu vrstvu, najprv preveriť pravý dobeh strechy.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (89, 432) ±7 | (103, 427) · Δ 14.5 | — | preveriť projekciu · chýbajú isté kotvy |
| Diel 1 · pravá | (518, 453) ±7 | (501, 453) · Δ 17.2 | (510, 380) → (515, 416) → (518, 453) → (515, 486) → (511, 519) | preveriť projekciu |
| Diel 1 · vrch | (279, 81) ±7 | (280, 67) · Δ 14.0 | (207, 58) → (243, 70) → (279, 81) → (320, 89) → (363, 94) | preveriť projekciu |
| Diel 1 · päta | (472, 560) ±21 | (472, 592) · Δ 32.2 | — | prekrytie alebo rez výrezu |
| Vrchol 1 | (194, 54) ±7 | (194, 53) | — | najbližšia hrana |
| Boky 10 % · y=526 | 102 / 509 · š 407 ±14 | 114 / 504 · š 390 (Δ +12, -5) | — | každý bok ±7 |
| Boky 25 % · y=447 | 91 / 518 · š 427 ±14 | 106 / 502 · š 396 (Δ +15, -16) | — | každý bok ±7 |
| Boky 50 % · y=316 | 83 / 504 · š 421 ±14 | 94 / 508 · š 414 (Δ +11, +4) | — | každý bok ±7 |
| Boky 75 % · y=184 | 81 / 523 · š 442 ±14 | 74 / 525 · š 451 (Δ -7, +2) | — | každý bok ±7 |
| Boky 90 % · y=106 | 105 / 457 · š 352 ±14 | 97 / 473 · š 376 (Δ -8, +16) | — | každý bok ±7 |
| Vrstvy 40 % · y=368 | 86, 179, 509  [Δ 93,330] ±14 | 99, 504  [Δ 405] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +12.4, -79.8, -4.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=447 | 91, 173, 519  [Δ 82,346] ±14 | 106, 502  [Δ 396] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +14.2, -67.0, -16.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=499 | 99, 183, 513  [Δ 84,330] ±14 | 112, 503  [Δ 391] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +13.1, -71.6, -10.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=536 | 104, 195, 509  [Δ 91,314] ±14 | 116, 505  [Δ 389] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | +12.0, -79.6, -4.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=562 | 107, 248, 430  [Δ 141,182] ±14 | 118, 506  [Δ 388] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | +10.9, -129.8, +76.3 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (190, 132) → (296, 583) ±14 | bez samostatného obrysu | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (74, 178) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (73, 155) | 5.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (149, 73) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 33.1 % (193, 54) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 33.7 % (196, 53) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 35.4 % (206, 51) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 36.1 % (210, 51) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (289, 69) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (434, 97) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (525, 158) | 5.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95.6 % (526, 161) | 4.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 96.1 % (526, 164) | 5.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 98.0 % (527, 175) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 98.5 % (526, 178) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (526, 181) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |

## pripko-oblucik · Svetlý oblúk s krížom

**treba opraviť** · maximum siluety 15.0 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Svetlý pás pokračuje aj pred soklom. Oddeliť kryciu dosku. Svetlý pás na krycej doske do siluety nepatrí. Skontrolovať ukončenie svetlej vložky pri pravom dolnom rohu.

[Dva zväčšené detaily](pripko-oblucik/detaily.jpg) · [Prekrytie](pripko-oblucik/kontrola.jpg) · [Hrebeň](pripko-oblucik/hreben.jpg) · [Fotografia](pripko-oblucik/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (116, 414) ±24 | (105, 414) · Δ 11.4 | — | v tolerancii |
| Diel 1 · pravá | (433, 414) ±24 | (447, 414) · Δ 14.4 | — | v tolerancii |
| Diel 1 · vrch | (467, 36) ±8 | (463, 42) · Δ 7.4 | — | v tolerancii |
| Diel 1 · päta | (430, 430) ±24 | (444, 435) · Δ 15.0 | — | v tolerancii |
| Vrchol 1 | (467, 36) ±8 | (463, 42) | — | najbližšia hrana |
| Boky 10 % · y=394 | 113 / 436 · š 323 ±16 | 104 / 450 · š 346 (Δ -9, +14) | — | každý bok ±8 |
| Boky 25 % · y=334 | 104 / 446 · š 342 ±16 | 102 / 456 · š 354 (Δ -2, +10) | — | každý bok ±8 |
| Boky 50 % · y=234 | 77 / 459 · š 382 ±16 | 87 / 462 · š 375 (Δ +10, +3) | — | každý bok ±8 |
| Boky 75 % · y=135 | 72 / 464 · š 392 ±16 | 74 / 464 · š 390 (Δ +2, +0) | — | každý bok ±8 |
| Boky 90 % · y=75 | 345 / 465 · š 120 ±16 | 328 / 463 · š 135 (Δ -17, -2) | — | každý bok ±8 |
| Vrstvy 40 % · y=274 | 88, 114, 189, 455  [Δ 26,75,266] ±16 | 96, 102, 174, 461  [Δ 6,72,287] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +7.1, -12.2, -14.1, +6.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=334 | 104, 153, 226, 447  [Δ 49,73,221] ±16 | 102, 147, 216, 457  [Δ 45,69,241] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -2.5, -6.0, -10.5, +10.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=374 | 110, 202, 269, 440  [Δ 92,67,171] ±16 | 104, 194, 256, 453  [Δ 90,62,197] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -6.7, -8.6, -13.1, +13.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=402 | 115, 240, 299, 435  [Δ 125,59,136] ±16 | 105, 241, 296, 449  [Δ 136,55,153] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -9.6, +1.2, -3.3, +14.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=422 | 118, 288, 339, 431  [Δ 170,51,92] ±16 | 106, 291, 336, 447  [Δ 185,45,111] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -11.7, +2.7, -3.0, +15.5 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (146, 108) → (399, 452) ±16 | (184, 292) · Δ 13.0 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (86, 231) → (399, 452) ±16 | (110, 291) · Δ 11.9 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 5/25/50/75/95 % | bez doloženého pásu | bez parametra skosenie v JSON | — | overiť na detaile |

## pripko-vrba · Zlatá vŕba s krížom

**treba opraviť** · maximum siluety 47.0 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Vľavo výrez pri ramene, šikmá päta. Vľavo preveriť malý zvislý úsek tesne nad šikmým výrezom. Strom na čele nie je výrez.

[Dva zväčšené detaily](pripko-vrba/detaily.jpg) · [Prekrytie](pripko-vrba/kontrola.jpg) · [Hrebeň](pripko-vrba/hreben.jpg) · [Fotografia](pripko-vrba/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (146, 562) ±18 | (146, 545) · Δ 17.0 | — | v tolerancii |
| Diel 1 · pravá | (178, 565) ±18 | (178, 545) · Δ 20.0 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (134, 84) ±6 | (149, 86) · Δ 15.1 | (138, 152) → (136, 118) → (134, 84) → (140, 81) → (146, 77) | preveriť projekciu |
| Diel 1 · päta | (462, 592) ±18 | (460, 545) · Δ 47.0 | — | prekrytie alebo rez výrezu |
| Vrchol 1 | (234, 54) ±6 | (232, 57) | — | najbližšia hrana |
| Boky 10 % · y=538 | 144 / 460 · š 316 ±12 | 144 / 460 · š 316 (Δ +0, +0) | — | každý bok ±6 |
| Boky 25 % · y=458 | 138 / 458 · š 320 ±12 | 139 / 463 · š 324 (Δ +1, +5) | — | každý bok ±6 |
| Boky 50 % · y=323 | 100 / 481 · š 381 ±12 | 99 / 482 · š 383 (Δ -1, +1) | — | každý bok ±6 |
| Boky 75 % · y=188 | 103 / 498 · š 395 ±12 | 99 / 495 · š 396 (Δ -4, -3) | — | každý bok ±6 |
| Boky 90 % · y=108 | 135 / 356 · š 221 ±12 | 149 / 360 · š 211 (Δ +14, +4) | — | každý bok ±6 |
| Vrstvy 40 % · y=377 | 114, 471  [Δ 357] ±12 | 117, 472  [Δ 355] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +2.7, +1.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=458 | 138, 458  [Δ 320] ±12 | 140, 463  [Δ 323] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +1.6, +5.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=511 | 142, 460  [Δ 318] ±12 | 144, 461  [Δ 317] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +1.6, +1.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=549 | 145, 461  [Δ 316] ±12 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Vrstvy 3 % · y=576 | 293, 462  [Δ 169] ±12 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Fazeta 1 · 1 % (147, 151) | 8.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (148, 132) | 6.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (187, 58) | 10.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (305, 76) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (412, 135) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 86.0 % (463, 142) | 4.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 88.5 % (475, 142) | 8.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 91.4 % (489, 141) | 10.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 93.8 % (496, 146) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (496, 152) | 8.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (496, 171) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
