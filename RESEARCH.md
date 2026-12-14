# TyCvič – Rešerš: Čo ľudia hľadajú a čo nenávidia vo fitness aplikáciách

*Dátum rešerše: 13. 12. 2026 (1. + 2. hĺbkové medzinárodné kolo)*  
*Zdroje: medzinárodné komunitné diskusie (Reddit `r/workout`, `r/xxfitness`, `r/beginnerfitness`, `r/Hevy`, `r/Garmin`, `r/Strava`, `r/startingstrength`), recenzie top svetových aplikácií (Fitbod, Ladder, Alpha Progression, Hevy, Strong, Caliber, Boostcamp, MuscleWiki, Nike Training Club, Sweat, FitrWoman, Fitify) a slovenské/české skúsenosti s domácim vs. fitko cvičením.*

---

## 1. Čo ľudia najviac CHCÚ a milujú (čím si top appky získali používateľov)

1. **Aplikácia, ktorá rozmýšľa za nich — ale s logikou, nie náhodným gulášom** *(Fitbod, Alpha Progression, Ladder)*
   - **Sledovanie regenerácie svalov:** Appka vie, ktoré partie dostali zabrať včera/predvčerom a sama poskladá dnešný tréning na čerstvé svaly.
   - **Štruktúrovaná pestrosť (kľúčový poznatok!):** Čisto náhodný generátor síce nenudí, ale používateľ na ňom nevidí progres. Najlepšie funguje **„kotva + pestrosť“**: hlavné cviky/pohybové vzorce sa pravidelne vracajú počas 4–6 týždňov (aby človek jasne videl, že silnie), kým doplnkové cviky, poradie, supersérie a spaľovacie bloky sa pestro obmieňajú.
2. **Inteligentné posúvanie (Progressive Overload bez matematiky)** *(Alpha Progression, Caliber, Liftosaur)*
   - Appka si pamätá posledné váhy, opakovania a jednoduché hodnotenie pocitu (*Ľahké / Akurát / Ťažké*).
   - Nabudúce jemne a jasne navrhne ďalší krok (napr. `+1–2 kg`, `+2 opakovania`, pomalšie tempo alebo ťažší variant cviku pri vlastnej váhe/pilatese), pričom používateľ to vie jedným klikom prijať alebo upraviť.
3. **Krátke čisté animácie namiesto ťažkých videí (efekt *MuscleWiki*)** *(2. kolo rešerše)*
   - Medzinárodní používatelia na Reddite vyslovene chvália **3-sekundové plynulé animácie** zobrazujúce presnú dráhu pohybu a cieľový sval — na rozdiel od dlhých videí s intrami, pomalým načítavaním a trápnou „influencerskou“ optikou vo fitku.
4. **1-klik náhrada cviku vo fitku („Stroj je obsadený“)** *(častá bolesť v Hevy/Strong/Fitbod)*
   - Pri obsadenom stroji používateľ potrebuje jedným klikom dostať **zmysluplnú náhradu na tú istú svalovú partiu a dostupné náradie** — bez ručného hľadania a bez rozbitia histórie či časovača.
5. **Offline-first spoľahlivosť bez výpadkov** *(opakovaná sťažnosť na Reddit fórach)*
   - Mnohé fitká sú v suteréne so slabým signálom. Aplikácia musí fungovať na **100 % offline** a synchronizovať sa, až keď je internet (presne ako architektúra **TyČítaj**!).
6. **Bleskové ovládanie jednou rukou a čisté UI** *(Hevy, Strong)*
   - Žiadne sociálne feedy, reklamy ani 5 obrazoviek na zapísanie jednej série. Predvyplnené hodnoty → 1 klik hotovo → automatický časovač pauzy.
7. **Chytré audio do slúchadiel bez zastavenia hudby (Audio ducking)**
   - Používatelia chcú počúvať vlastnú hudbu/podcasty a do toho mať jemné zvukové signály na pauzy a krátky hlasový pokyn pri zmene cviku.
8. **Intuitívna úprava podľa dnešnej energie namiesto prísnej „cyklovej klietky“** *(2. kolo rešerše – `r/xxfitness`)*
   - Prísne aplikácie na „cycle syncing“, ktoré direktívne prikážu *„dnes si slabá, rob len jogu“*, často nefungujú (nepravidelný cyklus, antikoncepcia, nocebo efekt, vplyv spánku/stresu).
   - Používateľky najviac oceňujú **vlastný intuitívny prepínač dnešnej energie** (*Plná / Bežná / Jemnejšia*), ktorý im dovolí bez výčitiek ubrať tempo alebo naopak ísť naplno, keď sa cítia skvele.
9. **Čisté zlúčenie dát z hodiniek (Garmin/Xiaomi/Strava) bez duplicít** *(2. kolo rešerše – `r/Garmin`, `r/Strava`)*
   - Jedna z najväčších technických frustrácií na Reddite je **zdvojovanie tréningov a spálených kalórií**, keď človek cvičí s appkou aj hodinkami naraz.
   - Najlepšie riešenie: TyCvič **nevytvára duplicitný záznam**, ale pri načítaní dát z hodiniek (cez Stravu / súbor / Health Connect) ich **inteligentne zlúči (merge)** do existujúceho tréningu z rovnakého času (cviky a váhy z TyCvič + reálny tep a spálené kalórie z hodiniek).

---

## 2. Prečo ľudia prestávajú používať fitness appky po 2 týždňoch („2-week wall“) *(2. kolo rešerše)*

1. **Únava z dlhého úvodného dotazníka:** 10-krokové nastavovanie zabije motiváciu ešte pred prvým tréningom → **TyCvič riešenie:** onboarding pod 60 sekúnd (3 rýchle kroky).
2. **Trestajúce denné série (guilt-trip streaks):** Keď pri silovom tréningu logicky deň oddychuješ alebo ochorieš a séria spadne na 0, ľudia appku zo sklamania vymažú → **TyCvič riešenie:** **týždenná séria podľa týždenného cieľa** (napr. *3× alebo 4× týždenne*), kde dni regenerácie sériu nenarúšajú!
3. **Byrokracia väčšia než papierový zošit:** Príliš veľa ťukania, vyskakovacích okien a ručného zapisovania.
4. **Agresívne predplatné a paywally** na základné funkcie.
5. **„Hlúpe AI“ náhrady a rigidné plány**, ktoré sa nevedia prispôsobiť reálnemu dňu.
6. **Zamŕzanie bez internetu** vo fitku.

---

## 3. Čo z toho robí unikátnu silu pre **TyCvič** (SK + EN)
Spojením výsledkov medzinárodnej rešerše a Aliciných požiadaviek vzniká kombinácia, ktorú na trhu zadarmo (a takmer ani za peniaze) nikto nemá naraz:
- **Dvojjazyčnosť (SK + EN)** hneď od návrhu (rovnaký systém ako v TyČítaj, vrátane jazyka hlasových pokynov).
- **Mozog ako Fitbod / Alpha Progression / Ladder** (štruktúrovaná pestrosť, regenerácia svalov, jemný progres bez matematiky).
- **Čistota, offline spoľahlivosť a teplý dizajn ako TyČítaj** (zadarmo, vlastný Google Drive, farebný kalendár, týždenná séria bez výčitiek).
- **Diskrétny „anti-influencer“ režim vo fitku + kompaktné animácie na klik `?` (efekt MuscleWiki)**.
- **Prepínač samostatnosti v nastaveniach** (*Veď ma naplno / Sprievodca s voľnosťou / Vlastný režim*) + **intuitívny prepínač dnešnej energie**.
- **Hybridné audio do slúchadiel** (názov cviku hlasom + jemný zvuk na pauzy, bez vypínania hudby).
- **Inteligentné zlúčenie (merge) štatistík z hodiniek (Garmin/Xiaomi)** bez duplicitných záznamov a zdvojených kalórií.
