# Codex D: 5 nových ukážok – celé Slovensko

Najprv si prečítaj `studio/ulohy/codex-ukazky-spolocne.md` a dodrž ho celé. Potom dodrž aj pravidlá nižšie –
sú to pripomienky zadávateľa zo 5. 12. a majú prednosť.

- Kraj: **ľubovoľný na Slovensku**, iba firmy, ktoré ešte nemáme (zoznam nižšie). Over aj všetky vetvy `codex/*`, `studio-*`, `claude/*`.
- Počet: **5 firiem**, každá s **3 vlastnými modelmi** podľa jej fotiek. Radšej 4 dokonalé ako 5 priemerných.
- Vetva: `codex/ukazky-d` z aktuálnej `claude/wonderful-carson-k76v0a`, jeden PR „Ukážky D – päť nových kamenárstiev“.
- Už existujúce firmy (nerob znova): andrassy andreastone angelo bahama bednar bedrock belai benko berino blasko bocan
  brandersky brutovsky budaj chovanec corpus culik dalibor-manis eurokamenarstvo fabo fabry fazekas funiak galica gatial
  gebo granit-pezinok graniti gregus gs-eurostone havlik helczman hornak horvath husar idealstone intergranit ispa itys
  jkgranit kalapir kam-la kam-man kamenarstvo-kosice kamenarstvo-spis kamex kampol kamstav kapa kastone kb kliestik
  klkamenarstvo kothay kratochvila kredatus krnac kruzel kusnir limex liska macko marini marsil marstone mibo michalov
  mohyla monument mrk niznik novogranit novotny okno omega p3m pesko petrovic pikas pogranit puskar ramaja riedl rogansky
  rovnan saca samorin sk-kamen skalica skorvanek slovkam snopko stakas stojka stone stone-industry stonel stonetec svdp
  takac tilas timak ts-lucenec ulicky urnovehroby v-centrum valdo-kam vaterka vimax vzor wolf zoldos

## Pravidlá zo 5. 12. (zadávateľ ich vrátil na prerobenie – nesmú sa opakovať)
1. **Žiadne hrbole na obryse.** Obrys (`obrys.points`, body `[x, y, c]`, x −1…1, y 0…1) nekresli hustými bodmi z detekcie hrán: renderer ich spája Catmull-Rom
   krivkou a každý šum je hrbol. Medzi ostrými rohmi (`c: 1`) daj **riedke, rovnomerne rozložené body** (asi každých
   6 % výšky), oblúky vyhlaď. Ostrý roh len tam, kde je na fotke naozaj roh. Vrchol oblúka nie je roh.
2. **Presné mapovanie.** Obrys a každý detail (kríž, ornament, stupne, ryhy) prekresli cez vyrovnanú fotku a urob
   prekrytie: fotka + nakreslený obrys + body. Do PR prilož pri každom modeli toto prekrytie a fotku vs. render spredu.
   Ak sa obrys od hrany kameňa odchyľuje viac ako 1 % šírky, oprav ho.
3. **Vyryté ≠ vypuklé ≠ laserom kreslené.** Na fotke rozlíš:
   - **laserová kresba / pieskovanie** (svetlá kresba na povrchu, cez ktorú presvitá kameň): ornament z fotky,
     alfa podľa toho, o koľko je miesto svetlejšie než okolitý kameň, **bez** `relief`; žiadna plná biela plocha;
   - **vyryté** (do kameňa): bez `relief`, tieň na hornom ľavom vnútornom okraji;
   - **vypuklé / bronz**: `relief` alebo `kov: true`.
4. **Žiadne diery a fľaky v ornamente.** Výrez z fotky nesmie mať čierne štvorčeky, vytrhnuté miesta ani ostré
   hrany po prahovaní. Masku uzavri a vyhlaď, ale nevymaž kresbu vnútri.
5. **Kameň podľa fotky**: farba, kresba a smer žilkovania (`smer` v stupňoch, `mierkaZrna`, `zosvetlenie`).
   Pruhovaný kameň s pásmi šikmo ako na fotke, zrnitý jemne zrnitý. Porovnaj render s fotkou vedľa seba.
6. **Diel z iného kameňa** (napr. čierna doska vedľa farebnej stély) musí mať ten kameň **aj z boku a zhora**,
   nielen spredu. Ak to jadro nevie, použi `stupne.svetlost` so zápornou hodnotou (stmavenie) alebo to napíš do zhrnutia.
7. **Zošikmené hrany a rebrá**: ak má kameň na fotke zrazenú hranu (svetlý pás po okraji), daj `skosenie`;
   ak má rebrá mušle, daj `stupne` s `hrana` (svetlá hrana rebra), nie bledé `svetlost`.
8. Pri každom modeli, ktorý si nie si istý, napíš do zhrnutia **čo presne** a prečo – zadávateľ to skontroluje.

## Výstup
- PR s 5 firmami, pri každom modeli: prekrytie obrysu, fotka vs. render spredu aj v perspektíve.
- Kľúče a odkazy (`https://<slug>.mojchatbot.sk/#ukazka=<kľúč>`) iba do záverečnej správy pre zadávateľa.
- Zhrnutie: čo je hotové, čo nie a prečo.
