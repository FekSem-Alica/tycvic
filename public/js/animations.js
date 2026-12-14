// Anatomically grounded 2-joint SVG kinematics (anchored shoulders/hips, natural elbow & knee flexion + gym machines)
window.TYCVIC_ANIMATIONS = {
  render(animType) {
    const type = animType || 'squat';
    const EASE = 'calcMode="spline" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" repeatCount="indefinite"';
    const EASE4 = 'calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1" repeatCount="indefinite"';

    const svgs = {
      // 1. SEATED CHEST PRESS MACHINE — fixed shoulder on backrest, real elbow bend->extension pushing machine lever forward!
      machine_chest_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <!-- Machine frame & weight stack -->
          <path d="M24 106 V18 H72 M46 106 V78 H80" class="anim-machine"/>
          <rect x="16" y="34" width="16" height="44" rx="2" class="anim-machine-fill"/>
          <!-- Seat & backrest -->
          <rect x="46" y="74" width="34" height="7" rx="3" class="anim-pad"/>
          <rect x="42" y="36" width="8" height="40" rx="3" class="anim-pad"/>
          <!-- Horizontal push guide -->
          <path d="M114 48 H138 M132 43 L138 48 L132 53" class="anim-guide"/>
          <!-- Seated torso & legs (stationary against pad) -->
          <circle cx="58" cy="30" r="7.5" class="anim-head"/>
          <path d="M56 39 L56 72" class="anim-torso"/>
          <path d="M56 72 L82 74 L84 104" class="anim-limb"/>
          <!-- Machine pivoting press arm synced to hand -->
          <path class="anim-machine" d="M70 18 L76 58">
            <animate attributeName="d" dur="2.2s" values="M70 18 L74 58; M70 18 L108 56; M70 18 L74 58" ${EASE}/>
          </path>
          <!-- Handle grip synced to hand -->
          <rect x="70" y="46" width="8" height="12" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="70;104;70" ${EASE}/>
          </rect>
          <!-- Human 2-joint arm: FIXED shoulder (56,47) -> bending/extending elbow -> hand on handle -->
          <path class="anim-accent" d="M56 47 L46 60 L74 52">
            <animate attributeName="d" dur="2.2s" values="M56 47 L46 60 L74 52; M56 47 L82 51 L108 52; M56 47 L46 60 L74 52" ${EASE}/>
          </path>
          <circle cx="56" cy="47" r="3" class="anim-joint"/>
        </svg>`,

      // 2. SEATED LEG PRESS MACHINE — fixed hip on seat, real knee flexion->extension driving angled sled!
      machine_leg_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M20 106 H144 M68 106 L136 28 M126 106 V40" class="anim-machine"/>
          <path d="M26 58 L54 88 L76 86" class="anim-pad-stroke"/>
          <path d="M110 26 L128 14 M121 13 L128 14 L126 21" class="anim-guide"/>
          <!-- Reclined upper body -->
          <circle cx="32" cy="46" r="7" class="anim-head"/>
          <path d="M38 53 L58 78" class="anim-torso"/>
          <!-- Footplate sled moving along rail -->
          <path class="anim-gear-line" d="M88 52 L106 74">
            <animate attributeName="d" dur="2.3s" values="M86 52 L104 74; M112 30 L130 52; M86 52 L104 74" ${EASE}/>
          </path>
          <!-- 2-joint leg: FIXED hip (58,78) -> knee -> foot on sled -->
          <path class="anim-accent" d="M58 78 L70 50 L95 63">
            <animate attributeName="d" dur="2.3s" values="M58 78 L70 50 L95 63; M58 78 L89 61 L121 41; M58 78 L70 50 L95 63" ${EASE}/>
          </path>
          <circle cx="58" cy="78" r="3" class="anim-joint"/>
        </svg>`,

      // 3. LAT PULLDOWN — front view, fixed shoulders, elbows bend & drive down pulling overhead bar to upper chest!
      cable_lat_pulldown: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="106" x2="148" y2="106" class="anim-floor"/>
          <!-- Pulley frame -->
          <path d="M34 106 V14 H130 V106" class="anim-machine"/>
          <!-- Bench & thigh pad -->
          <rect x="60" y="80" width="44" height="7" rx="3" class="anim-pad"/>
          <rect x="64" y="68" width="36" height="5" rx="2.5" class="anim-pad"/>
          <!-- Cable -->
          <line x1="82" y1="14" x2="82" y2="24" class="anim-cable">
            <animate attributeName="y2" dur="2.2s" values="24;48;24" ${EASE}/>
          </line>
          <!-- Lat bar -->
          <line x1="50" y1="24" x2="114" y2="24" class="anim-gear-line">
            <animate attributeName="y1" dur="2.2s" values="24;48;24" ${EASE}/>
            <animate attributeName="y2" dur="2.2s" values="24;48;24" ${EASE}/>
          </line>
          <!-- Person seated -->
          <circle cx="82" cy="38" r="7.5" class="anim-head"/>
          <path d="M70 50 L94 50 L91 79 L73 79 Z" class="anim-torso-fill"/>
          <path d="M74 79 L72 104 M90 79 L92 104" class="anim-limb"/>
          <!-- Left 2-joint arm: shoulder (71,52) -> elbow -> hand on bar -->
          <path class="anim-accent" d="M71 52 L60 36 L52 24">
            <animate attributeName="d" dur="2.2s" values="M71 52 L60 36 L52 24; M71 52 L50 66 L56 48; M71 52 L60 36 L52 24" ${EASE}/>
          </path>
          <!-- Right 2-joint arm: shoulder (93,52) -> elbow -> hand on bar -->
          <path class="anim-accent" d="M93 52 L104 36 L112 24">
            <animate attributeName="d" dur="2.2s" values="M93 52 L104 36 L112 24; M93 52 L114 66 L108 48; M93 52 L104 36 L112 24" ${EASE}/>
          </path>
        </svg>`,

      // 4. SEATED CABLE ROW — fixed shoulder, elbow bends backward past ribs pulling handle to lower chest!
      cable_seated_row: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M136 106 V20 M116 106 L124 72" class="anim-machine"/>
          <rect x="130" y="38" width="14" height="40" rx="2" class="anim-machine-fill"/>
          <rect x="28" y="82" width="52" height="7" rx="3" class="anim-pad"/>
          <path d="M40 89 V106 M70 89 V106" class="anim-machine"/>
          <path d="M94 38 H66 M72 33 L66 38 L72 43" class="anim-guide"/>
          <!-- Seated person -->
          <circle cx="52" cy="40" r="7.5" class="anim-head"/>
          <path d="M52 49 L52 80" class="anim-torso"/>
          <path d="M52 80 L88 80 L118 76" class="anim-limb"/>
          <!-- Cable from pulley to handle -->
          <line x1="130" y1="62" x2="100" y2="62" class="anim-cable">
            <animate attributeName="x2" dur="2.1s" values="100;66;100" ${EASE}/>
          </line>
          <rect x="96" y="56" width="8" height="12" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.1s" values="96;62;96" ${EASE}/>
          </rect>
          <!-- 2-joint arm: FIXED shoulder (52,54) -> elbow bending back -> hand on handle -->
          <path class="anim-accent" d="M52 54 L76 59 L100 62">
            <animate attributeName="d" dur="2.1s" values="M52 54 L76 59 L100 62; M52 54 L36 67 L66 62; M52 54 L76 59 L100 62" ${EASE}/>
          </path>
          <circle cx="52" cy="54" r="3" class="anim-joint"/>
        </svg>`,

      // 5. SEATED LEG CURL MACHINE — fixed knee pivot, lower leg sweeps cleanly in arc!
      machine_leg_curl: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M36 106 V78 H86 V106" class="anim-machine"/>
          <rect x="44" y="72" width="38" height="7" rx="3" class="anim-pad"/>
          <rect x="40" y="36" width="8" height="38" rx="3" class="anim-pad"/>
          <path d="M122 80 Q114 96 96 100" class="anim-guide"/>
          <circle cx="56" cy="30" r="7.5" class="anim-head"/>
          <path d="M54 40 L54 70" class="anim-torso"/>
          <path d="M54 70 L84 72" class="anim-limb"/>
          <!-- Rotating lower leg + roller pad around knee (84,72) -->
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0 84 72; 78 84 72; 0 84 72" dur="2.2s" ${EASE}/>
            <path d="M84 72 L118 76" class="anim-accent"/>
            <circle cx="116" cy="80" r="5" class="anim-gear"/>
          </g>
          <circle cx="84" cy="72" r="3" class="anim-joint"/>
        </svg>`,

      // 6. BENCH HIP THRUST — upper back fixed on bench, feet fixed on floor, hips drive up!
      bench_hip_thrust: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="104" x2="152" y2="104" class="anim-floor"/>
          <rect x="16" y="64" width="36" height="8" rx="3" class="anim-pad"/>
          <path d="M22 72 V104 M46 72 V104" class="anim-machine"/>
          <path d="M84 54 V34 M79 39 L84 34 L89 39" class="anim-guide"/>
          <circle cx="44" cy="54" r="7.5" class="anim-head"/>
          <!-- Torso + thighs + shins (upper back 50,64 and foot 116,102 stay fixed!) -->
          <path class="anim-accent" d="M50 64 L82 86 L112 66 L116 102">
            <animate attributeName="d" dur="2.2s" values="M50 64 L82 86 L112 66 L116 102; M50 64 L84 64 L114 66 L116 102; M50 64 L82 86 L112 66 L116 102" ${EASE}/>
          </path>
          <circle cx="82" cy="80" r="6.5" class="anim-gear">
            <animate attributeName="cy" dur="2.2s" values="80;58;80" ${EASE}/>
            <animate attributeName="cx" dur="2.2s" values="82;84;82" ${EASE}/>
          </circle>
        </svg>`,

      // 7. CABLE TRICEP PUSHDOWN — fixed elbow at side, ONLY forearm pivots down!
      cable_tricep: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M126 106 V14 H98" class="anim-machine"/>
          <rect x="120" y="34" width="14" height="42" rx="2" class="anim-machine-fill"/>
          <circle cx="68" cy="28" r="7.5" class="anim-head"/>
          <path d="M68 37 L68 70" class="anim-torso"/>
          <path d="M68 70 L60 104 M68 70 L76 104" class="anim-limb"/>
          <!-- Fixed upper arm (shoulder 68,44 -> elbow 74,60) -->
          <path d="M68 44 L74 60" class="anim-torso"/>
          <!-- Cable tracking hand -->
          <line x1="98" y1="14" x2="96" y2="46" class="anim-cable">
            <animate attributeName="y2" dur="1.9s" values="46;82;46" ${EASE}/>
            <animate attributeName="x2" dur="1.9s" values="95;88;95" ${EASE}/>
          </line>
          <!-- Forearm pivoting strictly around fixed elbow (74,60) -->
          <path class="anim-accent" d="M74 60 L95 46">
            <animate attributeName="d" dur="1.9s" values="M74 60 L95 46; M74 60 L88 82; M74 60 L95 46" ${EASE}/>
          </path>
          <circle cx="95" cy="46" r="4.5" class="anim-gear">
            <animate attributeName="cy" dur="1.9s" values="46;82;46" ${EASE}/>
            <animate attributeName="cx" dur="1.9s" values="95;88;95" ${EASE}/>
          </circle>
          <circle cx="74" cy="60" r="3" class="anim-joint"/>
        </svg>`,

      // 8. CABLE GLUTE KICKBACK — fixed hip pivot, leg sweeps back smoothly
      cable_kickback: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M126 106 V16" class="anim-machine"/>
          <rect x="120" y="42" width="14" height="38" rx="2" class="anim-machine-fill"/>
          <circle cx="98" cy="36" r="7" class="anim-head"/>
          <path d="M92 42 L72 64" class="anim-torso"/>
          <path d="M90 46 L124 52" class="anim-limb"/>
          <path d="M72 64 L76 104" class="anim-limb"/>
          <!-- Cable to ankle -->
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

      // 9. FLOOR CHEST PRESS — fixed shoulder on mat, elbow bends down to mat then extends up!
      floor_press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="100" x2="152" y2="100" class="anim-floor"/>
          <rect x="18" y="95" width="128" height="5" rx="2.5" class="anim-pad"/>
          <circle cx="32" cy="86" r="7.5" class="anim-head"/>
          <path d="M40 90 L92 90 L112 68 L126 94" class="anim-torso"/>
          <!-- 2-joint arm: FIXED shoulder (54,88) -> elbow down on mat -> forearm straight up -> full vertical press -->
          <path class="anim-accent" d="M54 88 L46 92 L58 72">
            <animate attributeName="d" dur="2.0s" values="M54 88 L46 92 L58 72; M54 88 L56 66 L58 46; M54 88 L46 92 L58 72" ${EASE}/>
          </path>
          <rect x="50" y="66" width="16" height="6" rx="2.5" class="anim-gear">
            <animate attributeName="y" dur="2.0s" values="66;40;66" ${EASE}/>
          </rect>
          <circle cx="54" cy="88" r="3" class="anim-joint"/>
        </svg>`,

      // 10. BENCH STEP-UP — real stepping leg flexion & rise onto bench
      step_up: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <rect x="86" y="76" width="48" height="8" rx="3" class="anim-pad"/>
          <path d="M92 84 V106 M128 84 V106" class="anim-machine"/>
          <!-- Head -->
          <circle cx="76" cy="30" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="2.1s" values="76;102;76" ${EASE}/>
            <animate attributeName="cy" dur="2.1s" values="30;14;30" ${EASE}/>
          </circle>
          <!-- Torso -->
          <path class="anim-torso" d="M76 39 L74 66">
            <animate attributeName="d" dur="2.1s" values="M76 39 L74 66; M102 23 L100 48; M76 39 L74 66" ${EASE}/>
          </path>
          <!-- Lead leg planted on bench (100,76) -->
          <path class="anim-accent" d="M74 66 L96 60 L100 76">
            <animate attributeName="d" dur="2.1s" values="M74 66 L96 60 L100 76; M100 48 L100 62 L100 76; M74 66 L96 60 L100 76" ${EASE}/>
          </path>
          <!-- Trailing leg lifting off floor -->
          <path class="anim-limb-back" d="M74 66 L60 86 L54 104">
            <animate attributeName="d" dur="2.1s" values="M74 66 L60 86 L54 104; M100 48 L108 62 L108 76; M74 66 L60 86 L54 104" ${EASE}/>
          </path>
        </svg>`,

      // 11. INCLINE TREADMILL WALK — true alternating striding legs & swinging arms on angled belt
      incline_walk: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M24 102 L126 84 L126 106 M126 84 L132 36 L118 32" class="anim-machine"/>
          <line x1="24" y1="99" x2="124" y2="81" class="anim-pad-stroke"/>
          <circle cx="78" cy="24" r="7.5" class="anim-head"/>
          <path d="M77 33 L72 60" class="anim-torso"/>
          <!-- Front/back swinging arms from fixed shoulder (75,40) -->
          <path class="anim-accent" d="M75 40 L84 52 L94 48">
            <animate attributeName="d" dur="1.1s" values="M75 40 L84 52 L94 48; M75 40 L64 52 L56 46; M75 40 L84 52 L94 48" ${EASE}/>
          </path>
          <!-- Striding front leg -->
          <path class="anim-limb" d="M72 60 L88 72 L86 88">
            <animate attributeName="d" dur="1.1s" values="M72 60 L88 72 L86 88; M72 60 L60 76 L50 93; M72 60 L88 72 L86 88" ${EASE}/>
          </path>
          <!-- Striding back leg -->
          <path class="anim-limb-back" d="M72 60 L60 76 L50 93">
            <animate attributeName="d" dur="1.1s" values="M72 60 L60 76 L50 93; M72 60 L88 72 L86 88; M72 60 L60 76 L50 93" ${EASE}/>
          </path>
        </svg>`,

      // 12. ROWING MACHINE — feet planted, legs drive back AND elbows pull handle to chest!
      rower: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="12" y1="106" x2="152" y2="106" class="anim-floor"/>
          <path d="M24 94 H126 M28 94 V106 M122 94 V106" class="anim-machine"/>
          <circle cx="132" cy="84" r="13" class="anim-gear-ring"/>
          <!-- Sliding seat -->
          <rect x="66" y="88" width="18" height="6" rx="2.5" class="anim-pad">
            <animate attributeName="x" dur="2.2s" values="66;38;66" ${EASE}/>
          </rect>
          <!-- Head -->
          <circle cx="78" cy="44" r="7.5" class="anim-head">
            <animate attributeName="cx" dur="2.2s" values="78;42;78" ${EASE}/>
          </circle>
          <!-- Torso leaning forward -> slightly back -->
          <path class="anim-torso" d="M76 52 L74 86">
            <animate attributeName="d" dur="2.2s" values="M76 52 L74 86; M44 52 L48 86; M76 52 L74 86" ${EASE}/>
          </path>
          <!-- Legs: hip -> knee -> FIXED foot (112,92) -->
          <path class="anim-limb" d="M74 86 L92 66 L112 92">
            <animate attributeName="d" dur="2.2s" values="M74 86 L92 66 L112 92; M48 86 L80 86 L112 92; M74 86 L92 66 L112 92" ${EASE}/>
          </path>
          <!-- Cable -->
          <line x1="124" y1="74" x2="108" y2="66" class="anim-cable">
            <animate attributeName="x2" dur="2.2s" values="108;62;108" ${EASE}/>
            <animate attributeName="y2" dur="2.2s" values="66;64;66" ${EASE}/>
          </line>
          <!-- 2-joint arm extending forward -> elbow bending past ribs -->
          <path class="anim-accent" d="M76 56 L92 61 L108 66">
            <animate attributeName="d" dur="2.2s" values="M76 56 L92 61 L108 66; M46 58 L34 68 L62 64; M76 56 L92 61 L108 66" ${EASE}/>
          </path>
        </svg>`,

      // 13. BAND PULL-APART / FACE PULL — fixed shoulders, arms sweep wide apart stretching band!
      band_pull: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <circle cx="82" cy="24" r="8" class="anim-head"/>
          <path d="M70 36 Q82 33 94 36 L91 70 L73 70 Z" class="anim-torso-fill"/>
          <path d="M76 70 L72 104 M88 70 L92 104" class="anim-limb"/>
          <!-- Stretching band between both hands -->
          <line x1="62" y1="48" x2="102" y2="48" class="anim-gear-line">
            <animate attributeName="x1" dur="2.0s" values="64;36;64" ${EASE}/>
            <animate attributeName="x2" dur="2.0s" values="100;128;100" ${EASE}/>
          </line>
          <!-- Left & right 2-joint arms opening wide -->
          <path class="anim-accent" d="M71 42 L62 50 L64 48">
            <animate attributeName="d" dur="2.0s" values="M71 42 L60 50 L64 48; M71 42 L52 46 L36 48; M71 42 L60 50 L64 48" ${EASE}/>
          </path>
          <path class="anim-accent" d="M93 42 L104 50 L100 48">
            <animate attributeName="d" dur="2.0s" values="M93 42 L104 50 L100 48; M93 42 L112 46 L128 48; M93 42 L104 50 L100 48" ${EASE}/>
          </path>
        </svg>`,

      // 14. SHOULDER CIRCLES — fixed shoulders, hands trace real circular arcs!
      shoulder_circles: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="22" y1="106" x2="142" y2="106" class="anim-floor"/>
          <circle cx="46" cy="48" r="13" class="anim-guide"/>
          <circle cx="118" cy="48" r="13" class="anim-guide"/>
          <circle cx="82" cy="22" r="8.5" class="anim-head"/>
          <path d="M69 36 Q82 33 95 36 L92 70 L72 70 Z" class="anim-torso-fill"/>
          <path d="M75 70 L72 104 M89 70 L92 104" class="anim-limb"/>
          <!-- Left arm tracing true circle -->
          <path class="anim-accent" d="M70 40 L56 44 L46 35">
            <animate attributeName="d" dur="2.4s" values="M70 40 L56 38 L46 35; M70 40 L52 44 L33 48; M70 40 L56 52 L46 61; M70 40 L60 44 L59 48; M70 40 L56 38 L46 35" ${EASE4}/>
          </path>
          <!-- Right arm tracing true circle -->
          <path class="anim-accent" d="M94 40 L108 38 L118 35">
            <animate attributeName="d" dur="2.4s" values="M94 40 L108 38 L118 35; M94 40 L112 44 L131 48; M94 40 L108 52 L118 61; M94 40 L104 44 L105 48; M94 40 L108 38 L118 35" ${EASE4}/>
          </path>
        </svg>`,

      // 15. CAT-COW — hands & knees anchored on mat, spine genuinely arches & rounds!
      cat_cow: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="22" y="96" width="120" height="4" rx="2" class="anim-pad"/>
          <path d="M108 62 L108 96" class="anim-limb"/>
          <path d="M52 64 L52 96 L36 96" class="anim-limb"/>
          <path class="anim-accent-thick" d="M52 64 Q80 42 108 62">
            <animate attributeName="d" dur="2.8s" values="M52 64 Q80 40 108 62; M52 64 Q80 78 108 62; M52 64 Q80 40 108 62" ${EASE}/>
          </path>
          <circle cx="120" cy="64" r="7.5" class="anim-head">
            <animate attributeName="cy" dur="2.8s" values="66;52;66" ${EASE}/>
          </circle>
        </svg>`,

      // 16. LATERAL RAISE — fixed shoulders, slightly bent elbows swing out to shoulder height!
      lateral_raise: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="22" y1="106" x2="142" y2="106" class="anim-floor"/>
          <circle cx="82" cy="22" r="8.5" class="anim-head"/>
          <path d="M69 36 Q82 33 95 36 L92 70 L72 70 Z" class="anim-torso-fill"/>
          <path d="M75 70 L72 104 M89 70 L92 104" class="anim-limb"/>
          <path class="anim-accent" d="M70 40 L62 56 L58 72">
            <animate attributeName="d" dur="2.2s" values="M70 40 L62 56 L58 72; M70 40 L52 44 L36 42; M70 40 L62 56 L58 72" ${EASE}/>
          </path>
          <path class="anim-accent" d="M94 40 L102 56 L106 72">
            <animate attributeName="d" dur="2.2s" values="M94 40 L102 56 L106 72; M94 40 L112 44 L128 42; M94 40 L102 56 L106 72" ${EASE}/>
          </path>
          <circle cx="58" cy="72" r="4" class="anim-gear">
            <animate attributeName="cx" dur="2.2s" values="58;36;58" ${EASE}/>
            <animate attributeName="cy" dur="2.2s" values="72;42;72" ${EASE}/>
          </circle>
          <circle cx="106" cy="72" r="4" class="anim-gear">
            <animate attributeName="cx" dur="2.2s" values="106;128;106" ${EASE}/>
            <animate attributeName="cy" dur="2.2s" values="72;42;72" ${EASE}/>
          </circle>
        </svg>`,

      // 17. CABLE / BAND ROTATION (Woodchopper) — anchored shoulders, arms sweep diagonally across torso!
      rotation: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="106" x2="148" y2="106" class="anim-floor"/>
          <path d="M24 106 V20" class="anim-machine"/>
          <path d="M46 78 Q80 54 116 26" class="anim-guide"/>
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

      // 18. SQUAT — feet planted at (78,102), real hip-back & knee-bend geometry!
      squat: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="104" x2="144" y2="104" class="anim-floor"/>
          <circle cx="76" cy="22" r="8" class="anim-head">
            <animate attributeName="cy" dur="2.2s" values="22;40;22" ${EASE}/>
            <animate attributeName="cx" dur="2.2s" values="76;82;76" ${EASE}/>
          </circle>
          <!-- Torso -->
          <path class="anim-torso" d="M76 31 L74 58">
            <animate attributeName="d" dur="2.2s" values="M76 31 L74 58; M80 49 L62 76; M76 31 L74 58" ${EASE}/>
          </path>
          <!-- Arms holding goblet dumbbell at chest -->
          <path class="anim-accent" d="M76 38 L86 48 L92 40">
            <animate attributeName="d" dur="2.2s" values="M76 38 L86 48 L92 40; M78 56 L88 64 L96 56; M76 38 L86 48 L92 40" ${EASE}/>
          </path>
          <rect x="89" y="34" width="9" height="9" rx="2.5" class="anim-gear">
            <animate attributeName="x" dur="2.2s" values="89;93;89" ${EASE}/>
            <animate attributeName="y" dur="2.2s" values="34;50;34" ${EASE}/>
          </rect>
          <!-- Legs: hip -> bending knee -> FIXED foot (78,102) -->
          <path class="anim-limb" d="M74 58 L78 80 L78 102">
            <animate attributeName="d" dur="2.2s" values="M74 58 L78 80 L78 102; M62 76 L92 78 L78 102; M74 58 L78 80 L78 102" ${EASE}/>
          </path>
        </svg>`,

      // 19. HINGE (Romanian Deadlift) — feet fixed, hips hinge BACK while arms hang vertically with dumbbells!
      hinge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="104" x2="144" y2="104" class="anim-floor"/>
          <circle cx="78" cy="22" r="8" class="anim-head">
            <animate attributeName="cx" dur="2.4s" values="78;106;78" ${EASE}/>
            <animate attributeName="cy" dur="2.4s" values="22;48;22" ${EASE}/>
          </circle>
          <!-- Flat hinged torso -->
          <path class="anim-torso" d="M76 31 L72 58">
            <animate attributeName="d" dur="2.4s" values="M76 31 L72 58; M98 51 L56 62; M76 31 L72 58" ${EASE}/>
          </path>
          <!-- Vertical arms staying close to legs -->
          <path class="anim-accent" d="M75 38 L78 66">
            <animate attributeName="d" dur="2.4s" values="M75 38 L78 66; M92 54 L88 86; M75 38 L78 66" ${EASE}/>
          </path>
          <rect x="72" y="65" width="12" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="2.4s" values="72;82;72" ${EASE}/>
            <animate attributeName="y" dur="2.4s" values="65;85;65" ${EASE}/>
          </rect>
          <!-- Soft-knee leg anchored at foot (74,102) -->
          <path class="anim-limb" d="M72 58 L74 80 L74 102">
            <animate attributeName="d" dur="2.4s" values="M72 58 L74 80 L74 102; M56 62 L76 82 L74 102; M72 58 L74 80 L74 102" ${EASE}/>
          </path>
        </svg>`,

      // 20. LUNGE — both feet anchored, real vertical drop with 90° knees!
      lunge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <circle cx="76" cy="22" r="8" class="anim-head">
            <animate attributeName="cy" dur="2.2s" values="22;38;22" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M76 31 L74 58">
            <animate attributeName="d" dur="2.2s" values="M76 31 L74 58; M76 47 L74 74; M76 31 L74 58" ${EASE}/>
          </path>
          <path class="anim-limb" d="M76 38 L76 62">
            <animate attributeName="d" dur="2.2s" values="M76 38 L76 62; M76 54 L76 78; M76 38 L76 62" ${EASE}/>
          </path>
          <rect x="71" y="62" width="10" height="5" rx="2" class="anim-gear">
            <animate attributeName="y" dur="2.2s" values="62;78;62" ${EASE}/>
          </rect>
          <!-- Front leg (hip -> knee -> FIXED foot 100,102) -->
          <path class="anim-accent" d="M74 58 L90 78 L100 102">
            <animate attributeName="d" dur="2.2s" values="M74 58 L90 78 L100 102; M74 74 L100 76 L100 102; M74 58 L90 78 L100 102" ${EASE}/>
          </path>
          <!-- Back leg (hip -> knee dropping near floor -> FIXED toe 46,102) -->
          <path class="anim-limb-back" d="M74 58 L60 80 L46 102">
            <animate attributeName="d" dur="2.2s" values="M74 58 L60 80 L46 102; M74 74 L66 96 L46 102; M74 58 L60 80 L46 102" ${EASE}/>
          </path>
        </svg>`,

      // 21. GLUTE BRIDGE ON MAT — shoulders & feet fixed on mat, hips lift cleanly!
      bridge: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <circle cx="34" cy="88" r="7.5" class="anim-head"/>
          <path class="anim-accent" d="M42 92 L78 92 L106 70 L114 96">
            <animate attributeName="d" dur="2.2s" values="M42 92 L78 92 L106 70 L114 96; M42 92 L82 64 L110 66 L114 96; M42 92 L78 92 L106 70 L114 96" ${EASE}/>
          </path>
          <rect x="74" y="83" width="12" height="7" rx="3" class="anim-gear">
            <animate attributeName="y" dur="2.2s" values="83;55;83" ${EASE}/>
          </rect>
        </svg>`,

      // 22. DUMBBELL ONE-ARM ROW — fixed shoulder, elbow bends & pulls dumbbell to hip!
      row: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <circle cx="102" cy="34" r="7.5" class="anim-head"/>
          <path d="M95 41 L66 60" class="anim-torso"/>
          <path d="M66 60 L62 82 L64 102 M66 60 L78 82 L82 102" class="anim-limb"/>
          <!-- 2-joint rowing arm: FIXED shoulder (90,45) -> elbow driving up/back -> hand with dumbbell -->
          <path class="anim-accent" d="M90 45 L90 64 L90 82">
            <animate attributeName="d" dur="1.9s" values="M90 45 L90 64 L90 82; M90 45 L72 48 L76 64; M90 45 L90 64 L90 82" ${EASE}/>
          </path>
          <rect x="83" y="81" width="14" height="5.5" rx="2" class="anim-gear">
            <animate attributeName="x" dur="1.9s" values="83;69;83" ${EASE}/>
            <animate attributeName="y" dur="1.9s" values="81;63;81" ${EASE}/>
          </rect>
          <circle cx="90" cy="45" r="3" class="anim-joint"/>
        </svg>`,

      // 23. DUMBBELL SHOULDER PRESS — fixed shoulders, elbows bend & press overhead!
      press: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="106" x2="144" y2="106" class="anim-floor"/>
          <circle cx="82" cy="42" r="8" class="anim-head"/>
          <path d="M71 54 L93 54 L90 82 L74 82 Z" class="anim-torso-fill"/>
          <path d="M76 82 L72 104 M88 82 L92 104" class="anim-limb"/>
          <!-- Left 2-joint arm -->
          <path class="anim-accent" d="M71 56 L54 60 L54 40">
            <animate attributeName="d" dur="2.1s" values="M71 56 L54 60 L54 40; M71 56 L62 36 L64 18; M71 56 L54 60 L54 40" ${EASE}/>
          </path>
          <!-- Right 2-joint arm -->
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

      // 24. PUSH-UP — hands & knees/feet anchored on mat, elbows bend & extend!
      push: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <circle cx="110" cy="52" r="7.5" class="anim-head">
            <animate attributeName="cy" dur="2.1s" values="52;74;52" ${EASE}/>
          </circle>
          <!-- Straight torso pivoting around grounded feet/knees (30,94) -->
          <path class="anim-torso" d="M102 58 L30 94">
            <animate attributeName="d" dur="2.1s" values="M102 58 L30 94; M102 80 L30 94; M102 58 L30 94" ${EASE}/>
          </path>
          <!-- 2-joint arm: shoulder -> bending elbow -> FIXED hand (100,95) -->
          <path class="anim-accent" d="M98 60 L99 78 L100 95">
            <animate attributeName="d" dur="2.1s" values="M98 60 L99 78 L100 95; M98 81 L82 86 L100 95; M98 60 L99 78 L100 95" ${EASE}/>
          </path>
        </svg>`,

      // 25. AB WHEEL — knees anchored at (38,94), body rolls smoothly forward with wheel on mat!
      ab_wheel: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="14" y1="100" x2="150" y2="100" class="anim-floor"/>
          <rect x="18" y="96" width="128" height="4" rx="2" class="anim-pad"/>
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

      // 26. PILATES DEAD BUG — flat back, opposite arm & leg extend smoothly
      pilates_core: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <circle cx="38" cy="86" r="7.5" class="anim-head"/>
          <path d="M46 89 L86 89" class="anim-torso"/>
          <path d="M86 89 L96 66 L114 66" class="anim-limb-back"/>
          <!-- Extending arm from shoulder (52,88) -->
          <path class="anim-accent" d="M52 88 L54 68 L54 50">
            <animate attributeName="d" dur="2.4s" values="M52 88 L54 68 L54 50; M52 88 L36 74 L22 76; M52 88 L54 68 L54 50" ${EASE}/>
          </path>
          <!-- Extending opposite leg from hip (86,89) -->
          <path class="anim-accent" d="M86 89 L96 66 L114 66">
            <animate attributeName="d" dur="2.4s" values="M86 89 L96 66 L114 66; M86 89 L112 84 L138 82; M86 89 L96 66 L114 66" ${EASE}/>
          </path>
        </svg>`,

      // 27. PLANK SHOULDER TAPS — body rock steady, arm bends up to tap shoulder!
      plank: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="16" y1="100" x2="148" y2="100" class="anim-floor"/>
          <rect x="20" y="96" width="124" height="4" rx="2" class="anim-pad"/>
          <circle cx="110" cy="58" r="7.5" class="anim-head"/>
          <path d="M102 62 L42 80 L30 96" class="anim-torso"/>
          <path d="M96 65 L96 96" class="anim-limb"/>
          <path class="anim-accent" d="M96 65 L96 80 L96 96">
            <animate attributeName="d" dur="1.7s" values="M96 65 L96 80 L96 96; M96 65 L108 78 L98 66; M96 65 L96 80 L96 96" ${EASE}/>
          </path>
        </svg>`,

      // 28. BANDED SIDE WALK — real side-stepping leg motion with band tension
      band_walk: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="104" x2="146" y2="104" class="anim-floor"/>
          <path d="M58 24 H106 M63 20 L58 24 L63 28 M101 20 L106 24 L101 28" class="anim-guide"/>
          <g>
            <animateTransform attributeName="transform" type="translate" values="-8 0; 8 0; -8 0" dur="1.8s" ${EASE}/>
            <circle cx="82" cy="36" r="7.5" class="anim-head"/>
            <path d="M73 48 L91 48 L89 68 L75 68 Z" class="anim-torso-fill"/>
            <path class="anim-limb" d="M77 68 L68 84 L66 102">
              <animate attributeName="d" dur="1.8s" values="M77 68 L68 84 L66 102; M77 68 L60 84 L54 102; M77 68 L68 84 L66 102" ${EASE}/>
            </path>
            <path class="anim-limb" d="M87 68 L104 84 L110 102">
              <animate attributeName="d" dur="1.8s" values="M87 68 L104 84 L110 102; M87 68 L96 84 L98 102; M87 68 L104 84 L110 102" ${EASE}/>
            </path>
            <line x1="62" y1="84" x2="104" y2="84" class="anim-gear-line"/>
          </g>
        </svg>`,

      // 29. CARDIO MARCH / STEP JACKS — alternating arms & high knees
      cardio: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="20" y1="104" x2="144" y2="104" class="anim-floor"/>
          <circle cx="82" cy="24" r="8" class="anim-head"/>
          <path d="M80 33 L78 60" class="anim-torso"/>
          <path class="anim-accent" d="M79 40 L92 50 L100 40">
            <animate attributeName="d" dur="1.1s" values="M79 40 L92 50 L100 40; M79 40 L66 52 L60 44; M79 40 L92 50 L100 40" ${EASE}/>
          </path>
          <path class="anim-limb" d="M78 60 L96 66 L94 86">
            <animate attributeName="d" dur="1.1s" values="M78 60 L96 66 L94 86; M78 60 L78 82 L78 102; M78 60 L96 66 L94 86" ${EASE}/>
          </path>
          <path class="anim-limb-back" d="M78 60 L78 82 L78 102">
            <animate attributeName="d" dur="1.1s" values="M78 60 L78 82 L78 102; M78 60 L96 66 L94 86; M78 60 L78 82 L78 102" ${EASE}/>
          </path>
        </svg>`,

      // 30. STRETCH — smooth side/overhead reach from anchored pelvis
      stretch: `
        <svg viewBox="0 0 164 118" class="ex-anim-svg" aria-hidden="true">
          <line x1="18" y1="102" x2="146" y2="102" class="anim-floor"/>
          <path d="M74 78 L54 100 M74 78 L98 100" class="anim-limb"/>
          <circle cx="74" cy="36" r="8" class="anim-head">
            <animate attributeName="cx" dur="3s" values="72;82;72" ${EASE}/>
          </circle>
          <path class="anim-torso" d="M74 78 Q72 60 72 44">
            <animate attributeName="d" dur="3s" values="M74 78 Q72 60 72 44; M74 78 Q78 60 82 44; M74 78 Q72 60 72 44" ${EASE}/>
          </path>
          <path class="anim-accent" d="M74 48 Q84 32 94 24">
            <animate attributeName="d" dur="3s" values="M74 48 Q84 32 94 24; M82 48 Q98 34 112 32; M74 48 Q84 32 94 24" ${EASE}/>
          </path>
        </svg>`
    };

    return svgs[type] || svgs.squat;
  }
};
