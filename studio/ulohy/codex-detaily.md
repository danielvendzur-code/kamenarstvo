# Codex: detaily z fotiek pre existujúce ukážky (skupiny D1, D2, D3)

Pracuj podľa `AGENTS.md` a `studio/ulohy/codex-ukazky-spolocne.md` (hlavne časť „Detaily z fotky – latka kvality“).
Nerobíš nové firmy. Robíš **existujúce ukážky lepšie**, kým nebudú na úrovni Marstone, P3M, MIBO a Andreastone.
Vetvu založ z `claude/wonderful-carson-k76v0a`; každá skupina má svoju vetvu a jeden PR.

## Kto robí čo (navzájom sa neprekrývate)
- **D1** – vetva `codex/detaily-d1`: andrassy bednar bedrock berino bocan brandersky brutovsky corpus galica granit-pezinok gregus gs-eurostone horvath intergranit itys jkgranit
- **D2** – vetva `codex/detaily-d2`: kalapir kam-la kamex kapa kliestik kothay kratochvila kruzel macko mrk niznik okno petrovic samorin sk-kamen skalica
- **D3** – vetva `codex/detaily-d3`: skorvanek snopko stojka stone stone-industry stonetec svdp ts-lucenec ulicky v-centrum valdo-kam vaterka zoldos
- **Nesiahaj** na andreastone gebo liska marstone mibo mohyla novotny p3m pesko tilas ispa vzor. Tie robí Claude.
- Nemeň spoločný kód (`js/*.js`), iba `klienti/<slug>/config.json` svojich firiem. Ak bez zmeny kódu niečo nejde,
  napíš to do PR ako návrh a model radšej vynechaj.

## Postup pri každej firme
1. Kľúč firmy ti dá zadávateľ v správe k úlohe. Ak ho nemáš, vytvor pre firmu nový náhodný kľúč (starý odkaz tým
   prestane fungovať) a nový odkaz napíš **iba** do záverečnej správy, nie do PR ani do repozitára.
   Config rozšifruj lokálne, nikdy ho necommituj nešifrovaný.
2. Otvor web firmy a nájdi **fotky jej pomníkov spredu** (katalóg na bielom pozadí je najlepší, realizácia z cintorína
   len ak je stéla veľká a spredu). Vyber **2 modely s ornamentom**: bronzový kríž, ruže, ľalia, drapéria,
   pieskovaný rám, vyrezané srdce, strom. Tie firma spozná najrýchlejšie.
3. **Obrys** (`obrys.points`) obkresli z fotky: najprv ju vyrovnaj (základňa vodorovne, prípadne šikmé zrovnanie,
   ak je fotená zboku), stélu oddeľ od pozadia (prah pri bielom pozadí, inak GrabCut s ručnými popredím/pozadím),
   bočnú hranu viditeľnú v perspektíve odrež. Bronz, ktorý vyčnieva, do obrysu kameňa **nedávaj**.
   Kontrola: obrys nakresli späť na fotku a pozri, či sedí po celom obvode (rozdiel do 5 %).
4. **Ornament** (`obrys.detaily.rytiny`) vyrež z tej istej vyrovnanej fotky ako RGBA webp do ~50 kB:
   - svetlá rytina na tmavom kameni: priehľadnosť podľa jasu nad kameňom,
   - bronz/zlato: podľa rozdielu farby od kameňa (vzorka čistého kameňa vedľa), `"kov": true`,
   - pieskovaný rám: nízka sýtosť a vysoký jas oproti farebnej žule,
   - pevné kovové časti (drevený kríž) vyplň celé, aby nemali diery; slabú polopriehľadnosť pod ~0,2 nastav na 0,
     inak ostane okolo ornamentu sivý opar (hlavne tam, kde ornament presahuje kameň).
5. **Dve vrstvy** (srdce pred zadnou stélou, ovál pred zadnou doskou) rieš cez `detaily.stupne` s jednou čiarou
   po hrane prednej vrstvy a `strana`. **Nápis** drž mimo ornamentu cez `textLeft`, prípadne
   `textObrys` + `textPas`, ak má byť vnútri rámu.
6. `kamen` pri profile = kameň z fotky, iba z `katalog.kamene` firmy. Nový profil pridaj aj do `katalog.tvary`,
   inak sa v ukážke neukáže.
7. Config zašifruj späť (tým istým kľúčom, ak si ho dostal, aby odkaz, ktorý firma má, fungoval ďalej).

## Kontrola pred PR (ku každému novému modelu)
- Obrázok **fotka | náš render spredu | perspektíva** vedľa seba. Ak ornament, kríž alebo obrys nesedí, model nedávaj.
- `index.html?k=<slug>#ukazka=<kľúč>`: 1440×900 aj 390×844, výber modelu prepne kameň, náhľad modelu má ornament,
  v konzole nie je žiadna chyba ani 404.
- Do PR: porovnania a zoznam firiem, ktoré si preskočil a prečo (napr. „na webe len ilustračné fotky“).
- Radšej 6 firiem dokonale ako 16 polovične. Firmu bez vlastných fotiek preskoč.
