# piestany · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Vlna so zlatým krížom

**treba opraviť** · maximum siluety 31.8 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Pravý dolný roh pri lampe, horná hrúbka viditeľná. Pri pravom konci hornej vlny preveriť iba plynulosť dobehu. Svetlejší pás viditeľný zhora môže patriť hrúbke dosky.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (118, 410) ±21 | (101, 415) · Δ 17.4 | — | v tolerancii |
| Diel 1 · pravá | (505, 395) ±21 | (536, 401) · Δ 31.8 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (134, 64) ±7 | (137, 76) · Δ 12.2 | (94, 80) → (114, 72) → (134, 64) → (196, 56) → (258, 58) | preveriť projekciu |
| Diel 1 · päta | (489, 442) ±21 | (489, 428) · Δ 14.2 | — | v tolerancii |
| Vrchol 1 | (199, 56) ±7 | (199, 67) | — | najbližšia hrana |
| Boky 10 % · y=403 | 115 / 502 · š 387 ±14 | 97 / 536 · š 439 (Δ -18, +34) | — | každý bok ±7 |
| Boky 25 % · y=345 | 96 / 520 · š 424 ±14 | 85 / 541 · š 456 (Δ -11, +21) | — | každý bok ±7 |
| Boky 50 % · y=248 | 73 / 544 · š 471 ±14 | 74 / 546 · š 472 (Δ +1, +2) | — | každý bok ±7 |
| Boky 75 % · y=152 | 67 / 553 · š 486 ±14 | 71 / 550 · š 479 (Δ +4, -3) | — | každý bok ±7 |
| Boky 90 % · y=94 | 70 / 434 · š 364 ±14 | 74 / 390 · š 316 (Δ +4, -44) | — | každý bok ±7 |
| Vrstvy 40 % · y=287 | 82, 537  [Δ 455] ±14 | 78, 545  [Δ 467] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -4.0, +7.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=345 | 96, 521  [Δ 425] ±14 | 86, 541  [Δ 455] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -11.0, +20.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=384 | 108, 508  [Δ 400] ±14 | 93, 539  [Δ 446] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -15.4, +30.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=411 | 118, 500  [Δ 382] ±14 | 100, 536  [Δ 436] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -18.2, +36.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=430 | 125, 494  [Δ 369] ±14 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Fazeta 1 · 1 % (537, 405) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (540, 361) | 8.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (551, 139) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 26.7 % (551, 120) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 27.0 % (551, 117) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 27.9 % (545, 112) | 12.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 28.2 % (541, 112) | 8.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (303, 72) | 6.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 71.2 % (73, 97) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 72.3 % (71, 108) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 72.5 % (71, 110) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 73.6 % (71, 122) | 13.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (71, 138) | 2.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (88, 359) | 3.0 ±7 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (98, 403) | 13.5 ±7 | nerozlíšené | — | kontrast, možný odlesk |

## piestany-kridla · Dve krídla

**treba opraviť** · maximum siluety 31.3 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Dve šikmé krídla. Vpredu figúrky zakrývajú dolnú hranu. Šírku oboch svetlých lemov merať oddelene. Kríž za vrcholmi nepovažovať za súčasť kamenného obrysu.

[Dva zväčšené detaily](piestany-kridla/detaily.jpg) · [Prekrytie](piestany-kridla/kontrola.jpg) · [Hrebeň](piestany-kridla/hreben.jpg) · [Fotografia](piestany-kridla/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (76, 499) ±12 | (63, 499) · Δ 12.9 | — | prekrytie alebo rez výrezu |
| Diel 1 · pravá | (489, 499) ±12 | (489, 530) · Δ 31.3 | — | prekrytie alebo rez výrezu |
| Diel 1 · vrch | (182, 116) ±4 | (187, 107) · Δ 10.3 | (78, 45) → (132, 78) → (182, 116) → (210, 141) → (238, 167) | preveriť projekciu |
| Diel 1 · päta | (488, 504) ±12 | (488, 530) · Δ 26.4 | — | prekrytie alebo rez výrezu |
| Ďalší vrchol | (526, 163) ±4 | (525, 168) · Δ 5.6 | — | lokálny extrém |
| Vrchol 1 | (43, 26) ±4 | (42, 28) | — | najbližšia hrana |
| Boky 10 % · y=478 | 74 / 491 · š 417 ±8 | 63 / 519 · š 456 (Δ -11, +28) | — | každý bok ±4 |
| Boky 25 % · y=402 | 67 / 501 · š 434 ±8 | 60 / 520 · š 460 (Δ -7, +19) | — | každý bok ±4 |
| Boky 50 % · y=277 | 57 / 516 · š 459 ±8 | 55 / 521 · š 466 (Δ -2, +5) | — | každý bok ±4 |
| Boky 75 % · y=152 | 50 / 221 · š 171 ±8 | 50 / 231 · š 181 (Δ +0, +10) | — | každý bok ±4 |
| Boky 90 % · y=76 | 45 / 130 · š 85 ±8 | 46 / 146 · š 100 (Δ +1, +16) | — | každý bok ±4 |
| Vrstvy 40 % · y=327 | 61, 216, 510  [Δ 155,294] ±8 | 58, 232, 234, 265, 520, 521  [Δ 174,2,31,255,1] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -3.4, +15.5, +9.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=402 | 68, 158, 501  [Δ 90,343] ±8 | 60, 179, 181, 203, 519, 520  [Δ 119,2,22,316,1] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -7.4, +21.3, +18.2 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=453 | 72, 136, 494  [Δ 64,358] ±8 | 62, 151, 152, 170, 519, 520  [Δ 89,1,18,349,1] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -9.9, +14.4, +24.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=488 | 75, 124, 490  [Δ 49,366] ±8 | 63, 135, 136, 151, 519, 520  [Δ 72,1,15,368,1] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -11.6, +11.0, +29.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=513 | 77, 115, 487  [Δ 38,372] ±8 | 64, 126, 128, 140, 519, 520  [Δ 62,2,12,379,1] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -12.7, +11.0, +32.2 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (110, 526) → (526, 162) ±8 | (168, 420) · Δ 19.6 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 5/25/50/75/95 % | svetlý okraj, rez neistý | bez parametra skosenie v JSON | — | overiť na detaile |

## piestany-stupne · Vrstvené dosky s dvojkrížom

**treba opraviť** · maximum siluety 18.5 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Dva malé schody pri kríži, pravý horný roh splýva s kvetmi. Porovnať výšky dvoch krátkych schodov vľavo. Vpravo nepreberať sklon pozadia do profilu.

[Dva zväčšené detaily](piestany-stupne/detaily.jpg) · [Prekrytie](piestany-stupne/kontrola.jpg) · [Hrebeň](piestany-stupne/hreben.jpg) · [Fotografia](piestany-stupne/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (190, 215) ±6 | (172, 215) · Δ 18.0 | (180, 347) → (189, 282) → (190, 215) → (187, 196) → (184, 177) | preveriť projekciu |
| Diel 1 · pravá | (524, 223) ±6 | (542, 223) · Δ 18.5 | (537, 162) → (529, 192) → (524, 223) → (520, 325) → (515, 428) | preveriť projekciu |
| Diel 1 · vrch | (515, 131) ±6 | (521, 125) · Δ 8.5 | (504, 125) → (509, 128) → (515, 131) → (521, 134) → (528, 138) | preveriť projekciu |
| Diel 1 · päta | (472, 562) ±18 | (472, 545) · Δ 17.0 | — | v tolerancii |
| Vrchol 1 | (314, 60) ±6 | (314, 63) | — | najbližšia hrana |
| Boky 10 % · y=512 | 179 / 489 · š 310 ±12 | 180 / 500 · š 320 (Δ +1, +11) | — | každý bok ±6 |
| Boky 25 % · y=436 | 171 / 514 · š 343 ±12 | 179 / 519 · š 340 (Δ +8, +5) | — | každý bok ±6 |
| Boky 50 % · y=311 | 187 / 521 · š 334 ±12 | 173 / 537 · š 364 (Δ -14, +16) | — | každý bok ±6 |
| Boky 75 % · y=186 | 186 / 530 · š 344 ±12 | 173 / 543 · š 370 (Δ -13, +13) | — | každý bok ±6 |
| Boky 90 % · y=110 | 199 / 455 · š 256 ±12 | 194 / 464 · š 270 (Δ -5, +9) | — | každý bok ±6 |
| Vrstvy 40 % · y=361 | 177, 519  [Δ 342] ±12 | 175, 182, 189, 330, 532  [Δ 7,7,141,202] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | -2.1, +13.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=436 | 171, 514  [Δ 343] ±12 | 179, 185, 191, 330, 520  [Δ 6,6,139,190] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +8.4, +5.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=487 | 174, 498  [Δ 324] ±12 | 181, 187, 194, 330, 508  [Δ 6,7,136,178] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +6.9, +10.0 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=522 | 182, 486  [Δ 304] ±12 | 181, 188, 196, 330, 497  [Δ 7,8,134,167] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -0.8, +11.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=547 | 187, 477  [Δ 290] ±12 | — | — | JSON vrátane návratov, Δ sú rozstupy |
| Fazeta 1 · 1 % (195, 516) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (192, 469) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (193, 232) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 37.0 % (209, 91) | 3.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 38.0 % (218, 84) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (353, 80) | 9.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (542, 237) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (512, 472) | 2.5 ±6 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (499, 517) | 9.0 ±6 | nerozlíšené | — | kontrast, možný odlesk |
