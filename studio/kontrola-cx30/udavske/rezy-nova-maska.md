# Udavské po oprave normál • 5ceb1cf

Staré kompenzácie z navrh-codex.json nepoužiť. Návrh pre Claude je stĺpec Δx v px foto.jpg pre jednotlivé okraje otvorených medzier zľava doprava. Pred prenesením odrátať spoločný posun oboch hrán od náklonu fotky. Pri y=400 rozšíriť medzery ateliérového o približne 7 a 5 px, oblúka o približne 19 px. Šošovka má pri y=400 rozdiel v šírke len okolo 1 px, pri hornom napojení treba skontrolovať valček a odlesk.

Maska 900 × 1100, prah 128, sokel od prvého riadka širšieho než 760 px vynechaný. Jedna mierka z výšky čela, päta a stred rozsahu X. Bez korekcie perspektívy. Prechody 50 % LAB vodorovne v uvedenom riadku, lokálny odhad neistoty ±1 px pri ΔE ≥ 30, inak ±3 px. Nezahŕňa perspektívu a neistotu zarovnania masky (kvantovanie zhruba pol pixela). Kolmé merania v CSV.

|Model|y|hrana|x foto|ΔE|x masky v px foto|Δx|
|---|---:|---:|---:|---:|---:|---:|
|atelierovy|340|1|372.70 ± 1|49.4|384.42|-11.72|
|atelierovy|340|2|393.49 ± 1|62.3|398.81|-5.33|
|atelierovy|340|3|433.57 ± 1|64.0|437.19|-3.62|
|atelierovy|340|4|452.13 ± 1|45.6|451.58|+0.55|
|atelierovy|400|1|371.91 ± 1|42.0|385.38|-13.47|
|atelierovy|400|2|392.34 ± 1|45.6|398.81|-6.47|
|atelierovy|400|3|431.63 ± 1|60.9|437.19|-5.56|
|atelierovy|400|4|450.10 ± 1|42.1|450.62|-0.52|
|atelierovy|460|1|370.81 ± 1|59.3|383.46|-12.65|
|atelierovy|460|2|391.19 ± 1|54.5|398.81|-7.62|
|atelierovy|460|3|429.71 ± 1|43.4|437.19|-7.48|
|atelierovy|460|4|447.69 ± 1|55.2|452.54|-4.85|
|udavske-obluk|270|1|268.26 ± 3|22.4|275.51|-7.25|
|udavske-obluk|270|2|298.96 ± 1|31.4|297.68|+1.28|
|udavske-obluk|340|1|274.87 ± 3|24.2|280.86|-5.99|
|udavske-obluk|340|2|303.91 ± 1|33.6|298.45|+5.46|
|udavske-obluk|400|1|287.12 ± 3|21.4|290.04|-2.91|
|udavske-obluk|400|2|318.20 ± 1|47.0|302.27|+15.93|
|udavske-sosovka|270|1|286.34 ± 1|52.5|280.95|+5.39|
|udavske-sosovka|270|2|293.36 ± 3|18.9|300.56|-7.20|
|udavske-sosovka|270|3|328.56 ± 1|30.9|333.25|-4.68|
|udavske-sosovka|270|4|348.57 ± 3|16.9|360.21|-11.65|
|udavske-sosovka|340|1|276.28 ± 1|51.3|276.04|+0.23|
|udavske-sosovka|340|2|298.10 ± 1|34.1|300.56|-2.46|
|udavske-sosovka|340|3|330.00 ± 3|26.0|333.25|-3.24|
|udavske-sosovka|340|4|356.55 ± 1|32.4|365.12|-8.57|
|udavske-sosovka|400|1|280.12 ± 1|63.6|282.58|-2.46|
|udavske-sosovka|400|2|299.34 ± 1|64.8|300.56|-1.22|
|udavske-sosovka|400|3|331.24 ± 1|47.3|333.25|-2.01|
|udavske-sosovka|400|4|352.12 ± 3|22.1|355.31|-3.20|
