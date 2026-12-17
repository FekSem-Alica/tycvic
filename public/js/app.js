(() => {
  'use strict';

  const { TYCVIC_I18N: I18N, TYCVIC_ANIMATIONS: ANIMS, TYCVIC_BODYMAP: BODYMAP, TYCVIC_STORE: STORE, TYCVIC_BRAIN: BRAIN, TYCVIC_AUDIO: AUDIO } = window;

  let state = null;
  let serverConfig = { googleConfigured: false, stravaConfigured: false, fitbitConfigured: false, googleConnected: false, googleHealthConnected: false, stravaConnected: false, fitbitConnected: false };

  let screen = 'welcome'; // 'welcome' | 'profile' | 'app'
  let activeTab = 'workout'; // 'workout' | 'plans' | 'exercises' | 'progress' | 'profile'
  let progressSubTab = 'stats'; // 'stats' | 'history'
  let planSeed = 0;
  let currentProposed = null;
  let hybridFocus = null;

  // Library state (873 exercises sorted by popularity)
  let libSearch = '';
  let libFilter = 'all'; // 'all' | 'home' | 'gym' | 'favorites' | 'hidden'
  let libMuscle = 'all';
  let libEq = 'all';
  let libFilterDrawerOpen = false;
  let libVisibleCount = 40;

  // Progress / Statistics / History state
  let statsPeriod = 'month'; // 'week' | 'month' | 'year' | 'all'
  let statsCursor = new Date();
  let selectedCalDate = null;
  let historyFilter = 'all'; // 'all' | 'home' | 'gym' | 'watch'
  let expandedHistoryIds = new Set();
  let pendingWatchSuggestions = [];
  let dismissedWatchIds = new Set();
  let syncStatus = null; // { running: bool, label: string, summary: string }

  // Active workout & Modals
  let activeSession = null;
  let modal = null;
  let lastRenderedModalType = null;
  let activeInfoText = null;

  const ICONS = {
    workout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" stroke-linecap="round"/></svg>`,
    plans: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/></svg>`,
    exercises: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h10" stroke-linecap="round"/></svg>`,
    progress: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 19V11M12 19V5M19 19v-7M3 19h18" stroke-linecap="round"/></svg>`,
    profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke-linecap="round"/></svg>`,
    google: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="flex-shrink:0;"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.08.72-2.46 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28a12 12 0 0 0 0 10.76l4-3.1Z"/><path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.94 1.19 15.23 0 12 0 7.31 0 3.25 2.69 1.28 6.62l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"/></svg>`
  };

  function getExercises() { return window.TYCVIC_EXERCISES || []; }
  function lang() { return state?.settings?.lang || 'sk'; }
  function t(key) { const l = lang(); return (I18N[l] && I18N[l][key]) || I18N.sk[key] || key; }
  function loc(obj) { if (!obj) return ''; return typeof obj === 'string' ? obj : (obj[lang()] || obj.sk || obj.en || ''); }
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function normalizeStr(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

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
    if (!activeInfoText) { el.innerHTML = ''; return; }
    el.innerHTML = `
      <div class="info-popover-backdrop" data-info-backdrop="1">
        <div class="info-popover-card">
          <div class="info-popover-icon">i</div>
          <div class="info-popover-text">${esc(activeInfoText)}</div>
          <button type="button" class="icon-circle" style="width:26px;height:26px;font-size:12px;" data-action="close-info" aria-label="${lang() === 'en' ? 'Close' : 'Zavrieť'}">✕</button>
        </div>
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

  // Scroll preservation across all scrollable elements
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
    if (!opts.skipWindow) window.scrollTo(snap.winX, snap.winY);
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

  function applyAppearance() {
    const mode = state?.settings?.themeMode || 'dark';
    const palette = state?.settings?.palette || 'teal';
    let resolved = mode;
    if (mode === 'auto') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-palette', palette);
    document.documentElement.setAttribute('lang', lang());
  }

  function forceReloginScreen() {
    if (activeSession) {
      saveActiveSessionDraft();
      clearSessionTimers();
      releaseWakeLock();
    }
    serverConfig.googleConnected = false;
    serverConfig.googleUser = null;
    modal = null;
    activeSession = null;
    screen = 'welcome';
    render();
    showToast(lang() === 'en' ? 'Your Google session expired — please sign in again.' : 'Prihlásenie cez Google vypršalo — prihlás sa prosím znova.');
  }

  async function pullFromDriveIfNewer(forceRender = true) {
    if (!serverConfig.googleConnected || STORE.getIsDemo() || !state) return false;
    try {
      const res = await fetch('/api/drive/sync');
      if (res.status === 401) { forceReloginScreen(); return false; }
      if (!res.ok) return false;
      const syncJson = await res.json();
      if (!syncJson.found || !syncJson.data) return false;
      const remote = STORE.mergeWithDefaults(syncJson.data);
      const activeEmail = (serverConfig.googleUser?.email || '').toLowerCase();
      if (remote.updatedAt && (!state.updatedAt || remote.updatedAt > state.updatedAt)) {
        const byKey = new Map();
        [...(state.workouts || []), ...(remote.workouts || [])].forEach((w) => {
          const k = w.externalId || w.id;
          byKey.set(k, w);
        });
        const bmMap = new Map();
        [...(state.bodyMeasurements || []), ...(remote.bodyMeasurements || [])].forEach((m) => bmMap.set(m.id, m));
        const cpMap = new Map();
        [...(state.customPlans || []), ...(remote.customPlans || [])].forEach((cp) => cpMap.set(cp.id, cp));
        state = STORE.mergeWithDefaults({
          ...remote,
          accountEmail: activeEmail || remote.accountEmail,
          workouts: Array.from(byKey.values()).sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt)),
          bodyMeasurements: Array.from(bmMap.values()),
          customPlans: Array.from(cpMap.values())
        });
        await STORE.save(state);
        refreshProposed();
        if (forceRender) render();
        return true;
      }
    } catch {}
    return false;
  }

  async function persist() {
    await STORE.save(state);
    if (serverConfig.googleConnected && !STORE.getIsDemo()) {
      try {
        const res = await fetch('/api/drive/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        });
        if (res.status === 401) {
          forceReloginScreen();
          return false;
        }
        return res.ok;
      } catch {
        return false;
      }
    }
    return true;
  }

  function refreshProposed(forcedFocus = null) {
    let env = state.settings.lastEnv || 'home';
    if (env === 'gym' && !state.profile.gymEnabled) env = 'home';
    const energy = state.settings.lastEnergy || 'normal';
    const effFocus = forcedFocus !== null ? forcedFocus : (state.profile.autonomy === 'hybrid' ? hybridFocus : null);
    currentProposed = BRAIN.generateWorkout(state, env, energy, planSeed, effFocus);
  }

  function ytSearchUrl(ex) {
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.name.en || loc(ex.name)} exercise form`)}`;
  }

  // Clean offline 2-joint vector demo box (NO bodybuilder photos!)
  function renderPhotoDemo(ex) {
    const cues = loc(ex.cues) || [];
    return `
      <div class="compact-demo-box">
        <div class="compact-demo-visual">${ANIMS.render(ex.animType)}</div>
        <div class="compact-demo-cues">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <strong class="small">${esc(t('cuesTitle'))}</strong>
            <a href="${ytSearchUrl(ex)}" target="_blank" rel="noopener noreferrer" class="soft small" style="text-decoration:none; font-size:12px;">${esc(t('youtubeLink'))}</a>
          </div>
          <ul>
            ${cues.slice(0, 3).map((c) => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  // ===================== WELCOME & INITIAL PROFILE =====================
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
          <img src="./icons/icon.svg" alt="TyCvič" class="welcome-logo" />
          <div class="card-kicker" style="justify-content:center;">TYVYMYSLI · TYCVIČ</div>
          <h1 class="hero-title" style="font-size:34px;">${esc(t('appName'))}</h1>
          <div class="title-with-info" style="margin:6px 0 24px;">
            <span class="muted">${esc(t('tagline'))}</span>
            ${infoBtn('welcomeInfo')}
          </div>

          <div style="display:flex; flex-direction:column; gap:10px; width:100%; max-width:320px;">
            <button class="btn btn-primary" data-action="google-login-click">${ICONS.google}<span>${esc(t('welcomeGoogle'))}</span></button>
            <button class="btn btn-secondary" data-action="open-profile-setup">${esc(t('welcomeFillProfile'))}</button>
            <button class="btn btn-ghost" data-action="enter-demo">${esc(t('welcomeDemo'))}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderProfileSections(embeddedInTab = false) {
    const p = state.profile;
    const adaptive = BRAIN.computeAdaptiveRhythm(state);
    // Bodyweight removed from home gear chips: picking nothing = bodyweight automatically!
    const homeGear = ['mat', 'dumbbells', 'bands', 'ab_wheel', 'kettlebell', 'fitball'];
    const customGear = Array.isArray(p.customHomeEquipment) ? p.customHomeEquipment : [];
    const gymGear = ['gym_machines', 'cables', 'dumbbells'];
    const cardioMachines = ['cardio_treadmill', 'cardio_stairs', 'cardio_rower', 'cardio_elliptical', 'cardio_bike'];
    const selectedCardio = Array.isArray(p.gymCardioMachines) ? p.gymCardioMachines : [];
    const durations = [30, 45, 50, 60];
    const goals = [2, 3, 4, 5, 6];

    return `
      <form id="profile-form">
        <div class="profile-section">
          <div class="grid-2" style="gap:10px; margin-bottom:10px;">
            <div class="field" style="margin-bottom:0;">
              <label for="pf-name">${esc(t('profileNameLabel'))}</label>
              <input id="pf-name" class="input" type="text" value="${esc(p.name)}" placeholder="${esc(t('profileNamePlaceholder'))}" />
            </div>
            <div class="field" style="margin-bottom:0;">
              <label for="pf-height-cm">${lang() === 'en' ? 'Height (cm, optional)' : 'Výška (cm, voliteľné)'}</label>
              <input id="pf-height-cm" class="input tabular" type="number" min="100" max="240" value="${p.heightCm || ''}" placeholder="165" />
            </div>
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

        ${renderBodyTrackingSection()}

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
          ${p.autonomy === 'custom' ? (() => {
            const sw = p.startingWeights || {};
            return `
              <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border);">
                <div style="font-weight:700; font-size:13.5px; margin-bottom:4px;">
                  🏋️ ${lang() === 'en' ? 'Starting weights (baseline for all 873 exercises)' : 'Východiskové váhy (od čoho sa odpichnúť)'}
                </div>
                <div class="soft small" style="margin-bottom:10px;">
                  ${lang() === 'en'
                    ? 'Set just 5 base weights (or pick a preset). TyCvič scales every new exercise automatically until you log your real weight.'
                    : 'Stačí nastaviť 5 základných váh (alebo kliknúť úroveň). Aplikácia podľa nich prepočíta štartovaciu váhu pre všetkých 873 cvikov, kým nezapíšeš svoju reálnu.'}
                </div>
                <div class="chips-wrap" style="margin-bottom:10px;">
                  <button type="button" class="chip" data-action="apply-weight-preset" data-preset="beginner">${lang() === 'en' ? 'Beginner' : 'Začiatočník'}</button>
                  <button type="button" class="chip" data-action="apply-weight-preset" data-preset="intermediate">${lang() === 'en' ? 'Intermediate' : 'Stredná'}</button>
                  <button type="button" class="chip" data-action="apply-weight-preset" data-preset="advanced">${lang() === 'en' ? 'Advanced' : 'Pokročilá'}</button>
                </div>
                <div class="grid-2" style="gap:8px;">
                  ${[
                    ['legs', lang() === 'en' ? 'Legs / Squat (kg)' : 'Nohy / Drep (kg)'],
                    ['glutes', lang() === 'en' ? 'Glutes / Deadlift (kg)' : 'Zadok / Mŕtvy ťah (kg)'],
                    ['back', lang() === 'en' ? 'Back / Rows (kg)' : 'Chrbát / Príťahy (kg)'],
                    ['chest', lang() === 'en' ? 'Chest / Press (kg)' : 'Hrudník / Tlaky (kg)'],
                    ['arms', lang() === 'en' ? 'Shoulders & Arms (kg)' : 'Ramená a paže (kg)']
                  ].map(([k, lbl]) => `
                    <div class="field" style="margin-bottom:0;">
                      <label style="font-size:12px;">${esc(lbl)}</label>
                      <input type="number" step="0.5" min="0" max="200" class="input tabular" data-sw-key="${k}" value="${sw[k] ?? ''}" placeholder="napr. ${k === 'legs' ? 10 : k === 'glutes' ? 14 : k === 'back' ? 8 : k === 'chest' ? 6 : 4}" />
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          })() : ''}
        </div>

        <div class="profile-section">
          <h3 style="margin-bottom:12px;">${esc(t('profileRhythmTitle'))}</h3>
          <div class="field">
            <label class="title-with-info">${esc(t('profileWeeklyGoal'))} ${infoBtn('profileWeeklyGoalInfo')}</label>
            <div class="chips-wrap">
              ${goals.map((g) => `
                <button type="button" class="chip ${!p.weeklyGoalAuto && Number(p.weeklyGoal) === g ? 'selected' : ''}" data-pf-goal="${g}">${g}×</button>
              `).join('')}
              <button type="button" class="chip ${p.weeklyGoalAuto ? 'selected' : ''}" data-pf-goal="auto">${esc(t('dontKnowAuto'))}</button>
            </div>
            ${p.weeklyGoalAuto ? `<div style="margin-top:8px;"><span class="badge badge-accent">${esc(adaptive.isColdStart ? t('autoStarterLabel') : t('autoPredictedLabel'))}: ${adaptive.predictedWeeklyGoal}× / ${lang() === 'en' ? 'wk' : 'týž.'}</span></div>` : ''}
          </div>
          <div class="field" style="margin-bottom:0;">
            <label class="title-with-info">${esc(t('profileDuration'))} ${infoBtn('profileDurationInfo')}</label>
            <div class="chips-wrap">
              ${durations.map((d) => `
                <button type="button" class="chip ${!p.durationAuto && Number(p.targetDuration) === d ? 'selected' : ''}" data-pf-dur="${d}">${d} ${esc(t('profileDurationUnit'))}</button>
              `).join('')}
              <button type="button" class="chip ${p.durationAuto ? 'selected' : ''}" data-pf-dur="auto">${esc(t('dontKnowAuto'))}</button>
            </div>
            ${p.durationAuto ? `
              <div style="margin-top:8px;"><span class="badge badge-accent">${esc(adaptive.isColdStart ? t('autoStarterLabel') : t('autoPredictedLabel'))}: ~${adaptive.predictedDuration} ${esc(t('profileDurationUnit'))}</span></div>
            ` : `
              <div class="custom-inline-row">
                <span class="small muted">${esc(t('profileDurationCustom'))}</span>
                <input id="pf-custom-dur" class="input-compact tabular" type="number" min="15" max="150" step="1" value="${esc(p.targetDuration || 50)}" style="width:80px; text-align:center;" />
                <span class="small muted">${esc(t('profileDurationUnit'))}</span>
              </div>
            `}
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
              <input id="pf-dbmax" class="input-compact tabular" type="number" min="1" max="40" step="1" value="${esc(p.homeDumbbellMax || 12)}" style="width:74px; text-align:center;" />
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
              <div class="chips-wrap" style="margin-bottom:12px;">
                ${gymGear.map((eq) => `
                  <button type="button" class="chip ${(p.gymEquipment || []).includes(eq) ? 'selected' : ''}" data-pf-gym-eq="${eq}">${esc(t('eq_' + eq))}</button>
                `).join('')}
              </div>
              <div style="border-top:1px solid var(--border); padding-top:10px;">
                <div class="small muted" style="font-weight:600; margin-bottom:8px;">${esc(t('profileGymCardio'))}</div>
                <div class="chips-wrap">
                  ${cardioMachines.map((cm) => `
                    <button type="button" class="chip ${selectedCardio.includes(cm) ? 'selected' : ''}" data-pf-cardio-eq="${cm}">${esc(t('eq_' + cm))}</button>
                  `).join('')}
                </div>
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

        <div class="btn-row" style="margin-top:14px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">${esc(embeddedInTab ? t('profileSaveChanges') : t('profileSaveStart'))}</button>
        </div>
      </form>
    `;
  }

  function renderProfileOnboardingPage() {
    return `
      <div class="profile-page">
        <div class="top-bar">
          <button class="pill-btn" data-action="back-welcome">← ${esc(t('appName'))}</button>
          <div class="top-actions">
            <button class="pill-btn ${lang() === 'sk' ? 'active' : ''}" data-action="set-lang" data-val="sk">SK</button>
            <button class="pill-btn ${lang() === 'en' ? 'active' : ''}" data-action="set-lang" data-val="en">EN</button>
          </div>
        </div>
        <div class="title-with-info" style="margin-bottom:14px;">
          <h1 class="hero-title">${esc(t('profileTitle'))}</h1>
          ${infoBtn('profileInfo')}
        </div>
        ${renderProfileSections(false)}
      </div>
    `;
  }

  // ===================== MAIN APP SHELL (5 UNIFIED TABS, ZERO DUPLICATE SETTINGS!) =====================
  function renderAppShell() {
    let tabHtml = '';
    if (activeTab === 'workout') tabHtml = renderWorkoutTab();
    else if (activeTab === 'plans') tabHtml = renderPlansTab();
    else if (activeTab === 'exercises') tabHtml = renderExercisesTab();
    else if (activeTab === 'progress') tabHtml = renderProgressTab();
    else if (activeTab === 'profile') tabHtml = renderProfileTab();

    const tabs = [
      ['workout', t('navWorkout')],
      ['plans', t('navPlans')],
      ['exercises', t('navExercises')],
      ['progress', t('navProgress')],
      ['profile', t('navProfile')]
    ];

    return `
      <div class="app-shell">
        <aside class="side-rail" aria-label="${lang() === 'en' ? 'Main navigation' : 'Hlavná navigácia'}">
          <div class="rail-logo" title="TyCvič"><img src="./icons/icon.svg" alt="TyCvič" /></div>
          <nav class="rail-nav">
            ${tabs.map(([id, lbl]) => `
              <button class="rail-btn ${activeTab === id ? 'active' : ''}" data-tab="${id}" title="${esc(lbl)}">
                ${ICONS[id]}
                <span>${esc(lbl)}</span>
              </button>
            `).join('')}
          </nav>
          <button class="rail-btn" data-action="toggle-lang" title="${lang() === 'sk' ? 'Prepnúť do angličtiny' : 'Switch to Slovak'}" style="margin-top:auto;">
            <span style="font-size:15px;">🌐</span>
            <span>${lang() === 'sk' ? 'EN' : 'SK'}</span>
          </button>
        </aside>

        <main class="main-wrap">
          <header class="top-bar">
            <div class="top-brand-mobile">
              <img src="./icons/icon.svg" alt="TyCvič" />
              <span>TyCvič</span>
            </div>
            <div class="top-actions">
              <button class="pill-btn" data-action="toggle-lang" title="${lang() === 'sk' ? 'Prepnúť do angličtiny' : 'Switch to Slovak'}">🌐 ${lang() === 'sk' ? 'EN' : 'SK'}</button>
            </div>
          </header>

          ${STORE.getIsDemo() ? `
            <div class="demo-banner">
              <span>${esc(t('demoBanner'))}</span>
              <button data-action="exit-demo">${esc(t('demoSwitchToMine'))}</button>
            </div>
          ` : ''}

          ${renderWatchSuggestionBanner()}

          ${tabHtml}
        </main>

        <nav class="bottom-nav" aria-label="${lang() === 'en' ? 'Bottom navigation' : 'Spodná navigácia'}">
          ${tabs.map(([id, lbl]) => `
            <button class="bnav-btn ${activeTab === id ? 'active' : ''}" data-tab="${id}">
              ${ICONS[id]}
              <span>${esc(lbl)}</span>
            </button>
          `).join('')}
        </nav>
      </div>
    `;
  }

  // ===================== TAB 1: WORKOUT + ANATOMICAL BODY MAP =====================
  function renderWorkoutTab() {
    if (!currentProposed) refreshProposed();
    const env = currentProposed.env;
    const energy = currentProposed.energy;
    const adaptive = BRAIN.computeAdaptiveRhythm(state);
    const weekly = BRAIN.computeWeeklyStats(state.workouts, adaptive.weeklyGoal);
    const freshness = BRAIN.computeMuscleFreshness(state.workouts);
    const todayIdx = (new Date().getDay() + 6) % 7;
    const weekdays = I18N[lang()].weekdaysShort;
    const name = state.profile.name ? `, ${state.profile.name}` : '';

    return `
      <div style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <h1 class="hero-title">${esc(t('greetingBack'))}${esc(name)}</h1>
        ${serverConfig.googleConnected && serverConfig.googleUser?.email ? `
          <span class="badge tabular" style="font-size:12px;" title="${esc(serverConfig.googleUser.email)}">
            ${serverConfig.googleUser.picture ? `<img src="${esc(serverConfig.googleUser.picture)}" alt="" style="width:16px;height:16px;border-radius:50%;object-fit:cover;" />` : '👤'}
            <span>${esc(serverConfig.googleUser.email)}</span>
          </span>
        ` : ''}
      </div>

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

      ${state.profile.autonomy === 'custom' ? (() => {
        const dayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        const todayKey = dayKeys[todayIdx];
        const scheduledId = (state.weeklySchedule || {})[todayKey];
        const scheduledPlan = scheduledId ? (state.customPlans || []).find((cp) => cp.id === scheduledId) : null;
        const plans = state.customPlans || [];
        return `
          <section class="card card-hero">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
              <div>
                <div class="card-kicker" style="margin:0;">✦ ${lang() === 'en' ? 'CUSTOM MODE' : 'VLASTNÝ REŽIM'}</div>
                <h2 style="font-size:21px; margin-top:4px;">${scheduledPlan ? esc(scheduledPlan.name) : (plans.length ? (lang() === 'en' ? 'Choose today’s routine' : 'Vyber dnešný plán') : (lang() === 'en' ? 'Create your first custom plan' : 'Vytvor si svoj prvý plán'))}</h2>
              </div>
              <div class="btn-row">
                <button class="btn btn-secondary btn-sm" data-tab="plans">📅 ${lang() === 'en' ? 'Schedule' : 'Rozvrh'}</button>
                <button class="btn btn-primary btn-sm" data-action="open-custom-plan">${esc(t('plansCreateBtn'))}</button>
              </div>
            </div>
            ${plans.length === 0 ? `
              <p class="muted small" style="margin:0 0 14px;">${lang() === 'en' ? 'In Custom Mode you build and schedule your own workouts. Tap below to create your first routine.' : 'Vo Vlastnom režime si skladáš a plánuješ tréningy sama. Klikni nižšie a vyskladaj si prvú zostavu.'}</p>
              <button class="btn btn-primary" data-action="open-custom-plan">${esc(t('plansCreateBtn'))}</button>
            ` : `
              ${scheduledPlan ? `
                <div style="margin-bottom:14px;">
                  <span class="badge badge-accent" style="margin-bottom:10px;">📅 ${lang() === 'en' ? 'Scheduled for today' : 'Naplánované na dnes'} (${esc(weekdays[todayIdx])}) · ${(scheduledPlan.exerciseIds || []).length} ${esc(t('exercisesCount'))}</span>
                  <div class="btn-row">
                    <button class="btn btn-primary" data-action="launch-custom-plan" data-id="${esc(scheduledPlan.id)}">${esc(t('btnStartWorkout'))}</button>
                  </div>
                </div>
              ` : ''}
              <div class="grid-2" style="gap:10px;">
                ${plans.map((cp) => `
                  <div class="ex-list-item" style="background:var(--bg-soft); padding:12px 14px; margin:0;">
                    <div class="ex-list-head" style="align-items:center;">
                      <div>
                        <div class="ex-name">${esc(cp.name)}</div>
                        <div class="ex-meta">${(cp.exerciseIds || []).length} ${esc(t('exercisesCount'))}</div>
                      </div>
                      <button class="btn btn-primary btn-sm" data-action="launch-custom-plan" data-id="${esc(cp.id)}">${esc(t('btnStartWorkout'))}</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </section>
        `;
      })() : `
        <section class="card card-hero">
          <div class="title-with-info" style="margin-bottom:6px;">
            <div class="card-kicker" style="margin:0;">✦ ${esc(t('todayProposed'))}</div>
            ${infoBtn('todayInfo')}
          </div>
          ${state.profile.autonomy === 'hybrid' ? `
            <div class="chips-wrap" style="margin:8px 0 12px;">
              ${[
                ['', lang() === 'en' ? 'Auto' : 'Auto'],
                ['full_burn', lang() === 'en' ? 'Full Body' : 'Celé telo'],
                ['lower_burn', lang() === 'en' ? 'Glutes & Legs' : 'Zadok & nohy'],
                ['upper_core', lang() === 'en' ? 'Upper & Core' : 'Vrch & stred'],
                ...(env === 'home' ? [['pilates_strength', 'Pilates']] : []),
                ['cardio_burn', lang() === 'en' ? 'Burn' : 'Spaľovanie']
              ].map(([fk, flbl]) => `
                <button type="button" class="chip ${(hybridFocus || '') === fk ? 'selected' : ''}" data-action="set-hybrid-focus" data-focus="${fk}">${esc(flbl)}</button>
              `).join('')}
            </div>
          ` : ''}
          <h2 style="font-size:22px; margin-bottom:12px;">${esc(loc(currentProposed.title))}</h2>

          <div class="chips-wrap" style="margin-bottom:16px;">
            <span class="badge tabular">⏱ ~${currentProposed.estDurationMin} ${esc(t('profileDurationUnit'))}</span>
            <span class="badge tabular">🔥 ~${currentProposed.estCalories} ${esc(t('estCalories'))}</span>
            <span class="badge tabular">${currentProposed.items.length} ${esc(t('exercisesCount'))}</span>
          </div>

          <div class="btn-row">
            <button class="btn btn-primary" data-action="start-proposed">${esc(t('btnStartWorkout'))}</button>
            <button class="btn btn-secondary" data-action="preview-proposed">${esc(t('btnPreview'))}</button>
            <button class="btn btn-ghost btn-sm" data-action="regen-proposed">↻ ${esc(t('btnRegenerate'))}</button>
            <button class="btn btn-ghost btn-sm" data-action="open-log-other">${esc(t('btnLogOther'))}</button>
          </div>
        </section>
      `}

      <div class="grid-2">
        <section class="card" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3 style="font-size:16.5px;">${esc(t('thisWeek'))}</h3>
            <span class="badge badge-accent tabular">${weekly.thisWeekCount}/${weekly.weeklyGoal}</span>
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
            <span class="display tabular" style="font-size:34px; font-weight:800; color:var(--accent-strong);">${weekly.streakWeeks}</span>
            <span class="muted">${esc(t('weeksInRow'))}</span>
          </div>
        </section>
      </div>

      <!-- Anatomical Muscle Body Map (Female / Male / Neutral per profile!) -->
      <section class="card">
        <div class="title-with-info">
          <h3 style="font-size:17px;">${esc(t('muscleFreshness'))}</h3>
          ${infoBtn('muscleFreshnessInfo')}
        </div>
        <div class="bodymap-layout">
          ${BODYMAP.render(freshness, state.profile.gender || 'neutral', lang())}
          <div>
            <div class="bm-legend">
              <span><span class="bm-dot" style="background:var(--fresh);"></span>${esc(t('fresh'))}</span>
              <span><span class="bm-dot" style="background:var(--recovering);"></span>${esc(t('recovering'))}</span>
              <span><span class="bm-dot" style="background:var(--tired);"></span>${esc(t('tired'))}</span>
            </div>
            <div class="muscle-grid">
              ${BRAIN.ALL_MUSCLES.map((m) => {
                const pct = freshness[m];
                const cls = pct >= 75 ? '' : pct >= 45 ? 'recovering' : 'tired';
                return `
                  <div class="muscle-item">
                    <div class="muscle-top">
                      <span>${esc(t('m_' + m))}</span>
                      <span class="soft tabular">${pct}%</span>
                    </div>
                    <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // ===================== TAB 2: PLANS =====================
  function renderPlansTab() {
    const adaptive = BRAIN.computeAdaptiveRhythm(state);
    const curated = [
      { focus: 'lower_burn', env: state.profile.gymEnabled ? 'gym' : 'home', tag: state.profile.gymEnabled ? t('envGym') : t('envHome'), title: { sk: 'Zadok, nohy a dynamika', en: 'Glutes, Legs & Burn' } },
      { focus: 'pilates_strength', env: 'home', tag: t('envHome'), title: { sk: 'Pilates a stred tela doma', en: 'Home Pilates & Core' } },
      { focus: 'upper_core', env: state.profile.gymEnabled ? 'gym' : 'home', tag: state.profile.gymEnabled ? t('envGym') : t('envHome'), title: { sk: 'Chrbát, paže a stred tela', en: 'Back, Arms & Core' } },
      { focus: 'full_burn', env: 'home', tag: t('envHome'), title: { sk: 'Celé telo doma', en: 'Full Body Home' } }
    ];

    return `
      <div style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <div class="title-with-info">
          <h1 class="hero-title">${esc(t('plansTitle'))}</h1>
          ${infoBtn('plansInfo')}
        </div>
        <button class="btn btn-primary btn-sm" data-action="open-custom-plan">${esc(t('plansCreateBtn'))}</button>
      </div>

      ${(state.customPlans || []).length > 0 ? (() => {
        const dayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        const dayNames = I18N[lang()].weekdaysShort;
        const sched = state.weeklySchedule || {};
        return `
          <section class="card" style="margin-bottom:14px;">
            <h3 style="font-size:16.5px; margin-bottom:10px;">📅 ${lang() === 'en' ? 'Weekly Schedule (assign a plan to each day)' : 'Týždenný rozvrh (priraď plán k dňom)'}</h3>
            <div class="grid-2" style="gap:8px;">
              ${dayKeys.map((dk, idx) => `
                <div style="display:flex; align-items:center; gap:8px; background:var(--bg-soft); padding:8px 10px; border-radius:11px; border:1px solid var(--border);">
                  <strong style="min-width:28px; font-size:13px;">${esc(dayNames[idx])}</strong>
                  <select class="input" data-schedule-day="${dk}" style="padding:6px 8px; font-size:13px;">
                    <option value="">${lang() === 'en' ? 'Rest / Free' : 'Voľno / Regenerácia'}</option>
                    ${(state.customPlans || []).map((cp) => `<option value="${esc(cp.id)}" ${sched[dk] === cp.id ? 'selected' : ''}>${esc(cp.name)}</option>`).join('')}
                  </select>
                </div>
              `).join('')}
            </div>
          </section>
        `;
      })() : ''}

      <h3 style="font-size:15px; margin:12px 0 10px;" class="muted">${esc(t('plansReadyTitle'))}</h3>
      <div class="grid-2">
        ${curated.map((c) => `
          <div class="card" style="margin-bottom:0;">
            <span class="badge badge-accent" style="margin-bottom:8px;">${esc(c.tag)} · ~${adaptive.targetDuration} ${esc(t('profileDurationUnit'))}</span>
            <h3 style="font-size:17.5px; margin-bottom:14px;">${esc(loc(c.title))}</h3>
            <div class="btn-row">
              <button class="btn btn-primary btn-sm" data-action="launch-curated" data-focus="${c.focus}" data-env="${c.env}">${esc(t('plansStart'))}</button>
              <button class="btn btn-secondary btn-sm" data-action="preview-curated" data-focus="${c.focus}" data-env="${c.env}">${esc(t('plansPreview'))}</button>
            </div>
          </div>
        `).join('')}
      </div>

      <h3 style="font-size:15px; margin:20px 0 10px;" class="muted">${esc(t('plansCustomTitle'))}</h3>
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
              <h3 style="font-size:17.5px; margin-bottom:12px;">${esc(cp.name)}</h3>
              <button class="btn btn-primary btn-sm" data-action="start-custom-plan" data-id="${esc(cp.id)}">${esc(t('plansStart'))}</button>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  // ===================== TAB 3: FULL 873-EXERCISE DATABASE (APP-STYLE FILTERS, UNIFIED ROW CLICK) =====================
  function renderExercisesTab() {
    const q = normalizeStr(libSearch);
    const favSet = new Set(state.favorites || []);
    const hidSet = new Set(state.hidden || []);
    const allEx = getExercises();

    const filtered = allEx.filter((ex) => {
      if (libFilter === 'home' && ex.env === 'gym') return false;
      if (libFilter === 'gym' && ex.env === 'home') return false;
      if (libFilter === 'favorites' && !favSet.has(ex.id)) return false;
      if (libFilter === 'hidden' && !hidSet.has(ex.id)) return false;
      if (libFilter !== 'hidden' && hidSet.has(ex.id)) return false;
      if (libMuscle !== 'all' && !(ex.muscles || []).includes(libMuscle)) return false;
      if (libEq !== 'all' && !(ex.equipment || []).includes(libEq)) return false;
      if (q) {
        const hay = normalizeStr(`${ex.name.sk} ${ex.name.en} ${(ex.equipment || []).join(' ')} ${(ex.muscles || []).map((m) => t('m_' + m)).join(' ')} ${ex.style}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const shown = filtered.slice(0, libVisibleCount);
    const activeExtraFilters = (libMuscle !== 'all' ? 1 : 0) + (libEq !== 'all' ? 1 : 0);
    const eqFilters = ['dumbbells', 'gym_machines', 'cables', 'bodyweight', 'bands', 'ab_wheel', 'kettlebell', 'cardio_treadmill', 'cardio_stairs', 'cardio_rower', 'cardio_elliptical', 'cardio_bike'];

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; gap:10px;">
        <div class="title-with-info">
          <h1 class="hero-title">${esc(t('exercisesTitle'))}</h1>
          <span class="badge tabular">${filtered.length}</span>
          ${infoBtn('exercisesInfo')}
        </div>
      </div>

      <div class="card" style="padding:14px;">
        <input id="lib-search-input" class="input" type="search" value="${esc(libSearch)}" placeholder="${esc(t('searchPlaceholder'))}" style="margin-bottom:10px;" />
        <!-- Single clean app-style pill bar + Filter toggle button (NO native <select>, NO duplicate Všetko!) -->
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div class="chips-wrap">
            ${[
              ['all', t('filterAll')],
              ['home', t('envHome')],
              ['gym', t('envGym')],
              ['favorites', `★ ${favSet.size}`],
              ['hidden', `✕ ${hidSet.size}`]
            ].map(([k, lbl]) => `
              <button class="chip ${libFilter === k ? 'selected' : ''}" data-lib-filter="${k}">${esc(lbl)}</button>
            `).join('')}
          </div>
          <button class="pill-btn ${libFilterDrawerOpen || activeExtraFilters > 0 ? 'active' : ''}" data-action="toggle-lib-drawer">
            ⚙ ${esc(t('filterBtn'))}${activeExtraFilters > 0 ? ` (${activeExtraFilters})` : ''}
          </button>
        </div>

        ${libFilterDrawerOpen ? `
          <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border);">
            <div class="soft small" style="margin-bottom:6px; font-weight:600;">${esc(t('filterAllMuscles'))}</div>
            <div class="chips-wrap" style="margin-bottom:10px;">
              <button class="chip ${libMuscle === 'all' ? 'selected' : ''}" data-lib-muscle="all">${esc(t('filterAllMuscles'))}</button>
              ${BRAIN.ALL_MUSCLES.map((m) => `
                <button class="chip ${libMuscle === m ? 'selected' : ''}" data-lib-muscle="${m}">${esc(t('m_' + m))}</button>
              `).join('')}
            </div>
            <div class="soft small" style="margin-bottom:6px; font-weight:600;">${esc(t('filterAllEq'))}</div>
            <div class="chips-wrap">
              <button class="chip ${libEq === 'all' ? 'selected' : ''}" data-lib-eq="all">${esc(t('filterAllEq'))}</button>
              ${eqFilters.map((eq) => `
                <button class="chip ${libEq === eq ? 'selected' : ''}" data-lib-eq="${eq}">${esc(t('eq_' + eq))}</button>
              `).join('')}
            </div>
          </div>
        ` : (activeExtraFilters > 0 ? `
          <div class="chips-wrap" style="margin-top:8px;">
            ${libMuscle !== 'all' ? `<button class="chip selected" data-lib-muscle="all">${esc(t('m_' + libMuscle))} ✕</button>` : ''}
            ${libEq !== 'all' ? `<button class="chip selected" data-lib-eq="all">${esc(t('eq_' + libEq))} ✕</button>` : ''}
          </div>
        ` : '')}
      </div>

      <div>
        ${shown.map((ex) => {
          const isFav = favSet.has(ex.id);
          const isHid = hidSet.has(ex.id);
          return `
            <div class="ex-list-item">
              <div class="ex-list-head">
                <div style="cursor:pointer; flex:1; min-width:0;" data-action="open-ex-detail" data-id="${esc(ex.id)}">
                  <div class="ex-name" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(loc(ex.name))}</div>
                  <div class="ex-meta">
                    ${(ex.muscles || []).map((m) => esc(t('m_' + m))).join(', ')} · ${(ex.equipment || []).map((eq) => esc(t('eq_' + eq))).join(', ')}
                  </div>
                </div>
                <div style="display:flex; gap:6px; flex-shrink:0;">
                  <button class="icon-circle ${isFav ? 'active' : ''}" data-action="toggle-fav" data-id="${esc(ex.id)}" title="${esc(t('markFavorite'))}">★</button>
                  <button class="icon-circle ${isHid ? 'active' : ''}" data-action="toggle-hide" data-id="${esc(ex.id)}" title="${esc(isHid ? t('unhideExercise') : t('hideExercise'))}">${isHid ? '↺' : '✕'}</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}

        ${filtered.length > shown.length ? `
          <div style="text-align:center; margin-top:12px;">
            <button class="btn btn-secondary btn-sm" data-action="lib-load-more">
              ${esc(t('loadMoreBtn'))} (${shown.length} / ${filtered.length})
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ===================== TAB 4: PROGRESS (PERIOD-AWARE STATISTICS + FULL WORKOUT HISTORY) =====================
  function getWeekBounds(refDate) {
    const start = new Date(refDate);
    const day = (start.getDay() + 6) % 7;
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - day);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  function toLocalDateKey(d) {
    const dt = d instanceof Date ? d : new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function formatDuration(mins) {
    const total = Math.max(0, Math.round(Number(mins) || 0));
    if (total < 60) return `${total} min`;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }

  function formatPace(paceMin) {
    if (!paceMin || !Number.isFinite(paceMin)) return '';
    const mins = Math.floor(paceMin);
    const secs = Math.round((paceMin - mins) * 60);
    return `${mins}:${String(secs).padStart(2, '0')} /km`;
  }

  function computeWorkoutVolume(w) {
    let vol = 0;
    (w.exercises || []).forEach((it) => {
      (it.sets || []).forEach((s) => {
        if (s.weight && s.reps) vol += Number(s.weight) * Number(s.reps);
      });
    });
    return Math.round(vol);
  }

  function getZoneLabels() {
    return lang() === 'en'
      ? ['Z1 Warm-up', 'Z2 Fat Burn', 'Z3 Aerobic', 'Z4 Threshold', 'Z5 Peak']
      : ['Z1 Rozcvička', 'Z2 Spaľovanie', 'Z3 Aeróbna', 'Z4 Intenzívna', 'Z5 Maximum'];
  }

  function renderHrZonesBlock(zones, compact = false) {
    if (!Array.isArray(zones) || !zones.some((z) => z.pct > 0)) return '';
    const labels = getZoneLabels();
    const stacked = `
      <div class="hr-zone-bar" title="${lang() === 'en' ? 'Heart rate zones Z1–Z5' : 'Tepové zóny Z1–Z5'}">
        ${zones.filter((z) => z.pct > 0).map((z) => `<div class="hr-zone-seg hz-${z.zone}" style="width:${z.pct}%"></div>`).join('')}
      </div>
    `;
    if (compact) return stacked;
    return `
      ${stacked}
      <div class="hr-zone-rows">
        ${zones.map((z, i) => `
          <div class="hr-zone-row">
            <div class="hr-zone-lbl"><span class="hr-zone-dot hz-${z.zone}"></span>${esc(labels[i])}</div>
            <div class="hr-zone-track"><div class="hr-zone-fill hz-${z.zone}" style="width:${z.pct}%"></div></div>
            <div class="hr-zone-val">${z.min} min · ${z.pct}%</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderHrSparklineSvg(samples, minHr, avgHr, maxHr, startedAt, durationMin) {
    if (!Array.isArray(samples) || samples.length < 3) return '';
    const W = 680; const H = 156; const padL = 38; const padR = 14; const padT = 12; const padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const refMax = Math.max(188, maxHr || 0);
    const yMin = Math.max(40, Math.floor((Math.min(...samples) - 8) / 10) * 10);
    const yMax = Math.ceil((Math.max(...samples, avgHr || 0) + 8) / 10) * 10;
    const span = Math.max(30, yMax - yMin);
    const zoneColor = (bpm) => {
      const r = bpm / refMax;
      if (r < 0.60) return '#60a5fa';
      if (r < 0.70) return '#22d3ee';
      if (r < 0.80) return '#10e59b';
      if (r < 0.90) return '#f59e0b';
      return '#f43f5e';
    };
    const pts = samples.map((v, i) => {
      const x = padL + (i / (samples.length - 1)) * plotW;
      const y = padT + plotH - ((v - yMin) / span) * plotH;
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, v };
    });
    const yTicks = [yMin, Math.round(yMin + span * 0.33), Math.round(yMin + span * 0.66), yMax];
    const avgY = avgHr ? Math.round((padT + plotH - ((avgHr - yMin) / span) * plotH) * 10) / 10 : null;
    const areaPath = `M${pts[0].x},${pts[0].y} ` + pts.slice(1).map((p) => `L${p.x},${p.y}`).join(' ') + ` L${pts[pts.length - 1].x},${padT + plotH} L${pts[0].x},${padT + plotH} Z`;
    const gradId = 'hrg_' + Math.random().toString(36).slice(2, 7);
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const midHr = (pts[i - 1].v + pts[i].v) / 2;
      segs.push(`<line x1="${pts[i - 1].x}" y1="${pts[i - 1].y}" x2="${pts[i].x}" y2="${pts[i].y}" stroke="${zoneColor(midHr)}" stroke-width="2.6" stroke-linecap="round" />`);
    }
    let startLbl = '0:00'; let midLbl = ''; let endLbl = durationMin ? `${Math.floor(durationMin / 60)}:${String(durationMin % 60).padStart(2, '0')}` : '';
    if (startedAt && durationMin) {
      const st = new Date(startedAt);
      const en = new Date(st.getTime() + durationMin * 60000);
      const md = new Date(st.getTime() + (durationMin / 2) * 60000);
      const f = (dt) => `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
      startLbl = f(st); midLbl = f(md); endLbl = f(en);
    }
    return `
      <div class="trend-chart-wrap" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; font-size:12px;" class="muted tabular">
          <strong style="color:var(--text);">❤ ${lang() === 'en' ? 'Heart rate curve' : 'Priebeh tepu'}</strong>
          <span>${minHr ? `min ${minHr} · ` : ''}${avgHr ? `Ø ${avgHr} · ` : ''}${maxHr ? `max ${maxHr} bpm` : ''}</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; max-height:185px; display:block;">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.28" />
              <stop offset="55%" stop-color="#22d3ee" stop-opacity="0.14" />
              <stop offset="100%" stop-color="#60a5fa" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          ${yTicks.map((tv) => {
            const ty = Math.round((padT + plotH - ((tv - yMin) / span) * plotH) * 10) / 10;
            return `<line x1="${padL}" y1="${ty}" x2="${W - padR}" y2="${ty}" stroke="var(--border)" stroke-width="1" />
                    <text x="${padL - 6}" y="${ty + 3.5}" text-anchor="end" fill="var(--text-soft)" font-size="11">${tv}</text>`;
          }).join('')}
          <path d="${areaPath}" fill="url(#${gradId})" />
          ${avgY ? `<line x1="${padL}" y1="${avgY}" x2="${W - padR}" y2="${avgY}" stroke="rgba(248,250,252,0.55)" stroke-width="1.3" stroke-dasharray="5 4" />` : ''}
          ${segs.join('')}
          <text x="${padL}" y="${H - 5}" fill="var(--text-soft)" font-size="11">${esc(startLbl)}</text>
          ${midLbl ? `<text x="${padL + plotW / 2}" y="${H - 5}" text-anchor="middle" fill="var(--text-soft)" font-size="11">${esc(midLbl)}</text>` : ''}
          ${endLbl ? `<text x="${W - padR}" y="${H - 5}" text-anchor="end" fill="var(--text-soft)" font-size="11">${esc(endLbl)}</text>` : ''}
        </svg>
      </div>
    `;
  }

  function renderTrendChartSvg(inPeriod) {
    const sorted = [...inPeriod].sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt)).slice(-12);
    if (sorted.length < 3) return '';
    const W = 680; const H = 156; const padL = 40; const padR = 16; const padT = 16; const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const mins = sorted.map((w) => Number(w.durationMin) || 0);
    const maxM = Math.max(45, Math.ceil(Math.max(...mins) / 10) * 10);
    const yTicks = [0, Math.round(maxM / 2), maxM];
    const pts = sorted.map((w, i) => {
      const x = padL + (i / (sorted.length - 1)) * plotW;
      const y = padT + plotH - ((Number(w.durationMin) || 0) / maxM) * plotH;
      const d = new Date(w.startedAt);
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w, lbl: `${d.getDate()}.${d.getMonth() + 1}.` };
    });
    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0] ?? p.x},${p[1] ?? p.y}`).join(' ');
    const areaPath = `${linePath} L${pts[pts.length - 1].x},${padT + plotH} L${pts[0].x},${padT + plotH} Z`;
    return `
      <section class="card">
        <div class="cal-header">
          <h3 style="font-size:17px;">${lang() === 'en' ? 'Workout Duration Trend (min)' : 'Vývoj dĺžky tréningov (min)'}</h3>
          <span class="soft small">${lang() === 'en' ? `Last ${sorted.length} sessions` : `Posledných ${sorted.length} tréningov`}</span>
        </div>
        <div class="trend-chart-wrap">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; max-height:175px; display:block;">
            <defs>
              <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.34" />
                <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02" />
              </linearGradient>
            </defs>
            ${yTicks.map((tv) => {
              const ty = Math.round((padT + plotH - (tv / maxM) * plotH) * 10) / 10;
              return `<line x1="${padL}" y1="${ty}" x2="${W - padR}" y2="${ty}" stroke="var(--border)" stroke-width="1" />
                      <text x="${padL - 6}" y="${ty + 3.5}" text-anchor="end" fill="var(--text-soft)" font-size="11">${tv} min</text>`;
            }).join('')}
            <path d="${areaPath}" fill="url(#trendGrad)" />
            <path d="${linePath}" fill="none" stroke="var(--accent-strong)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            ${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="var(--accent-strong)"><title>${esc(loc(p.w.title))}: ${p.w.durationMin} min</title></circle>`).join('')}
            <text x="${padL}" y="${H - 6}" fill="var(--text-soft)" font-size="11">${esc(pts[0].lbl)}</text>
            <text x="${padL + plotW / 2}" y="${H - 6}" text-anchor="middle" fill="var(--text-soft)" font-size="11">${esc(pts[Math.floor(pts.length / 2)].lbl)}</text>
            <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="var(--text-soft)" font-size="11">${esc(pts[pts.length - 1].lbl)}</text>
          </svg>
        </div>
      </section>
    `;
  }

  function renderWatchSuggestionBanner() {
    if (!pendingWatchSuggestions.length) return '';
    const item = pendingWatchSuggestions[0];
    const isPair = Boolean(item._matchedWorkout);
    const meta = [
      `${item.durationMin} min`,
      item.calories ? `${item.calories} kcal` : '',
      item.avgHr ? `❤ ${item.avgHr} bpm` : '',
      item.distanceKm ? `${item.distanceKm} km` : ''
    ].filter(Boolean).join(' · ');
    const srcLabel = item.watchSource || (item.source === 'google_health' ? 'Google Health' : (item.source === 'fitbit' ? 'Fitbit' : 'Strava'));
    return `
      <div class="watch-suggest-banner">
        <div>
          <div style="font-weight:700; font-size:13.5px;">
            ⌚ ${isPair
              ? (lang() === 'en' ? `Matching watch workout found (${esc(srcLabel)})` : `Našla sa zhodná aktivita z hodiniek (${esc(srcLabel)})`)
              : (lang() === 'en' ? `New watch activity detected (${esc(srcLabel)})` : `Nová aktivita z hodiniek (${esc(srcLabel)})`)}
          </div>
          <div class="small muted tabular" style="margin-top:2px;">
            <strong>${esc(item.title)}</strong> · ${esc(meta)}
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-action="accept-watch-suggestion" data-ext-id="${esc(item.externalId)}">
            ${isPair ? (lang() === 'en' ? 'Pair & merge' : 'Spárovať s tréningom') : (lang() === 'en' ? 'Add to history' : 'Pridať do histórie')}
          </button>
          <button class="icon-circle" style="width:30px;height:30px;font-size:12px;" data-action="dismiss-watch-suggestion" data-ext-id="${esc(item.externalId)}" title="${lang() === 'en' ? 'Dismiss' : 'Zavrieť'}">✕</button>
        </div>
      </div>
    `;
  }

  async function enrichStravaActivity(a) {
    if (!a || !a.stravaId) return a;
    try {
      const dRes = await fetch(`/api/strava/activity-details?id=${encodeURIComponent(a.stravaId)}`);
      if (dRes.ok) {
        const det = await dRes.json();
        return {
          ...a,
          calories: det.calories || a.calories,
          avgHr: det.avgHr || a.avgHr,
          maxHr: det.maxHr || a.maxHr,
          minHr: det.minHr || null,
          hrSamples: det.hrSamples && det.hrSamples.length ? det.hrSamples : null,
          watchSource: det.deviceName || a.watchSource || 'Strava'
        };
      }
    } catch {}
    return a;
  }

  async function checkStravaSuggestions() {
    if (STORE.getIsDemo()) return;
    const sources = [];
    if (serverConfig.googleHealthConnected) sources.push('/api/google-health/activities');
    if (serverConfig.fitbitConnected) sources.push('/api/fitbit/activities');
    if (serverConfig.stravaConnected) sources.push('/api/strava/activities');
    if (!sources.length) return;
    try {
      const cutoff = Date.now() - 48 * 60 * 60 * 1000;
      const TWO_HALF_HOURS = 2.5 * 60 * 60 * 1000;
      const allFound = [];
      for (const ep of sources) {
        const res = await fetch(ep);
        if (!res.ok) continue;
        const json = await res.json();
        (json.activities || []).forEach((a) => allFound.push(a));
      }
      const fresh = allFound.filter((a) => {
        const ts = new Date(a.startedAt).getTime();
        if (Number.isNaN(ts) || ts < cutoff) return false;
        if (dismissedWatchIds.has(a.externalId)) return false;
        if ((state.workouts || []).some((w) => w.externalId === a.externalId)) return false;
        return true;
      }).map((a) => {
        const match = STORE.findOverlappingWorkout(
          state.workouts,
          a.startedAt,
          a.durationMin,
          (w) => (w.source === 'tycvic' || !w.source) && !w.externalId
        );
        return { ...a, _matchedWorkout: match ? match.id : null };
      });
      pendingWatchSuggestions = fresh;
      if (fresh.length) render();
    } catch {}
  }

  function renderProgressTab() {
    return `
      <div style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <h1 class="hero-title">${esc(t('progressTitle'))}</h1>
        <button class="btn btn-secondary btn-sm" data-action="open-log-other">${esc(t('backfillBtn'))}</button>
      </div>

      <div class="segment segment-full" style="margin-bottom:14px;">
        <button class="${progressSubTab === 'stats' ? 'active' : ''}" data-progress-sub="stats">${esc(t('subTabStats'))}</button>
        <button class="${progressSubTab === 'history' ? 'active' : ''}" data-progress-sub="history">${esc(t('subTabHistory'))} (${(state.workouts || []).length})</button>
      </div>

      ${progressSubTab === 'stats' ? renderStatsSubTab() : renderHistorySubTab()}
    `;
  }

  function renderStatsSubTab() {
    const allWorkouts = state.workouts || [];
    const year = statsCursor.getFullYear();
    const month = statsCursor.getMonth();
    const months = I18N[lang()].months;
    const monthsShort = I18N[lang()].monthsShort;
    const weekdays = I18N[lang()].weekdaysShort;
    const { start: wkStart, end: wkEnd } = getWeekBounds(statsCursor);

    const inPeriod = allWorkouts.filter((w) => {
      const d = new Date(w.startedAt);
      if (statsPeriod === 'week') return d >= wkStart && d <= wkEnd;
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
    const adaptive = BRAIN.computeAdaptiveRhythm(state);
    const weekly = BRAIN.computeWeeklyStats(allWorkouts, adaptive.weeklyGoal);

    // Period header label
    const fmtShortDate = (d) => `${d.getDate()}. ${d.getMonth() + 1}.`;
    const periodLabel = statsPeriod === 'week'
      ? `${fmtShortDate(wkStart)} – ${fmtShortDate(wkEnd)} ${wkEnd.getFullYear()}`
      : statsPeriod === 'month'
        ? `${months[month]} ${year}`
        : `${year}`;

    // Build appropriate heatmap visualization for the selected period!
    let heatmapCard = '';

    if (statsPeriod === 'week') {
      const dayMins = [0, 0, 0, 0, 0, 0, 0];
      const dayDates = [];
      for (let i = 0; i < 7; i++) {
        const dt = new Date(wkStart);
        dt.setDate(dt.getDate() + i);
        dayDates.push(toLocalDateKey(dt));
      }
      inPeriod.forEach((w) => {
        const idx = (new Date(w.startedAt).getDay() + 6) % 7;
        dayMins[idx] += Number(w.durationMin) || 0;
      });
      const maxMin = Math.max(60, ...dayMins);
      heatmapCard = `
        <section class="card">
          <div class="cal-header">
            <h3 style="font-size:17px;">${esc(t('weekHeatmapTitle'))}</h3>
            <span class="badge badge-accent tabular">${lang() === 'en' ? 'Goal' : 'Cieľ'}: ${totalWorkouts}/${adaptive.weeklyGoal} · ${formatDuration(totalMin)}</span>
          </div>
          <div class="bar-heatmap cols-7">
            ${dayMins.map((m, i) => {
              const hPct = m > 0 ? Math.max(12, Math.round((m / maxMin) * 100)) : 0;
              const lvl = m >= 45 ? 'lvl-3' : m >= 25 ? 'lvl-2' : 'lvl-1';
              return `
                <div class="bar-col" data-cal-day="${dayDates[i]}">
                  <div class="bar-col-val" style="font-size:10.5px;">${m > 0 ? formatDuration(m) : ''}</div>
                  <div class="bar-col-track">
                    ${m > 0 ? `<div class="bar-col-fill ${lvl}" style="height:${hPct}%"></div>` : ''}
                  </div>
                  <div class="bar-col-lbl">${esc(weekdays[i])}</div>
                </div>
              `;
            }).join('')}
          </div>
          ${renderSelectedDayBox(allWorkouts)}
        </section>
      `;
    } else if (statsPeriod === 'month') {
      const firstDay = new Date(year, month, 1);
      const startOffset = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const dayMap = new Map();
      inPeriod.forEach((w) => {
        const key = toLocalDateKey(w.startedAt);
        if (!dayMap.has(key)) dayMap.set(key, []);
        dayMap.get(key).push(w);
      });
      heatmapCard = `
        <section class="card">
          <div class="cal-header">
            <h3 style="font-size:17px;">${esc(t('monthHeatmapTitle'))}</h3>
            <span class="soft small tabular">${dayMap.size} ${esc(t('daysActive'))} · ${Math.floor(totalMin / 60)} h ${totalMin % 60} min</span>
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
              return `<button class="cal-day ${lvl} ${selectedCalDate === dateStr ? 'selected' : ''}" data-cal-day="${dateStr}">${dayNum}</button>`;
            }).join('')}
          </div>
          ${renderSelectedDayBox(allWorkouts)}
        </section>
      `;
    } else if (statsPeriod === 'year') {
      // 12-month column heatmap! Clicking a month zooms directly into that month!
      const monthCounts = Array(12).fill(0);
      const monthMins = Array(12).fill(0);
      inPeriod.forEach((w) => {
        const m = new Date(w.startedAt).getMonth();
        monthCounts[m] += 1;
        monthMins[m] += Number(w.durationMin) || 0;
      });
      const maxMin = Math.max(60, ...monthMins);
      heatmapCard = `
        <section class="card">
          <div class="cal-header">
            <h3 style="font-size:17px;">${esc(t('yearHeatmapTitle'))} (${year})</h3>
            <span class="soft small tabular">${totalWorkouts} · ${Math.floor(totalMin / 60)} h ${totalMin % 60} min</span>
          </div>
          <div class="bar-heatmap cols-12">
            ${monthMins.map((m, idx) => {
              const hPct = m > 0 ? Math.max(12, Math.round((m / maxMin) * 100)) : 0;
              const lvl = monthCounts[idx] >= 10 ? 'lvl-3' : monthCounts[idx] >= 4 ? 'lvl-2' : 'lvl-1';
              return `
                <div class="bar-col" data-zoom-month="${idx}" title="${esc(months[idx])}: ${monthCounts[idx]} (${m} min)">
                  <div class="bar-col-val">${monthCounts[idx] > 0 ? monthCounts[idx] : ''}</div>
                  <div class="bar-col-track">
                    ${m > 0 ? `<div class="bar-col-fill ${lvl}" style="height:${hPct}%"></div>` : ''}
                  </div>
                  <div class="bar-col-lbl">${esc(monthsShort[idx])}</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
    } else {
      // All-time: Year-by-year column heatmap (NO nonsensical single-month calendar!)
      const yearMap = new Map();
      allWorkouts.forEach((w) => {
        const y = new Date(w.startedAt).getFullYear();
        if (!yearMap.has(y)) yearMap.set(y, { count: 0, mins: 0 });
        yearMap.get(y).count += 1;
        yearMap.get(y).mins += Number(w.durationMin) || 0;
      });
      const curY = new Date().getFullYear();
      if (!yearMap.has(curY)) yearMap.set(curY, { count: 0, mins: 0 });
      const years = Array.from(yearMap.keys()).sort((a, b) => a - b);
      const maxMin = Math.max(60, ...years.map((y) => yearMap.get(y).mins));
      heatmapCard = `
        <section class="card">
          <div class="cal-header">
            <h3 style="font-size:17px;">${esc(t('allHeatmapTitle'))}</h3>
            <span class="soft small tabular">${totalWorkouts} · ${Math.floor(totalMin / 60)} h ${totalMin % 60} min</span>
          </div>
          <div class="bar-heatmap" style="grid-template-columns: repeat(${Math.max(3, years.length)}, 1fr);">
            ${years.map((y) => {
              const info = yearMap.get(y);
              const hPct = info.mins > 0 ? Math.max(14, Math.round((info.mins / maxMin) * 100)) : 0;
              return `
                <div class="bar-col" data-zoom-year="${y}">
                  <div class="bar-col-val">${info.count > 0 ? `${info.count}×` : ''}</div>
                  <div class="bar-col-track" style="max-width:56px;">
                    ${info.mins > 0 ? `<div class="bar-col-fill lvl-3" style="height:${hPct}%"></div>` : ''}
                  </div>
                  <div class="bar-col-lbl">${y}</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
    }

    // Strength progression on anchor lifts
    const anchorProgress = [];
    getExercises().filter((e) => e.anchor && e.weighted).forEach((ex) => {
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
        anchorProgress.push({ ex, first: pts[0].weight, latest: pts[pts.length - 1].weight, diff: Math.round((pts[pts.length - 1].weight - pts[0].weight) * 10) / 10, count: pts.length });
      }
    });

    // Aggregate Heart Rate Zones Z1–Z5 for the selected period
    const zoneMins = [0, 0, 0, 0, 0];
    inPeriod.forEach((w) => {
      const zArr = Array.isArray(w.hrZones) ? w.hrZones : STORE.computeHrZones(w.hrSamples, w.avgHr, w.maxHr, w.durationMin);
      if (zArr) {
        zArr.forEach((z, idx) => { zoneMins[idx] += Number(z.min) || 0; });
      }
    });
    const totalZoneMin = zoneMins.reduce((s, m) => s + m, 0);
    const aggZones = totalZoneMin > 0
      ? zoneMins.map((m, idx) => ({ zone: idx + 1, min: m, pct: Math.round((m / totalZoneMin) * 100) }))
      : null;

    const hrMaxItems = inPeriod.filter((w) => w.maxHr);
    const peakHr = hrMaxItems.length ? Math.max(...hrMaxItems.map((w) => w.maxHr)) : null;
    const totalDistKm = Math.round(inPeriod.reduce((s, w) => s + (Number(w.distanceKm) || 0), 0) * 10) / 10;

    return `
      <div style="margin-bottom:14px;">
        <div class="segment segment-full" style="margin-bottom:10px;">
          <button class="${statsPeriod === 'week' ? 'active' : ''}" data-stats-period="week">${esc(t('periodWeek'))}</button>
          <button class="${statsPeriod === 'month' ? 'active' : ''}" data-stats-period="month">${esc(t('periodMonth'))}</button>
          <button class="${statsPeriod === 'year' ? 'active' : ''}" data-stats-period="year">${esc(t('periodYear'))}</button>
          <button class="${statsPeriod === 'all' ? 'active' : ''}" data-stats-period="all">${esc(t('periodAll'))}</button>
        </div>
        ${statsPeriod !== 'all' ? `
          <div style="display:flex; justify-content:center; align-items:center; gap:10px;">
            <button class="icon-circle" data-action="stats-prev">‹</button>
            <div class="pill-btn active" style="padding:7px 16px;">${esc(periodLabel)}</div>
            <button class="icon-circle" data-action="stats-next">›</button>
          </div>
        ` : ''}
      </div>

      ${heatmapCard}

      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiWorkouts'))}</div><div class="kpi-val">${totalWorkouts}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiMinutes'))}</div><div class="kpi-val">${formatDuration(totalMin)}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiCalories'))}</div><div class="kpi-val">${totalCal} <span class="soft small" style="font-size:12px;">kcal</span></div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiAvgHr'))}</div><div class="kpi-val">${avgHr ? `${avgHr}` : '—'}${peakHr ? `<span class="soft small" style="font-size:12px;"> / ${peakHr}</span>` : ''}${avgHr ? ` <span class="soft small" style="font-size:12px;">bpm</span>` : ''}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${totalDistKm > 0 ? (lang() === 'en' ? 'Distance' : 'Vzdialenosť') : esc(t('kpiHomeGym'))}</div><div class="kpi-val">${totalDistKm > 0 ? `${totalDistKm} km` : `${homeCount} / ${gymCount}`}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('kpiLongestStreak'))}</div><div class="kpi-val">${weekly.longestWeeks} ${esc(t('weeksInRow'))}</div></div>
      </div>

      <section class="card">
        <div class="cal-header">
          <h3 style="font-size:17px;">❤ ${lang() === 'en' ? 'Heart Rate Zones (Z1–Z5)' : 'Tepové zóny (Z1–Z5)'}</h3>
          ${avgHr ? `<span class="badge badge-accent tabular">Ø ${avgHr} bpm${peakHr ? ` · max ${peakHr}` : ''}</span>` : ''}
        </div>
        ${aggZones ? renderHrZonesBlock(aggZones, false) : `
          <div class="soft small">${lang() === 'en' ? 'Connect Strava or import a watch file (.tcx / .gpx) to see your Z1–Z5 heart rate zones.' : 'Pripoj Stravu alebo importuj súbor z hodiniek (.tcx / .gpx) a zobrazia sa tvoje tepové zóny Z1–Z5.'}</div>
        `}
      </section>

      ${renderTrendChartSvg(inPeriod)}

      ${state.profile.trackBody ? renderBodyStatsCard() : ''}

      <section class="card">
        <div class="title-with-info" style="margin-bottom:10px;">
          <h3 style="font-size:17px;">${esc(t('strengthProgressTitle'))}</h3>
          ${infoBtn('strengthProgressInfo')}
        </div>
        ${anchorProgress.length === 0 ? `<div class="soft small">${esc(t('noStrengthYet'))}</div>` : anchorProgress.map((ap) => `
          <div class="ex-list-item">
            <div class="ex-list-head">
              <div class="ex-name">${esc(loc(ap.ex.name))}</div>
              <div class="tabular">
                <strong>${ap.latest} kg</strong>
                ${ap.diff > 0 ? `<span class="badge badge-accent" style="margin-left:6px;">+${ap.diff} kg</span>` : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </section>

      <section class="card">
        <div class="title-with-info" style="margin-bottom:12px;">
          <h3 style="font-size:17px;">${esc(t('watchSyncTitle'))}</h3>
          ${infoBtn('watchSyncInfo')}
        </div>
        <div class="btn-row">
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            ${esc(t('watchImportFile'))}
            <input type="file" id="watch-file-input" accept=".tcx,.gpx,.json" style="display:none;" />
          </label>
          <button class="btn btn-secondary btn-sm" data-action="open-log-other" data-watch="1">${esc(t('watchManualAdd'))}</button>
          ${serverConfig.googleConfigured ? (
            serverConfig.googleHealthConnected
              ? `<button class="btn btn-primary btn-sm" data-action="sync-google-health" ${syncStatus?.running ? 'disabled' : ''}>${syncStatus?.running ? '⏳ ' : '❤️ '}${esc(syncStatus?.running ? (lang() === 'en' ? 'Syncing Google Health...' : 'Synchronizujem...') : (lang() === 'en' ? 'Sync Google Health' : 'Synchronizovať Google Health'))}</button>`
              : `<a class="btn btn-primary btn-sm" href="/auth/google-health" style="text-decoration:none;">❤️ ${lang() === 'en' ? 'Connect Google Health' : 'Prepojiť Google Health'}</a>`
          ) : ''}
          ${serverConfig.stravaConfigured ? (
            serverConfig.stravaConnected
              ? `<button class="btn btn-primary btn-sm" data-action="sync-strava" ${syncStatus?.running ? 'disabled' : ''}>${esc(t('watchStravaSync'))}</button>`
              : `<a class="btn btn-primary btn-sm" href="/auth/strava" style="text-decoration:none;">${esc(t('watchStravaBtn'))}</a>`
          ) : ''}
          ${serverConfig.fitbitConfigured ? (
            serverConfig.fitbitConnected
              ? `<button class="btn btn-primary btn-sm" data-action="sync-fitbit" ${syncStatus?.running ? 'disabled' : ''}>⌚ ${lang() === 'en' ? 'Sync Fitbit / Pixel' : 'Synchronizovať Fitbit / Pixel'}</button>`
              : `<a class="btn btn-primary btn-sm" href="/auth/fitbit" style="text-decoration:none;">⌚ ${lang() === 'en' ? 'Connect Fitbit / Pixel' : 'Prepojiť Fitbit / Pixel'}</a>`
          ) : ''}
        </div>
        ${syncStatus ? `
          <div class="sync-progress-wrap">
            <div class="small" style="font-weight:600;">${esc(syncStatus.label)}</div>
            ${syncStatus.running ? `<div class="sync-progress-track"><div class="sync-progress-bar"></div></div>` : ''}
            ${syncStatus.summary ? `<div class="small muted tabular" style="margin-top:4px;">${esc(syncStatus.summary)}</div>` : ''}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderSelectedDayBox(allWorkouts) {
    if (!selectedCalDate) return '';
    const items = allWorkouts.filter((w) => toLocalDateKey(w.startedAt) === selectedCalDate);
    return `
      <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <strong class="tabular">${esc(selectedCalDate)}</strong>
          <button class="btn-ghost small" data-action="open-log-other" data-date="${selectedCalDate}">${esc(t('backfillBtn'))}</button>
        </div>
        ${items.length === 0 ? `<div class="soft small">${esc(t('dayDetailEmpty'))}</div>` : items.map((w) => `
          <div class="ex-list-item" style="background:var(--bg-soft); cursor:pointer;" data-action="open-history-workout" data-id="${esc(w.id)}">
            <div class="ex-list-head" style="align-items:center;">
              <div>
                <div class="ex-name">${esc(loc(w.title))}</div>
                <div class="ex-meta tabular">${formatDuration(w.durationMin)} · ${w.calories || 0} kcal${w.avgHr ? ` · ❤ ${w.avgHr} bpm` : ''}</div>
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                ${w.source === 'merged' ? `<span class="badge badge-accent">${esc(t('mergedBadge'))}${w.watchSource ? ` · ${esc(w.watchSource)}` : ''}</span>` : ''}
                ${w.source === 'watch' ? `<span class="badge badge-amber">${esc(t('watchOnlyBadge'))}</span>` : ''}
                <span class="soft" style="font-size:16px;">›</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // Full Workout History Log (expandable exercises, sets, weights, reps, feel, delete)
  function renderHistorySubTab() {
    const list = (state.workouts || []).filter((w) => {
      if (historyFilter === 'home') return w.env === 'home';
      if (historyFilter === 'gym') return w.env === 'gym';
      if (historyFilter === 'watch') return w.source === 'watch' || w.source === 'merged';
      return true;
    });

    return `
      <div class="chips-wrap" style="margin-bottom:12px;">
        ${[
          ['all', t('filterAll')],
          ['home', t('envHome')],
          ['gym', t('envGym')],
          ['watch', t('watchOnlyBadge')]
        ].map(([k, lbl]) => `
          <button class="chip ${historyFilter === k ? 'selected' : ''}" data-history-filter="${k}">${esc(lbl)}</button>
        `).join('')}
      </div>

      ${list.length === 0 ? `
        <div class="card"><span class="soft small">${esc(t('historyEmpty'))}</span></div>
      ` : list.map((w) => {
        const isOpen = expandedHistoryIds.has(w.id);
        const d = new Date(w.startedAt);
        const dateFmt = `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        const wZones = Array.isArray(w.hrZones) ? w.hrZones : STORE.computeHrZones(w.hrSamples, w.avgHr, w.maxHr, w.durationMin);
        const volKg = computeWorkoutVolume(w);
        const fourthVal = w.distanceKm
          ? `${w.distanceKm} km`
          : (volKg > 0 ? `${volKg} kg` : `${(w.exercises || []).length} ${lang() === 'en' ? 'ex.' : 'cv.'}`);
        const fourthLbl = w.distanceKm
          ? (w.avgPace ? formatPace(w.avgPace) : (lang() === 'en' ? 'Distance' : 'Vzdialenosť'))
          : (volKg > 0 ? (lang() === 'en' ? 'Volume' : 'Objem') : (lang() === 'en' ? 'Exercises' : 'Cviky'));
        const extraMeta = [
          w.distanceKm ? `📍 ${w.distanceKm} km` : '',
          w.avgPace ? `⚡ ${formatPace(w.avgPace)}` : '',
          w.steps ? `👣 ${w.steps.toLocaleString()} ${lang() === 'en' ? 'steps' : 'krokov'}` : '',
          w.zoneMinutes ? `🔥 ${w.zoneMinutes} ${lang() === 'en' ? 'zone min' : 'zónových min'}` : '',
          w.cardioLoad ? `💪 ${lang() === 'en' ? 'Cardio load' : 'Kardiozáťaž'} ${w.cardioLoad}` : '',
          w.elevationGain ? `⛰ +${w.elevationGain} m` : '',
          w.avgCadence ? `👟 ${w.avgCadence} spm` : ''
        ].filter(Boolean);

        return `
          <div class="history-card" id="hist-${esc(w.id)}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; cursor:pointer;" data-action="toggle-history-item" data-id="${esc(w.id)}">
              <div style="min-width:0; flex:1;">
                <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:4px;">
                  <span class="badge badge-accent">${esc(w.env === 'gym' ? t('envGym') : w.env === 'home' ? t('envHome') : (w.sportType || t('envOther')))}</span>
                  ${w.source === 'merged' ? `<span class="badge badge-accent">⌚ ${esc(t('mergedBadge'))}${w.watchSource ? ` · ${esc(w.watchSource)}` : ''}</span>` : ''}
                  ${w.source === 'watch' ? `<span class="badge badge-amber">⌚ ${esc(w.watchSource === 'Garmin/TCX' ? (lang() === 'en' ? 'Watch' : 'Hodinky') : (w.watchSource || t('watchOnlyBadge')))}</span>` : ''}
                  ${w.sauna && w.sauna.cycles && w.sauna.cycles.length ? `<span class="badge badge-amber">♨ ${w.sauna.cycles.length}×</span>` : ''}
                  <span class="soft small tabular">${esc(dateFmt)}</span>
                </div>
                <div style="font-weight:700; font-size:16.5px;">${esc(loc(w.title))}</div>
              </div>
              <div style="display:flex; gap:6px; flex-shrink:0;">
                <button class="icon-circle" type="button" data-action="edit-history-item" data-id="${esc(w.id)}" title="${lang() === 'en' ? 'Rename / edit' : 'Premenovať / upraviť'}">✎</button>
                <button class="icon-circle" type="button">${isOpen ? '▴' : '▾'}</button>
              </div>
            </div>

            <div class="history-metrics" style="cursor:pointer;" data-action="toggle-history-item" data-id="${esc(w.id)}">
              <div>
                <div class="history-metric-val">${formatDuration(w.durationMin)}</div>
                <div class="history-metric-lbl">${lang() === 'en' ? 'Duration' : 'Trvanie'}</div>
              </div>
              <div>
                <div class="history-metric-val">${w.calories || 0} kcal</div>
                <div class="history-metric-lbl">${esc(t('kpiCalories'))}</div>
              </div>
              <div>
                <div class="history-metric-val">${w.avgHr ? `${w.avgHr} bpm` : '—'}</div>
                <div class="history-metric-lbl">${w.maxHr ? `max ${w.maxHr} bpm` : esc(t('kpiAvgHr'))}</div>
              </div>
              <div>
                <div class="history-metric-val">${esc(fourthVal)}</div>
                <div class="history-metric-lbl">${esc(fourthLbl)}</div>
              </div>
            </div>

            ${wZones && !isOpen ? renderHrZonesBlock(wZones, true) : ''}

            ${isOpen ? `
              <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border);">
                ${extraMeta.length ? `<div class="chips-wrap" style="margin-bottom:10px;">${extraMeta.map((m) => `<span class="badge tabular">${esc(m)}</span>`).join('')}</div>` : ''}
                ${w.hrSamples && w.hrSamples.length >= 3 ? renderHrSparklineSvg(w.hrSamples, w.minHr, w.avgHr, w.maxHr, w.startedAt, w.durationMin) : ''}
                ${wZones ? `
                  <div style="margin-top:12px;">
                    <div class="soft small" style="font-weight:600; margin-bottom:4px;">❤ ${lang() === 'en' ? 'Heart Rate Zones' : 'Tepové zóny'}</div>
                    ${renderHrZonesBlock(wZones, false)}
                  </div>
                ` : ''}
                ${(w.exercises || []).length > 0 ? `
                  <div style="margin-top:14px;">
                    <div class="soft small" style="font-weight:600; margin-bottom:8px;">${esc(t('historyExercises'))}</div>
                    ${(w.exercises || []).map((it) => {
                      const exObj = BRAIN.getExerciseById(it.id);
                      const name = exObj ? loc(exObj.name) : it.id;
                      const setsTxt = (it.sets || []).map((s) => s.weight ? `${s.weight}kg×${s.reps}` : (s.durationSec ? `${s.durationSec}s` : `${s.reps}×`)).join(' · ');
                      const feelLbl = it.feel === 'easy' ? t('feelEasy') : it.feel === 'hard' ? t('feelHard') : it.feel === 'ok' ? t('feelJustRight') : '';
                      return `
                        <div class="ex-list-item" style="background:var(--bg-soft); padding:9px 12px;">
                          <div class="ex-list-head">
                            <div>
                              <div class="ex-name" style="font-size:13.5px;">${esc(name)}</div>
                              <div class="ex-meta tabular">${esc(setsTxt)}</div>
                            </div>
                            ${feelLbl ? `<span class="badge badge-amber">${esc(feelLbl)}</span>` : ''}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : (!wZones ? `<div class="soft small">${esc(t('historyNoExercises'))}</div>` : '')}
                ${w.sauna && w.sauna.cycles && w.sauna.cycles.length ? `
                  <div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--border);">
                    <div class="soft small" style="font-weight:600; margin-bottom:6px;">♨ ${esc(t('historySauna'))} (${esc(t('sauna_' + (w.sauna.type || 'finnish')))})</div>
                    ${w.sauna.cycles.map((cy, ci) => `
                      <div class="ex-list-item" style="background:var(--bg-soft); padding:8px 12px;">
                        <div class="ex-list-head">
                          <span class="small"><strong>${ci + 1}. ${esc(t('saunaCycleLabel'))}</strong></span>
                          <span class="small muted tabular">${cy.heatMin} min sauna · ${cy.coolMin} min ${esc(t('cool_' + (cy.coolType || 'shower')))} · ${cy.restMin} min ${esc(t('saunaRestMin')).replace(' (min)', '').toLowerCase()}</span>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
                <div style="margin-top:12px; display:flex; justify-content:flex-end;">
                  <button class="btn btn-danger btn-sm" data-action="delete-history-item" data-id="${esc(w.id)}">${esc(t('historyDelete'))}</button>
                </div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    `;
  }

  // ===================== TAB 5: DEDICATED PROFILE & SETTINGS TAB (NO LONGER HIDDEN!) =====================
  function renderBodyStatsCard() {
    const p = state.profile;
    const list = (state.bodyMeasurements || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const latest = list[0] || null;
    const oldest = list.length > 1 ? list[list.length - 1] : null;
    const hM = p.heightCm ? Number(p.heightCm) / 100 : null;
    const bmi = (latest && latest.weightKg && hM && hM > 0.5) ? Math.round((latest.weightKg / (hM * hM)) * 10) / 10 : null;
    const fmtDiff = (cur, prev, unit) => {
      if (cur == null || prev == null) return '';
      const d = Math.round((cur - prev) * 10) / 10;
      if (d === 0) return '';
      return ` <span class="soft" style="font-size:11px;">(${d > 0 ? '+' : ''}${d}${unit})</span>`;
    };
    let weightChart = '';
    const wPts = list.filter((m) => m.weightKg).slice(0, 14).reverse();
    if (wPts.length >= 2) {
      const W = 640; const H = 136; const padL = 42; const padR = 14; const padT = 14; const padB = 24;
      const plotW = W - padL - padR; const plotH = H - padT - padB;
      const vals = wPts.map((m) => Number(m.weightKg));
      const minV = Math.floor(Math.min(...vals) - 1); const maxV = Math.ceil(Math.max(...vals) + 1);
      const span = Math.max(2, maxV - minV);
      const yTicks = [minV, Math.round((minV + maxV) / 2), maxV];
      const pts = wPts.map((m, i) => ({
        x: Math.round((padL + (i / (wPts.length - 1)) * plotW) * 10) / 10,
        y: Math.round((padT + plotH - ((Number(m.weightKg) - minV) / span) * plotH) * 10) / 10,
        m
      }));
      const d = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ');
      const area = `${d} L${pts[pts.length - 1].x},${padT + plotH} L${pts[0].x},${padT + plotH} Z`;
      weightChart = `
        <div class="trend-chart-wrap" style="margin:12px 0;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; max-height:165px; display:block;">
            <defs>
              <linearGradient id="bwGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32" />
                <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02" />
              </linearGradient>
            </defs>
            ${yTicks.map((tv) => {
              const ty = Math.round((padT + plotH - ((tv - minV) / span) * plotH) * 10) / 10;
              return `<line x1="${padL}" y1="${ty}" x2="${W - padR}" y2="${ty}" stroke="var(--border)" stroke-width="1" />
                      <text x="${padL - 6}" y="${ty + 3.5}" text-anchor="end" fill="var(--text-soft)" font-size="11">${tv}kg</text>`;
            }).join('')}
            <path d="${area}" fill="url(#bwGrad)" />
            <path d="${d}" fill="none" stroke="var(--accent-strong)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            ${pts.map((pt) => `<circle cx="${pt.x}" cy="${pt.y}" r="4" fill="var(--accent-strong)"><title>${pt.m.date}: ${pt.m.weightKg} kg</title></circle>`).join('')}
            <text x="${padL}" y="${H - 5}" fill="var(--text-soft)" font-size="11">${esc(wPts[0].date)}</text>
            <text x="${W - padR}" y="${H - 5}" text-anchor="end" fill="var(--text-soft)" font-size="11">${esc(wPts[wPts.length - 1].date)}</text>
          </svg>
        </div>
      `;
    }
    return `
      <section class="card">
        <div class="cal-header">
          <h3 style="font-size:17px;">📏 ${lang() === 'en' ? 'Body & Measurements Progress' : 'Vývoj tela a meraní'}</h3>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-body-measure">+ ${lang() === 'en' ? 'Add measurement' : 'Pridať meranie'}</button>
        </div>
        ${latest ? `
          <div class="history-metrics" style="margin-top:8px;">
            <div>
              <div class="history-metric-val">${latest.weightKg != null ? `${latest.weightKg} kg` : '—'}${fmtDiff(latest.weightKg, oldest?.weightKg, '')}</div>
              <div class="history-metric-lbl">${lang() === 'en' ? 'Weight' : 'Hmotnosť'}${bmi ? ` · BMI ${bmi}` : ''}</div>
            </div>
            <div>
              <div class="history-metric-val">${latest.bodyFatPct != null ? `${latest.bodyFatPct}%` : '—'}${fmtDiff(latest.bodyFatPct, oldest?.bodyFatPct, '%')}</div>
              <div class="history-metric-lbl">${lang() === 'en' ? 'Body fat' : 'Telesný tuk'}</div>
            </div>
            <div>
              <div class="history-metric-val">${latest.muscleKg != null ? `${latest.muscleKg} kg` : '—'}${fmtDiff(latest.muscleKg, oldest?.muscleKg, '')}</div>
              <div class="history-metric-lbl">${lang() === 'en' ? 'Muscle mass' : 'Svalová hmota'}</div>
            </div>
            <div>
              <div class="history-metric-val">${latest.waistCm != null ? `${latest.waistCm} cm` : '—'}${fmtDiff(latest.waistCm, oldest?.waistCm, '')}</div>
              <div class="history-metric-lbl">${lang() === 'en' ? 'Waist' : 'Pás'}</div>
            </div>
          </div>
          ${weightChart}
          <div style="margin-top:10px;">
            ${list.slice(0, 8).map((m) => {
              const parts = [
                m.weightKg != null ? `${m.weightKg} kg` : '',
                m.bodyFatPct != null ? `${lang() === 'en' ? 'fat' : 'tuk'} ${m.bodyFatPct}%` : '',
                m.muscleKg != null ? `${lang() === 'en' ? 'muscle' : 'svaly'} ${m.muscleKg} kg` : '',
                m.visceralFat != null ? `visc. ${m.visceralFat}` : '',
                m.waterPct != null ? `${lang() === 'en' ? 'water' : 'voda'} ${m.waterPct}%` : '',
                m.bmrKcal != null ? `BMR ${m.bmrKcal}` : '',
                m.chestCm != null ? `${lang() === 'en' ? 'chest' : 'hrudník'} ${m.chestCm} cm` : '',
                m.waistCm != null ? `${lang() === 'en' ? 'waist' : 'pás'} ${m.waistCm} cm` : '',
                m.hipsCm != null ? `${lang() === 'en' ? 'hips' : 'boky'} ${m.hipsCm} cm` : '',
                m.thighCm != null ? `${lang() === 'en' ? 'thigh' : 'stehno'} ${m.thighCm} cm` : '',
                m.armCm != null ? `${lang() === 'en' ? 'arm' : 'rameno'} ${m.armCm} cm` : '',
                m.calfCm != null ? `${lang() === 'en' ? 'calf' : 'lýtko'} ${m.calfCm} cm` : ''
              ].filter(Boolean);
              return `
                <div class="ex-list-item" style="background:var(--bg-soft); padding:9px 12px;">
                  <div class="ex-list-head">
                    <div>
                      <div class="ex-name small tabular">${esc(m.date)}</div>
                      <div class="ex-meta tabular">${esc(parts.join(' · '))}</div>
                    </div>
                    <button type="button" class="icon-circle" style="width:28px;height:28px;font-size:12px;" data-action="delete-body-measure" data-id="${esc(m.id)}" title="${lang() === 'en' ? 'Delete' : 'Zmazať'}">✕</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `<div class="soft small">${lang() === 'en' ? 'No measurements yet. Tap "+ Add measurement" above to log your first entry.' : 'Zatiaľ žiadne merania. Klikni na „+ Pridať meranie“ vyššie a ulož si prvý základ.'}</div>`}
      </section>
    `;
  }

  function renderBodyTrackingSection() {
    const p = state.profile;
    const enabled = Boolean(p.trackBody);
    const list = (state.bodyMeasurements || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const latest = list[0] || null;
    const hM = p.heightCm ? Number(p.heightCm) / 100 : null;
    const bmi = (latest && latest.weightKg && hM && hM > 0.5) ? Math.round((latest.weightKg / (hM * hM)) * 10) / 10 : null;

    return `
      <section class="profile-section" style="margin-top:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <div class="title-with-info" style="margin-bottom:2px;">
              <h3>🔥 ${lang() === 'en' ? 'Precise calorie calculation' : 'Presný výpočet kalórií'}</h3>
              ${infoBtn('preciseCaloriesInfo')}
            </div>
            <div class="soft small">${lang() === 'en' ? 'Uses your age, weight, height & gender (Mifflin-St Jeor + MET / Keytel HR).' : 'Počíta kalórie podľa tvojho veku, hmotnosti, výšky a pohlavia.'}</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="pf-precise-cal" ${p.preciseCalories ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        ${p.preciseCalories ? (() => {
          const effW = Number(p.weightKg || (latest && latest.weightKg) || (p.gender === 'male' ? 78 : 62));
          const effH = Number(p.heightCm || (p.gender === 'male' ? 178 : 166));
          const effA = Number(p.age || 32);
          const s = p.gender === 'female' ? -161 : p.gender === 'male' ? 5 : -78;
          const bmr = Math.round(10 * effW + 6.25 * effH - 5 * effA + s);
          const est50 = BRAIN.estimateCalories(state, 50, { energy: 'normal', focus: 'full_burn' });
          return `
            <div class="grid-2" style="gap:10px; margin-top:12px; padding-top:12px; border-top:1px solid var(--border);">
              <div class="field" style="margin-bottom:0;">
                <label for="pf-age" style="font-size:12px;">${lang() === 'en' ? 'Age (years)' : 'Vek (roky)'}</label>
                <input id="pf-age" class="input tabular" type="number" min="12" max="100" value="${p.age || ''}" placeholder="30" />
              </div>
              <div class="field" style="margin-bottom:0;">
                <label for="pf-weight-kg" style="font-size:12px;">${lang() === 'en' ? 'Weight (kg)' : 'Hmotnosť (kg)'}${latest && latest.weightKg ? ` (${lang() === 'en' ? 'from log' : 'z merania'}: ${latest.weightKg})` : ''}</label>
                <input id="pf-weight-kg" class="input tabular" type="number" step="0.1" min="30" max="250" value="${p.weightKg || (latest && latest.weightKg) || ''}" placeholder="60" />
              </div>
            </div>
            <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
              <span class="badge badge-accent tabular">BMR: ~${bmr} kcal/${lang() === 'en' ? 'day' : 'deň'}</span>
              <span class="badge tabular">50 min ${lang() === 'en' ? 'workout' : 'tréning'} ≈ ~${est50} kcal</span>
            </div>
          `;
        })() : ''}
      </section>

      <section class="profile-section" style="margin-top:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <h3 style="margin-bottom:2px;">📏 ${lang() === 'en' ? 'Body measurements & composition' : 'Sledovanie tela a meraní'}</h3>
            <div class="soft small">${lang() === 'en' ? 'When enabled, body stats & charts also appear in Progress.' : 'Po zapnutí sa grafy a prehľad meraní zobrazia aj v záložke Pokrok.'}</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="pf-track-body" ${enabled ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        ${enabled ? `
          <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <div class="small muted tabular">
              ${latest
                ? `${lang() === 'en' ? 'Latest' : 'Posledné'} (${esc(latest.date)}): <strong style="color:var(--text);">${latest.weightKg != null ? `${latest.weightKg} kg` : '—'}</strong>${bmi ? ` · BMI ${bmi}` : ''}${latest.bodyFatPct != null ? ` · ${latest.bodyFatPct}% ${lang() === 'en' ? 'fat' : 'tuk'}` : ''}`
                : (lang() === 'en' ? 'No measurements logged yet.' : 'Zatiaľ žiadne meranie.')}
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-action="open-body-measure">+ ${lang() === 'en' ? 'Add measurement' : 'Pridať meranie'}</button>
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderProfileTab() {
    const palettes = [
      ['teal', '#14b8a6'],
      ['coral', '#ff6347'],
      ['cobalt', '#3b82f6'],
      ['violet', '#8b5cf6'],
      ['volt', '#a3e635']
    ];
    const accountStatus = STORE.getIsDemo()
      ? t('accountDemo')
      : serverConfig.googleConnected
        ? `${t('accountGoogleConnected')} (${serverConfig.googleUser?.email || ''})`
        : t('accountLocal');

    return `
      <div style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <h1 class="hero-title">${esc(t('profileTitle'))}</h1>
        <button class="btn btn-danger btn-sm" data-action="open-logout">${esc(t('logoutBtn'))}</button>
      </div>

      <!-- Account & Google Drive Backup Card -->
      <section class="profile-section">
        <div class="title-with-info" style="margin-bottom:8px;">
          <h3>${esc(t('accountTitle'))}</h3>
          ${infoBtn('settingsBackupInfo')}
        </div>
        <div class="small muted" style="margin-bottom:12px;">${esc(accountStatus)}</div>
        <div class="btn-row">
          ${!serverConfig.googleConnected ? `
            <button class="btn btn-primary btn-sm" data-action="google-login-click">${ICONS.google}<span>${esc(t('welcomeGoogle'))}</span></button>
          ` : `
            <button class="btn btn-primary btn-sm" data-action="drive-sync-now">${esc(t('driveSyncNow'))}</button>
          `}
          <button class="btn btn-secondary btn-sm" data-action="export-json">${esc(t('exportJsonBtn'))}</button>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            ${esc(t('importJsonBtn'))}
            <input type="file" id="backup-file-input" accept=".json" style="display:none;" />
          </label>
          ${STORE.getIsDemo() ? `<button class="btn btn-ghost btn-sm" data-action="reset-demo">↻ ${esc(t('resetDemoBtn'))}</button>` : ''}
        </div>
      </section>

      <!-- Full Editable Profile Directly Here -->
      ${renderProfileSections(true)}

      <!-- Appearance & Athletic Color Palettes -->
      <section class="profile-section" style="margin-top:14px;">
        <h3 style="margin-bottom:10px;">${esc(t('settingsAppearance'))}</h3>
        <div class="segment segment-full" style="margin-bottom:10px;">
          ${['auto', 'dark', 'light'].map((m) => `
            <button class="${state.settings.themeMode === m ? 'active' : ''}" data-action="set-theme" data-val="${m}">
              ${esc(t('themeMode' + m[0].toUpperCase() + m.slice(1)))}
            </button>
          `).join('')}
        </div>
        <div class="chips-wrap">
          ${palettes.map(([p, hex]) => `
            <button class="chip ${state.settings.palette === p ? 'selected' : ''}" data-action="set-palette" data-val="${p}">
              <span class="palette-dot" style="background:${hex};"></span>
              ${esc(t('palette_' + p))}
            </button>
          `).join('')}
        </div>
      </section>

      <!-- Language & Audio -->
      <div class="grid-2">
        <section class="profile-section">
          <h3 style="margin-bottom:10px;">${esc(t('settingsLanguage'))}</h3>
          <div class="segment segment-full">
            <button class="${lang() === 'sk' ? 'active' : ''}" data-action="set-lang" data-val="sk">Slovenčina</button>
            <button class="${lang() === 'en' ? 'active' : ''}" data-action="set-lang" data-val="en">English</button>
          </div>
        </section>

        <section class="profile-section">
          <div class="title-with-info" style="margin-bottom:10px;">
            <h3>${esc(t('settingsAudio'))}</h3>
            ${infoBtn('settingsAudioInfo')}
          </div>
          <div class="chips-wrap" style="margin-bottom:10px;">
            ${['hybrid', 'sounds', 'mute'].map((am) => `
              <button class="chip ${state.settings.audioMode === am ? 'selected' : ''}" data-action="set-audio" data-val="${am}">
                ${esc(t('audioMode_' + am))}
              </button>
            `).join('')}
          </div>
          <button class="btn btn-secondary btn-sm" data-action="test-audio">🔊 ${esc(t('testAudioBtn'))}</button>
        </section>
      </div>
    `;
  }

  // ===================== ACTIVE WORKOUT OVERLAY (ALWAYS-ON DEMO, +/- STEPPERS, TIMER FIX, PRE-NEXT CHECK) =====================
  function isGymOrMachineEx(plan, ex) {
    if (!ex) return false;
    if (plan && plan.env === 'gym') return true;
    return (ex.equipment || []).some((g) => g === 'gym_machines' || g === 'cables' || g.startsWith('cardio_'));
  }

  const ACTIVE_DRAFT_KEY = 'tycvic_active_session_v1';
  let wakeLockSentinel = null;

  async function acquireWakeLock() {
    if (!activeSession || !('wakeLock' in navigator)) return;
    try {
      if (!wakeLockSentinel || wakeLockSentinel.released) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
      }
    } catch {}
  }

  function releaseWakeLock() {
    if (wakeLockSentinel) {
      wakeLockSentinel.release().catch(() => {});
      wakeLockSentinel = null;
    }
  }

  function saveActiveSessionDraft() {
    if (!activeSession) {
      try { localStorage.removeItem(ACTIVE_DRAFT_KEY); } catch {}
      return;
    }
    try {
      const payload = {
        accountEmail: state?.accountEmail || null,
        isDemo: STORE.getIsDemo(),
        savedAt: Date.now(),
        plan: activeSession.plan,
        idx: activeSession.idx,
        viewMode: activeSession.viewMode,
        startedAt: activeSession.startedAt,
        hiddenDemoIds: Array.from(activeSession.hiddenDemoIds || []),
        highlightFeel: Boolean(activeSession.highlightFeel),
        restLeft: activeSession.restLeft || 0,
        restEndAt: activeSession.restEndAt || null,
        workLeft: activeSession.workLeft || 0,
        workEndAt: activeSession.workEndAt || null,
        workRunning: Boolean(activeSession.workRunning),
        finished: Boolean(activeSession.finished),
        saunaEnabled: Boolean(activeSession.saunaEnabled),
        saunaType: activeSession.saunaType || 'finnish',
        saunaCycles: activeSession.saunaCycles || [],
        saunaTimerSec: activeSession.saunaTimerSec || 0,
        saunaTimerEndAt: activeSession.saunaTimerEndAt || null
      };
      localStorage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(payload));
    } catch {}
  }

  function clearActiveSessionDraft() {
    try { localStorage.removeItem(ACTIVE_DRAFT_KEY); } catch {}
  }

  function tryRestoreActiveSession() {
    try {
      const raw = localStorage.getItem(ACTIVE_DRAFT_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || !d.plan || !Array.isArray(d.plan.items) || !d.plan.items.length) {
        clearActiveSessionDraft();
        return false;
      }
      if (Date.now() - (d.savedAt || 0) > 8 * 60 * 60 * 1000) {
        clearActiveSessionDraft();
        return false;
      }
      const curEmail = state?.accountEmail || null;
      if (Boolean(d.isDemo) !== STORE.getIsDemo()) return false;
      if (d.accountEmail && curEmail && String(d.accountEmail).toLowerCase() !== String(curEmail).toLowerCase()) return false;
      activeSession = {
        plan: d.plan,
        idx: Math.max(0, Math.min(d.idx || 0, d.plan.items.length - 1)),
        viewMode: d.viewMode || 'card',
        startedAt: d.startedAt || new Date().toISOString(),
        hiddenDemoIds: new Set(Array.isArray(d.hiddenDemoIds) ? d.hiddenDemoIds : []),
        highlightFeel: Boolean(d.highlightFeel),
        restLeft: d.restLeft || 0,
        restEndAt: d.restEndAt || null,
        restTimer: null,
        workLeft: d.workLeft || 0,
        workEndAt: d.workEndAt || null,
        workTimer: null,
        workRunning: Boolean(d.workRunning),
        finished: Boolean(d.finished),
        saunaEnabled: Boolean(d.saunaEnabled),
        saunaType: d.saunaType || 'finnish',
        saunaCycles: Array.isArray(d.saunaCycles) && d.saunaCycles.length ? d.saunaCycles : [{ heatMin: 12, coolMin: 2, coolType: 'shower', restMin: 10 }],
        saunaTimerSec: d.saunaTimerSec || 0,
        saunaTimerEndAt: d.saunaTimerEndAt || null,
        saunaTimer: null
      };
      acquireWakeLock();
      renderWorkoutOverlay();
      syncActiveTimersFromClock();
      showToast(lang() === 'en' ? 'Resumed your workout in progress.' : 'Obnovil som tvoj rozcvičený tréning.');
      return true;
    } catch {
      return false;
    }
  }

  function startWorkoutSession(plan) {
    const cloned = JSON.parse(JSON.stringify(plan));
    cloned.items.forEach((it) => { it.touched = false; it.deferred = false; });
    activeSession = {
      plan: cloned,
      idx: 0,
      viewMode: 'card',
      startedAt: new Date().toISOString(),
      hiddenDemoIds: new Set(), // Demo is VISIBLE BY DEFAULT!
      highlightFeel: false,
      restLeft: 0,
      restEndAt: null,
      restTimer: null,
      workLeft: 0,
      workEndAt: null,
      workTimer: null,
      workRunning: false,
      finished: false,
      saunaEnabled: false,
      saunaType: 'finnish',
      saunaCycles: [{ heatMin: 12, coolMin: 2, coolType: 'shower', restMin: 10 }],
      saunaTimerSec: 0,
      saunaTimerEndAt: null,
      saunaTimer: null
    };
    saveActiveSessionDraft();
    acquireWakeLock();
    const firstEx = cloned.items[0]?.ex;
    if (firstEx) AUDIO.speakExercise(loc(firstEx.name), state.settings.audioMode, lang());
    renderWorkoutOverlay();
  }

  function stopRestTimer() {
    if (!activeSession) return;
    if (activeSession.restTimer) { clearInterval(activeSession.restTimer); activeSession.restTimer = null; }
    activeSession.restEndAt = null;
    activeSession.restLeft = 0;
    updateRestSlotDOM();
    saveActiveSessionDraft();
  }

  function stopWorkTimer() {
    if (!activeSession) return;
    if (activeSession.workTimer) { clearInterval(activeSession.workTimer); activeSession.workTimer = null; }
    activeSession.workRunning = false;
    activeSession.workEndAt = null;
    activeSession.workLeft = 0;
    updateWorkTimerDOM();
    saveActiveSessionDraft();
  }

  function stopSaunaTimer() {
    if (!activeSession) return;
    if (activeSession.saunaTimer) { clearInterval(activeSession.saunaTimer); activeSession.saunaTimer = null; }
    activeSession.saunaTimerEndAt = null;
    activeSession.saunaTimerSec = 0;
    updateSaunaTimerDOM();
    saveActiveSessionDraft();
  }

  function updateSaunaTimerDOM() {
    const el = document.getElementById('wk-sauna-timer-val');
    const btn = document.getElementById('wk-sauna-timer-btn');
    if (!activeSession) return;
    const sec = activeSession.saunaTimerSec || 0;
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    if (el) el.textContent = sec > 0 ? `${mm}:${ss}` : `${String((activeSession.saunaCycles[activeSession.saunaCycles.length - 1]?.heatMin || 12)).padStart(2, '0')}:00`;
    if (btn) btn.textContent = activeSession.saunaTimerEndAt ? `■ ${t('saunaTimerStop')}` : `▶ ${t('saunaTimerStart')}`;
  }

  function runSaunaTicker() {
    if (!activeSession || !activeSession.saunaTimerEndAt) return;
    if (activeSession.saunaTimer) clearInterval(activeSession.saunaTimer);
    const tick = () => {
      if (!activeSession || !activeSession.saunaTimerEndAt) return;
      const left = Math.max(0, Math.ceil((activeSession.saunaTimerEndAt - Date.now()) / 1000));
      activeSession.saunaTimerSec = left;
      if (left <= 0) {
        stopSaunaTimer();
        AUDIO.chimeRestStart(state.settings.audioMode);
      } else {
        updateSaunaTimerDOM();
      }
    };
    tick();
    if (activeSession && activeSession.saunaTimerEndAt) {
      activeSession.saunaTimer = setInterval(tick, 500);
    }
  }

  function toggleSaunaTimer() {
    if (!activeSession) return;
    if (activeSession.saunaTimerEndAt) {
      stopSaunaTimer();
      return;
    }
    const lastCycle = activeSession.saunaCycles[activeSession.saunaCycles.length - 1] || { heatMin: 12 };
    const totalSec = Math.max(60, (Number(lastCycle.heatMin) || 12) * 60);
    activeSession.saunaTimerSec = totalSec;
    activeSession.saunaTimerEndAt = Date.now() + totalSec * 1000;
    saveActiveSessionDraft();
    AUDIO.chimeRestEnd(state.settings.audioMode);
    runSaunaTicker();
  }

  function clearSessionTimers() {
    if (!activeSession) return;
    if (activeSession.restTimer) { clearInterval(activeSession.restTimer); activeSession.restTimer = null; }
    if (activeSession.workTimer) { clearInterval(activeSession.workTimer); activeSession.workTimer = null; }
    if (activeSession.saunaTimer) { clearInterval(activeSession.saunaTimer); activeSession.saunaTimer = null; }
    activeSession.workRunning = false;
  }

  function updateRestSlotDOM() {
    const slot = document.getElementById('wk-rest-slot');
    if (!slot || !activeSession) return;
    if (activeSession.restLeft <= 0) { slot.innerHTML = ''; return; }
    const cur = activeSession.plan.items[activeSession.idx];
    const allDone = cur && cur.sets.every((st) => st.done);
    const nextItem = activeSession.plan.items[activeSession.idx + 1];
    const autoHint = allDone && nextItem
      ? `<div class="small" style="color:var(--accent-strong); font-weight:600; margin-top:2px;">→ ${esc(t('restNextUp'))} ${esc(loc(nextItem.ex.name))}</div>`
      : '';
    const valEl = document.getElementById('wk-rest-val');
    if (valEl) {
      valEl.textContent = `${activeSession.restLeft} s`;
      const hintEl = document.getElementById('wk-rest-hint');
      if (hintEl) hintEl.innerHTML = autoHint;
    } else {
      slot.innerHTML = `
        <div class="rest-banner">
          <div>
            <div class="small muted">${esc(t('restTimer'))}</div>
            <div class="rest-time" id="wk-rest-val">${activeSession.restLeft} s</div>
            <div id="wk-rest-hint">${autoHint}</div>
          </div>
          <div class="btn-row">
            <button class="btn btn-secondary btn-sm" data-wk="add-rest">${esc(t('addRest'))}</button>
            <button class="btn btn-primary btn-sm" data-wk="skip-rest">${esc(t('skipRest'))}</button>
          </div>
        </div>
      `;
    }
  }

  function updateWorkTimerDOM() {
    const valEl = document.getElementById('wk-work-val');
    const btnEl = document.getElementById('wk-work-btn');
    if (!activeSession) return;
    const cur = activeSession.plan.items[activeSession.idx];
    const activeSet = cur?.sets?.find((st) => !st.done) || cur?.sets?.[0];
    const defaultSec = activeSet?.durationSec || cur?.ex?.durationSec || 45;
    if (valEl) valEl.textContent = `${activeSession.workLeft > 0 ? activeSession.workLeft : defaultSec} s`;
    if (btnEl) btnEl.textContent = activeSession.workRunning ? `⏸ ${t('timerPause')}` : `▶ ${t('timerStart')}`;
  }

  function runRestTicker() {
    if (!activeSession || !activeSession.restEndAt) return;
    if (activeSession.restTimer) clearInterval(activeSession.restTimer);
    let lastTickSec = activeSession.restLeft;
    const tick = () => {
      if (!activeSession || !activeSession.restEndAt) return;
      const left = Math.max(0, Math.ceil((activeSession.restEndAt - Date.now()) / 1000));
      if (left !== lastTickSec && left <= 3 && left >= 1) {
        AUDIO.chimeTick(state.settings.audioMode);
      }
      lastTickSec = left;
      activeSession.restLeft = left;
      if (left <= 0) {
        clearInterval(activeSession.restTimer);
        activeSession.restTimer = null;
        activeSession.restEndAt = null;
        activeSession.restLeft = 0;
        AUDIO.chimeRestEnd(state.settings.audioMode);
        updateRestSlotDOM();
        saveActiveSessionDraft();
        const cur = activeSession.plan.items[activeSession.idx];
        const allDone = cur && cur.sets.every((st) => st.done);
        if (allDone && activeSession.viewMode === 'card' && !activeSession.finished && !modal) {
          if (cur.phase === 'main' && !cur.feel) {
            activeSession.highlightFeel = true;
            saveActiveSessionDraft();
            renderWorkoutOverlay();
          } else {
            const nextAct = activeSession.idx < activeSession.plan.items.length - 1 ? 'next' : 'summary';
            advanceActiveExercise(nextAct);
          }
        }
        return;
      }
      updateRestSlotDOM();
    };
    tick();
    if (activeSession && activeSession.restEndAt) {
      activeSession.restTimer = setInterval(tick, 500);
    }
  }

  function startRestTimer(seconds) {
    if (!activeSession) return;
    if (activeSession.restTimer) clearInterval(activeSession.restTimer);
    activeSession.restLeft = seconds;
    activeSession.restEndAt = Date.now() + seconds * 1000;
    saveActiveSessionDraft();
    AUDIO.chimeRestStart(state.settings.audioMode);
    runRestTicker();
  }

  function runWorkTicker() {
    if (!activeSession || !activeSession.workEndAt) return;
    if (activeSession.workTimer) clearInterval(activeSession.workTimer);
    let lastTickSec = activeSession.workLeft;
    const tick = () => {
      if (!activeSession || !activeSession.workEndAt) return;
      const left = Math.max(0, Math.ceil((activeSession.workEndAt - Date.now()) / 1000));
      if (left !== lastTickSec && left <= 3 && left >= 1) {
        AUDIO.chimeTick(state.settings.audioMode);
      }
      lastTickSec = left;
      activeSession.workLeft = left;
      if (left <= 0) {
        clearInterval(activeSession.workTimer);
        activeSession.workTimer = null;
        activeSession.workEndAt = null;
        activeSession.workLeft = 0;
        activeSession.workRunning = false;
        AUDIO.chimeRestStart(state.settings.audioMode);
        saveActiveSessionDraft();
      }
      updateWorkTimerDOM();
    };
    tick();
    if (activeSession && activeSession.workEndAt) {
      activeSession.workTimer = setInterval(tick, 500);
    }
  }

  function toggleWorkTimer(defaultSec) {
    if (!activeSession) return;
    if (activeSession.workRunning) {
      const left = activeSession.workEndAt ? Math.max(0, Math.ceil((activeSession.workEndAt - Date.now()) / 1000)) : activeSession.workLeft;
      clearInterval(activeSession.workTimer);
      activeSession.workTimer = null;
      activeSession.workEndAt = null;
      activeSession.workLeft = left;
      activeSession.workRunning = false;
      updateWorkTimerDOM();
      saveActiveSessionDraft();
      return;
    }
    if (activeSession.workLeft <= 0) activeSession.workLeft = defaultSec;
    activeSession.workRunning = true;
    activeSession.workEndAt = Date.now() + activeSession.workLeft * 1000;
    saveActiveSessionDraft();
    AUDIO.chimeRestEnd(state.settings.audioMode);
    runWorkTicker();
  }

  function syncActiveTimersFromClock() {
    if (!activeSession) return;
    if (activeSession.restEndAt) runRestTicker();
    if (activeSession.workRunning && activeSession.workEndAt) runWorkTicker();
    if (activeSession.saunaTimerEndAt) runSaunaTicker();
  }

  function advanceActiveExercise(targetAction) {
    if (!activeSession) return;
    stopWorkTimer();
    activeSession.highlightFeel = false;
    if (targetAction === 'summary') {
      clearSessionTimers();
      activeSession.restEndAt = null;
      activeSession.restLeft = 0;
      activeSession.workEndAt = null;
      activeSession.finished = true;
      saveActiveSessionDraft();
      AUDIO.chimeVictory(state.settings.audioMode);
      renderWorkoutOverlay();
    } else if (activeSession.idx < activeSession.plan.items.length - 1) {
      activeSession.idx += 1;
      saveActiveSessionDraft();
      const nextEx = activeSession.plan.items[activeSession.idx]?.ex;
      if (nextEx) AUDIO.speakExercise(loc(nextEx.name), state.settings.audioMode, lang());
      renderWorkoutOverlay();
    }
  }

  function renderWorkoutOverlay() {
    const snap = captureScrollState();
    const root = document.getElementById('workout-root');
    if (!activeSession) { root.innerHTML = ''; return; }

    const s = activeSession;
    const plan = s.plan;
    const items = plan.items;

    if (s.finished) {
      const elapsedMin = Math.round((Date.now() - new Date(s.startedAt).getTime()) / 60000);
      const displayMin = elapsedMin >= 5 ? elapsedMin : plan.estDurationMin;
      const doneSets = items.reduce((sum, it) => sum + it.sets.filter((st) => st.done).length, 0);
      const totalAllSets = items.reduce((sum, it) => sum + it.sets.length, 0);
      const totalVol = Math.round(items.reduce((sum, it) => sum + it.sets.reduce((sv, st) => sv + (st.done && st.weight ? Number(st.weight) * Number(st.reps || 1) : 0), 0), 0));
      const adaptive = BRAIN.computeAdaptiveRhythm(state);
      const wkStats = BRAIN.computeWeeklyStats(state.workouts, adaptive.weeklyGoal);
      const confettiColors = ['#14b8a6', '#f59e0b', '#ff6347', '#3b82f6', '#8b5cf6', '#a3e635'];
      const confettiHtml = Array.from({ length: 24 }, (_, i) => {
        const left = (i * 4.2 + (i % 3) * 1.4) % 98;
        const delay = ((i % 7) * 0.14).toFixed(2);
        const dur = (2.2 + (i % 5) * 0.35).toFixed(2);
        const rot = 220 + (i % 6) * 90;
        return `<span class="confetti-piece" style="left:${left}%; background:${confettiColors[i % confettiColors.length]}; --delay:${delay}s; --dur:${dur}s; --rot:${rot}deg;"></span>`;
      }).join('');

      const saunaTypes = ['finnish', 'steam', 'infra', 'bio'];
      const coolTypes = ['shower', 'plunge', 'air'];
      const lastHeat = s.saunaCycles[s.saunaCycles.length - 1]?.heatMin || 12;

      root.innerHTML = `
        <div class="workout-overlay">
          <div class="workout-inner" style="margin-top:12px;">
            <div class="card card-hero celebration-card">
              <div class="confetti-stage">${confettiHtml}</div>
              <div class="trophy-orb" aria-hidden="true">🏆</div>
              <div class="title-with-info" style="justify-content:center; margin-bottom:6px;">
                <h1 class="hero-title" style="font-size:27px;">${esc(t('workoutSummaryTitle'))}</h1>
                ${infoBtn('workoutSummaryInfo')}
              </div>
              <p class="muted small" style="margin:0 0 6px; max-width:420px;">${esc(t('workoutSummarySubtitle'))}</p>

              <div class="celebration-grid">
                <div class="celebration-stat">
                  <div class="celebration-stat-val">⏱ ${displayMin} min</div>
                  <div class="celebration-stat-lbl">${esc(t('kpiMinutes'))}</div>
                </div>
                <div class="celebration-stat">
                  <div class="celebration-stat-val">🔥 ~${plan.estCalories}</div>
                  <div class="celebration-stat-lbl">${esc(t('kpiCalories'))}</div>
                </div>
                <div class="celebration-stat">
                  <div class="celebration-stat-val">${doneSets || totalAllSets}/${totalAllSets}</div>
                  <div class="celebration-stat-lbl">${esc(t('celebrationSets'))}</div>
                </div>
                <div class="celebration-stat">
                  <div class="celebration-stat-val">${totalVol > 0 ? `${totalVol} kg` : `${wkStats.thisWeekCount + 1}/${wkStats.weeklyGoal}`}</div>
                  <div class="celebration-stat-lbl">${esc(totalVol > 0 ? t('celebrationVolume') : t('celebrationWeekGoal'))}</div>
                </div>
              </div>

              <!-- Optional Sauna & Cooling Recovery Tracker -->
              <div class="sauna-card">
                <div class="toggle-row" style="padding:0;">
                  <div class="title-with-info">
                    <strong style="font-size:14.5px;">♨ ${esc(t('saunaToggleLabel'))}</strong>
                    ${infoBtn('saunaInfo')}
                  </div>
                  <label class="switch">
                    <input type="checkbox" id="wk-sauna-toggle" ${s.saunaEnabled ? 'checked' : ''} />
                    <span class="switch-slider"></span>
                  </label>
                </div>

                ${s.saunaEnabled ? `
                  <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border);">
                    <div class="small muted" style="font-weight:600; margin-bottom:7px;">${esc(t('saunaTypeLabel'))}</div>
                    <div class="chips-wrap" style="margin-bottom:12px;">
                      ${saunaTypes.map((st) => `
                        <button type="button" class="chip ${s.saunaType === st ? 'selected' : ''}" data-sauna-type="${st}">${esc(t('sauna_' + st))}</button>
                      `).join('')}
                    </div>

                    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:12px; background:var(--bg-soft); border:1px solid var(--border); margin-bottom:10px;">
                      <div class="display tabular" id="wk-sauna-timer-val" style="font-size:22px; font-weight:800;">${s.saunaTimerSec > 0 ? `${String(Math.floor(s.saunaTimerSec / 60)).padStart(2, '0')}:${String(s.saunaTimerSec % 60).padStart(2, '0')}` : `${String(lastHeat).padStart(2, '0')}:00`}</div>
                      <button type="button" class="btn btn-secondary btn-sm" id="wk-sauna-timer-btn" data-wk="toggle-sauna-timer">
                        ${s.saunaTimer ? `■ ${esc(t('saunaTimerStop'))}` : `▶ ${esc(t('saunaTimerStart'))}`}
                      </button>
                    </div>

                    ${s.saunaCycles.map((cy, ci) => `
                      <div class="sauna-cycle-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                          <strong class="small">${ci + 1}. ${esc(t('saunaCycleLabel'))}</strong>
                          ${s.saunaCycles.length > 1 ? `<button type="button" class="icon-circle" style="width:26px;height:26px;font-size:11px;" data-sauna-remove="${ci}">✕</button>` : ''}
                        </div>
                        <div class="set-card-row" style="background:transparent; border:none; padding:0; margin-bottom:8px;">
                          <div class="stepper">
                            <button type="button" class="step-btn" data-sauna-step="heatMin" data-ci="${ci}" data-delta="-1">−</button>
                            <div class="step-val-wrap">
                              <span class="step-lbl">${esc(t('saunaHeatMin'))}</span>
                              <span class="step-input" style="display:block;">${cy.heatMin}</span>
                            </div>
                            <button type="button" class="step-btn" data-sauna-step="heatMin" data-ci="${ci}" data-delta="1">+</button>
                          </div>
                          <div class="stepper">
                            <button type="button" class="step-btn" data-sauna-step="coolMin" data-ci="${ci}" data-delta="-1">−</button>
                            <div class="step-val-wrap">
                              <span class="step-lbl">${esc(t('saunaCoolMin'))}</span>
                              <span class="step-input" style="display:block;">${cy.coolMin}</span>
                            </div>
                            <button type="button" class="step-btn" data-sauna-step="coolMin" data-ci="${ci}" data-delta="1">+</button>
                          </div>
                          <div class="stepper">
                            <button type="button" class="step-btn" data-sauna-step="restMin" data-ci="${ci}" data-delta="-2">−</button>
                            <div class="step-val-wrap">
                              <span class="step-lbl">${esc(t('saunaRestMin'))}</span>
                              <span class="step-input" style="display:block;">${cy.restMin}</span>
                            </div>
                            <button type="button" class="step-btn" data-sauna-step="restMin" data-ci="${ci}" data-delta="2">+</button>
                          </div>
                        </div>
                        <div class="chips-wrap">
                          ${coolTypes.map((ct) => `
                            <button type="button" class="chip ${cy.coolType === ct ? 'selected' : ''}" data-sauna-cool="${ct}" data-ci="${ci}" style="padding:5px 10px; font-size:12px;">${esc(t('cool_' + ct))}</button>
                          `).join('')}
                        </div>
                      </div>
                    `).join('')}

                    <div style="margin-top:10px;">
                      <button type="button" class="btn btn-secondary btn-sm" data-wk="sauna-add-cycle">${esc(t('saunaAddCycle'))}</button>
                    </div>
                  </div>
                ` : ''}
              </div>

              <button class="btn btn-primary" style="width:100%; margin-top:18px;" data-wk="save-finish">${esc(t('saveAndClose'))}</button>
            </div>
          </div>
        </div>
      `;
      restoreScrollState(snap, { skipWindow: true, skipModal: true });
      return;
    }

    const cur = items[s.idx];
    const ex = cur.ex;
    const totalDoneSets = items.reduce((sum, it) => sum + it.sets.filter((st) => st.done).length, 0);
    const totalSets = items.reduce((sum, it) => sum + it.sets.length, 0);
    const pct = totalSets ? Math.round((totalDoneSets / totalSets) * 100) : 0;
    const demoVisible = !s.hiddenDemoIds.has(cur.id); // VISIBLE BY DEFAULT!
    const defaultSec = cur.sets[0]?.durationSec || ex.durationSec || 45;
    const wStep = ex.weightStep || 1;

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
                        <div class="soft" style="font-size:11px; text-transform:uppercase;">${esc(t('phase_' + it.phase))}${it.deferred ? ` · ⏳ ${esc(t('deferredBadge'))}` : ''}</div>
                        <div class="ex-name">${i + 1}. ${esc(loc(it.ex.name))}</div>
                        <div class="ex-meta tabular">${doneCount}/${it.sets.length}</div>
                      </div>
                      <button class="btn btn-secondary btn-sm" data-wk="jump" data-idx="${i}">→</button>
                    </div>
                  </div>
                `;
              }).join('')}
              <div style="margin-top:14px;">
                <button class="btn btn-primary" style="width:100%;" data-wk="try-finish">${esc(t('finishWorkout'))}</button>
              </div>
            </div>
          ` : `
            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                <span class="card-kicker" style="margin:0;">${s.idx + 1}/${items.length} · ${esc(t('phase_' + cur.phase))}${cur.deferred ? ` · ⏳ ${esc(t('deferredBadge'))}` : ''}</span>
                <span class="soft small">${(ex.muscles || []).map((m) => esc(t('m_' + m))).join(' · ')}</span>
              </div>

              <h2 style="font-size:21px; margin-bottom:10px;">${esc(loc(ex.name))}</h2>

              <div class="btn-row" style="margin-bottom:8px;">
                <button class="pill-btn ${demoVisible ? 'active' : ''}" data-wk="toggle-demo" data-id="${esc(cur.id)}">
                  ${esc(demoVisible ? t('btnHideDemo') : t('btnDemoToggle'))}
                </button>
                <button class="pill-btn" data-wk="open-swap" data-idx="${s.idx}">
                  ⇄ ${esc(t('btnSwapBusy'))}
                </button>
                ${isGymOrMachineEx(plan, ex) ? `
                  <button class="pill-btn" data-wk="open-busy" data-idx="${s.idx}">
                    ⏳ ${esc(t('btnMachineBusy'))}
                  </button>
                ` : ''}
              </div>

              <!-- Always-visible clean 2-joint vector animation demo -->
              ${demoVisible ? renderPhotoDemo(ex) : ''}

              ${cur.advice && cur.advice.tip && cur.phase === 'main' ? `
                <div class="nudge-box">↗ ${esc(cur.advice.tip)}</div>
              ` : ''}

              ${ex.timed ? `
                <div style="margin:12px 0; padding:11px 14px; border-radius:13px; background:var(--bg-soft); border:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; gap:10px;">
                  <div class="display tabular" id="wk-work-val" style="font-size:26px; font-weight:800;">${s.workLeft > 0 ? `${s.workLeft} s` : `${defaultSec} s`}</div>
                  <button class="btn btn-secondary btn-sm" id="wk-work-btn" data-wk="toggle-work-timer" data-sec="${defaultSec}">
                    ${s.workRunning ? `⏸ ${esc(t('timerPause'))}` : `▶ ${esc(t('timerStart'))}`}
                  </button>
                </div>
              ` : ''}

              <!-- Touch-Friendly [-] Value [+] Stepper Controls for every set! -->
              <div style="margin-top:12px;" class="${s.highlightFeel ? 'feel-highlight' : ''}">
                ${cur.sets.map((st, si) => `
                  <div class="set-card-row ${st.done ? 'done' : ''}">
                    <span class="set-num">#${si + 1}</span>
                    ${ex.weighted ? `
                      <div class="stepper">
                        <button type="button" class="step-btn" data-wk-step="weight" data-si="${si}" data-delta="${-wStep}" aria-label="-">−</button>
                        <div class="step-val-wrap">
                          <span class="step-lbl">${esc(t('weightKg'))}</span>
                          <input class="step-input" type="number" step="0.5" min="0" value="${st.weight}" data-wk-set-weight="${si}" />
                        </div>
                        <button type="button" class="step-btn" data-wk-step="weight" data-si="${si}" data-delta="${wStep}" aria-label="+">+</button>
                      </div>
                    ` : ''}

                    ${ex.timed ? `
                      <div class="stepper">
                        <button type="button" class="step-btn" data-wk-step="sec" data-si="${si}" data-delta="-5" aria-label="-">−</button>
                        <div class="step-val-wrap">
                          <span class="step-lbl">${esc(t('secondsLabel'))}</span>
                          <input class="step-input" type="number" step="5" min="5" value="${st.durationSec}" data-wk-set-sec="${si}" />
                        </div>
                        <button type="button" class="step-btn" data-wk-step="sec" data-si="${si}" data-delta="5" aria-label="+">+</button>
                      </div>
                    ` : `
                      <div class="stepper">
                        <button type="button" class="step-btn" data-wk-step="reps" data-si="${si}" data-delta="-1" aria-label="-">−</button>
                        <div class="step-val-wrap">
                          <span class="step-lbl">${esc(t('repsLabel'))}${ex.perSide ? ' / str.' : ''}</span>
                          <input class="step-input" type="number" step="1" min="1" value="${st.reps}" data-wk-set-reps="${si}" />
                        </div>
                        <button type="button" class="step-btn" data-wk-step="reps" data-si="${si}" data-delta="1" aria-label="+">+</button>
                      </div>
                    `}

                    <button class="btn ${st.done ? 'btn-primary' : 'btn-secondary'} btn-sm" style="min-width:74px; height:38px;" data-wk="toggle-set" data-si="${si}">
                      ${st.done ? '✓' : esc(t('doneSet'))}
                    </button>
                  </div>
                `).join('')}

                ${cur.phase === 'main' ? `
                  <div style="margin-top:12px;">
                    <div class="title-with-info">
                      <span class="soft small">${esc(t('feelPrompt'))}</span>
                      ${infoBtn('feelInfo')}
                    </div>
                    <div class="feel-row">
                      ${[['easy', t('feelEasy')], ['ok', t('feelJustRight')], ['hard', t('feelHard')]].map(([f, lbl]) => `
                        <button class="feel-btn ${cur.feel === f ? 'active' : ''}" data-wk="set-feel" data-feel="${f}">${esc(lbl)}</button>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>

            <div class="btn-row" style="justify-content:space-between;">
              <button class="btn btn-secondary" ${s.idx === 0 ? 'disabled style="opacity:0.4;"' : ''} data-wk="prev">← ${esc(t('prevExercise'))}</button>
              ${s.idx < items.length - 1
                ? `<button class="btn btn-primary" data-wk="try-next">${esc(t('nextExercise'))} →</button>`
                : `<button class="btn btn-primary" data-wk="try-finish">✓ ${esc(t('finishWorkout'))}</button>`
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
    if (!modal) { lastRenderedModalType = null; root.innerHTML = ''; return; }
    const sameModalType = modal.type === lastRenderedModalType;
    lastRenderedModalType = modal.type;

    let body = '';
    if (modal.type === 'google-setup') {
      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">${esc(t('googleSetupTitle'))}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <p class="muted small" style="margin:0 0 16px; line-height:1.6;">${esc(t('googleSetupBody'))}</p>
        <div class="btn-row">
          <button class="btn btn-primary btn-sm" data-action="open-profile-setup-from-modal">${esc(t('welcomeFillProfile'))}</button>
          <button class="btn btn-secondary btn-sm" data-action="close-modal">${esc(t('close'))}</button>
        </div>
      `;
    } else if (modal.type === 'logout-confirm') {
      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">${esc(t('logoutBtn'))}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <p class="muted small" style="margin:0 0 16px;">${esc(t('logoutConfirm'))}</p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <button class="btn btn-secondary" data-modal-act="confirm-logout" data-clear="0">${esc(t('logoutKeepLocal'))}</button>
          <button class="btn btn-danger" data-modal-act="confirm-logout" data-clear="1">${esc(t('logoutClearLocal'))}</button>
        </div>
      `;
    } else if (modal.type === 'incomplete-check') {
      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">${esc(t('incompletePromptTitle'))}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <p class="muted small" style="margin:0 0 16px;">${esc(t('incompletePromptBody'))}</p>
        <div class="btn-row">
          <button class="btn btn-primary" style="flex:1;" data-modal-act="incomplete-return">${esc(t('incompleteYesReturn'))}</button>
          <button class="btn btn-secondary" style="flex:1;" data-modal-act="incomplete-continue" data-target="${esc(modal.data.target)}">${esc(t('incompleteNoContinue'))}</button>
        </div>
      `;
    } else if (modal.type === 'preview') {
      const plan = modal.data.plan;
      const openIds = modal.data.openIds || new Set();
      const phases = ['warmup', 'main', 'finisher', 'cooldown'];
      body = `
        <div class="modal-head">
          <div class="title-with-info">
            <h2 style="font-size:19px;">${esc(t('previewTitle'))}</h2>
            ${infoBtn('previewInfo')}
          </div>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <div class="chips-wrap" style="margin-bottom:10px;">
          <span class="badge badge-accent">${esc(plan.env === 'gym' ? t('envGym') : t('envHome'))}</span>
          <span class="badge tabular">⏱ ~${plan.estDurationMin} min</span>
          <span class="badge tabular">🔥 ~${plan.estCalories} kcal</span>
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
                    <div style="cursor:pointer; flex:1;" data-modal-act="toggle-preview-demo" data-id="${esc(ex.id)}">
                      <div class="ex-name">${esc(loc(ex.name))}</div>
                      <div class="ex-meta tabular">${esc(detail)}</div>
                    </div>
                    <button class="icon-circle" data-modal-act="preview-swap" data-idx="${idx}" title="${esc(t('btnSwapBusy'))}">⇄</button>
                  </div>
                  ${isOpen ? renderPhotoDemo(ex) : ''}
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
    } else if (modal.type === 'confirm-action') {
      const { title, message, confirmLabel, cancelLabel, danger } = modal.data;
      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">${esc(title)}</h2>
          <button class="icon-circle" data-action="close-modal" aria-label="Close">✕</button>
        </div>
        <p class="muted" style="margin-bottom:18px; line-height:1.5;">${esc(message)}</p>
        <div class="btn-row" style="justify-content:flex-end;">
          <button class="btn btn-secondary" data-action="close-modal">${esc(cancelLabel || (lang() === 'en' ? 'Keep' : 'Zostať'))}</button>
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-modal-act="exec-confirm">${esc(confirmLabel || (lang() === 'en' ? 'Confirm' : 'Potvrdiť'))}</button>
        </div>
      `;
    } else if (modal.type === 'busy-machine') {
      const { currentEx, alts, idx } = modal.data;
      body = `
        <div class="modal-head">
          <div class="title-with-info">
            <h2 style="font-size:19px;">⏳ ${esc(t('busyTitle'))}</h2>
            ${infoBtn('busyInfo')}
          </div>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <div class="small muted" style="margin-bottom:12px;">${esc(loc(currentEx.name))}</div>

        <div class="busy-defer-card" data-modal-act="defer-busy" data-idx="${idx}">
          <div style="font-weight:700; font-size:15px; color:var(--accent-strong); margin-bottom:3px;">⏳ ${esc(t('busyDeferTitle'))}</div>
          <div class="small muted">${esc(t('busyDeferDesc'))}</div>
        </div>

        <div class="small" style="font-weight:700; margin-bottom:6px;">⇄ ${esc(t('busyReplaceTitle'))}</div>
        <div class="soft small" style="margin-bottom:8px;">${esc(t('busyReplaceDesc'))}</div>
        ${alts.length === 0 ? `<p class="muted small">${esc(t('swapNone'))}</p>` : alts.map((alt) => `
          <div class="ex-list-item" style="cursor:pointer;" data-modal-act="confirm-swap" data-id="${esc(alt.id)}" data-source="active" data-idx="${idx}">
            <div class="ex-list-head">
              <div>
                <div class="ex-name">${esc(loc(alt.name))}</div>
                <div class="ex-meta">${(alt.muscles || []).map((m) => esc(t('m_' + m))).join(', ')} · ${(alt.equipment || []).map((eq) => esc(t('eq_' + eq))).join(', ')}</div>
              </div>
              <span class="badge badge-accent">✓</span>
            </div>
          </div>
        `).join('')}
      `;
    } else if (modal.type === 'swap') {
      const { currentEx, alts, source, idx } = modal.data;
      body = `
        <div class="modal-head">
          <div class="title-with-info">
            <h2 style="font-size:19px;">${esc(t('swapTitle'))}</h2>
            ${infoBtn('swapInfo')}
          </div>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <div class="small muted" style="margin-bottom:10px;">${esc(loc(currentEx.name))} →</div>
        ${alts.length === 0 ? `<p class="muted small">${esc(t('swapNone'))}</p>` : alts.map((alt) => `
          <div class="ex-list-item" style="cursor:pointer;" data-modal-act="confirm-swap" data-id="${esc(alt.id)}" data-source="${source}" data-idx="${idx}">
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
            <h2 style="font-size:19px;">${esc(loc(ex.name))}</h2>
            <div class="soft small">${(ex.muscles || []).map((m) => esc(t('m_' + m))).join(', ')} · ${(ex.equipment || []).map((eq) => esc(t('eq_' + eq))).join(', ')}</div>
          </div>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        ${renderPhotoDemo(ex)}
        <div style="margin-top:14px;">
          <strong class="small">${esc(t('yourHistory'))}</strong>
          ${history.length === 0 ? `<p class="soft small" style="margin-top:6px;">${esc(t('noExerciseHistory'))}</p>` : `
            <div style="margin-top:8px;">
              ${history.slice(0, 6).map((h) => `
                <div class="ex-list-item" style="padding:8px 12px; background:var(--bg-soft);">
                  <div class="ex-list-head">
                    <span class="small muted tabular">${esc(h.date)}</span>
                    <strong class="small tabular">${h.sets}× ${h.reps ? `${h.reps} op.` : ''}${h.weight ? ` · ${h.weight} kg` : ''}</strong>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    } else if (modal.type === 'edit-history') {
      const w = (state.workouts || []).find((x) => x.id === modal.data.id);
      if (!w) { modal = null; return; }
      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">${lang() === 'en' ? 'Edit activity' : 'Upraviť / premenovať aktivitu'}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <form id="edit-history-form" data-id="${esc(w.id)}">
          <div class="field">
            <label>${esc(t('activityTitle'))}</label>
            <input class="input" name="title" required value="${esc(loc(w.title))}" placeholder="${lang() === 'en' ? 'e.g. Floorball, Running...' : 'napr. Florbal, Beh, Turistika...'}" />
          </div>
          <div class="grid-2">
            <div class="field">
              <label>${lang() === 'en' ? 'Category' : 'Kategória'}</label>
              <select class="input" name="env">
                <option value="other" ${w.env === 'other' ? 'selected' : ''}>${esc(t('envOther'))}</option>
                <option value="home" ${w.env === 'home' ? 'selected' : ''}>${esc(t('envHome'))}</option>
                <option value="gym" ${w.env === 'gym' ? 'selected' : ''}>${esc(t('envGym'))}</option>
              </select>
            </div>
            <div class="field">
              <label>${lang() === 'en' ? 'Distance (km)' : 'Vzdialenosť (km)'}</label>
              <input class="input tabular" type="number" step="0.01" min="0" name="distanceKm" value="${w.distanceKm ?? ''}" />
            </div>
          </div>
          <div class="grid-3">
            <div class="field">
              <label>${esc(t('kpiMinutes'))}</label>
              <input class="input tabular" type="number" min="1" name="durationMin" value="${w.durationMin || 30}" />
            </div>
            <div class="field">
              <label>${esc(t('kpiCalories'))}</label>
              <input class="input tabular" type="number" min="0" name="calories" value="${w.calories || 0}" />
            </div>
            <div class="field">
              <label>${esc(t('kpiAvgHr'))}</label>
              <input class="input tabular" type="number" min="40" max="220" name="avgHr" value="${w.avgHr ?? ''}" />
            </div>
          </div>
          <div class="btn-row" style="justify-content:flex-end; margin-top:12px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">${lang() === 'en' ? 'Close' : 'Zavrieť'}</button>
            <button type="submit" class="btn btn-primary btn-sm">${lang() === 'en' ? 'Save' : 'Uložiť'}</button>
          </div>
        </form>
      `;
    } else if (modal.type === 'body-measure') {
      const today = new Date().toISOString().slice(0, 10);
      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">📏 ${lang() === 'en' ? 'New body measurement' : 'Nové meranie tela'}</h2>
          <button class="icon-circle" data-action="close-modal">✕</button>
        </div>
        <form id="body-measure-form">
          <div class="field">
            <label>${lang() === 'en' ? 'Date' : 'Dátum'}</label>
            <input class="input tabular" type="date" name="date" required value="${today}" />
          </div>
          <div class="soft small" style="font-weight:700; margin:10px 0 6px;">${lang() === 'en' ? 'Scale / InBody composition (all optional)' : 'Váha a zloženie tela / InBody (všetko voliteľné)'}</div>
          <div class="grid-3">
            <div class="field"><label>${lang() === 'en' ? 'Weight (kg)' : 'Hmotnosť (kg)'}</label><input class="input tabular" type="number" step="0.1" name="weightKg" placeholder="62.5" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Body fat (%)' : 'Tuk (%)'}</label><input class="input tabular" type="number" step="0.1" name="bodyFatPct" placeholder="24.0" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Muscle (kg)' : 'Svaly (kg)'}</label><input class="input tabular" type="number" step="0.1" name="muscleKg" placeholder="26.5" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Visceral fat' : 'Viscerálny tuk'}</label><input class="input tabular" type="number" step="1" name="visceralFat" placeholder="4" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Water (%)' : 'Voda (%)'}</label><input class="input tabular" type="number" step="0.1" name="waterPct" placeholder="55.0" /></div>
            <div class="field"><label>BMR (kcal)</label><input class="input tabular" type="number" step="1" name="bmrKcal" placeholder="1420" /></div>
          </div>
          <div class="soft small" style="font-weight:700; margin:10px 0 6px;">${lang() === 'en' ? 'Tape circumferences (cm, optional)' : 'Obvody tela metrom (cm, voliteľné)'}</div>
          <div class="grid-3">
            <div class="field"><label>${lang() === 'en' ? 'Chest' : 'Hrudník'}</label><input class="input tabular" type="number" step="0.5" name="chestCm" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Waist' : 'Pás'}</label><input class="input tabular" type="number" step="0.5" name="waistCm" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Hips' : 'Boky'}</label><input class="input tabular" type="number" step="0.5" name="hipsCm" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Thigh' : 'Stehno'}</label><input class="input tabular" type="number" step="0.5" name="thighCm" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Arm / Biceps' : 'Rameno'}</label><input class="input tabular" type="number" step="0.5" name="armCm" /></div>
            <div class="field"><label>${lang() === 'en' ? 'Calf' : 'Lýtko'}</label><input class="input tabular" type="number" step="0.5" name="calfCm" /></div>
          </div>
          <div class="btn-row" style="justify-content:flex-end; margin-top:12px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="close-modal">${lang() === 'en' ? 'Close' : 'Zavrieť'}</button>
            <button type="submit" class="btn btn-primary btn-sm">${lang() === 'en' ? 'Save' : 'Uložiť'}</button>
          </div>
        </form>
      `;
    } else if (modal.type === 'log-other') {
      const nowLocal = modal.data?.date ? `${modal.data.date}T17:30` : new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      const isWatch = Boolean(modal.data?.isWatch);
      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">${esc(t('logOtherTitle'))}</h2>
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
              <input class="input tabular" name="duration" type="number" min="5" max="300" required value="50" />
            </div>
          </div>
          <div class="grid-3">
            <div class="field">
              <label>${esc(t('activityCalories'))}</label>
              <input class="input tabular" name="calories" type="number" min="10" max="3000" value="340" />
            </div>
            <div class="field">
              <label>${esc(t('activityAvgHr'))}</label>
              <input class="input tabular" name="avgHr" type="number" min="40" max="220" placeholder="135" />
            </div>
            <div class="field">
              <label>${esc(t('activityMaxHr'))}</label>
              <input class="input tabular" name="maxHr" type="number" min="40" max="230" placeholder="165" />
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
      // Custom routine builder WITH live search + environment + muscle filters!
      const selectedIds = modal.data.selectedIds || new Set();
      const env = modal.data.env || 'all';
      const muscle = modal.data.muscle || 'all';
      const searchQ = normalizeStr(modal.data.search || '');
      const pool = getExercises().filter((e) => {
        if (env === 'home' && e.env === 'gym') return false;
        if (env === 'gym' && e.env === 'home') return false;
        if (muscle !== 'all' && !(e.muscles || []).includes(muscle)) return false;
        if (searchQ) {
          const hay = normalizeStr(`${e.name.sk} ${e.name.en} ${(e.equipment || []).join(' ')}`);
          if (!hay.includes(searchQ)) return false;
        }
        return true;
      }).slice(0, 80);

      body = `
        <div class="modal-head">
          <h2 style="font-size:19px;">${esc(t('plansCreateBtn'))}</h2>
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
              <button type="button" class="${env === 'all' ? 'active' : ''}" data-modal-act="cp-env" data-val="all">${esc(t('filterAll'))}</button>
              <button type="button" class="${env === 'home' ? 'active' : ''}" data-modal-act="cp-env" data-val="home">${esc(t('envHome'))}</button>
              <button type="button" class="${env === 'gym' ? 'active' : ''}" data-modal-act="cp-env" data-val="gym">${esc(t('envGym'))}</button>
            </div>
          </div>
          <div class="field">
            <input id="cp-search-input" class="input" type="search" value="${esc(modal.data.search || '')}" placeholder="${esc(t('searchPlaceholder'))}" style="margin-bottom:8px;" />
            <div class="chips-wrap" style="margin-bottom:8px;">
              <button type="button" class="chip ${muscle === 'all' ? 'selected' : ''}" data-modal-act="cp-muscle" data-val="all">${esc(t('filterAllMuscles'))}</button>
              ${BRAIN.ALL_MUSCLES.map((m) => `
                <button type="button" class="chip ${muscle === m ? 'selected' : ''}" data-modal-act="cp-muscle" data-val="${m}">${esc(t('m_' + m))}</button>
              `).join('')}
            </div>
            <label>${esc(t('customPlanPick'))} (${selectedIds.size})</label>
            <div class="chips-wrap" data-scroll-box="cp-picker" style="max-height:220px; overflow-y:auto; padding:4px 0;">
              ${pool.map((ex) => `
                <button type="button" class="chip ${selectedIds.has(ex.id) ? 'selected' : ''}" data-modal-act="cp-toggle-ex" data-id="${esc(ex.id)}">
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
    }

    root.innerHTML = `
      <div class="modal-backdrop" data-backdrop="1">
        <div class="modal-card">${body}</div>
      </div>
    `;
    if (sameModalType) restoreScrollState(snap, { skipWindow: true, skipWorkout: true });
  }

  function render() {
    const snap = captureScrollState();
    applyAppearance();
    const root = document.getElementById('app');
    if (screen === 'welcome') root.innerHTML = renderWelcome();
    else if (screen === 'profile') root.innerHTML = renderProfileOnboardingPage();
    else root.innerHTML = renderAppShell();
    renderModal();
    renderWorkoutOverlay();
    renderInfoCard();
    restoreScrollState(snap);
  }

  // ===================== GLOBAL EVENT DELEGATION =====================
  document.addEventListener('click', async (e) => {
    const target = e.target;

    // Soft info (i) popover button
    const infoEl = target.closest('[data-info-key]');
    if (infoEl) {
      e.stopPropagation();
      activeInfoText = t(infoEl.dataset.infoKey);
      renderInfoCard();
      return;
    }

    if (target.dataset && target.dataset.infoBackdrop) {
      activeInfoText = null;
      renderInfoCard();
      return;
    }

    if (target.dataset && target.dataset.backdrop) {
      modal = null;
      renderModal();
      return;
    }

    // Main 5-tab navigation
    const tabBtn = target.closest('[data-tab]');
    if (tabBtn) {
      activeTab = tabBtn.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Progress sub-tabs (Statistics vs History)
    const pSub = target.closest('[data-progress-sub]');
    if (pSub) { progressSubTab = pSub.dataset.progressSub; render(); return; }

    const hFilt = target.closest('[data-history-filter]');
    if (hFilt) { historyFilter = hFilt.dataset.historyFilter; render(); return; }

    // Profile interactive chips
    const pfGender = target.closest('[data-pf-gender]');
    if (pfGender) { syncDraftProfileInputs(); state.profile.gender = pfGender.dataset.pfGender; render(); return; }
    const pfAuto = target.closest('[data-pf-autonomy]');
    if (pfAuto) {
      syncDraftProfileInputs();
      state.profile.autonomy = pfAuto.dataset.pfAutonomy;
      hybridFocus = null;
      await persist();
      refreshProposed();
      render();
      return;
    }
    const pfGoal = target.closest('[data-pf-goal]');
    if (pfGoal) {
      syncDraftProfileInputs();
      if (pfGoal.dataset.pfGoal === 'auto') { state.profile.weeklyGoalAuto = true; }
      else { state.profile.weeklyGoalAuto = false; state.profile.weeklyGoal = Number(pfGoal.dataset.pfGoal); }
      render();
      return;
    }
    const pfDur = target.closest('[data-pf-dur]');
    if (pfDur) {
      syncDraftProfileInputs();
      if (pfDur.dataset.pfDur === 'auto') { state.profile.durationAuto = true; }
      else { state.profile.durationAuto = false; state.profile.targetDuration = Number(pfDur.dataset.pfDur); }
      render();
      return;
    }
    const pfHomeEq = target.closest('[data-pf-home-eq]');
    if (pfHomeEq) {
      syncDraftProfileInputs();
      const eq = pfHomeEq.dataset.pfHomeEq;
      const list = new Set(state.profile.homeEquipment || []);
      if (list.has(eq)) list.delete(eq); else list.add(eq);
      state.profile.homeEquipment = Array.from(list); // Empty [] = bodyweight automatically!
      render();
      return;
    }
    const pfCardioEq = target.closest('[data-pf-cardio-eq]');
    if (pfCardioEq) {
      syncDraftProfileInputs();
      const eq = pfCardioEq.dataset.pfCardioEq;
      const list = new Set(state.profile.gymCardioMachines || []);
      if (list.has(eq)) list.delete(eq); else list.add(eq);
      state.profile.gymCardioMachines = Array.from(list);
      render();
      return;
    }
    const pfRemCustom = target.closest('[data-pf-remove-custom-eq]');
    if (pfRemCustom) {
      syncDraftProfileInputs();
      const val = pfRemCustom.dataset.pfRemoveCustomEq;
      state.profile.customHomeEquipment = (state.profile.customHomeEquipment || []).filter((x) => x !== val);
      render();
      return;
    }
    const pfGymEq = target.closest('[data-pf-gym-eq]');
    if (pfGymEq) {
      syncDraftProfileInputs();
      const eq = pfGymEq.dataset.pfGymEq;
      const list = new Set(state.profile.gymEquipment || []);
      if (list.has(eq)) list.delete(eq); else list.add(eq);
      state.profile.gymEquipment = Array.from(list);
      render();
      return;
    }

    // Library filters
    const lf = target.closest('[data-lib-filter]');
    if (lf) { libFilter = lf.dataset.libFilter; libVisibleCount = 40; render(); return; }
    const lm = target.closest('[data-lib-muscle]');
    if (lm) { libMuscle = lm.dataset.libMuscle; libVisibleCount = 40; render(); return; }
    const leq = target.closest('[data-lib-eq]');
    if (leq) { libEq = leq.dataset.libEq; libVisibleCount = 40; render(); return; }

    // Statistics controls & heatmap zoom
    const sp = target.closest('[data-stats-period]');
    if (sp) { statsPeriod = sp.dataset.statsPeriod; selectedCalDate = null; render(); return; }
    const calDay = target.closest('[data-cal-day]');
    if (calDay) {
      selectedCalDate = selectedCalDate === calDay.dataset.calDay ? null : calDay.dataset.calDay;
      render();
      return;
    }
    const zoomMonth = target.closest('[data-zoom-month]');
    if (zoomMonth) {
      statsCursor.setMonth(Number(zoomMonth.dataset.zoomMonth));
      statsPeriod = 'month';
      selectedCalDate = null;
      render();
      return;
    }
    const zoomYear = target.closest('[data-zoom-year]');
    if (zoomYear) {
      statsCursor.setFullYear(Number(zoomYear.dataset.zoomYear));
      statsPeriod = 'year';
      selectedCalDate = null;
      render();
      return;
    }

    // Main actions
    const actEl = target.closest('[data-action]');
    if (actEl) {
      const act = actEl.dataset.action;
      if (act === 'close-info') {
        activeInfoText = null;
        renderInfoCard();
      } else if (act === 'google-login-click') {
        if (serverConfig.googleConfigured) {
          window.location.href = '/auth/google';
        } else {
          modal = { type: 'google-setup', data: {} };
          renderModal();
        }
      } else if (act === 'open-profile-setup-from-modal') {
        modal = null;
        screen = 'profile';
        render();
      } else if (act === 'open-logout') {
        modal = { type: 'logout-confirm', data: {} };
        renderModal();
      } else if (act === 'toggle-lib-drawer') {
        libFilterDrawerOpen = !libFilterDrawerOpen;
        render();
      } else if (act === 'lib-load-more') {
        libVisibleCount += 50;
        render();
      } else if (act === 'pf-add-custom-gear') {
        syncDraftProfileInputs();
        const inp = document.getElementById('pf-add-gear-input');
        const val = inp ? inp.value.trim() : '';
        if (val) {
          state.profile.customHomeEquipment = Array.from(new Set([...(state.profile.customHomeEquipment || []), val]));
          render();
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
      } else if (act === 'set-theme') {
        state.settings.themeMode = actEl.dataset.val;
        await persist();
        render();
      } else if (act === 'set-palette') {
        state.settings.palette = actEl.dataset.val;
        await persist();
        render();
      } else if (act === 'set-audio') {
        state.settings.audioMode = actEl.dataset.val;
        await persist();
        render();
      } else if (act === 'test-audio') {
        AUDIO.chimeRestEnd(state.settings.audioMode === 'mute' ? 'sounds' : state.settings.audioMode);
        setTimeout(() => AUDIO.speakExercise(t('toastAudioTest'), 'hybrid', lang()), 450);
      } else if (act === 'export-json') {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tycvic-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
      } else if (act === 'drive-sync-now') {
        const ok = await persist();
        showToast(ok ? (lang() === 'en' ? '✅ Backed up to Google Drive' : '✅ Zálohované na Google Drive') : (lang() === 'en' ? '⚠️ Drive backup failed — try signing in again' : '⚠️ Záloha na Drive zlyhala — skús sa znova prihlásiť'));
      } else if (act === 'reset-demo') {
        state = STORE.enterDemo();
        refreshProposed();
        render();
      } else if (act === 'open-profile-setup') {
        state.profile.localOnly = true;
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
        modal = { type: 'custom-plan', data: { name: '', env: 'all', muscle: 'all', search: '', selectedIds: new Set() } };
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
            return { ex, id: ex.id, phase: 'main', restSec: ex.restSec || 55, advice, sets, feel: null, touched: false };
          }).filter(Boolean);
          startWorkoutSession({
            id: cp.id, env: cp.env === 'all' ? 'home' : cp.env, energy: state.settings.lastEnergy || 'normal',
            title: { sk: cp.name, en: cp.name },
            muscles: Array.from(new Set(items.flatMap((it) => it.ex.muscles || []))),
            estDurationMin: Math.max(20, items.length * 7),
            estCalories: Math.max(160, items.length * 46),
            items
          });
        }
      } else if (act === 'delete-custom-plan') {
        const pid = actEl.dataset.id;
        modal = {
          type: 'confirm-action',
          data: {
            title: lang() === 'en' ? 'Delete custom plan?' : 'Zmazať vlastnú zostavu?',
            message: lang() === 'en' ? 'This custom workout plan will be removed.' : 'Táto vlastná zostava sa natrvalo odstráni.',
            confirmLabel: lang() === 'en' ? 'Delete' : 'Zmazať',
            cancelLabel: lang() === 'en' ? 'Cancel' : 'Zrušiť',
            danger: true,
            onConfirm: async () => {
              state.customPlans = (state.customPlans || []).filter((p) => p.id !== pid);
              await persist();
              render();
            }
          }
        };
        renderModal();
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
        if (statsPeriod === 'week') statsCursor.setDate(statsCursor.getDate() - 7);
        else if (statsPeriod === 'month') statsCursor.setMonth(statsCursor.getMonth() - 1);
        else statsCursor.setFullYear(statsCursor.getFullYear() - 1);
        selectedCalDate = null;
        render();
      } else if (act === 'stats-next') {
        if (statsPeriod === 'week') statsCursor.setDate(statsCursor.getDate() + 7);
        else if (statsPeriod === 'month') statsCursor.setMonth(statsCursor.getMonth() + 1);
        else statsCursor.setFullYear(statsCursor.getFullYear() + 1);
        selectedCalDate = null;
        render();
      } else if (act === 'toggle-history-item') {
        const id = actEl.dataset.id;
        if (expandedHistoryIds.has(id)) expandedHistoryIds.delete(id);
        else expandedHistoryIds.add(id);
        render();
      } else if (act === 'delete-history-item') {
        const id = actEl.dataset.id;
        modal = {
          type: 'confirm-action',
          data: {
            title: lang() === 'en' ? 'Delete workout?' : 'Zmazať tréning z histórie?',
            message: lang() === 'en' ? 'This workout will be removed from your history and stats.' : 'Tento záznam sa natrvalo odstráni z histórie aj štatistík.',
            confirmLabel: lang() === 'en' ? 'Delete' : 'Zmazať',
            cancelLabel: lang() === 'en' ? 'Cancel' : 'Zrušiť',
            danger: true,
            onConfirm: async () => {
              state.workouts = (state.workouts || []).filter((w) => w.id !== id);
              await persist();
              refreshProposed();
              render();
            }
          }
        };
        renderModal();
      } else if (act === 'sync-google-health') {
        if (syncStatus?.running) return;
        syncStatus = {
          running: true,
          label: lang() === 'en' ? '⏳ Downloading history & heart-rate curves from Google Health...' : '⏳ Sťahujem históriu tréningov a tepové krivky z Google Health...',
          summary: ''
        };
        render();
        try {
          const res = await fetch('/api/google-health/activities');
          const json = await res.json();
          if (!res.ok) {
            syncStatus = { running: false, label: '⚠️ Google Health', summary: json.error || 'Sync failed' };
            render();
            showToast(json.error || 'Google Health sync failed');
            return;
          }
          const items = json.activities || [];
          let merged = 0; let added = 0; let updated = 0; let dupes = 0;
          items.forEach((item) => {
            const r = STORE.smartMergeWatchSession(state, { ...item, watchSource: item.watchSource || 'Google Health' });
            if (r.merged) merged++; else if (r.added) added++; else if (r.updated) updated++; else if (r.duplicate) dupes++;
          });
          pendingWatchSuggestions = [];
          await persist();
          syncStatus = {
            running: false,
            label: lang() === 'en' ? '✅ Google Health sync complete' : '✅ Synchronizácia Google Health dokončená',
            summary: lang() === 'en'
              ? `Found ${items.length} · ${added} new · ${updated} updated · ${merged} paired · ${dupes} unchanged`
              : `Nájdených ${items.length} · ${added} nových · ${updated} aktualizovaných · ${merged} spárovaných · ${dupes} bez zmeny`
          };
          showToast(merged > 0 ? t('toastMerged') : (updated > 0 ? (lang() === 'en' ? `Updated ${updated} activities` : `Aktualizovaných ${updated} aktivít`) : `${t('toastImported')} ${added}`));
          render();
        } catch (err) {
          syncStatus = { running: false, label: '⚠️ Google Health', summary: lang() === 'en' ? 'Connection error' : 'Chyba spojenia so serverom' };
          render();
          showToast('Google Health sync failed');
        }
      } else if (act === 'sync-fitbit') {
        try {
          showToast(lang() === 'en' ? 'Syncing Fitbit / Pixel Watch...' : 'Synchronizujem Fitbit / Pixel Watch...');
          const res = await fetch('/api/fitbit/activities');
          const json = await res.json();
          let merged = 0; let added = 0;
          (json.activities || []).forEach((item) => {
            const r = STORE.smartMergeWatchSession(state, { ...item, watchSource: item.watchSource || 'Google Pixel Watch / Fitbit' });
            if (r.merged) merged++; else if (r.added) added++;
          });
          pendingWatchSuggestions = [];
          await persist();
          showToast(merged > 0 ? t('toastMerged') : `${t('toastImported')} ${added}`);
          render();
        } catch { showToast('Fitbit sync failed'); }
      } else if (act === 'sync-strava') {
        try {
          showToast(lang() === 'en' ? 'Syncing Strava & heart rate streams...' : 'Synchronizujem Stravu a tepové dáta...');
          const res = await fetch('/api/strava/activities');
          const json = await res.json();
          let merged = 0; let added = 0;
          const items = json.activities || [];
          let enrichedCount = 0;
          for (const raw of items) {
            const exists = raw.externalId && state.workouts.some((w) => w.externalId === raw.externalId);
            const item = (!exists && enrichedCount < 6) ? (enrichedCount++, await enrichStravaActivity(raw)) : raw;
            const r = STORE.smartMergeWatchSession(state, { ...item, watchSource: item.watchSource || 'Strava' });
            if (r.merged) merged++; else if (r.added) added++;
          }
          pendingWatchSuggestions = [];
          await persist();
          showToast(merged > 0 ? t('toastMerged') : `${t('toastImported')} ${added}`);
          render();
        } catch { showToast('Strava sync failed'); }
      } else if (act === 'accept-watch-suggestion') {
        const extId = actEl.dataset.extId;
        const found = pendingWatchSuggestions.find((x) => x.externalId === extId);
        if (found) {
          const enriched = await enrichStravaActivity(found);
          const r = STORE.smartMergeWatchSession(state, { ...enriched, watchSource: enriched.watchSource || 'Strava' });
          pendingWatchSuggestions = pendingWatchSuggestions.filter((x) => x.externalId !== extId);
          await persist();
          showToast(r.merged ? t('toastMerged') : `${t('toastImported')} 1`);
          render();
        }
      } else if (act === 'dismiss-watch-suggestion') {
        const extId = actEl.dataset.extId;
        if (extId) dismissedWatchIds.add(extId);
        pendingWatchSuggestions = pendingWatchSuggestions.filter((x) => x.externalId !== extId);
        render();
      } else if (act === 'set-hybrid-focus') {
        hybridFocus = actEl.dataset.focus || null;
        refreshProposed(hybridFocus);
        render();
      } else if (act === 'apply-weight-preset') {
        const presets = {
          beginner: { legs: 6, glutes: 8, back: 5, chest: 4, arms: 3 },
          intermediate: { legs: 10, glutes: 14, back: 8, chest: 6, arms: 4 },
          advanced: { legs: 16, glutes: 22, back: 12, chest: 10, arms: 6 }
        };
        const chosen = presets[actEl.dataset.preset];
        if (chosen) {
          state.profile.startingWeights = { ...chosen };
          await persist();
          refreshProposed();
          showToast(t('toastSaved'));
          render();
        }
      } else if (act === 'open-history-workout') {
        const wid = actEl.dataset.id;
        if (wid) {
          progressSubTab = 'history';
          historyFilter = 'all';
          expandedHistoryIds.clear();
          expandedHistoryIds.add(wid);
          render();
          requestAnimationFrame(() => {
            const cardEl = document.getElementById('hist-' + wid);
            if (cardEl) {
              cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              cardEl.style.outline = '2px solid var(--accent-strong)';
              setTimeout(() => { if (cardEl) cardEl.style.outline = ''; }, 1800);
            }
          });
        }
      } else if (act === 'edit-history-item') {
        e.stopPropagation();
        modal = { type: 'edit-history', data: { id: actEl.dataset.id } };
        renderModal();
      } else if (act === 'open-body-measure') {
        modal = { type: 'body-measure', data: {} };
        renderModal();
      } else if (act === 'delete-body-measure') {
        const mid = actEl.dataset.id;
        modal = {
          type: 'confirm-action',
          data: {
            title: lang() === 'en' ? 'Delete measurement?' : 'Zmazať meranie?',
            message: lang() === 'en' ? 'This body measurement record will be deleted.' : 'Tento záznam merania tela sa natrvalo odstráni.',
            confirmLabel: lang() === 'en' ? 'Delete' : 'Zmazať',
            cancelLabel: lang() === 'en' ? 'Cancel' : 'Zrušiť',
            danger: true,
            onConfirm: async () => {
              state.bodyMeasurements = (state.bodyMeasurements || []).filter((m) => m.id !== mid);
              await persist();
              render();
            }
          }
        };
        renderModal();
      } else if (act === 'close-modal') {
        modal = null;
        renderModal();
      }
      return;
    }

    // Modal internal actions
    const mAct = target.closest('[data-modal-act]');
    if (mAct && modal) {
      const a = mAct.dataset.modalAct;
      if (a === 'confirm-logout') {
        const shouldClear = mAct.dataset.clear === '1';
        fetch('/auth/logout', { method: 'POST' }).catch(() => {});
        serverConfig.googleConnected = false;
        serverConfig.googleUser = null;
        if (shouldClear) {
          state = await STORE.logoutLocal();
        } else if (STORE.getIsDemo()) {
          state = await STORE.exitDemo();
        }
        modal = null;
        screen = 'welcome';
        render();
      } else if (a === 'incomplete-return') {
        modal = null;
        if (activeSession) activeSession.highlightFeel = true;
        renderModal();
        renderWorkoutOverlay();
      } else if (a === 'incomplete-continue') {
        const targetAct = mAct.dataset.target;
        modal = null;
        renderModal();
        advanceActiveExercise(targetAct);
      } else if (a === 'toggle-preview-demo') {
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
      } else if (a === 'exec-confirm') {
        const fn = modal?.data?.onConfirm;
        modal = null;
        renderModal();
        if (typeof fn === 'function') await fn();
      } else if (a === 'defer-busy') {
        const idx = Number(mAct.dataset.idx);
        if (activeSession && activeSession.plan.items[idx]) {
          const items = activeSession.plan.items;
          const firstCooldownIdx = items.findIndex((x) => x.phase === 'cooldown');
          const mainEnd = firstCooldownIdx >= 0 ? firstCooldownIdx : items.length;
          if (idx + 1 >= mainEnd) {
            showToast(lang() === 'en'
              ? 'This is already the last main exercise — pick a free replacement below.'
              : 'Toto je už posledný hlavný cvik — vyber si radšej náhradu bez tohto stroja.');
            return;
          }
          const [moved] = items.splice(idx, 1);
          moved.deferred = true;
          const newMainEnd = mainEnd - 1;
          const insertAt = Math.min(newMainEnd, idx + 2);
          items.splice(insertAt, 0, moved);
          if (activeSession.idx >= items.length) activeSession.idx = items.length - 1;
          stopWorkTimer();
          stopRestTimer();
          saveActiveSessionDraft();
          modal = null;
          const nextEx = items[activeSession.idx]?.ex;
          if (nextEx) AUDIO.speakExercise(loc(nextEx.name), state.settings.audioMode, lang());
          showToast(t('toastDeferred'));
          renderModal();
          renderWorkoutOverlay();
        }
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
          plan.items[idx] = { ex: newEx, id: newEx.id, phase: newEx.phase, restSec: newEx.restSec || 50, advice, sets, feel: null, touched: false };
          showToast(t('toastSwapped'));
          if (src === 'active') {
            stopWorkTimer();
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
        renderModal();
      } else if (a === 'cp-muscle') {
        const nameInput = document.querySelector('#custom-plan-form input[name="name"]');
        modal.data.name = nameInput ? nameInput.value : modal.data.name;
        modal.data.muscle = mAct.dataset.val;
        renderModal();
      } else if (a === 'cp-toggle-ex') {
        const nameInput = document.querySelector('#custom-plan-form input[name="name"]');
        modal.data.name = nameInput ? nameInput.value : modal.data.name;
        const id = mAct.dataset.id;
        if (modal.data.selectedIds.has(id)) modal.data.selectedIds.delete(id);
        else modal.data.selectedIds.add(id);
        renderModal();
      }
      return;
    }

    // Sauna tracker controls on Celebration finish screen
    const saunaTypeBtn = target.closest('[data-sauna-type]');
    if (saunaTypeBtn && activeSession) {
      activeSession.saunaType = saunaTypeBtn.dataset.saunaType;
      renderWorkoutOverlay();
      return;
    }
    const saunaCoolBtn = target.closest('[data-sauna-cool]');
    if (saunaCoolBtn && activeSession) {
      const ci = Number(saunaCoolBtn.dataset.ci);
      if (activeSession.saunaCycles[ci]) {
        activeSession.saunaCycles[ci].coolType = saunaCoolBtn.dataset.saunaCool;
        renderWorkoutOverlay();
      }
      return;
    }
    const saunaStepBtn = target.closest('[data-sauna-step]');
    if (saunaStepBtn && activeSession) {
      const ci = Number(saunaStepBtn.dataset.ci);
      const field = saunaStepBtn.dataset.saunaStep;
      const delta = Number(saunaStepBtn.dataset.delta);
      const cy = activeSession.saunaCycles[ci];
      if (cy) {
        const minVal = field === 'heatMin' ? 3 : 1;
        cy[field] = Math.max(minVal, Math.min(45, (Number(cy[field]) || 5) + delta));
        renderWorkoutOverlay();
      }
      return;
    }
    const saunaRemBtn = target.closest('[data-sauna-remove]');
    if (saunaRemBtn && activeSession) {
      const ci = Number(saunaRemBtn.dataset.saunaRemove);
      if (activeSession.saunaCycles.length > 1) {
        activeSession.saunaCycles.splice(ci, 1);
        renderWorkoutOverlay();
      }
      return;
    }

    // Touch-friendly [-] / [+] Stepper buttons inside Active Workout (ZERO full re-render!)
    const stepBtn = target.closest('[data-wk-step]');
    if (stepBtn && activeSession) {
      const kind = stepBtn.dataset.wkStep;
      const si = Number(stepBtn.dataset.si);
      const delta = parseFloat(stepBtn.dataset.delta);
      const cur = activeSession.plan.items[activeSession.idx];
      const st = cur.sets[si];
      cur.touched = true;
      if (kind === 'weight') {
        st.weight = Math.max(0, Math.round((Number(st.weight || 0) + delta) * 2) / 2);
        const inp = document.querySelector(`[data-wk-set-weight="${si}"]`);
        if (inp) inp.value = st.weight;
      } else if (kind === 'reps') {
        st.reps = Math.max(1, Math.round(Number(st.reps || 1) + delta));
        const inp = document.querySelector(`[data-wk-set-reps="${si}"]`);
        if (inp) inp.value = st.reps;
      } else if (kind === 'sec') {
        st.durationSec = Math.max(5, Math.round(Number(st.durationSec || 30) + delta));
        const inp = document.querySelector(`[data-wk-set-sec="${si}"]`);
        if (inp) inp.value = st.durationSec;
        if (!activeSession.workRunning) updateWorkTimerDOM();
      }
      saveActiveSessionDraft();
      return;
    }

    // Active Workout actions
    const wk = target.closest('[data-wk]');
    if (wk && activeSession) {
      const a = wk.dataset.wk;
      const cur = activeSession.plan.items[activeSession.idx];
      if (a === 'cancel') {
        const anyDone = activeSession.plan.items.some((it) => it.sets.some((st) => st.done));
        modal = {
          type: 'confirm-action',
          data: {
            title: lang() === 'en' ? 'Cancel workout?' : 'Zrušiť rozcvičený tréning?',
            message: anyDone
              ? (lang() === 'en' ? 'Your logged sets in this session will be discarded.' : 'Zatiaľ zapísané série v tomto tréningu sa zahodia.')
              : (lang() === 'en' ? 'Do you want to exit this workout session?' : 'Chceš naozaj ukončiť tento tréning bez uloženia?'),
            confirmLabel: lang() === 'en' ? 'Cancel workout' : 'Zrušiť tréning',
            cancelLabel: lang() === 'en' ? 'Keep training' : 'Pokračovať v tréningu',
            danger: true,
            onConfirm: () => {
              clearSessionTimers();
              releaseWakeLock();
              clearActiveSessionDraft();
              activeSession = null;
              renderWorkoutOverlay();
            }
          }
        };
        renderModal();
      } else if (a === 'cycle-audio') {
        const order = ['hybrid', 'sounds', 'mute'];
        state.settings.audioMode = order[(order.indexOf(state.settings.audioMode) + 1) % order.length];
        await persist();
        showToast(t('audioMode_' + state.settings.audioMode));
        renderWorkoutOverlay();
      } else if (a === 'toggle-view') {
        activeSession.viewMode = activeSession.viewMode === 'list' ? 'card' : 'list';
        saveActiveSessionDraft();
        renderWorkoutOverlay();
      } else if (a === 'jump') {
        stopWorkTimer();
        activeSession.idx = Number(wk.dataset.idx);
        activeSession.viewMode = 'card';
        saveActiveSessionDraft();
        const nextEx = activeSession.plan.items[activeSession.idx]?.ex;
        if (nextEx) AUDIO.speakExercise(loc(nextEx.name), state.settings.audioMode, lang());
        renderWorkoutOverlay();
      } else if (a === 'toggle-demo') {
        const id = wk.dataset.id;
        if (activeSession.hiddenDemoIds.has(id)) activeSession.hiddenDemoIds.delete(id);
        else activeSession.hiddenDemoIds.add(id);
        saveActiveSessionDraft();
        renderWorkoutOverlay();
      } else if (a === 'open-swap') {
        const idx = Number(wk.dataset.idx);
        const it = activeSession.plan.items[idx];
        const alts = BRAIN.getSwapAlternatives(state, it.ex, activeSession.plan.env, activeSession.plan.items.map((x) => x.id));
        modal = { type: 'swap', data: { currentEx: it.ex, alts, source: 'active', idx } };
        renderModal();
      } else if (a === 'open-busy') {
        const idx = Number(wk.dataset.idx);
        const it = activeSession.plan.items[idx];
        const alts = BRAIN.getSwapAlternatives(state, it.ex, activeSession.plan.env, activeSession.plan.items.map((x) => x.id), { avoidEquipment: it.ex.equipment });
        modal = { type: 'busy-machine', data: { currentEx: it.ex, alts, idx } };
        renderModal();
      } else if (a === 'sauna-add-cycle') {
        const last = activeSession.saunaCycles[activeSession.saunaCycles.length - 1] || { heatMin: 12, coolMin: 2, coolType: 'shower', restMin: 10 };
        activeSession.saunaCycles.push({ ...last });
        saveActiveSessionDraft();
        renderWorkoutOverlay();
      } else if (a === 'toggle-sauna-timer') {
        toggleSaunaTimer();
      } else if (a === 'toggle-set') {
        const si = Number(wk.dataset.si);
        const st = cur.sets[si];
        st.done = !st.done;
        // CRITICAL FIX: Completing a set immediately stops any running exercise/warmup countdown timer!
        if (st.done && activeSession.workRunning) {
          stopWorkTimer();
        }
        // Un-checking a set cancels any rest timer started by an accidental tap!
        if (!st.done && activeSession.restEndAt) {
          stopRestTimer();
        }
        const row = wk.closest('.set-card-row');
        if (row) row.classList.toggle('done', st.done);
        wk.classList.toggle('btn-primary', st.done);
        wk.classList.toggle('btn-secondary', !st.done);
        wk.textContent = st.done ? '✓' : t('doneSet');
        const totalDone = activeSession.plan.items.reduce((sum, it) => sum + it.sets.filter((x) => x.done).length, 0);
        const totalAll = activeSession.plan.items.reduce((sum, it) => sum + it.sets.length, 0);
        const bar = document.querySelector('.progress-strip-fill');
        if (bar && totalAll) bar.style.width = `${Math.round((totalDone / totalAll) * 100)}%`;
        if (!activeSession.workRunning) updateWorkTimerDOM();
        saveActiveSessionDraft();
        if (st.done && cur.restSec > 0) startRestTimer(cur.restSec);
      } else if (a === 'toggle-work-timer') {
        toggleWorkTimer(Number(wk.dataset.sec) || 45);
      } else if (a === 'add-rest') {
        activeSession.restEndAt = (activeSession.restEndAt || Date.now()) + 15000;
        activeSession.restLeft = Math.max(0, Math.ceil((activeSession.restEndAt - Date.now()) / 1000));
        updateRestSlotDOM();
        saveActiveSessionDraft();
      } else if (a === 'skip-rest') {
        stopRestTimer();
      } else if (a === 'set-feel') {
        cur.feel = wk.dataset.feel;
        cur.touched = true;
        activeSession.highlightFeel = false;
        document.querySelectorAll('.feel-btn').forEach((b) => b.classList.toggle('active', b.dataset.feel === cur.feel));
        document.querySelector('.feel-highlight')?.classList.remove('feel-highlight');
        saveActiveSessionDraft();
      } else if (a === 'prev') {
        if (activeSession.idx > 0) {
          stopWorkTimer();
          activeSession.highlightFeel = false;
          activeSession.idx -= 1;
          saveActiveSessionDraft();
          renderWorkoutOverlay();
        }
      } else if (a === 'try-next' || a === 'try-finish') {
        const targetAct = a === 'try-finish' ? 'summary' : 'next';
        const hasDoneSet = cur.sets.some((x) => x.done);
        // Check if on main exercise & feel or values haven't been confirmed after completing sets!
        if (activeSession.viewMode === 'card' && cur.phase === 'main' && hasDoneSet && (!cur.feel || (!cur.touched && cur.ex.weighted))) {
          modal = { type: 'incomplete-check', data: { target: targetAct } };
          renderModal();
        } else {
          advanceActiveExercise(targetAct);
        }
      } else if (a === 'save-finish') {
        const plan = activeSession.plan;
        const elapsedMin = Math.round((Date.now() - new Date(activeSession.startedAt).getTime()) / 60000);
        const finalDuration = elapsedMin >= 5 ? elapsedMin : plan.estDurationMin;
        const anySetDone = plan.items.some((it) => it.sets.some((s) => s.done));
        const loggedExercises = plan.items
          .filter((it) => anySetDone ? it.sets.some((s) => s.done) : it.phase === 'main')
          .map((it) => {
            const targetSets = anySetDone ? it.sets.filter((s) => s.done) : it.sets;
            return {
              id: it.id,
              phase: it.phase,
              sets: targetSets.map((s) => ({ weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, durationSec: Number(s.durationSec) || 0 })),
              feel: it.feel || 'ok'
            };
          });
        const actualMuscles = Array.from(new Set(
          plan.items
            .filter((it) => it.phase === 'main' && (!anySetDone || it.sets.some((s) => s.done)))
            .flatMap((it) => it.ex?.muscles || [])
        ));
        const saveRes = STORE.smartMergeAppSession(state, {
          id: 'w_' + Date.now(), title: plan.title, env: plan.env, energy: plan.energy,
          startedAt: activeSession.startedAt, durationMin: finalDuration, calories: plan.estCalories,
          avgHr: null, maxHr: null, source: 'tycvic', muscles: actualMuscles.length ? actualMuscles : (plan.muscles || []), exercises: loggedExercises,
          sauna: activeSession.saunaEnabled ? { type: activeSession.saunaType, cycles: activeSession.saunaCycles } : null
        });
        clearSessionTimers();
        releaseWakeLock();
        clearActiveSessionDraft();
        await persist();
        activeSession = null;
        planSeed += 1;
        refreshProposed();
        showToast(saveRes.merged ? t('toastMerged') : t('toastWorkoutSaved'));
        render();
        if (serverConfig.googleHealthConnected || serverConfig.stravaConnected || serverConfig.fitbitConnected) {
          checkStravaSuggestions();
          setTimeout(() => checkStravaSuggestions(), 12000);
        }
      }
      return;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal) {
      modal = null;
      renderModal();
      return;
    }
    if (e.key === 'Enter' && e.target && e.target.id === 'pf-add-gear-input') {
      e.preventDefault();
      syncDraftProfileInputs();
      const val = e.target.value.trim();
      if (val) {
        state.profile.customHomeEquipment = Array.from(new Set([...(state.profile.customHomeEquipment || []), val]));
        render();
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
      libVisibleCount = 40;
      const pos = tEl.selectionStart;
      render();
      const el = document.getElementById('lib-search-input');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
      return;
    }
    if (tEl.id === 'cp-search-input' && modal && modal.type === 'custom-plan') {
      const nameInput = document.querySelector('#custom-plan-form input[name="name"]');
      if (nameInput) modal.data.name = nameInput.value;
      modal.data.search = tEl.value;
      const pos = tEl.selectionStart;
      renderModal();
      const el = document.getElementById('cp-search-input');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
      return;
    }
    if (activeSession) {
      const cur = activeSession.plan.items[activeSession.idx];
      if (tEl.dataset.wkSetWeight !== undefined) { cur.sets[Number(tEl.dataset.wkSetWeight)].weight = parseFloat(tEl.value) || 0; cur.touched = true; }
      else if (tEl.dataset.wkSetReps !== undefined) { cur.sets[Number(tEl.dataset.wkSetReps)].reps = parseInt(tEl.value, 10) || 0; cur.touched = true; }
      else if (tEl.dataset.wkSetSec !== undefined) { cur.sets[Number(tEl.dataset.wkSetSec)].durationSec = parseInt(tEl.value, 10) || 0; cur.touched = true; }
    }
  });

  document.addEventListener('change', async (e) => {
    const tEl = e.target;
    if (tEl.id === 'wk-sauna-toggle' && activeSession) { activeSession.saunaEnabled = tEl.checked; if (!tEl.checked) stopSaunaTimer(); renderWorkoutOverlay(); return; }
    if (tEl.id === 'pf-gym-enabled') { syncDraftProfileInputs(); state.profile.gymEnabled = tEl.checked; render(); return; }
    if (tEl.id === 'pf-pilates') { state.profile.includePilatesHome = tEl.checked; return; }
    if (tEl.id === 'pf-nojump') { state.profile.preferNoJump = tEl.checked; return; }
    if (tEl.id === 'pf-precise-cal') {
      state.profile.preciseCalories = tEl.checked;
      await persist();
      refreshProposed();
      render();
      return;
    }
    if (tEl.id === 'pf-age') {
      const v = parseInt(tEl.value, 10);
      state.profile.age = (!Number.isNaN(v) && v >= 12 && v <= 100) ? v : null;
      await persist();
      refreshProposed();
      return;
    }
    if (tEl.id === 'pf-weight-kg') {
      const v = parseFloat(tEl.value);
      state.profile.weightKg = (!Number.isNaN(v) && v >= 30 && v <= 250) ? v : null;
      await persist();
      refreshProposed();
      return;
    }
    if (tEl.id === 'pf-track-body') {
      state.profile.trackBody = tEl.checked;
      await persist();
      render();
      return;
    }
    if (tEl.id === 'pf-height-cm') {
      const v = parseFloat(tEl.value);
      state.profile.heightCm = (!Number.isNaN(v) && v >= 100 && v <= 240) ? v : null;
      await persist();
      render();
      return;
    }
    if (tEl.dataset && tEl.dataset.scheduleDay) {
      state.weeklySchedule = state.weeklySchedule || {};
      state.weeklySchedule[tEl.dataset.scheduleDay] = tEl.value || null;
      await persist();
      showToast(t('toastSaved'));
      return;
    }
    if (tEl.dataset && tEl.dataset.swKey) {
      state.profile.startingWeights = state.profile.startingWeights || {};
      const v = parseFloat(tEl.value);
      state.profile.startingWeights[tEl.dataset.swKey] = (!Number.isNaN(v) && v > 0) ? v : null;
      await persist();
      refreshProposed();
      return;
    }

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
      syncDraftProfileInputs();
      const gymEn = form.querySelector('#pf-gym-enabled');
      const pil = form.querySelector('#pf-pilates');
      const noJump = form.querySelector('#pf-nojump');
      const hIn = form.querySelector('#pf-height-cm');
      const ageIn = form.querySelector('#pf-age');
      const wIn = form.querySelector('#pf-weight-kg');
      const pCal = form.querySelector('#pf-precise-cal');
      const tBody = form.querySelector('#pf-track-body');
      if (gymEn) state.profile.gymEnabled = gymEn.checked;
      if (pil) state.profile.includePilatesHome = pil.checked;
      if (noJump) state.profile.preferNoJump = noJump.checked;
      if (pCal) state.profile.preciseCalories = pCal.checked;
      if (tBody) state.profile.trackBody = tBody.checked;
      if (hIn && Number(hIn.value) >= 100) state.profile.heightCm = Number(hIn.value);
      if (ageIn && Number(ageIn.value) >= 12) state.profile.age = Number(ageIn.value);
      if (wIn && Number(wIn.value) >= 30) state.profile.weightKg = Number(wIn.value);
      state.profile.onboarded = true;

      await persist();
      refreshProposed();
      if (screen === 'profile') { screen = 'app'; activeTab = 'workout'; }
      showToast(t('profileSaved'));
      render();
      return;
    }

    if (form.id === 'edit-history-form') {
      e.preventDefault();
      const wid = form.dataset.id;
      const w = (state.workouts || []).find((x) => x.id === wid);
      if (w) {
        const fd = new FormData(form);
        const title = String(fd.get('title') || '').trim();
        if (title) {
          w.title = { sk: title, en: title };
          w.customRenamed = true;
        }
        const envVal = String(fd.get('env') || 'other');
        w.env = envVal;
        if (envVal === 'other' && title) w.sportType = title;
        const dur = Number(fd.get('durationMin'));
        if (dur > 0) w.durationMin = Math.round(dur);
        const cal = Number(fd.get('calories'));
        if (!Number.isNaN(cal) && cal >= 0) w.calories = Math.round(cal);
        const hr = Number(fd.get('avgHr'));
        w.avgHr = hr >= 40 ? Math.round(hr) : null;
        const dist = parseFloat(fd.get('distanceKm'));
        w.distanceKm = (!Number.isNaN(dist) && dist > 0) ? Math.round(dist * 100) / 100 : null;
        await persist();
        modal = null;
        showToast(t('toastSaved'));
        render();
      }
      return;
    }

    if (form.id === 'body-measure-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const numOrNull = (k) => { const v = parseFloat(fd.get(k)); return Number.isNaN(v) ? null : v; };
      const rec = {
        id: 'bm_' + Date.now(),
        date: String(fd.get('date') || new Date().toISOString().slice(0, 10)),
        weightKg: numOrNull('weightKg'),
        bodyFatPct: numOrNull('bodyFatPct'),
        muscleKg: numOrNull('muscleKg'),
        visceralFat: numOrNull('visceralFat'),
        waterPct: numOrNull('waterPct'),
        bmrKcal: numOrNull('bmrKcal'),
        chestCm: numOrNull('chestCm'),
        waistCm: numOrNull('waistCm'),
        hipsCm: numOrNull('hipsCm'),
        thighCm: numOrNull('thighCm'),
        armCm: numOrNull('armCm'),
        calfCm: numOrNull('calfCm')
      };
      state.bodyMeasurements = state.bodyMeasurements || [];
      state.bodyMeasurements.unshift(rec);
      await persist();
      modal = null;
      showToast(t('toastSaved'));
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
      state.customPlans.unshift({ id: 'cp_' + Date.now(), name, env: modal.data.env || 'all', exerciseIds: ids });
      await persist(); modal = null; showToast(t('toastSaved')); render();
      return;
    }
  });

  async function init() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }
    const isStaticPages = window.location.hostname.endsWith('github.io');
    try {
      const [cfgRes, exRes] = await Promise.all([
        isStaticPages ? Promise.resolve(null) : fetch('./api/config').catch(() => null),
        fetch('./data/exercises.json?v=11').catch(() => null)
      ]);
      if (cfgRes && cfgRes.ok) serverConfig = await cfgRes.json();
      if (exRes && exRes.ok) window.TYCVIC_EXERCISES = await exRes.json();
    } catch {}

    state = await STORE.load();
    const urlParams = new URLSearchParams(window.location.search);
    const notice = urlParams.get('notice');
    if (notice) {
      urlParams.delete('notice');
      const cleanUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '') + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
    }

    if (serverConfig.googleConnected) {
      const activeEmail = (serverConfig.googleUser?.email || '').toLowerCase();
      const prevEmail = (state.accountEmail || '').toLowerCase();
      const switchedAccount = Boolean(activeEmail && prevEmail !== activeEmail);

      try {
        const syncRes = await fetch('/api/drive/sync');
        if (syncRes.ok) {
          const syncJson = await syncRes.json();
          if (switchedAccount) {
            // Different Google account signed in on this browser — NEVER mix previous user's local data!
            if (syncJson.found && syncJson.data) {
              state = STORE.mergeWithDefaults(syncJson.data);
            } else {
              state = STORE.createEmptyState();
              if (serverConfig.googleUser?.name) {
                state.profile.name = serverConfig.googleUser.name.split(' ')[0];
              }
            }
            state.accountEmail = activeEmail;
            state.profile.usesGoogle = true;
            await STORE.save(state);
          } else if (syncJson.found && syncJson.data) {
            const remote = STORE.mergeWithDefaults(syncJson.data);
            const localIsNewer = state.updatedAt && remote.updatedAt && state.updatedAt > remote.updatedAt;
            const mergedBase = localIsNewer ? state : remote;
            // Same account: union-merge workouts, bodyMeasurements & customPlans so imports from phone/PC are NEVER lost
            const byKey = new Map();
            [...(remote.workouts || []), ...(state.workouts || [])].forEach((w) => {
              const k = w.externalId || w.id;
              if (!byKey.has(k) || (w.hrSamples && !byKey.get(k).hrSamples)) byKey.set(k, w);
            });
            const mergedWorkouts = Array.from(byKey.values()).sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
            const bmMap = new Map();
            [...(remote.bodyMeasurements || []), ...(state.bodyMeasurements || [])].forEach((m) => bmMap.set(m.id, m));
            const cpMap = new Map();
            [...(remote.customPlans || []), ...(state.customPlans || [])].forEach((cp) => cpMap.set(cp.id, cp));
            state = STORE.mergeWithDefaults({
              ...mergedBase,
              accountEmail: activeEmail,
              workouts: mergedWorkouts,
              bodyMeasurements: Array.from(bmMap.values()),
              customPlans: Array.from(cpMap.values())
            });
            await STORE.save(state);
            if (mergedWorkouts.length > (remote.workouts || []).length || bmMap.size > (remote.bodyMeasurements || []).length) {
              fetch('/api/drive/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state) }).catch(() => {});
            }
          } else {
            state.accountEmail = activeEmail;
            if (state.workouts.length || state.profile.onboarded) {
              fetch('/api/drive/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state) }).catch(() => {});
            }
          }
        }
      } catch {}
      if (activeEmail && state.accountEmail !== activeEmail) {
        state.accountEmail = activeEmail;
      }
      if (!state.profile.name && serverConfig.googleUser?.name) {
        state.profile.name = serverConfig.googleUser.name.split(' ')[0];
      }
      if (!state.profile.usesGoogle || state.profile.localOnly) {
        state.profile.usesGoogle = true;
        state.profile.localOnly = false;
        await STORE.save(state);
      }
      // Periodic automatic background sync to Google Drive every 3 minutes
      setInterval(async () => {
        if (serverConfig.googleConnected && !STORE.getIsDemo() && state) {
          try {
            const res = await fetch('/api/drive/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state) });
            if (res.status === 401) forceReloginScreen();
          } catch {}
        }
      }, 180000);
    }

    // Re-check session, resync timers/Wake Lock & pull newer Drive changes whenever user returns to an already-open tab on phone/PC
    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState === 'hidden') {
        if (activeSession) saveActiveSessionDraft();
        return;
      }
      if (activeSession) {
        acquireWakeLock();
        syncActiveTimersFromClock();
      }
      if (STORE.getIsDemo() || screen === 'welcome') return;
      if (!serverConfig.googleConfigured || state?.profile?.localOnly) return;
      try {
        const r = await fetch('./api/config');
        if (r.ok) {
          const cfg = await r.json();
          if (cfg.googleConfigured && !cfg.googleConnected) {
            forceReloginScreen();
            return;
          }
          if (cfg.googleConnected) {
            await pullFromDriveIfNewer(true);
          }
        }
      } catch {}
    });

    window.addEventListener('pagehide', () => {
      if (activeSession) saveActiveSessionDraft();
    });

    window.addEventListener('beforeunload', (e) => {
      if (activeSession && !activeSession.finished) {
        saveActiveSessionDraft();
        e.preventDefault();
        e.returnValue = '';
      }
    });

    const needsGoogleRelogin = Boolean(
      serverConfig.googleConfigured &&
      !serverConfig.googleConnected &&
      !STORE.getIsDemo() &&
      !state.profile.localOnly
    );

    if (needsGoogleRelogin) {
      screen = 'welcome';
    } else if (state.profile.onboarded) {
      screen = 'app';
    } else if (serverConfig.googleConnected) {
      screen = 'profile';
    } else {
      screen = 'welcome';
    }
    if (screen === 'app') {
      refreshProposed();
      checkStravaSuggestions();
    }
    render();
    if (screen === 'app') {
      tryRestoreActiveSession();
    }

    if (needsGoogleRelogin) {
      showToast(lang() === 'en' ? 'Please sign in with Google again to sync your data.' : 'Prihlásenie cez Google vypršalo — prihlás sa prosím znova.');
    } else if (notice === 'google_health_connected' && serverConfig.googleHealthConnected) {
      showToast(lang() === 'en' ? 'Google Health connected!' : 'Google Health prepojený!');
      checkStravaSuggestions();
    } else if (notice === 'google_connected' && serverConfig.googleConnected) {
      const email = serverConfig.googleUser?.email || '';
      showToast(state.lang === 'en' ? `Signed in with Google${email ? ' (' + email + ')' : ''}` : `Prihlásené cez Google${email ? ' (' + email + ')' : ''}`);
    } else if (notice === 'google_auth_failed' || (notice === 'google_connected' && !serverConfig.googleConnected)) {
      showToast(state.lang === 'en' ? 'Google sign-in failed. Please try again.' : 'Prihlásenie cez Google sa nepodarilo. Skús znova.');
    }
  }

  init();
})();
