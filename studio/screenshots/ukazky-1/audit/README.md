# Kontrola vlastných firemných stél

Každý odkaz v tabuľke otvára konkrétnu realizáciu, porovnanie s fotografiou, štyri pohľady v kameni a výber profilu v konfigurátore.

| Model | IoU pred | IoU po |
| --- | ---: | ---: |
| [Kratochvíla · Aurora s pilierom](kratochvila-1/) | 94,23 % | 98,04 % |
| [Kratochvíla · Viscont White](kratochvila-2/) | 82,54 % | 99,00 % |
| [Ružinovská vlna](svdp-1/) | 76,80 % | 98,99 % |
| [Ružinovská lomená stéla](svdp-2/) | 88,06 % | 98,80 % |
| [Berino JH4 · Tulipán](berino-1/) | 85,35 % | 99,24 % |
| [Berino JH8 · rám s pilierom](berino-2/) | 95,50 % | 99,32 % |
| [Senická mäkká vlna](bocan-1/) | 92,51 % | 98,51 % |
| [Senická stéla s krížom](bocan-2/) | 91,32 % | 98,58 % |
| [Andrássy H77 · skosená stéla](andrassy-1/) | 97,01 % | 98,79 % |
| [Andrássy H74 · list](andrassy-2/) | 94,85 % | 98,73 % |

## Ako čítať výsledky

Obrys bol vyznačený na fotografii samostatne. Priestorová geometria konfigurátora sa vyrenderovala na bielom pozadí z odhadnutého uhla záberu. Meria sa celá viditeľná silueta stély nad podstavcom vrátane kamenného piliera, ak je súčasťou realizácie. Oblasti zakryté kvetmi alebo lampášom sa tam, kde to ovplyvňuje okraj, vynechávajú podľa priloženej masky. Čierne pixely v maske hodnotenej oblasti sa do IoU nezapočítavajú.

Pôvodný aj upravený model sa porovnával s tou istou anotáciou a kamerou. Registrácia dovoľuje rovnomerné zväčšenie a posun. IoU je počet spoločných pixelov delený počtom pixelov v zjednotení masiek. Číslo opisuje zhodu s ručne vyznačenou siluetou v použitom pohľade. Tú istú fotografiu sme použili pri doladení geometrie. Malá odchýlka pri vyznačení hrany mení výsledok najmä pri nízkom rozlíšení.

Výška a šírka majú oporu v proporciách na fotografii. Absolútne rozmery, hrúbka, zadná strana, presný profil fazety a kresba konkrétnej žulovej platne sú bez ďalších podkladov len odhady. Fotografia je referenciou aj pri hodnotení sokla, krycej dosky a kontaktu dielov, ale tieto časti sa do IoU stély nezapočítavajú.

[Ďalšie firmy v druhom súvisiacom PR](https://github.com/danielvendzur-code/kamenarstvo/tree/codex/ukazky-1/studio/screenshots/ukazky-1/audit)
