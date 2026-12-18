# Séria B · pracovné varianty existujúcich ukážok

Výber podľa dostupných fotografií a otvorených meraní zo série B. Poradie rozosielania na 16. decembra zatiaľ nie je potvrdené. Obe stély sú určené výlučne na kontrolu v kópii. Pôvodné šifrované návrhy a odkazy zostávajú v platnosti.

|Stéla|IoU siluety|Medián čela v px|Max. čela v px|Nad 1 px|Neisté / všetky vzorky|
|---|---:|---:|---:|---:|---:|
|[BAHAMA · srdce](bahama/NALEZY.md)|97,66 %|0,97|5,60|81|86 / 249|
|[Belai · vlna](belai/NALEZY.md)|98,33 %|0,76|8,31|527|243 / 1529|

Lokálny render Studio 94ae004 s výškou 1 a hrúbkou 0,145. Bez zmien jadra. Materiály a hĺbky sú skúšobné. Prevod bodov a vrstiev cez geometriaVzor v nadradenom priečinku. Z pôvodnej konfigurácie prevezmi nápisy, textúry, sokel a doplnky. Pred nasadením treba porovnať aj pôvodný variant presne s rovnakou maskou.

Maska z fotografie je ručne vyznačená na štvornásobnej mriežke. Porovnáva sa s alfa kanálom čelného renderu pri prahu 50 % v tom istom výreze. Bez natiahnutia osí. Rozdielový obrázok ukazuje červenou chýbajúcu a tyrkysovou pridanú plochu. Zväčšenie nepridáva detail. Výsledok IoU je približný a nehodnotí vnútornú kresbu ani prierez. Merania v JSON používajú normály s rozstupom do 2,25 px, polovičný prechod v LAB pri ±12 px a neistotu pri ΔE pod 14, okraji alebo bez prechodu. Maximum v kontrola zahŕňa aj vložky. Tabuľka hodnotí iba čelo bez spodnej spojnice. Lokálne maximá môžu zachytiť susednú hranu.
