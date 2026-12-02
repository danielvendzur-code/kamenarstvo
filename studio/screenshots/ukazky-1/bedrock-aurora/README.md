# Bedrock · klenba Aurora

[Fotografia „Aurora 2“ vo veľkosti 567 × 600 px](https://www.bedrock.sk/uploads/modules/reference-module/header/1758267168IMG-9829-1-.jpg) · [Galéria realizácií Bedrock](https://www.bedrock.sk/referencie)

![Porovnanie obrysov a štyri pohľady](porovnanie.jpg)

V hornom rade je fotografia firmy, pôvodný profil a upravený profil. Červená sleduje vonkajšiu stranu ručne vyznačeného obrysu fotografie, zelená vnútornú stranu obrysu renderu. Tak ostanú obe čiary viditeľné aj tam, kde sa masky kryjú.

| Stéla nad podstavcom | Spoločné pixely | Pixely v zjednotení | IoU |
| --- | ---: | ---: | ---: |
| Pred úpravou | 24 427 | 25 278 | 96,63 % |
| Po úprave | 24 735 | 25 005 | 98,92 % |

Fotografická maska zahŕňa celý viditeľný kameň stély vrátane hornej hrany. Dolná hranica sleduje dosadnutie na sokel. Na meranie slúži výrez pôvodnej fotografie od (175, 30) s rozmermi 200 × 195 px. Podstavec, krycia doska, svietidlá a pozadie sú mimo masky.

Čierny render na bielom pozadí pochádza zo siete stély vytvorenej funkciou konfigurátora `pomnik`. Oba modely sa merali tou istou perspektívnou kamerou (zorný uhol 14°, poloha voči stredu stély v metroch 0,05 / 1,42 / 3,80, pootočenie −0,025 rad). Po prahovaní na úrovni 128 sa pre každý render optimalizovala jedna spoločná mierka pre obe osi a posun. IoU je podiel prieniku a zjednotenia v obrazových bodoch. Je to zhoda s ručnou anotáciou tejto fotografie, citlivá na určenie hrany v rozlíšení originálu.

Stéla má po úprave v modeli šírku 73,8 cm a výšku 80 cm. Menší rozdiel medzi šírkou päty a ramien a plytší plynulý oblúk vychádzajú zo siluety. Podstavec má šírku 98 cm. Hrúbka stély 10 cm je odhad. Fotografia ukazuje zlatý kríž vľavo, ktorý má v modeli tenkú zvislicu a kratšie priečne rameno na čelnej ploche. Štúdiové rendery ukazujú kameň Aurora bez osobných nápisov. Katalógová Aurora je v renderi červenšia a zrnitejšia než pásikavá platňa na realizácii. Krycia doska, svietidlá a kresba kameňa do IoU nevstupujú. Na overenie skutočnej hĺbky, zadnej strany a fazety by bol potrebný ďalší pohľad alebo výrobné rozmery.

[Maska fotografie](maska-foto.png) · [Biely render stély](render-maska.png) · [Zarovnaná maska pred úpravou](maska-pred.png) · [Zarovnaná maska po úprave](maska-model.png)

[Spredu](front.webp) · [Perspektíva](angle.webp) · [Zboku](side.webp) · [Detail](detail.webp) · [Konfigurátor na desktope](desktop.webp) · [Konfigurátor na mobile](mobil.webp)
