// Offline-first IndexedDB + localStorage Store, Demo Mode (using real 873-exercise IDs) & Watch Smart-Merge Engine
window.TYCVIC_STORE = (() => {
  const DB_NAME = 'tycvic_db';
  const STORE_NAME = 'state';
  const LS_KEY = 'tycvic_state_v2';

  const DEFAULT_PROFILE = {
    name: '',
    gender: 'neutral', // 'female' | 'male' | 'neutral'
    onboarded: false,
    autonomy: 'full', // 'full' | 'hybrid' | 'custom'
    weeklyGoal: 3,
    weeklyGoalAuto: false,
    targetDuration: 50,
    durationAuto: false,
    homeEquipment: ['mat', 'dumbbells', 'bands', 'ab_wheel'],
    customHomeEquipment: [],
    homeDumbbellMax: 12,
    gymEnabled: true,
    gymEquipment: ['gym_machines', 'cables', 'dumbbells'],
    gymCardioMachines: ['cardio_treadmill', 'cardio_stairs', 'cardio_rower', 'cardio_elliptical', 'cardio_bike'],
    includePilatesHome: true,
    preferNoJump: true,
    trackBody: false,
    heightCm: null,
    preciseCalories: false,
    age: null,
    weightKg: null,
    startingWeights: { legs: null, glutes: null, back: null, chest: null, arms: null }
  };

  const DEFAULT_SETTINGS = {
    lang: 'sk',
    themeMode: 'dark', // 'auto' | 'dark' | 'light'
    palette: 'teal', // 'teal' | 'coral' | 'cobalt' | 'violet' | 'volt'
    audioMode: 'hybrid', // 'hybrid' | 'sounds' | 'mute'
    lastEnv: 'home',
    lastEnergy: 'normal'
  };

  function createEmptyState() {
    return {
      version: 2,
      updatedAt: new Date().toISOString(),
      profile: {
        ...DEFAULT_PROFILE,
        homeEquipment: [...DEFAULT_PROFILE.homeEquipment],
        customHomeEquipment: [],
        gymEquipment: [...DEFAULT_PROFILE.gymEquipment]
      },
      settings: { ...DEFAULT_SETTINGS },
      favorites: [],
      hidden: [],
      customPlans: [],
      weeklySchedule: { mon: null, tue: null, wed: null, thu: null, fri: null, sat: null, sun: null },
      workouts: [],
      bodyMeasurements: []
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
    state.favorites = ['Goblet_Squat', 'Stiff-Legged_Dumbbell_Deadlift', 'Dead_Bug', 'Ab_Roller', 'Machine_Bench_Press'];
    state.profile = {
      ...DEFAULT_PROFILE,
      name: 'Alica',
      gender: 'female',
      onboarded: true,
      weeklyGoal: 3,
      targetDuration: 50,
      homeEquipment: ['mat', 'dumbbells', 'bands', 'ab_wheel'],
      customHomeEquipment: [],
      homeDumbbellMax: 20,
      gymEnabled: true,
      gymEquipment: ['gym_machines', 'cables', 'dumbbells'],
      gymCardioMachines: ['cardio_treadmill', 'cardio_stairs', 'cardio_rower', 'cardio_elliptical', 'cardio_bike'],
      includePilatesHome: true,
      preferNoJump: true
    };
    state.workouts = [
      {
        id: 'demo_w_oct1',
        title: { sk: 'Fitko: Celé telo — sila a spaľovanie', en: 'Gym: Full Body — Strength & Burn' },
        env: 'gym',
        energy: 'normal',
        startedAt: daysAgoIso(52, 17, 15),
        durationMin: 48,
        calories: 345,
        avgHr: 132,
        maxHr: 161,
        source: 'merged',
        watchSource: 'Garmin',
        muscles: ['glutes', 'legs', 'back'],
        exercises: [
          { id: 'Leg_Press', sets: [{ weight: 35, reps: 12 }, { weight: 35, reps: 12 }, { weight: 35, reps: 12 }], feel: 'easy' },
          { id: 'Wide-Grip_Lat_Pulldown', sets: [{ weight: 20, reps: 12 }, { weight: 20, reps: 12 }, { weight: 20, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w_nov1',
        title: { sk: 'Doma: Pilates a posilňovanie stredu tela', en: 'Home: Pilates & Core Strength' },
        env: 'home',
        energy: 'normal',
        startedAt: daysAgoIso(34, 18, 0),
        durationMin: 46,
        calories: 278,
        avgHr: 122,
        maxHr: 147,
        source: 'tycvic',
        muscles: ['core', 'glutes', 'back'],
        exercises: [
          { id: 'Ab_Roller', sets: [{ weight: 0, reps: 8 }, { weight: 0, reps: 8 }, { weight: 0, reps: 8 }], feel: 'ok' },
          { id: 'Dead_Bug', sets: [{ weight: 0, reps: 12 }, { weight: 0, reps: 12 }, { weight: 0, reps: 12 }], feel: 'easy' }
        ]
      },
      {
        id: 'demo_w1',
        title: { sk: 'Fitko: Zadok, nohy a dynamika', en: 'Gym: Glutes, Legs & Dynamic Burn' },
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
          { id: 'Leg_Press', sets: [{ weight: 40, reps: 12 }, { weight: 40, reps: 12 }, { weight: 40, reps: 12 }], feel: 'easy' },
          { id: 'Barbell_Hip_Thrust', sets: [{ weight: 30, reps: 12 }, { weight: 30, reps: 12 }, { weight: 30, reps: 12 }], feel: 'easy' },
          { id: 'Stiff-Legged_Dumbbell_Deadlift', sets: [{ weight: 8, reps: 12 }, { weight: 8, reps: 12 }, { weight: 8, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w2',
        title: { sk: 'Doma: Chrbát, paže a stred tela', en: 'Home: Back, Arms & Core' },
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
          { id: 'One-Arm_Dumbbell_Row', sets: [{ weight: 6, reps: 12 }, { weight: 6, reps: 12 }, { weight: 6, reps: 12 }], feel: 'easy' },
          { id: 'Ab_Roller', sets: [{ weight: 0, reps: 9 }, { weight: 0, reps: 9 }, { weight: 0, reps: 9 }], feel: 'ok' },
          { id: 'Dead_Bug', sets: [{ weight: 0, reps: 12 }, { weight: 0, reps: 12 }, { weight: 0, reps: 12 }], feel: 'easy' }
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
          { id: 'Goblet_Squat', sets: [{ weight: 8, reps: 12 }, { weight: 8, reps: 12 }, { weight: 8, reps: 12 }], feel: 'easy' },
          { id: 'Stiff-Legged_Dumbbell_Deadlift', sets: [{ weight: 9, reps: 12 }, { weight: 9, reps: 12 }, { weight: 9, reps: 12 }], feel: 'ok' },
          { id: 'Arnold_Dumbbell_Press', sets: [{ weight: 5, reps: 12 }, { weight: 5, reps: 12 }, { weight: 5, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w4',
        title: { sk: 'Fitko: Chrbát, hrudník a kladky', en: 'Gym: Back, Chest & Cables' },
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
          { id: 'Wide-Grip_Lat_Pulldown', sets: [{ weight: 25, reps: 12 }, { weight: 25, reps: 12 }, { weight: 25, reps: 12 }], feel: 'easy' },
          { id: 'Seated_Cable_Rows', sets: [{ weight: 25, reps: 12 }, { weight: 25, reps: 12 }, { weight: 25, reps: 12 }], feel: 'ok' },
          { id: 'Machine_Bench_Press', sets: [{ weight: 20, reps: 12 }, { weight: 20, reps: 12 }, { weight: 20, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w5',
        title: { sk: 'Fitko: Zadok, nohy a schody', en: 'Gym: Glutes, Legs & Stairs' },
        env: 'gym',
        energy: 'full',
        startedAt: daysAgoIso(5, 17, 0),
        durationMin: 54,
        calories: 418,
        avgHr: 142,
        maxHr: 171,
        source: 'merged',
        watchSource: 'Garmin',
        muscles: ['glutes', 'legs', 'core'],
        exercises: [
          { id: 'Leg_Press', sets: [{ weight: 45, reps: 12 }, { weight: 45, reps: 12 }, { weight: 45, reps: 12 }], feel: 'ok' },
          { id: 'Barbell_Hip_Thrust', sets: [{ weight: 35, reps: 12 }, { weight: 35, reps: 12 }, { weight: 35, reps: 12 }], feel: 'easy' },
          { id: 'Goblet_Squat', sets: [{ weight: 10, reps: 12 }, { weight: 10, reps: 12 }, { weight: 10, reps: 12 }], feel: 'ok' }
        ]
      },
      {
        id: 'demo_w6',
        title: { sk: 'Svižná prechádzka vonku', en: 'Brisk Outdoor Walk' },
        env: 'other',
        energy: 'gentle',
        startedAt: daysAgoIso(3, 10, 20),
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
        title: { sk: 'Doma: Pilates a chrbát', en: 'Home: Pilates & Back' },
        env: 'home',
        energy: 'normal',
        startedAt: daysAgoIso(1, 18, 10),
        durationMin: 49,
        calories: 315,
        avgHr: 127,
        maxHr: 152,
        source: 'merged',
        watchSource: 'Garmin',
        muscles: ['back', 'core', 'shoulders', 'arms'],
        exercises: [
          { id: 'One-Arm_Dumbbell_Row', sets: [{ weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }, { weight: 7.5, reps: 12 }], feel: 'ok' },
          { id: 'Ab_Roller', sets: [{ weight: 0, reps: 10 }, { weight: 0, reps: 10 }, { weight: 0, reps: 10 }], feel: 'easy' },
          { id: 'Dumbbell_Floor_Press', sets: [{ weight: 6, reps: 12 }, { weight: 6, reps: 12 }, { weight: 6, reps: 12 }], feel: 'ok' }
        ]
      }
    ];
    state.workouts.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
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
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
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
    } catch { return null; }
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
    } catch { return false; }
  }

  function mergeWithDefaults(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;
    const validPalettes = ['teal', 'coral', 'cobalt', 'violet', 'volt'];
    const mergedSettings = { ...base.settings, ...(raw.settings || {}) };
    if (!validPalettes.includes(mergedSettings.palette)) mergedSettings.palette = 'teal';
    return {
      ...base,
      ...raw,
      profile: {
        ...base.profile,
        ...(raw.profile || {}),
        startingWeights: { ...base.profile.startingWeights, ...((raw.profile && raw.profile.startingWeights) || {}) }
      },
      settings: mergedSettings,
      favorites: Array.isArray(raw.favorites) ? raw.favorites : base.favorites,
      hidden: Array.isArray(raw.hidden) ? raw.hidden : [],
      customPlans: Array.isArray(raw.customPlans) ? raw.customPlans : [],
      weeklySchedule: { ...base.weeklySchedule, ...(raw.weeklySchedule || {}) },
      workouts: Array.isArray(raw.workouts) ? raw.workouts : [],
      bodyMeasurements: Array.isArray(raw.bodyMeasurements) ? raw.bodyMeasurements : []
    };
  }

  async function load() {
    if (isDemo && memoryState) return memoryState;
    let saved = await idbGet('main_v2');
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
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch {}
    await idbSet('main_v2', state);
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

  async function logoutLocal() {
    isDemo = false;
    try { localStorage.removeItem(LS_KEY); } catch {}
    await idbSet('main_v2', null);
    memoryState = createEmptyState();
    return memoryState;
  }

  function getIsDemo() { return isDemo; }

  function computeHrZones(hrSamples, avgHr, maxHr, durationMin, userMaxHr = 188) {
    const refMax = Math.max(userMaxHr || 188, maxHr || 0);
    const thresholds = [0.60, 0.70, 0.80, 0.90]; // Z1 <60%, Z2 60-70, Z3 70-80, Z4 80-90, Z5 >=90%
    const counts = [0, 0, 0, 0, 0];

    if (Array.isArray(hrSamples) && hrSamples.length >= 4) {
      hrSamples.forEach((bpm) => {
        const ratio = bpm / refMax;
        if (ratio < thresholds[0]) counts[0]++;
        else if (ratio < thresholds[1]) counts[1]++;
        else if (ratio < thresholds[2]) counts[2]++;
        else if (ratio < thresholds[3]) counts[3]++;
        else counts[4]++;
      });
      const total = hrSamples.length;
      return counts.map((c, idx) => ({
        zone: idx + 1,
        pct: Math.round((c / total) * 100),
        min: Math.round((c / total) * (durationMin || 30))
      }));
    }

    if (avgHr && avgHr > 50) {
      // Smooth Gaussian-like estimate around avgHr when only summary HR is available
      const spread = Math.max(10, ((maxHr || avgHr + 22) - avgHr) * 0.65);
      const synthetic = [];
      for (let i = 0; i < 30; i++) {
        const z = ((i / 29) - 0.5) * 2.4;
        const val = Math.min(maxHr || refMax, Math.max(70, avgHr + z * spread));
        synthetic.push(val);
      }
      return computeHrZones(synthetic, null, maxHr, durationMin, refMax);
    }
    return null;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function downsampleArray(arr, maxPoints = 40) {
    if (!Array.isArray(arr) || arr.length <= maxPoints) return arr || [];
    const step = arr.length / maxPoints;
    const out = [];
    for (let i = 0; i < maxPoints; i++) out.push(Math.round(arr[Math.floor(i * step)]));
    return out;
  }

  function findOverlappingWorkout(workouts, startedAt, durationMin, predicate) {
    const aStart = new Date(startedAt).getTime();
    if (Number.isNaN(aStart)) return null;
    const aEnd = aStart + Math.max(15, Number(durationMin) || 30) * 60000;
    const GRACE_MS = 35 * 60 * 1000;
    let best = null;
    let bestScore = -Infinity;
    for (const w of (workouts || [])) {
      if (predicate && !predicate(w)) continue;
      const bStart = new Date(w.startedAt).getTime();
      if (Number.isNaN(bStart)) continue;
      const bEnd = bStart + Math.max(15, Number(w.durationMin) || 30) * 60000;
      const overlapMs = Math.min(aEnd, bEnd) - Math.max(aStart, bStart);
      const startDiff = Math.abs(aStart - bStart);
      if (overlapMs > 0 || startDiff <= GRACE_MS) {
        const score = overlapMs > 0 ? (overlapMs + 1e9 - startDiff) : (GRACE_MS - startDiff);
        if (score > bestScore) {
          bestScore = score;
          best = w;
        }
      }
    }
    return best;
  }

  function smartMergeWatchSession(state, watchItem) {
    const targetTime = new Date(watchItem.startedAt).getTime();
    if (Number.isNaN(targetTime)) return { merged: false, added: false, updated: false };
    const hrZones = watchItem.hrZones || computeHrZones(watchItem.hrSamples, watchItem.avgHr, watchItem.maxHr, watchItem.durationMin);

    if (watchItem.externalId) {
      const existing = state.workouts.find((w) => w.externalId === watchItem.externalId);
      if (existing) {
        let changed = false;
        const incomingTitle = typeof watchItem.title === 'object' ? watchItem.title : { sk: watchItem.title, en: watchItem.title };
        if (existing.source !== 'merged' && !existing.customRenamed && incomingTitle.sk && (typeof existing.title === 'object' ? existing.title.sk : existing.title) !== incomingTitle.sk) {
          existing.title = incomingTitle;
          changed = true;
        }
        const updateNum = (field, val) => {
          if (val != null && val !== existing[field]) { existing[field] = val; changed = true; }
        };
        updateNum('durationMin', watchItem.durationMin ? Math.max(1, Math.round(watchItem.durationMin)) : null);
        updateNum('calories', watchItem.calories ? Math.round(watchItem.calories) : null);
        updateNum('avgHr', watchItem.avgHr ? Math.round(watchItem.avgHr) : null);
        updateNum('maxHr', watchItem.maxHr ? Math.round(watchItem.maxHr) : null);
        updateNum('minHr', watchItem.minHr ? Math.round(watchItem.minHr) : null);
        updateNum('distanceKm', watchItem.distanceKm || null);
        updateNum('elevationGain', watchItem.elevationGain || null);
        updateNum('avgCadence', watchItem.avgCadence || null);
        updateNum('avgPace', watchItem.avgPace || null);
        updateNum('steps', watchItem.steps || null);
        updateNum('zoneMinutes', watchItem.zoneMinutes || null);
        updateNum('cardioLoad', watchItem.cardioLoad || null);
        if (watchItem.hrSamples && watchItem.hrSamples.length && (!existing.hrSamples || existing.hrSamples.length < watchItem.hrSamples.length)) {
          existing.hrSamples = watchItem.hrSamples;
          changed = true;
        }
        if (hrZones && JSON.stringify(hrZones) !== JSON.stringify(existing.hrZones)) {
          existing.hrZones = hrZones;
          changed = true;
        }
        if (watchItem.sportType && existing.source !== 'merged' && !existing.customRenamed && watchItem.sportType !== existing.sportType) {
          existing.sportType = watchItem.sportType;
          changed = true;
        }
        return { merged: false, added: false, updated: changed, duplicate: !changed, workout: existing };
      }
    }
    const match = findOverlappingWorkout(
      state.workouts,
      watchItem.startedAt,
      watchItem.durationMin,
      (w) => (w.source === 'tycvic' || !w.source) && !w.externalId
    );

    if (match) {
      match.calories = watchItem.calories || match.calories;
      match.avgHr = watchItem.avgHr || match.avgHr;
      match.maxHr = watchItem.maxHr || match.maxHr;
      match.minHr = watchItem.minHr || match.minHr || null;
      if (watchItem.hrSamples && watchItem.hrSamples.length) match.hrSamples = watchItem.hrSamples;
      if (hrZones) match.hrZones = hrZones;
      if (watchItem.distanceKm) match.distanceKm = watchItem.distanceKm;
      if (watchItem.elevationGain) match.elevationGain = watchItem.elevationGain;
      if (watchItem.avgCadence) match.avgCadence = watchItem.avgCadence;
      if (watchItem.avgPace) match.avgPace = watchItem.avgPace;
      if (watchItem.steps) match.steps = watchItem.steps;
      if (watchItem.zoneMinutes) match.zoneMinutes = watchItem.zoneMinutes;
      if (watchItem.cardioLoad) match.cardioLoad = watchItem.cardioLoad;
      if (watchItem.sportType) match.sportType = watchItem.sportType;
      if (watchItem.sufferScore) match.sufferScore = watchItem.sufferScore;
      if (watchItem.durationMin && watchItem.durationMin > 5) match.durationMin = watchItem.durationMin;
      match.source = 'merged';
      match.watchSource = watchItem.watchSource || watchItem.source || 'Hodinky';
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
      minHr: watchItem.minHr ? Math.round(watchItem.minHr) : null,
      hrSamples: watchItem.hrSamples || null,
      hrZones: hrZones || null,
      distanceKm: watchItem.distanceKm || null,
      elevationGain: watchItem.elevationGain || null,
      avgCadence: watchItem.avgCadence || null,
      avgPace: watchItem.avgPace || null,
      steps: watchItem.steps || null,
      zoneMinutes: watchItem.zoneMinutes || null,
      cardioLoad: watchItem.cardioLoad || null,
      sportType: watchItem.sportType || null,
      sufferScore: watchItem.sufferScore || null,
      source: 'watch',
      watchSource: watchItem.watchSource || watchItem.source || 'Hodinky',
      muscles: watchItem.muscles || [],
      exercises: []
    };
    state.workouts.push(newEntry);
    state.workouts.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
    return { merged: false, added: true, workout: newEntry };
  }

  function smartMergeAppSession(state, appWorkout) {
    const match = findOverlappingWorkout(
      state.workouts,
      appWorkout.startedAt,
      appWorkout.durationMin,
      (w) => w.source === 'watch'
    );
    if (match) {
      if (!match.customRenamed && appWorkout.title) match.title = appWorkout.title;
      if (appWorkout.env && appWorkout.env !== 'other') match.env = appWorkout.env;
      if (appWorkout.energy) match.energy = appWorkout.energy;
      if (Array.isArray(appWorkout.exercises) && appWorkout.exercises.length) match.exercises = appWorkout.exercises;
      if (Array.isArray(appWorkout.muscles) && appWorkout.muscles.length) match.muscles = appWorkout.muscles;
      if (appWorkout.sauna) match.sauna = appWorkout.sauna;
      if (!match.calories && appWorkout.calories) match.calories = appWorkout.calories;
      if ((!match.durationMin || match.durationMin <= 5) && appWorkout.durationMin) match.durationMin = appWorkout.durationMin;
      match.source = 'merged';
      return { merged: true, added: false, workout: match };
    }
    state.workouts.unshift(appWorkout);
    state.workouts.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
    return { merged: false, added: true, workout: appWorkout };
  }

  function parseWatchFile(filename, text) {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.json')) {
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : (parsed.activities || parsed.workouts || [parsed]);
      return list.filter(Boolean).map((item) => {
        const durMin = item.durationMin || Math.max(1, Math.round((item.moving_time || item.elapsed_time || item.durationSec || 1800) / 60));
        const distKm = item.distanceKm || (item.distance ? Math.round((item.distance / 1000) * 100) / 100 : null);
        const avgHr = item.avgHr || (item.average_heartrate ? Math.round(item.average_heartrate) : null);
        const maxHr = item.maxHr || (item.max_heartrate ? Math.round(item.max_heartrate) : null);
        const hrSamples = Array.isArray(item.hrSamples) ? downsampleArray(item.hrSamples, 40) : null;
        return {
          externalId: item.externalId || (item.id ? `json_${item.id}` : null),
          title: item.title || item.name || 'Watch Workout',
          sportType: item.sportType || item.sport_type || item.type || null,
          startedAt: item.startedAt || item.start_date || new Date().toISOString(),
          durationMin: durMin,
          calories: Math.round(item.calories || (durMin * 6.5)),
          avgHr,
          maxHr,
          minHr: item.minHr || null,
          hrSamples,
          hrZones: item.hrZones || computeHrZones(hrSamples, avgHr, maxHr, durMin),
          distanceKm: distKm,
          elevationGain: item.elevationGain || (item.total_elevation_gain ? Math.round(item.total_elevation_gain) : null),
          avgCadence: item.avgCadence || (item.average_cadence ? Math.round(item.average_cadence) : null),
          avgPace: item.avgPace || (distKm && distKm > 0.2 ? Math.round((durMin / distKm) * 100) / 100 : null),
          watchSource: item.watchSource || item.device_name || 'Watch JSON'
        };
      });
    }
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'application/xml');
    if (lower.endsWith('.tcx')) {
      const sportMap = {
        other: { sk: 'Iný pohyb', en: 'Other activity' },
        running: { sk: 'Beh', en: 'Running' },
        biking: { sk: 'Bicykel', en: 'Cycling' },
        cycling: { sk: 'Bicykel', en: 'Cycling' },
        walking: { sk: 'Chôdza', en: 'Walking' },
        swimming: { sk: 'Plávanie', en: 'Swimming' },
        hiking: { sk: 'Turistika', en: 'Hiking' }
      };
      return Array.from(doc.getElementsByTagName('Activity')).map((act, idx) => {
        const sport = (act.getAttribute('Sport') || 'Other').trim();
        const titleObj = sportMap[sport.toLowerCase()] || { sk: sport, en: sport };
        const idNode = act.getElementsByTagName('Id')[0];
        const startedAt = idNode ? idNode.textContent.trim() : new Date().toISOString();
        const creatorNode = act.getElementsByTagName('Creator')[0];
        const creatorNameNode = creatorNode ? creatorNode.getElementsByTagName('Name')[0] : null;
        const deviceName = creatorNameNode && creatorNameNode.textContent.trim() ? creatorNameNode.textContent.trim() : 'Hodinky';

        let totalSec = 0; let totalCal = 0; let lapDistM = 0; let maxTpDistM = 0; let totalSteps = 0;
        const hrs = []; const cadences = []; const alts = [];
        Array.from(act.getElementsByTagName('Lap')).forEach((lap) => {
          const t = lap.getElementsByTagName('TotalTimeSeconds')[0];
          const c = lap.getElementsByTagName('Calories')[0];
          const d = lap.getElementsByTagName('DistanceMeters')[0];
          if (t) totalSec += parseFloat(t.textContent) || 0;
          if (c) totalCal += parseFloat(c.textContent) || 0;
          if (d) lapDistM += parseFloat(d.textContent) || 0;
        });
        Array.from(act.getElementsByTagName('Trackpoint')).forEach((tp) => {
          const hNode = tp.getElementsByTagName('HeartRateBpm')[0];
          if (hNode) {
            const v = hNode.getElementsByTagName('Value')[0];
            const num = v ? parseFloat(v.textContent) : NaN;
            if (!Number.isNaN(num) && num > 30) hrs.push(num);
          }
          const dNode = tp.getElementsByTagName('DistanceMeters')[0];
          if (dNode) {
            const dm = parseFloat(dNode.textContent);
            if (!Number.isNaN(dm) && dm > maxTpDistM) maxTpDistM = dm;
          }
          const altNode = tp.getElementsByTagName('AltitudeMeters')[0];
          if (altNode) {
            const a = parseFloat(altNode.textContent);
            if (!Number.isNaN(a)) alts.push(a);
          }
          const cadNode = tp.getElementsByTagName('Cadence')[0] || tp.getElementsByTagName('RunCadence')[0];
          if (cadNode) {
            const cd = parseFloat(cadNode.textContent);
            if (!Number.isNaN(cd) && cd > 0) cadences.push(cd);
          }
        });
        // Check for optional Steps in extensions
        Array.from(act.getElementsByTagName('*')).forEach((el) => {
          const ln = (el.localName || el.tagName || '').toLowerCase();
          if (ln === 'steps' || ln === 'totalsteps') {
            const s = parseInt(el.textContent, 10);
            if (!Number.isNaN(s) && s > totalSteps) totalSteps = s;
          }
        });
        let elevGain = 0;
        for (let i = 1; i < alts.length; i++) {
          const diff = alts[i] - alts[i - 1];
          if (diff > 0.5 && diff < 30) elevGain += diff;
        }
        const totalDistM = Math.max(lapDistM, maxTpDistM);
        const durMin = Math.max(1, Math.round(totalSec / 60));
        const distKm = totalDistM > 50 ? Math.round((totalDistM / 1000) * 100) / 100 : null;
        const avgHr = hrs.length ? Math.round(hrs.reduce((s, n) => s + n, 0) / hrs.length) : null;
        const maxHr = hrs.length ? Math.round(Math.max(...hrs)) : null;
        const minHr = hrs.length ? Math.round(Math.min(...hrs)) : null;
        const hrSamples = hrs.length ? downsampleArray(hrs, 64) : null;
        const avgCadence = cadences.length ? Math.round(cadences.reduce((s, n) => s + n, 0) / cadences.length) : null;
        const zones = computeHrZones(hrs.length ? hrs : hrSamples, avgHr, maxHr, durMin);
        const zoneMinutes = zones ? Math.round((zones[1].min || 0) + (zones[2].min || 0) + 2 * ((zones[3].min || 0) + (zones[4].min || 0))) : null;
        const cardioLoad = avgHr && durMin ? Math.round((durMin * (avgHr / 100)) * 1.15) : null;
        return {
          externalId: `tcx_${startedAt}_${idx}`,
          title: titleObj,
          sportType: titleObj.sk,
          startedAt,
          durationMin: durMin,
          calories: Math.round(totalCal || durMin * 6.5),
          avgHr, maxHr, minHr,
          hrSamples,
          hrZones: zones,
          distanceKm: distKm,
          elevationGain: elevGain > 1 ? Math.round(elevGain) : null,
          avgCadence,
          steps: totalSteps > 0 ? totalSteps : (avgCadence ? Math.round(avgCadence * durMin) : null),
          zoneMinutes,
          cardioLoad,
          avgPace: distKm && distKm > 0.2 ? Math.round((durMin / distKm) * 100) / 100 : null,
          watchSource: deviceName
        };
      });
    }
    if (lower.endsWith('.gpx')) {
      const nameNode = doc.getElementsByTagName('name')[0];
      const trkpts = Array.from(doc.getElementsByTagName('trkpt'));
      const times = []; const hrs = []; const cadences = []; const alts = [];
      let totalDistKm = 0; let prevLat = null; let prevLon = null;
      trkpts.forEach((pt) => {
        const lat = parseFloat(pt.getAttribute('lat'));
        const lon = parseFloat(pt.getAttribute('lon'));
        if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
          if (prevLat !== null) totalDistKm += haversineKm(prevLat, prevLon, lat, lon);
          prevLat = lat; prevLon = lon;
        }
        const tNode = pt.getElementsByTagName('time')[0];
        if (tNode) {
          const ts = new Date(tNode.textContent.trim()).getTime();
          if (!Number.isNaN(ts)) times.push(ts);
        }
        const eleNode = pt.getElementsByTagName('ele')[0];
        if (eleNode) {
          const el = parseFloat(eleNode.textContent);
          if (!Number.isNaN(el)) alts.push(el);
        }
        // Extract HR and cadence from GPX extensions (gpxtpx:hr, ns3:hr, hr, cad)
        Array.from(pt.getElementsByTagName('*')).forEach((el) => {
          const ln = (el.localName || el.tagName || '').toLowerCase();
          if (ln === 'hr' || ln.endsWith(':hr')) {
            const v = parseFloat(el.textContent);
            if (!Number.isNaN(v) && v > 30) hrs.push(v);
          } else if (ln === 'cad' || ln.endsWith(':cad')) {
            const v = parseFloat(el.textContent);
            if (!Number.isNaN(v) && v > 0) cadences.push(v);
          }
        });
      });
      let elevGain = 0;
      for (let i = 1; i < alts.length; i++) {
        const diff = alts[i] - alts[i - 1];
        if (diff > 0.5 && diff < 30) elevGain += diff;
      }
      const startTs = times.length ? Math.min(...times) : Date.now();
      const endTs = times.length ? Math.max(...times) : startTs + 30 * 60000;
      const durationMin = Math.max(1, Math.round((endTs - startTs) / 60000));
      const distKm = totalDistKm > 0.05 ? Math.round(totalDistKm * 100) / 100 : null;
      const avgHr = hrs.length ? Math.round(hrs.reduce((s, n) => s + n, 0) / hrs.length) : null;
      const maxHr = hrs.length ? Math.round(Math.max(...hrs)) : null;
      const minHr = hrs.length ? Math.round(Math.min(...hrs)) : null;
      const hrSamples = hrs.length ? downsampleArray(hrs, 40) : null;
      const avgCadence = cadences.length ? Math.round(cadences.reduce((s, n) => s + n, 0) / cadences.length) : null;
      return [{
        externalId: `gpx_${startTs}`,
        title: nameNode ? nameNode.textContent.trim() : 'GPX Activity',
        startedAt: new Date(startTs).toISOString(),
        durationMin,
        calories: Math.round(durationMin * (avgHr ? (avgHr / 20) : 6.2)),
        avgHr, maxHr, minHr,
        hrSamples,
        hrZones: computeHrZones(hrs.length ? hrs : hrSamples, avgHr, maxHr, durationMin),
        distanceKm: distKm,
        elevationGain: elevGain > 1 ? Math.round(elevGain) : null,
        avgCadence,
        avgPace: distKm && distKm > 0.2 ? Math.round((durationMin / distKm) * 100) / 100 : null,
        watchSource: 'GPX'
      }];
    }
    throw new Error('Unsupported format');
  }

  return {
    DEFAULT_PROFILE, DEFAULT_SETTINGS, createEmptyState, load, save, enterDemo, exitDemo, logoutLocal, getIsDemo,
    mergeWithDefaults, findOverlappingWorkout, smartMergeWatchSession, smartMergeAppSession, parseWatchFile, computeHrZones
  };
})();
