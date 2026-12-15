# banov · druhá kontrola

Súradnice sú v px foto.jpg od ľavého horného rohu. Červená je ručný obrys, modrá možná vnútorná hrana fazety, žltá línie vrstiev, zelená model. Neisté dolné úseky a pomocné čiary sú prerušované. Fialové rezy sledujú normálu pásu od začiatku po koniec. Hrebeň má vľavo fotku a vpravo čelo JSON, farba rozlišuje znamienko. Pri rohoch skrátené zuby nie sú samy chybou.

Z masky je odrezaný sokel pri skoku šírky. Kotva y je päta, jednotná mierka vychádza z mediánu pomerov šírok medzi bokmi v 25, 50 a 65 % výšky a x z mediánu stredov. Bez otáčania a rozťahovania. Pri orezaní ide o viditeľnú siluetu. Obal IoU používa eróziu a dilatáciu o základnú toleranciu odčítania. Nezahŕňa perspektívu. Odchýlka hrany je maximum najkratšej vzdialenosti z fotky k siluete, samostatne pre každý úsek. Body sú návrhy na preverenie medzi dvoma zhodnými kotvami, nie pokyn premiestniť celý profil.

Boky sú ľavé a pravé x a šírka. Vrstvy sú x zľava doprava s rozstupmi v hranatých zátvorkách, vpravo čítať od konca. Presnosť každého x je polovica tolerancie rozstupu. JSON zahŕňa aj skryté uzávery. Pri líniách ide o najväčší odstup od najbližšej vnútornej geometrie bez záruky totožnosti dielu. Fazeta je odhad vzdialenosti dvoch kontrastných hrán v lokálnom reze fotkou a renderom, s rovnakou toleranciou na oboch stranách. Bez čitateľného kontrastu číslo neuvádzam. Samotný rozdiel nie je dôvod na úpravu. Stav „treba opraviť“ zahŕňa aj nepotvrdené modely, pri ktorých treba doplniť kontrolu.

## atelierovy · Stéla so svetlými krídlami

**treba opraviť** · maximum siluety 20.0 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Kovové doplnky zakrývajú pätu. Vpravo dva listy. Vpravo obe svetlé krídla končia pri jednom zlome. Prednú hranu pod týmto bodom kontrolovať samostatne. Ľavé krídlo má plynulý dobeh.

[Dva zväčšené detaily](atelierovy/detaily.jpg) · [Prekrytie](atelierovy/kontrola.jpg) · [Hrebeň](atelierovy/hreben.jpg) · [Fotografia](atelierovy/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (24, 728) ±9 | (36, 723) · Δ 13.0 | (37, 749) → (30, 739) → (24, 728) → (17, 704) → (9, 679) | preveriť projekciu |
| Diel 1 · pravá | (697, 853) ±27 | (679, 844) · Δ 20.0 | — | v tolerancii |
| Diel 1 · vrch | (635, 161) ±9 | (635, 170) · Δ 9.5 | (633, 160) → (634, 160) → (635, 161) → (636, 161) → (637, 161) | preveriť projekciu |
| Diel 1 · päta | (224, 928) ±27 | (218, 939) · Δ 12.1 | — | v tolerancii |
| Vrchol 1 | (375, 30) ±9 | (375, 37) | — | najbližšia hrana |
| Boky 10 % · y=873 | 144 / 680 · š 536 ±18 | 133 / 665 · š 532 (Δ -11, -15) | — | každý bok ±9 |
| Boky 25 % · y=733 | 27 / 739 · š 712 ±18 | 40 / 731 · š 691 (Δ +13, -8) | — | každý bok ±9 |
| Boky 50 % · y=498 | 48 / 719 · š 671 ±18 | 45 / 712 · š 667 (Δ -3, -7) | — | každý bok ±9 |
| Boky 75 % · y=264 | 52 / 737 · š 685 ±18 | 51 / 731 · š 680 (Δ -1, -6) | — | každý bok ±9 |
| Boky 90 % · y=124 | 66 / 626 · š 560 ±18 | 65 / 623 · š 558 (Δ -1, -3) | — | každý bok ±9 |
| Vrstvy 40 % · y=592 | 38, 50, 699, 709, 723  [Δ 12,649,10,14] ±18 | 44, 51, 62, 626, 651, 679, 698, 715  [Δ 7,11,564,25,28,19,17] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +6.1, +1.4, -0.4, +5.4, -8.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=733 | 27, 71, 739  [Δ 44,668] ±18 | 40, 88, 245, 659, 731, 732  [Δ 48,157,414,72,1] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | +13.7, +16.3, -7.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=826 | 89, 129, 706  [Δ 40,577] ±18 | 92, 137, 257, 688  [Δ 45,120,431] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +3.4, +7.5, -18.5 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=892 | 166, 199, 666  [Δ 33,467] ±18 | 153, 192, 266, 657  [Δ 39,74,391] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -13.4, -7.1, -9.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=939 | 242, 256, 628  [Δ 14,372] ±18 | 218, 241, 273, 634  [Δ 23,32,361] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -0.8, -14.7, +5.6 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (623, 93) → (743, 722) ±18 | (613, 167) · Δ 74.7 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (681, 224) → (743, 722) ±18 | (733, 721) · Δ 10.4 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 3 | (49, 585) → (290, 968) ±18 | (10, 649) · Δ 44.4 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (624, 127) | 5.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (623, 102) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5.8 % (622, 97) | 3.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 8.6 % (614, 84) | 8.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (519, 49) | 15.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (364, 38) | 7.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (209, 60) | 8.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (90, 96) | 6.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (68, 107) | 45.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |

## banov-list · Vlna s bočným listom

**treba opraviť** · maximum siluety 16.6 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Pravý výrez čiastočne za kvetmi, lampáš v strede. Skontrolovať nástup ľavého listu tesne pod horným schodom. Dolný pravý bok za kyticou nevyrovnávať podľa kvetov.

[Dva zväčšené detaily](banov-list/detaily.jpg) · [Prekrytie](banov-list/kontrola.jpg) · [Hrebeň](banov-list/hreben.jpg) · [Fotografia](banov-list/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (25, 578) ±9 | (33, 578) · Δ 8.5 | — | v tolerancii |
| Diel 1 · pravá | (612, 595) ±9 | (628, 590) · Δ 16.6 | (616, 509) → (614, 552) → (612, 595) → (618, 610) → (623, 625) | preveriť projekciu |
| Diel 1 · vrch | (437, 83) ±9 | (432, 94) · Δ 12.4 | (252, 60) → (345, 69) → (437, 83) → (475, 93) → (514, 104) | preveriť projekciu |
| Diel 1 · päta | (197, 984) ±27 | (197, 975) · Δ 9.0 | — | v tolerancii |
| Vrchol 1 | (123, 57) ±9 | (125, 62) | — | najbližšia hrana |
| Boky 10 % · y=891 | 94 / 657 · š 563 ±18 | 93 / 656 · š 563 (Δ -1, -1) | — | každý bok ±9 |
| Boky 25 % · y=752 | 32 / 670 · š 638 ±18 | 28 / 667 · š 639 (Δ -4, -3) | — | každý bok ±9 |
| Boky 50 % · y=520 | 35 / 615 · š 580 ±18 | 39 / 625 · š 586 (Δ +4, +10) | — | každý bok ±9 |
| Boky 75 % · y=289 | 57 / 677 · š 620 ±18 | 56 / 670 · š 614 (Δ -1, -7) | — | každý bok ±9 |
| Boky 90 % · y=150 | 47 / 643 · š 596 ±18 | 48 / 625 · š 577 (Δ +1, -18) | — | každý bok ±9 |
| Vrstvy 40 % · y=613 | 23, 55, 619  [Δ 32,564] ±18 | 30, 38, 150, 631  [Δ 8,112,481] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +6.8, -17.6, +12.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=752 | 32, 60, 670  [Δ 28,610] ±18 | 29, 667  [Δ 638] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -3.3, -31.6, -3.6 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=845 | 65, 85, 669  [Δ 20,584] ±18 | 61, 670  [Δ 609] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | -4.6, -24.2, +1.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=910 | 106, 137, 653  [Δ 31,516] ±18 | 110, 651  [Δ 541] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | +4.2, -27.3, -1.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=956 | 161, 174, 636  [Δ 13,462] ±18 | 164, 635  [Δ 471] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | +2.7, -10.7, -0.7 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (123, 128) → (197, 984) ±18 | (150, 740) · Δ 248.6 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (686, 263) | 10.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (703, 236) | 17.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 9.6 % (721, 203) | 14.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 10.3 % (724, 198) | 14.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 11.8 % (725, 189) | 10.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 12.6 % (720, 187) | 15.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (627, 150) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (433, 95) | 19.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (235, 67) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 87.6 % (135, 62) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 88.4 % (128, 62) | 6.5 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 89.8 % (125, 70) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 90.7 % (124, 77) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (123, 112) | 3.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (122, 144) | 13.0 ±9 | nerozlíšené | — | kontrast, možný odlesk |

## banov-plamen · Plameň so stuhami

**treba opraviť** · maximum siluety 10.6 px. Chýba kompletná trojica 3D výstupov. Zelená je projekcia z JSON. IoU 3D sa nedá potvrdiť.

Pätu ukončuje výrez fotografie. Tri zárezy vľavo. Tri zárezy vľavo pod najširším bodom majú mať samostatné ukončenia. Spodné tenké línie nemodelovať ako otvory.

[Dva zväčšené detaily](banov-plamen/detaily.jpg) · [Prekrytie](banov-plamen/kontrola.jpg) · [Hrebeň](banov-plamen/hreben.jpg) · [Fotografia](banov-plamen/foto.jpg)

| Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté |
|---|---|---|---|---|
| Diel 1 · ľavá | (165, 697) ±24 | (156, 693) · Δ 9.8 | — | v tolerancii |
| Diel 1 · pravá | (613, 261) ±8 | (603, 265) · Δ 10.6 | (605, 253) → (609, 256) → (613, 261) → (614, 265) → (616, 270) | preveriť projekciu |
| Diel 1 · vrch | (338, 77) ±8 | (329, 82) · Δ 10.3 | (327, 55) → (332, 65) → (338, 77) → (343, 87) → (347, 97) | preveriť projekciu |
| Diel 1 · päta | (200, 778) ±24 | (193, 778) · Δ 7.0 | — | v tolerancii |
| Vrchol 1 | (328, 55) ±8 | (320, 59) | — | najbližšia hrana |
| Boky 10 % · y=716 | 160 / 519 · š 359 ±16 | 161 / 515 · š 354 (Δ +1, -4) | — | každý bok ±8 |
| Boky 25 % · y=606 | 113 / 573 · š 460 ±16 | 113 / 566 · š 453 (Δ +0, -7) | — | každý bok ±8 |
| Boky 50 % · y=422 | 84 / 636 · š 552 ±16 | 83 / 636 · š 553 (Δ -1, +0) | — | každý bok ±8 |
| Boky 75 % · y=239 | 118 / 591 · š 473 ±16 | 120 / 583 · š 463 (Δ +2, -8) | — | každý bok ±8 |
| Boky 90 % · y=128 | 193 / 372 · š 179 ±16 | 193 / 365 · š 172 (Δ +0, -7) | — | každý bok ±8 |
| Vrstvy 40 % · y=496 | 96, 619  [Δ 523] ±16 | 98, 622  [Δ 524] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 40 % | od vonkajšieho ľavého bodu | +1.2, +3.1 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 25 % · y=606 | 114, 125, 573  [Δ 11,448] ±16 | 113, 116, 567  [Δ 3,451] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 25 % | od vonkajšieho ľavého bodu | -0.8, -9.1, -5.7 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 15 % · y=680 | 149, 193, 238, 533  [Δ 44,45,295] ±16 | 153, 191, 236, 529  [Δ 38,45,293] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 15 % | od vonkajšieho ľavého bodu | +4.3, -1.8, -2.5, -3.9 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 8 % · y=731 | 178, 207, 228, 253, 515  [Δ 29,21,25,262] ±16 | 176, 208, 236, 261, 510  [Δ 32,28,25,249] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 8 % | od vonkajšieho ľavého bodu | -2.1, +1.1, +8.1, +7.8, -4.3 | — | najbližšie x, preveriť viditeľnosť |
| Vrstvy 3 % · y=768 | 198, 236, 248, 264, 504  [Δ 38,12,16,240] ±16 | 192, 228, 248, 270, 502  [Δ 36,20,22,232] | — | JSON vrátane návratov, Δ sú rozstupy |
| Δ x pri 3 % | od vonkajšieho ľavého bodu | -5.7, -8.2, -0.0, +6.1, -1.9 | — | najbližšie x, preveriť viditeľnosť |
| Línia 1 | (115, 602) → (270, 790) ±16 | (262, 735) · Δ 7.6 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 2 | (135, 650) → (260, 790) ±16 | (234, 727) · Δ 7.3 | — | koniec viditeľnej línie, overiť typ rezu |
| Línia 3 | (158, 705) → (250, 790) ±16 | (229, 774) · Δ 9.7 | — | koniec viditeľnej línie, overiť typ rezu |
| Fazeta 1 · 1 % (634, 445) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 5 % (636, 423) | 2.5 ±8 | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 25 % (626, 312) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 50 % (543, 205) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 75 % (412, 160) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 95 % (331, 85) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
| Fazeta 1 · 99 % (323, 65) | nerozlíšené | nerozlíšené | — | kontrast, možný odlesk |
