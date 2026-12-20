# Dot · CX50 · prvé tri firmy

Pracuj vo vlastnom strome `/workspace/dot-cx50` na vetve `dot/cx50-modely`. Východisko je `f788ccf`. Pred prácou prečítaj `AGENTS.md`, `studio/PLAN.md` a `studio/ulohy/metodika-modelov.md`.

Priprav deväť vlastných 3D modelov podľa predlôh nižšie. Začni Kameou 01. Najskôr na nej over celý postup vrátane renderov. Potom dokonči zvyšné dva modely firmy a pokračuj ďalšou firmou.

## Rozdelenie práce

- Dot má Kameu, GRANITE Slovakia a Kamkostav Martin. Úpravy ukladaj do `studio/klienti/{kamea,granite-slovakia,kamkostav}/` a denník do `studio/ulohy/dot-cx50/`. Po každej firme samostatný commit.
- Codex ďalej upravuje CX40 a spoločný renderer. Neupravuj iné firmy, spoločné JS, CSS, katalóg, koreň projektu ani zdieľaný náhľad. Ak chýba funkcia renderera, zapíš ku konkrétnemu modelu potrebnú zmenu a pokračuj ďalším. Lokálny server spúšťaj zo svojho priečinka studio na voľnom porte, napríklad 8795.
- Fotky, pracovné konfigurácie, privátne odkazy, kľúče, snímky a PDF nechaj mimo Gitu v `/workspace/kontrola-ukazok/DOT-CX50/`. V repozitári ponechaj iba šifrované klientské dáta, šifrovanú galériu a poznámky bez osobných údajov. Neposielaj e-maily, neplánuj ich a nič nenasadzuj.

## Zadanie pre firmy

1. **Kamenárstvo Kamea** · [galéria](https://kamenarstvokamea.sk/galeria). Pri 01 oddeľ ľavý bok od čela a meraj oblúk po korekcii perspektívy. Na 07 je cieľom čierna stéla vpravo. Pri 20 zachovaj sklon hornej hrany aj polohu kríža.
2. **GRANITE Slovakia** · [jednohroby](https://www.graniteslovakia.sk/kamenarstvo-fazekas/jednohroby/). Na 02 oddeľ susedný hrob a vázu. Na 10 zmeraj stupne a rozdiel výšok. Na 14 odlíš kríž a stélu od náhrobku v pozadí. Vlnu na krycej doske zachyť aj v celej zostave.
3. **Kamkostav Martin** · [galéria](https://kamkostav.sk/galeria/). Na 02 kontroluj výrez pri kríži, pri 22 biele srdce, plastiku a otvor aj zboku. Pri 27 skontroluj bočné stĺpiky a materiál dosky.

Pred výrobou každej ukážky over na webe firmy kontakt, e-mail, logo a pôvod fotografií. Over duplicity medzi klientmi. História oslovení zatiaľ nie je potvrdená. Nejasný model radšej nahraď inou realizáciou tej istej firmy a uveď dôvod aj zdroj.

## Kontrola a odovzdanie

1. Na fotke najprv samostatne odčítaj čelo, fazetu, bočné vrstvy, výrezy a reliéfy. Pri šikmej fotke zdokumentuj perspektívu. Prekrytie zarovnaj pevnými bodmi a jednotnou mierkou. Nepreberaj mená, portréty ani dátumy.
2. Krivky vytvor z malého počtu riadiacich bodov. Vlnám daj skutočný prierez, hladké napojenie a rovnakú žulu ako na predlohe. Rytiny vybrús do povrchu. Skontroluj pravý horný roh, spodok, hrúbku hrán, tiene a priechodnosť otvorov.
3. Na každú firmu priprav tri unikátne profily, logo, farby a tlačidlá podľa jej webu. Over zmenu kameňa, meno a dlhý nápis mimo ozdôb, jednohrob, dvojhrob a načítanie náhľadov v druhom kroku.
4. Odovzdaj ku každému modelu originál, čelný a šikmý render, prekrytie 50 %, detail najťažšej časti a celý hrob. Pri jasnej hrane cieli na odchýlku do 1 px fotky. Zaznamenaj maximum, medián a neisté úseky. Odhad hĺbky z jednej fotky označ. Kým sú viditeľné štrbiny, prieniky nápisov alebo hrbole, model opravuj.
5. Pre každú firmu priprav súkromné PDF na mobil a uveď stav v denníku. Výsledok odovzdaj na kontrolu bez zlúčenia do produkcie.

## Pôvodné predlohy

Lokálne kópie sú v priečinku `predlohy/` mimo repozitára. V inom prostredí použi priame odkazy.

- [kamea-01.jpg](https://kamenarstvokamea.sk/img/gallery/large/163_2.jpg) · 768 × 1024 px
- [kamea-07.jpg](https://kamenarstvokamea.sk/img/gallery/large/180_2.jpg) · 768 × 1024 px
- [kamea-20.jpg](https://kamenarstvokamea.sk/img/gallery/large/174_2.jpg) · 768 × 1024 px
- [granite-slovakia-02.jpg](https://graniteslovakia.sk/wp-content/uploads/2023/03/Jednohroby-003-GRANITE-Slovakia.jpg) · 1200 × 1423 px
- [granite-slovakia-10.jpg](https://graniteslovakia.sk/wp-content/uploads/2023/03/Jednohroby-011-GRANITE-Slovakia.jpg) · 1200 × 677 px
- [granite-slovakia-14.jpg](https://graniteslovakia.sk/wp-content/uploads/2023/03/Jednohroby-015-GRANITE-Slovakia.jpg) · 1200 × 900 px
- [kamkostav-02.jpg](https://kamkostav.sk/files/k25.webp) · 899 × 1599 px
- [kamkostav-22.jpg](https://kamkostav.sk/files/k4.webp) · 711 × 800 px
- [kamkostav-27.jpg](https://kamkostav.sk/files/k35.webp) · 600 × 800 px
