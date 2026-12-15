# zlate-moravce · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Šikmá stéla so zlatým krížom

**treba opraviť** · maximum siluety 28.2 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Hrubé pixely a zakrytý pravý dolný roh. Vľavo nad krížom ide o dlhé priame skosenie obrysu. Odlišovať ho od úzkeho lemu vlny na vrchu.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (88, 577) ±24 | (69, 577) · Δ 18.7 | — | v tolerancii |
| Diel 1 · pravá | (413, 616) ±24 | (441, 616) · Δ 28.2 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (134, 38) ±8 | (129, 51) · Δ 13.5 | (120, 39) → (126, 35) → (134, 38) → (186, 62) → (240, 81) | preveriť projekciu |
| Diel 1 · päta | (412, 619) ±24 | (412, 645) · Δ 26.0 | — | prekrytie alebo rez výrezu |
| Vrchol 1 | (123, 34) ±8 | (119, 46) | — | najbližšia hrana |
| Boky 10 % · y=587 | 87 / 419 · š 332 ±16 | 70 / 442 · š 372 (Δ -17, +23) | — | každý bok ±8 |
| Boky 25 % · y=495 | 61 / 441 · š 380 ±16 | 56 / 452 · š 396 (Δ -5, +11) | — | každý bok ±8 |
| Boky 50 % · y=341 | 35 / 483 · š 448 ±16 | 37 / 481 · š 444 (Δ +2, -2) | — | každý bok ±8 |
| Boky 75 % · y=187 | 43 / 492 · š 449 ±16 | 50 / 496 · š 446 (Δ +7, +4) | — | každý bok ±8 |
| Boky 90 % · y=95 | 88 / 283 · š 195 ±16 | 76 / 264 · š 188 (Δ -12, -19) | — | každý bok ±8 |
| Vrstvy 40 % · y=403 | 44, 471  [Δ 427] ±16 | 42, 469  [Δ 427] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -1.4, -1.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=495 | 61, 442  [Δ 381] ±16 | 56, 452  [Δ 396] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -5.3, +9.8 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=557 | 81, 427  [Δ 346] ±16 | 66, 444  [Δ 378] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -14.9, +17.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=600 | 87, 417  [Δ 330] ±16 | 72, 442  [Δ 370] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -14.3, +25.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=631 | 85, 334  [Δ 249] ±16 | 76, 441  [Δ 365] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -8.8, +107.0 | — | najbližšie x, preveriť viditeľnosť |
| Fazeta 1 · 1 % (483, 328) | 5.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (490, 280) | 3.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 17.7 % (494, 127) | 6.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 17.8 % (493, 125) | 12.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 19.0 % (482, 118) | 3.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 19.1 % (481, 118) | 9.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (409, 113) | 14.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (115, 44) | 5.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50.1 % (114, 44) | 3.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50.6 % (108, 41) | 5.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 51.4 % (102, 47) | 10.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 51.9 % (99, 52) | 4.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (38, 323) | 11.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (67, 563) | 10.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (74, 612) | 14.0 ±8 | nerozlíšené | — | kontrast, možný odlesk |

## zm-pilier · Svetlý pilier s krížom

**treba opraviť** · maximum siluety 26.7 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Vysoké tmavé dosky za pomníkom patria do pozadia. Svetlý pilier presahuje vrch tmavej dosky. Nepridávať vysoké pomníky v pozadí. Sklon pravého boku je citlivý na perspektívu.

[Dva zväčšené detaily](zm-pilier/detaily.jpg) · [Prekrytie](zm-pilier/kontrola.jpg) · [Hrebeň](zm-pilier/hreben.jpg) · [Fotografia](zm-pilier/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (52, 120) ±8 | (53, 121) · Δ 1.4 | — | v tolerancii |
| Diel 1 · pravá | (498, 363) ±24 | (525, 363) · Δ 26.7 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (240, 108) ±8 | (243, 108) · Δ 3.0 | — | v tolerancii |
| Diel 1 · päta | (493, 410) ±24 | (493, 390) · Δ 20.0 | — | v tolerancii |
| Ďalší vrchol | (200, 42) ±8 | (200, 40) · Δ 2.0 | — | lokálny extrém |
| Vrchol 1 | (162, 42) ±8 | (163, 42) | — | najbližšia hrana |
| Boky 10 % · y=373 | 54 / 497 · š 443 ±16 | 53 / 525 · š 472 (Δ -1, +28) | — | každý bok ±8 |
| Boky 25 % · y=318 | 53 / 502 · š 449 ±16 | 53 / 525 · š 472 (Δ +0, +23) | — | každý bok ±8 |
| Boky 50 % · y=226 | 53 / 512 · š 459 ±16 | 53 / 525 · š 472 (Δ +0, +13) | — | každý bok ±8 |
| Boky 75 % · y=134 | 52 / 523 · š 471 ±16 | 53 / 525 · š 472 (Δ +1, +2) | — | každý bok ±8 |
| Boky 90 % · y=79 | 162 / 240 · š 78 ±16 | 163 / 243 · š 80 (Δ +1, +3) | — | každý bok ±8 |
| Vrstvy 40 % · y=263 | 53, 162, 237, 507  [Δ 109,75,270] ±16 | 53, 164, 242, 525  [Δ 111,78,283] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -0.1, +2.0, +5.1, +17.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=318 | 53, 162, 236, 502  [Δ 109,74,266] ±16 | 53, 164, 242, 525  [Δ 111,78,283] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -0.5, +2.0, +6.3, +22.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=355 | 54, 162, 235, 499  [Δ 108,73,264] ±16 | 53, 164, 242, 525  [Δ 111,78,283] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -0.8, +2.0, +7.1, +26.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=381 | 54, 162, 234, 497  [Δ 108,72,263] ±16 | 53, 164, 242, 525  [Δ 111,78,283] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -1.0, +2.0, +7.7, +28.4 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=399 | 292, 495  [Δ 203] ±16 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Línia 1 | (162, 120) → (162, 390) ±16 | (164, 389) · Δ 2.2 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (240, 120) → (234, 396) ±16 | (242, 381) · Δ 7.7 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 5/25/50/75/95 % | bez doloženého pásu | bez parametra skosenie v JSON | — | overiť na detaile |

## zm-vlna · Čierna vlna

**treba opraviť** · maximum siluety 41.7 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Lampy prekrývajú obe strany pri päte. Horná vlna plynulo klesá doprava. Odchýlku pri pravom dolnom rohu za lampou neprebrať do nového profilu bez čistejšej fotografie.

[Dva zväčšené detaily](zm-vlna/detaily.jpg) · [Prekrytie](zm-vlna/kontrola.jpg) · [Hrebeň](zm-vlna/hreben.jpg) · [Fotografia](zm-vlna/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (87, 311) ±6 | (79, 311) · Δ 7.8 | (93, 356) → (90, 333) → (87, 311) → (82, 279) → (78, 247) | preveriť projekciu |
| Diel 1 · pravá | (436, 478) ±18 | (478, 478) · Δ 41.7 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (183, 58) ±6 | (188, 70) · Δ 13.0 | (66, 107) → (120, 76) → (183, 58) → (308, 73) → (429, 114) | preveriť projekciu |
| Diel 1 · päta | (430, 501) ±18 | (430, 520) · Δ 18.9 | — | prekrytie alebo rez výrezu |
| Vrchol 1 | (240, 56) ±6 | (236, 66) | — | najbližšia hrana |
| Boky 10 % · y=477 | 104 / 436 · š 332 ±12 | 97 / 478 · š 381 (Δ -7, +42) | — | každý bok ±6 |
| Boky 25 % · y=407 | 97 / 453 · š 356 ±12 | 93 / 478 · š 385 (Δ -4, +25) | — | každý bok ±6 |
| Boky 50 % · y=290 | 83 / 477 · š 394 ±12 | 76 / 485 · š 409 (Δ -7, +8) | — | každý bok ±6 |
| Boky 75 % · y=173 | 69 / 493 · š 424 ±12 | 67 / 494 · š 427 (Δ -2, +1) | — | každý bok ±6 |
| Boky 90 % · y=103 | 65 / 388 · š 323 ±12 | 83 / 359 · š 276 (Δ +18, -29) | — | každý bok ±6 |
| Vrstvy 40 % · y=337 | 91, 468  [Δ 377] ±12 | 83, 481  [Δ 398] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -7.4, +12.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=407 | 97, 453  [Δ 356] ±12 | 93, 478  [Δ 385] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -4.7, +25.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=454 | 102, 443  [Δ 341] ±12 | 96, 478  [Δ 382] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -5.5, +34.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=487 | 105, 434  [Δ 329] ±12 | 98, 479  [Δ 381] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -6.7, +45.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=510 | 107, 427  [Δ 320] ±12 | 99, 480  [Δ 381] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -7.5, +52.7 | — | najbližšie x, preveriť viditeľnosť |
| Fazeta 1 · 1 % (479, 491) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (478, 443) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (493, 201) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 30.2 % (496, 139) | 4.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 30.4 % (495, 137) | 6.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 31.2 % (488, 132) | 13.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 31.4 % (486, 131) | 14.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (270, 71) | 13.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 67.1 % (70, 111) | 3.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 68.0 % (67, 120) | 5.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 68.1 % (67, 122) | 9.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 69.0 % (67, 133) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (68, 205) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (96, 445) | 6.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (98, 493) | 4.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
