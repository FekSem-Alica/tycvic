# TyCvič – Ucelený produktový koncept (verzia 1.0)

*Posledná aktualizácia: 13. 12. 2026 (finalizácia brainstormingu)*

## 1. Filozofia a identita
- **Sesterská aplikácia k TyČítaj** (rodina *TyVymysli*): teplý, pokojný dizajn (*Playfair Display + DM Sans*, tmavý/svetlý režim + 5 tém *Les, Oceán, Ruža, Levanduľa, Terakota*), **dvojjazyčná (SK + EN)** vrátane hlasových pokynov a knižnice cvikov, zadarmo, bez reklám a bez sociálneho balastu.
- **Technický základ:** Offline-first webová aplikácia (PWA do mobilu aj na PC), záloha do vlastného **Google Drive** cez Google prihlásenie + **ukážkový režim bez prihlásenia**. Neskôr pripravená na zabalenie do **Android APK cez Capacitor** (kvôli natívnemu audio duckingu a Android Health Connect).
- **Motto / tón:** *„Pestrý pohyb, ktorý ťa posúva – bez tlaku a bez pózy.“*

## 2. Prvé spustenie (Onboarding na ~1 minútu)
Používateľ si raz nastaví profil (všetko sa dá kedykoľvek zmeniť v *Nastaveniach*):
1. **Úroveň samostatnosti:**
   - **Veď ma naplno** *(predvolené pre Alicu)*
   - **Sprievodca s voľnosťou**
   - **Vlastný režim**
2. **Prostredie a vybavenie:**
   - **Doma (zaškrtávacie karty):** podložka · bez náradia (vlastná váha) · jednoručky (vrátane rozpätia váh, napr. nakladacie do 20 kg) · odporové gumy / expandery · posilňovacie koliesko na brucho (ab wheel) · *(voliteľne aj kettlebell, lavička, fitlopta pre iných používateľov)*.
   - **Vo fitku:** zapnuté/vypnuté + prípadné vypnutie strojov, ktoré vo fitku chýbajú.
3. **Preferovaná dĺžka a štýl:**
   - Predvolene **45–55 minút vrátane rozcvičky** (možnosť zmeniť v nastaveniach).
   - Obľúbené štýly (napr. doma aj pilates prvky, vo fitku pestré silovo-spaľovacie bloky).
   - Voliteľné obmedzenia / citlivé miesta (napr. kolená, kríže, bez skákania) → aplikácia automaticky filtruje nevhodné cviky.

## 3. Mozog aplikácie („Rozmýšľa za mňa & posúva ma“)
- **Skladba 45–55 min tréningu:**
  1. **Rozcvička a mobilita (6–8 min)** – zameraná presne na partie dnešného tréningu.
  2. **Hlavná časť (32–38 min)** – pestré formáty (supersérie, funkčné bloky, doma aj pilates-sila fusion s podložkou/expandermi/ab kolieskom/jednoručkami; vo fitku stroje + jednoručky + kladky v dynamickom tempe pre spaľovanie aj budovanie svalov).
  3. **Záverečný impulz / stred tela (voliteľne 3–4 min)** + **Uvoľnenie a strečing (4–5 min)**.
- **Štruktúrovaná pestrosť (4–6 týždňové cykly):**
  - Nosné pohybové vzorce (drepy/výpady, ťahy, tlaky, zadný reťazec, stred tela) sa rozumne vracajú, aby rástla merateľná sila.
  - Doplnkové cviky, formáty a spaľovacie kombinácie sa pestro obmieňajú, aby tréning nebol nikdy stereotypný.
- **Inteligentná regenerácia:**
  - Pamätá si zaťaženie svalov za posledné dni naprieč oboma prostrediami (Doma + Fitko) a vždy vyskladá tréning na svieže partie.
- **Jemný progres (Progressive Overload):**
  - Pamätá si posledné váhy, opakovania a hodnotenie pocitu (1 klik: *Ľahké / Akurát / Ťažké*).
  - Keď je cvik opakovane *Ľahký/Akurát*, nabudúce jemne navrhne ďalší krok: `+váha`, `+opakovania`, pomalšie tempo alebo náročnejší variant (pri vlastnej váhe, expanderoch, pilatese či ab koliesku).
- **Prepínač dnešnej energie (voliteľný test v praxi):**
  - *Plná · Bežná · Jemnejšia* (bez výčitiek prispôsobí intenzitu v dňoch s únavou či menštruáciou).

## 4. Aktívny tréning (Diskrétny „anti-influencer“ zážitok + Hybridné audio)
- **Pred tréningom („Pozrieť vopred“):**
  - Ešte doma si používateľka prebehne zoznam dnešných cvikov, pozrie si kompaktnú animovanú ukážku pri neznámych cvikoch alebo si niektorý cvik vymení.
- **Počas cvičenia (1 obrazovka, ovládanie jednou rukou, 100 % offline):**
  - Čistá karta aktuálneho cviku: názov, posledný výkon, dnešný jemný návrh posunu, séria/čas.
  - **Kompaktná animovaná ukážka na klik:** žiadne video na celú obrazovku; po kliknutí na ikonu `?` / *Ukážka* sa rozbalí malá čistá animácia pohybu (GIF/SVG štýl) + 2–3 stručné body techniky (*na čo si dať pozor*).
  - **1-klik „Stroj je obsadený → Vymeniť“:** okamžitá zmysluplná náhrada na rovnakú svalovú partiu bez rozbitia časovača a štatistík.
  - **Hybridné audio do slúchadiel:** pri zmene cviku krátky hlas povie **názov cviku**; na začiatku a konci pauzy/intervalu zaznie **jemný zvuk** (cinknutie/pípnutie). Audio rešpektuje hrajúcu hudbu (šetrné na webe, 100 % natívny audio ducking v budúcej Android APK).

## 5. Architektúra 4 hlavných záložiek (ako TyČítaj)
1. **Cvičenie (Domov):** Prepínač *Doma / Vo fitku* + *Energia*, karta *Dnešný tréning (45–55 min)* s tlačidlami **Začať** a **Pozrieť vopred**, rýchly zápis iného pohybu, týždenný pásik `P U S Š P S N`, séria a prehľad sviežosti svalov.
2. **Plány a zostavy:** Aktuálny pestrý cyklus, obľúbené zostavy, vlastné zostavy (pre vyššiu samostatnosť), rýchle témy (*Pilates & stred tela*, *Spaľovačka s jednoručkami*, *Fitko celé telo*).
3. **Cviky:** Filtrovateľná knižnica (Doma/Fitko, vybavenie, svalová partia, štýl), kompaktná animovaná ukážka, 2–3 technické tipy, osobná história a progres na cviku, označenie **Obľúbený** alebo **Skryť (čierna listina)**.
4. **Štatistiky:** Farebný kalendár pohybu (Mesiac / Rok / Celé obdobie), série, minúty, preliate spálené kalórie a tep z Garmin/Xiaomi (cez bezplatný mostík Strava alebo import `.fit`/`.tcx`, neskôr Health Connect), silový posun na kľúčových cvikoch (bez tlaku na váženie), pomer Doma vs. Fitko a spätné dopĺňanie aktivity.
- **Nastavenia (v hlavičke ako v TyČítaj):** Úroveň samostatnosti, Profil vybavenia (Doma + Fitko), Audio nastavenia (hlas/zvuky/ticho), Prepojenie hodiniek (Strava / import), Téma vzhľadu (5 paliet + svetlý/tmavý), Google Drive záloha / export dát.
