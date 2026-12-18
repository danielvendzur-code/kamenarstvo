# CX30 · podklady na zapracovanie

Každý návrh patrí k pôvodnému súboru v rovnakom priečinku. Súradnice sú v px foto.jpg. Zachovaj poradie dielov a pôvodný prevod šírky a hĺbky skosenia podľa poľa pozn. Pri vrchole [x, y, 1] zachovaj ostrý roh. Dvojice [x, y] bez príznaku sú pôvodný formát pomocných ciest.

Kontrola 69 ciest zahŕňala platnosť polygónov, hranice fotografie a maximálny krok 4 px medzi po sebe zapísanými bodmi. Z 32 283 bodov je 9 275 na presných pôvodných súradniciach. Na 216 úsekoch zostali pôvodné rozostupy pod 2 px, aby sa zachovali dobré body. Uzavretie päty čela zostáva podľa pôvodného formátu.

[Meranie pred opravami](SUHRN.md) · [Kontrola po importe a dva lokálne testy](PRE-CLAUDE.md)

Fotografická projekcia obsahuje aj perspektívu. Pred prenosom sklonov do modelu over kameru, najmä pri pilieri. Neprepisuj novšiu geometriu zo starého exportu. Po zapracovaní porovnaj nový render, priezory, šírku faziet a vrstvy s pôvodnou fotografiou. Žiadny návrh zatiaľ nemá súhlas na odoslanie.

| Firma | Model | Podklady | Zmenené miesto alebo neistota |
|---|---|---|---|
| orth | Stéla so stuhami (P82) | [JSON](orth/atelierovy/obrys-opraveny.json) · [prekrytie](orth/atelierovy/prekryv-opraveny.jpg) · [foto](orth/atelierovy/foto.jpg) | Pravé konce spodnej stuhy a nadväzujúci bok. Spodok je orezaný. |
| orth | Stéla s ľaliou | [JSON](orth/orth-lalia/obrys-opraveny.json) · [prekrytie](orth/orth-lalia/prekryv-opraveny.jpg) · [foto](orth/orth-lalia/foto.jpg) | Nábeh pravého ramena a priehlbina medzi ľavými lupeňmi. |
| orth | Stéla so srdcom (P75) | [JSON](orth/orth-srdce/obrys-opraveny.json) · [prekrytie](orth/orth-srdce/prekryv-opraveny.jpg) · [foto](orth/orth-srdce/foto.jpg) | Priezor pod srdcom vrátane úzkeho pravého konca. |
| udavske | Plamenné krídla s krížom | [JSON](udavske/atelierovy/obrys-opraveny.json) · [prekrytie](udavske/atelierovy/prekryv-opraveny.jpg) · [foto](udavske/atelierovy/foto.jpg) | Spodné oblúky krídel, vnútorné boky a kríž. Lokálny test je v priečinku. |
| udavske | Blok s krížom a oblúkom | [JSON](udavske/udavske-obluk/obrys-opraveny.json) · [prekrytie](udavske/udavske-obluk/prekryv-opraveny.jpg) · [foto](udavske/udavske-obluk/foto.jpg) | Driek a medzera pri oblúku. Horný polkruh zostal zachovaný. |
| udavske | Kríž so šošovkou | [JSON](udavske/udavske-sosovka/obrys-opraveny.json) · [prekrytie](udavske/udavske-sosovka/prekryv-opraveny.jpg) · [foto](udavske/udavske-sosovka/foto.jpg) | Dolné časti oboch priezorov a ostré rohy kríža. |
| sanik | Oblá stéla s krížom a stuhou | [JSON](sanik/atelierovy/obrys-opraveny.json) · [prekrytie](sanik/atelierovy/prekryv-opraveny.jpg) · [foto](sanik/atelierovy/foto.jpg) | Previs pod ramenom kríža a obidva oblúky pri päte. |
| sanik | Vlna s prehodenou stuhou | [JSON](sanik/sanik-stuha/obrys-opraveny.json) · [prekrytie](sanik/sanik-stuha/prekryv-opraveny.jpg) · [foto](sanik/sanik-stuha/foto.jpg) | Krátky schod napravo, spodná stuha a napojenie na sokel. |
| sanik | Trojitá vlna | [JSON](sanik/sanik-vrstvy/obrys-opraveny.json) · [prekrytie](sanik/sanik-vrstvy/prekryv-opraveny.jpg) · [foto](sanik/sanik-vrstvy/foto.jpg) | Rozstupy zadných listov pri nástupe a pri zbiehaní. |
| puchov | Červená stéla so šikmou stuhou | [JSON](puchov/atelierovy/obrys-opraveny.json) · [prekrytie](puchov/atelierovy/prekryv-opraveny.jpg) · [foto](puchov/atelierovy/foto.jpg) | Dolný koniec svetlej vložky a pravý bok pri päte. |
| puchov | Kvapka s plameňom a krížom | [JSON](puchov/puchov-plamen/obrys-opraveny.json) · [prekrytie](puchov/puchov-plamen/prekryv-opraveny.jpg) · [foto](puchov/puchov-plamen/foto.jpg) | Prechod pravého boku pri figúrke. Časť zakrytá ozdobou je neistá. |
| puchov | Vlna s ružou a krížom | [JSON](puchov/puchov-vlna/obrys-opraveny.json) · [prekrytie](puchov/puchov-vlna/prekryv-opraveny.jpg) · [foto](puchov/puchov-vlna/foto.jpg) | Plynulý dobeh vlny vpravo. Kvetmi zakrytá päta bez zmeny. |
| majo | Hruška s krížom a lístkom | [JSON](majo/atelierovy/obrys-opraveny.json) · [prekrytie](majo/atelierovy/prekryv-opraveny.jpg) · [foto](majo/atelierovy/foto.jpg) | Otvor pod pravým ramenom a dolný ľavý bok. Porovnaj s novším exportom. |
| majo | Stupňovaný štít | [JSON](majo/majo-schody/obrys-opraveny.json) · [prekrytie](majo/majo-schody/prekryv-opraveny.jpg) · [foto](majo/majo-schody/foto.jpg) | Horné schody a dobeh zadného listu pri päte. |
| majo | Štít s hrotom | [JSON](majo/majo-stit/obrys-opraveny.json) · [prekrytie](majo/majo-stit/prekryv-opraveny.jpg) · [foto](majo/majo-stit/foto.jpg) | Dva šikmé stupne vľavo a ich napojenie na listy. |
| banov | Stéla so svetlými krídlami | [JSON](banov/atelierovy/obrys-opraveny.json) · [prekrytie](banov/atelierovy/prekryv-opraveny.jpg) · [foto](banov/atelierovy/foto.jpg) | Zbiehanie pravých krídel a bok pod nimi. Časť zakrýva soška. |
| banov | Vlna s bočným listom | [JSON](banov/banov-list/obrys-opraveny.json) · [prekrytie](banov/banov-list/prekryv-opraveny.jpg) · [foto](banov/banov-list/foto.jpg) | Horný schod a nábeh ľavého listu. |
| banov | Plameň so stuhami | [JSON](banov/banov-plamen/obrys-opraveny.json) · [prekrytie](banov/banov-plamen/prekryv-opraveny.jpg) · [foto](banov/banov-plamen/foto.jpg) | Tri samostatné zárezy a zhodné hrany vložiek. |
| capucha | Vlna so zlatými linkami | [JSON](capucha/atelierovy/obrys-opraveny.json) · [prekrytie](capucha/atelierovy/prekryv-opraveny.jpg) · [foto](capucha/atelierovy/foto.jpg) | Nástupy pravých listov. Hĺbku over v perspektíve. |
| capucha | Dvojica s krížom | [JSON](capucha/capucha-dvojica/obrys-opraveny.json) · [prekrytie](capucha/capucha-dvojica/prekryv-opraveny.jpg) · [foto](capucha/capucha-dvojica/foto.jpg) | Ľavý vrchol a dobeh k medzere. Odstránené prekrytie hrany pri päte. |
| capucha | Štít s vrstvami | [JSON](capucha/capucha-oblak/obrys-opraveny.json) · [prekrytie](capucha/capucha-oblak/prekryv-opraveny.jpg) · [foto](capucha/capucha-oblak/foto.jpg) | Dva ľavé listy v súradniciach fotky. Nepouži rozšírenie 1,18× druhýkrát. |
| pripko | Strom rodiny s mesiacom | [JSON](pripko/atelierovy/obrys-opraveny.json) · [prekrytie](pripko/atelierovy/prekryv-opraveny.jpg) · [foto](pripko/atelierovy/foto.jpg) | Spád strechy a dolný pravý oblúk končiaci na sokli. |
| pripko | Svetlý oblúk s krížom | [JSON](pripko/pripko-oblucik/obrys-opraveny.json) · [prekrytie](pripko/pripko-oblucik/prekryv-opraveny.jpg) · [foto](pripko/pripko-oblucik/foto.jpg) | Zúženie svetlého pásu pri pravom dolnom rohu. |
| pripko | Zlatá vŕba s krížom | [JSON](pripko/pripko-vrba/obrys-opraveny.json) · [prekrytie](pripko/pripko-vrba/prekryv-opraveny.jpg) · [foto](pripko/pripko-vrba/foto.jpg) | Ľavý výrez a prechod do zvislého úseku. |
| piestany | Vlna so zlatým krížom | [JSON](piestany/atelierovy/obrys-opraveny.json) · [prekrytie](piestany/atelierovy/prekryv-opraveny.jpg) · [foto](piestany/atelierovy/foto.jpg) | Oba boky nad soklom a plynulý pravý koniec hornej hrany. |
| piestany | Dve krídla | [JSON](piestany/piestany-kridla/obrys-opraveny.json) · [prekrytie](piestany/piestany-kridla/prekryv-opraveny.jpg) · [foto](piestany/piestany-kridla/foto.jpg) | Pravý bok a napojenie svetlého lemu pri päte. |
| piestany | Vrstvené dosky s dvojkrížom | [JSON](piestany/piestany-stupne/obrys-opraveny.json) · [prekrytie](piestany/piestany-stupne/prekryv-opraveny.jpg) · [foto](piestany/piestany-stupne/foto.jpg) | Výška schodov a nábeh oboch zadných listov. |
| zlate-moravce | Šikmá stéla so zlatým krížom | [JSON](zlate-moravce/atelierovy/obrys-opraveny.json) · [prekrytie](zlate-moravce/atelierovy/prekryv-opraveny.jpg) · [foto](zlate-moravce/atelierovy/foto.jpg) | Ľavý hrot, priamy nábeh a prechod do oblúka. |
| zlate-moravce | Svetlý pilier s krížom | [JSON](zlate-moravce/zm-pilier/obrys-opraveny.json) · [prekrytie](zlate-moravce/zm-pilier/prekryv-opraveny.jpg) · [foto](zlate-moravce/zm-pilier/foto.jpg) | Rovné boky piliera a pravej hrany v projekcii. Pred výrobou odlíš sklon kamery. |
| zlate-moravce | Čierna vlna | [JSON](zlate-moravce/zm-vlna/obrys-opraveny.json) · [prekrytie](zlate-moravce/zm-vlna/prekryv-opraveny.jpg) · [foto](zlate-moravce/zm-vlna/foto.jpg) | Vrch a dobeh vlny. Dolný roh za lampou zostal pôvodný. |
