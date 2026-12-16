# TyCvič – Pamäť projektu a pravidlá

## Kontext projektu
- **Názov:** TyCvič (sesterský projekt k **TyČítaj** z rodiny *TyVymysli*)
- **Používateľka:** Alica (navrhujeme primárne pre ňu, ale s čistým produktovým myslením aj pre prípadných ďalších používateľov – napr. nastaviteľná úroveň samostatnosti a profil vybavenia)
- **Cieľová forma:**
  - **Fáza 1:** Bezplatná osobná webová aplikácia (offline-first PWA s IndexedDB + prihlásenie cez Google účet so zálohou JSON súboru na vlastný Google Drive + demo režim bez prihlásenia, rovnako ako TyČítaj).
  - **Fáza 2 (budúcnosť):** Možnosť zabaliť do Android APK cez Capacitor (rovnako ako TyČítaj) kvôli natívnym funkciám (100 % spoľahlivý audio ducking pri zamknutej obrazovke, Android Health Connect pre hodinky).
- **Jazyky aplikácie:** Dvojjazyčná – **slovenčina (SK) + angličtina (EN)** (prepínač jazyka ako v TyČítaj, vrátane názvov cvikov, stručných tipov techniky a jazyka hlasového vedenia do slúchadiel). Komunikácia v chate v čistej, prirodzenej spisovnej slovenčine (bez kulturistického slangu a kostrbatých výrazov).
- **Aktuálna fáza:** Produkčná PWA verzia bežiaca na vlastnom **Proxmox LXC** (`tycvic`, Debian 13, IP `192.168.100.121/24`, Gateway `192.168.100.1`, port `3456`, `systemd` služba `tycvic.service` v `/opt/tycvic`) za **Cloudflare Tunnelom** na **`https://tycvic.tyvymysli.eu`** (repozitár `FekSem-Alica/tycvic`, čistý Node.js 20+ bez externých npm závislostí; aktualizácia: `cd /opt/tycvic && git pull && systemctl restart tycvic`). Statický GitHub Pages build v `docs/` ostáva len ako záložný.

## Kľúčové rozhodnutia z brainstormingu
1. **Vyplnenie profilu (NIE kvíz!) a 2 svety:**
   - Pri prvom spustení (a kedykoľvek v Nastaveniach) si používateľ všetko nakliká sám na **jednej prehľadnej stránke profilu** (žiadny zdĺhavý viac-krokový kvíz): úroveň samostatnosti, týždenný cieľ, dĺžku tréningu, domáce vybavenie, prístup do fitka a kardio stroje, jazyk (SK/EN).
   - **Alicine domáce vybavenie:** podložka, vlastná váha (bez náradia), nakladacie jednoručky (až do 2×20 kg, cvičí s nižšími váhami), odporové gumy / expandery, posilňovacie koliesko na brucho (ab wheel) + pilates prvky.
   - **Vo fitku:** stroje, kladky, jednoručky, lavičky, kardio stroje — ale tréningy musia byť pestré, funkčné, zamerané na spaľovanie + budovanie svalov (žiadne jednotvárne kulturistické rozpisy).
2. **Diskrétny režim vo fitku („Anti-influencerka“) + kompaktné animované ukážky:**
   - Vo fitku sa Alica nechce hanbiť, nechce opierať mobil o stroje a pozerať videá.
   - Rozhranie vo fitku je **diskrétne a rýchle**: čistý zoznam bez automaticky hrajúcich videí, možnosť pozrieť si celý tréning vopred doma, 1-klik tlačidlo **„Stroj je obsadený → Vymeniť cvik“**.
   - **Ukážka cviku:** Jednoduchá animovaná ukážka pohybu (štýl čistého malého GIFu / SVG animácie), ktorá **nezaberá celú obrazovku** — otvorí sa diskrétne až po kliknutí (napr. na ikonu `?` / „Ukážka“) spolu s 2–3 stručnými bodmi techniky (*na čo si dať pozor*).
   - Pilates a cviky na podložke patria prirodzene do domáceho režimu.
3. **„Rozmýšľa za mňa“ + „Posúva ma ďalej“:**
   - Aplikácia sleduje regeneráciu svalových partií a históriu posledných tréningov (Doma + Fitko dokopy) a sama vyskladá ďalší vhodný 45–55 min tréning.
   - **Štruktúrovaná pestrosť:** kľúčové cviky sa v 4–6 týždňových cykloch vracajú, aby bol vidieť reálny silový posun, zatiaľ čo doplnkové cviky, supersérie a spaľovacie bloky sa pestro obmieňajú.
   - **Inteligentný progres (Progressive Overload):** pamätá si váhu/opakovania + 1-klik pocit (*Ľahké / Akurát / Ťažké*) a jemne navrhuje ďalší posun (+váha, +opakovania, tempo alebo náročnejší variant cviku pri vlastnej váhe/pilatese).
   - **Rýchly prepínač dnešnej energie** (*Plná / Bežná / Jemnejšia* – napr. pri menštruácii alebo únave): voliteľný, nenápadný, vyskúša sa v praxi.
4. **Nastaviteľná úroveň samostatnosti (v Nastaveniach):**
   - Alica chce, aby ju aplikácia **sama viedla**, ale v nastaveniach si vie používateľ zvoliť mieru samostatnosti (*Veď ma naplno / Sprievodca s voľnosťou / Vlastný režim*).
5. **Dĺžka tréningu:**
   - **Primárny štandard:** Plnohodnotný tréning **45–55 minút vrátane rozcvičky** (a záverečného uvoľnenia). Alica má dosť času a nechce 20-minútové „rýchlovky“.
6. **Hybridné audio do slúchadiel + Audio ducking:**
   - **Pri zmene cviku:** krátky hlas povie **názov cviku**.
   - **Začiatok a koniec pauzy / intervalu:** jemný **zvuk (cinknutie/pípnutie)**.
   - Zvuky a hlas **nesmú vypínať prehrávanú hudbu** (Spotify, YouTube Music atď.) — majú ju len jemne stlmiť (ducking) alebo sa do nej šetrne zamiešať.
7. **Hodinky (Garmin, Xiaomi) – bez duplicít:**
   - Stačí, aby sa **štatistiky po tréningu preliali do aplikácie TyCvič** (reálny čas, spálené kalórie, tep → do kalendára a štatistík).
   - **Inteligentné zlúčenie (merge):** Ak sa v rovnaký čas zaznamenal tréning v TyCvič aj na hodinkách, aplikácia ich zlúči do jedného záznamu (cviky/váhy z TyCvič + reálny tep/kalórie z hodiniek), aby nikdy nevznikali duplicitné záznamy ani zdvojené kalórie.
   - Bezplatná cesta: na webe cez bezplatný mostík **Strava** (Garmin aj Xiaomi tam synchronizujú automaticky) + import `.fit`/`.tcx`; v prípadnej budúcej Android APK priamo cez **Android Health Connect**.
8. **Účet, záloha a súkromie (ako TyČítaj):**
   - Prihlásenie cez **Google účet → JSON záloha na vlastnom Google Drive** (`TyCvic/workouts.json`), offline-first IndexedDB (funguje aj v suterénnom fitku bez signálu) + **demo režim bez prihlásenia**.
9. **Motivácia a štatistiky (bez „2-týždňovej steny“):**
   - Kombinácia všetkého: farebný kalendár (ako v TyČítaj), **týždenná séria podľa týždenného cieľa** (dni regenerácie sériu nekazia!), preliate/odhadnuté spálené kalórie, pestrosť, mapa regenerácie svalov a jasný prehľad silového progresu (bez tlaku na váženie sa).
   - Ultra-rýchly onboarding pod 60 sekúnd a bleskové ovládanie na 1 klik.

## Anti-ciele (čomu sa vyhnúť)
- Klasický kulturistický („gym-bro“) štýl (*„ňuchať k železu a kuracím prsiam“*) a jednotvárne tréningy.
- „Influencerské“ pôsobenie vo fitku (videá cez celú obrazovku na podopretom mobile).
- Krátke 15–20 min tréningy ako predvolená možnosť pre Alicu.
- Náhodný generátor bez progresu, zbytočné sociálne siete, reklamy, predplatné a závislosť od online signálu vo fitku.

## Inšpirácia z TyČítaj (`tycitaj.tyvymysli.eu` / `Missto3/TyCitaj`)
- **Technická filozofia:** Jednoduchá, ľahká, offline-first PWA (vanilla HTML/CSS/JS + Express pre Google OAuth/sync) bez serverovej databázy používateľských dát; vlastná záloha na Google Drive + demo režim.
- **Vizuálny štýl:** Teplý, pokojný, organický dizajn (tmavý/svetlý režim + 5 farebných tém *Les, Oceán, Ruža, Levanduľa, Terakota*), typografia `Playfair Display` + `DM Sans`, čisté karty bez preplnenia štítkami.
- **UX vzory:** 4 spodné záložky (mobil) / bočná lišta (desktop), domovská obrazovka zameraná na okamžitú akciu + týždenný prehľad (`P U S Š P S N`), farebný kalendár v štatistikách a láskavý tón textov.

## Priebežné súbory projektu
- `AGENTS.md` – kľúčové rozhodnutia a pravidlá projektu (tento súbor).
- `BRAINSTORMING.md` – ucelený produktový koncept a návrh obrazoviek.
- `RESEARCH.md` – internetová rešerš toho, čo ľudia hľadajú a čo nenávidia vo fitness aplikáciách.

## UI/UX pravidlá z testovania (POVINNÉ)
- **Moderný atletický vizuál (nie príliš „útulná“ olivová):** Hlboký tmavý bridlicový základ (`#0f1217`) a 5 moderných športových paliet (*Tyrkysová, Koralová, Kobaltová, Fialová, Limetková*) + svetlý režim, tabuľkové číslice pre časovače a váhy.
- **Maximálna jednoduchosť UI + čisté info (`i`):** Žiadne dlhé vysvetľujúce texty rozhádzané po obrazovke; informácie skryté pod čistým jemným `i` (nikdy nesmie vyzerať ako chybová hláška!).
- **Jednotná 5-záložková navigácia bez duplicít:** `Cvičenie · Plány · Cviky · Pokrok (Štatistiky + História) · Profil` — Profil nie je schovaný pod Nastaveniami a Nastavenia sa nezobrazujú na dvoch miestach. V Profile je priame **Odhlásenie** aj čisté tlačidlo **Prihlásiť sa cez Google** (bez zbytočného nápisu „Drive záloha“).
- **Plná databáza 873 cvikov (`free-exercise-db`, Public Domain) + kreslené vektorové animácie:** Zoradená logicky od najpoužívanejších po najmenej, s **čistými offline kreslenými 2-kĺbovými SVG animáciami** pohybu (žiadne kulturistické fotografie!) a bez trápnych cvikov. V knižnici cvikov appkový filter (žiadny natívny `<select>` ani duplicitné „Všetko“) a jednotný klik na celý riadok cviku (bez duplicitného `?`).
- **Profil vybavenia a predikcia rytmu:**
  - Pri **týždennom cieli** aj **dĺžke tréningu** je možnosť **„Neviem (navrhni mi)“**, pri ktorej aplikácia sama navrhne hodnoty a priebežne ich prispôsobuje podľa histórie cvičení a hodnotenia pocitu.
  - Z domáceho vybavenia je odstránená voľba „Vlastná váha“ — ak používateľ neoznačí žiadne náradie, automaticky sa cvičí s vlastnou váhou.
  - Pri kardio strojoch vo fitku sa každý stroj zaškrtáva samostatne (*Bežiaci pás, Schody, Veslársky trenažér, Eliptický trenažér, Rotoped*), pretože nie každé fitko má všetky stroje.
- **Vyhľadávanie a filtre aj v `+ Nová zostava`:** Pri tvorbe vlastnej zostavy musí byť živé vyhľadávanie podľa názvu + filtre prostredia a svalovej partie.
- **Aktívny tréning (mobilné UX):**
  - Kreslená vektorová ukážka cviku je **pri začatí tréningu vždy viditeľná** (nie skrytá pod tlačidlom), pričom každý typ pohybu a strečingu má vlastnú jasnú animáciu (napr. `curtsy_lunge` vs. `chest_shoulder_stretch` — nikdy rovnaký nejasný fallback).
  - Váhy, opakovania aj sekundy sa upravujú veľkými dotykovými tlačidlami **`−` vľavo / `+` vpravo** (žiadne mikro-šípky v `<input type="number">`).
  - Kliknutím na **Hotovo** sa okamžite zastaví bežiaci odpočet cviku/rozcvičky predtým, než začne pauza; po **skončení pauzy po poslednej sérii** sa aplikácia **automaticky prepne na ďalší cvik** (s hlasovým ohlásením).
  - Samostatné tlačidlo **„⏳ Stroj je obsadený“** (oddelené od bežného „⇄ Vymeniť“): ponúkne buď **Odložiť cvik na neskôr** (vráti sa k nemu po uvoľnení stroja) alebo **Nahradiť voľným cvikom bez tohto stroja**.
  - Pred manuálnym prechodom na **Ďalší cvik** pri nevyplnenom pocite/hodnotách sa aplikácia opýta, či chce používateľ ešte doplniť váhy, opakovania alebo pocit, a pri odpovedi *Áno* ho vráti späť.
  - **Veľká oslava po dokončení tréningu + Sauna a chladenie:** Konfety, trofej, fanfára, štatistiky tréningu + voliteľné zaškrtávacie pole **„Idem ešte navštíviť saunu (regenerácia)“**, ktoré otvorí typ sauny, časovač a zapisovanie kôl (sauna, spôsob a dĺžka chladenia, oddych) s uložením do histórie.
- **Anatomická mapa sviežosti svalov:** Zobrazená priamo na proporcionálnej plynulej siluete postavy človeka (spredu aj zozadu) podľa zvoleného profilu (**Žena / Muž / Neutrálne**), s farbami zladenými ku každej z 5 paliet a jasne viditeľnou hlavou aj vo svetlom režime.
- **Štatistiky + História:** Záložka **Pokrok** obsahuje **Štatistiky** (heatmapa vždy HORE hneď pod prepínačom *Týždeň / Mesiac / Rok / Všetko*, na mobile KPI v 2×3 mriežke, tepové zóny Z1–Z5, trendový graf až od 3+ tréningov s osami Y/X, voliteľné grafy meraní tela) aj plnohodnotnú rozbaľovaciu **Históriu cvičenia** (celoširoký viacfarebný graf tepu, zóny, premenovanie cez ✎). Klik na aktivitu pod kalendárom musí plynulo odskrolovať a zvýrazniť konkrétny záznam v Histórii.
- **Dátumy, jednotky a mobilné skrolovanie:** Používať výhradne lokálny dátum (`toLocalDateKey`, nikdy `.toISOString().slice(0, 10)` kvôli UTC posunu). Trvanie formátovať ako `2 h 10 min` s popisom **Trvanie** (nie *Minúty*), vždy uvádzať `kcal`, `bpm`, `min` (nikdy `m` pre minúty). Nikdy nepoužívať `background-attachment: fixed` (seká na mobile); vždy nastaviť `color-scheme: dark/light` (tmavý natívny kalendár).
- **Layout, jazyk a čistota detailov:** Na PC vycentrovaný obsah (`max-width: 1080px`) a prepínač jazyka na spodku ľavej lišty (1-riadková hlavička Profilu); prepínač jazyka zobrazuje vždy **cieľový jazyk** (`🌐 EN` v slovenčine, `🌐 SK` v angličtine). Nový používateľ začína s prázdnymi obľúbenými cvikmi (predvyplnené patria len do demo režimu). Pri `(i)` kartách nepoužívať `stopPropagation()`, ktoré blokuje krížik `✕`.
- **Reálne rozdiely 3 režimov vedenia:**
  - *Veď ma naplno:* RAMP rozcvička + ACSM/NSCA poradie cvikov + cielený strečing, jeden čistý návrh.
  - *Sprievodca + voľnosť:* rýchle čipy výberu dnešného zamerania priamo na hlavnej karte.
  - *Vlastný režim:* skrytý odporúčaný plán aplikácie, vlastné zostavy + týždenný rozvrh (Po–Ne) v Plánoch + 5 východiskových váh v Profile (viditeľné výhradne vo Vlastnom režime).
- **Profil & voliteľné metriky:** Výška patrí k základným údajom vedľa mena/pohlavia; voliteľné karty **Presný výpočet kalórií** (Mifflin-St Jeor + MET / Keytel et al. so živým BMR náhľadom a zrozumiteľným `(i)`) a **Sledovanie tela a meraní** (InBody + obvody, štatistiky v Pokroku) patria dovnútra formulára profilu pod meno a pohlavie.
- **Žiadny slang, rodová korektnosť, žiadne skákanie scrollbaru a žiadne preblikávanie časovačov.**

## Autentifikácia, Google Drive Sync a Google Health API v4 (POVINNÉ)
- **Trvalé relácie:** Server ukladá OAuth relácie na disk (`.sessions.json`, v `.gitignore`) s 30-dňovou cookie (`Max-Age=2592000`) a automatickým refreshom tokenov — reštart servera nesmie používateľa odhlásiť.
- **Prísna ochrana prihlásenia:** Keď je na serveri zapnutý Google OAuth, aplikácia nesmie nikdy potichu dovoliť upravovať lokálny profil bez prihlásenia — pri štarte, návrate na kartu (`visibilitychange`) aj pri `401` z API okamžite presmeruje na úvodnú prihlasovaciu obrazovku.
- **Izolácia účtov (`accountEmail`):** Pri prihlásení iného Google účtu v tom istom prehliadači nikdy nemiešať lokálne dáta predošlého používateľa; vedľa pozdravu vždy zobrazovať e-mail prihláseného účtu.
- **Obojsmerný Google Drive sync:** Zápis okamžite po každej zmene s prísnou kontrolou `res.ok` (nikdy falošné `200 OK`), automatický pull novších zmien pri návrate na kartu (`visibilitychange`) a union-merge pri rovnakom účte.
- **Google Health API v4 (`health.googleapis.com/v4`):**
  - Vyžaduje **vlastný oddelený OAuth token** (`session.googleHealth`) **výhradne s `googlehealth.*` scopy** (nikdy nemiešať s `drive.file` ani `profile`, inak vráti `Request contains disallowed OAuth scope(s)`).
  - Sťahovať celú históriu stránkovane cez `nextPageToken` (`pageSize=100`, bez nepodporovaného serverového `filter` parametra) s animovaným progress barom a presným súhrnom výsledku.
  - Pri opätovnej synchronizácii vždy porovnať a aktualizovať zmenené polia existujúcich aktivít (pri zachovaní ručného premenovania `customRenamed: true`).
  - *Poznámka:* Strava od r. 2026 vyžaduje predplatné na vytvorenie novej API aplikácie — primárna bezplatná cesta na webe je **Google Health API v4** + import `.tcx`/`.gpx`.
- **Pred-push checklist:** Pri každej zmene CSS/JS posunúť cache verziu (`?v=...` v `public/index.html` a `CACHE_NAME` v `public/service-worker.js`) a pred `git push` overiť syntax (`node --check`) a headless render.
