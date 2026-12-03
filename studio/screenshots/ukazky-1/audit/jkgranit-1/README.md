# Sereď · klenutá vlna

![Fotografia, obrysy a štyri kamenné pohľady](porovnanie.jpg)

Výška a šírka stély nad dvojhrobom, mäkká horná vlna a úzky zlatý kríž vychádzajú z fotografie realizácie.

[Originál firmy · 640 × 480 px](https://www.jkgranit.sk/wp-content/uploads/2020/03/463cbf47-99e7-484d-abf9-e525c6c75363-1.jpg)

## Meranie stély nad podstavcom

| Geometria | Prienik v px | Zjednotenie v px | IoU |
| --- | ---: | ---: | ---: |
| Pred úpravou | 12565 | 13354 | 94,09 % |
| Po úprave | 13010 | 13218 | 98,43 % |

Výrez fotografie od ľavého horného rohu (222, 43) má v origináli 153 × 125 px. Zarovnané masky majú 153 × 125 px. Pri ortografickej projekcii je odhad vybočenia kamery 5°, pohľadu zhora 12° a natočenia okolo optickej osi 1.7°. Obe geometrie používajú rovnakú kameru. Červená čiara sleduje fotografiu, zelená render.

[Fotografická maska](maska-foto.png) · [Render na bielom](render-biela.png) · [Zarovnaný model pred úpravou](maska-pred.png) · [Zarovnaný model po úprave](maska-po.png)

## Kontrola v konfigurátore

Výber kameňa pre doložené pohľady: Impala. Modelovaná hlavná doska má šírku 103.2 cm, výšku 83.0 cm a hrúbku 10.0 cm. Šírka podstavca je 128.0 cm. Ide o pracovné rozmery odvodené z proporcií.

Svah a natočenie hrobu skresľujú šírku okolitého záhona. IoU sa vzťahuje na stélu.

[Spredu](front.webp) · [Perspektíva](angle.webp) · [Zboku](side.webp) · [Detail](detail.webp) · [Výber profilu v konfigurátore](konfigurator.webp)
