// Anatomically proportionate Front & Back Human Silhouettes (Female / Male / Neutral) with clean non-overlapping muscle zones
window.TYCVIC_BODYMAP = (() => {
  function toneFor(pct) {
    if (pct >= 75) return 'var(--fresh)';
    if (pct >= 45) return 'var(--recovering)';
    return 'var(--tired)';
  }

  // ViewBox 0 0 120 256 (~1:7.3 human proportions; head ~30u tall, total height 240u)
  const SILHOUETTES = {
    female: {
      head: `<ellipse cx="60" cy="23" rx="10.8" ry="13.8" class="bm-silhouette"/>
             <path d="M49.5 20 C49 10, 54 7, 60 7 C66 7, 71 10, 70.5 20 C72.5 25, 72.5 32, 69 36 C67 33, 68 25, 67 20 C65 14, 55 14, 53 20 C52 25, 53 33, 51 36 C47.5 32, 47.5 25, 49.5 20 Z" fill="var(--bg-soft)" opacity="0.9"/>`,
      // Natural athletic female silhouette: slender neck, soft sloped shoulders, clearly cinched hourglass waist, smooth rounded hips, graceful tapered legs
      body: `
        M 55.5 36
        C 55.5 41, 53 44, 46 46
        C 38 48, 34 53, 31 63
        C 27 77, 23 95, 19 114
        C 17.5 121, 16.5 128, 17.5 133
        C 18.5 136, 22.5 136, 24 131
        C 26 123, 29 108, 33 93
        C 36 81, 39 72, 42.5 67
        C 43.5 76, 46.5 85, 47 93
        C 47.2 99, 41.5 106, 38 115
        C 35.5 122, 35.5 132, 37.5 144
        C 39.5 157, 42.5 168, 44 178
        C 44.5 186, 41.8 197, 42.5 209
        C 43.3 221, 46.2 232, 45.8 240
        C 45.2 245, 51.5 246, 53 241.5
        C 54 233, 54.2 221, 55 208
        C 55.8 196, 55 186, 55.8 177
        C 57 161, 58 144, 60 133
        C 62 144, 63 161, 64.2 177
        C 65 186, 64.2 196, 65 208
        C 65.8 221, 66 233, 67 241.5
        C 68.5 246, 74.8 245, 74.2 240
        C 73.8 232, 76.7 221, 77.5 209
        C 78.2 197, 75.5 186, 76 178
        C 77.5 168, 80.5 157, 82.5 144
        C 84.5 132, 84.5 122, 82 115
        C 78.5 106, 72.8 99, 73 93
        C 73.5 85, 76.5 76, 77.5 67
        C 81 72, 84 81, 87 93
        C 91 108, 94 123, 96 131
        C 97.5 136, 101.5 136, 102.5 133
        C 103.5 128, 102.5 121, 101 114
        C 97 95, 93 77, 89 63
        C 86 53, 82 48, 74 46
        C 67 44, 64.5 41, 64.5 36 Z
      `,
      zones: {
        // Non-overlapping clean boundaries for Front & Back
        armL: 'M 4 64 L 42 64 L 38 144 L 4 144 Z',
        armR: 'M 78 64 L 116 64 L 116 144 L 82 144 Z',
        shL: 'M 14 42 L 46 42 L 43 66 L 14 66 Z',
        shR: 'M 74 42 L 106 42 L 106 66 L 77 66 Z',
        chest: 'M 43 45 L 77 45 L 77 73 Q 60 76 43 73 Z',
        core: 'M 43 73 Q 60 76 77 73 L 82 112 Q 60 116 38 112 Z',
        legsFront: 'M 30 112 Q 60 116 90 112 L 90 250 L 30 250 Z',
        back: 'M 43 42 L 77 42 L 76 100 Q 60 103 44 100 Z',
        glutes: 'M 33 100 Q 60 103 87 100 L 87 132 Q 60 137 33 132 Z',
        legsBack: 'M 30 132 Q 60 137 90 132 L 90 250 L 30 250 Z'
      }
    },
    male: {
      head: `<ellipse cx="60" cy="22.5" rx="11.2" ry="14" class="bm-silhouette"/>`,
      // Athletic male V-taper silhouette: strong neck & traps, broad shoulders, muscular arms, tapered waist, narrower hips, athletic quads & calves
      body: `
        M 53 35.5
        C 52.5 40.5, 49 43, 40 45.5
        C 30 48, 25 53, 22.5 64
        C 19 79, 15.5 97, 12.5 116
        C 11.5 123, 11 130, 12.5 135
        C 14 139, 18.5 138, 20 133
        C 22.5 124, 25.5 109, 29.5 93
        C 32.5 81, 35.5 72, 39.5 67
        C 40.5 78, 43 89, 44.5 99
        C 44.8 106, 43 113, 41.5 123
        C 40 135, 40.5 151, 43.2 175
        C 44 185, 41.2 197, 42.2 211
        C 43.2 223, 46 233, 45.2 241
        C 44.5 246, 52 247, 53.5 242
        C 54.8 233, 55 221, 55.8 208
        C 56.5 195, 55.8 185, 56.5 176
        C 57.5 160, 58.4 143, 60 133
        C 61.6 143, 62.5 160, 63.5 176
        C 64.2 185, 63.5 195, 64.2 208
        C 65 221, 65.2 233, 66.5 242
        C 68 247, 75.5 246, 74.8 241
        C 74 233, 76.8 223, 77.8 211
        C 78.8 197, 76 185, 76.8 175
        C 79.5 151, 80 135, 78.5 123
        C 77 113, 75.2 106, 75.5 99
        C 77 89, 79.5 78, 80.5 67
        C 84.5 72, 87.5 81, 90.5 93
        C 94.5 109, 97.5 124, 100 133
        C 101.5 138, 106 139, 107.5 135
        C 109 130, 108.5 123, 107.5 116
        C 104.5 97, 101 79, 97.5 64
        C 95 53, 90 48, 80 45.5
        C 71 43, 67.5 40.5, 67 35.5 Z
      `,
      zones: {
        armL: 'M 2 65 L 39 65 L 36 146 L 2 146 Z',
        armR: 'M 81 65 L 118 65 L 118 146 L 84 146 Z',
        shL: 'M 10 42 L 42 42 L 39 67 L 10 67 Z',
        shR: 'M 78 42 L 110 42 L 110 67 L 81 67 Z',
        chest: 'M 39 45 L 81 45 L 80 74 Q 60 77 40 74 Z',
        core: 'M 40 74 Q 60 77 80 74 L 78 114 Q 60 118 42 114 Z',
        legsFront: 'M 34 114 Q 60 118 86 114 L 86 250 L 34 250 Z',
        back: 'M 39 42 L 81 42 L 77 102 Q 60 105 43 102 Z',
        glutes: 'M 36 102 Q 60 105 84 102 L 83 132 Q 60 136 37 132 Z',
        legsBack: 'M 34 132 Q 60 136 86 132 L 86 250 L 34 250 Z'
      }
    },
    neutral: {
      head: `<ellipse cx="60" cy="23" rx="11" ry="13.8" class="bm-silhouette"/>`,
      // Balanced athletic human silhouette
      body: `
        M 54 36
        C 53.8 40.5, 51 43.5, 43 46
        C 34 48, 29.5 53, 27 63.5
        C 23 78, 19.5 96, 16 115
        C 14.8 122, 14 129, 15.2 134
        C 16.5 137.5, 20.5 137, 22 132
        C 24.5 123, 27.5 108, 31.5 93
        C 34.5 81, 37.5 72, 41 67
        C 42 77, 44.5 87, 45.8 96
        C 46 103, 42.5 110, 40 120
        C 38.2 130, 38.8 144, 41 160
        C 42.5 170, 43.5 176, 43.8 178
        C 44.2 186, 41.5 197, 42.4 210
        C 43.2 222, 46 232.5, 45.5 240.5
        C 44.8 245.5, 51.8 246.5, 53.2 241.8
        C 54.4 233, 54.6 221, 55.4 208
        C 56.2 195.5, 55.4 185.5, 56.2 176.5
        C 57.2 160.5, 58.2 143.5, 60 133
        C 61.8 143.5, 62.8 160.5, 63.8 176.5
        C 64.6 185.5, 63.8 195.5, 64.6 208
        C 65.4 221, 65.6 233, 66.8 241.8
        C 68.2 246.5, 75.2 245.5, 74.5 240.5
        C 74 232.5, 76.8 222, 77.6 210
        C 78.5 197, 75.8 186, 76.2 178
        C 76.5 176, 77.5 170, 79 160
        C 81.2 144, 81.8 130, 80 120
        C 77.5 110, 74 103, 74.2 96
        C 75.5 87, 78 77, 79 67
        C 82.5 72, 85.5 81, 88.5 93
        C 92.5 108, 95.5 123, 98 132
        C 99.5 137, 103.5 137.5, 104.8 134
        C 106 129, 105.2 122, 104 115
        C 100.5 96, 97 78, 93 63.5
        C 90.5 53, 86 48, 77 46
        C 69 43.5, 66.2 40.5, 66 36 Z
      `,
      zones: {
        armL: 'M 4 64 L 41 64 L 38 145 L 4 145 Z',
        armR: 'M 79 64 L 116 64 L 116 145 L 82 145 Z',
        shL: 'M 12 42 L 44 42 L 41 66 L 12 66 Z',
        shR: 'M 76 42 L 108 42 L 108 66 L 79 66 Z',
        chest: 'M 41 45 L 79 45 L 78 73.5 Q 60 76.5 42 73.5 Z',
        core: 'M 42 73.5 Q 60 76.5 78 73.5 L 80 113 Q 60 117 40 113 Z',
        legsFront: 'M 32 113 Q 60 117 88 113 L 88 250 L 32 250 Z',
        back: 'M 41 42 L 79 42 L 76.5 101 Q 60 104 43.5 101 Z',
        glutes: 'M 34 101 Q 60 104 86 101 L 85 132 Q 60 136.5 35 132 Z',
        legsBack: 'M 32 132 Q 60 136.5 88 132 L 88 250 L 32 250 Z'
      }
    }
  };

  function render(freshness, gender = 'neutral', lang = 'sk') {
    const f = freshness || {};
    const c = (m) => toneFor(f[m] ?? 100);
    const lblFront = lang === 'en' ? 'Front' : 'Spredu';
    const lblBack = lang === 'en' ? 'Back' : 'Zozadu';
    const gKey = gender === 'female' ? 'female' : gender === 'male' ? 'male' : 'neutral';
    const sil = SILHOUETTES[gKey];
    const z = sil.zones;
    const uid = `bm_${gKey}_${Math.random().toString(36).slice(2, 6)}`;
    const seam = `stroke="var(--bg-elev)" stroke-width="1.4" stroke-linejoin="round"`;

    return `
      <div class="bodymap-wrap">
        <!-- FRONT VIEW -->
        <div class="bodymap-figure">
          <svg viewBox="0 0 120 256" class="bodymap-svg" role="img" aria-label="${lblFront}">
            <defs>
              <clipPath id="${uid}_f"><path d="${sil.body}"/></clipPath>
            </defs>
            ${sil.head}
            <path d="${sil.body}" class="bm-silhouette"/>
            <g clip-path="url(#${uid}_f)" opacity="0.9">
              <path d="${z.armL}" fill="${c('arms')}" ${seam}/>
              <path d="${z.armR}" fill="${c('arms')}" ${seam}/>
              <path d="${z.shL}" fill="${c('shoulders')}" ${seam}/>
              <path d="${z.shR}" fill="${c('shoulders')}" ${seam}/>
              <path d="${z.chest}" fill="${c('chest')}" ${seam}/>
              <path d="${z.core}" fill="${c('core')}" ${seam}/>
              <path d="${z.legsFront}" fill="${c('legs')}" ${seam}/>
            </g>
            <path d="${sil.body}" class="bm-outline"/>
          </svg>
          <div class="bm-caption">${lblFront}</div>
        </div>

        <!-- BACK VIEW -->
        <div class="bodymap-figure">
          <svg viewBox="0 0 120 256" class="bodymap-svg" role="img" aria-label="${lblBack}">
            <defs>
              <clipPath id="${uid}_b"><path d="${sil.body}"/></clipPath>
            </defs>
            ${sil.head}
            <path d="${sil.body}" class="bm-silhouette"/>
            <g clip-path="url(#${uid}_b)" opacity="0.9">
              <path d="${z.armL}" fill="${c('arms')}" ${seam}/>
              <path d="${z.armR}" fill="${c('arms')}" ${seam}/>
              <path d="${z.shL}" fill="${c('shoulders')}" ${seam}/>
              <path d="${z.shR}" fill="${c('shoulders')}" ${seam}/>
              <path d="${z.back}" fill="${c('back')}" ${seam}/>
              <path d="${z.glutes}" fill="${c('glutes')}" ${seam}/>
              <path d="${z.legsBack}" fill="${c('legs')}" ${seam}/>
            </g>
            <path d="${sil.body}" class="bm-outline"/>
          </svg>
          <div class="bm-caption">${lblBack}</div>
        </div>
      </div>
    `;
  }

  return { render };
})();
