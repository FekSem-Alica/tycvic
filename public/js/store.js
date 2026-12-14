// Offline-first IndexedDB + localStorage Store, Demo Mode & Watch Smart-Merge Engine
window.TYCVIC_STORE = (() => {
  const DB_NAME = 'tycvic_db';
  const STORE_NAME = 'state';
  const LS_KEY = 'tycvic_state_v1';

  const DEFAULT_PROFILE = {
    name: '',
    gender: 'neutral', // 'female' | 'male' | 'neutral'
    onboarded: false,
    autonomy: 'full', // 'full' | 'hybrid' | 'custom'
    weeklyGoal: 3,
    targetDuration: 50, // 45-55 min default
    homeEquipment: ['mat', 'bodyweight', 'dumbbells', 'bands', 'ab_wheel'],
    customHomeEquipment: [],
    homeDumbbellMax: 12,
    gymEnabled: true,
    gymEquipment: ['gym_machines', 'cables', 'dumbbells', 'bodyweight'],
    gymCardio: true,
    includePilatesHome: true,
    preferNoJump: true
  };

  const DEFAULT_SETTINGS = {
    lang: 'sk',
    themeMode: 'dark', // 'auto' | 'dark' | 'light'
    palette: 'forest', // 'forest' | 'ocean' | 'rose' | 'lavender' | 'terracotta'
    audioMode: 'hybrid', // 'hybrid' | 'sounds' | 'mute'
    lastEnv: 'home',
    lastEnergy: 'normal'
  };

  function createEmptyState() {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      profile: { ...DEFAULT_PROFILE, homeEquipment: [...DEFAULT_PROFILE.homeEquipment], gymEquipment: [...DEFAULT_PROFILE.gymEquipment] },
      settings: { ...DEFAULT_SETTINGS },
      favorites: ['db_goblet_squat', 'db_rdl', 'pilates_dead_bug', 'ab_wheel_rollout'],
      hidden: [],
      customPlans: [],
      workouts: []
    };
  }

  function daysAgoIso(daysAgo, hour = 17, minute = 30) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  function createDemoState() {
    const state = createEmptyState();
    state.profile = {
      ...DEFAULT_PROFILE,
      name: 'Alica',
      gender: 'female',
      onboarded: true,
      weeklyGoal: 3,
      targetDuration: 50,
      homeEquipment: ['mat', 'bodyweight', 'dumbbells', 'bands', 'ab_wheel'],
      homeDumbbellMax: 20,
      gymEnabled: true,
      gymEquipment: ['gym_machines', 'cables', 'dumbbells', 'bodyweight', 'cardio_machines'],
      gymCardio: true,
      includePilatesHome: true,
      preferNoJump: true
    };
    state.workouts = [
      {
        id: 'demo_w1',
        title: { sk: 'Fitko: Zadok, nohy & spaľovanie', en: 'Gym: Glutes, Legs & Burn' },
        env: 'gym',
        energy: 'normal',
        startedAt: daysAgoIso(18, 17, 15),
        durationMin: 52,
        calories: 385,
        avgHr: 136,
        maxHr: 164,
        source: 'merged',
        watchSource: 'Garmin',
        muscles: ['glutes', 'legs', 'core'],
        exercises: [
          { id: 'gym_leg_press', sets: [{ weight: 40, reps: 12 }, { weight: 40, reps: 12 }, { weight: 40, reps: 12 }], feel: 'easy' },
          { id: 'gym_hip_thrust', sets: [{ weight: 30, reps: 12 }, { weight: 30, reps: 12 }, { weight: 30, reps: 12 }], feel: 'easy' },
          { id: 'db_rdl', sets: [{ weight: 8, reps: 12 }, { weight: 8, reps: 12 }, { weight: 8, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w2',
        title: { sk: 'Doma: Pilates & hlboký stred + vrch tela', en: 'Home: Pilates Core & Upper Tone' },
        env: 'home',
        energy: 'normal',
        startedAt: daysAgoIso(15, 18, 0),
        durationMin: 48,
        calories: 295,
        avgHr: 124,
        maxHr: 149,
        source: 'merged',
        watchSource: 'Garmin',
        muscles: ['core', 'back', 'shoulders', 'arms'],
        exercises: [
          { id: 'db_one_arm_row', sets: [{ weight: 6, reps: 12 }, { weight: 6, reps: 12 }, { weight: 6, reps: 12 }], feel: 'easy' },
          { id: 'ab_wheel_rollout', sets: [{ weight: 0, reps: 8 }, { weight: 0, reps: 8 }, { weight: 0, reps: 8 }], feel: 'ok' },
          { id: 'pilates_dead_bug', sets: [{ weight: 0, reps: 12 }, { weight: 0, reps: 12 }, { weight: 0, reps: 12 }], feel: 'easy' }
        ]
      },
      {
        id: 'demo_w3',
        title: { sk: 'Doma: Jednoručky, expandery a dynamický blok', en: 'Home: Dumbbells, Bands & Burn' },
        env: 'home',
        energy: 'full',
        startedAt: daysAgoIso(12, 16, 45),
        durationMin: 50,
        calories: 360,
        avgHr: 138,
        maxHr: 166,
        source: 'tycvic',
        muscles: ['legs', 'glutes', 'shoulders', 'core'],
        exercises: [
          { id: 'db_goblet_squat', sets: [{ weight: 8, reps: 12 }, { weight: 8, reps: 12 }, { weight: 8, reps: 12 }], feel: 'easy' },
          { id: 'db_rdl', sets: [{ weight: 9, reps: 12 }, { weight: 9, reps: 12 }, { weight: 9, reps: 12 }], feel: 'ok' },
          { id: 'db_arnold_press', sets: [{ weight: 5, reps: 12 }, { weight: 5, reps: 12 }, { weight: 5, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w4',
        title: { sk: 'Fitko: Vrch tela, chrbát & kladky', en: 'Gym: Upper Body, Back & Cables' },
        env: 'gym',
        energy: 'normal',
        startedAt: daysAgoIso(9, 17, 30),
        durationMin: 53,
        calories: 342,
        avgHr: 131,
        maxHr: 158,
        source: 'merged',
        watchSource: 'Xiaomi',
        muscles: ['back', 'chest', 'arms', 'core'],
        exercises: [
          { id: 'gym_lat_pulldown', sets: [{ weight: 25, reps: 12 }, { weight: 25, reps: 12 }, { weight: 25, reps: 12 }], feel: 'easy' },
          { id: 'gym_seated_cable_row', sets: [{ weight: 25, reps: 12 }, { weight: 25, reps: 12 }, { weight: 25, reps: 12 }], feel: 'ok' },
          { id: 'gym_chest_press', sets: [{ weight: 20, reps: 12 }, { weight: 20, reps: 12 }, { weight: 20, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w5',
        title: { sk: 'Fitko: Zadok, nohy & schody', en: 'Gym: Glutes, Legs & Stairs' },
        env: 'gym',
        energy: 'full',
        startedAt: daysAgoIso(6, 17, 0),
        durationMin: 54,
        calories: 418,
        avgHr: 142,
        maxHr: 171,
        source: 'merged',
        watchSource: 'Garmin',
        muscles: ['glutes', 'legs', 'core'],
        exercises: [
          { id: 'gym_leg_press', sets: [{ weight: 45, reps: 12 }, { weight: 45, reps: 12 }, { weight: 45, reps: 12 }], feel: 'ok' },
          { id: 'gym_hip_thrust', sets: [{ weight: 35, reps: 12 }, { weight: 35, reps: 12 }, { weight: 35, reps: 12 }], feel: 'easy' },
          { id: 'db_goblet_squat', sets: [{ weight: 10, reps: 12 }, { weight: 10, reps: 12 }, { weight: 10, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w6',
        title: { sk: 'Svižná prechádzka vonku', en: 'Brisk Outdoor Walk' },
        env: 'other',
        energy: 'gentle',
        startedAt: daysAgoIso(4, 10, 20),
        durationMin: 42,
        calories: 230,
        avgHr: 114,
        maxHr: 129,
        source: 'watch',
        watchSource: 'Garmin',
        muscles: ['legs'],
        exercises: []
      },
      {
        id: 'demo_w7',
        title: { sk: 'Doma: Pilates a chrbát', en: 'Home: Pilates-Strength & Back' },
        env: 'home',
        energy: 'normal',
        startedAt: daysAgoIso(2, 18, 10),
        durationMin: 49,
        calories: 315,
        avgHr: 127,
        maxHr: 152,
        source: 'merged',
        watchSource: 'Garmin',
        muscles: ['back', 'core', 'shoulders', 'arms'],
        exercises: [
          { id: 'db_one_arm_row', sets: [{ weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }], feel: 'ok' },
          { id: 'ab_wheel_rollout', sets: [{ weight: 0, reps: 10 }, { weight: 0, reps: 10 }, { weight: 0, reps: 10 }], feel: 'easy' },
          { id: 'db_floor_press', sets: [{ weight: 6, reps: 12 }, { weight: 6, reps: 12 }, { weight: 6, reps: 12 }], feel: 'ok' }
        ]
      }
    ];
    return state;
  }

  let isDemo = false;
  let memoryState = null;

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('No IndexedDB'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(key) {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function idbSet(key, val) {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const req = tx.objectStore(STORE_NAME).put(val, key);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return false;
    }
  }

  function mergeWithDefaults(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;
    return {
      ...base,
      ...raw,
      profile: { ...base.profile, ...(raw.profile || {}) },
      settings: { ...base.settings, ...(raw.settings || {}) },
      favorites: Array.isArray(raw.favorites) ? raw.favorites : base.favorites,
      hidden: Array.isArray(raw.hidden) ? raw.hidden : [],
      customPlans: Array.isArray(raw.customPlans) ? raw.customPlans : [],
      workouts: Array.isArray(raw.workouts) ? raw.workouts : []
    };
  }

  async function load() {
    if (isDemo && memoryState) return memoryState;
    let saved = await idbGet('main');
    if (!saved) {
      try {
        const ls = localStorage.getItem(LS_KEY);
        if (ls) saved = JSON.parse(ls);
      } catch {}
    }
    memoryState = mergeWithDefaults(saved);
    return memoryState;
  }

  async function save(state) {
    state.updatedAt = new Date().toISOString();
    memoryState = state;
    if (isDemo) return;
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch {}
    await idbSet('main', state);
  }

  function enterDemo() {
    isDemo = true;
    memoryState = createDemoState();
    return memoryState;
  }

  async function exitDemo() {
    isDemo = false;
    memoryState = null;
    return await load();
  }

  function getIsDemo() {
    return isDemo;
  }

  // Smart Merge for watch sessions (Garmin / Xiaomi / Strava / TCX / GPX):
  // If a watch session starts within +-2.5 hours of an existing TyCvič workout,
  // merge HR, calories, exact duration, and watchSource into that single workout (zero duplicates!).
  function smartMergeWatchSession(state, watchItem) {
    const targetTime = new Date(watchItem.startedAt).getTime();
    if (Number.isNaN(targetTime)) return { merged: false, added: false };

    // Prevent exact duplicate externalId
    if (watchItem.externalId && state.workouts.some((w) => w.externalId === watchItem.externalId)) {
      return { merged: false, added: false, duplicate: true };
    }

    const TWO_HALF_HOURS = 2.5 * 60 * 60 * 1000;
    const match = state.workouts.find((w) => {
      const wt = new Date(w.startedAt).getTime();
      return Math.abs(wt - targetTime) <= TWO_HALF_HOURS && w.source !== 'watch';
    });

    if (match) {
      match.calories = watchItem.calories || match.calories;
      match.avgHr = watchItem.avgHr || match.avgHr;
      match.maxHr = watchItem.maxHr || match.maxHr;
      if (watchItem.durationMin && watchItem.durationMin > 5) {
        match.durationMin = watchItem.durationMin;
      }
      match.source = 'merged';
      match.watchSource = watchItem.watchSource || watchItem.source || 'Watch';
      if (watchItem.externalId) match.externalId = watchItem.externalId;
      return { merged: true, added: false, workout: match };
    }

    const newEntry = {
      id: 'w_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      externalId: watchItem.externalId || null,
      title: typeof watchItem.title === 'object' ? watchItem.title : { sk: watchItem.title || 'Tréning z hodiniek', en: watchItem.title || 'Watch workout' },
      env: watchItem.env || 'other',
      energy: 'normal',
      startedAt: new Date(targetTime).toISOString(),
      durationMin: Math.max(1, Math.round(watchItem.durationMin || 30)),
      calories: Math.round(watchItem.calories || 200),
      avgHr: watchItem.avgHr ? Math.round(watchItem.avgHr) : null,
      maxHr: watchItem.maxHr ? Math.round(watchItem.maxHr) : null,
      source: 'watch',
      watchSource: watchItem.watchSource || watchItem.source || 'Watch',
      muscles: watchItem.muscles || [],
      exercises: []
    };
    state.workouts.push(newEntry);
    state.workouts.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
    return { merged: false, added: true, workout: newEntry };
  }

  // Parse TCX / GPX / JSON watch files client-side (100% offline!)
  function parseWatchFile(filename, text) {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.json')) {
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : (parsed.activities || parsed.workouts || [parsed]);
      return list.filter(Boolean).map((item) => ({
        externalId: item.externalId || item.id || null,
        title: item.title || item.name || 'Watch Workout',
        startedAt: item.startedAt || item.start_date || new Date().toISOString(),
        durationMin: item.durationMin || Math.round((item.moving_time || item.durationSec || 1800) / 60),
        calories: item.calories || 250,
        avgHr: item.avgHr || item.average_heartrate || null,
        maxHr: item.maxHr || item.max_heartrate || null,
        watchSource: item.watchSource || 'Watch JSON'
      }));
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'application/xml');

    if (lower.endsWith('.tcx')) {
      const activities = Array.from(doc.getElementsByTagName('Activity'));
      return activities.map((act, idx) => {
        const sport = act.getAttribute('Sport') || 'Workout';
        const idNode = act.getElementsByTagName('Id')[0];
        const startedAt = idNode ? idNode.textContent.trim() : new Date().toISOString();
        const laps = Array.from(act.getElementsByTagName('Lap'));
        let totalSec = 0;
        let totalCal = 0;
        let hrSum = 0;
        let hrCount = 0;
        let maxHr = 0;
        laps.forEach((lap) => {
          const t = lap.getElementsByTagName('TotalTimeSeconds')[0];
          const c = lap.getElementsByTagName('Calories')[0];
          if (t) totalSec += parseFloat(t.textContent) || 0;
          if (c) totalCal += parseFloat(c.textContent) || 0;
        });
        const hrNodes = Array.from(act.getElementsByTagName('HeartRateBpm'));
        hrNodes.forEach((h) => {
          const v = h.getElementsByTagName('Value')[0];
          const num = v ? parseFloat(v.textContent) : NaN;
          if (!Number.isNaN(num) && num > 30) {
            hrSum += num;
            hrCount++;
            if (num > maxHr) maxHr = num;
          }
        });
        return {
          externalId: `tcx_${startedAt}_${idx}`,
          title: sport,
          startedAt,
          durationMin: Math.max(1, Math.round(totalSec / 60)),
          calories: Math.round(totalCal || (totalSec / 60) * 6.5),
          avgHr: hrCount ? Math.round(hrSum / hrCount) : null,
          maxHr: maxHr ? Math.round(maxHr) : null,
          watchSource: 'Garmin/TCX'
        };
      });
    }

    if (lower.endsWith('.gpx')) {
      const nameNode = doc.getElementsByTagName('name')[0];
      const times = Array.from(doc.getElementsByTagName('time')).map((n) => new Date(n.textContent.trim()).getTime()).filter((n) => !Number.isNaN(n));
      const startTs = times.length ? Math.min(...times) : Date.now();
      const endTs = times.length ? Math.max(...times) : startTs + 30 * 60000;
      const durationMin = Math.max(1, Math.round((endTs - startTs) / 60000));
      return [{
        externalId: `gpx_${startTs}`,
        title: nameNode ? nameNode.textContent.trim() : 'GPX Activity',
        startedAt: new Date(startTs).toISOString(),
        durationMin,
        calories: Math.round(durationMin * 6.2),
        avgHr: null,
        maxHr: null,
        watchSource: 'GPX'
      }];
    }

    throw new Error('Unsupported format');
  }

  return {
    DEFAULT_PROFILE,
    DEFAULT_SETTINGS,
    load,
    save,
    enterDemo,
    exitDemo,
    getIsDemo,
    mergeWithDefaults,
    smartMergeWatchSession,
    parseWatchFile
  };
})();
