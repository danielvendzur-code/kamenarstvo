# Codex 1: 3D jadro – detaily, ktoré firmy spoznajú (nové voľby, nič existujúce sa nesmie zmeniť)

Pracuj podľa `AGENTS.md`. Vetva `codex/jadro-detaily` z aktuálnej `claude/wonderful-carson-k76v0a`, jeden PR
„Jadro – vyryté, laserové a vypuklé ozdoby, rebrá, zošikmenia“. Meníš iba `studio/js/*.js` (hlavne `tvary.js`,
funkcia `tracedDetails`, a `kamen.js`), nie konfigurácie firiem.

## Najdôležitejšie pravidlo
Všetko je **nová voliteľná voľba**. Profil, ktorý ju nepoužije, musí vyzerať **pixel po pixeli rovnako** ako pred
zmenou. Pred prácou a po nej vyrenderuj `index.html?k=vzor` (všetky tvary z katalógu, spredu aj v perspektíve,
1440×900 a 390×844) a porovnaj. Ak sa čokoľvek posunie, oprav to. Porovnanie prilož do PR.

## Čo pridať do `obrys.detaily`
1. **`rytiny[].laser: true`** – laserová kresba / pieskovanie na leštenom kameni: obrázok sa nanesie ako matná svetlá
   kresba (vyššia drsnosť, bez lesku, bez reliéfu), cez priesvitné miesta presvitá kameň. Svetlé miesta obrázka
   = svetlá kresba, tmavé = kameň. Na čiernom aj na červenom kameni musí pôsobiť ako vyleptané, nie ako nálepka.
2. **`rytiny[].vyryte: true`** – ornament vyrytý do kameňa: tieň na hornom ľavom vnútornom okraji, svetlo na dolnom
   pravom (opak `relief`), plocha matná. Hĺbka `hlbka` (predvolene 0.003 m).
3. **`stupne.hrana`** (už existuje ako tenká svetlá čiara pozdĺž rebra) – nahraď ju skutočnou leštenou zrazenou hranou
   rebra (malý bevel 2–3 mm na čelnej hrane každého ustúpeného dielu), aby rebrá mušle čítali ako na fotke. Rovnaké
   API (`{"farba":"seda","sirka":0.005}`), staré správanie ponechaj ako `"styl":"ciara"`.
4. **`stupne.kamen: "<id kameňa>"`** – ustúpené diely z iného kameňa (napr. čierna doska vedľa farebnej stély),
   **zo všetkých strán** (čelo, boky, vrch). Kameň sa berie z katalógu kameňov ako pri `druhyKamen`. Dnes sa to
   obchádza zápornou `svetlost`; tá musí fungovať naďalej.
5. **`skosenie`** – skontroluj kvalitu: hladký nábeh na koncoch, správne normály (žiadne tmavé pruhy), funguje
   aj cez začiatok obrysu a na celom obvode (`"cele": true`). Zošikmená plocha je matnejšia (pílená), nie lesklá.
6. **Podstavec so zaoblenými koncami**: voľba `podstavec.zaoblenie` (polomer v m) – nízky podstavec pod stélou
   s polkruhovými koncami (vidno pri mušliach a plachtách).

## Kontrola pred PR
- `studio/index.html?k=vzor` cez `python3 -m http.server`: v konzole žiadne chyby, 60 fps desktop, 30 fps slabý mobil
  (4× CPU throttling v Playwright), `devicePixelRatio` obmedzený, kreslí sa len pri pohybe.
- Pre každú novú voľbu malá testovacia stránka alebo profil v `studio/klienti/vzor/` (nešifrovaný vzor), screenshot
  spredu a v perspektíve na čiernom aj farebnom kameni.
- Žiadne nové knižnice, žiadny build, žiadne textúry s neistou licenciou.
- Zhrnutie: čo je hotové, čo nie a prečo; pri každej voľbe krátky príklad JSON.
