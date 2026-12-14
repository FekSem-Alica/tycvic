(() => {
  'use strict';

  const { TYCVIC_I18N: I18N, TYCVIC_EXERCISES: EXERCISES, TYCVIC_ANIMATIONS: ANIMS, TYCVIC_STORE: STORE, TYCVIC_BRAIN: BRAIN, TYCVIC_AUDIO: AUDIO } = window;

  let state = null;
  let serverConfig = { googleConfigured: false, stravaConfigured: false, googleConnected: false, stravaConnected: false };

  let screen = 'welcome'; // 'welcome' | 'profile' | 'app'
  let activeTab = 'workout'; // 'workout' | 'plans' | 'exercises' | 'stats'
  let planSeed = 0;
  let currentProposed = null;

  let libSearch = '';
  let libFilter = 'all';
  let libMuscle = 'all';

  let statsPeriod = 'month';
  let statsCursor = new Date();
  let selectedCalDate = null;

  let activeSession = null;
  let modal = null;
  let lastRenderedModalType = null;
  let activeInfoText = null;

  // Capture & restore scroll positions across window, modals, workout overlay, and any inner scroll boxes!
  function captureScrollState() {
    const boxes = {};
    document.querySelectorAll('[data-scroll-box]').forEach((el) => {
      boxes[el.dataset.scrollBox] = el.scrollTop;
    });
    return {
      winX: window.scrollX,
      winY: window.scrollY,
      modalTop: document.querySelector('.modal-card')?.scrollTop || 0,
      workoutTop: document.querySelector('.workout-overlay')?.scrollTop || 0,
      boxes
    };
  }

  function restoreScrollState(snap, opts = {}) {
    if (!snap) return;
    if (!opts.skipModal) {
      const mc = document.querySelector('.modal-card');
      if (mc) mc.scrollTop = snap.modalTop;
    }
    if (!opts.skipWorkout) {
      const wo = document.querySelector('.workout-overlay');
      if (wo) wo.scrollTop = snap.workoutTop;
    }
    Object.entries(snap.boxes || {}).forEach(([k, val]) => {
      const el = document.querySelector(`[data-scroll-box="${k}"]`);
      if (el) el.scrollTop = val;
    });
    if (!opts.skipWindow) {
      window.scrollTo(snap.winX, snap.winY);
    }
  }

  function syncDraftProfileInputs() {
    const form = document.getElementById('profile-form');
    if (!form || !state) return;
    const nameIn = form.querySelector('#pf-name');
    const durIn = form.querySelector('#pf-custom-dur');
    const dbIn = form.querySelector('#pf-dbmax');
    if (nameIn) state.profile.name = nameIn.value;
    if (durIn && Number(durIn.value) >= 15) state.profile.targetDuration = Number(durIn.value);
    if (dbIn && Number(dbIn.value) >= 1) state.profile.homeDumbbellMax = Number(dbIn.value);
  }

  const ICONS = {
    workout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" stroke-linecap="round"/></svg>`,
    plans: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/></svg>`,
    exercises: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h10" stroke-linecap="round"/></svg>`,
    stats: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 19V11M12 19V5M19 19v-7M3 19h18" stroke-linecap="round"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
  };

  function lang() { return state?.settings?.lang || 'sk'; }
  function t(key) { const l = lang(); return (I18N[l] && I18N[l][key]) || I18N.sk[key] || key; }
  function loc(obj) { if (!obj) return ''; return typeof obj === 'string' ? obj : (obj[lang()] || obj.sk || obj.en || ''); }
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function normalizeStr(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  // Reusable circular (i) button — keeps UI ultra clean with zero long paragraphs
  function infoBtn(textKey) {
    return `<button type="button" class="info-btn" data-info-key="${esc(textKey)}" aria-label="Info">i</button>`;
  }

  function renderInfoCard() {
    let el = document.getElementById('info-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'info-root';
      document.body.appendChild(el);
    }
    if (!activeInfoText) {
      el.innerHTML = '';
      return;
    }
    el.innerHTML = `
      <div class="info-toast-card">
        <span>${esc(activeInfoText)}</span>
        <button type="button" class="icon-circle" style="width:26px;height:26px;font-size:12px;" data-action="close-info">✕</button>
      </div>
    `;
  }

  let toastTimer = null;
  function showToast(msg) {
    const root = document.getElementById('toast-root');
    root.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { root.innerHTML = ''; }, 2800);
  }

  function applyAppearance() {
    const mode = state?.settings?.themeMode || 'dark';
    const palette = state?.settings?.palette || 'forest';
    let resolved = mode;
    if (mode === 'auto') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-palette', palette);
    document.documentElement.setAttribute('lang', lang());
  }

  async function persist() {
    await STORE.save(state);
    if (serverConfig.googleConnected && !STORE.getIsDemo()) {
      fetch('/api/drive/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state)
      }).catch(() => {});
    }
  }

  function refreshProposed(forcedFocus = null) {
    let env = state.settings.lastEnv || 'home';
    if (env === 'gym' && !state.profile.gymEnabled) env = 'home';
    const energy = state.settings.lastEnergy || 'normal';
    currentProposed = BRAIN.generateWorkout(state, env, energy, planSeed, forcedFocus);
  }

  function ytSearchUrl(ex) {
    const q = encodeURIComponent(`${loc(ex.name)} exercise form`);
    return `https://www.youtube.com/results?search_query=${q}`;
  }

  function renderCompactDemo(ex) {
    return `
      <div class="compact-demo-box">
        <div class="compact-demo-visual">${ANIMS.render(ex.animType)}</div>
        <div class="compact-demo-cues">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <strong class="small">${esc(t('cuesTitle'))}</strong>
            <a href="${ytSearchUrl(ex)}" target="_blank" rel="noopener noreferrer" class="soft small" style="text-decoration:none; font-size:12px;">${esc(t('youtubeLink'))}</a>
          </div>
          <ul>
            ${(loc(ex.cues) || []).map((c) => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  // ===================== WELCOME & SINGLE-PAGE PROFILE =====================
  function renderWelcome() {
    return `
      <div class="welcome-wrap">
        <div class="top-bar" style="margin-bottom:24px;">
          <div></div>
          <div class="top-actions">
            <button class="pill-btn ${lang() === 'sk' ? 'active' : ''}" data-action="set-lang" data-val="sk">SK</button>
            <button class="pill-btn ${lang() === 'en' ? 'active' : ''}" data-action="set-lang" data-val="en">EN</button>
          </div>
        </div>
        <div class="card card-hero" style="text-align:center; padding:34px 26px; display:flex; flex-direction:column; align-items:center;">
          <img src="/icons/icon.svg" alt="TyCvič" class="welcome-logo" />
          <div class="card-kicker" style="justify-content:center;">TYVYMYSLI · TYCVIČ</div>
          <h1 class="hero-title" style="font-size:34px;">${esc(t('appName'))}</h1>
          <div class="title-with-info" style="margin:6px 0 24px;">
            <span class="muted">${esc(t('tagline'))}</span>
            ${infoBtn('welcomeInfo')}
          </div>

          <div style="display:flex; flex-direction:column; gap:10px; width:100%; max-width:300px;">
            <button class="btn btn-primary" data-action="open-profile-setup">${esc(t('welcomeFillProfile'))}</button>
            <button class="btn btn-secondary" data-action="enter-demo">${esc(t('welcomeDemo'))}</button>
            ${serverConfig.googleConfigured ? `
              <a class="btn btn-ghost" href="/auth/google" style="text-decoration:none;">${esc(t('welcomeGoogle'))}</a>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderProfileForm(isModal = false) {
    const p = state.profile;
    const homeGear = ['mat', 'bodyweight', 'dumbbells', 'bands', 'ab_wheel', 'kettlebell', 'fitball'];
    const customGear = Array.isArray(p.customHomeEquipment) ? p.customHomeEquipment : [];
    const gymGear = ['gym_machines', 'cables', 'dumbbells'];
    const durations = [30, 45, 50, 60];
    const goals = [2, 3, 4, 5, 6];

    return `
      <div class="${isModal ? '' : 'profile-page'}">
        ${!isModal ? `
          <div class="top-bar">
            <button class="pill-btn" data-action="back-welcome">← ${esc(t('appName'))}</button>
            <div class="top-actions">
              <button class="pill-btn ${lang() === 'sk' ? 'active' : ''}" data-action="set-lang" data-val="sk">SK</button>
              <button class="pill-btn ${lang() === 'en' ? 'active' : ''}" data-action="set-lang" data-val="en">EN</button>
            </div>
          </div>
          <div class="title-with-info" style="margin-bottom:16px;">
            <h1 class="hero-title">${esc(t('profileTitle'))}</h1>
            ${infoBtn('profileInfo')}
          </div>
        ` : ''}

        <form id="profile-form">
          <div class="profile-section">
            <div class="field">
              <label for="pf-name">${esc(t('profileNameLabel'))}</label>
              <input id="pf-name" class="input" type="text" value="${esc(p.name)}" placeholder="${esc(t('profileNamePlaceholder'))}" />
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>${esc(t('profileGenderLabel'))}</label>
              <div class="chips-wrap">
                ${[['female', 'genderFemale'], ['male', 'genderMale'], ['neutral', 'genderNeutral']].map(([g, key]) => `
                  <button type="button" class="chip ${(p.gender || 'neutral') === g ? 'selected' : ''}" data-pf-gender="${g}">${esc(t(key))}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="profile-section">
            <div class="title-with-info" style="margin-bottom:10px;">
              <h3>${esc(t('profileAutonomyTitle'))}</h3>
              ${infoBtn('profileAutonomyInfo')}
            </div>
            <div class="chips-wrap">
              ${['full', 'hybrid', 'custom'].map((a) => `
                <div style="display:inline-flex; align-items:center; gap:4px;">
                  <button type="button" class="chip ${p.autonomy === a ? 'selected' : ''}" data-pf-autonomy="${a}">
                    ${esc(t('autonomy' + a[0].toUpperCase() + a.slice(1)))}
                  </button>
                  ${infoBtn('autonomy' + a[0].toUpperCase() + a.slice(1) + 'Info')}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="profile-section">
            <h3 style="margin-bottom:12px;">${esc(t('profileRhythmTitle'))}</h3>

            <div class="field">
              <label class="title-with-info">${esc(t('profileWeeklyGoal'))} ${infoBtn('profileWeeklyGoalInfo')}</label>
              <div class="chips-wrap">
                ${goals.map((g) => `
                  <button type="button" class="chip ${Number(p.weeklyGoal) === g ? 'selected' : ''}" data-pf-goal="${g}">${g}×</button>
                `).join('')}
              </div>
            </div>

            <div class="field" style="margin-bottom:0;">
              <label class="title-with-info">${esc(t('profileDuration'))} ${infoBtn('profileDurationInfo')}</label>
              <div class="chips-wrap">
                ${durations.map((d) => `
                  <button type="button" class="chip ${Number(p.targetDuration) === d ? 'selected' : ''}" data-pf-dur="${d}">${d} ${esc(t('profileDurationUnit'))}</button>
                `).join('')}
              </div>
              <div class="custom-inline-row">
                <span class="small muted">${esc(t('profileDurationCustom'))}</span>
                <input id="pf-custom-dur" class="input-compact" type="number" min="15" max="150" step="1" value="${esc(p.targetDuration || 50)}" style="width:84px; text-align:center;" />
                <span class="small muted">${esc(t('profileDurationUnit'))}</span>
              </div>
            </div>
          </div>

          <div class="profile-section">
            <div class="title-with-info" style="margin-bottom:10px;">
              <h3>${esc(t('profileHomeTitle'))}</h3>
              ${infoBtn('profileHomeInfo')}
            </div>
            <div class="chips-wrap">
              ${homeGear.map((eq) => `
                <button type="button" class="chip ${(p.homeEquipment || []).includes(eq) ? 'selected' : ''}" data-pf-home-eq="${eq}">${esc(t('eq_' + eq))}</button>
              `).join('')}
              ${customGear.map((cg) => `
                <button type="button" class="chip selected" data-pf-remove-custom-eq="${esc(cg)}">${esc(cg)} ✕</button>
              `).join('')}
            </div>
            <div class="custom-inline-row">
              <input id="pf-add-gear-input" class="input-compact" type="text" placeholder="${esc(t('profileAddGearPlaceholder'))}" style="flex:1; min-width:170px;" />
              <button type="button" class="btn btn-secondary btn-sm" data-action="pf-add-custom-gear">${esc(t('profileAddGearBtn'))}</button>
            </div>
            ${(p.homeEquipment || []).includes('dumbbells') ? `
              <div class="custom-inline-row" style="margin-top:12px;">
                <label for="pf-dbmax" class="small muted" style="margin:0;">${esc(t('profileDumbbellMax'))}:</label>
                <input id="pf-dbmax" class="input-compact" type="number" min="1" max="40" step="1" value="${esc(p.homeDumbbellMax || 12)}" style="width:78px; text-align:center;" />
              </div>
            ` : ''}
          </div>

          <div class="profile-section">
            <div class="toggle-row" style="padding-top:0;">
              <div class="title-with-info">
                <strong>${esc(t('profileGymEnable'))}</strong>
                ${infoBtn('profileGymInfo')}
              </div>
              <label class="switch">
                <input type="checkbox" id="pf-gym-enabled" ${p.gymEnabled ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
            ${p.gymEnabled ? `
              <div style="margin-top:10px;">
                <div class="chips-wrap" style="margin-bottom:10px;">
                  ${gymGear.map((eq) => `
                    <button type="button" class="chip ${(p.gymEquipment || []).includes(eq) ? 'selected' : ''}" data-pf-gym-eq="${eq}">${esc(t('eq_' + eq))}</button>
                  `).join('')}
                </div>
                <div class="toggle-row" style="border-top:1px solid var(--border); padding-top:10px;">
                  <span class="small">${esc(t('profileGymCardio'))}</span>
                  <label class="switch">
                    <input type="checkbox" id="pf-gym-cardio" ${p.gymCardio ? 'checked' : ''} />
                    <span class="switch-slider"></span>
                  </label>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="profile-section">
            <div class="toggle-row" style="padding-top:0;">
              <span class="small">${esc(t('profilePilates'))}</span>
              <label class="switch">
                <input type="checkbox" id="pf-pilates" ${p.includePilatesHome ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
            <div class="toggle-row">
              <span class="small">${esc(t('profileNoJump'))}</span>
              <label class="switch">
                <input type="checkbox" id="pf-nojump" ${p.preferNoJump ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
          </div>

          <div class="btn-row" style="margin-top:16px;">
            <button type="submit" class="btn btn-primary" style="flex:1;">${esc(isModal ? t('profileSaveChanges') : t('profileSaveStart'))}</button>
            ${isModal ? `<button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('close'))}</button>` : ''}
          </div>
        </form>
      </div>
    `;
  }

  // ===================== MAIN APP SHELL =====================
  function renderAppShell() {
    let tabHtml = '';
    if (activeTab === 'workout') tabHtml = renderWorkoutTab();
    else if (activeTab === 'plans') tabHtml = renderPlansTab();
    else if (activeTab === 'exercises') tabHtml = renderExercisesTab();
    else if (activeTab === 'stats') tabHtml = renderStatsTab();

    return `
      <div class="app-shell">
        <aside class="side-rail" aria-label="${lang() === 'en' ? 'Main navigation' : 'Hlavná navigácia'}">
          <div class="rail-logo" title="TyCvič"><img src="/icons/icon.svg" alt="TyCvič" /></div>
          <nav class="rail-nav">
            ${['workout', 'plans', 'exercises', 'stats'].map((tab) => `
              <button class="rail-btn ${activeTab === tab ? 'active' : ''}" data-tab="${tab}" title="${esc(t('nav' + tab[0].toUpperCase() + tab.slice(1)))}">
                ${ICONS[tab]}
              </button>
            `).join('')}
          </nav>
          <button class="rail-btn" data-action="open-settings" title="${esc(t('settings'))}">${ICONS.settings}</button>
        </aside>

        <main class="main-wrap">
          <header class="top-bar">
            <div class="top-brand-mobile">
              <img src="/icons/icon.svg" alt="TyCvič" />
              <span>TyCvič</span>
            </div>
            <div class="top-actions">
              <button class="pill-btn" data-action="toggle-lang">${lang().toUpperCase()}</button>
              <button class="pill-btn" data-action="open-settings">${esc(t('settings'))}</button>
            </div>
          </header>

          ${STORE.getIsDemo() ? `
            <div class="demo-banner">
              <span>${esc(t('demoBanner'))}</span>
              <button data-action="exit-demo">${esc(t('demoSwitchToMine'))}</button>
            </div>
          ` : ''}

          ${tabHtml}
        </main>

        <nav class="bottom-nav" aria-label="${lang() === 'en' ? 'Bottom navigation' : 'Spodná navigácia'}">
          ${['workout', 'plans', 'exercises', 'stats'].map((tab) => `
            <button class="bnav-btn ${activeTab === tab ? 'active' : ''}" data-tab="${tab}">
              ${ICONS[tab]}
              <span>${esc(t('nav' + tab[0].toUpperCase() + tab.slice(1)))}</span>
            </button>
          `).join('')}
        </nav>
      </div>
    `;
  }

  // ===================== TAB 1: WORKOUT (SIMPLE & CLEAN) =====================
  function renderWorkoutTab() {
    if (!currentProposed) refreshProposed();
    const env = currentProposed.env;
    const energy = currentProposed.energy;
    const weekly = BRAIN.computeWeeklyStats(state.workouts, state.profile.weeklyGoal);
    const freshness = BRAIN.computeMuscleFreshness(state.workouts);
    const todayIdx = (new Date().getDay() + 6) % 7;
    const weekdays = I18N[lang()].weekdaysShort;
    const name = state.profile.name ? `, ${state.profile.name}` : '';

    return `
      <div style="margin-bottom:14px;">
        <h1 class="hero-title">${esc(t('greetingBack'))}${esc(name)}</h1>
      </div>

      <!-- Clean 1-row Environment + Energy controls -->
      <div class="grid-2" style="margin-bottom:14px; align-items:center;">
        <div>
          ${state.profile.gymEnabled ? `
            <div class="segment segment-full">
              <button class="${env === 'home' ? 'active' : ''}" data-action="set-env" data-val="home">${esc(t('envHome'))}</button>
              <button class="${env === 'gym' ? 'active' : ''}" data-action="set-env" data-val="gym">${esc(t('envGym'))}</button>
            </div>
          ` : ''}
        </div>
        <div style="display:flex; align-items:center; gap:8px; justify-content:flex-end; flex-wrap:wrap;">
          <span class="title-with-info small muted">${esc(t('energyLabel'))} ${infoBtn('energyInfo')}</span>
          <div class="segment">
            ${['full', 'normal', 'gentle'].map((e) => `
              <button class="${energy === e ? 'active' : ''}" data-action="set-energy" data-val="${e}" style="padding:7px 11px; font-size:12.5px;">
                ${esc(t('energy' + e[0].toUpperCase() + e.slice(1)))}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Today's Proposed Workout Card (minimal, zero clutter) -->
      <section class="card card-hero">
        <div class="title-with-info" style="margin-bottom:6px;">
          <div class="card-kicker" style="margin:0;">✦ ${esc(t('todayProposed'))}</div>
          ${infoBtn('todayInfo')}
        </div>
        <h2 style="font-size:23px; margin-bottom:12px;">${esc(loc(currentProposed.title))}</h2>

        <div class="chips-wrap" style="margin-bottom:16px;">
          <span class="badge">⏱ ~${currentProposed.estDurationMin} ${esc(t('profileDurationUnit'))}</span>
          <span class="badge">🔥 ~${currentProposed.estCalories} ${esc(t('estCalories'))}</span>
          <span class="badge">${currentProposed.items.length} ${esc(t('exercisesCount'))}</span>
        </div>

        <div class="btn-row">
          <button class="btn btn-primary" data-action="start-proposed">${esc(t('btnStartWorkout'))}</button>
          <button class="btn btn-secondary" data-action="preview-proposed">${esc(t('btnPreview'))}</button>
          <button class="btn btn-ghost btn-sm" data-action="regen-proposed">↻ ${esc(t('btnRegenerate'))}</button>
          <button class="btn btn-ghost btn-sm" data-action="open-log-other">${esc(t('btnLogOther'))}</button>
        </div>
      </section>

      <!-- Weekly Strip + Streak -->
      <div class="grid-2">
        <section class="card" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3 style="font-size:17px;">${esc(t('thisWeek'))}</h3>
            <span class="badge badge-accent">${weekly.thisWeekCount}/${weekly.weeklyGoal}</span>
          </div>
          <div class="week-strip">
            ${weekdays.map((wd, i) => `
              <div class="week-day ${weekly.weekDaysActive[i] ? 'done' : ''} ${i === todayIdx ? 'today' : ''}">${esc(wd)}</div>
            `).join('')}
          </div>
        </section>

        <section class="card" style="margin-bottom:14px; display:flex; flex-direction:column; justify-content:center;">
          <div class="title-with-info">
            <span class="card-kicker" style="margin:0;">${esc(t('weeklyStreak'))}</span>
            ${infoBtn('profileWeeklyGoalInfo')}
          </div>
          <div style="display:flex; align-items:baseline; gap:8px; margin-top:6px;">
            <span class="serif" style="font-size:34px; font-weight:700; color:var(--accent-strong);">${weekly.streakWeeks}</span>
            <span class="muted">${esc(t('weeksInRow'))}</span>
          </div>
        </section>
      </div>

      <!-- Compact Muscle Freshness -->
      <section class="card">
        <div class="title-with-info">
          <h3 style="font-size:17px;">${esc(t('muscleFreshness'))}</h3>
          ${infoBtn('muscleFreshnessInfo')}
        </div>
        <div class="muscle-grid">
          ${BRAIN.ALL_MUSCLES.map((m) => {
            const pct = freshness[m];
            const cls = pct >= 75 ? '' : pct >= 45 ? 'recovering' : 'tired';
            return `
              <div class="muscle-item">
                <div class="muscle-top">
                  <span>${esc(t('m_' + m))}</span>
                  <span class="soft">${pct}%</span>
                </div>
                <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  // ===================== TAB 2: PLANS =====================
  function renderPlansTab() {
    const curated = [
      { focus: 'lower_burn', env: state.profile.gymEnabled ? 'gym' : 'home', tag: state.profile.gymEnabled ? t('envGym') : t('envHome'), title: { sk: 'Zadok, nohy & spaľovanie', en: 'Glutes, Legs & Burn' } },
      { focus: 'pilates_strength', env: 'home', tag: t('envHome'), title: { sk: 'Pilates-sila doma', en: 'Home Pilates-Strength' } },
      { focus: 'upper_core', env: state.profile.gymEnabled ? 'gym' : 'home', tag: state.profile.gymEnabled ? t('envGym') : t('envHome'), title: { sk: 'Chrbát, paže & stred tela', en: 'Back, Arms & Core' } },
      { focus: 'full_burn', env: 'home', tag: t('envHome'), title: { sk: 'Celé telo doma', en: 'Full Body Home' } }
    ];

    return `
      <div style="margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <div class="title-with-info">
          <h1 class="hero-title">${esc(t('plansTitle'))}</h1>
          ${infoBtn('plansInfo')}
        </div>
        <button class="btn btn-primary btn-sm" data-action="open-custom-plan">${esc(t('plansCreateBtn'))}</button>
      </div>

      <h3 style="font-size:16px; margin:12px 0 10px;" class="muted">${esc(t('plansReadyTitle'))}</h3>
      <div class="grid-2">
        ${curated.map((c) => `
          <div class="card" style="margin-bottom:0;">
            <span class="badge badge-accent" style="margin-bottom:8px;">${esc(c.tag)} · ~${state.profile.targetDuration} ${esc(t('profileDurationUnit'))}</span>
            <h3 style="font-size:18px; margin-bottom:14px;">${esc(loc(c.title))}</h3>
            <div class="btn-row">
              <button class="btn btn-primary btn-sm" data-action="launch-curated" data-focus="${c.focus}" data-env="${c.env}">${esc(t('plansStart'))}</button>
              <button class="btn btn-secondary btn-sm" data-action="preview-curated" data-focus="${c.focus}" data-env="${c.env}">${esc(t('plansPreview'))}</button>
            </div>
          </div>
        `).join('')}
      </div>

      <h3 style="font-size:16px; margin:22px 0 10px;" class="muted">${esc(t('plansCustomTitle'))}</h3>
      ${(state.customPlans || []).length === 0 ? `
        <div class="card" style="padding:16px;"><span class="soft small">${esc(t('plansCustomEmpty'))}</span></div>
      ` : `
        <div class="grid-2">
          ${state.customPlans.map((cp) => `
            <div class="card" style="margin-bottom:0;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span class="badge">${esc(cp.env === 'gym' ? t('envGym') : t('envHome'))} · ${cp.exerciseIds.length} ${esc(t('exercisesCount'))}</span>
                <button class="btn-ghost small" style="color:var(--danger);" data-action="delete-custom-plan" data-id="${esc(cp.id)}">${esc(t('plansDelete'))}</button>
              </div>
              <h3 style="font-size:18px; margin-bottom:12px;">${esc(cp.name)}</h3>
              <button class="btn btn-primary btn-sm" data-action="start-custom-plan" data-id="${esc(cp.id)}">${esc(t('plansStart'))}</button>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  // ===================== TAB 3: EXERCISES =====================
  function renderExercisesTab() {
    const q = normalizeStr(libSearch);
    const favSet = new Set(state.favorites || []);
    const hidSet = new Set(state.hidden || []);

    const filtered = EXERCISES.filter((ex) => {
      if (libFilter === 'home' && ex.env === 'gym') return false;
      if (libFilter === 'gym' && ex.env === 'home') return false;
      if (libFilter === 'favorites' && !favSet.has(ex.id)) return false;
      if (libFilter === 'hidden' && !hidSet.has(ex.id)) return false;
      if (libFilter !== 'hidden' && hidSet.has(ex.id)) return false;
      if (libMuscle !== 'all' && !(ex.muscles || []).includes(libMuscle)) return false;
      if (q) {
        const hay = normalizeStr(`${ex.name.sk} ${ex.name.en} ${(ex.equipment || []).join(' ')} ${ex.style}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return `
      <div class="title-with-info" style="margin-bottom:14px;">
        <h1 class="hero-title">${esc(t('exercisesTitle'))}</h1>
        ${infoBtn('exercisesInfo')}
      </div>

      <div class="card" style="padding:14px;">
        <input id="lib-search-input" class="input" type="search" value="${esc(libSearch)}" placeholder="${esc(t('searchPlaceholder'))}" style="margin-bottom:10px;" />
        <div class="grid-2" style="gap:8px;">
          <select id="lib-filter-select" class="input" style="padding:9px 12px; font-size:13.5px;">
            <option value="all" ${libFilter === 'all' ? 'selected' : ''}>${esc(t('filterAllExercises'))}</option>
            <option value="home" ${libFilter === 'home' ? 'selected' : ''}>${esc(t('envHome'))}</option>
            <option value="gym" ${libFilter === 'gym' ? 'selected' : ''}>${esc(t('envGym'))}</option>
            <option value="favorites" ${libFilter === 'favorites' ? 'selected' : ''}>★ ${esc(t('filterFavorites'))} (${favSet.size})</option>
            <option value="hidden" ${libFilter === 'hidden' ? 'selected' : ''}>✕ ${esc(t('filterHidden'))} (${hidSet.size})</option>
          </select>
          <select id="lib-muscle-select" class="input" style="padding:9px 12px; font-size:13.5px;">
            <option value="all" ${libMuscle === 'all' ? 'selected' : ''}>${esc(t('filterAllMuscles'))}</option>
            ${BRAIN.ALL_MUSCLES.map((m) => `
              <option value="${m}" ${libMuscle === m ? 'selected' : ''}>${esc(t('m_' + m))}</option>
            `).join('')}
          </select>
        </div>
      </div>

      <div>
        ${filtered.map((ex) => {
          const isFav = favSet.has(ex.id);
          const isHid = hidSet.has(ex.id);
          return `
            <div class="ex-list-item">
              <div class="ex-list-head">
                <div style="cursor:pointer; flex:1;" data-action="open-ex-detail" data-id="${ex.id}">
                  <div class="ex-name">${esc(loc(ex.name))}</div>
                  <div class="ex-meta">
                    ${esc(t('style_' + ex.style))} · ${(ex.muscles || []).map((m) => esc(t('m_' + m))).join(', ')}
                  </div>
                </div>
                <div style="display:flex; gap:6px;">
                  <button class="icon-circle" data-action="open-ex-detail" data-id="${ex.id}" title="${esc(t('btnDemoToggle'))}">?</button>
                  <button class="icon-circle ${isFav ? 'active' : ''}" data-action="toggle-fav" data-id="${ex.id}" title="${esc(t('markFavorite'))}">★</button>
                  <button class="icon-circle ${isHid ? 'active' : ''}" data-action="toggle-hide" data-id="${ex.id}" title="${esc(isHid ? t('unhideExercise') : t('hideExercise'))}">${isHid ? '↺' : '✕'}</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ===================== TAB 4: STATISTICS =====================
  function renderStatsTab() {
    const allWorkouts = state.workouts || [];
    const year = statsCursor.getFullYear();
    const month = statsCursor.getMonth();
    const months = I18N[lang()].months;
    const weekdays = I18N[lang()].weekdaysShort;

    const inPeriod = allWorkouts.filter((w) => {
      const d = new Date(w.startedAt);
      if (statsPeriod === 'month') return d.getFullYear() === year && d.getMonth() === month;
      if (statsPeriod === 'year') return d.getFullYear() === year;
      return true;
    });

    const totalWorkouts = inPeriod.length;
    const totalMin = inPeriod.reduce((s, w) => s + (Number(w.durationMin) || 0), 0);
    const totalCal = inPeriod.reduce((s, w) => s + (Number(w.calories) || 0), 0);
    const hrItems = inPeriod.filter((w) => w.avgHr);
    const avgHr = hrItems.length ? Math.round(hrItems.reduce((s, w) => s + w.avgHr, 0) / hrItems.length) : null;
    const homeCount = inPeriod.filter((w) => w.env === 'home').length;
    const gymCount = inPeriod.filter((w) => w.env === 'gym').length;
    const weekly = BRAIN.computeWeeklyStats(allWorkouts, state.profile.weeklyGoal);

    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dayMap = new Map();
    allWorkouts.forEach((w) => {
      const d = new Date(w.startedAt);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (!dayMap.has(key)) dayMap.set(key, []);
        dayMap.get(key).push(w);
      }
    });

    const activeMonthDays = dayMap.size;
    const monthTotalMin = Array.from(dayMap.values()).flat().reduce((s, w) => s + (Number(w.durationMin) || 0), 0);

    const anchorProgress = [];
    EXERCISES.filter((e) => e.anchor && e.weighted).forEach((ex) => {
      const pts = [];
      allWorkouts.forEach((w) => {
        (w.exercises || []).forEach((it) => {
          if (it.id === ex.id && it.sets && it.sets.length) {
            const maxW = Math.max(...it.sets.map((s) => Number(s.weight) || 0));
            if (maxW > 0) pts.push({ date: w.startedAt, weight: maxW });
          }
        });
      });
      if (pts.length >= 1) {
        pts.sort((a, b) => new Date(a.date) - new Date(b.date));
        const first = pts[0].weight;
        const latest = pts[pts.length - 1].weight;
        anchorProgress.push({ ex, first, latest, diff: Math.round((latest - first) * 10) / 10, count: pts.length });
      }
    });

    const selectedDayItems = selectedCalDate ? allWorkouts.filter((w) => w.startedAt.slice(0, 10) === selectedCalDate) : [];

    return `
      <div style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <h1 class="hero-title">${esc(t('statsTitle'))}</h1>
        <button class="btn btn-secondary btn-sm" data-action="open-log-other">${esc(t('backfillBtn'))}</button>
      </div>

      <div style="margin-bottom:14px;">
        <div class="segment segment-full" style="margin-bottom:10px;">
          <button class="${statsPeriod === 'month' ? 'active' : ''}" data-stats-period="month">${esc(t('periodMonth'))}</button>
          <button class="${statsPeriod === 'year' ? 'active' : ''}" data-stats-period="year">${esc(t('periodYear'))}</button>
          <button class="${statsPeriod === 'all' ? 'active' : ''}" data-stats-period="all">${esc(t('periodAll'))}</button>
        </div>
        ${statsPeriod !== 'all' ? `
          <div style="display:flex; justify-content:center; align-items:center; gap:10px;">
            <button class="icon-circle" data-action="stats-prev">‹</button>
            <div class="pill-btn active" style="padding:8px 18px;">
              ${statsPeriod === 'month' ? `${esc(months[month])} ${year}` : year}
            </div>
            <button class="icon-circle" data-action="stats-next">›</button>
          </div>
        ` : ''}
      </div>

      <section class="card">
        <div class="cal-header">
          <h3 style="font-size:18px;">${esc(t('calendarTitle'))}</h3>
          <span class="soft small">${activeMonthDays} ${esc(t('daysActive'))} · ${Math.floor(monthTotalMin / 60)} h ${monthTotalMin % 60} min</span>
        </div>
        <div class="cal-weekdays">${weekdays.map((wd) => `<div>${esc(wd)}</div>`).join('')}</div>
        <div class="cal-grid">
          ${Array.from({ length: startOffset }).map(() => `<div class="cal-day empty"></div>`).join('')}
          ${Array.from({ length: daysInMonth }, (_, i) => {
            const dayNum = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const items = dayMap.get(dateStr) || [];
            const mins = items.reduce((s, w) => s + (Number(w.durationMin) || 0), 0);
            const lvl = mins >= 45 ? 'lvl-3' : mins >= 25 ? 'lvl-2' : mins > 0 ? 'lvl-1' : '';
            const isSel = selectedCalDate === dateStr;
            return `<button class="cal-day ${lvl} ${isSel ? 'selected' : ''}" data-cal-day="${dateStr}">${dayNum}</button>`;
          }).join('')}
        </div>

        ${selectedCalDate ? `
          <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <strong>${esc(selectedCalDate)}</strong>
              <button class="btn-ghost small" data-action="open-log-other" data-date="${selectedCalDate}">${esc(t('backfillBtn'))}</button>
            </div>
            ${selectedDayItems.length === 0 ? `<div class="soft small">${esc(t('dayDetailEmpty'))}</div>` : selectedDayItems.map((w) => `
              <div class="ex-list-item">
                <div class="ex-list-head">
                  <div>
                    <div class="ex-name">${esc(loc(w.title))}</div>
                    <div class="ex-meta">
                      ${w.durationMin} min · ${w.calories || 0} kcal${w.avgHr ? ` · ❤ ${w.avgHr} bpm` : ''}
                    </div>
                  </div>
                  <div>
                    ${w.source === 'merged' ? `<span class="badge badge-accent">${esc(t('mergedBadge'))}${w.watchSource ? ` · ${esc(w.watchSource)}` : ''}</span>` : ''}
                    ${w.source === 'watch' ? `<span class="badge badge-amber">${esc(t('watchOnlyBadge'))}</span>` : ''}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </section>

      <div class="grid-3" style="margin-bottom:16px;">
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiWorkouts'))}</div><div class="kpi-val">${totalWorkouts}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiMinutes'))}</div><div class="kpi-val">${totalMin}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiCalories'))}</div><div class="kpi-val">${totalCal}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiAvgHr'))}</div><div class="kpi-val">${avgHr ? `${avgHr}` : '—'}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiHomeGym'))}</div><div class="kpi-val">${homeCount} / ${gymCount}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiLongestStreak'))}</div><div class="kpi-val">${weekly.longestWeeks} ${esc(t('weeksInRow'))}</div></div>
      </div>

      <section class="card">
        <div class="title-with-info" style="margin-bottom:10px;">
          <h3 style="font-size:18px;">${esc(t('strengthProgressTitle'))}</h3>
          ${infoBtn('strengthProgressInfo')}
        </div>
        ${anchorProgress.length === 0 ? `<div class="soft small">${esc(t('noStrengthYet'))}</div>` : anchorProgress.map((ap) => `
          <div class="ex-list-item">
            <div class="ex-list-head">
              <div class="ex-name">${esc(loc(ap.ex.name))}</div>
              <div>
                <strong>${ap.latest} kg</strong>
                ${ap.diff > 0 ? `<span class="badge badge-accent" style="margin-left:6px;">+${ap.diff} kg</span>` : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </section>

      <section class="card">
        <div class="title-with-info" style="margin-bottom:12px;">
          <h3 style="font-size:18px;">${esc(t('watchSyncTitle'))}</h3>
          ${infoBtn('watchSyncInfo')}
        </div>
        <div class="btn-row">
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            ${esc(t('watchImportFile'))}
            <input type="file" id="watch-file-input" accept=".tcx,.gpx,.json" style="display:none;" />
          </label>
          <button class="btn btn-secondary btn-sm" data-action="open-log-other" data-watch="1">${esc(t('watchManualAdd'))}</button>
          ${serverConfig.stravaConfigured ? (
            serverConfig.stravaConnected
              ? `<button class="btn btn-primary btn-sm" data-action="sync-strava">${esc(t('watchStravaSync'))}</button>`
              : `<a class="btn btn-primary btn-sm" href="/auth/strava" style="text-decoration:none;">${esc(t('watchStravaBtn'))}</a>`
          ) : ''}
        </div>
      </section>
    `;
  }

  // ===================== ACTIVE WORKOUT OVERLAY (FLICKER-FREE TIMERS!) =====================
  function startWorkoutSession(plan) {
    const cloned = JSON.parse(JSON.stringify(plan));
    activeSession = {
      plan: cloned,
      idx: 0,
      viewMode: 'card',
      startedAt: new Date().toISOString(),
      openDemoIds: new Set(),
      restLeft: 0,
      restTimer: null,
      workLeft: 0,
      workTimer: null,
      workRunning: false,
      finished: false
    };
    const firstEx = cloned.items[0]?.ex;
    if (firstEx) AUDIO.speakExercise(loc(firstEx.name), state.settings.audioMode, lang());
    renderWorkoutOverlay();
  }

  function clearSessionTimers() {
    if (!activeSession) return;
    if (activeSession.restTimer) { clearInterval(activeSession.restTimer); activeSession.restTimer = null; }
    if (activeSession.workTimer) { clearInterval(activeSession.workTimer); activeSession.workTimer = null; }
    activeSession.workRunning = false;
  }

  // Update ONLY the rest slot — NEVER re-renders the whole overlay/SVG!
  function updateRestSlotDOM() {
    const slot = document.getElementById('wk-rest-slot');
    if (!slot || !activeSession) return;
    if (activeSession.restLeft <= 0) {
      slot.innerHTML = '';
      return;
    }
    const valEl = document.getElementById('wk-rest-val');
    if (valEl) {
      valEl.textContent = `${activeSession.restLeft} s`;
    } else {
      slot.innerHTML = `
        <div class="rest-banner">
          <div>
            <div class="small muted">${esc(t('restTimer'))}</div>
            <div class="rest-time" id="wk-rest-val">${activeSession.restLeft} s</div>
          </div>
          <div class="btn-row">
            <button class="btn btn-secondary btn-sm" data-wk="add-rest">${esc(t('addRest'))}</button>
            <button class="btn btn-primary btn-sm" data-wk="skip-rest">${esc(t('skipRest'))}</button>
          </div>
        </div>
      `;
    }
  }

  // Update ONLY the interval timer text & button — ZERO flickering of open SVG demo!
  function updateWorkTimerDOM() {
    const valEl = document.getElementById('wk-work-val');
    const btnEl = document.getElementById('wk-work-btn');
    if (!activeSession) return;
    const cur = activeSession.plan.items[activeSession.idx];
    const defaultSec = cur?.sets?.[0]?.durationSec || cur?.ex?.durationSec || 45;
    if (valEl) valEl.textContent = `${activeSession.workLeft > 0 ? activeSession.workLeft : defaultSec} s`;
    if (btnEl) btnEl.textContent = activeSession.workRunning ? `⏸ ${t('timerPause')}` : `▶ ${t('timerStart')}`;
  }

  function startRestTimer(seconds) {
    if (!activeSession) return;
    clearInterval(activeSession.restTimer);
    activeSession.restLeft = seconds;
    AUDIO.chimeRestStart(state.settings.audioMode);
    updateRestSlotDOM();

    activeSession.restTimer = setInterval(() => {
      if (!activeSession) return;
      activeSession.restLeft -= 1;
      if (activeSession.restLeft === 3 || activeSession.restLeft === 2 || activeSession.restLeft === 1) {
        AUDIO.chimeTick(state.settings.audioMode);
      }
      if (activeSession.restLeft <= 0) {
        clearInterval(activeSession.restTimer);
        activeSession.restTimer = null;
        activeSession.restLeft = 0;
        AUDIO.chimeRestEnd(state.settings.audioMode);
      }
      updateRestSlotDOM();
    }, 1000);
  }

  function toggleWorkTimer(defaultSec) {
    if (!activeSession) return;
    if (activeSession.workRunning) {
      clearInterval(activeSession.workTimer);
      activeSession.workTimer = null;
      activeSession.workRunning = false;
      updateWorkTimerDOM();
      return;
    }
    if (activeSession.workLeft <= 0) activeSession.workLeft = defaultSec;
    activeSession.workRunning = true;
    AUDIO.chimeRestEnd(state.settings.audioMode);
    updateWorkTimerDOM();

    activeSession.workTimer = setInterval(() => {
      if (!activeSession) return;
      activeSession.workLeft -= 1;
      if (activeSession.workLeft === 3 || activeSession.workLeft === 2 || activeSession.workLeft === 1) {
        AUDIO.chimeTick(state.settings.audioMode);
      }
      if (activeSession.workLeft <= 0) {
        clearInterval(activeSession.workTimer);
        activeSession.workTimer = null;
        activeSession.workLeft = 0;
        activeSession.workRunning = false;
        AUDIO.chimeRestStart(state.settings.audioMode);
      }
      updateWorkTimerDOM();
    }, 1000);
  }

  function renderWorkoutOverlay() {
    const snap = captureScrollState();
    const root = document.getElementById('workout-root');
    if (!activeSession) {
      root.innerHTML = '';
      return;
    }

    const s = activeSession;
    const plan = s.plan;
    const items = plan.items;

    if (s.finished) {
      const elapsedMin = Math.max(10, Math.round((Date.now() - new Date(s.startedAt).getTime()) / 60000));
      const displayMin = elapsedMin < 5 ? plan.estDurationMin : elapsedMin;
      root.innerHTML = `
        <div class="workout-overlay">
          <div class="workout-inner" style="margin-top:30px;">
            <div class="card card-hero" style="text-align:center; padding:32px 24px; display:flex; flex-direction:column; align-items:center;">
              <div class="title-with-info" style="margin-bottom:8px;">
                <h1 class="hero-title" style="font-size:30px;">${esc(t('workoutSummaryTitle'))}</h1>
                ${infoBtn('workoutSummaryInfo')}
              </div>
              <div class="chips-wrap" style="justify-content:center; margin:14px 0 22px;">
                <span class="badge badge-accent">⏱ ${displayMin} min</span>
                <span class="badge badge-amber">🔥 ~${plan.estCalories} kcal</span>
                <span class="badge">${items.length} ${esc(t('exercisesCount'))}</span>
              </div>
              <button class="btn btn-primary" data-wk="save-finish">${esc(t('saveAndClose'))}</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const cur = items[s.idx];
    const ex = cur.ex;
    const totalDoneSets = items.reduce((sum, it) => sum + it.sets.filter((st) => st.done).length, 0);
    const totalSets = items.reduce((sum, it) => sum + it.sets.length, 0);
    const pct = totalSets ? Math.round((totalDoneSets / totalSets) * 100) : 0;
    const demoOpen = s.openDemoIds.has(cur.id);
    const defaultSec = cur.sets[0]?.durationSec || ex.durationSec || 45;

    root.innerHTML = `
      <div class="workout-overlay">
        <div class="workout-inner">
          <div class="workout-topbar">
            <button class="pill-btn" data-wk="cancel">✕ ${esc(t('cancelWorkout'))}</button>
            <div style="display:flex; gap:6px; align-items:center;">
              <button class="pill-btn" data-wk="cycle-audio">🔊 ${esc(state.settings.audioMode === 'mute' ? 'Off' : state.settings.audioMode === 'sounds' ? '♪' : 'Hlas+♪')}</button>
              <button class="pill-btn ${s.viewMode === 'list' ? 'active' : ''}" data-wk="toggle-view">
                ${esc(s.viewMode === 'list' ? t('activeFocusCard') : t('activeDiscreetList'))}
              </button>
            </div>
          </div>

          <div class="progress-strip"><div class="progress-strip-fill" style="width:${pct}%"></div></div>
          <div id="wk-rest-slot"></div>

          ${s.viewMode === 'list' ? `
            <div>
              ${items.map((it, i) => {
                const doneCount = it.sets.filter((st) => st.done).length;
                return `
                  <div class="ex-list-item" style="${i === s.idx ? 'border-color:var(--accent);' : ''}">
                    <div class="ex-list-head">
                      <div style="cursor:pointer; flex:1;" data-wk="jump" data-idx="${i}">
                        <div class="soft" style="font-size:11px; text-transform:uppercase;">${esc(t('phase_' + it.phase))}</div>
                        <div class="ex-name">${i + 1}. ${esc(loc(it.ex.name))}</div>
                        <div class="ex-meta">${doneCount}/${it.sets.length}</div>
                      </div>
                      <button class="btn btn-secondary btn-sm" data-wk="jump" data-idx="${i}">→</button>
                    </div>
                  </div>
                `;
              }).join('')}
              <div style="margin-top:14px;">
                <button class="btn btn-primary" style="width:100%;" data-wk="open-summary">${esc(t('finishWorkout'))}</button>
              </div>
            </div>
          ` : `
            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                <span class="card-kicker" style="margin:0;">${s.idx + 1}/${items.length} · ${esc(t('phase_' + cur.phase))}</span>
                <span class="soft small">${(ex.muscles || []).map((m) => esc(t('m_' + m))).join(' · ')}</span>
              </div>

              <h2 style="font-size:22px; margin-bottom:10px;">${esc(loc(ex.name))}</h2>

              <div class="btn-row" style="margin-bottom:8px;">
                <button class="pill-btn ${demoOpen ? 'active' : ''}" data-wk="toggle-demo" data-id="${cur.id}">
                  ? ${esc(demoOpen ? t('btnHideDemo') : t('btnDemoToggle'))}
                </button>
                <button class="pill-btn" data-wk="open-swap" data-idx="${s.idx}">
                  ⇄ ${esc(t('btnSwapBusy'))}
                </button>
              </div>

              ${demoOpen ? renderCompactDemo(ex) : ''}

              ${cur.advice && cur.advice.tip && cur.phase === 'main' ? `
                <div class="nudge-box">↗ ${esc(cur.advice.tip)}</div>
              ` : ''}

              ${ex.timed ? `
                <div style="margin:12px 0; padding:11px 14px; border-radius:14px; background:var(--bg-soft); border:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; gap:10px;">
                  <div class="serif" id="wk-work-val" style="font-size:26px; font-weight:700;">${s.workLeft > 0 ? `${s.workLeft} s` : `${defaultSec} s`}</div>
                  <button class="btn btn-secondary btn-sm" id="wk-work-btn" data-wk="toggle-work-timer" data-sec="${defaultSec}">
                    ${s.workRunning ? `⏸ ${esc(t('timerPause'))}` : `▶ ${esc(t('timerStart'))}`}
                  </button>
                </div>
              ` : ''}

              <div style="margin-top:12px;">
                ${cur.sets.map((st, si) => `
                  <div class="set-row ${st.done ? 'done' : ''}">
                    <strong class="small">#${si + 1}</strong>
                    ${ex.weighted ? `
                      <div>
                        <div class="soft" style="font-size:10.5px; text-align:center;">${esc(t('weightKg'))}</div>
                        <input class="set-input" type="number" step="0.5" min="0" value="${st.weight}" data-wk-set-weight="${si}" />
                      </div>
                    ` : `<div class="soft small" style="text-align:center;">—</div>`}

                    ${ex.timed ? `
                      <div>
                        <div class="soft" style="font-size:10.5px; text-align:center;">${esc(t('secondsLabel'))}</div>
                        <input class="set-input" type="number" step="5" min="5" value="${st.durationSec}" data-wk-set-sec="${si}" />
                      </div>
                    ` : `
                      <div>
                        <div class="soft" style="font-size:10.5px; text-align:center;">${esc(t('repsLabel'))}${ex.perSide ? '/str.' : ''}</div>
                        <input class="set-input" type="number" step="1" min="1" value="${st.reps}" data-wk-set-reps="${si}" />
                      </div>
                    `}

                    <button class="btn ${st.done ? 'btn-primary' : 'btn-secondary'} btn-sm" data-wk="toggle-set" data-si="${si}">
                      ${st.done ? '✓' : esc(t('doneSet'))}
                    </button>
                  </div>
                `).join('')}
              </div>

              ${cur.phase === 'main' ? `
                <div style="margin-top:12px;">
                  <div class="title-with-info">
                    <span class="soft small">${esc(t('feelPrompt'))}</span>
                    ${infoBtn('feelInfo')}
                  </div>
                  <div class="feel-row" style="margin-top:8px;">
                    ${[['easy', t('feelEasy')], ['ok', t('feelJustRight')], ['hard', t('feelHard')]].map(([f, lbl]) => `
                      <button class="feel-btn ${cur.feel === f ? 'active' : ''}" data-wk="set-feel" data-feel="${f}">${esc(lbl)}</button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>

            <div class="btn-row" style="justify-content:space-between;">
              <button class="btn btn-secondary" ${s.idx === 0 ? 'disabled style="opacity:0.4;"' : ''} data-wk="prev">← ${esc(t('prevExercise'))}</button>
              ${s.idx < items.length - 1
                ? `<button class="btn btn-primary" data-wk="next">${esc(t('nextExercise'))} →</button>`
                : `<button class="btn btn-primary" data-wk="open-summary">✓ ${esc(t('finishWorkout'))}</button>`
              }
            </div>
          `}
        </div>
      </div>
    `;
    updateRestSlotDOM();
    restoreScrollState(snap, { skipWindow: true, skipModal: true });
  }

  // ===================== MODALS =====================
  function renderModal() {
    const snap = captureScrollState();
    const root = document.getElementById('modal-root');
    if (!modal) {
      lastRenderedModalType = null;
      root.innerHTML = '';
      return;
    }
    const sameModalType = modal.type === lastRenderedModalType;
    lastRenderedModalType = modal.type;

    let body = '';
    if (modal.type === 'preview') {
      const plan = modal.data.plan;
      const openIds = modal.data.openIds || new Set();
      const phases = ['warmup', 'main', 'finisher', 'cooldown'];
      body = `
        <div class="modal-head">
          <div class="title-with-info">
            <h2 style="font-size:20px;">${esc(t('previewTitle'))}</h2>
            ${infoBtn('previewInfo')}
          </div>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <div class="chips-wrap" style="margin-bottom:10px;">
          <span class="badge badge-accent">${esc(plan.env === 'gym' ? t('envGym') : t('envHome'))}</span>
          <span class="badge">⏱ ~${plan.estDurationMin} min</span>
          <span class="badge">🔥 ~${plan.estCalories} kcal</span>
        </div>
        ${phases.map((ph) => {
          const phItems = plan.items.map((it, idx) => ({ it, idx })).filter((x) => x.it.phase === ph);
          if (!phItems.length) return '';
          return `
            <div class="phase-heading">${esc(t('phase_' + ph))}</div>
            ${phItems.map(({ it, idx }) => {
              const ex = it.ex;
              const isOpen = openIds.has(ex.id);
              const detail = ex.timed
                ? `${it.sets.length}× ${it.sets[0]?.durationSec || ex.durationSec}s`
                : `${it.sets.length}× ${it.sets[0]?.reps || ex.defaultReps}${ex.perSide ? '/str.' : ''}${ex.weighted ? ` · ${it.sets[0]?.weight} kg` : ''}`;
              return `
                <div class="ex-list-item">
                  <div class="ex-list-head">
                    <div>
                      <div class="ex-name">${esc(loc(ex.name))}</div>
                      <div class="ex-meta">${esc(detail)}</div>
                    </div>
                    <div style="display:flex; gap:6px;">
                      <button class="icon-circle ${isOpen ? 'active' : ''}" data-modal-act="toggle-preview-demo" data-id="${ex.id}">?</button>
                      <button class="icon-circle" data-modal-act="preview-swap" data-idx="${idx}">⇄</button>
                    </div>
                  </div>
                  ${isOpen ? renderCompactDemo(ex) : ''}
                </div>
              `;
            }).join('')}
          `;
        }).join('')}
        <div class="btn-row" style="margin-top:14px;">
          <button class="btn btn-primary" style="flex:1;" data-modal-act="start-previewed">${esc(t('btnStartWorkout'))}</button>
          <button class="btn btn-secondary" data-action="close-modal">${esc(t('close'))}</button>
        </div>
      `;
    } else if (modal.type === 'swap') {
      const { currentEx, alts, source, idx } = modal.data;
      body = `
        <div class="modal-head">
          <div class="title-with-info">
            <h2 style="font-size:20px;">${esc(t('swapTitle'))}</h2>
            ${infoBtn('swapInfo')}
          </div>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <div class="small muted" style="margin-bottom:10px;">${esc(loc(currentEx.name))} →</div>
        ${alts.length === 0 ? `<p class="muted small">${esc(t('swapNone'))}</p>` : alts.map((alt) => `
          <div class="ex-list-item" style="cursor:pointer;" data-modal-act="confirm-swap" data-id="${alt.id}" data-source="${source}" data-idx="${idx}">
            <div class="ex-list-head">
              <div>
                <div class="ex-name">${esc(loc(alt.name))}</div>
                <div class="ex-meta">${(alt.muscles || []).map((m) => esc(t('m_' + m))).join(', ')}</div>
              </div>
              <span class="badge badge-accent">✓</span>
            </div>
          </div>
        `).join('')}
      `;
    } else if (modal.type === 'ex-detail') {
      const ex = modal.data.ex;
      const history = [];
      (state.workouts || []).forEach((w) => {
        (w.exercises || []).forEach((it) => {
          if (it.id === ex.id && it.sets && it.sets.length) {
            const maxW = Math.max(...it.sets.map((s) => Number(s.weight) || 0));
            const reps = it.sets[0]?.reps || 0;
            history.push({ date: w.startedAt.slice(0, 10), weight: maxW, reps, sets: it.sets.length });
          }
        });
      });
      body = `
        <div class="modal-head">
          <div>
            <h2 style="font-size:20px;">${esc(loc(ex.name))}</h2>
            <div class="soft small">${esc(t('style_' + ex.style))} · ${(ex.muscles || []).map((m) => esc(t('m_' + m))).join(', ')}</div>
          </div>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        ${renderCompactDemo(ex)}
        <div style="margin-top:14px;">
          <strong class="small">${esc(t('yourHistory'))}</strong>
          ${history.length === 0 ? `<p class="soft small" style="margin-top:6px;">${esc(t('noExerciseHistory'))}</p>` : `
            <div style="margin-top:8px;">
              ${history.slice(0, 6).map((h) => `
                <div class="ex-list-item" style="padding:8px 12px;">
                  <div class="ex-list-head">
                    <span class="small muted">${esc(h.date)}</span>
                    <strong class="small">${h.sets}× ${h.reps ? `${h.reps} op.` : ''}${h.weight ? ` · ${h.weight} kg` : ''}</strong>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    } else if (modal.type === 'log-other') {
      const nowLocal = modal.data?.date ? `${modal.data.date}T17:30` : new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      const isWatch = Boolean(modal.data?.isWatch);
      body = `
        <div class="modal-head">
          <h2 style="font-size:20px;">${esc(t('logOtherTitle'))}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <form id="log-other-form">
          <div class="field">
            <label>${esc(t('activityTitle'))}</label>
            <input class="input" name="title" required placeholder="${esc(t('activityTitlePh'))}" value="${isWatch ? (lang() === 'en' ? 'Watch Workout' : 'Tréning z hodiniek') : ''}" />
          </div>
          <div class="grid-2">
            <div class="field">
              <label>${esc(t('activityDate'))}</label>
              <input class="input" name="date" type="datetime-local" required value="${esc(nowLocal)}" />
            </div>
            <div class="field">
              <label>${esc(t('activityDuration'))}</label>
              <input class="input" name="duration" type="number" min="5" max="300" required value="50" />
            </div>
          </div>
          <div class="grid-3">
            <div class="field">
              <label>${esc(t('activityCalories'))}</label>
              <input class="input" name="calories" type="number" min="10" max="3000" value="340" />
            </div>
            <div class="field">
              <label>${esc(t('activityAvgHr'))}</label>
              <input class="input" name="avgHr" type="number" min="40" max="220" placeholder="135" />
            </div>
            <div class="field">
              <label>${esc(t('activityMaxHr'))}</label>
              <input class="input" name="maxHr" type="number" min="40" max="230" placeholder="165" />
            </div>
          </div>
          <div class="field">
            <label>${esc(t('activityEnv'))}</label>
            <select class="input" name="env">
              <option value="other">${esc(t('envOther'))}</option>
              <option value="home">${esc(t('envHome'))}</option>
              <option value="gym">${esc(t('envGym'))}</option>
            </select>
          </div>
          <div class="toggle-row" style="margin-bottom:14px;">
            <span class="small">${esc(t('activitySourceWatch'))}</span>
            <label class="switch">
              <input type="checkbox" name="fromWatch" ${isWatch ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>
          <div class="btn-row">
            <button type="submit" class="btn btn-primary" style="flex:1;">${esc(t('saveActivity'))}</button>
            <button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('close'))}</button>
          </div>
        </form>
      `;
    } else if (modal.type === 'custom-plan') {
      const selectedIds = modal.data.selectedIds || new Set();
      const env = modal.data.env || 'home';
      const pool = EXERCISES.filter((e) => e.phase === 'main' && (e.env === 'both' || e.env === env));
      body = `
        <div class="modal-head">
          <h2 style="font-size:20px;">${esc(t('plansCreateBtn'))}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <form id="custom-plan-form">
          <div class="field">
            <label>${esc(t('customPlanName'))}</label>
            <input class="input" name="name" required value="${esc(modal.data.name || '')}" placeholder="${esc(t('customPlanNamePh'))}" />
          </div>
          <div class="field">
            <label>${esc(t('customPlanEnv'))}</label>
            <div class="segment segment-full">
              <button type="button" class="${env === 'home' ? 'active' : ''}" data-modal-act="cp-env" data-val="home">${esc(t('envHome'))}</button>
              <button type="button" class="${env === 'gym' ? 'active' : ''}" data-modal-act="cp-env" data-val="gym">${esc(t('envGym'))}</button>
            </div>
          </div>
          <div class="field">
            <label>${esc(t('customPlanPick'))} (${selectedIds.size})</label>
            <div class="chips-wrap" data-scroll-box="cp-picker" style="max-height:240px; overflow-y:auto; padding:4px 0;">
              ${pool.map((ex) => `
                <button type="button" class="chip ${selectedIds.has(ex.id) ? 'selected' : ''}" data-modal-act="cp-toggle-ex" data-id="${ex.id}">
                  ${esc(loc(ex.name))}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="btn-row">
            <button type="submit" class="btn btn-primary" style="flex:1;">${esc(t('customPlanSave'))}</button>
            <button type="button" class="btn btn-secondary" data-action="close-modal">${esc(t('close'))}</button>
          </div>
        </form>
      `;
    } else if (modal.type === 'profile-edit') {
      body = `
        <div class="modal-head">
          <h2 style="font-size:20px;">${esc(t('profileTitle'))}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        ${renderProfileForm(true)}
      `;
    } else if (modal.type === 'settings') {
      const palettes = [
        ['forest', '#6c8f66'],
        ['ocean', '#5d92a8'],
        ['rose', '#b8747e'],
        ['lavender', '#8f7fb3'],
        ['terracotta', '#c17756']
      ];
      body = `
        <div class="modal-head">
          <h2 style="font-size:20px;">${esc(t('settings'))}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>

        <div class="profile-section" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div>
            <strong>${esc(t('profileTitle'))}</strong>
            <div class="soft small">${state.profile.weeklyGoal}× / týž. · ${state.profile.targetDuration} min</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-modal-act="open-profile-modal">${esc(t('editProfileBtn'))}</button>
        </div>

        <div class="profile-section">
          <h3 style="margin-bottom:10px;">${esc(t('settingsAppearance'))}</h3>
          <div class="segment segment-full" style="margin-bottom:10px;">
            ${['auto', 'dark', 'light'].map((m) => `
              <button class="${state.settings.themeMode === m ? 'active' : ''}" data-modal-act="set-theme" data-val="${m}">
                ${esc(t('themeMode' + m[0].toUpperCase() + m.slice(1)))}
              </button>
            `).join('')}
          </div>
          <div class="chips-wrap">
            ${palettes.map(([p, hex]) => `
              <button class="chip ${state.settings.palette === p ? 'selected' : ''}" data-modal-act="set-palette" data-val="${p}">
                <span class="palette-dot" style="background:${hex};"></span>
                ${esc(t('palette_' + p))}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="profile-section">
          <h3 style="margin-bottom:10px;">${esc(t('settingsLanguage'))}</h3>
          <div class="segment segment-full">
            <button class="${lang() === 'sk' ? 'active' : ''}" data-action="set-lang" data-val="sk">Slovenčina</button>
            <button class="${lang() === 'en' ? 'active' : ''}" data-action="set-lang" data-val="en">English</button>
          </div>
        </div>

        <div class="profile-section">
          <div class="title-with-info" style="margin-bottom:10px;">
            <h3>${esc(t('settingsAudio'))}</h3>
            ${infoBtn('settingsAudioInfo')}
          </div>
          <div class="chips-wrap" style="margin-bottom:10px;">
            ${['hybrid', 'sounds', 'mute'].map((am) => `
              <button class="chip ${state.settings.audioMode === am ? 'selected' : ''}" data-modal-act="set-audio" data-val="${am}">
                ${esc(t('audioMode_' + am))}
              </button>
            `).join('')}
          </div>
          <button class="btn btn-secondary btn-sm" data-modal-act="test-audio">🔊 ${esc(t('testAudioBtn'))}</button>
        </div>

        <div class="profile-section">
          <div class="title-with-info" style="margin-bottom:10px;">
            <h3>${esc(t('settingsBackup'))}</h3>
            ${infoBtn('settingsBackupInfo')}
          </div>
          <div class="btn-row">
            <button class="btn btn-secondary btn-sm" data-modal-act="export-json">${esc(t('exportJsonBtn'))}</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${esc(t('importJsonBtn'))}
              <input type="file" id="backup-file-input" accept=".json" style="display:none;" />
            </label>
            ${serverConfig.googleConfigured ? (
              serverConfig.googleConnected
                ? `<button class="btn btn-primary btn-sm" data-modal-act="drive-sync">${esc(t('driveSyncNow'))}</button>`
                : `<a class="btn btn-primary btn-sm" href="/auth/google" style="text-decoration:none;">${esc(t('welcomeGoogle'))}</a>`
            ) : ''}
          </div>
          ${STORE.getIsDemo() ? `<button class="btn btn-ghost btn-sm" style="margin-top:8px;" data-modal-act="reset-demo">↻ ${esc(t('resetDemoBtn'))}</button>` : ''}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="modal-backdrop" data-backdrop="1">
        <div class="modal-card">${body}</div>
      </div>
    `;
    if (sameModalType) {
      restoreScrollState(snap, { skipWindow: true, skipWorkout: true });
    }
  }

  function render() {
    const snap = captureScrollState();
    applyAppearance();
    const root = document.getElementById('app');
    if (screen === 'welcome') root.innerHTML = renderWelcome();
    else if (screen === 'profile') root.innerHTML = renderProfileForm(false);
    else root.innerHTML = renderAppShell();
    renderModal();
    renderWorkoutOverlay();
    renderInfoCard();
    restoreScrollState(snap);
  }

  // ===================== GLOBAL EVENT DELEGATION =====================
  document.addEventListener('click', async (e) => {
    const target = e.target;

    // Circular (i) info button handler
    const infoEl = target.closest('[data-info-key]');
    if (infoEl) {
      e.stopPropagation();
      const txt = t(infoEl.dataset.infoKey);
      activeInfoText = activeInfoText === txt ? null : txt;
      renderInfoCard();
      return;
    }

    // Dismiss info popover on clicking elsewhere (except inside the info card itself)
    if (activeInfoText && !target.closest('.info-toast-card')) {
      activeInfoText = null;
      renderInfoCard();
    }

    if (target.dataset && target.dataset.backdrop) {
      modal = null;
      renderModal();
      return;
    }

    const tabBtn = target.closest('[data-tab]');
    if (tabBtn) {
      activeTab = tabBtn.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Profile interactive chips (preserve typed inputs & scroll!)
    const pfGender = target.closest('[data-pf-gender]');
    if (pfGender) { syncDraftProfileInputs(); state.profile.gender = pfGender.dataset.pfGender; modal ? renderModal() : render(); return; }
    const pfAuto = target.closest('[data-pf-autonomy]');
    if (pfAuto) { syncDraftProfileInputs(); state.profile.autonomy = pfAuto.dataset.pfAutonomy; modal ? renderModal() : render(); return; }
    const pfGoal = target.closest('[data-pf-goal]');
    if (pfGoal) { syncDraftProfileInputs(); state.profile.weeklyGoal = Number(pfGoal.dataset.pfGoal); modal ? renderModal() : render(); return; }
    const pfDur = target.closest('[data-pf-dur]');
    if (pfDur) { syncDraftProfileInputs(); state.profile.targetDuration = Number(pfDur.dataset.pfDur); modal ? renderModal() : render(); return; }
    const pfHomeEq = target.closest('[data-pf-home-eq]');
    if (pfHomeEq) {
      syncDraftProfileInputs();
      const eq = pfHomeEq.dataset.pfHomeEq;
      const list = new Set(state.profile.homeEquipment || []);
      if (list.has(eq)) list.delete(eq); else list.add(eq);
      if (list.size === 0) list.add('bodyweight');
      state.profile.homeEquipment = Array.from(list);
      modal ? renderModal() : render();
      return;
    }
    const pfRemCustom = target.closest('[data-pf-remove-custom-eq]');
    if (pfRemCustom) {
      syncDraftProfileInputs();
      const val = pfRemCustom.dataset.pfRemoveCustomEq;
      state.profile.customHomeEquipment = (state.profile.customHomeEquipment || []).filter((x) => x !== val);
      modal ? renderModal() : render();
      return;
    }
    const pfGymEq = target.closest('[data-pf-gym-eq]');
    if (pfGymEq) {
      syncDraftProfileInputs();
      const eq = pfGymEq.dataset.pfGymEq;
      const list = new Set(state.profile.gymEquipment || []);
      if (list.has(eq)) list.delete(eq); else list.add(eq);
      state.profile.gymEquipment = Array.from(list);
      modal ? renderModal() : render();
      return;
    }

    const lf = target.closest('[data-lib-filter]');
    if (lf) { libFilter = lf.dataset.libFilter; render(); return; }
    const lm = target.closest('[data-lib-muscle]');
    if (lm) { libMuscle = lm.dataset.libMuscle; render(); return; }

    const sp = target.closest('[data-stats-period]');
    if (sp) { statsPeriod = sp.dataset.statsPeriod; render(); return; }
    const calDay = target.closest('[data-cal-day]');
    if (calDay) {
      selectedCalDate = selectedCalDate === calDay.dataset.calDay ? null : calDay.dataset.calDay;
      render();
      return;
    }

    const actEl = target.closest('[data-action]');
    if (actEl) {
      const act = actEl.dataset.action;
      if (act === 'close-info') {
        activeInfoText = null;
        renderInfoCard();
      } else if (act === 'pf-add-custom-gear') {
        syncDraftProfileInputs();
        const inp = document.getElementById('pf-add-gear-input');
        const val = inp ? inp.value.trim() : '';
        if (val) {
          state.profile.customHomeEquipment = Array.from(new Set([...(state.profile.customHomeEquipment || []), val]));
          modal ? renderModal() : render();
        }
      } else if (act === 'set-lang') {
        state.settings.lang = actEl.dataset.val;
        await persist();
        refreshProposed();
        render();
      } else if (act === 'toggle-lang') {
        state.settings.lang = lang() === 'sk' ? 'en' : 'sk';
        await persist();
        refreshProposed();
        render();
      } else if (act === 'open-profile-setup') {
        screen = 'profile';
        render();
      } else if (act === 'back-welcome') {
        screen = 'welcome';
        render();
      } else if (act === 'enter-demo') {
        state = STORE.enterDemo();
        screen = 'app';
        activeTab = 'workout';
        refreshProposed();
        render();
      } else if (act === 'exit-demo') {
        state = await STORE.exitDemo();
        screen = state.profile.onboarded ? 'app' : 'profile';
        refreshProposed();
        render();
      } else if (act === 'set-env') {
        state.settings.lastEnv = actEl.dataset.val;
        await persist();
        refreshProposed();
        render();
      } else if (act === 'set-energy') {
        state.settings.lastEnergy = actEl.dataset.val;
        await persist();
        refreshProposed();
        render();
      } else if (act === 'regen-proposed') {
        planSeed += 1;
        refreshProposed();
        render();
      } else if (act === 'start-proposed') {
        startWorkoutSession(currentProposed);
      } else if (act === 'preview-proposed') {
        modal = { type: 'preview', data: { plan: JSON.parse(JSON.stringify(currentProposed)), openIds: new Set() } };
        renderModal();
      } else if (act === 'launch-curated' || act === 'preview-curated') {
        const plan = BRAIN.generateWorkout(state, actEl.dataset.env, state.settings.lastEnergy || 'normal', planSeed, actEl.dataset.focus);
        if (act === 'launch-curated') startWorkoutSession(plan);
        else { modal = { type: 'preview', data: { plan, openIds: new Set() } }; renderModal(); }
      } else if (act === 'open-custom-plan') {
        modal = { type: 'custom-plan', data: { name: '', env: 'home', selectedIds: new Set() } };
        renderModal();
      } else if (act === 'start-custom-plan') {
        const cp = (state.customPlans || []).find((p) => p.id === actEl.dataset.id);
        if (cp) {
          const items = cp.exerciseIds.map((id) => {
            const ex = BRAIN.getExerciseById(id);
            if (!ex) return null;
            const advice = BRAIN.getProgressionAdvice(ex, state.workouts, state.profile, lang());
            const sets = Array.from({ length: ex.defaultSets || 3 }, () => ({
              weight: ex.weighted ? advice.suggestedWeight : 0,
              reps: ex.timed ? 0 : (advice.suggestedReps || ex.defaultReps || 12),
              durationSec: ex.timed ? (advice.suggestedSec || ex.durationSec || 45) : 0,
              done: false
            }));
            return { ex, id: ex.id, phase: 'main', restSec: ex.restSec || 55, advice, sets, feel: null };
          }).filter(Boolean);
          startWorkoutSession({
            id: cp.id, env: cp.env, energy: state.settings.lastEnergy || 'normal',
            title: { sk: cp.name, en: cp.name },
            muscles: Array.from(new Set(items.flatMap((it) => it.ex.muscles || []))),
            estDurationMin: Math.max(20, items.length * 7),
            estCalories: Math.max(160, items.length * 46),
            items
          });
        }
      } else if (act === 'delete-custom-plan') {
        state.customPlans = (state.customPlans || []).filter((p) => p.id !== actEl.dataset.id);
        await persist();
        render();
      } else if (act === 'open-ex-detail') {
        const ex = BRAIN.getExerciseById(actEl.dataset.id);
        if (ex) { modal = { type: 'ex-detail', data: { ex } }; renderModal(); }
      } else if (act === 'toggle-fav') {
        const id = actEl.dataset.id;
        const set = new Set(state.favorites || []);
        if (set.has(id)) set.delete(id); else set.add(id);
        state.favorites = Array.from(set);
        await persist();
        render();
      } else if (act === 'toggle-hide') {
        const id = actEl.dataset.id;
        const set = new Set(state.hidden || []);
        if (set.has(id)) set.delete(id); else set.add(id);
        state.hidden = Array.from(set);
        await persist();
        refreshProposed();
        render();
      } else if (act === 'open-log-other') {
        modal = { type: 'log-other', data: { date: actEl.dataset.date || null, isWatch: actEl.dataset.watch === '1' } };
        renderModal();
      } else if (act === 'stats-prev') {
        if (statsPeriod === 'month') statsCursor.setMonth(statsCursor.getMonth() - 1);
        else statsCursor.setFullYear(statsCursor.getFullYear() - 1);
        selectedCalDate = null;
        render();
      } else if (act === 'stats-next') {
        if (statsPeriod === 'month') statsCursor.setMonth(statsCursor.getMonth() + 1);
        else statsCursor.setFullYear(statsCursor.getFullYear() + 1);
        selectedCalDate = null;
        render();
      } else if (act === 'sync-strava') {
        try {
          const res = await fetch('/api/strava/activities');
          const json = await res.json();
          let merged = 0; let added = 0;
          (json.activities || []).forEach((a) => {
            const r = STORE.smartMergeWatchSession(state, { ...a, watchSource: 'Strava' });
            if (r.merged) merged++; else if (r.added) added++;
          });
          await persist();
          showToast(merged > 0 ? t('toastMerged') : `${t('toastImported')} ${added}`);
          render();
        } catch { showToast('Strava sync failed'); }
      } else if (act === 'open-settings') {
        modal = { type: 'settings', data: {} };
        renderModal();
      } else if (act === 'close-modal') {
        modal = null;
        renderModal();
      }
      return;
    }

    const mAct = target.closest('[data-modal-act]');
    if (mAct && modal) {
      const a = mAct.dataset.modalAct;
      if (a === 'toggle-preview-demo') {
        const id = mAct.dataset.id;
        if (modal.data.openIds.has(id)) modal.data.openIds.delete(id);
        else modal.data.openIds.add(id);
        renderModal();
      } else if (a === 'preview-swap') {
        const idx = Number(mAct.dataset.idx);
        const plan = modal.data.plan;
        const cur = plan.items[idx];
        const alts = BRAIN.getSwapAlternatives(state, cur.ex, plan.env, plan.items.map((x) => x.id));
        modal = { type: 'swap', data: { currentEx: cur.ex, alts, source: 'preview', idx, prevPlan: plan } };
        renderModal();
      } else if (a === 'confirm-swap') {
        const newEx = BRAIN.getExerciseById(mAct.dataset.id);
        const idx = Number(mAct.dataset.idx);
        const src = mAct.dataset.source;
        const plan = src === 'active' ? activeSession.plan : modal.data.prevPlan;
        if (newEx && plan && plan.items[idx]) {
          const advice = BRAIN.getProgressionAdvice(newEx, state.workouts, state.profile, lang());
          const sets = Array.from({ length: newEx.defaultSets || 3 }, () => ({
            weight: newEx.weighted ? advice.suggestedWeight : 0,
            reps: newEx.timed ? 0 : (advice.suggestedReps || newEx.defaultReps || 12),
            durationSec: newEx.timed ? (advice.suggestedSec || newEx.durationSec || 45) : 0,
            done: false
          }));
          plan.items[idx] = { ex: newEx, id: newEx.id, phase: newEx.phase, restSec: newEx.restSec || 50, advice, sets, feel: null };
          showToast(t('toastSwapped'));
          if (src === 'active') {
            clearInterval(activeSession.workTimer);
            activeSession.workTimer = null;
            activeSession.workRunning = false;
            activeSession.workLeft = 0;
            modal = null;
            AUDIO.speakExercise(loc(newEx.name), state.settings.audioMode, lang());
            renderModal();
            renderWorkoutOverlay();
          } else {
            modal = { type: 'preview', data: { plan, openIds: new Set() } };
            renderModal();
          }
        }
      } else if (a === 'start-previewed') {
        const plan = modal.data.plan;
        modal = null;
        renderModal();
        startWorkoutSession(plan);
      } else if (a === 'cp-env') {
        const nameInput = document.querySelector('#custom-plan-form input[name="name"]');
        modal.data.name = nameInput ? nameInput.value : modal.data.name;
        modal.data.env = mAct.dataset.val;
        modal.data.selectedIds = new Set();
        renderModal();
      } else if (a === 'cp-toggle-ex') {
        const nameInput = document.querySelector('#custom-plan-form input[name="name"]');
        modal.data.name = nameInput ? nameInput.value : modal.data.name;
        const id = mAct.dataset.id;
        if (modal.data.selectedIds.has(id)) modal.data.selectedIds.delete(id);
        else modal.data.selectedIds.add(id);
        renderModal();
      } else if (a === 'open-profile-modal') {
        modal = { type: 'profile-edit', data: {} };
        renderModal();
      } else if (a === 'set-theme') {
        state.settings.themeMode = mAct.dataset.val;
        await persist(); applyAppearance(); renderModal();
      } else if (a === 'set-palette') {
        state.settings.palette = mAct.dataset.val;
        await persist(); applyAppearance(); renderModal();
      } else if (a === 'set-audio') {
        state.settings.audioMode = mAct.dataset.val;
        await persist(); renderModal();
      } else if (a === 'test-audio') {
        AUDIO.chimeRestEnd(state.settings.audioMode === 'mute' ? 'sounds' : state.settings.audioMode);
        setTimeout(() => AUDIO.speakExercise(t('toastAudioTest'), 'hybrid', lang()), 450);
      } else if (a === 'export-json') {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tycvic-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
      } else if (a === 'drive-sync') {
        await persist(); showToast(t('toastSaved'));
      } else if (a === 'reset-demo') {
        state = STORE.enterDemo(); refreshProposed(); modal = null; render();
      }
      return;
    }

    const wk = target.closest('[data-wk]');
    if (wk && activeSession) {
      const a = wk.dataset.wk;
      const cur = activeSession.plan.items[activeSession.idx];
      if (a === 'cancel') {
        clearSessionTimers();
        activeSession = null;
        renderWorkoutOverlay();
      } else if (a === 'cycle-audio') {
        const order = ['hybrid', 'sounds', 'mute'];
        state.settings.audioMode = order[(order.indexOf(state.settings.audioMode) + 1) % order.length];
        await persist();
        showToast(t('audioMode_' + state.settings.audioMode));
        renderWorkoutOverlay();
      } else if (a === 'toggle-view') {
        activeSession.viewMode = activeSession.viewMode === 'list' ? 'card' : 'list';
        renderWorkoutOverlay();
      } else if (a === 'jump') {
        clearInterval(activeSession.workTimer);
        activeSession.workTimer = null; activeSession.workRunning = false; activeSession.workLeft = 0;
        activeSession.idx = Number(wk.dataset.idx);
        activeSession.viewMode = 'card';
        const nextEx = activeSession.plan.items[activeSession.idx]?.ex;
        if (nextEx) AUDIO.speakExercise(loc(nextEx.name), state.settings.audioMode, lang());
        renderWorkoutOverlay();
      } else if (a === 'toggle-demo') {
        const id = wk.dataset.id;
        if (activeSession.openDemoIds.has(id)) activeSession.openDemoIds.delete(id);
        else activeSession.openDemoIds.add(id);
        renderWorkoutOverlay();
      } else if (a === 'open-swap') {
        const idx = Number(wk.dataset.idx);
        const it = activeSession.plan.items[idx];
        const alts = BRAIN.getSwapAlternatives(state, it.ex, activeSession.plan.env, activeSession.plan.items.map((x) => x.id));
        modal = { type: 'swap', data: { currentEx: it.ex, alts, source: 'active', idx } };
        renderModal();
      } else if (a === 'toggle-set') {
        const si = Number(wk.dataset.si);
        const st = cur.sets[si];
        st.done = !st.done;
        // Update row class & button text without destroying open SVG demo!
        const row = wk.closest('.set-row');
        if (row) row.classList.toggle('done', st.done);
        wk.classList.toggle('btn-primary', st.done);
        wk.classList.toggle('btn-secondary', !st.done);
        wk.textContent = st.done ? '✓' : t('doneSet');
        const totalDone = activeSession.plan.items.reduce((sum, it) => sum + it.sets.filter((x) => x.done).length, 0);
        const totalAll = activeSession.plan.items.reduce((sum, it) => sum + it.sets.length, 0);
        const bar = document.querySelector('.progress-strip-fill');
        if (bar && totalAll) bar.style.width = `${Math.round((totalDone / totalAll) * 100)}%`;
        if (st.done && cur.restSec > 0) startRestTimer(cur.restSec);
      } else if (a === 'toggle-work-timer') {
        toggleWorkTimer(Number(wk.dataset.sec) || 45);
      } else if (a === 'add-rest') {
        activeSession.restLeft += 15;
        updateRestSlotDOM();
      } else if (a === 'skip-rest') {
        clearInterval(activeSession.restTimer);
        activeSession.restTimer = null;
        activeSession.restLeft = 0;
        updateRestSlotDOM();
      } else if (a === 'set-feel') {
        cur.feel = wk.dataset.feel;
        document.querySelectorAll('.feel-btn').forEach((b) => b.classList.toggle('active', b.dataset.feel === cur.feel));
      } else if (a === 'prev') {
        if (activeSession.idx > 0) {
          clearInterval(activeSession.workTimer);
          activeSession.workTimer = null; activeSession.workRunning = false; activeSession.workLeft = 0;
          activeSession.idx -= 1;
          renderWorkoutOverlay();
        }
      } else if (a === 'next') {
        if (activeSession.idx < activeSession.plan.items.length - 1) {
          clearInterval(activeSession.workTimer);
          activeSession.workTimer = null; activeSession.workRunning = false; activeSession.workLeft = 0;
          activeSession.idx += 1;
          const nextEx = activeSession.plan.items[activeSession.idx]?.ex;
          if (nextEx) AUDIO.speakExercise(loc(nextEx.name), state.settings.audioMode, lang());
          renderWorkoutOverlay();
        }
      } else if (a === 'open-summary') {
        clearSessionTimers();
        activeSession.finished = true;
        AUDIO.chimeRestEnd(state.settings.audioMode);
        renderWorkoutOverlay();
      } else if (a === 'save-finish') {
        const plan = activeSession.plan;
        const elapsedMin = Math.round((Date.now() - new Date(activeSession.startedAt).getTime()) / 60000);
        const finalDuration = elapsedMin >= 10 ? elapsedMin : plan.estDurationMin;
        const loggedExercises = plan.items
          .filter((it) => it.phase === 'main' || it.sets.some((s) => s.done))
          .map((it) => ({
            id: it.id,
            sets: it.sets.map((s) => ({ weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, durationSec: Number(s.durationSec) || 0 })),
            feel: it.feel || 'ok'
          }));
        state.workouts.unshift({
          id: 'w_' + Date.now(), title: plan.title, env: plan.env, energy: plan.energy,
          startedAt: activeSession.startedAt, durationMin: finalDuration, calories: plan.estCalories,
          avgHr: null, maxHr: null, source: 'tycvic', muscles: plan.muscles || [], exercises: loggedExercises
        });
        await persist();
        activeSession = null;
        planSeed += 1;
        refreshProposed();
        showToast(t('toastWorkoutSaved'));
        render();
      }
      return;
    }
  });

  // Keyboard Enter inside custom home gear input adds the gear instead of submitting whole profile
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id === 'pf-add-gear-input') {
      e.preventDefault();
      syncDraftProfileInputs();
      const val = e.target.value.trim();
      if (val) {
        state.profile.customHomeEquipment = Array.from(new Set([...(state.profile.customHomeEquipment || []), val]));
        modal ? renderModal() : render();
      }
    }
  });

  document.addEventListener('input', (e) => {
    const tEl = e.target;
    if (tEl.id === 'pf-custom-dur') {
      const val = parseInt(tEl.value, 10);
      if (val >= 15 && val <= 150) {
        state.profile.targetDuration = val;
        document.querySelectorAll('[data-pf-dur]').forEach((chip) => {
          chip.classList.toggle('selected', Number(chip.dataset.pfDur) === val);
        });
      }
      return;
    }
    if (tEl.id === 'lib-search-input') {
      libSearch = tEl.value;
      const pos = tEl.selectionStart;
      render();
      const el = document.getElementById('lib-search-input');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
      return;
    }
    if (activeSession) {
      const cur = activeSession.plan.items[activeSession.idx];
      if (tEl.dataset.wkSetWeight !== undefined) cur.sets[Number(tEl.dataset.wkSetWeight)].weight = parseFloat(tEl.value) || 0;
      else if (tEl.dataset.wkSetReps !== undefined) cur.sets[Number(tEl.dataset.wkSetReps)].reps = parseInt(tEl.value, 10) || 0;
      else if (tEl.dataset.wkSetSec !== undefined) cur.sets[Number(tEl.dataset.wkSetSec)].durationSec = parseInt(tEl.value, 10) || 0;
    }
  });

  document.addEventListener('change', async (e) => {
    const tEl = e.target;
    if (tEl.id === 'lib-filter-select') { libFilter = tEl.value; render(); return; }
    if (tEl.id === 'lib-muscle-select') { libMuscle = tEl.value; render(); return; }
    if (tEl.id === 'pf-gym-enabled') { syncDraftProfileInputs(); state.profile.gymEnabled = tEl.checked; modal ? renderModal() : render(); return; }
    if (tEl.id === 'pf-gym-cardio') { state.profile.gymCardio = tEl.checked; return; }
    if (tEl.id === 'pf-pilates') { state.profile.includePilatesHome = tEl.checked; return; }
    if (tEl.id === 'pf-nojump') { state.profile.preferNoJump = tEl.checked; return; }

    if (tEl.id === 'watch-file-input' && tEl.files && tEl.files[0]) {
      const file = tEl.files[0];
      try {
        const text = await file.text();
        const items = STORE.parseWatchFile(file.name, text);
        let merged = 0; let added = 0;
        items.forEach((it) => {
          const r = STORE.smartMergeWatchSession(state, it);
          if (r.merged) merged++; else if (r.added) added++;
        });
        await persist();
        showToast(merged > 0 ? t('toastMerged') : `${t('toastImported')} ${added}`);
        render();
      } catch { showToast('Import error'); }
      tEl.value = '';
      return;
    }

    if (tEl.id === 'backup-file-input' && tEl.files && tEl.files[0]) {
      try {
        const text = await tEl.files[0].text();
        state = STORE.mergeWithDefaults(JSON.parse(text));
        await persist();
        refreshProposed();
        modal = null;
        showToast(t('toastSaved'));
        render();
      } catch { showToast('Invalid JSON backup'); }
      tEl.value = '';
      return;
    }
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (form.id === 'profile-form') {
      e.preventDefault();
      const nameInput = form.querySelector('#pf-name');
      const customDur = form.querySelector('#pf-custom-dur');
      const dbInput = form.querySelector('#pf-dbmax');
      const gymEn = form.querySelector('#pf-gym-enabled');
      const gymCardio = form.querySelector('#pf-gym-cardio');
      const pil = form.querySelector('#pf-pilates');
      const noJump = form.querySelector('#pf-nojump');

      if (nameInput) state.profile.name = nameInput.value.trim();
      if (customDur && Number(customDur.value) >= 15) state.profile.targetDuration = Number(customDur.value);
      if (dbInput) state.profile.homeDumbbellMax = Number(dbInput.value) || 12;
      if (gymEn) state.profile.gymEnabled = gymEn.checked;
      if (gymCardio) state.profile.gymCardio = gymCardio.checked;
      if (pil) state.profile.includePilatesHome = pil.checked;
      if (noJump) state.profile.preferNoJump = noJump.checked;
      state.profile.onboarded = true;

      await persist();
      refreshProposed();
      if (modal && modal.type === 'profile-edit') { modal = null; showToast(t('profileSaved')); }
      else { screen = 'app'; activeTab = 'workout'; showToast(t('profileSaved')); }
      render();
      return;
    }

    if (form.id === 'log-other-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      const dateStr = String(fd.get('date') || '');
      const durationMin = Number(fd.get('duration') || 30);
      const calories = Number(fd.get('calories') || 200);
      const avgHr = fd.get('avgHr') ? Number(fd.get('avgHr')) : null;
      const maxHr = fd.get('maxHr') ? Number(fd.get('maxHr')) : null;
      const env = String(fd.get('env') || 'other');
      const fromWatch = form.querySelector('input[name="fromWatch"]')?.checked;
      const startedAt = dateStr ? new Date(dateStr).toISOString() : new Date().toISOString();

      if (fromWatch) {
        const res = STORE.smartMergeWatchSession(state, { title, env, startedAt, durationMin, calories, avgHr, maxHr, watchSource: 'Garmin/Xiaomi' });
        await persist(); modal = null;
        showToast(res.merged ? t('toastMerged') : t('toastSaved'));
        render();
      } else {
        state.workouts.unshift({
          id: 'w_' + Date.now(), title: { sk: title, en: title }, env, energy: 'normal',
          startedAt, durationMin, calories, avgHr, maxHr, source: 'tycvic',
          muscles: env === 'other' ? ['legs'] : ['core', 'legs'], exercises: []
        });
        state.workouts.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
        await persist(); modal = null; showToast(t('toastSaved')); render();
      }
      return;
    }

    if (form.id === 'custom-plan-form') {
      e.preventDefault();
      const name = String(form.querySelector('input[name="name"]')?.value || '').trim();
      const ids = Array.from(modal.data.selectedIds || []);
      if (!name || ids.length === 0) return;
      state.customPlans = state.customPlans || [];
      state.customPlans.unshift({ id: 'cp_' + Date.now(), name, env: modal.data.env || 'home', exerciseIds: ids });
      await persist(); modal = null; showToast(t('toastSaved')); render();
      return;
    }
  });

  async function init() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js').catch(() => {});
    }
    try {
      const cfgRes = await fetch('/api/config');
      if (cfgRes.ok) serverConfig = await cfgRes.json();
    } catch {}
    state = await STORE.load();
    if (serverConfig.googleConnected) {
      try {
        const syncRes = await fetch('/api/drive/sync');
        if (syncRes.ok) {
          const syncJson = await syncRes.json();
          if (syncJson.found && syncJson.data && (!state.updatedAt || syncJson.data.updatedAt > state.updatedAt)) {
            state = STORE.mergeWithDefaults(syncJson.data);
            await STORE.save(state);
          }
        }
      } catch {}
    }
    screen = state.profile.onboarded ? 'app' : 'welcome';
    if (screen === 'app') refreshProposed();
    render();
  }

  init();
})();
