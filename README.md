# masakra.sk

Web MASAKRA: statický web, ktorý sa skladá z jednoduchých textových súborov.

## Ako to funguje
- `src/projects/<nazov>/index.md`: jeden projekt = jeden priečinok. Hore sú údaje (názov, klient, rok, rozsah, obrázky), dole text rozdelený nadpismi `## Nadpis`.
- Fotky projektu sa dávajú do toho istého priečinka (ideálne `.webp`, šírka 1920 až 2400 px).
- Obrázok cez celú šírku môže mať vedľa seba väčšie verzie s príponou `-w<šírka>` v názve, napríklad `01-logo.webp` (1920 px), `01-logo-w2880.webp` a `01-logo-w3840.webp`. V `index.md` sa píše len základný názov. Build z nich sám zloží `srcset`, takže väčší súbor si stiahne iba hustý displej (MacBook, 4K, 5K); bežný monitor a mobil ostávajú pri základnom. Všetky verzie musia byť ten istý výrez v rovnakom pomere strán a väčšia má zmysel len z vektorového alebo dosť veľkého zdroja, nie zväčšením malého obrázka.
- `src/site.json`: kontakt, klienti v úvode, cena „od“, poradie identít na domovskej stránke.
- `src/texts.json`: všetky texty webu (nadpis, ponuka, o mne, referencia, formulár), blok `sk` a blok `en`.
- Po každom uložení do vetvy `main` sa web sám zostaví a zverejní (GitHub Actions, GitHub Pages).

## Jazyky
- Slovenčina je hlavná (masakra.sk/), angličtina beží pod masakra.sk/en/. Prepínač SK / EN je v hlavičke a vždy vedie na tú istú stránku v druhom jazyku. Staré adresy `/sk/…` presmerujú na nové.
- Anglický text projektu je v `index.md`, slovenský v `index.sk.md`. V slovenskom stačí uviesť to, čo sa prekladá (category, tag, industry, scope, summary, `alts` s popismi obrázkov) a text pod čiarou. Obrázky a ostatné údaje sa berú z `index.md`.

## Domovská stránka
- Úvod: nadpis `h1` v `texts.json` (každý riadok zvlášť). Showreel je v `src/assets/media` vo viacerých šírkach, `reel-1280.mp4`, `reel-1920.mp4`, `reel-2560.mp4` a `reel-3840.mp4`; stránka si vyberie najmenší, ktorý vyplní body daného displeja (na Macu s dvojnásobnou hustotou je to 2560 alebo 3840). Úvodný obrázok je `reel-poster.jpg` (2560 × 1440). Ďalšiu šírku stačí pridať ako `reel-<šírka>.mp4`.
- Práce: jeden projekt = jeden štvorec, pod ním názov, krátky popis a čierny štvorec so šípkou. Celý blok je odkaz na stránku projektu.
- Štvorec projektu je súbor `stvorec.svg` (logo vo vektoroch) alebo `stvorec.webp` (obrázok, 720 × 720 px) v priečinku projektu. Build si ho nájde sám. Keď chýba, oreže sa na štvorec `thumb.webp` alebo cover.
- Keď `stvorec.svg` nesie časovanie (`data-dur` a ďalšie atribúty, popis je nižšie v časti o animáciách), štvorec sa na domovskej stránke prehrá: raz, keď príde do záberu, a znova po nabehnutí myšou. Štvorce v jednom rade sa nespustia naraz, ale postupne zľava doprava (pravý najviac o pol sekundy neskôr). V pokoji, bez skriptov a pri vypnutých animáciách ukazuje hotové logo.
- Identity firiem: poradie je v `site.json` v zozname `featured`. Krátky popis pod názvom je `kicker:` v `index.md` (anglicky) a v `index.sk.md` (slovensky), spolupráca sa doplní z `agency:`. Štvorce sú na počítači tri v rade; keď počet nevyjde, prvé rady majú po dvoch väčších. Na mobile je jeden pod druhým.
- Štvorce identít sa generujú z vektorových logomanuálov, vo verzii loga, ktorú manuál určuje pre tmavé alebo farebné pozadie: `stvorce.py` (Rabský, MIKOLUX, aircomfort, Nekonečno & 1 Flow) a `drevotech.py` (DREVOTECH). Každý štvorec ukáže, ako je znak postavený, a zastane na logu: DREVOTECH mriežka, obťah a výplň znaku; Rabský biely štvorec a voda, ktorá pretečie potrubím písmena R od príruby; Nekonečno & 1 Flow rovnica z manuálu (nekonečno + 1 + FLOW + koruna) a zlaté logo; MIKOLUX polovica znaku, ktorej kópia sa otočí o pol otáčky na druhú; aircomfort cesta znaku s kotviacimi bodmi a páčkami krivky. Názov sa potom napíše písmeno po písmene. Štvorce ostatných projektov sú orezy ich vlastných obrázkov: `stvorce_obrazky.py`.
- Ďalšie identity: zoznam `identities` v `site.json`, obrázky `src/assets/media/id/<slug>-a.webp` (logo) a `-b.webp` (vzor), 960 × 540 px.
- Logá z titulných strán logomanuálov (showreel, dlaždice `-a.webp`, úvodné obrázky identít) sú bez textu „LOGO MANUÁL“ pod logom a logo je v strede obrázka. Text sa odstraňuje vo vektorovom PDF, nie retušou.
- Ďalšie projekty: všetky ostatné projekty podľa `order`, menšie štvorce (päť v rade, na tablete tri, na mobile dva). Pod názvom je `tag`.
- Telefón sa ukáže v kontakte, keď sa doplní `phone` v `site.json`.
- Formulár nič neposiela sám: poskladá text a otvorí e-mailový program návštevníka.

## Pravidlá vzhľadu
- Jedno písmo (Space Grotesk), ostré rohy, čierna, papierová biela a Volt `#E0FF00`.
- Bodka na konci nadpisu je štvorček ako v logu. Build ju vymení sám: stačí nadpis v `texts.json` ukončiť bodkou.
- Strany z logomanuálov sú na webe bez rámu strany: bez nadpisu, liniek hore a dole, pätičky, popisiek a odsekov (Miro, 29. 12. 2026). Ostáva len vizuál, v strede plochy; konštrukčné čiary a texty vnútri ukážok (reklama, web, príspevky) ostávajú. Rám sa odstraňuje vo vektorovom PDF, nie retušou (`frame.py`, `pages.py`), a posunutý kus musí byť bod po bode zhodný s originálom. Čo obrázok ukazuje, hovorí popis pod ním (`alt` v `index.md`, `alts` v `index.sk.md`).
- Pohyb vychádza zo štvorčeka Volt: úvod sa z neho otvára do showreelu, obrázky sa ním odkrývajú a pätička sa doň zatvára. Kto má v systéme vypnuté animácie, vidí web bez nich.

## Videá a animácie v projekte
- Video daj do priečinka projektu (`.mp4`, H.264, bez zvuku, ideálne do 3 MB) a k nemu obrázok náhľadu (`.webp`).
- `hero:` (video, poster, alt): film cez celú šírku hore na stránke projektu, nahrádza cover.
- `brand:` (bg, fg): úvodný blok s názvom projektu vo farbe klienta.
- Animácie Nekonečno & 1 Flow (`02-skladba-loga.svg`, `03-flow-pismo.svg`) generuje `flow.py` zo strán 3 a 5 manuálu. Obe sú priamo obrázkom (`anim: true`), bez malých popisov a rámu strany. Rovnica sa skladá strihmi zľava doprava, znamienko príde vždy s tým, čo pridáva, „=“ až s logom. Písmená FLOW sa skladajú z blokov, na ktoré skript rozreže obrys každého písmena podľa jeho vlastných rohov; kým písmeno rastie, je každý krok jeden tvar (všetky doterajšie bloky), takže medzi blokmi nevznikne vlasová linka, a hotové písmeno je obrys z manuálu. Mierky ležia nad písmenami ako na strane manuálu a po dostavaní zmiznú; v pokoji ostáva samotný nápis.
- Heľenine Oči, 8 Flags Tour: `v-tour.mp4` je úvodné video karuselu z Instagramu bez titulky so značkou MASAKRA a bez zvuku (snímky 25 až 259: osem vlajok, potom key visual; skript `helenine-video.sh`, `v-tour.webp` je jeho posledná snímka). `08-styri-farby` je legenda farieb turné: obrázok (`.webp`: horná časť plagátu v štyroch stĺpcoch, každý z plagátu svojej farby, pod ňou štyri farby s kódmi krajín tak, ako ich píše zoznam koncertov na plagáte) a nad ním animácia (`.svg`): farby prichádzajú strihom sprava jedna po druhej cez celú výšku, potom strihom kapela. Generuje ich `helenine.py` zo štyroch príspevkov 1080 × 1350, plagát sa neprekresľuje. Písmo je Space Grotesk prevedený na krivky. Plochy cez celú výšku ležia na sebe (každá od svojho stĺpca po pravý okraj) a polia pod fotkou vedľa seba, takže sa v každej hrane stretnú len dve farby. Stories pod tým sú v rovnakom poradí farieb.
- Popisy v `alts` (a všade inde vo front matter), ktoré majú tvar `slovo: text` (napr. `Story: Praha`), musia byť v úvodzovkách, inak ich YAML prečíta ako dvojicu a nie ako text. Build sa na takom popise zastaví, rovnako keď počet popisov v `alts` nesedí s počtom položiek v `gallery`.
- Úvodný obrázok (`cover`) sa oreže do formátu `ratio` (predvolene `16-9`; k dispozícii sú `16-9`, `4-3`, `3-2`, `1-1`, `4-5`, `9-16`, `8-3`). Pri grafike s textom má `ratio` sedieť s pomerom strán súboru, inak sa časť odreže (SUMILASKA má obálku 1920 × 720, preto `8-3`).
- V `gallery` môže byť položka `video:` + `poster:` (štvorcová slučka, hrá len keď je na obrazovke). Obrázky s `ratio: 1-1` alebo `4-5` sa orežú do rovnakého formátu, takže dvojice sedia. `span` (3 až 12) určuje šírku v mriežke.
- `captions: true`: pod obrázkami v galérii sa ukáže ich popis.
- Obrázok v galérii môže mať pohyblivú verziu: `anim: <súbor>.svg`, alebo `anim: true`, keď je obrázkom priamo to SVG. SVG sa položí cez obrázok a hrá, kým je aspoň z polovice na obrazovke; pri návrate začne odznova. Bez skriptov a pri vypnutých animáciách ostáva obrázok. Otvorené samostatne musí SVG ukazovať hotový obrázok.
- Časovanie si SVG nesie v atribútoch. Na koreni `data-dur` (dĺžka slučky v sekundách) a `data-from` (kde sa začína: moment, v ktorom je vidno hotový obrázok). Na častiach `data-a="od,do"` (časť je vidno len medzi týmito sekundami, tvrdý strih; čo má byť v pokoji skryté, dostane aj `visibility="hidden"`), `data-d="od,do,dĺžka"` (čiara sa nakreslí; štvrté číslo určí tempo: bez neho začne rýchlo a spomalí, `1` ide rovnomerne, `2` sa jemne rozbehne a dobehne) a `data-r="od,do,cx,cy,stupne"` (časť sa otočí okolo bodu). Časovať sa dajú aj časti vnútri masky (`<mask>`), takže čiara môže obrázok postupne odkrývať. Hodnoty `id` v SVG musia byť jedinečné v rámci celej stránky. Tenká čiara môže použiť `var(--px)`: koľko jednotiek kresby pripadá na jeden bod obrazovky.
- Na koreni SVG môže byť aj `data-flow="od,dx,dy,sekundy"`: od tej sekundy sa celá kresba plynulo posúva o (dx, dy) svojich jednotiek za daný čas a potom skočí späť. Keď sa vzor po posune o (dx, dy) opakuje, tečie bez konca a skok nie je vidno. Kresba preto musí presahovať obrázok o jeden taký krok proti smeru posunu; `data-from` má padnúť na celý počet krokov, aby hotový obrázok sedel so stojacím.
- `cover.loop`: zoznam obrázkov (`src`, `t` v sekundách), ktoré sa po úvodnom obrázku vystriedajú v tvrdých strihoch. `cover.hold` je čas samotného úvodného obrázka (predvolene 1,4 s), `cover.passes` počet prechodov (predvolene 2); potom slučka zastane na úvodnom obrázku a znova sa pustí, keď sa naň návštevník vráti. Obrázky slučky sa načítajú až po načítaní stránky.
- Animácie DREVOTECH (`02-znak.svg`, `04-vzor.svg`, `03-farby.svg`, `01-znak.svg` a štvorec `stvorec.svg`) nie sú kreslené ručne: generuje ich skript `drevotech.py` z vektorového logomanuálu, časy sa menia v ňom. Obvodové linky v štvorci majú šírku v bodoch obrazovky (`TRACE`, `LETTER` v skripte: obťah znaku 1,1 bodu, písmená 1 bod, čiary mriežky 0,75 bodu), takže sú rovnako tenké na mobile aj na veľkom displeji.
- Štvorce ostatných štyroch identít generuje `stvorce.py`, tiež priamo z manuálov. Šírky liniek sú rovnaké (`TRACE`, `LETTER`, `HAIR`). Obťah tvaru ide vnútri jeho hrany (čiara je orezaná samotným tvarom), takže sa pri vyplnení nič neposunie; cesta s kotviacimi bodmi (aircomfort) ide stredom bodov. Hodnoty `id` má každá identita s vlastnou predponou (`rb`, `nf`, `mx`, `ac`), lebo štvorce sú na jednej stránke.
- Animácie Rabský (`02-pred-a-po.svg`, `03-varianty.svg`, `05-konstrukcia-vzoru.svg`) a stojaci vzor `06-vzor.svg` generuje `rabsky.py`. Vzor potrubia je jeden diel zo štyroch písmen R, ktorý sa opakuje v šikmej mriežke; skript si diel aj mriežku prečíta z manuálu. Pôvodné logo je v manuáli obrázok (513 × 511 bodov), preto je v porovnaní aj samo v strede v tej istej veľkosti a nezväčšuje sa.
- Animácie aircomfort (`02-stavba-znaku.svg`, `05-vzor.svg`, `04-farby.svg`) a stojaci znak `01-znak.svg` generuje `aircomfort.py`. Pozadie so žiarou je do `02-stavba-znaku.svg` vložené ako malý obrázok priamo zo strany manuálu (žiara sa nedá poskladať z prechodov), všetko ostatné je vektor. Čiarkovaná mierka sa nevie nakresliť sama, preto ju odkrýva plná čiara v maske; každá mierka má vlastnú masku a tá je veľká len ako mierka sama. Maska cez celý obrázok znamená pre prehliadač vrstvu veľkú ako celý obrázok a desať takých kreslenie na veľkej obrazovke trhalo. Vzor je 244 znakov v šikmej mriežke, polovica otočená o pol otáčky; rady sú do seba zaklesnuté, takže sa nedajú posúvať proti sebe, a preto prichádzajú znak po znaku z opačných strán.
- Animácie MIKOLUX (`m05-vzor.svg`, `m04-prudenie.svg`, `m02-konstrukcia.svg`) a stojacu vlnu do úvodnej slučky (`01-vlna.webp` a jej väčšie verzie) generuje `mikolux.py`. Vzor je jedna vlna opakovaná v radoch, každý druhý rad je posunutý; po dostavaní celý tečie pozdĺž radov (`data-flow`), jedna vlna za 4,5 sekundy. Vlny v rade sa o 4 jednotky prekrývajú, aby v spoji nebola vlasová linka. `m04-prudenie.svg` je len biele zakrytie nad obrázkom `m04-prudenie.webp`: vlnu odkrýva čiara v maske, ktorá ide po osi vlny, vetvy tri čiary z ich spoločného bodu, texty sa odkryjú strihom. Odkrýva sa o 9 jednotiek širšie, než je tvar, aby mäkký okraj obrázka nezostal zakrytý. V `m02-konstrukcia.svg` je pozadie so žiarou vložené ako malý obrázok zo strany manuálu, bledé kópie znaku a claimu sú ten istý tvar použitý viackrát (`<use>`).
- Farebná plocha cez celý obrázok má v SVG presah 8 jednotiek za okraj (`x="-8" y="-8"`, o 16 širšia a vyššia). SVG je cez obrázok položené s `overflow: visible` a orezáva ho až rám obrázka, takže plocha prekryje aj posledný zlomok bodu displeja. Bez presahu pod ňou na mobile presvitá obrázok ako vlasová linka na okraji.
- `results:` (value, label): výsledky v číslach pod galériou. Len overené čísla.

## Nový projekt
1. Skopíruj priečinok niektorého projektu a premenuj ho (malé písmená, pomlčky).
2. Uprav údaje a text v `index.md` (anglicky) a v `index.sk.md` (slovensky), pridaj fotky a doplň `src:` pri `cover` a v `gallery`.
3. `order:` určuje poradie. `draft: true` = projekt sa na živom webe neukáže.

## Ukážka pre MMG Barbers
Priečinok `src/mmg/` sa pri zostavení skopíruje bez zmeny na adresu `/mmg/`. Web naň nikde neodkazuje a nie je v sitemap. Keď ukážka splní účel, stačí priečinok zmazať.

## Lokálne
```
npm ci
node tools/build.js          # náhľad (aj koncepty)
node tools/build.js --prod   # ako živý web
```
Výsledok je v priečinku `dist/`.

## Doména
Až keď bude všetko schválené: vytvoriť `src/CNAME` s obsahom `www.masakra.sk` a nastaviť DNS vo Websupporte (postup je v projektovom pláne).
