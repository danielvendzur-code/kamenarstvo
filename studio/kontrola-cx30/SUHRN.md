# Druhá kontrola cx30

[30 opravených obrysov a prekrytia](OPRAVY.md) · [Pokyny na integráciu a 3D testy Udavského](PRE-CLAUDE.md)

Tabuľka hodnotí pôvodné podklady. Z 30 modelov má 18 masku, 12 čaká na 3D export. Pri Capucha Oblak je IoU iba informatívne pre zámerné rozšírenie. Pri Majo atelierovy export predchádza zmene f28866d. Žiadny riadok nie je súhlas s odoslaním.

Maximum je jednostranná odchýlka siluety v px fotky. Pri chýbajúcej maske sa meria voči projekcii JSON, bez 3D IoU. Neoverené prípady nie sú uvoľnené na odoslanie.

| firma | model | stav | IoU | max. odchýlka (px) |
|---|---|---|---|---|
| [orth](./orth/NALEZY.md) | atelierovy | treba opraviť | 96.59 % | 55.0 |
| [orth](./orth/NALEZY.md) | orth-lalia | treba opraviť | 97.76 % | 17.8 |
| [orth](./orth/NALEZY.md) | orth-srdce | treba opraviť | 96.28 % | 26.8 |
| [udavske](./udavske/NALEZY.md) | atelierovy | treba opraviť | 88.39 % | 27.2 |
| [udavske](./udavske/NALEZY.md) | udavske-obluk | treba opraviť | 90.96 % | 32.4 |
| [udavske](./udavske/NALEZY.md) | udavske-sosovka | treba opraviť | 92.77 % | 63.8 |
| [sanik](./sanik/NALEZY.md) | atelierovy | treba opraviť | 89.49 % | 32.9 |
| [sanik](./sanik/NALEZY.md) | sanik-stuha | treba opraviť | 92.20 % | 40.7 |
| [sanik](./sanik/NALEZY.md) | sanik-vrstvy | treba opraviť | 94.39 % | 39.9 |
| [puchov](./puchov/NALEZY.md) | atelierovy | treba opraviť | 96.65 % | 31.1 |
| [puchov](./puchov/NALEZY.md) | puchov-plamen | treba opraviť | 94.73 % | 17.7 |
| [puchov](./puchov/NALEZY.md) | puchov-vlna | treba opraviť | 96.18 % | 20.0 |
| [majo](./majo/NALEZY.md) | atelierovy | treba opraviť | 88.58 % | 36.5 |
| [majo](./majo/NALEZY.md) | majo-schody | treba opraviť | 93.93 % | 29.1 |
| [majo](./majo/NALEZY.md) | majo-stit | treba opraviť | 94.48 % | 25.5 |
| [banov](./banov/NALEZY.md) | atelierovy | treba opraviť | — | 20.0 |
| [banov](./banov/NALEZY.md) | banov-list | treba opraviť | — | 16.6 |
| [banov](./banov/NALEZY.md) | banov-plamen | treba opraviť | — | 10.6 |
| [capucha](./capucha/NALEZY.md) | atelierovy | treba opraviť | 85.12 % | 58.7 |
| [capucha](./capucha/NALEZY.md) | capucha-dvojica | treba opraviť | 91.89 % | 23.4 |
| [capucha](./capucha/NALEZY.md) | capucha-oblak | treba opraviť | 72.94 % | 44.1 |
| [pripko](./pripko/NALEZY.md) | atelierovy | treba opraviť | — | 32.2 |
| [pripko](./pripko/NALEZY.md) | pripko-oblucik | treba opraviť | — | 15.0 |
| [pripko](./pripko/NALEZY.md) | pripko-vrba | treba opraviť | — | 47.0 |
| [piestany](./piestany/NALEZY.md) | atelierovy | treba opraviť | — | 31.8 |
| [piestany](./piestany/NALEZY.md) | piestany-kridla | treba opraviť | — | 31.3 |
| [piestany](./piestany/NALEZY.md) | piestany-stupne | treba opraviť | — | 18.5 |
| [zlate-moravce](./zlate-moravce/NALEZY.md) | atelierovy | treba opraviť | — | 28.2 |
| [zlate-moravce](./zlate-moravce/NALEZY.md) | zm-pilier | treba opraviť | — | 26.7 |
| [zlate-moravce](./zlate-moravce/NALEZY.md) | zm-vlna | treba opraviť | — | 41.7 |
