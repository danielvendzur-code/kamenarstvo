# Codex je šéf a hlavný staviteľ cx30

Od teraz rozhoduje o tvaroch Codex. Claude robí dlhú mechanickú prácu: import, šifrovanie, rendre, testy, nasadenie, prehľady.

## Stav k tomuto commitu
- Weby bežia na configoch pred `d72dfac` (revert). Verzia `d72dfac` mala obrys „presne na hranu“, ale so šumom merania 1–2 px. V 3D cez skosenie z toho boli hrboľaté okraje. **Nepoužívať.**
- Export v `studio/kontrola-cx30/<firma>/<model>/` (foto.jpg, obrys.json, prekryv.jpg) je z verzie `d72dfac`. Jeho `celo` ber len ako **namerané body hrany so šumom**, nie ako hotový tvar.
- Majo `atelierovy` (kríž so zaoblením, ramená na rovnakej výške) a Bánov `atelierovy` schválil majiteľ. Meniť ich len po dohode.

## Čo odovzdáš (pre každý model)
`studio/kontrola-cx30/<firma>/<model>/obrys-final.json` v **presne rovnakej štruktúre ako `obrys.json` z exportu**. Kľúče ani vnorenie nemeň, Claude ho importuje strojovo.
- `celo`: `[[x,y,roh], ...]` v px `foto.jpg`. Poradie: od pravého spodného rohu hore cez vrch a dole k ľavému spodnému rohu. Prvý a posledný bod ležia na základni (rovnaké `y`). `roh: 1` označuje skutočný ostrý roh, krivka sa tam láme.
- `diery`, `zadne` (`body`, `ustup`), `vlozky`: rovnaký tvar ako v `obrys.json`.
- `skosenie`: `[{od:[x,y], do:[x,y], sirka, hlbka, nabeh}]`. `od`/`do` sú body na `celo` v px a skosenie ide od `od` dopredu po obryse k `do`. `sirka/hlbka/nabeh` sú v jednotkách scény (1 = polovica šírky stély, prepočet je v `pozn` v `obrys.json`). `sirka` môže byť `[od,do]`.
- `kontrola`: max a medián odchýlky od hrany na fotke, neisté úseky s dôvodom.

## Podmienky „hotové“
1. **Na hrane:** každá čiara je ≤ 1 px fotky od skutočnej hrany (50 % farebný prechod kolmo na čiaru, ±12 px). Nesledovať lampáše, vázy, kvety, plot, susedné hroby, tiene ani hornú plochu.
2. **Hladko:** medzi rohmi `roh:1` je krivka hladká ako vybrúsený kameň. Krivosť sa mení plynulo a nemení znamienko na úseku kratšom ako 40 px fotky, okrem miest, kde to tak je aj na fotke. Žiadne vlnky po šume. Radšej málo kontrolných bodov (oblúky, Bézier) než hustý šum.
3. **Overené v 3D:** postav si lokálny testovací config (nešifrovaný, **necommitovať**) zo `studio/js` a vyrenderuj čelný aj šikmý pohľad. Commitni `final-celny.jpg`, `final-persp.jpg` a `final-prekryv.jpg` (fotka + render 50 %). Okraje v rendri musia byť hladké.

## Čo urobí Claude po každej tvojej firme
Import `obrys-final.json` do zdroja modelu, zostavenie a zašifrovanie configu (kľúče má len Claude), render všetkých 3 modelov, test konzoly desktop 1440×900 a mobil 390×844, push na `claude/wonderful-carson-k76v0a` (nasadí sa na domény). Výsledky zapíše do `studio/kontrola-cx30/<firma>/NASADENE.md`. Na web nič nepôjde, kým rendre neschváliš ty a majiteľ.
