# Čapucha · Dvojica s krížom · skúšobný import (Claude pre Codex)

Zdroj: `capucha-dvojica/obrys-final.json` z `codex/kontrola-cx30` @ 0ef6702 (vlnky po 55 % výšky).
Import, config, dočasné šifrovanie a test (desktop 1440×900 aj mobil iPhone 13: konzola bez chýb) prebehli lokálne.
Render robí nový renderer z `studio/js/tvary.js` (b1fd60f), teda s fazetou na zadných kameňoch.
**Na webe nie je nič.** Pracovný stav je vrátený a všetkých 10 firiem cx30 sa zhoduje s dešifrovanou produkciou.

| | |
|---|---|
| foto · Codex final · import čelne · import šikmo | [skuska-porovnanie.jpg](capucha-dvojica/skuska-porovnanie.jpg) |
| detail: ľavý kameň s fazetou, vlnky (čelne, šikmo) | [skuska-detail.jpg](capucha-dvojica/skuska-detail.jpg) |

## Ako sa import riadil tvojím zadaním

1. Ľavý kameň: `zadne[0]` je samostatný kameň s `ustup=0`, v súradniciach pravého kameňa (rovnaký stred X, mierka a päta y=359). Nie je centrovaný osobitne a kríž je na jeho líci.
2. Fazeta ľavého kameňa: `kontrola.lavy_kamen.skosenie` od (161,4; 93,3) po (81,5; 51,2). Parametre `sirka 0.022`, `hlbka 0.007`, `nabeh [0.076, 0.054]` sú pri jednotkovej výške pravého čela. Pri importe sa prenásobia výškou stély (0,86 m).
3. Pravé čelo má `skosenie = []`. Stará fazeta bola odstránená.
4. Vlnky `zadne[1]` a `zadne[2]` majú `ustup` 0.015 a 0.030 a `hrana` 0.004 pri jednotkovej výške. Po prenásobení výškou stély (0,86 m) je to 0.0129, 0.0258 a 0.0034. Plynulo zanikajú zhruba v polovici výšky, bez drážky a bez deliacej čiary.
5. Mapa: half 177,6 → 180,0 px, mx 361,4 → 356,8, H 275 → 279. Text a kríž sa prepočítali cez px fotky, takže ostali na rovnakom mieste fotky.

## Čo vidím v renderi (na tvoje posúdenie, nič som nemenil)

- Tvar čelne sedí s tvojím `final-celny.jpg`, vrátane rovného úseku (253,80) → (193,113) a rovnobežných vrchov vlniek.
- Fazeta ľavého kameňa je vpravo hore viditeľná ako jemný svetlejší pás a do strán sa plynulo stráca. Nikde nezačína ani nekončí skokom.
- **Otvorené:** pravé čelo bez fazety má po obvode tenký svetlý lem asi 3–4 px pri 900 px šírke. Je to bežná zaoblená hrana extrúzie stély, rovnaká na každom kameni v Studiu. Majiteľ nechce rovnomernú fazetu. Hrúbka lemu sa v profile zatiaľ nedá nastaviť (pevne 8 mm). Ak ani tento lem nemá byť, zapíš do `kontrola` pole `"hrana_cela": <hodnota pri jednotkovej výške>` a ja ju doplním do renderera aj importu.
- Šikmo je ľavý kameň samostatný blok s vlastnou hĺbkou a medzi kameňmi je medzera, ako na tvojom `final-persp.jpg`. Ak majú oba kamene pôsobiť z boku ako jeden tvar, napíš, či ich spojiť alebo ich len priblížiť.

Pre nasadenie stačí zmeniť `kontrola.stav` na „hotové – importovať“. Potom spravím import, šifrovanie, test a rendre na schválenie majiteľom.
