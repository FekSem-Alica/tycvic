// Clean, discreet, offline 2-joint vector animations (anchored joints, visible machines/benches/dumbbells, crisp directional arrows)
window.TYCVIC_ANIMATIONS = {
  render(animType) {
    const type = animType || 'bw_squat';
    const EASE = 'calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" repeatCount="indefinite"';
    const EASE4 = 'calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1" repeatCount="indefinite"';

    const svgs = {
      // ===================== GYM MACHINES & CABLES =====================
      machine_chest_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M24 106 V18 H74 M46 106 V78 H80" class="anim-machine"/>
          <rect x="16" y="34" width="16" height="44" rx="2" class="anim-machine-fill"/>
          <rect x="46" y="74" width="34" height="7" rx="3" class="anim-pad"/>
          <rect x="42" y="36" width="8" height="40" rx="3" class="anim-pad"/>
          <!-- Bold forward push arrow -->
          <path d="M114 48 H140" class="anim-guide"/>
          <polygon points="144,48 136,43 136,53" class="anim-arrow-head"/>
          <circle cx="58" cy="30" r="7.5" class="anim-head"/>
          <path d="M56 39 L56 72" class="anim-torso"/>
          <path d="M56 72 L82 74 L84 104" class="anim-limb"/>
          <path class="anim-machine" d="M70 18 L74 58">
            <animate attributeName="d" dur="2.2s" values="M70 18 L74 58; M70 18 L108 56; M70 18 L74 58" ${EASE}/>
          </path>
          <rect x="70" y="46" width="8" height="12" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="70;104;70" ${EASE}/>
          </rect>
          <path class="anim-accent" d="M56 47 L46 60 L74 52">
            <animate attributeName="d" dur="2.2s" values="M56 47 L46 60 L74 52; M56 47 L82 51 L108 52; M56 47 L46 60 L74 52" ${EASE}/>
          </path>
          <circle cx="56" cy="47" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Pec Deck / Butterfly Machine (front seated view: arms hugging INWARD -> <-)
      machine_pec_fly: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="106" x2="148" y2="106" class="anim-floor"/>
          <!-- Machine overhead arch & seat frame -->
          <path d="M36 106 V14 H128 V106 M66 86 V106 M98 86 V106" class="anim-machine"/>
          <!-- Vertical backrest pad & seat pad -->
          <rect x="70" y="34" width="24" height="44" rx="4" class="anim-pad"/>
          <rect x="62" y="78" width="40" height="8" rx="3" class="anim-pad"/>
          <!-- Bold inward hugging arrows -->
          <path d="M34 30 Q52 24 66 32" class="anim-guide"/>
          <polygon points="70,34 62,36 66,27" class="anim-arrow-head"/>
          <path d="M130 30 Q112 24 98 32" class="anim-guide"/>
          <polygon points="94,34 98,27 102,36" class="anim-arrow-head"/>
          <!-- Person seated facing front -->
          <circle cx="82" cy="24" r="7.5" class="anim-head"/>
          <path d="M72 37 L92 37 L90 74 L74 74 Z" class="anim-torso-fill"/>
          <path d="M75 74 L72 104 M89 74 L92 104" class="anim-limb"/>
          <!-- Vertical pec-deck handles sweeping INWARD together in front of chest -->
          <rect x="44" y="42" width="6" height="16" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.3s" values="44;73;44" ${EASE}/>
          </rect>
          <rect x="114" y="42" width="6" height="16" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.3s" values="114;85;114" ${EASE}/>
          </rect>
          <path class="anim-accent" d="M72 42 L54 54 L47 48">
            <animate attributeName="d" dur="2.3s" values="M72 42 L54 54 L47 48; M72 42 L66 56 L76 49; M72 42 L54 54 L47 48" ${EASE}/>
          </path>
          <path class="anim-accent" d="M92 42 L110 54 L117 48">
            <animate attributeName="d" dur="2.3s" values="M92 42 L110 54 L117 48; M92 42 L98 56 L88 49; M92 42 L110 54 L117 48" ${EASE}/>
          </path>
        </svg>`,

      machine_leg_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M20 106 H144 M68 106 L136 28 M126 106 V40" class="anim-machine"/>
          <path d="M26 58 L54 88 L76 86" class="anim-pad-stroke"/>
          <!-- Bold diagonal push-up arrow -->
          <path d="M108 26 L128 14" class="anim-guide"/>
          <polygon points="132,11 122,12 127,20" class="anim-arrow-head"/>
          <circle cx="32" cy="46" r="7" class="anim-head"/>
          <path d="M38 53 L58 78" class="anim-torso"/>
          <path class="anim-gear-line" d="M86 52 L104 74">
            <animate attributeName="d" dur="2.3s" values="M86 52 L104 74; M112 30 L130 52; M86 52 L104 74" ${EASE}/>
          </path>
          <path class="anim-accent" d="M58 78 L70 50 L95 63">
            <animate attributeName="d" dur="2.3s" values="M58 78 L70 50 L95 63; M58 78 L89 61 L121 41; M58 78 L70 50 L95 63" ${EASE}/>
          </path>
          <circle cx="58" cy="78" r="3" class="anim-joint"/>
        </svg>`,

      // Leg Extension: Roller IN FRONT of shin, kicking UP & FORWARD with unmistakable UP-FORWARD arrow!
      machine_leg_extension: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M36 106 V78 H86 V106" class="anim-machine"/>
          <rect x="44" y="72" width="38" height="7" rx="3" class="anim-pad"/>
          <rect x="40" y="36" width="8" height="38" rx="3" class="anim-pad"/>
          <!-- Bold curved UP-FORWARD arrow with solid arrowhead -->
          <path d="M108 98 Q126 90 130 70" class="anim-guide"/>
          <polygon points="131,64 125,73 135,74" class="anim-arrow-head"/>
          <circle cx="56" cy="30" r="7.5" class="anim-head"/>
          <path d="M54 40 L54 70" class="anim-torso"/>
          <path d="M54 70 L84 72" class="anim-limb"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="76 84 72; 0 84 72; 76 84 72" dur="2.2s" ${EASE}/>
            <path d="M84 72 L118 74" class="anim-accent"/>
            <!-- Roller clearly in FRONT/TOP of ankle -->
            <circle cx="115" cy="67" r="5" class="anim-gear"/>
          </g>
          <circle cx="84" cy="72" r="3" class="anim-joint"/>
        </svg>`,

      // Seated Leg Curl: Roller BEHIND calf/ankle, curling DOWN & BACK under seat with unmistakable DOWN-BACK arrow!
      machine_leg_curl: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M36 106 V78 H86 V106" class="anim-machine"/>
          <rect x="44" y="72" width="38" height="7" rx="3" class="anim-pad"/>
          <rect x="40" y="36" width="8" height="38" rx="3" class="anim-pad"/>
          <!-- Thigh restraint pad on top of thigh -->
          <rect x="64" y="61" width="16" height="6" rx="3" class="anim-gear"/>
          <!-- Bold curved DOWN-BACK arrow with solid arrowhead -->
          <path d="M128 76 Q122 96 102 101" class="anim-guide"/>
          <polygon points="96,102 105,96 106,106" class="anim-arrow-head"/>
          <circle cx="56" cy="30" r="7.5" class="anim-head"/>
          <path d="M54 40 L54 70" class="anim-torso"/>
          <path d="M54 70 L84 72" class="anim-limb"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 84 72; 82 84 72; 0 84 72" dur="2.2s" ${EASE}/>
            <path d="M84 72 L118 74" class="anim-accent"/>
            <!-- Roller clearly BEHIND/UNDER ankle -->
            <circle cx="115" cy="81" r="5" class="anim-gear"/>
          </g>
          <circle cx="84" cy="72" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Seated Hip Abductor Machine (front seated view pushing knees OUTWARD <-  -> against thigh pads!)
      machine_abductor: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="106" x2="148" y2="106" class="anim-floor"/>
          <!-- Machine base, backrest & seat -->
          <path d="M46 106 H118 M64 78 V106 M100 78 V106" class="anim-machine"/>
          <rect x="68" y="32" width="28" height="40" rx="4" class="anim-pad"/>
          <rect x="60" y="72" width="44" height="8" rx="3" class="anim-pad"/>
          <!-- Bold outward LEFT & RIGHT arrows -->
          <path d="M50 86 H26" class="anim-guide"/>
          <polygon points="21,86 30,81 30,91" class="anim-arrow-head"/>
          <path d="M114 86 H138" class="anim-guide"/>
          <polygon points="143,86 134,81 134,91" class="anim-arrow-head"/>
          <!-- Seated torso & hands on side grips -->
          <circle cx="82" cy="22" r="7.5" class="anim-head"/>
          <path d="M72 34 L92 34 L90 70 L74 70 Z" class="anim-torso-fill"/>
          <path d="M72 42 L62 60 L64 74 M92 42 L102 60 L100 74" class="anim-limb"/>
          <!-- Outer thigh pads moving OUTWARD with the knees -->
          <rect x="62" y="76" width="6" height="16" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="62;40;62" ${EASE}/>
          </rect>
          <rect x="96" y="76" width="6" height="16" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="96;118;96" ${EASE}/>
          </rect>
          <!-- Both thighs/knees pushing wide OUTWARD -->
          <path class="anim-accent" d="M76 72 L71 84 L71 104">
            <animate attributeName="d" dur="2.2s" values="M76 72 L71 84 L71 104; M76 72 L49 84 L52 104; M76 72 L71 84 L71 104" ${EASE}/>
          </path>
          <path class="anim-accent" d="M88 72 L93 84 L93 104">
            <animate attributeName="d" dur="2.2s" values="M88 72 L93 84 L93 104; M88 72 L115 84 L112 104; M88 72 L93 84 L93 104" ${EASE}/>
          </path>
        </svg>`,

      cable_lat_pulldown: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="106" x2="148" y2="106" class="anim-floor"/>
          <path d="M34 106 V14 H130 V106" class="anim-machine"/>
          <rect x="60" y="80" width="44" height="7" rx="3" class="anim-pad"/>
          <rect x="64" y="68" width="36" height="5" rx="2.5" class="anim-pad"/>
          <!-- Downward pull arrows -->
          <path d="M24 28 V52" class="anim-guide"/>
          <polygon points="24,57 19,49 29,49" class="anim-arrow-head"/>
          <line x1="82" y1="14" x2="82" y2="24" class="anim-cable">
            <animate attributeName="y2" dur="2.2s" values="24;48;24" ${EASE}/>
          </line>
          <line x1="50" y1="24" x2="114" y2="24" class="anim-gear-line">
            <animate attributeName="y1" dur="2.2s" values="24;48;24" ${EASE}/>
            <animate attributeName="y2" dur="2.2s" values="24;48;24" ${EASE}/>
          </line>
          <circle cx="82" cy="38" r="7.5" class="anim-head"/>
          <path d="M70 50 L94 50 L91 79 L73 79 Z" class="anim-torso-fill"/>
          <path d="M74 79 L72 104 M90 79 L92 104" class="anim-limb"/>
          <path class="anim-accent" d="M71 52 L60 36 L52 24">
            <animate attributeName="d" dur="2.2s" values="M71 52 L60 36 L52 24; M71 52 L50 66 L56 48; M71 52 L60 36 L52 24" ${EASE}/>
          </path>
          <path class="anim-accent" d="M93 52 L104 36 L112 24">
            <animate attributeName="d" dur="2.2s" values="M93 52 L104 36 L112 24; M93 52 L114 66 L108 48; M93 52 L104 36 L112 24" ${EASE}/>
          </path>
        </svg>`,

      cable_seated_row: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M136 106 V20 M116 106 L124 72" class="anim-machine"/>
          <rect x="130" y="38" width="14" height="40" rx="2" class="anim-machine-fill"/>
          <rect x="28" y="82" width="52" height="7" rx="3" class="anim-pad"/>
          <path d="M40 89 V106 M70 89 V106" class="anim-machine"/>
          <!-- Bold horizontal pull arrow -->
          <path d="M98 36 H70" class="anim-guide"/>
          <polygon points="65,36 73,31 73,41" class="anim-arrow-head"/>
          <circle cx="52" cy="40" r="7.5" class="anim-head"/>
          <path d="M52 49 L52 80" class="anim-torso"/>
          <path d="M52 80 L88 80 L118 76" class="anim-limb"/>
          <line x1="130" y1="62" x2="100" y2="62" class="anim-cable">
            <animate attributeName="x2" dur="2.1s" values="100;66;100" ${EASE}/>
          </line>
          <rect x="96" y="56" width="8" height="12" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.1s" values="96;62;96" ${EASE}/>
          </rect>
          <path class="anim-accent" d="M52 54 L76 59 L100 62">
            <animate attributeName="d" dur="2.1s" values="M52 54 L76 59 L100 62; M52 54 L36 67 L66 62; M52 54 L76 59 L100 62" ${EASE}/>
          </path>
          <circle cx="52" cy="54" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Face Pull (side/3/4 view: cable pulley at face height pulling rope straight toward forehead/ears with bold <- arrow!)
      face_pull: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <!-- Cable stack on right with pulley at face height -->
          <path d="M134 106 V16" class="anim-machine"/>
          <rect x="128" y="38" width="14" height="42" rx="2" class="anim-machine-fill"/>
          <circle cx="130" cy="34" r="4" class="anim-gear"/>
          <!-- Bold horizontal pull arrow toward face -->
          <path d="M108 20 H76" class="anim-guide"/>
          <polygon points="71,20 79,15 79,25" class="anim-arrow-head"/>
          <!-- Person standing in athletic split stance leaning slightly back -->
          <circle cx="52" cy="30" r="7.5" class="anim-head"/>
          <path d="M53 39 L58 70" class="anim-torso"/>
          <path d="M58 70 L46 104 M58 70 L72 104" class="anim-limb"/>
          <!-- Cable & rope pulling straight toward forehead/ears with high elbows -->
          <line x1="128" y1="34" x2="98" y2="38" class="anim-cable">
            <animate attributeName="x2" dur="2.1s" values="98;64;98" ${EASE}/>
            <animate attributeName="y2" dur="2.1s" values="38;32;38" ${EASE}/>
          </line>
          <path class="anim-accent" d="M54 44 L76 41 L98 38">
            <animate attributeName="d" dur="2.1s" values="M54 44 L76 41 L98 38; M54 44 L36 38 L64 32; M54 44 L76 41 L98 38" ${EASE}/>
          </path>
          <circle cx="98" cy="38" r="4" class="anim-gear">
            <animate attributeName="cx" dur="2.1s" values="98;64;98" ${EASE}/>
            <animate attributeName="cy" dur="2.1s" values="38;32;38" ${EASE}/>
          </circle>
          <circle cx="54" cy="44" r="3" class="anim-joint"/>
        </svg>`,

      cable_tricep: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M126 106 V14 H98" class="anim-machine"/>
          <rect x="120" y="34" width="14" height="42" rx="2" class="anim-machine-fill"/>
          <!-- Bold downward push arrow -->
          <path d="M108 50 V78" class="anim-guide"/>
          <polygon points="108,83 103,75 113,75" class="anim-arrow-head"/>
          <circle cx="66" cy="28" r="7.5" class="anim-head"/>
          <path d="M66 37 L66 70" class="anim-torso"/>
          <path d="M66 70 L58 104 M66 70 L74 104" class="anim-limb"/>
          <path d="M66 44 L72 60" class="anim-torso"/>
          <line x1="98" y1="14" x2="94" y2="46" class="anim-cable">
            <animate attributeName="y2" dur="1.9s" values="46;82;46" ${EASE}/>
            <animate attributeName="x2" dur="1.9s" values="94;86;94" ${EASE}/>
          </line>
          <path class="anim-accent" d="M72 60 L94 46">
            <animate attributeName="d" dur="1.9s" values="M72 60 L94 46; M72 60 L86 82; M72 60 L94 46" ${EASE}/>
          </path>
          <circle cx="94" cy="46" r="4.5" class="anim-gear">
            <animate attributeName="cy" dur="1.9s" values="46;82;46" ${EASE}/>
            <animate attributeName="cx" dur="1.9s" values="94;86;94" ${EASE}/>
          </circle>
          <circle cx="72" cy="60" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Cable Pallof Press (anti-rotation standing press straight forward from chest)
      cable_pallof: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M24 106 V18" class="anim-machine"/>
          <rect x="16" y="38" width="14" height="40" rx="2" class="anim-machine-fill"/>
          <!-- Bold forward press arrow -->
          <path d="M98 34 H124" class="anim-guide"/>
          <polygon points="129,34 121,29 121,39" class="anim-arrow-head"/>
          <circle cx="70" cy="26" r="7.5" class="anim-head"/>
          <path d="M70 35 L70 70" class="anim-torso"/>
          <path d="M70 70 L62 104 M70 70 L78 104" class="anim-limb"/>
          <line x1="28" y1="52" x2="82" y2="52" class="anim-cable">
            <animate attributeName="x2" dur="2.2s" values="82;114;82" ${EASE}/>
          </line>
          <path class="anim-accent" d="M70 46 L78 56 L84 52">
            <animate attributeName="d" dur="2.2s" values="M70 46 L78 56 L84 52; M70 46 L94 50 L114 52; M70 46 L78 56 L84 52" ${EASE}/>
          </path>
          <circle cx="84" cy="52" r="4" class="anim-gear">
            <animate attributeName="cx" dur="2.2s" values="84;114;84" ${EASE}/>
          </circle>
        </svg>`,

      cable_kickback: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M126 106 V16" class="anim-machine"/>
          <rect x="120" y="42" width="14" height="38" rx="2" class="anim-machine-fill"/>
          <!-- Backward kick arrow -->
          <path d="M56 88 Q42 84 32 70" class="anim-guide"/>
          <polygon points="29,65 30,74 38,70" class="anim-arrow-head"/>
          <circle cx="98" cy="36" r="7" class="anim-head"/>
          <path d="M92 42 L72 64" class="anim-torso"/>
          <path d="M90 46 L124 52" class="anim-limb"/>
          <path d="M72 64 L76 104" class="anim-limb"/>
          <line x1="124" y1="98" x2="66" y2="96" class="anim-cable">
            <animate attributeName="x2" dur="2.1s" values="66;36;66" ${EASE}/>
            <animate attributeName="y2" dur="2.1s" values="96;72;96" ${EASE}/>
          </line>
          <path class="anim-accent" d="M72 64 L68 82 L66 96">
            <animate attributeName="d" dur="2.1s" values="M72 64 L68 82 L66 96; M72 64 L54 68 L36 72; M72 64 L68 82 L66 96" ${EASE}/>
          </path>
          <circle cx="66" cy="96" r="3.5" class="anim-gear">
            <animate attributeName="cx" dur="2.1s" values="66;36;66" ${EASE}/>
            <animate attributeName="cy" dur="2.1s" values="96;72;96" ${EASE}/>
          </circle>
        </svg>`,

      // ===================== CARDIO MACHINES =====================
      // Dedicated Elliptical Machine: Flywheel, tall pivoting levers gripped by hands, oval gliding pedals!
      elliptical: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <!-- Elliptical base rail, console mast & flywheel -->
          <path d="M24 102 H134 M124 102 L120 34 L108 30" class="anim-machine"/>
          <circle cx="38" cy="88" r="14" class="anim-gear-ring"/>
          <circle cx="38" cy="88" r="3" class="anim-gear"/>
          <!-- Oval stride guide below pedals -->
          <ellipse cx="78" cy="88" rx="18" ry="6" class="anim-guide" stroke-dasharray="3 2"/>
          <!-- Moving tall handlebar levers (push-pull in opposite phase) -->
          <line x1="114" y1="42" x2="96" y2="92" class="anim-machine">
            <animate attributeName="x1" dur="1.4s" values="102;120;102" ${EASE}/>
            <animate attributeName="x2" dur="1.4s" values="98;74;98" ${EASE}/>
          </line>
          <line x1="118" y1="42" x2="76" y2="92" class="anim-machine" opacity="0.55">
            <animate attributeName="x1" dur="1.4s" values="120;102;120" ${EASE}/>
            <animate attributeName="x2" dur="1.4s" values="74;98;74" ${EASE}/>
          </line>
          <!-- Standing person firmly gripping tall moving handles -->
          <circle cx="76" cy="22" r="7.5" class="anim-head"/>
          <path d="M76 31 L74 60" class="anim-torso"/>
          <!-- Back arm gripping back lever -->
          <path class="anim-limb-back" d="M75 38 L94 44 L116 44">
            <animate attributeName="d" dur="1.4s" values="M75 38 L96 44 L118 44; M75 38 L88 46 L102 44; M75 38 L96 44 L118 44" ${EASE}/>
          </path>
          <!-- Front arm gripping front lever -->
          <path class="anim-accent" d="M75 38 L88 46 L102 44">
            <animate attributeName="d" dur="1.4s" values="M75 38 L88 46 L102 44; M75 38 L96 44 L118 44; M75 38 L88 46 L102 44" ${EASE}/>
          </path>
          <!-- Back leg gliding on elliptical pedal -->
          <path class="anim-limb-back" d="M74 60 L66 78 L60 88">
            <animate attributeName="d" dur="1.4s" values="M74 60 L64 76 L58 88; M74 60 L86 72 L94 84; M74 60 L64 76 L58 88" ${EASE}/>
          </path>
          <!-- Front leg gliding on elliptical pedal -->
          <path class="anim-accent" d="M74 60 L86 72 L94 84">
            <animate attributeName="d" dur="1.4s" values="M74 60 L86 72 L94 84; M74 60 L64 76 L58 88; M74 60 L86 72 L94 84" ${EASE}/>
          </path>
          <!-- Gliding foot pedals -->
          <rect x="86" y="83" width="16" height="4.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="1.4s" values="86;50;86" ${EASE}/>
            <animate attributeName="y" dur="1.4s" values="83;87;83" ${EASE}/>
          </rect>
          <rect x="50" y="87" width="16" height="4.5" rx="2" class="anim-gear" opacity="0.65">
            <animate attributeName="x" dur="1.4s" values="50;86;50" ${EASE}/>
            <animate attributeName="y" dur="1.4s" values="87;83;87" ${EASE}/>
          </rect>
        </svg>`,

      incline_walk: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M24 102 L126 84 L126 106 M126 84 L132 36 L118 32" class="anim-machine"/>
          <line x1="24" y1="99" x2="124" y2="81" class="anim-pad-stroke"/>
          <!-- Belt movement arrow -->
          <path d="M104 97 L76 102" class="anim-guide"/>
          <polygon points="71,103 80,97 81,105" class="anim-arrow-head"/>
          <circle cx="78" cy="24" r="7.5" class="anim-head"/>
          <path d="M77 33 L72 60" class="anim-torso"/>
          <path class="anim-limb" d="M75 40 L84 52 L94 48">
            <animate attributeName="d" dur="1.1s" values="M75 40 L84 52 L94 48; M75 40 L64 52 L56 46; M75 40 L84 52 L94 48" ${EASE}/>
          </path>
          <path class="anim-accent" d="M72 60 L88 72 L86 88">
            <animate attributeName="d" dur="1.1s" values="M72 60 L88 72 L86 88; M72 60 L60 76 L50 93; M72 60 L88 72 L86 88" ${EASE}/>
          </path>
          <path class="anim-limb-back" d="M72 60 L60 76 L50 93">
            <animate attributeName="d" dur="1.1s" values="M72 60 L60 76 L50 93; M72 60 L88 72 L86 88; M72 60 L60 76 L50 93" ${EASE}/>
          </path>
        </svg>`,

      // Upgraded StairMaster: ACTUAL animated scrolling escalator steps moving down-left + stepping legs!
      stairs: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <defs>
            <clipPath id="sm_steps_clip"><polygon points="36,105 36,92 108,54 118,54 118,105"/></clipPath>
          </defs>
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <!-- Machine frame, handrail & top console -->
          <path d="M36 106 H120 V52 M116 54 L124 28 H108 M78 60 L118 40" class="anim-machine"/>
          <!-- Moving escalator steps sliding smoothly down-left! -->
          <g clip-path="url(#sm_steps_clip)">
            <path d="M24 114 H46 V101 H68 V88 H90 V75 H112 V62 H134 V49 H156" class="anim-gear-line" fill="none">
              <animateTransform attributeName="transform" type="translate" from="0 0" to="-22 13" dur="1.1s" repeatCount="indefinite"/>
            </path>
          </g>
          <!-- Clear downward escalator direction arrow -->
          <path d="M104 82 L82 94" class="anim-guide"/>
          <polygon points="77,97 86,96 82,89" class="anim-arrow-head"/>
          <!-- Person upright holding side rail lightly & stepping UP -->
          <circle cx="74" cy="18" r="7" class="anim-head">
            <animate attributeName="cy" dur="1.1s" values="18;15;18" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M74 26 L70 54">
            <animate attributeName="d" dur="1.1s" values="M74 26 L70 54; M74 23 L70 51; M74 26 L70 54" ${EASE}/>
          </path>
          <path d="M73 34 L90 44 L106 44" class="anim-limb"/>
          <path class="anim-accent" d="M70 54 L94 52 L96 68">
            <animate attributeName="d" dur="1.1s" values="M70 54 L94 52 L96 68; M70 51 L78 72 L72 86; M70 54 L94 52 L96 68" ${EASE}/>
          </path>
          <path class="anim-limb-back" d="M70 54 L78 72 L72 86">
            <animate attributeName="d" dur="1.1s" values="M70 54 L78 72 L72 86; M70 51 L94 52 L96 68; M70 54 L78 72 L72 86" ${EASE}/>
          </path>
        </svg>`,

      // Upgraded Stationary Bike: Real 360-degree spinning crank & pedals + circular rotation arrow!
      bike: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <!-- Stationary bike frame -->
          <path d="M36 106 H132 M56 106 L64 72 M112 106 L114 44 L98 40 M64 72 L106 86" class="anim-machine"/>
          <!-- Front flywheel -->
          <circle cx="116" cy="86" r="14" class="anim-machine-fill"/>
          <!-- Saddle -->
          <rect x="52" y="67" width="22" height="6" rx="3" class="anim-pad"/>
          <!-- Circular chainring & spinning 360-degree pedals! -->
          <circle cx="84" cy="86" r="13" class="anim-guide" stroke-dasharray="3 3"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0 84 86" to="360 84 86" dur="1.1s" repeatCount="indefinite"/>
            <line x1="72" y1="86" x2="96" y2="86" class="anim-gear-line"/>
            <rect x="67" y="83" width="9" height="4.5" rx="2" class="anim-gear"/>
            <rect x="92" y="83" width="9" height="4.5" rx="2" class="anim-gear"/>
            <circle cx="84" cy="86" r="3" class="anim-head"/>
          </g>
          <!-- Rider -->
          <circle cx="78" cy="28" r="7.5" class="anim-head"/>
          <path d="M74 36 L62 66" class="anim-torso"/>
          <path d="M74 42 L98 42" class="anim-limb"/>
          <!-- Back leg cycling opposite phase -->
          <path class="anim-limb-back" d="M62 66 L76 74 L74 86">
            <animate attributeName="d" dur="1.1s" values="M62 66 L76 74 L74 86; M62 66 L84 68 L84 74; M62 66 L90 78 L96 86; M62 66 L80 86 L84 98; M62 66 L76 74 L74 86" ${EASE4}/>
          </path>
          <!-- Front leg cycling smoothly around pedal circle -->
          <path class="anim-accent" d="M62 66 L90 78 L96 86">
            <animate attributeName="d" dur="1.1s" values="M62 66 L90 78 L96 86; M62 66 L80 86 L84 98; M62 66 L76 74 L74 86; M62 66 L84 68 L84 74; M62 66 L90 78 L96 86" ${EASE4}/>
          </path>
        </svg>`,

      rower: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M24 94 H126 M28 94 V106 M122 94 V106" class="anim-machine"/>
          <circle cx="132" cy="84" r="13" class="anim-gear-ring"/>
          <!-- Horizontal slide/pull arrow -->
          <path d="M98 28 H62" class="anim-guide"/>
          <polygon points="57,28 65,23 65,33" class="anim-arrow-head"/>
          <rect x="66" y="88" width="18" height="6" rx="2.5" class="anim-pad">
            <animate attributeName="x" dur="2.2s" values="66;38;66" ${EASE}/>
          </rect>
          <circle cx="78" cy="44" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="2.2s" values="78;42;78" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 52 L74 86">
            <animate attributeName="d" dur="2.2s" values="M76 52 L74 86; M44 52 L48 86; M76 52 L74 86" ${EASE}/>
          </path>
          <path class="anim-limb" d="M74 86 L92 66 L112 92">
            <animate attributeName="d" dur="2.2s" values="M74 86 L92 66 L112 92; M48 86 L80 86 L112 92; M74 86 L92 66 L112 92" ${EASE}/>
          </path>
          <line x1="124" y1="74" x2="108" y2="66" class="anim-cable">
            <animate attributeName="x2" dur="2.2s" values="108;62;108" ${EASE}/>
            <animate attributeName="y2" dur="2.2s" values="66;64;66" ${EASE}/>
          </line>
          <path class="anim-accent" d="M76 56 L92 61 L108 66">
            <animate attributeName="d" dur="2.2s" values="M76 56 L92 61 L108 66; M46 58 L34 68 L62 64; M76 56 L92 61 L108 66" ${EASE}/>
          </path>
        </svg>`,

      // ===================== FREE WEIGHTS & BENCHES =====================
      bench_hip_thrust: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="104" x2="152" y2="104" class="anim-floor"/>
          <rect x="16" y="64" width="36" height="8" rx="3" class="anim-pad"/>
          <path d="M22 72 V104 M46 72 V104" class="anim-machine"/>
          <!-- Bold upward thrust arrow -->
          <path d="M84 52 V32" class="anim-guide"/>
          <polygon points="84,27 79,35 89,35" class="anim-arrow-head"/>
          <circle cx="44" cy="54" r="7.5" class="anim-head"/>
          <path class="anim-accent" d="M50 64 L82 86 L112 66 L116 102">
            <animate attributeName="d" dur="2.2s" values="M50 64 L82 86 L112 66 L116 102; M50 64 L84 64 L114 66 L116 102; M50 64 L82 86 L112 66 L116 102" ${EASE}/>
          </path>
          <circle cx="82" cy="80" r="6.5" class="anim-gear">
            <animate attributeName="cy" dur="2.2s" values="80;58;80" ${EASE}/>
            <animate attributeName="cx" dur="2.2s" values="82;84;82" ${EASE}/>
          </circle>
        </svg>`,

      bench_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="104" x2="152" y2="104" class="anim-floor"/>
          <rect x="26" y="76" width="84" height="7" rx="3" class="anim-pad"/>
          <path d="M36 83 V104 M100 83 V104" class="anim-machine"/>
          <!-- Upward press arrow -->
          <path d="M86 50 V28" class="anim-guide"/>
          <polygon points="86,23 81,31 91,31" class="anim-arrow-head"/>
          <circle cx="34" cy="68" r="7.5" class="anim-head"/>
          <path d="M42 72 L96 72 L116 74 L118 102" class="anim-torso"/>
          <path class="anim-accent" d="M58 70 L50 82 L60 58">
            <animate attributeName="d" dur="2.1s" values="M58 70 L50 82 L60 58; M58 70 L59 50 L60 32; M58 70 L50 82 L60 58" ${EASE}/>
          </path>
          <rect x="52" y="52" width="16" height="6" rx="2.5" class="anim-gear">
            <animate attributeName="y" dur="2.1s" values="52;26;52" ${EASE}/>
          </rect>
          <circle cx="58" cy="70" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Incline Dumbbell Press (45-degree angled incline bench clearly visible!)
      incline_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="104" x2="152" y2="104" class="anim-floor"/>
          <!-- 45-degree incline bench backrest + seat + legs -->
          <path d="M36 104 V82 M94 104 V82 M56 64 L56 104" class="anim-machine"/>
          <path d="M36 44 L72 80 L102 80" class="anim-pad-stroke"/>
          <!-- Upward press arrow -->
          <path d="M98 44 V22" class="anim-guide"/>
          <polygon points="98,17 93,25 103,25" class="anim-arrow-head"/>
          <circle cx="48" cy="38" r="7.5" class="anim-head"/>
          <path d="M53 45 L76 74" class="anim-torso"/>
          <path d="M76 74 L104 76 L108 102" class="anim-limb"/>
          <path class="anim-accent" d="M62 56 L58 70 L74 52">
            <animate attributeName="d" dur="2.1s" values="M62 56 L58 70 L74 52; M62 56 L68 38 L74 22; M62 56 L58 70 L74 52" ${EASE}/>
          </path>
          <rect x="66" y="47" width="16" height="6" rx="2.5" class="anim-gear">
            <animate attributeName="y" dur="2.1s" values="47;17;47" ${EASE}/>
          </rect>
          <circle cx="62" cy="56" r="3" class="anim-joint"/>
        </svg>`,

      floor_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="100" x2="152" y2="100" class="anim-floor"/>
          <rect x="18" y="95" width="128" height="5" rx="2.5" class="anim-pad"/>
          <path d="M84 66 V44" class="anim-guide"/>
          <polygon points="84,39 79,47 89,47" class="anim-arrow-head"/>
          <circle cx="32" cy="86" r="7.5" class="anim-head"/>
          <path d="M40 90 L92 90 L112 68 L126 94" class="anim-torso"/>
          <path class="anim-accent" d="M54 88 L46 92 L58 72">
            <animate attributeName="d" dur="2.0s" values="M54 88 L46 92 L58 72; M54 88 L56 66 L58 46; M54 88 L46 92 L58 72" ${EASE}/>
          </path>
          <rect x="50" y="66" width="16" height="6" rx="2.5" class="anim-gear">
            <animate attributeName="y" dur="2.0s" values="66;40;66" ${EASE}/>
          </rect>
          <circle cx="54" cy="88" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Seated Shoulder Press (upright gym bench with clear seat + backrest supporting the back!)
      seated_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="106" x2="150" y2="106" class="anim-floor"/>
          <!-- Upright bench legs, seat pad & supportive backrest -->
          <path d="M48 106 V78 M92 106 V78" class="anim-machine"/>
          <rect x="44" y="72" width="52" height="7" rx="3" class="anim-pad"/>
          <rect x="42" y="34" width="8" height="40" rx="3" class="anim-pad"/>
          <!-- Bold upward press arrow -->
          <path d="M98 44 V20" class="anim-guide"/>
          <polygon points="98,15 93,23 103,23" class="anim-arrow-head"/>
          <!-- Person seated with back supported firmly on backrest -->
          <circle cx="59" cy="28" r="7.5" class="anim-head"/>
          <path d="M57 37 L57 70" class="anim-torso"/>
          <path d="M57 70 L90 72 L92 104" class="anim-limb"/>
          <!-- Arm pressing dumbbell straight overhead -->
          <path class="anim-accent" d="M57 44 L72 52 L74 36">
            <animate attributeName="d" dur="2.1s" values="M57 44 L72 52 L74 36; M57 44 L64 28 L68 14; M57 44 L72 52 L74 36" ${EASE}/>
          </path>
          <rect x="66" y="30" width="15" height="6" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.1s" values="66;60;66" ${EASE}/>
            <animate attributeName="y" dur="2.1s" values="30;8;30" ${EASE}/>
          </rect>
          <circle cx="57" cy="44" r="3" class="anim-joint"/>
        </svg>`,

      press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <!-- Upward press arrows -->
          <path d="M36 42 V20" class="anim-guide"/>
          <polygon points="36,15 31,23 41,23" class="anim-arrow-head"/>
          <path d="M128 42 V20" class="anim-guide"/>
          <polygon points="128,15 123,23 133,23" class="anim-arrow-head"/>
          <circle cx="82" cy="42" r="8" class="anim-head"/>
          <path d="M71 54 L93 54 L90 82 L74 82 Z" class="anim-torso-fill"/>
          <path d="M76 82 L72 104 M88 82 L92 104" class="anim-limb"/>
          <path class="anim-accent" d="M71 56 L54 60 L54 40">
            <animate attributeName="d" dur="2.1s" values="M71 56 L54 60 L54 40; M71 56 L62 36 L64 18; M71 56 L54 60 L54 40" ${EASE}/>
          </path>
          <path class="anim-accent" d="M93 56 L110 60 L110 40">
            <animate attributeName="d" dur="2.1s" values="M93 56 L110 60 L110 40; M93 56 L102 36 L100 18; M93 56 L110 60 L110 40" ${EASE}/>
          </path>
          <rect x="47" y="35" width="14" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.1s" values="47;57;47" ${EASE}/>
            <animate attributeName="y" dur="2.1s" values="35;13;35" ${EASE}/>
          </rect>
          <rect x="103" y="35" width="14" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.1s" values="103;93;103" ${EASE}/>
            <animate attributeName="y" dur="2.1s" values="35;13;35" ${EASE}/>
          </rect>
        </svg>`,

      // Upgraded Bicep Curl: CRYSTAL-CLEAR FRONT VIEW with arms clearly outside torso, visible dumbbells & upward curl arrows!
      bicep_curl: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <!-- Bold curved upward curl arrows outside both arms -->
          <path d="M40 78 Q32 62 40 46" class="anim-guide"/>
          <polygon points="43,41 35,46 43,50" class="anim-arrow-head"/>
          <path d="M124 78 Q132 62 124 46" class="anim-guide"/>
          <polygon points="121,41 121,50 129,46" class="anim-arrow-head"/>
          <!-- Standing front-facing body -->
          <circle cx="82" cy="22" r="8" class="anim-head"/>
          <path d="M71 34 L93 34 L90 68 L74 68 Z" class="anim-torso-fill"/>
          <path d="M76 68 L72 104 M88 68 L92 104" class="anim-limb"/>
          <!-- Left & Right upper arms clearly separated at sides, elbows pinned -->
          <path d="M71 38 L61 60 M93 38 L103 60" class="anim-limb"/>
          <!-- Forearms curling dumbbells cleanly UP to shoulders -->
          <path class="anim-accent" d="M61 60 L56 80">
            <animate attributeName="d" dur="2.1s" values="M61 60 L56 80; M61 60 L54 42; M61 60 L56 80" ${EASE}/>
          </path>
          <path class="anim-accent" d="M103 60 L108 80">
            <animate attributeName="d" dur="2.1s" values="M103 60 L108 80; M103 60 L110 42; M103 60 L108 80" ${EASE}/>
          </path>
          <!-- Clearly visible dumbbells in both hands -->
          <rect x="49" y="78" width="14" height="6" rx="2.5" class="anim-gear">
            <animate attributeName="y" dur="2.1s" values="78;38;78" ${EASE}/>
            <animate attributeName="x" dur="2.1s" values="49;47;49" ${EASE}/>
          </rect>
          <rect x="101" y="78" width="14" height="6" rx="2.5" class="anim-gear">
            <animate attributeName="y" dur="2.1s" values="78;38;78" ${EASE}/>
            <animate attributeName="x" dur="2.1s" values="101;103;101" ${EASE}/>
          </rect>
          <circle cx="61" cy="60" r="3" class="anim-joint"/>
          <circle cx="103" cy="60" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Dumbbell Tricep Kickback (bent-over extending dumbbell straight back ->)
      db_tricep_kickback: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <!-- Curved backward extension arrow -->
          <path d="M84 74 Q64 72 52 54" class="anim-guide"/>
          <polygon points="49,49 50,58 58,54" class="anim-arrow-head"/>
          <circle cx="108" cy="36" r="7.5" class="anim-head"/>
          <path d="M100 42 L68 58" class="anim-torso"/>
          <path d="M68 58 L64 82 L66 102 M68 58 L82 82 L86 102" class="anim-limb"/>
          <path d="M94 46 L82 54" class="anim-torso"/>
          <path class="anim-accent" d="M82 54 L84 74">
            <animate attributeName="d" dur="2.0s" values="M82 54 L84 74; M82 54 L58 50; M82 54 L84 74" ${EASE}/>
          </path>
          <rect x="78" y="72" width="12" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.0s" values="78;51;78" ${EASE}/>
            <animate attributeName="y" dur="2.0s" values="72;47;72" ${EASE}/>
          </rect>
          <circle cx="82" cy="54" r="3" class="anim-joint"/>
        </svg>`,

      lateral_raise: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="22" y1="106" x2="142" y2="106" class="anim-floor"/>
          <!-- Outward & upward lift arc arrows -->
          <path d="M44 68 Q34 56 36 42" class="anim-guide"/>
          <polygon points="37,37 31,44 41,45" class="anim-arrow-head"/>
          <path d="M120 68 Q130 56 128 42" class="anim-guide"/>
          <polygon points="127,37 123,45 133,44" class="anim-arrow-head"/>
          <circle cx="82" cy="22" r="8.5" class="anim-head"/>
          <path d="M69 36 Q82 33 95 36 L92 70 L72 70 Z" class="anim-torso-fill"/>
          <path d="M75 70 L72 104 M89 70 L92 104" class="anim-limb"/>
          <path class="anim-accent" d="M70 40 L62 56 L58 72">
            <animate attributeName="d" dur="2.2s" values="M70 40 L62 56 L58 72; M70 40 L52 44 L36 42; M70 40 L62 56 L58 72" ${EASE}/>
          </path>
          <path class="anim-accent" d="M94 40 L102 56 L106 72">
            <animate attributeName="d" dur="2.2s" values="M94 40 L102 56 L106 72; M94 40 L112 44 L128 42; M94 40 L102 56 L106 72" ${EASE}/>
          </path>
          <rect x="52" y="70" width="11" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="52;30;52" ${EASE}/>
            <animate attributeName="y" dur="2.2s" values="70;39;70" ${EASE}/>
          </rect>
          <rect x="101" y="70" width="11" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="101;123;101" ${EASE}/>
            <animate attributeName="y" dur="2.2s" values="70;39;70" ${EASE}/>
          </rect>
        </svg>`,

      row: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <!-- Upward row arrow -->
          <path d="M108 78 V54" class="anim-guide"/>
          <polygon points="108,49 103,57 113,57" class="anim-arrow-head"/>
          <circle cx="102" cy="34" r="7.5" class="anim-head"/>
          <path d="M95 41 L66 60" class="anim-torso"/>
          <path d="M66 60 L62 82 L64 102 M66 60 L78 82 L82 102" class="anim-limb"/>
          <path class="anim-accent" d="M90 45 L90 64 L90 82">
            <animate attributeName="d" dur="1.9s" values="M90 45 L90 64 L90 82; M90 45 L72 48 L76 64; M90 45 L90 64 L90 82" ${EASE}/>
          </path>
          <rect x="83" y="81" width="14" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="1.9s" values="83;69;83" ${EASE}/>
            <animate attributeName="y" dur="1.9s" values="81;63;81" ${EASE}/>
          </rect>
          <circle cx="90" cy="45" r="3" class="anim-joint"/>
        </svg>`,

      // Dedicated Dumbbell Lunges (clearly holding visible amber dumbbells in BOTH hanging hands!)
      dumbbell_lunge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <!-- Clear vertical down/up motion arrow -->
          <path d="M126 38 V66" class="anim-guide"/>
          <polygon points="126,71 121,63 131,63" class="anim-arrow-head"/>
          <circle cx="76" cy="20" r="8" class="anim-head">
            <animate attributeName="cy" dur="2.2s" values="20;36;20" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 29 L74 56">
            <animate attributeName="d" dur="2.2s" values="M76 29 L74 56; M76 45 L74 72; M76 29 L74 56" ${EASE}/>
          </path>
          <path class="anim-limb-back" d="M74 56 L60 79 L44 102">
            <animate attributeName="d" dur="2.2s" values="M74 56 L60 79 L44 102; M74 72 L64 96 L44 102; M74 56 L60 79 L44 102" ${EASE}/>
          </path>
          <path class="anim-accent" d="M74 56 L92 78 L104 102">
            <animate attributeName="d" dur="2.2s" values="M74 56 L92 78 L104 102; M74 72 L104 75 L104 102; M74 56 L92 78 L104 102" ${EASE}/>
          </path>
          <!-- Hanging arms holding clearly visible dumbbells on both sides -->
          <path class="anim-limb" d="M75 36 L72 64">
            <animate attributeName="d" dur="2.2s" values="M75 36 L72 64; M75 52 L72 80; M75 36 L72 64" ${EASE}/>
          </path>
          <rect x="65" y="64" width="15" height="6.5" rx="2.5" class="anim-gear">
            <animate attributeName="y" dur="2.2s" values="64;80;64" ${EASE}/>
          </rect>
        </svg>`,

      lunge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <path d="M126 38 V66" class="anim-guide"/>
          <polygon points="126,71 121,63 131,63" class="anim-arrow-head"/>
          <circle cx="76" cy="20" r="8" class="anim-head">
            <animate attributeName="cy" dur="2.2s" values="20;36;20" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 29 L74 56">
            <animate attributeName="d" dur="2.2s" values="M76 29 L74 56; M76 45 L74 72; M76 29 L74 56" ${EASE}/>
          </path>
          <path class="anim-limb" d="M75 36 L86 48 L76 54">
            <animate attributeName="d" dur="2.2s" values="M75 36 L86 48 L76 54; M75 52 L86 64 L76 70; M75 36 L86 48 L76 54" ${EASE}/>
          </path>
          <path class="anim-accent" d="M74 56 L92 78 L104 102">
            <animate attributeName="d" dur="2.2s" values="M74 56 L92 78 L104 102; M74 72 L104 75 L104 102; M74 56 L92 78 L104 102" ${EASE}/>
          </path>
          <path class="anim-limb-back" d="M74 56 L60 79 L44 102">
            <animate attributeName="d" dur="2.2s" values="M74 56 L60 79 L44 102; M74 72 L64 96 L44 102; M74 56 L60 79 L44 102" ${EASE}/>
          </path>
        </svg>`,

      step_up: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <rect x="86" y="76" width="48" height="8" rx="3" class="anim-pad"/>
          <path d="M92 84 V106 M128 84 V106" class="anim-machine"/>
          <!-- Upward step arrow -->
          <path d="M138 56 V32" class="anim-guide"/>
          <polygon points="138,27 133,35 143,35" class="anim-arrow-head"/>
          <circle cx="76" cy="30" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="2.1s" values="76;102;76" ${EASE}/>
            <animate attributeName="cy" dur="2.1s" values="30;14;30" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 39 L74 66">
            <animate attributeName="d" dur="2.1s" values="M76 39 L74 66; M102 23 L100 48; M76 39 L74 66" ${EASE}/>
          </path>
          <!-- Hanging arm holding dumbbell -->
          <path class="anim-limb" d="M76 44 L74 68">
            <animate attributeName="d" dur="2.1s" values="M76 44 L74 68; M102 28 L100 52; M76 44 L74 68" ${EASE}/>
          </path>
          <rect x="68" y="67" width="12" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.1s" values="68;94;68" ${EASE}/>
            <animate attributeName="y" dur="2.1s" values="67;51;67" ${EASE}/>
          </rect>
          <path class="anim-accent" d="M74 66 L96 60 L100 76">
            <animate attributeName="d" dur="2.1s" values="M74 66 L96 60 L100 76; M100 48 L100 62 L100 76; M74 66 L96 60 L100 76" ${EASE}/>
          </path>
          <path class="anim-limb-back" d="M74 66 L60 86 L54 104">
            <animate attributeName="d" dur="2.1s" values="M74 66 L60 86 L54 104; M100 48 L108 62 L108 76; M74 66 L60 86 L54 104" ${EASE}/>
          </path>
        </svg>`,

      bw_squat: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="104" x2="144" y2="104" class="anim-floor"/>
          <path d="M40 44 V72" class="anim-guide"/>
          <polygon points="40,77 35,69 45,69" class="anim-arrow-head"/>
          <circle cx="76" cy="22" r="8" class="anim-head">
            <animate attributeName="cy" dur="2.2s" values="22;40;22" ${EASE}/>
            <animate attributeName="cx" dur="2.2s" values="76;82;76" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 31 L74 58">
            <animate attributeName="d" dur="2.2s" values="M76 31 L74 58; M80 49 L62 76; M76 31 L74 58" ${EASE}/>
          </path>
          <path class="anim-accent" d="M76 38 L82 54 L88 64">
            <animate attributeName="d" dur="2.2s" values="M76 38 L82 54 L88 64; M78 56 L96 54 L112 52; M76 38 L82 54 L88 64" ${EASE}/>
          </path>
          <path class="anim-limb" d="M74 58 L78 80 L78 102">
            <animate attributeName="d" dur="2.2s" values="M74 58 L78 80 L78 102; M62 76 L92 78 L78 102; M74 58 L78 80 L78 102" ${EASE}/>
          </path>
        </svg>`,

      squat: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="104" x2="144" y2="104" class="anim-floor"/>
          <path d="M40 44 V72" class="anim-guide"/>
          <polygon points="40,77 35,69 45,69" class="anim-arrow-head"/>
          <circle cx="76" cy="22" r="8" class="anim-head">
            <animate attributeName="cy" dur="2.2s" values="22;40;22" ${EASE}/>
            <animate attributeName="cx" dur="2.2s" values="76;82;76" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 31 L74 58">
            <animate attributeName="d" dur="2.2s" values="M76 31 L74 58; M80 49 L62 76; M76 31 L74 58" ${EASE}/>
          </path>
          <path class="anim-accent" d="M76 38 L86 48 L92 40">
            <animate attributeName="d" dur="2.2s" values="M76 38 L86 48 L92 40; M78 56 L88 64 L96 56; M76 38 L86 48 L92 40" ${EASE}/>
          </path>
          <rect x="89" y="34" width="10" height="10" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="89;93;89" ${EASE}/>
            <animate attributeName="y" dur="2.2s" values="34;50;34" ${EASE}/>
          </rect>
          <path class="anim-limb" d="M74 58 L78 80 L78 102">
            <animate attributeName="d" dur="2.2s" values="M74 58 L78 80 L78 102; M62 76 L92 78 L78 102; M74 58 L78 80 L78 102" ${EASE}/>
          </path>
        </svg>`,

      hinge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="104" x2="144" y2="104" class="anim-floor"/>
          <!-- Hip-hinge back arrow -->
          <path d="M56 54 H34" class="anim-guide"/>
          <polygon points="29,54 37,49 37,59" class="anim-arrow-head"/>
          <circle cx="78" cy="22" r="8" class="anim-head">
            <animate attributeName="cx" dur="2.4s" values="78;106;78" ${EASE}/>
            <animate attributeName="cy" dur="2.4s" values="22;48;22" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 31 L72 58">
            <animate attributeName="d" dur="2.4s" values="M76 31 L72 58; M98 51 L56 62; M76 31 L72 58" ${EASE}/>
          </path>
          <path class="anim-accent" d="M75 38 L78 66">
            <animate attributeName="d" dur="2.4s" values="M75 38 L78 66; M92 54 L88 86; M75 38 L78 66" ${EASE}/>
          </path>
          <rect x="72" y="65" width="12" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.4s" values="72;82;72" ${EASE}/>
            <animate attributeName="y" dur="2.4s" values="65;85;65" ${EASE}/>
          </rect>
          <path class="anim-limb" d="M72 58 L74 80 L74 102">
            <animate attributeName="d" dur="2.4s" values="M72 58 L74 80 L74 102; M56 62 L76 82 L74 102; M72 58 L74 80 L74 102" ${EASE}/>
          </path>
        </svg>`,

      // ===================== MAT, PILATES, CORE & BANDS =====================
      bridge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <path d="M80 56 V36" class="anim-guide"/>
          <polygon points="80,31 75,39 85,39" class="anim-arrow-head"/>
          <circle cx="34" cy="88" r="7.5" class="anim-head"/>
          <path class="anim-accent" d="M42 92 L78 92 L106 70 L114 96">
            <animate attributeName="d" dur="2.2s" values="M42 92 L78 92 L106 70 L114 96; M42 92 L82 64 L110 66 L114 96; M42 92 L78 92 L106 70 L114 96" ${EASE}/>
          </path>
        </svg>`,

      // Dedicated Single-Leg Glute Bridge (ONE foot planted, OTHER leg clearly extended straight up at 45 degrees!)
      single_leg_bridge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <!-- Upward hip thrust arrow -->
          <path d="M74 52 V32" class="anim-guide"/>
          <polygon points="74,27 69,35 79,35" class="anim-arrow-head"/>
          <circle cx="32" cy="88" r="7.5" class="anim-head"/>
          <!-- Torso + planted working leg -->
          <path class="anim-torso" d="M40 92 L78 92">
            <animate attributeName="d" dur="2.2s" values="M40 92 L78 92; M40 92 L82 64; M40 92 L78 92" ${EASE}/>
          </path>
          <path class="anim-limb" d="M78 92 L106 70 L112 96">
            <animate attributeName="d" dur="2.2s" values="M78 92 L106 70 L112 96; M82 64 L108 66 L112 96; M78 92 L106 70 L112 96" ${EASE}/>
          </path>
          <!-- EXTENDED RAISED LEG held straight up in the air (accent color so 1-leg is unmistakable!) -->
          <path class="anim-accent" d="M78 92 L112 66 L138 46">
            <animate attributeName="d" dur="2.2s" values="M78 92 L112 66 L138 46; M82 64 L116 38 L142 18; M78 92 L112 66 L138 46" ${EASE}/>
          </path>
        </svg>`,

      // Dedicated Quadruped Glute Kickback (on all fours on mat kicking one heel up/back — NOT standing at a cable!)
      quadruped_kickback: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <!-- Upward-back kick arrow -->
          <path d="M52 72 Q40 58 34 42" class="anim-guide"/>
          <polygon points="32,36 30,45 39,43" class="anim-arrow-head"/>
          <circle cx="122" cy="54" r="7" class="anim-head"/>
          <path d="M114 58 L72 60" class="anim-torso"/>
          <!-- Arms straight on mat + supporting knee on mat -->
          <path d="M110 60 L110 95 M72 60 L72 94 L54 94" class="anim-limb"/>
          <!-- Working leg kicking heel up toward ceiling -->
          <path class="anim-accent" d="M72 60 L66 80 L58 92">
            <animate attributeName="d" dur="2.1s" values="M72 60 L66 80 L58 92; M72 60 L46 56 L42 36; M72 60 L66 80 L58 92" ${EASE}/>
          </path>
        </svg>`,

      // Upgraded True Forearm Plank (NO waving hand! Elbows planted firmly on mat, straight body, subtle core-brace pulse)
      plank: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <!-- Straight spine alignment line -->
          <line x1="28" y1="68" x2="118" y2="54" class="anim-guide" stroke-dasharray="4 3"/>
          <!-- Forearm & elbow firmly anchored on the mat -->
          <path d="M104 64 L104 94 L126 94" class="anim-accent"/>
          <!-- Head, straight torso & legs on toes -->
          <circle cx="122" cy="59" r="7.5" class="anim-head"/>
          <path d="M114 63 L64 74 L26 94" class="anim-torso"/>
          <!-- Subtle breathing / core bracing pulse around midsection -->
          <ellipse cx="76" cy="72" rx="16" ry="7" class="anim-core-glow">
            <animate attributeName="ry" dur="2.4s" values="6;10;6" ${EASE}/>
            <animate attributeName="opacity" dur="2.4s" values="0.35;0.9;0.35" ${EASE}/>
          </ellipse>
        </svg>`,

      // Dedicated Side Plank (supported on one forearm, hips lifted straight with upward arrow)
      side_plank: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <path d="M74 86 V68" class="anim-guide"/>
          <polygon points="74,63 69,71 79,71" class="anim-arrow-head"/>
          <circle cx="120" cy="48" r="7.5" class="anim-head"/>
          <path d="M112 52 L106 94 L124 94" class="anim-limb"/>
          <path d="M112 54 L72 68 L28 94" class="anim-accent-thick"/>
          <!-- Top arm reaching gracefully up -->
          <path d="M108 54 L108 26" class="anim-limb"/>
          <ellipse cx="76" cy="68" rx="12" ry="6" class="anim-core-glow">
            <animate attributeName="opacity" dur="2.4s" values="0.35;0.9;0.35" ${EASE}/>
          </ellipse>
        </svg>`,

      // Dedicated Mountain Climbers (high plank driving alternating knees forward to chest)
      mountain_climber: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <path d="M62 84 H86" class="anim-guide"/>
          <polygon points="91,84 83,79 83,89" class="anim-arrow-head"/>
          <circle cx="116" cy="46" r="7.5" class="anim-head"/>
          <path d="M108 52 L60 66" class="anim-torso"/>
          <path d="M104 54 L106 94" class="anim-limb"/>
          <path class="anim-limb-back" d="M60 66 L44 80 L28 94">
            <animate attributeName="d" dur="1.3s" values="M60 66 L44 80 L28 94; M60 66 L86 76 L72 90; M60 66 L44 80 L28 94" ${EASE}/>
          </path>
          <path class="anim-accent" d="M60 66 L86 76 L72 90">
            <animate attributeName="d" dur="1.3s" values="M60 66 L86 76 L72 90; M60 66 L44 80 L28 94; M60 66 L86 76 L72 90" ${EASE}/>
          </path>
        </svg>`,

      // Dedicated Superman (lying face-down on mat lifting both arms & legs up)
      superman: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <path d="M30 76 V56" class="anim-guide"/>
          <polygon points="30,51 25,59 35,59" class="anim-arrow-head"/>
          <path d="M134 76 V56" class="anim-guide"/>
          <polygon points="134,51 129,59 139,59" class="anim-arrow-head"/>
          <circle cx="106" cy="86" r="7" class="anim-head">
            <animate attributeName="cy" dur="2.4s" values="86;72;86" ${EASE}/>
          </circle>
          <path class="anim-accent" d="M26 92 L66 92 L102 90 L136 92">
            <animate attributeName="d" dur="2.4s" values="M26 92 L66 92 L102 90 L136 92; M24 72 L68 92 L102 80 L138 66; M26 92 L66 92 L102 90 L136 92" ${EASE}/>
          </path>
        </svg>`,

      push: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <path d="M132 54 V78" class="anim-guide"/>
          <polygon points="132,83 127,75 137,75" class="anim-arrow-head"/>
          <circle cx="110" cy="52" r="7.5" class="anim-head">
            <animate attributeName="cy" dur="2.1s" values="52;74;52" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M102 58 L30 94">
            <animate attributeName="d" dur="2.1s" values="M102 58 L30 94; M102 80 L30 94; M102 58 L30 94" ${EASE}/>
          </path>
          <path class="anim-accent" d="M98 60 L99 78 L100 95">
            <animate attributeName="d" dur="2.1s" values="M98 60 L99 78 L100 95; M98 81 L82 86 L100 95; M98 60 L99 78 L100 95" ${EASE}/>
          </path>
        </svg>`,

      ab_wheel: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <path d="M96 42 H128" class="anim-guide"/>
          <polygon points="133,42 125,37 125,47" class="anim-arrow-head"/>
          <path d="M38 94 L22 92" class="anim-limb-back"/>
          <circle cx="72" cy="48" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="2.6s" values="72;96;72" ${EASE}/>
            <animate attributeName="cy" dur="2.6s" values="48;66;48" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M68 55 L38 94">
            <animate attributeName="d" dur="2.6s" values="M68 55 L38 94; M88 70 L38 94; M68 55 L38 94" ${EASE}/>
          </path>
          <path class="anim-accent" d="M68 58 L80 88">
            <animate attributeName="d" dur="2.6s" values="M68 58 L80 88; M88 72 L124 88; M68 58 L80 88" ${EASE}/>
          </path>
          <circle cx="80" cy="88" r="8" class="anim-gear-ring">
            <animate attributeName="cx" dur="2.6s" values="80;124;80" ${EASE}/>
          </circle>
          <circle cx="80" cy="88" r="2.5" class="anim-gear">
            <animate attributeName="cx" dur="2.6s" values="80;124;80" ${EASE}/>
          </circle>
        </svg>`,

      pilates_core: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <path d="M40 56 H22" class="anim-guide"/>
          <polygon points="17,56 25,51 25,61" class="anim-arrow-head"/>
          <path d="M120 72 H140" class="anim-guide"/>
          <polygon points="145,72 137,67 137,77" class="anim-arrow-head"/>
          <circle cx="38" cy="86" r="7.5" class="anim-head"/>
          <path d="M46 89 L86 89" class="anim-torso"/>
          <path d="M86 89 L96 66 L114 66" class="anim-limb-back"/>
          <path class="anim-accent" d="M52 88 L54 68 L54 50">
            <animate attributeName="d" dur="2.4s" values="M52 88 L54 68 L54 50; M52 88 L36 74 L22 76; M52 88 L54 68 L54 50" ${EASE}/>
          </path>
          <path class="anim-accent" d="M86 89 L96 66 L114 66">
            <animate attributeName="d" dur="2.4s" values="M86 89 L96 66 L114 66; M86 89 L112 84 L138 82; M86 89 L96 66 L114 66" ${EASE}/>
          </path>
        </svg>`,

      // Dedicated Seated Russian Twist (V-sit on mat rotating weight side to side)
      seated_twist: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <path d="M56 38 Q82 28 108 38" class="anim-guide"/>
          <polygon points="51,40 60,42 57,33" class="anim-arrow-head"/>
          <polygon points="113,40 107,33 104,42" class="anim-arrow-head"/>
          <circle cx="66" cy="48" r="7.5" class="anim-head"/>
          <path d="M68 56 L80 90 L108 72 L122 92" class="anim-torso"/>
          <path class="anim-accent" d="M72 62 L54 74">
            <animate attributeName="d" dur="2.0s" values="M72 62 L54 74; M72 62 L98 72; M72 62 L54 74" ${EASE}/>
          </path>
          <circle cx="54" cy="74" r="5" class="anim-gear">
            <animate attributeName="cx" dur="2.0s" values="54;98;54" ${EASE}/>
            <animate attributeName="cy" dur="2.0s" values="74;72;74" ${EASE}/>
          </circle>
        </svg>`,

      rotation: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="106" x2="148" y2="106" class="anim-floor"/>
          <path d="M24 106 V20" class="anim-machine"/>
          <path d="M46 78 Q80 54 116 26" class="anim-guide"/>
          <polygon points="120,23 111,24 116,32" class="anim-arrow-head"/>
          <circle cx="82" cy="24" r="8" class="anim-head"/>
          <path d="M71 36 L93 36 L90 68 L74 68 Z" class="anim-torso-fill"/>
          <path d="M76 68 L67 104 M88 68 L97 104" class="anim-limb"/>
          <line x1="24" y1="84" x2="48" y2="74" class="anim-cable">
            <animate attributeName="x2" dur="2.1s" values="48;116;48" ${EASE}/>
            <animate attributeName="y2" dur="2.1s" values="74;28;74" ${EASE}/>
          </line>
          <path class="anim-accent" d="M82 44 L64 60 L48 74">
            <animate attributeName="d" dur="2.1s" values="M82 44 L64 60 L48 74; M82 44 L100 36 L116 28; M82 44 L64 60 L48 74" ${EASE}/>
          </path>
          <circle cx="48" cy="74" r="4.5" class="anim-gear">
            <animate attributeName="cx" dur="2.1s" values="48;116;48" ${EASE}/>
            <animate attributeName="cy" dur="2.1s" values="74;28;74" ${EASE}/>
          </circle>
        </svg>`,

      band_pull: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <!-- Bold outward pull arrows -->
          <path d="M52 34 H30" class="anim-guide"/>
          <polygon points="25,34 33,29 33,39" class="anim-arrow-head"/>
          <path d="M112 34 H134" class="anim-guide"/>
          <polygon points="139,34 131,29 131,39" class="anim-arrow-head"/>
          <circle cx="82" cy="22" r="8" class="anim-head"/>
          <path d="M70 34 Q82 31 94 34 L91 70 L73 70 Z" class="anim-torso-fill"/>
          <path d="M76 70 L72 104 M88 70 L92 104" class="anim-limb"/>
          <line x1="64" y1="48" x2="100" y2="48" class="anim-gear-line">
            <animate attributeName="x1" dur="2.0s" values="64;36;64" ${EASE}/>
            <animate attributeName="x2" dur="2.0s" values="100;128;100" ${EASE}/>
          </line>
          <path class="anim-accent" d="M71 42 L60 50 L64 48">
            <animate attributeName="d" dur="2.0s" values="M71 42 L60 50 L64 48; M71 42 L52 46 L36 48; M71 42 L60 50 L64 48" ${EASE}/>
          </path>
          <path class="anim-accent" d="M93 42 L104 50 L100 48">
            <animate attributeName="d" dur="2.0s" values="M93 42 L104 50 L100 48; M93 42 L112 46 L128 48; M93 42 L104 50 L100 48" ${EASE}/>
          </path>
        </svg>`,

      band_walk: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <!-- Side-step arrows -->
          <path d="M56 18 H108" class="anim-guide"/>
          <polygon points="50,18 58,13 58,23" class="anim-arrow-head"/>
          <polygon points="114,18 106,13 106,23" class="anim-arrow-head"/>
          <g>
            <animateTransform attributeName="transform" type="translate" values="-10 0; 10 0; -10 0" dur="1.8s" ${EASE}/>
            <circle cx="82" cy="36" r="7.5" class="anim-head"/>
            <path d="M73 48 L91 48 L89 68 L75 68 Z" class="anim-torso-fill"/>
            <path class="anim-accent" d="M77 68 L68 84 L66 102">
              <animate attributeName="d" dur="1.8s" values="M77 68 L68 84 L66 102; M77 68 L58 84 L52 102; M77 68 L68 84 L66 102" ${EASE}/>
            </path>
            <path class="anim-accent" d="M87 68 L104 84 L110 102">
              <animate attributeName="d" dur="1.8s" values="M87 68 L104 84 L110 102; M87 68 L96 84 L98 102; M87 68 L104 84 L110 102" ${EASE}/>
            </path>
            <line x1="60" y1="84" x2="104" y2="84" class="anim-gear-line"/>
          </g>
        </svg>`,

      // ===================== MOBILITY & STRETCHING =====================
      shoulder_circles: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="22" y1="106" x2="142" y2="106" class="anim-floor"/>
          <circle cx="46" cy="48" r="13" class="anim-guide" stroke-dasharray="3 3"/>
          <circle cx="118" cy="48" r="13" class="anim-guide" stroke-dasharray="3 3"/>
          <circle cx="82" cy="22" r="8.5" class="anim-head"/>
          <path d="M69 36 Q82 33 95 36 L92 70 L72 70 Z" class="anim-torso-fill"/>
          <path d="M75 70 L72 104 M89 70 L92 104" class="anim-limb"/>
          <path class="anim-accent" d="M70 40 L56 38 L46 35">
            <animate attributeName="d" dur="2.4s" values="M70 40 L56 38 L46 35; M70 40 L52 44 L33 48; M70 40 L56 52 L46 61; M70 40 L60 44 L59 48; M70 40 L56 38 L46 35" ${EASE4}/>
          </path>
          <path class="anim-accent" d="M94 40 L108 38 L118 35">
            <animate attributeName="d" dur="2.4s" values="M94 40 L108 38 L118 35; M94 40 L112 44 L131 48; M94 40 L108 52 L118 61; M94 40 L104 44 L105 48; M94 40 L108 38 L118 35" ${EASE4}/>
          </path>
        </svg>`,

      cat_cow: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="22" y="96" width="120" height="4" rx="2" class="anim-pad"/>
          <path d="M80 30 V44" class="anim-guide"/>
          <polygon points="80,25 75,33 85,33" class="anim-arrow-head"/>
          <path d="M108 62 L108 96" class="anim-limb"/>
          <path d="M52 64 L52 96 L36 96" class="anim-limb"/>
          <path class="anim-accent-thick" d="M52 64 Q80 40 108 62">
            <animate attributeName="d" dur="2.8s" values="M52 64 Q80 40 108 62; M52 64 Q80 78 108 62; M52 64 Q80 40 108 62" ${EASE}/>
          </path>
          <circle cx="120" cy="66" r="7.5" class="anim-head">
            <animate attributeName="cy" dur="2.8s" values="66;52;66" ${EASE}/>
          </circle>
        </svg>`,

      // Dedicated World's Greatest Stretch (deep lunge + chest rotation arm opening up to sky)
      lunge_twist: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="102" x2="150" y2="102" class="anim-floor"/>
          <path d="M84 44 Q94 26 112 22" class="anim-guide"/>
          <polygon points="117,21 108,18 110,27" class="anim-arrow-head"/>
          <circle cx="104" cy="54" r="7" class="anim-head"/>
          <path d="M98 60 L66 74" class="anim-torso"/>
          <path d="M66 74 L46 86 L24 98" class="anim-limb-back"/>
          <path d="M66 74 L96 76 L98 100" class="anim-limb"/>
          <path d="M94 64 L94 100" class="anim-limb"/>
          <path class="anim-accent" d="M94 62 L84 82 L88 94">
            <animate attributeName="d" dur="2.6s" values="M94 62 L84 82 L88 94; M94 62 L100 40 L108 20; M94 62 L84 82 L88 94" ${EASE}/>
          </path>
        </svg>`,

      curtsy_lunge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="106" x2="148" y2="106" class="anim-floor"/>
          <path d="M94 100 Q74 98 54 100" class="anim-guide"/>
          <polygon points="48,100 57,95 57,105" class="anim-arrow-head"/>
          <circle cx="82" cy="20" r="8" class="anim-head">
            <animate attributeName="cy" dur="2.4s" values="20;36;20" ${EASE}/>
          </circle>
          <path class="anim-torso-fill" d="M72 32 L92 32 L90 62 L74 62 Z">
            <animate attributeName="d" dur="2.4s" values="M72 32 L92 32 L90 62 L74 62 Z; M72 48 L92 48 L90 76 L74 76 Z; M72 32 L92 32 L90 62 L74 62 Z" ${EASE}/>
          </path>
          <path class="anim-limb" d="M72 36 L62 48 L74 58 M92 36 L102 48 L90 58">
            <animate attributeName="d" dur="2.4s" values="M72 36 L62 48 L74 58 M92 36 L102 48 L90 58; M72 52 L62 64 L74 72 M92 52 L102 64 L90 72; M72 36 L62 48 L74 58 M92 36 L102 48 L90 58" ${EASE}/>
          </path>
          <path class="anim-limb-back" d="M88 62 L92 84 L96 104">
            <animate attributeName="d" dur="2.4s" values="M88 62 L92 84 L96 104; M86 76 L64 94 L50 102; M88 62 L92 84 L96 104" ${EASE}/>
          </path>
          <path class="anim-accent" d="M76 62 L74 84 L74 104">
            <animate attributeName="d" dur="2.4s" values="M76 62 L74 84 L74 104; M76 76 L88 82 L74 104; M76 62 L74 84 L74 104" ${EASE}/>
          </path>
        </svg>`,

      childs_pose: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <path d="M108 72 H136" class="anim-guide"/>
          <polygon points="141,72 133,67 133,77" class="anim-arrow-head"/>
          <path d="M36 94 L62 94 L46 78" class="anim-limb"/>
          <path class="anim-accent" d="M46 78 Q66 66 86 78 L128 92">
            <animate attributeName="d" dur="3.0s" values="M46 78 Q66 66 86 78 L124 92; M46 80 Q68 74 90 84 L138 92; M46 78 Q66 66 86 78 L124 92" ${EASE}/>
          </path>
          <circle cx="92" cy="84" r="7" class="anim-head">
            <animate attributeName="cy" dur="3.0s" values="82;88;82" ${EASE}/>
          </circle>
        </svg>`,

      hamstring_stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <path d="M90 54 L118 68" class="anim-guide"/>
          <polygon points="123,71 118,62 113,71" class="anim-arrow-head"/>
          <path d="M52 92 L126 92" class="anim-limb"/>
          <circle cx="60" cy="46" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="3.0s" values="56;82;56" ${EASE}/>
            <animate attributeName="cy" dur="3.0s" values="46;60;46" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M52 92 L58 54">
            <animate attributeName="d" dur="3.0s" values="M52 92 L58 54; M52 92 L78 66; M52 92 L58 54" ${EASE}/>
          </path>
          <path class="anim-accent" d="M58 60 L98 76">
            <animate attributeName="d" dur="3.0s" values="M58 60 L96 76; M76 70 L122 86; M58 60 L96 76" ${EASE}/>
          </path>
        </svg>`,

      hip_flexor_stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="102" x2="150" y2="102" class="anim-floor"/>
          <rect x="18" y="98" width="128" height="4" rx="2" class="anim-pad"/>
          <path d="M84 44 H110" class="anim-guide"/>
          <polygon points="115,44 107,39 107,49" class="anim-arrow-head"/>
          <path class="anim-limb-back" d="M68 74 L56 96 L36 96">
            <animate attributeName="d" dur="2.8s" values="M68 74 L56 96 L36 96; M80 78 L56 96 L36 96; M68 74 L56 96 L36 96" ${EASE}/>
          </path>
          <path class="anim-accent" d="M68 74 L98 74 L102 98">
            <animate attributeName="d" dur="2.8s" values="M68 74 L98 74 L102 98; M80 78 L108 76 L102 98; M68 74 L98 74 L102 98" ${EASE}/>
          </path>
          <path class="anim-torso" d="M68 74 L68 42">
            <animate attributeName="d" dur="2.8s" values="M68 74 L68 42; M80 78 L80 46; M68 74 L68 42" ${EASE}/>
          </path>
          <circle cx="68" cy="34" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="2.8s" values="68;80;68" ${EASE}/>
          </circle>
        </svg>`,

      chest_shoulder_stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <path d="M52 38 Q34 48 40 62" class="anim-guide"/>
          <polygon points="42,67 35,60 44,58" class="anim-arrow-head"/>
          <path d="M112 38 Q130 48 124 62" class="anim-guide"/>
          <polygon points="122,67 120,58 129,60" class="anim-arrow-head"/>
          <circle cx="82" cy="22" r="8" class="anim-head"/>
          <path d="M70 35 Q82 32 94 35 L91 70 L73 70 Z" class="anim-torso-fill"/>
          <path d="M76 70 L72 104 M88 70 L92 104" class="anim-limb"/>
          <path class="anim-accent" d="M71 40 L58 50 L68 58">
            <animate attributeName="d" dur="2.8s" values="M71 40 L58 50 L68 58; M71 40 L48 44 L34 38; M71 40 L58 50 L68 58" ${EASE}/>
          </path>
          <path class="anim-accent" d="M93 40 L106 50 L96 58">
            <animate attributeName="d" dur="2.8s" values="M93 40 L106 50 L96 58; M93 40 L116 44 L130 38; M93 40 L106 50 L96 58" ${EASE}/>
          </path>
        </svg>`,

      quad_stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <circle cx="82" cy="22" r="8" class="anim-head"/>
          <path d="M82 31 L82 64" class="anim-torso"/>
          <path d="M82 64 L82 104" class="anim-limb"/>
          <path class="anim-accent" d="M82 64 L82 86 L62 72">
            <animate attributeName="d" dur="2.6s" values="M82 64 L82 86 L66 76; M82 64 L78 86 L60 66; M82 64 L82 86 L66 76" ${EASE}/>
          </path>
          <path class="anim-limb" d="M82 38 L70 56 L62 72">
            <animate attributeName="d" dur="2.6s" values="M82 38 L72 58 L66 76; M82 38 L70 54 L60 66; M82 38 L72 58 L66 76" ${EASE}/>
          </path>
        </svg>`,

      glute_stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
          <circle cx="34" cy="88" r="7.5" class="anim-head"/>
          <path d="M42 92 L92 92" class="anim-torso"/>
          <path class="anim-limb-back" d="M92 92 L114 70 L124 94"/>
          <path class="anim-accent" d="M92 92 L82 66 L104 66">
            <animate attributeName="d" dur="2.8s" values="M92 92 L84 68 L106 68; M92 92 L74 62 L98 62; M92 92 L84 68 L106 68" ${EASE}/>
          </path>
          <path class="anim-limb" d="M56 90 L76 74 L94 68">
            <animate attributeName="d" dur="2.8s" values="M56 90 L76 74 L94 68; M56 90 L70 70 L84 64; M56 90 L76 74 L94 68" ${EASE}/>
          </path>
        </svg>`,

      calf_stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="106" x2="150" y2="106" class="anim-floor"/>
          <line x1="126" y1="18" x2="126" y2="106" class="anim-machine"/>
          <circle cx="94" cy="28" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="2.8s" values="94;102;94" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M92 37 L78 66">
            <animate attributeName="d" dur="2.8s" values="M92 37 L78 66; M100 37 L86 68; M92 37 L78 66" ${EASE}/>
          </path>
          <path class="anim-limb" d="M90 44 L126 44"/>
          <path class="anim-limb" d="M78 66 L102 84 L102 104">
            <animate attributeName="d" dur="2.8s" values="M78 66 L102 84 L102 104; M86 68 L110 84 L102 104; M78 66 L102 84 L102 104" ${EASE}/>
          </path>
          <path class="anim-accent" d="M78 66 L58 86 L42 104">
            <animate attributeName="d" dur="2.8s" values="M78 66 L58 86 L42 104; M86 68 L62 88 L42 104; M78 66 L58 86 L42 104" ${EASE}/>
          </path>
        </svg>`,

      stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <path d="M62 20 Q82 10 102 22" class="anim-guide"/>
          <polygon points="107,25 103,17 98,25" class="anim-arrow-head"/>
          <path d="M76 70 L70 104 M88 70 L94 104" class="anim-limb"/>
          <circle cx="82" cy="24" r="8" class="anim-head">
            <animate attributeName="cx" dur="3.0s" values="82;92;82" ${EASE}/>
            <animate attributeName="cy" dur="3.0s" values="24;28;24" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M82 70 Q82 52 82 34">
            <animate attributeName="d" dur="3.0s" values="M82 70 Q82 52 82 34; M82 70 Q88 52 92 38; M82 70 Q82 52 82 34" ${EASE}/>
          </path>
          <path class="anim-limb" d="M86 42 L98 56 L88 68">
            <animate attributeName="d" dur="3.0s" values="M86 42 L98 56 L88 68; M92 44 L102 58 L88 68; M86 42 L98 56 L88 68" ${EASE}/>
          </path>
          <path class="anim-accent" d="M78 42 L68 24 L76 14">
            <animate attributeName="d" dur="3.0s" values="M78 42 L68 24 L76 14; M86 42 L84 20 L104 18; M78 42 L68 24 L76 14" ${EASE}/>
          </path>
        </svg>`
    };

    return svgs[type] || svgs.bw_squat;
  }
};
