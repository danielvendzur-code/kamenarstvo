# Zadanie pre Codex – druhá kontrola modelov cx30 (dnes na odoslanie)

Prečítaj `AGENTS.md`. **Nemeň** `studio/klienti/*` (konfigurácie sú zašifrované), `studio/js/*` ani súbory v koreni.
Výstup je **meranie a presná oprava v pixeloch fotky**, nie nový model. Opravy do modelov zapracuje Claude.

## Čo máš k dispozícii
Pre každý model `studio/kontrola-cx30/<firma>/<model>/`:

| súbor | obsah |
|---|---|
| `foto.jpg` | výrez firemnej fotky. **Všetky súradnice v zadaní aj v tvojej odpovedi sú v pixeloch tohto súboru** (x doprava, y nadol). |
| `obrys.json` | aktuálny model v px tejto fotky: `celo` = obrys čela `[x,y,roh]` (roh 1 = ostrý), `zadne` = zadné listy/krídla, `vlozky`, `diery` (priehľady), `skosenie` = pás fazety (od/do, šírka). |
| `prekryv.jpg` | `obrys.json` nakreslený na fotke: červená čelo, žltá zadné listy, modrá vložky, azúrová diery. |
| `render.jpg` | skutočný render projektu spredu (rovnaký materiál a svetlo ako v konfigurátore). |
| `maska-3d.png` | čierna silueta z 3D scény spredu (vrátane priehľadov). |
| `persp.jpg` | render v perspektíve – kontrola vrstiev, hrúbok a skosení. |

Pozor: render je kamera spredu, fotka je často mierne zhora alebo zboku. Vrch hrúbky dosky viditeľný na fotke **nie je** chyba obrysu. Ak má `obrys.json` pole `pozn_foto` (fotka šikmo, model zámerne rozšírený), riaď sa ním – body sú už prepočítané na fotku.

## Postup (presne podľa pravidiel kontroly)
1. Na `foto.jpg` si sám, **bez bodov z obrys.json**, odčítaj vonkajší obrys (červená), vnútornú hranu fazety (modrá) a hranice vrstiev (žltá); neisté úseky prerušovane. Odlesk ani žilu nepovažuj za rez.
2. Zarovnaj `maska-3d.png` na fotku **iba posunom a jednou mierkou** podľa nezmenených bodov (sokel/päta, zvislý bok, roh) – nie podľa opravovaného miesta. Nenaťahuj zvlášť X a Y.
3. Spočítaj IoU celej siluety a odchýlku každej označenej hrany v px fotky s intervalom neistoty.
4. **Skosenie**: v 5/25/50/75/95 % dĺžky pásu a tesne pri rohoch zmeraj kolmo na obrys šírku pásu na fotke vs. v `render.jpg`.
5. **Tvar**: polohy vrcholov a sediel, šírky v 10/25/50/75/90 % výšky, ľavý a pravý bok zvlášť. Opravu navrhni len pre chybný úsek: dva body mimo chyby, kde tvar sedí, a medzi nimi nové body (Bézier/spline), ostré rohy ponechaj ostré.
6. **Vrstvy/krídla**: v 40/25/15/8/3 % výšky nad soklom súradnice všetkých viditeľných hrán zvonka dnu a šírky jednotlivých pásov. Kde list zaniká za čelom, zapíš miesto zániku.
7. Hrebeň zakrivenia čela – nové opačné špičky bez opory vo fotke sú chyba.

## Odovzdanie
Jeden súbor `studio/kontrola-cx30/<firma>/NALEZY.md`, ku každému modelu tabuľka:

`Miesto | údaj z fotky ± neistota (px) | model teraz (px) | navrhnutá oprava (body v px fotky) | čo zostáva neisté`

Ak model sedí (všetky hrany v intervale neistoty, IoU ≥ 97 %), napíš **„OK na odoslanie“**. Prilož prekrytie a hrebeň (jpg do toho istého priečinka). Jedna vetva, jeden PR, nič necommituj mimo `studio/kontrola-cx30/`.

## Rozdelenie (dnes)
- **Codex – všetkých 10 firiem**, poradie: `orth`, `udavske`, `sanik`, `puchov` (Kučera), `majo`, potom `banov`, `capucha`, `pripko`, `piestany` (Horváth), `zlate-moravce`.
- Claude súbežne opravuje modely podľa tvojich nálezov (druhá firma od konca zoznamu), takže nálezy commituj priebežne po každej firme.
- V každej firme najprv model `atelierovy` – ten sa zobrazí ako prvý.
- Ak v priečinku chýba `render.jpg`/`maska-3d.png`/`persp.jpg`, urob `git pull` (dopĺňajú sa) a medzitým rob krok 1 (obrys z fotky).

## Na konci
Súbor `studio/kontrola-cx30/SUHRN.md`: pre každú firmu jeden riadok `firma | model | OK na odoslanie / treba opraviť | IoU | najväčšia odchýlka (px)`.
